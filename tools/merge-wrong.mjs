/* 把 tools/wrong/*.json 的逐選項解析寫進題庫原始碼的 wrong 欄位。

   為什麼要有這個工具：逐選項解析是分批寫出來的（一科一個 JSON），
   直接手動貼進 1008 題的題庫會貼錯位置。這裡用「找到 id 再往下找 why」的方式
   定位插入點，只動那一行前面，不洗掉原本的註解、縮排與引號風格。

   用法：node tools/merge-wrong.mjs            （試跑，只報告會改幾題）
         node tools/merge-wrong.mjs --write    （寫回題庫檔） */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BANK = path.join(process.cwd(), 'assets/js/bank');
const SRC = path.join(process.cwd(), 'tools/wrong');
const WRITE = process.argv.includes('--write');
const FIELDS = ['cause', 'ask', 'teach', 'check'];

// 題庫是 ES5，字串只能用引號字面值；內容含單引號的就改用雙引號
function quote(text) {
  const s = String(text);
  return s.indexOf("'") >= 0
    ? '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"'
    : "'" + s.replace(/\\/g, '\\\\') + "'";
}

function literal(map, pad) {
  const keys = Object.keys(map).sort();
  const body = keys.map(k => {
    const rows = FIELDS.map(f => pad + '      ' + f + ': ' + quote(map[k][f])).join(',\n');
    return pad + "    '" + k + "': {\n" + rows + '\n' + pad + '    }';
  }).join(',\n');
  return 'wrong: {\n' + body + '\n' + pad + '  }';
}

// 一個檔一個科目：jh-math-g7t1e1.json → assets/js/bank/jh-math.js 的 jh-math-g7t1e1 範圍
const jobs = fs.readdirSync(SRC).filter(f => f.endsWith('.json')).sort().map(f => {
  const m = f.match(/^(.+)-(g\d t?\w+)\.json$/) || f.match(/^(.+?)-(g\dt\de\d)\.json$/);
  if (!m) throw new Error('檔名看不出科目與範圍：' + f);
  return { file: f, subjectId: m[1], scopeId: m[1] + '-' + m[2] };
});

let total = 0;
const problems = [];

for (const job of jobs) {
  const full = path.join(BANK, job.subjectId + '.js');
  let src = fs.readFileSync(full, 'utf8');

  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  const scope = sandbox.window.FZA_BANK[job.subjectId].scopes.find(s => s.id === job.scopeId);
  if (!scope) { problems.push(job.file + '：題庫裡找不到 ' + job.scopeId); continue; }

  const data = JSON.parse(fs.readFileSync(path.join(SRC, job.file), 'utf8'));
  let done = 0;

  for (const id of Object.keys(data)) {
    const item = scope.items.find(x => x.id === id);
    if (!item) { problems.push(id + '：題庫裡沒有這一題'); continue; }
    if (item.wrong) { problems.push(id + '：已經有 wrong，略過'); continue; }

    // 鍵必須剛好是三個錯誤選項，寫錯的話報告會把正解當錯誤選項解釋
    const want = [0, 1, 2, 3].filter(i => i !== item.answer).map(String).sort().join(',');
    const got = Object.keys(data[id]).sort().join(',');
    if (want !== got) { problems.push(id + '：鍵是 ' + got + '，應該是 ' + want); continue; }
    const missing = Object.keys(data[id]).filter(k => FIELDS.some(f => !data[id][k][f]));
    if (missing.length) { problems.push(id + '：選項 ' + missing.join(',') + ' 四個欄位沒寫滿'); continue; }

    const at = src.indexOf("id: '" + id + "'");
    if (at < 0) { problems.push(id + '：原始碼裡找不到這個 id'); continue; }
    const whyAt = src.indexOf('\n          why: ', at);
    if (whyAt < 0) { problems.push(id + '：找不到 why 那一行，沒改'); continue; }

    src = src.slice(0, whyAt) + '\n          ' + literal(data[id], '        ') + ',' + src.slice(whyAt);
    done++;
  }

  if (WRITE) fs.writeFileSync(full, src, 'utf8');
  console.log(job.scopeId + '　寫入 ' + done + ' 題');
  total += done;
}

console.log('\n合計 ' + total + ' 題，' + total * 3 + ' 條逐選項解析');
if (problems.length) {
  console.log('\n需要處理 ' + problems.length + ' 筆：');
  problems.forEach(p => console.log('  - ' + p));
}
console.log(WRITE ? '\n已寫回' : '\n這只是試跑，加 --write 才會寫檔');
