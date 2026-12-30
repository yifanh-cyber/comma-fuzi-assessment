/*
 * 把題庫的正解位置重新打散，避免「整科猛按 B」就能拿一半分數。
 *
 *   node tools/balance-answers.mjs jh-english          # 試跑，只印結果
 *   node tools/balance-answers.mjs jh-english --write  # 真的改檔
 *
 * 做法是「旋轉選項陣列、同步改 answer」，選項文字一個字都不動，
 * 所以不會改到題意。遇到下面兩種題目會跳過不動：
 *   1. why / hint / stem 裡寫了「選項 B」這類字樣，換位置會讓說明對不上
 *   2. 四個選項都是數字（照慣例要由小到大排），重排會很怪
 */

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BANK = path.join(ROOT, 'assets/js/bank');

const LETTER_REF = /選項\s*[ABCD]|\([ABCD]\)|（[ABCD]）|[ABCD]\s*選項/;
const NUMERIC = /^[-−–+]?[\d.,/^()]+\s*\S{0,4}$/;

/* ---------- 來源碼的定位與改寫 ---------- */

// 從 from 開始找第一個 '['，回傳 [起點, 終點)（含中括號），括號與引號都會正確配對
function arraySpan(src, from) {
  const open = src.indexOf('[', from);
  if (open < 0) return null;
  let depth = 0;
  let quote = null;
  for (let i = open; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '\'' || c === '"') { quote = c; continue; }
    if (c === '[') depth++;
    else if (c === ']') { depth--; if (!depth) return [open, i + 1]; }
  }
  return null;
}

// 把 '[a, b, c]' 拆成 ['a', 'b', 'c'] 的「原始字面值」，保留跳脫字元
function splitElements(literal) {
  const body = literal.slice(1, -1);
  const out = [];
  let depth = 0;
  let quote = null;
  let start = 0;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (quote) {
      if (c === '\\') i++;
      else if (c === quote) quote = null;
      continue;
    }
    if (c === '\'' || c === '"') { quote = c; continue; }
    if (c === '[' || c === '(' || c === '{') depth++;
    else if (c === ']' || c === ')' || c === '}') depth--;
    else if (c === ',' && !depth) { out.push(body.slice(start, i)); start = i + 1; }
  }
  out.push(body.slice(start));
  return out;
}

/* ---------- 配位 ---------- */

// 每個 scope 8 題，正解位置盡量各佔 2 題。
// 固定不動的題目先佔位，剩下的名額再輪流發給可以動的題目。
function assignTargets(items, movable) {
  const quota = [0, 1, 2, 3].map(() => Math.floor(items.length / 4));
  let extra = items.length % 4;
  for (let i = 0; extra > 0; i = (i + 1) % 4, extra--) quota[i]++;

  items.forEach((it, i) => { if (!movable[i]) quota[it.answer]--; });

  const pool = [];
  quota.forEach((n, pos) => { for (let i = 0; i < n; i++) pool.push(pos); });
  pool.sort((a, b) => a - b);

  const targets = new Array(items.length).fill(null);
  let at = 0;
  items.forEach((it, i) => {
    if (!movable[i]) return;
    // 名額可能因為固定題佔用而不足，不夠就維持原位
    targets[i] = at < pool.length ? pool[at++] : it.answer;
  });
  return targets;
}

/* ---------- 主流程 ---------- */

function run(file, write) {
  const full = path.join(BANK, file);
  let src = fs.readFileSync(full, 'utf8');

  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(src, ctx, { filename: file });
  const subjectId = Object.keys(ctx.window.FZA_BANK || {})[0];
  if (!subjectId) { console.log(`${file}  找不到 FZA_BANK，跳過`); return false; }
  const subject = ctx.window.FZA_BANK[subjectId];

  const before = [0, 0, 0, 0];
  const after = [0, 0, 0, 0];
  const edits = [];
  let skipped = 0;

  for (const scope of subject.scopes || []) {
    const items = scope.items || [];
    const movable = items.map((it) => {
      const text = [it.why, it.hint, it.stem].join(' ');
      if (LETTER_REF.test(text)) return false;
      if (it.options.every((o) => NUMERIC.test(String(o).trim()))) return false;
      return true;
    });
    const targets = assignTargets(items, movable);

    items.forEach((it, i) => {
      before[it.answer]++;
      if (!movable[i]) { skipped++; after[it.answer]++; return; }
      const target = targets[i];
      after[target]++;
      if (target === it.answer) return;

      // 旋轉：把正解從 answer 挪到 target，其餘維持環狀相對順序
      const shift = (target - it.answer + 4) % 4;
      edits.push({ id: it.id, shift, answer: target });
    });
  }

  for (const edit of edits) {
    const idAt = src.indexOf(`id: '${edit.id}'`);
    if (idAt < 0) throw new Error(`找不到題目 ${edit.id}`);

    const optAt = src.indexOf('options:', idAt);
    const span = arraySpan(src, optAt);
    if (!span) throw new Error(`${edit.id} 的 options 解析失敗`);

    const literal = src.slice(span[0], span[1]);
    const parts = splitElements(literal);
    const rotated = parts.map((_, i) => parts[(i - edit.shift + 4) % 4]);
    // 元素字面值自帶前後空白，旋轉後要把縮排重新對齊
    const trimmed = rotated.map((p) => p.trim());
    const lead = parts[0].match(/^\s*/)[0];
    const gap = parts.length > 1 ? parts[1].match(/^\s*/)[0] : ' ';
    const rebuilt = '[' + lead + trimmed.join(',' + gap) + parts[parts.length - 1].match(/\s*$/)[0] + ']';

    src = src.slice(0, span[0]) + rebuilt + src.slice(span[1]);

    const ansAt = src.indexOf('answer:', idAt);
    const ansEnd = src.indexOf(',', ansAt);
    src = src.slice(0, ansAt) + `answer: ${edit.answer}` + src.slice(ansEnd);
  }

  const n = before.reduce((a, b) => a + b, 0);
  const show = (c) => c.map((x, i) => `${'ABCD'[i]}:${String(x).padStart(3)}(${String(Math.round((x / n) * 100)).padStart(2)}%)`).join(' ');
  console.log(`${subjectId.padEnd(12)} ${n} 題，改了 ${edits.length} 題，跳過 ${skipped} 題`);
  console.log(`  改前 ${show(before)}`);
  console.log(`  改後 ${show(after)}`);

  if (write && edits.length) {
    // 改完要能跑、且題目內容必須一字未動，否則不寫回
    const check = { window: {} };
    vm.createContext(check);
    vm.runInContext(src, check, { filename: file });
    const out = check.window.FZA_BANK[subjectId];

    subject.scopes.forEach((scope, si) => {
      (scope.items || []).forEach((it, ii) => {
        const now = out.scopes[si].items[ii];
        if (now.options[now.answer] !== it.options[it.answer]) {
          throw new Error(`${it.id} 的正解內容變了，已中止`);
        }
        if ([...now.options].sort().join('|') !== [...it.options].sort().join('|')) {
          throw new Error(`${it.id} 的選項內容變了，已中止`);
        }
      });
    });

    fs.writeFileSync(full, src);
    console.log('  已寫回');
  }
  return true;
}

const args = process.argv.slice(2);
const write = args.includes('--write');
const only = args.filter((a) => !a.startsWith('--'));
const files = fs.readdirSync(BANK)
  .filter((f) => /^jh-.*\.js$/.test(f))
  .filter((f) => !only.length || only.some((o) => f.includes(o)));

if (!write) console.log('（試跑，沒有改檔；要真的改請加 --write）\n');
files.forEach((f) => run(f, write));
