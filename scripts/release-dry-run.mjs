import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function run(command){
  execSync(command, { cwd: root, stdio: 'inherit', shell: true });
}

run('npm run format');
run('npm test');

console.log('\n--- semantic-release dry-run (preview) ---\n');
run('RELEASE_DRY_RUN_PREVIEW=1 npx semantic-release --dry-run');
