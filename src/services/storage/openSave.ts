import { catalogProvider } from '../providers/catalogProvider';
import { parseCareer, type ParsedCareer } from './careerFormat';
import { isV1, migrateV1 } from './migrateV1';

export type OpenedSave = ParsedCareer | { ok: false; reason: 'catalog' };

/**
 * Abre um save de qualquer versão. A conversão só existe na memória: o original
 * continua gravado até a próxima jogada, então uma falha aqui não perde nada.
 */
export async function openSave(data: unknown): Promise<OpenedSave> {
  if (!isV1(data)) return parseCareer(data);
  try {
    return migrateV1(data, await catalogProvider.load());
  } catch {
    return { ok: false, reason: 'catalog' };
  }
}
