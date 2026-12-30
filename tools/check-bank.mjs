/* 檢查題庫檔：18 個段考範圍 × 8 題、id 不重複、answer 在 0..3、必填欄位都有
   用法：node tools/check-bank.mjs            （檢查全部）
         node tools/check-bank.mjs jh-math    （只檢查一科） */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DIR = path.join(process.cwd(), 'assets/js/bank');
const only = process.argv[2];

const WRONG_FIELDS = ['cause', 'ask', 'teach', 'check'];
// 和 tools/add-solve.mjs 同一套判斷：這些字眼代表句子在指涉某個特定錯誤選項
const SOLVE_DIRTY = /選項\s*[ABCD]|誤選|錯選|常見錯誤|常犯|容易誤|最常錯|易錯|常被誤|誤把|誤以為|學生常|孩子常/;
const MAYBE = /可能|推測|或許|研判|看起來|有機會|不排除|疑似/;

const files = fs.readdirSync(DIR)
  .filter(f => f.endsWith('.js') && !f.startsWith('_') && f !== 'index.js')
  .filter(f => !only || f === only + '.js');

if (!files.length) { console.log('找不到題庫檔'); process.exit(1); }

let bad = 0;

for (const file of files) {
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  try {
    vm.runInContext(fs.readFileSync(path.join(DIR, file), 'utf8'), sandbox);
  } catch (e) {
    console.log(`✗ ${file}  語法錯誤：${e.message}`);
    bad++;
    continue;
  }

  const bank = sandbox.window.FZA_BANK || {};
  const subjectId = file.replace(/\.js$/, '');
  const s = bank[subjectId];
  const errs = [];

  if (!s) {
    console.log(`✗ ${file}  沒有註冊 window.FZA_BANK['${subjectId}']`);
    bad++;
    continue;
  }
  if (!s.name || !s.short) errs.push('缺 name / short');

  const scopes = s.scopes || [];
  if (scopes.length !== 18) errs.push(`段考範圍 ${scopes.length} 個，應為 18`);

  const wantIds = [];
  for (const g of [7, 8, 9]) for (const t of [1, 2]) for (const e of [1, 2, 3]) {
    wantIds.push(`${subjectId}-g${g}t${t}e${e}`);
  }
  const gotIds = scopes.map(x => x.id);
  wantIds.filter(id => !gotIds.includes(id)).forEach(id => errs.push(`缺範圍 ${id}`));

  const seen = new Set();
  const spread = [0, 0, 0, 0];
  let items = 0;
  let noWrong = 0;

  scopes.forEach(sc => {
    if (!sc.name || !sc.units) errs.push(`${sc.id} 缺 name / units`);
    const list = sc.items || [];
    if (list.length !== 8) errs.push(`${sc.id} 有 ${list.length} 題，應為 8`);
    list.forEach(it => {
      items++;
      if (seen.has(it.id)) errs.push(`題號重複 ${it.id}`);
      seen.add(it.id);
      ['point', 'hint', 'stem', 'solve', 'why'].forEach(k => {
        if (!it[k] || !String(it[k]).trim()) errs.push(`${it.id} 缺 ${k}`);
      });
      if (!Array.isArray(it.options) || it.options.length !== 4) errs.push(`${it.id} 選項不是 4 個`);
      if (!(Number.isInteger(it.answer) && it.answer >= 0 && it.answer <= 3)) errs.push(`${it.id} answer 不合法：${it.answer}`);
      else spread[it.answer]++;
      if (Array.isArray(it.options) && new Set(it.options.map(String)).size !== it.options.length) {
        errs.push(`${it.id} 有重複選項`);
      }

      /* 通用解法會顯示在「這題還沒有逐選項解析」的時候。
         它如果還在解釋某個特定錯誤選項，孩子選的是另一個選項時就會對不上。 */
      if (it.solve && SOLVE_DIRTY.test(String(it.solve))) {
        errs.push(`${it.id} solve 裡仍指涉特定錯誤選項：${String(it.solve).slice(0, 40)}`);
      }

      /* 逐選項解析：鍵必須剛好是三個錯誤選項，四個欄位都要寫滿。
         少一個欄位報告就會出現空白列，鍵寫錯則會拿正解當錯誤選項解釋。 */
      if (it.wrong !== undefined) {
        if (typeof it.wrong !== 'object' || it.wrong === null || Array.isArray(it.wrong)) {
          errs.push(`${it.id} wrong 不是物件`);
        } else if (Number.isInteger(it.answer)) {
          const want = [0, 1, 2, 3].filter(i => i !== it.answer).map(String).sort().join(',');
          const got = Object.keys(it.wrong).sort().join(',');
          if (want !== got) errs.push(`${it.id} wrong 的鍵是 ${got}，應為 ${want}`);
          Object.keys(it.wrong).forEach(k => {
            const d = it.wrong[k] || {};
            WRONG_FIELDS.forEach(f => {
              if (!d[f] || !String(d[f]).trim()) errs.push(`${it.id} wrong[${k}] 缺 ${f}`);
            });
            // 錯因只能描述可能性，不能直接認定孩子一定有某種迷思
            if (d.cause && !MAYBE.test(String(d.cause))) {
              errs.push(`${it.id} wrong[${k}] 的錯因沒有用可能性語氣`);
            }
          });
        }
      } else {
        noWrong++;
      }
    });
  });

  // 正解位置太集中的話，孩子整科猛按同一個選項就能拿到虛高的分數
  const spreadText = spread.map((n, i) => `${'ABCD'[i]}:${Math.round((n / items) * 100)}%`).join(' ');
  const worst = Math.max(...spread) / items;
  if (items && worst > 0.4) {
    errs.push(`正解位置太集中（${spreadText}），跑 node tools/balance-answers.mjs ${subjectId} --write`);
  }

  if (errs.length) {
    bad++;
    console.log(`✗ ${file}  ${s.name || ''}  ${items} 題`);
    errs.slice(0, 20).forEach(e => console.log('   - ' + e));
    if (errs.length > 20) console.log(`   …另有 ${errs.length - 20} 項`);
  } else {
    const wrongText = noWrong
      ? `　逐選項解析 ${items - noWrong}/${items} 題`
      : '　逐選項解析已全數補齊';
    console.log(`✓ ${file}  ${s.name}  ${scopes.length} 個範圍 / ${items} 題　正解分布 ${spreadText}${wrongText}`);
  }
}

process.exit(bad ? 1 : 0);
