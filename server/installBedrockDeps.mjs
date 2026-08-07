import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const depsDir = path.join(os.tmpdir(), 'dialectics-bedrock-deps');
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

fs.mkdirSync(depsDir, { recursive: true });
fs.writeFileSync(
  path.join(depsDir, 'package.json'),
  JSON.stringify({
    private: true,
    type: 'module',
    dependencies: {
      '@aws-sdk/client-bedrock-runtime': '^3.954.0',
      '@aws-sdk/client-polly': '^3.954.0',
      cors: '^2.8.5',
      express: '^5.2.1',
    },
  }, null, 2)
);

const result = spawnSync(
  npmCommand,
  ['install', '--prefix', depsDir, '--no-audit', '--no-fund', '--ignore-scripts'],
  { stdio: 'inherit' }
);

if (result.status !== 0) {
  process.exit(result.status || 1);
}

console.log(`Bedrock proxy dependencies installed at: ${path.join(depsDir, 'node_modules')}`);
