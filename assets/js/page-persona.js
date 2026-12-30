/* 個性檢測：孩子自填 5 題、家長填 5 題 */
(function (FZA) {
  'use strict';

  var $ = FZA.$;
  var P = window.FZA_PERSONA;

  var session = FZA.store.resolve();
  if (!session) { FZA.go('index.html'); return; }

  var SIDES = [
    {
      key: 'student',
      tab: '孩子作答',
      title: '這幾題給孩子自己點',
      note: '沒有標準答案，照平常真實的樣子選就好。把平板交給孩子。',
      list: P.student
    },
    {
      key: 'parent',
      tab: '家長作答',
      title: '這幾題麻煩家長',
      note: '請用您平常在家看到的樣子來選，跟孩子的答案不一樣也沒關係——那個落差本身就是有用的訊息。',
      list: P.parent
    }
  ];

  var side = (FZA.query('side') === 'parent') ? 1 : 0;

  function answers() { return session.persona[SIDES[side].key]; }

  function paintTabs() {
    var host = $('#side-tabs');
    FZA.clear(host);
    SIDES.forEach(function (s, i) {
      var filled = Object.keys(session.persona[s.key] || {}).length;
      var done = filled === s.list.length;
      host.appendChild(FZA.el('button', {
        class: 'tabbar__btn' + (i === side ? ' is-on' : '') + (done ? ' is-done' : ''),
        type: 'button',
        onclick: function () { side = i; paint(); }
      }, [
        FZA.el('span', { text: s.tab }),
        FZA.el('span', { class: 'tabbar__tick', text: done ? '✓' : filled ? filled + '/' + s.list.length : '' })
      ]));
    });
  }

  function paintQuestions() {
    var cfg = SIDES[side];
    var host = $('#qlist');
    FZA.clear(host);
    var ans = answers();

    cfg.list.forEach(function (q, qi) {
      var dim = P.dims.filter(function (d) { return d.id === q.dim; })[0];
      var card = FZA.el('div', { class: 'qcard' }, [
        FZA.el('div', { class: 'qcard__no' }, [
          FZA.el('span', { text: 'Q' + (qi + 1) }),
          FZA.el('span', { class: 'qcard__tag', text: dim.name })
        ]),
        FZA.el('div', { class: 'qcard__stem', text: q.stem })
      ]);

      var opts = FZA.el('div', { class: 'opts' });
      q.options.forEach(function (text, oi) {
        opts.appendChild(FZA.el('button', {
          class: 'opt' + (ans[q.id] === oi ? ' is-on' : ''),
          type: 'button',
          onclick: function () {
            ans[q.id] = oi;
            FZA.store.save(session);
            paint();
            var next = cfg.list[qi + 1];
            if (next && ans[next.id] === undefined) {
              var el = document.getElementById('q-' + next.id);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        }, [
          FZA.el('span', { class: 'opt__key', text: 'ABCD'[oi] }),
          FZA.el('span', { text: text })
        ]));
      });

      card.appendChild(opts);
      card.id = 'q-' + q.id;
      host.appendChild(card);
    });
  }

  function paint() {
    var cfg = SIDES[side];
    $('#who-tag').textContent = session.student.name + '｜' + session.student.grade + ' 年級';
    $('#side-title').textContent = cfg.title;
    $('#side-note').textContent = cfg.note;
    $('#side-icon').textContent = side === 0 ? '孩' : '家';
    paintTabs();
    paintQuestions();

    var filled = Object.keys(answers()).length;
    var total = cfg.list.length;
    var bothDone = SIDES.every(function (s) {
      return Object.keys(session.persona[s.key] || {}).length === s.list.length;
    });

    $('#dock-info').textContent = cfg.tab + ' ' + filled + ' / ' + total +
      (bothDone ? '｜兩份都填完了' : '');
    $('#btn-next').textContent = side === 0
      ? (bothDone ? '進入程度檢測 →' : '換家長作答 →')
      : (bothDone ? '進入程度檢測 →' : '回到孩子那五題 →');
    $('#btn-next').disabled = filled < total && !bothDone;
  }

  $('#btn-next').addEventListener('click', function () {
    var bothDone = SIDES.every(function (s) {
      return Object.keys(session.persona[s.key] || {}).length === s.list.length;
    });
    if (bothDone) { FZA.go('ability.html', { s: session.id }); return; }
    side = side === 0 ? 1 : 0;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    paint();
  });

  $('#btn-back').addEventListener('click', function () {
    FZA.go('index.html');
  });

  paint();
})(window.FZA);
