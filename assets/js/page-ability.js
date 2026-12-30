/* 程度檢測：選科目 → 各科選段考範圍 → 逐科作答 */
(function (FZA) {
  'use strict';

  var $ = FZA.$;
  var session = FZA.store.resolve();
  if (!session) { FZA.go('index.html'); return; }

  // stage: 'pick'（選科目） | 'scope'（選範圍） | 'quiz'（作答）
  var stage = 'pick';
  var quizAt = 0;          // 目前在考第幾科
  var picked = Object.keys(session.ability || {});

  function subjectsPicked() {
    return picked.map(function (id) { return FZA.bank.subject(id); }).filter(Boolean);
  }

  function rec(subjectId) {
    if (!session.ability[subjectId]) session.ability[subjectId] = { scopeId: '', answers: {}, doneAt: '' };
    // flags 記「我不確定，是猜的」與「學校還沒教過」，舊的紀錄沒有這個欄位要補上
    if (!session.ability[subjectId].flags) session.ability[subjectId].flags = {};
    return session.ability[subjectId];
  }

  function flagOf(r, itemId) { return (r.flags || {})[itemId] || ''; }

  function scopeOf(subjectId) {
    var r = session.ability[subjectId];
    return r && r.scopeId ? FZA.bank.scope(subjectId, r.scopeId) : null;
  }

  // 「處理完」= 有作答，或是孩子標了「學校還沒教過」（沒教過的題目不必硬猜）
  function answeredCount(subjectId) {
    var r = session.ability[subjectId];
    if (!r) return 0;
    var sc = scopeOf(subjectId);
    if (!sc) return Object.keys(r.answers || {}).length;
    var n = 0;
    (sc.items || []).forEach(function (item) {
      if (r.answers[item.id] !== undefined || flagOf(r, item.id) === 'unseen') n += 1;
    });
    return n;
  }

  /* ---------------- 第一步：選科目 ---------------- */

  function viewPick() {
    var host = $('#main');
    FZA.clear(host);
    host.appendChild(stepsBar('ability'));

    var all = FZA.bank.subjects();
    var card = FZA.el('div', { class: 'card' }, [
      head('1', '今天想測哪幾科？', '可以複選。每一科 8 題，大約 8 分鐘。只想測數學也可以。')
    ]);

    if (!all.length) {
      card.appendChild(FZA.el('div', { class: 'empty', text: '題庫還沒載入，請確認 assets/js/bank/ 底下的科目檔案。' }));
      host.appendChild(card);
      return;
    }

    var grid = FZA.el('div', { class: 'pickgrid' });
    all.forEach(function (s) {
      var on = picked.indexOf(s.id) >= 0;
      var ready = (s.scopes || []).some(FZA.bank.ready);
      grid.appendChild(FZA.el('button', {
        class: 'pick' + (on ? ' is-on' : ''),
        type: 'button',
        disabled: ready ? null : 'disabled',
        onclick: function () {
          if (on) {
            picked = picked.filter(function (id) { return id !== s.id; });
            delete session.ability[s.id];
          } else {
            picked.push(s.id);
            rec(s.id);
          }
          FZA.store.save(session);
          render();
        }
      }, [
        FZA.el('div', { class: 'pick__name', text: s.name }),
        FZA.el('div', {
          class: 'pick__meta',
          text: ready ? (on ? '已選取 ✓' : '每科 8 題') : '題庫準備中'
        })
      ]));
    });

    card.appendChild(grid);
    host.appendChild(card);
  }

  /* ---------------- 第二步：各科選範圍 ---------------- */

  function viewScope() {
    var host = $('#main');
    FZA.clear(host);
    host.appendChild(stepsBar('ability'));

    host.appendChild(FZA.el('div', { class: 'card' }, [
      head('2', '各科目前上到哪裡？', '選孩子最近剛考完、或正在上的那次段考範圍，測出來才準。')
    ]));

    subjectsPicked().forEach(function (s) {
      var r = rec(s.id);
      var card = FZA.el('div', { class: 'card' });
      card.appendChild(FZA.el('div', { class: 'card__head' }, [
        FZA.el('div', {}, [
          FZA.el('div', { class: 'card__title', text: s.name }),
          FZA.el('div', { class: 'card__note', id: 'note-' + s.id })
        ])
      ]));

      FZA.GRADES.forEach(function (g) {
        FZA.TERMS.forEach(function (t) {
          var rows = (s.scopes || []).filter(function (sc) {
            return sc.grade === g.id && sc.term === t.id;
          });
          if (!rows.length) return;

          card.appendChild(FZA.el('div', { class: 'subhead' }, [
            FZA.el('span', { text: g.name + ' ' + t.name }),
            FZA.el('span', { class: 'subhead__alt', text: '（' + g.alt + (t.id === 1 ? '上' : '下') + '）' }),
            g.id === session.student.grade
              ? FZA.el('span', { class: 'subhead__now', text: '目前年級' })
              : null
          ]));

          var grid = FZA.el('div', { class: 'scopegrid' });
          rows.forEach(function (sc) {
            var ready = FZA.bank.ready(sc);
            grid.appendChild(FZA.el('button', {
              class: 'scopebtn' + (r.scopeId === sc.id ? ' is-on' : ''),
              type: 'button',
              disabled: ready ? null : 'disabled',
              onclick: function () {
                if (r.scopeId !== sc.id) r.answers = {};
                r.scopeId = sc.id;
                r.doneAt = '';
                FZA.store.save(session);
                render();
              }
            }, [
              FZA.el('div', { class: 'scopebtn__name', text: FZA.EXAMS[sc.exam - 1].name }),
              FZA.el('div', { class: 'scopebtn__meta', text: ready ? sc.units : '題庫準備中' })
            ]));
          });
          card.appendChild(grid);
        });
      });

      host.appendChild(card);
      var note = $('#note-' + s.id);
      var sc = scopeOf(s.id);
      note.textContent = sc ? '已選：' + sc.name + '　' + sc.units : '還沒選範圍';
    });
  }

  /* ---------------- 第三步：作答 ---------------- */

  function viewQuiz() {
    var list = subjectsPicked();
    var s = list[quizAt];
    var r = rec(s.id);
    var sc = scopeOf(s.id);
    var host = $('#main');
    FZA.clear(host);
    host.appendChild(stepsBar('ability'));

    var tabs = FZA.el('div', { class: 'tabbar' });
    list.forEach(function (x, i) {
      var done = answeredCount(x.id) === ((scopeOf(x.id) || {}).items || []).length;
      tabs.appendChild(FZA.el('button', {
        class: (i === quizAt ? 'is-on' : '') + (done ? ' is-done' : ''),
        type: 'button',
        onclick: function () { quizAt = i; render(); window.scrollTo(0, 0); }
      }, [
        FZA.el('span', { text: x.short }),
        FZA.el('span', { class: 'tabbar__tick', text: done ? '✓' : String(answeredCount(x.id)) })
      ]));
    });
    host.appendChild(tabs);

    var card = FZA.el('div', { class: 'card' }, [
      head(String(quizAt + 1), s.name + '　' + sc.name, sc.units),
      FZA.el('div', {
        class: 'notice',
        text: '不會的題目不用猜。沒把握請按「我不確定，是猜的」，學校還沒上到請按「學校還沒教過」，這樣報告才測得準。'
      })
    ]);

    sc.items.forEach(function (item, qi) {
      var flag = flagOf(r, item.id);
      var unseen = flag === 'unseen';

      var q = FZA.el('div', { class: 'qcard' + (unseen ? ' is-unseen' : ''), id: 'q-' + item.id }, [
        FZA.el('div', { class: 'qcard__no' }, [FZA.el('span', { text: '第 ' + (qi + 1) + ' 題' })]),
        FZA.el('div', { class: 'qcard__stem', html: FZA.rich(item.stem) })
      ]);
      if (item.figure) q.appendChild(FZA.el('div', { class: 'qcard__figure', html: FZA.rich(item.figure) }));

      var opts = FZA.el('div', { class: 'opts' });
      item.options.forEach(function (text, oi) {
        opts.appendChild(FZA.el('button', {
          class: 'opt' + (r.answers[item.id] === oi ? ' is-on' : ''),
          type: 'button',
          onclick: function () {
            r.answers[item.id] = oi;
            // 既然選得出答案，就不再是「還沒教過」
            if (flagOf(r, item.id) === 'unseen') delete r.flags[item.id];
            FZA.store.save(session);
            render();
            var next = sc.items[qi + 1];
            if (next && r.answers[next.id] === undefined && flagOf(r, next.id) !== 'unseen') {
              var el = document.getElementById('q-' + next.id);
              if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }
        }, [
          FZA.el('span', { class: 'opt__key', text: 'ABCD'[oi] }),
          FZA.el('span', { html: FZA.rich(text) })
        ]));
      });
      q.appendChild(opts);

      /* 誠實作答鈕。沒有這兩個鈕，猜對會被當成學會、沒教過會被當成不會，
         報告就會把「學校還沒上到」誤判成「這個知識點落後」。 */
      function mark(key, label, note) {
        return FZA.el('button', {
          class: 'honest' + (flag === key ? ' is-on' : ''),
          type: 'button',
          title: note,
          onclick: function () {
            if (flagOf(r, item.id) === key) delete r.flags[item.id];
            else {
              r.flags[item.id] = key;
              // 標成沒教過就把答案清掉，避免亂選的那一下被算進成績
              if (key === 'unseen') delete r.answers[item.id];
            }
            FZA.store.save(session);
            render();
          }
        }, [FZA.el('span', { text: label })]);
      }

      q.appendChild(FZA.el('div', { class: 'honestbar' }, [
        mark('guess', '我不確定，是猜的', '有選答案但沒把握，報告會標成待確認，不會算成已經學會'),
        mark('unseen', '學校還沒教過', '這個範圍學校還沒上到，不列入正確率計算'),
        FZA.el('span', {
          class: 'honestbar__hint',
          text: flag === 'guess' ? '已標記：這題會列為待確認'
            : unseen ? '已標記：不列入正確率計算'
            : '沒把握或還沒上過，可以在這裡標起來'
        })
      ]));

      card.appendChild(q);
    });

    host.appendChild(card);
  }

  /* ---------------- 共用零件 ---------------- */

  function head(step, title, note) {
    return FZA.el('div', { class: 'card__head' }, [
      FZA.el('span', { class: 'card__step', text: step }),
      FZA.el('div', {}, [
        FZA.el('div', { class: 'card__title', text: title }),
        FZA.el('div', { class: 'card__note', text: note })
      ])
    ]);
  }

  function stepsBar() {
    var bar = FZA.el('div', { class: 'steps' });
    FZA.renderSteps(bar, 'ability');
    return bar;
  }

  /* ---------------- 控制列 ---------------- */

  function render() {
    $('#who-tag').textContent = session.student.name + '｜' + session.student.grade + ' 年級';

    if (stage === 'pick') {
      viewPick();
      $('#dock-info').textContent = picked.length ? '已選 ' + picked.length + ' 科' : '請至少選一科';
      $('#btn-next').textContent = '選段考範圍 →';
      $('#btn-next').disabled = !picked.length;
      $('#btn-back').textContent = '← 回個性檢測';
      return;
    }

    if (stage === 'scope') {
      viewScope();
      var missing = subjectsPicked().filter(function (s) { return !scopeOf(s.id); });
      $('#dock-info').textContent = missing.length
        ? '還有 ' + missing.map(function (s) { return s.short; }).join('、') + ' 沒選範圍'
        : '範圍都選好了，共 ' + (picked.length * 8) + ' 題';
      $('#btn-next').textContent = '開始作答 →';
      $('#btn-next').disabled = missing.length > 0;
      $('#btn-back').textContent = '← 改選科目';
      return;
    }

    viewQuiz();
    var list = subjectsPicked();
    var cur = list[quizAt];
    var total = ((scopeOf(cur.id) || {}).items || []).length;
    var got = answeredCount(cur.id);
    var allDone = list.every(function (s) {
      return answeredCount(s.id) === ((scopeOf(s.id) || {}).items || []).length;
    });
    var curRec = rec(cur.id);
    var unseenN = Object.keys(curRec.flags || {}).filter(function (k) {
      return curRec.flags[k] === 'unseen';
    }).length;
    $('#dock-info').textContent = cur.short + ' ' + got + ' / ' + total +
      (unseenN ? '（其中 ' + unseenN + ' 題標為還沒教過）' : '') +
      (allDone ? '｜全部作答完畢' : '');
    $('#btn-next').textContent = allDone ? '交卷，看報告 →'
      : (quizAt < list.length - 1 ? '下一科 →' : '還有題目沒作答');
    $('#btn-next').disabled = !allDone && got < total;
    $('#btn-back').textContent = quizAt > 0 ? '← 上一科' : '← 改選範圍';
  }

  $('#btn-next').addEventListener('click', function () {
    if (stage === 'pick') { stage = 'scope'; window.scrollTo(0, 0); render(); return; }
    if (stage === 'scope') { stage = 'quiz'; quizAt = 0; window.scrollTo(0, 0); render(); return; }

    var list = subjectsPicked();
    var allDone = list.every(function (s) {
      return answeredCount(s.id) === ((scopeOf(s.id) || {}).items || []).length;
    });
    if (allDone) {
      list.forEach(function (s) { rec(s.id).doneAt = new Date().toISOString(); });
      session.finishedAt = new Date().toISOString();
      FZA.store.save(session);
      FZA.go('report.html', { s: session.id });
      return;
    }
    if (quizAt < list.length - 1) { quizAt += 1; window.scrollTo(0, 0); render(); }
  });

  $('#btn-back').addEventListener('click', function () {
    if (stage === 'pick') { FZA.go('persona.html', { s: session.id, side: 'parent' }); return; }
    if (stage === 'scope') { stage = 'pick'; window.scrollTo(0, 0); render(); return; }
    if (quizAt > 0) { quizAt -= 1; window.scrollTo(0, 0); render(); return; }
    stage = 'scope';
    window.scrollTo(0, 0);
    render();
  });

  // 之前做到一半的：直接跳到該在的那一步
  if (picked.length) {
    var hasScope = subjectsPicked().every(function (s) { return !!scopeOf(s.id); });
    if (hasScope) stage = answeredCount(picked[0]) ? 'quiz' : 'scope';
    else stage = 'scope';
  }

  render();
})(window.FZA);
