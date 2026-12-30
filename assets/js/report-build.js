/* 把一筆檢測整理成報告資料，HTML、純文字、圖片三種輸出共用這一份 */
(function (FZA) {
  'use strict';

  var LEVELS = [
    { min: 85, key: 'ok',  label: '這個範圍已經穩了',     plan: '可以直接往下一個單元走，這裡只要偶爾複習。' },
    { min: 60, key: 'ok',  label: '大致學會，細節要補',   plan: '觀念有了，缺的是熟練度。用同型題各練三題就能補起來。' },
    { min: 40, key: 'mid', label: '一半會一半不會',       plan: '要回頭把下面這幾個點重教一次，不建議直接往前推進度。' },
    { min: 0,  key: 'bad', label: '這個範圍要從頭補',     plan: '前面的基礎沒接上，建議先退回上一個範圍確認，再回來處理這裡。' }
  ];

  function levelOf(pct) {
    for (var i = 0; i < LEVELS.length; i++) if (pct >= LEVELS[i].min) return LEVELS[i];
    return LEVELS[LEVELS.length - 1];
  }

  FZA.buildReport = function (session) {
    var subjects = Object.keys(session.ability || {}).map(function (subjectId) {
      var s = FZA.bank.subject(subjectId);
      var r = session.ability[subjectId];
      if (!s || !r || !r.scopeId) return null;
      var sc = FZA.bank.scope(subjectId, r.scopeId);
      if (!sc) return null;

      var weak = [];
      var strong = [];
      (sc.items || []).forEach(function (item) {
        var picked = r.answers[item.id];
        var right = picked === item.answer;
        (right ? strong : weak).push({
          point: FZA.math(item.point),
          hint: FZA.math(item.hint),
          why: FZA.math(item.why),
          stem: FZA.math(item.stem),
          picked: picked === undefined ? null : item.options[picked],
          answer: item.options[item.answer]
        });
      });

      var total = (sc.items || []).length;
      var pct = FZA.pct(strong.length, total);
      return {
        id: s.id,
        name: s.short || s.name,   // 全部都是國中，報告上不用再寫「國中」
        short: s.short,
        scopeName: sc.name,
        units: sc.units,
        total: total,
        correct: strong.length,
        pct: pct,
        level: levelOf(pct),
        weak: weak,
        strong: strong
      };
    }).filter(Boolean);

    // 照科目順序排
    var order = window.FZA_SUBJECT_ORDER || [];
    subjects.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });

    var total = subjects.reduce(function (n, s) { return n + s.total; }, 0);
    var correct = subjects.reduce(function (n, s) { return n + s.correct; }, 0);

    return {
      session: session,
      student: session.student,
      date: session.date,
      persona: FZA.scorePersona(session.persona),
      subjects: subjects,
      overall: { total: total, correct: correct, pct: FZA.pct(correct, total) },
      weakestSubject: subjects.slice().sort(function (a, b) { return a.pct - b.pct; })[0] || null
    };
  };

  /* ---------------- 純文字版 ---------------- */

  function strip(html) {
    return String(html).replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '');
  }

  FZA.reportText = function (data, audience) {
    var forParent = audience === 'parent';
    var L = [];
    var st = data.student;

    L.push('【夫子一對一 入班檢測報告】');
    L.push(st.name + '　' + FZA.gradeName(st.grade) + (st.school ? '　' + st.school : ''));
    L.push('檢測日期：' + FZA.prettyDate(data.date));
    L.push('');

    L.push('■ 個性側寫');
    data.persona.dims.forEach(function (d) {
      if (d.score === null) return;
      L.push('・' + d.name + '：' + d.label);
    });

    if (!forParent && data.persona.gaps.length) {
      L.push('');
      L.push('■ 孩子自評與家長觀察的落差');
      data.persona.gaps.forEach(function (d) {
        L.push('・' + d.name + '：孩子自評 ' + (d.student + 1) + ' / 4，家長觀察 ' + (d.parent + 1) + ' / 4');
      });
    }

    if (!forParent) {
      L.push('');
      L.push('■ 帶班建議');
      data.persona.tips.forEach(function (t) {
        L.push('・【' + t.dim + '】' + t.label);
        L.push('　　這樣帶：' + strip(t.teach));
        L.push('　　要避免：' + strip(t.avoid));
      });
    }

    if (data.subjects.length) {
      L.push('');
      L.push('■ 各科程度（共 ' + data.overall.correct + ' / ' + data.overall.total + ' 題，' + data.overall.pct + '%）');
      data.subjects.forEach(function (s) {
        L.push('');
        L.push('◆ ' + s.name + '　' + s.scopeName + '　' + s.correct + '/' + s.total + ' 題（' + s.pct + '%）');
        L.push('　範圍：' + s.units);
        L.push('　判讀：' + s.level.label + '——' + s.level.plan);
        if (s.weak.length) {
          L.push('　要補強的知識點：');
          s.weak.forEach(function (w) { L.push('　　✗ ' + w.point + '（' + w.hint + '）'); });
        }
        if (s.strong.length) {
          L.push('　已掌握：' + s.strong.map(function (w) { return w.point; }).join('、'));
        }
      });
    }

    L.push('');
    L.push('■ ' + (forParent ? '給家長的一段話' : '總結'));
    (forParent ? data.persona.verdictParent : data.persona.verdict)
      .forEach(function (v) { L.push('・' + strip(v)); });
    if (data.weakestSubject && data.subjects.length > 1) {
      L.push('・第一個月建議把時間優先放在「' + data.weakestSubject.name + '」，那是目前落差最大的一科。');
    }

    return L.join('\n');
  };
})(window.FZA);
