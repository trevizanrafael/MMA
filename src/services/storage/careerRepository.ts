import type { Career } from '../../domain/career/career';
import { parseCareer, type ParsedCareer } from './careerFormat';

// O prefixo evita colisão com outros projetos na mesma origem do GitHub Pages.
const DB_NAME = 'mma:careers';
const DB_VERSION = 1;
const STORE = 'slots';

export const SLOTS = [1, 2, 3] as const;
export type Slot = (typeof SLOTS)[number];
export type SlotContent = { ok: 'empty' } | ParsedCareer;

/** Outra aba gravou esta carreira, ou o espaço foi ocupado, depois que ela foi lida. */
export class SaveConflictError extends Error {}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Banco bloqueado por outra aba'));
  });
}

/** Abre, executa numa única transação e só resolve quando ela foi gravada por completo. */
async function transact<T = undefined>(mode: IDBTransactionMode, run: (store: IDBObjectStore, done: (value: T) => void) => void) {
  const database = await openDatabase();
  try {
    return await new Promise<T>((resolve, reject) => {
      const transaction = database.transaction(STORE, mode);
      let result: T;
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error ?? new SaveConflictError());
      run(transaction.objectStore(STORE), (value) => {
        result = value;
      });
    });
  } finally {
    database.close();
  }
}

export async function loadCareer(slot: Slot): Promise<SlotContent> {
  const data = await transact<unknown>('readonly', (store, done) => {
    const request = store.get(slot);
    request.onsuccess = () => done(request.result);
  });
  return data === undefined ? { ok: 'empty' } : parseCareer(data);
}

/**
 * Grava `career` se o espaço ainda estiver como `previous` (null = vazio).
 * Leitura e escrita acontecem na mesma transação.
 */
export function saveCareer(slot: Slot, career: Career, previous: Career | null): Promise<unknown> {
  return transact('readwrite', (store) => {
    const request = store.get(slot);
    request.onsuccess = () => {
      const stored = request.result as Career | undefined;
      const isUnchanged =
        previous === null
          ? stored === undefined
          : stored?.saveId === previous.saveId && stored.revision === previous.revision;
      if (isUnchanged) store.put(career, slot);
      else store.transaction.abort();
    };
  });
}

export const deleteCareer = (slot: Slot): Promise<unknown> =>
  transact('readwrite', (store) => void store.delete(slot));
