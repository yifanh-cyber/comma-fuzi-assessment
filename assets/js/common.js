/* 夫子一對一入班檢測系統 — 共用工具 */
window.FZA = window.FZA || {};

(function (FZA) {
  'use strict';

  /* ---------- DOM ---------- */

  FZA.el = function (tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'class') node.className = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) {
      if (c === null || c === undefined) return;
      node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return node;
  };

  FZA.$ = function (sel, root) { return (root || document).querySelector(sel); };
  FZA.$$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  FZA.clear = function (node) { while (node.firstChild) node.removeChild(node.firstChild); };

  /* ---------- 網址 ---------- */

  FZA.query = function (key) {
    return new URLSearchParams(window.location.search).get(key);
  };

  FZA.go = function (page, params) {
    var qs = new URLSearchParams(params || {}).toString();
    window.location.href = page + (qs ? '?' + qs : '');
  };

  /* ---------- 日期 ---------- */

  FZA.today = function () {
    var d = new Date();
    return [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, '0'),
      String(d.getDate()).padStart(2, '0')
    ].join('-');
  };

  FZA.prettyDate = function (iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return iso || '';
    return +p[0] + ' 年 ' + +p[1] + ' 月 ' + +p[2] + ' 日';
  };

  /* ---------- 提示 ---------- */

  var toastTimer = null;
  FZA.toast = function (message, kind) {
    var box = FZA.$('#fza-toast');
    if (!box) {
      box = FZA.el('div', { id: 'fza-toast', class: 'toast' });
      document.body.appendChild(box);
    }
    box.textContent = message;
    box.className = 'toast is-on' + (kind ? ' toast--' + kind : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.className = 'toast'; }, 2600);
  };

  /* ---------- 頂部列與步驟條 ---------- */

  FZA.STEPS = [
    { key: 'intake', label: '建立資料' },
    { key: 'persona', label: '個性檢測' },
    { key: 'ability', label: '程度檢測' },
    { key: 'report', label: '檢測報告' }
  ];

  FZA.renderSteps = function (host, currentKey) {
    if (!host) return;
    FZA.clear(host);
    var at = FZA.STEPS.map(function (s) { return s.key; }).indexOf(currentKey);
    FZA.STEPS.forEach(function (step, i) {
      if (i) host.appendChild(FZA.el('span', { class: 'steps__line' }));
      var cls = 'steps__item' + (i === at ? ' is-on' : i < at ? ' is-done' : '');
      host.appendChild(FZA.el('span', { class: cls }, [
        FZA.el('span', { class: 'steps__dot', text: i < at ? '✓' : String(i + 1) }),
        FZA.el('span', { text: step.label })
      ]));
    });
  };

  /* ---------- 小工具 ---------- */

  FZA.shuffle = function (list, seed) {
    var a = list.slice();
    var r = seed || 1;
    for (var i = a.length - 1; i > 0; i--) {
      r = (r * 1103515245 + 12345) % 2147483648;
      var j = r % (i + 1);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  FZA.pct = function (n, d) { return d ? Math.round((n / d) * 100) : 0; };

  // 題庫裡的次方寫成 x^2 或 x^(-4)，顯示時轉成上標
  // 兩種寫法分開比對：^(n) 的括號是指數自己的，^n 後面的 ) 是算式的，不能一起吃掉
  var SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
  function sup(n) {
    return n.split('').map(function (c) { return SUP[c] || c; }).join('');
  }
  FZA.math = function (text) {
    return String(text).replace(/\^\((-?\d+)\)|\^(-?\d+)/g, function (_, inParen, bare) {
      return sup(inParen === undefined ? bare : inParen);
    });
  };

  FZA.esc = function (text) {
    return String(text === null || text === undefined ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  // 題庫用 __畫線__ 標記要替換／畫線的那一段，輸出成真正的底線
  FZA.rich = function (text) {
    return FZA.esc(FZA.math(text)).replace(/__([^_]+)__/g, '<span class="ul">$1</span>');
  };

  // 純文字輸出（複製、PNG）不能有標記符號，拿掉底線記號只留文字
  FZA.plain = function (text) {
    return String(FZA.math(text)).replace(/__([^_]+)__/g, '$1');
  };

  FZA.pref = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('fza.pref.' + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('fza.pref.' + key, JSON.stringify(value)); } catch (e) {}
    }
  };

  /* ---------- 題庫查詢 ---------- */

  FZA.bank = {
    subjects: function () {
      var all = window.FZA_BANK || {};
      return (window.FZA_SUBJECT_ORDER || Object.keys(all))
        .map(function (id) { return all[id]; })
        .filter(Boolean);
    },
    subject: function (id) { return (window.FZA_BANK || {})[id] || null; },
    scope: function (subjectId, scopeId) {
      var s = FZA.bank.subject(subjectId);
      if (!s) return null;
      var hit = null;
      (s.scopes || []).some(function (sc) {
        if (sc.id === scopeId) { hit = sc; return true; }
        return false;
      });
      return hit;
    },
    // 這個範圍有沒有題目（題庫分批補齊，沒題目的要擋住）
    ready: function (scope) { return !!(scope && scope.items && scope.items.length); }
  };

  FZA.GRADES = [
    { id: 7, name: '七年級', alt: '國一' },
    { id: 8, name: '八年級', alt: '國二' },
    { id: 9, name: '九年級', alt: '國三' }
  ];

  FZA.gradeName = function (id) {
    for (var i = 0; i < FZA.GRADES.length; i++) {
      if (FZA.GRADES[i].id === Number(id)) return FZA.GRADES[i].name;
    }
    return id + ' 年級';
  };

  FZA.TERMS = [
    { id: 1, name: '上學期' },
    { id: 2, name: '下學期' }
  ];

  FZA.EXAMS = [
    { id: 1, name: '第一次段考' },
    { id: 2, name: '第二次段考' },
    { id: 3, name: '第三次段考' }
  ];
})(window.FZA);
