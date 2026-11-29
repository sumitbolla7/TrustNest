import { spawnSync } from 'node:child_process';

const pattern = [
  '(sk|pk|tk)\\.[A-Za-z0-9_-]{15,}\\.[A-Za-z0-9_-]{10,}',
  'AIza[0-9A-Za-z_-]{35}', 'gh[pousr]_[A-Za-z0-9]{20,}',
  'github_pat_[A-Za-z0-9_]{30,}', '(AKIA|ASIA)[A-Z0-9]{16}',
  'BEGIN [A-Z ]*PRIVATE KEY', 'mongodb(\\+srv)?://[^/@[:space:]]+:[^/@[:space:]]+@',
  'cloudinary://[0-9]+:[^@[:space:]]+@',
  're_[A-Za-z0-9_]{25,}',
].join('|');
if (process.argv.includes('--history')) {
  const revisions = spawnSync('git', ['rev-list', '--all'], { encoding: 'utf8' });
  if (revisions.status !== 0) process.exit(1);
  const commits = revisions.stdout.trim().split(/\r?\n/).filter(Boolean);
  for (const commit of commits) {
    const result = spawnSync('git', ['grep', '-IilE', '-e', pattern, commit], { stdio: 'inherit' });
    if (result.status !== 1) process.exit(1);
  }
  console.log('No targeted credential patterns found across ' + commits.length + ' revisions.');
  process.exit(0);
}
const { status, error } = spawnSync('git', ['grep', '--cached', '-IilE', '-e', pattern], { stdio: 'inherit' });
if (status !== 1) {
  console.error(error?.message ?? 'Credential-like content or search error.');
  process.exitCode = 1;
} else {
  console.log('No targeted credential patterns found in indexed text.');
}
