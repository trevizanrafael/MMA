import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const MAX_LINES = 300;
// Exceções: somente arquivos gerados ou binários (ver AGENTS.md, seção 3).
const EXCLUDED = [/^package-lock\.json$/, /^public\/data\//, /\.(png|jpe?g|webp|woff2?|ico|bin)$/];

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard', '--deduplicate'], {
  encoding: 'utf8',
})
  .split('\0')
  .filter((file) => file && !EXCLUDED.some((pattern) => pattern.test(file)));

const countLines = (file) => {
  const text = readFileSync(file, 'utf8');
  return text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
};

const offenders = files.map((file) => [file, countLines(file)]).filter(([, lines]) => lines > MAX_LINES);

for (const [file, lines] of offenders) console.error(`${file}: ${lines} linhas (máximo ${MAX_LINES})`);
if (offenders.length > 0) process.exit(1);
console.log(`${files.length} arquivos dentro do limite de ${MAX_LINES} linhas.`);
