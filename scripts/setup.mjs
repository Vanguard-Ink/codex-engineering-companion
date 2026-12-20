import {spawnSync} from 'node:child_process';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
if(![20,22,24].includes(Number(process.versions.node.split('.')[0]))) throw new Error('Use Node 20, 22 or 24.');
if(!process.env.npm_execpath) throw new Error('Run npm run setup so the npm CLI path is available.');
for(const pkg of ['.','northstar','experiments/candidate']) {
  const r=spawnSync(process.execPath,[process.env.npm_execpath,'ci','--no-audit','--no-fund'],{cwd:resolve(root,pkg),stdio:'inherit'});
  if(r.error) throw r.error;
  if(r.status!==0) process.exit(r.status??1);
}
