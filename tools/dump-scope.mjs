/* 把某個段考範圍的 8 題完整印出來，給撰寫逐選項解析時對照用
   用法：node tools/dump-scope.mjs jh-english-g7t1e1 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const scopeId = process.argv[2];
const subjectId = scopeId.replace(/-g\d t?.*$/, '').replace(/-g\d.*$/, '');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(process.cwd(), 'assets/js/bank', subjectId + '.js'), 'utf8'), sandbox);
const sc = sandbox.window.FZA_BANK[subjectId].scopes.find(s => s.id === scopeId);

console.log(`${sandbox.window.FZA_BANK[subjectId].name}　${sc.name}　${sc.units}\n`);
sc.items.forEach((it, i) => {
  console.log(`第 ${i + 1} 題　id: ${it.id}`);
  console.log(`  知識點 : ${it.point}`);
  console.log(`  題幹   : ${it.stem}`);
  if (it.figure) console.log(`  附文   : ${it.figure}`);
  it.options.forEach((o, oi) => {
    console.log(`  ${'ABCD'[oi]}(${oi})${oi === it.answer ? ' ★正解' : ''} : ${o}`);
  });
  console.log(`  通用解法 : ${it.solve}\n`);
});
