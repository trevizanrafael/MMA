import { catalogProvider } from '../providers/catalogProvider';
import { parseCareer, type ParsedCareer } from './careerFormat';
import { migrateV1 } from './migrateV1';
import { migrateV2 } from './migrateV2';
import { migrateV3 } from './migrateV3';
import { isObject } from './shape';

export type OpenedSave = ParsedCareer | { ok: false; reason: 'catalog' };

/**
 * Abre um save de qualquer versão. A conversão só existe na memória: o original
 * continua gravado até a próxima jogada, então uma falha aqui não perde nada.
 */
export async function openSave(data: unknown): Promise<OpenedSave> {
  const version = isObject(data) ? data.schemaVersion : null;
  if (version === 3) return migrateV3(data);
  if (version !== 1 && version !== 2) return parseCareer(data);
  try {
    const catalog = await catalogProvider.load();
    return version === 1 ? migrateV1(data, catalog) : migrateV2(data, catalog);
  } catch {
    return { ok: false, reason: 'catalog' };
  }
}
