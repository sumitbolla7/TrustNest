import { readFile, stat } from 'node:fs/promises';
import { externalRental } from '../utils/externalRental.mjs';

const file = process.argv[2];
try {
  if (!file || (await stat(file)).size > 1024 * 1024) throw new Error();
  const contents = JSON.parse(await readFile(file, 'utf8'));
  const records = Array.isArray(contents) ? contents : [contents];
  if (!records.length || records.length > 500) throw new Error();
  const seen = new Set();
  records.forEach((value, index) => {
    const row = externalRental(value);
    const key = row ? row.source + ':' + row.sourceId : '';
    if (!row || seen.has(key)) {
      console.error('Invalid or duplicate record at position ' + (index + 1));
      process.exitCode = 1;
    } else seen.add(key);
  });
  if (!process.exitCode) console.log('Validated ' + seen.size + ' listing reference(s). No data was written.');
} catch {
  console.error('Supply a JSON file of up to 1 MiB and 500 listing references.');
  process.exitCode = 1;
}
