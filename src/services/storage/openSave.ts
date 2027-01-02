import { catalogProvider } from '../providers/catalogProvider';
import { parseCareer, type ParsedCareer } from './careerFormat';
import { migrateV1 } from './migrateV1';
import { migrateV2 } from './migrateV2';
import { migrateV3 } from './migrateV3';
import { migrateV4 } from './migrateV4';
import { isObject } from './shape';

export type OpenedSave = ParsedCareer | { ok: false; reason: 'catalog' };

/**
 * Abre um save de qualquer versão. A conversão só existe na memória: o original
 * continua gravado até a próxima jogada, então uma falha aqui não perde nada.
 */
export async function openSave(data: unknown): Promise<OpenedSave> {
  const version = isObject(data) ? data.schemaVersion : null;
  const migrate = version === 1 ? migrateV1 : version === 2 ? migrateV2 : version === 3 ? migrateV3 : version === 4 ? migrateV4 : null;
  if (!migrate) return parseCareer(data);
  try {
    return migrate(data, await catalogProvider.load());
  } catch {
    return { ok: false, reason: 'catalog' };
  }
}
