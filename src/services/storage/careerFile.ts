import type { Career } from '../../domain/career/career';
import { openSave, type OpenedSave } from './openSave';

const MAX_FILE_BYTES = 5_000_000;

export function exportCareer(career: Career): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(career)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `mma-${career.athleteId}-${career.gameDate}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

export async function readCareerFile(file: File): Promise<OpenedSave> {
  if (file.size > MAX_FILE_BYTES) return { ok: false, reason: 'invalid' };
  try {
    return await openSave(JSON.parse(await file.text()));
  } catch {
    return { ok: false, reason: 'invalid' };
  }
}
