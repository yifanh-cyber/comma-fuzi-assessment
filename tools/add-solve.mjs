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

/* 光靠關鍵詞抓不乾淨：英文題的「選 They 是忽略了 I 在其中」沒有任何關鍵詞，
   但它一樣是在解釋某個特定錯誤選項。所以再比對這一題自己的錯誤選項文字。

   比對要設防護，不然數學題會整段被砍光：
   選項是 -9 / -3 / 0 / 4 時，解析「-9 < -3 < 0 < 4」會同時命中四個選項。 */
function wrongOptionProbes(item) {
  const right = String(item.options[item.answer]);
  return item.options
    .filter((_, i) => i !== item.answer)
    .map(o => String(o).replace(/[。．.\s]+$/, '').trim())
    .filter(o => o.length >= 2)
    .filter(o => !/^[\d\s\-+×÷=.,()°%／/＝～~<>]+$/.test(o))   // 純數字算式不能當線索
    .filter(o => right.indexOf(o) < 0 && o.indexOf(right) < 0); // 和正解重疊的也不能用
}

function mentions(sentence, probe) {
  // 純英文選項要卡字界，否則 He 會在 Here、The 裡面誤判
  if (/^[\x20-\x7e]+$/.test(probe)) {
    const esc = probe.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|[^A-Za-z])' + esc + '($|[^A-Za-z])').test(sentence);
  }
  return sentence.indexOf(probe) >= 0;
}

export function splitWhy(why, item) {
  const probes = item ? wrongOptionProbes(item) : [];
  const parts = String(why).split(/(?<=。)/);
  const keep = [];
  const drop = [];
  for (const s of parts) {
    const dirty = TRIGGER.test(s) || probes.some(p => mentions(s, p));
    (dirty ? drop : keep).push(s);
  }
  return { solve: keep.join('').trim(), dropped: drop.join('').trim() };
}

/* 原本的 why 整段都在逐一點評各個選項，切完會變成空的。
   這些題的通用解法要改寫成「這類題目怎麼判斷」，不提任何特定選項。 */
const MANUAL = {
  'jh-chinese-g7t2e1-q3': '副詞用來修飾動詞或形容詞，說明程度、時間或方式。判斷時先找出被修飾的那個詞，再看修飾它的是不是副詞。',
  'jh-chinese-g7t2e1-q8': '受詞是動作所指向的對象。先找出句子的動詞，再問「動詞＋什麼」，答案就是受詞。',
  'jh-chinese-g9t1e1-q1': '這類題要逐個檢查有沒有同音或形近的錯字。把每個詞拆開想它的本意，字義對得上才是正確寫法。',
  'jh-chinese-g8t1e2-q8': '文章寫蜜源在 100 公尺以內時，蜜蜂會跳圓形舞；距離更遠才改跳搖擺舞。先在文章裡找出「距離」和「舞蹈種類」這兩個詞出現的位置，再把它們配起來。',
  'jh-chinese-g9t2e3-q3': '文章同時提到兩件事：對農業有利、能補充水庫水量，以及可能引發土石流。正確敘述要正反兩面都涵蓋。',
  'jh-civics-g7t1e3-q2': '道德靠內在良知與社會輿論維持，沒有國家強制力；法律違反後可由國家依法制裁。判斷時要看違反之後「由誰來罰、依據什麼來罰」。',
  'jh-civics-g9t2e3-q6': '公民科技指的是運用數位工具強化政府課責與公民參與，例如問題回報 App、開放資料平台、線上公聽會。判斷時要看這項工具有沒有讓民眾實際參與或監督。',
  'jh-english-g7t1e1-q4': '人稱代名詞放在動詞或介系詞後面時要用受格。先確認這個代名詞在句子裡是當主詞還是當受詞，再決定用哪一格。',
  'jh-english-g7t1e2-q6': '代名詞後面緊接著名詞時，要用所有格形式（他的、她的、我的）。先看空格後面有沒有名詞，有就用所有格。',
  'jh-english-g7t2e3-q5': 'can 本身就是助動詞，否定時直接在後面加 not，寫成 cannot 或 can\u2019t，不需要再借用其他助動詞。',
  'jh-english-g8t2e1-q5': 'good 的比較級與最高級是不規則變化：good → better → best，要整組背起來，不能套一般的 -er / more 規則。',
  'jh-english-g8t2e3-q2': '授與動詞改寫時，介系詞要看動詞屬於哪一類：give、send、teach 這類用 to；make、buy、cook、bake 這類用 for。',
  'jh-english-g9t1e1-q7': '現在完成式的結構是 have / has + 過去分詞。write 的三態是 write – wrote – written，要挑的是過去分詞那一個。',
  'jh-english-g9t1e3-q2': '關係代名詞要看先行詞是人還是物、在子句裡當主詞還是受詞。先行詞是物、在子句裡當主詞時用 which 或 that。',
  'jh-geography-g7t1e2-q7': '題目問的是台灣海峽中的島嶼。判斷時先確認每個島嶼在台灣的哪一側：台灣海峽在西，太平洋在東。',
  'jh-history-g8t1e3-q8': '三省的分工是：中書省草擬詔令、門下省審核封駁、尚書省負責執行，三者互相制衡。要先確認每個機構負責流程中的哪一段。',
  'jh-math-g7t2e2-q1': '解一元一次不等式的步驟和解方程式一樣：先移項整理，再把 x 的係數除掉。係數是正數時不等號方向不變。',
  'jh-science-g7t1e1-q1': '科學方法的順序是：提出問題 → 蒐集資料 → 提出假說 → 設計實驗 → 得出結論。要先確認每個階段在流程中的位置。',
  'jh-science-g7t1e1-q8': '生命的組成層次由小到大是：細胞 → 組織 → 器官 → 系統 → 個體。題目描述的是哪一層，就對應到哪一個名稱。',
  'jh-science-g7t2e1-q1': '神經元各部位分工明確：樹突接收訊號、軸突傳出訊號、突觸是神經元之間的接點、髓鞘包覆軸突加速傳導。先看題目問的是「接收」還是「傳出」。',
  'jh-science-g7t2e1-q8': '光線經角膜與水晶體折射後，在視網膜上成倒立的影像，再由視神經傳到大腦轉成正立的視覺。要找的是真正具有感光細胞的構造。'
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
      const { solve, dropped } = splitWhy(it.why, it);
      const text = MANUAL[it.id] || solve;
      if (!text) { stillDirty.push(it.id + '　（切完是空的，請補 MANUAL）／原 why：' + it.why); continue; }
      if (TRIGGER.test(text)) { stillDirty.push(it.id + '　' + text); continue; }
      if (dropped) trimmed++;
      added++;

      // 直接改原始字串，才不會把註解、縮排、引號風格洗掉。
      // 題庫裡單引號與雙引號兩種寫法都有（why 本身含 ' 的就會改用 "），兩種都要試
      const quoted = [
        "'" + it.why.replace(/'/g, "\\'") + "'",
        '"' + it.why.replace(/"/g, '\\"') + '"'
      ];
      const needle = quoted.map(q => '          why: ' + q).find(n => src.indexOf(n) >= 0);
      if (!needle) { stillDirty.push(it.id + '　（在原始碼裡找不到 why，沒改）'); continue; }
      // solve 自己的引號也要挑一個不會撞到的
      const body = text.indexOf("'") >= 0
        ? '"' + text.replace(/"/g, '\\"') + '"'
        : "'" + text + "'";
      src = src.replace(needle, '          solve: ' + body + ',\n' + needle);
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
