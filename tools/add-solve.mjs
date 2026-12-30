/* 從既有的 why 切出中性的「通用解法」，寫成 solve 欄位。

   為什麼需要這個：原本的 why 只有一條，裡面常常夾著「常見錯誤是選 A…」這種
   指名特定錯誤選項的句子。孩子選的是 C，報告卻在解釋 A，就會對不上。
   改版後報告的通用解法只讀 solve，solve 裡不能出現任何指涉特定選項的句子。

   用法：node tools/add-solve.mjs            （只看會改成什麼，不寫檔）
         node tools/add-solve.mjs --write    （寫回題庫檔） */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const DIR = path.join(process.cwd(), 'assets/js/bank');
const WRITE = process.argv.includes('--write');

// 指涉特定錯誤選項、或帶有「孩子一定是怎麼想」口吻的句子，都不能留在通用解法裡
export const TRIGGER = /選項\s*[ABCD]|選\s*[ABCD][^\u4e00-\u9fffA-Za-z]|誤選|錯選|常見錯誤|常犯|容易誤|最常錯|易錯|常被誤|誤把|誤以為|誤讀|也不對|才對|是把|是誤|學生常|孩子常|最無疑義|最為明確|但本題|但此題/;

export function splitWhy(why) {
  const parts = String(why).split(/(?<=。)/);
  const keep = [];
  const drop = [];
  for (const s of parts) (TRIGGER.test(s) ? drop : keep).push(s);
  return { solve: keep.join('').trim(), dropped: drop.join('').trim() };
}

// 切完會變空的少數幾題，中性說明要自己寫
const MANUAL = {
  'jh-chinese-g8t1e2-q8': '文章寫蜜源在 100 公尺以內時，蜜蜂會跳圓形舞；距離更遠才改跳搖擺舞。先在文章裡找出「距離」和「舞蹈種類」這兩個詞出現的位置，再把它們配起來。',
  'jh-chinese-g9t2e3-q3': '文章同時提到兩件事：對農業有利、能補充水庫水量，以及可能引發土石流。要找的是把正反兩面都寫進去的那一個敘述。',
  'jh-civics-g9t2e3-q6': '公民科技指的是把數位工具用來強化政府課責與公民參與，例如問題回報 App、開放資料平台、線上公聽會。判斷時要看這項工具有沒有讓民眾實際參與或監督。'
};

const files = fs.readdirSync(DIR)
  .filter(f => f.endsWith('.js') && !f.startsWith('_') && f !== 'index.js');

let totalAdded = 0;
let totalTrimmed = 0;
const stillDirty = [];

for (const file of files) {
  const full = path.join(DIR, file);
  let src = fs.readFileSync(full, 'utf8');

  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  const subjectId = file.replace(/\.js$/, '');
  const bank = sandbox.window.FZA_BANK[subjectId];

  let added = 0;
  let trimmed = 0;

  for (const sc of bank.scopes) {
    for (const it of sc.items) {
      if (it.solve) continue;
      const { solve, dropped } = splitWhy(it.why);
      const text = MANUAL[it.id] || solve;
      if (!text) { stillDirty.push(it.id + '　（切完是空的，請補 MANUAL）'); continue; }
      if (TRIGGER.test(text)) { stillDirty.push(it.id + '　' + text); continue; }
      if (dropped) trimmed++;
      added++;

      // 直接改原始字串，才不會把註解、縮排、引號風格洗掉
      const needle = "          why: '" + it.why.replace(/'/g, "\\'") + "'";
      if (src.indexOf(needle) < 0) { stillDirty.push(it.id + '　（在原始碼裡找不到 why，沒改）'); continue; }
      const line = "          solve: '" + text.replace(/'/g, "\\'") + "',\n" + needle;
      src = src.replace(needle, line);
    }
  }

  if (WRITE) fs.writeFileSync(full, src, 'utf8');
  console.log(`${file}  補上 solve ${added} 題，其中 ${trimmed} 題有切掉指涉錯誤選項的句子`);
  totalAdded += added;
  totalTrimmed += trimmed;
}

console.log(`\n合計 ${totalAdded} 題，${totalTrimmed} 題原本的 why 夾著特定錯誤選項的解釋`);
if (stillDirty.length) {
  console.log(`\n需要人工處理 ${stillDirty.length} 題：`);
  stillDirty.forEach(s => console.log('  - ' + s));
}
console.log(WRITE ? '\n已寫回' : '\n這只是試跑，加 --write 才會寫檔');
