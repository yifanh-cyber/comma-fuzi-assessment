/* 檢測紀錄儲存 — 一次檢測是一筆 session，存在這台平板的 localStorage */
(function (FZA) {
  'use strict';

  var KEY = 'fza.sessions';
  var CUR = 'fza.current';

  function readAll() {
    try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; }
  }

  function writeAll(map) {
    try { localStorage.setItem(KEY, JSON.stringify(map)); } catch (e) {
      FZA.toast('這台裝置的儲存空間已滿，舊紀錄請先匯出', 'bad');
    }
  }

  function newId() {
    return 'S' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  FZA.store = {
    newId: newId,

    create: function (info) {
      var id = newId();
      var all = readAll();
      all[id] = {
        id: id,
        createdAt: new Date().toISOString(),
        date: FZA.today(),
        student: {
          name: info.name || '',
          grade: Number(info.grade) || 7,
          school: info.school || '',
          guardian: info.guardian || '',
          contact: info.contact || '',
          note: info.note || ''
        },
        persona: { student: {}, parent: {} },   // dimId -> 0..3
        // subjectId -> { scopeId, answers: {itemId: idx}, flags: {itemId: 'guess'|'unseen'}, doneAt }
        ability: {},
        finishedAt: ''
      };
      writeAll(all);
      localStorage.setItem(CUR, id);
      return all[id];
    },

    get: function (id) { return readAll()[id] || null; },

    list: function () {
      var all = readAll();
      return Object.keys(all)
        .map(function (k) { return all[k]; })
        .sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
    },

    currentId: function () { return localStorage.getItem(CUR) || ''; },
    setCurrent: function (id) { localStorage.setItem(CUR, id); },

    save: function (session) {
      if (!session || !session.id) return;
      var all = readAll();
      all[session.id] = session;
      writeAll(all);
    },

    patch: function (id, fn) {
      var all = readAll();
      if (!all[id]) return null;
      fn(all[id]);
      writeAll(all);
      return all[id];
    },

    remove: function (id) {
      var all = readAll();
      delete all[id];
      writeAll(all);
      if (localStorage.getItem(CUR) === id) localStorage.removeItem(CUR);
    },

    // 從網址或「上次這台平板用的」取出目前這筆
    resolve: function () {
      var id = FZA.query('s') || FZA.store.currentId();
      var hit = id ? FZA.store.get(id) : null;
      if (hit) FZA.store.setCurrent(hit.id);
      return hit;
    },

    exportJSON: function () {
      return JSON.stringify({ exportedAt: new Date().toISOString(), sessions: readAll() }, null, 2);
    }
  };
})(window.FZA);
