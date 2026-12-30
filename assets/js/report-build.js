/* 把一筆檢測整理成報告資料，HTML、純文字、圖片三種輸出共用這一份 */
(function (FZA) {
  'use strict';

  /* 判讀只描述「這次抽測看到什麼」，不承諾練幾題就會好。
     8 題是抽測，不足以宣告某個範圍已經完全掌握，文案要守住這條線。 */
  var LEVELS = [
    { min: 85, key: 'ok',  label: '這個範圍的題目大多答得出來',
      plan: '本次抽測的知識點多數答對。單次 8 題只能看出大致位置，實際熟練度仍需第一堂課用延伸題確認。' },
    { min: 60, key: 'ok',  label: '主要觀念答得出來，部分細節答錯',
      plan: '核心觀念看得出有接上，答錯的集中在特定幾個點。第一堂課先確認那幾個點是觀念不清，還是只是不夠熟練。' },
    { min: 40, key: 'mid', label: '答對與答錯各半',
      plan: '這個範圍有一半的知識點沒答對。建議第一堂課先逐點確認基礎，再決定要不要往前推進度。' },
    { min: 0,  key: 'bad', label: '這個範圍多數題目沒答對',
      plan: '本次抽測多數知識點沒答對。第一堂課建議先確認前一個範圍的基礎是否接上，再處理這個範圍。' }
  ];

  var NO_DATA = {
    key: 'none', label: '資料不足，無法判讀',
    plan: '這個範圍的題目都被標為「學校還沒教過」或沒有作答，沒有可判讀的資料。等學校上到之後再測一次，或改測前一個範圍。'
  };

  function levelOf(pct) {
    for (var i = 0; i < LEVELS.length; i++) if (pct >= LEVELS[i].min) return LEVELS[i];
    return LEVELS[LEVELS.length - 1];
  }

  /* 一題一個狀態：
     untaught 學校還沒教過（不列入正確率的分母）
     blank    沒作答也沒標記（同樣不列入分母）
     unsure   答對但孩子自己說是猜的（算進正確率，但不算已掌握）
     right    答對且沒有標猜
     wrong    答錯 */
  function statusOf(item, picked, flag) {
    if (flag === 'unseen') return 'untaught';
    if (picked === undefined || picked === null) return 'blank';
    if (picked !== item.answer) return 'wrong';
    return flag === 'guess' ? 'unsure' : 'right';
  }

  function viewOf(item, picked, flag, status) {
    var detail = picked === undefined || picked === null
      ? null
      : (item.wrong || {})[String(picked)] || null;
    return {
      id: item.id,
      status: status,
      point: FZA.math(item.point),
      hint: FZA.math(item.hint),
      stem: FZA.math(item.stem),
      figure: item.figure ? FZA.math(item.figure) : '',
      solve: FZA.math(item.solve || item.why),
      why: FZA.math(item.why),
      pickedKey: picked === undefined || picked === null ? '' : 'ABCD'[picked],
      picked: picked === undefined || picked === null ? null : FZA.math(item.options[picked]),
      answerKey: 'ABCD'[item.answer],
      answer: FZA.math(item.options[item.answer]),
      guessed: flag === 'guess',
      // 逐選項解析；題庫還沒補的題目就是 null，報告改顯示通用解法
      detail: detail && {
        cause: FZA.math(detail.cause),
        ask: FZA.math(detail.ask),
        teach: FZA.math(detail.teach),
        check: FZA.math(detail.check)
      }
    };
  }

  FZA.buildReport = function (session) {
    var subjects = Object.keys(session.ability || {}).map(function (subjectId) {
      var s = FZA.bank.subject(subjectId);
      var r = session.ability[subjectId];
      if (!s || !r || !r.scopeId) return null;
      var sc = FZA.bank.scope(subjectId, r.scopeId);
      if (!sc) return null;

      var flags = r.flags || {};
      var weak = [];       // 答錯
      var strong = [];     // 答對且有把握
      var unsure = [];     // 答對但自述用猜的
      var untaught = [];   // 學校還沒教過
      var blank = [];      // 沒作答

      (sc.items || []).forEach(function (item) {
        var picked = r.answers[item.id];
        var flag = flags[item.id] || '';
        var status = statusOf(item, picked, flag);
        var view = viewOf(item, picked, flag, status);
        if (status === 'untaught') untaught.push(view);
        else if (status === 'blank') blank.push(view);
        else if (status === 'wrong') weak.push(view);
        else if (status === 'unsure') unsure.push(view);
        else strong.push(view);
      });

      var total = (sc.items || []).length;
      var valid = strong.length + unsure.length + weak.length;
      var correct = strong.length + unsure.length;
      var pct = valid ? FZA.pct(correct, valid) : null;

      return {
        id: s.id,
        name: s.short || s.name,   // 全部都是國中，報告上不用再寫「國中」
        short: s.short,
        scopeName: sc.name,
        units: sc.units,
        total: total,
        valid: valid,
        correct: correct,
        pct: pct,
        enough: valid > 0,
        level: valid ? levelOf(pct) : NO_DATA,
        weak: weak,
        strong: strong,
        unsure: unsure,
        untaught: untaught,
        blank: blank
      };
    }).filter(Boolean);

    // 照科目順序排
    var order = window.FZA_SUBJECT_ORDER || [];
    subjects.sort(function (a, b) { return order.indexOf(a.id) - order.indexOf(b.id); });

    var total = subjects.reduce(function (n, s) { return n + s.total; }, 0);
    var valid = subjects.reduce(function (n, s) { return n + s.valid; }, 0);
    var correct = subjects.reduce(function (n, s) { return n + s.correct; }, 0);
    var untaught = subjects.reduce(function (n, s) { return n + s.untaught.length; }, 0);
    var unsure = subjects.reduce(function (n, s) { return n + s.unsure.length; }, 0);

    // 只在有足夠作答資料的科目之間比較，整科未教過的不能被判成「最弱」
    var ranked = subjects.filter(function (s) { return s.enough; })
      .slice().sort(function (a, b) { return a.pct - b.pct; });

    return {
      session: session,
      student: session.student,
      date: session.date,
      persona: FZA.scorePersona(session.persona),
      subjects: subjects,
      overall: {
        total: total,
        valid: valid,
        correct: correct,
        untaught: untaught,
        unsure: unsure,
        pct: valid ? FZA.pct(correct, valid) : null,
        enough: valid > 0
      },
      weakestSubject: ranked[0] || null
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

    // 孩子自評與家長觀察分開列，不做平均。平均會生出兩邊都沒說過的第三種描述。
    L.push('■ 個性側寫（孩子自評與家長觀察分開呈現，不做平均）');
    data.persona.dims.forEach(function (d) {
      if (d.base === null) return;
      L.push('・' + d.name);
      L.push('　　孩子自評：' + d.studentLabel + (d.studentText ? '（' + d.studentText + '）' : ''));
      L.push('　　家長觀察：' + d.parentLabel + (d.parentText ? '（' + d.parentText + '）' : ''));
      L.push('　　雙方差異：' + (d.gap === null ? '其中一方未填答'
        : d.gap === 0 ? '一致' : '相差 ' + d.gap + ' 級'));
      if (!forParent) L.push('　　建議觀察方向：' + d.watch);
    });

    if (!forParent && data.persona.gaps.length) {
      L.push('');
      L.push('■ 需要第一堂課特別確認的維度');
      data.persona.gaps.forEach(function (d) {
        L.push('・' + d.name + '：孩子自評「' + d.studentLabel + '」，家長觀察「' + d.parentLabel + '」');
        L.push('　　' + d.watch);
      });
    }

    if (!forParent) {
      L.push('');
      L.push('■ 帶班建議');
      data.persona.tips.forEach(function (t) {
        L.push('・【' + t.dim + '】' + t.label + '（' + t.from + '）');
        L.push('　　這樣帶：' + strip(t.teach));
        L.push('　　要避免：' + strip(t.avoid));
        if (t.other) L.push('　　另需確認：' + strip(t.other));
      });
    }

    if (data.subjects.length) {
      L.push('');
      L.push('■ 各科程度' + (data.overall.enough
        ? '（有效作答 ' + data.overall.correct + ' / ' + data.overall.valid + ' 題，' + data.overall.pct + '%）'
        : '（沒有可判讀的有效作答）'));
      if (data.overall.untaught) {
        L.push('　※ 另有 ' + data.overall.untaught + ' 題標為「學校還沒教過」，未列入正確率計算。');
      }
      if (data.overall.unsure) {
        L.push('　※ 其中 ' + data.overall.unsure + ' 題孩子自述是猜的，列為待確認，不視為已掌握。');
      }

      data.subjects.forEach(function (s) {
        L.push('');
        L.push('◆ ' + s.name + '　' + s.scopeName + '　' + (s.enough
          ? '有效作答 ' + s.correct + '/' + s.valid + ' 題（' + s.pct + '%）'
          : '資料不足'));
        L.push('　範圍：' + s.units);
        if (s.untaught.length) L.push('　還沒教過：' + s.untaught.length + ' 題（未列入分母）');
        L.push('　判讀：' + s.level.label + '——' + s.level.plan);

        if (s.weak.length) {
          L.push('　答錯的知識點：');
          s.weak.forEach(function (w) {
            L.push('　　✗ ' + w.point + '（' + w.hint + '）');
            L.push('　　　題目：' + FZA.plain(w.stem));
            /* 有些題目的題幹會寫「觀察右側地形圖」，圖在 figure 裡。
               文字版若不帶出來，老師複製走的就是一題看不懂的題目。 */
            if (w.figure) {
              FZA.plain(w.figure).split('\n').forEach(function (ln) {
                if (ln.trim()) L.push('　　　　' + ln);
              });
            }
            L.push('　　　孩子選 ' + w.pickedKey + '：' + FZA.plain(w.picked) +
              '　／　正解 ' + w.answerKey + '：' + FZA.plain(w.answer));
            if (!forParent) {
              if (w.detail) {
                L.push('　　　可能錯因：' + w.detail.cause);
                L.push('　　　老師追問：' + w.detail.ask);
                L.push('　　　教學建議：' + w.detail.teach);
                L.push('　　　驗證題：' + w.detail.check);
              } else {
                L.push('　　　通用解法：' + FZA.plain(w.solve));
              }
            }
          });
        }
        if (s.unsure.length) {
          L.push('　答對但自述是猜的（待確認）：' +
            s.unsure.map(function (w) { return w.point; }).join('、'));
        }
        if (s.strong.length) {
          L.push('　本次答對：' + s.strong.map(function (w) { return w.point; }).join('、'));
        }
        if (s.untaught.length) {
          L.push('　標為還沒教過：' + s.untaught.map(function (w) { return w.point; }).join('、'));
        }
      });
    }

    L.push('');
    L.push('■ ' + (forParent ? '給家長的一段話' : '總結'));
    (forParent ? data.persona.verdictParent : data.persona.verdict)
      .forEach(function (v) { L.push('・' + strip(v)); });

    return L.join('\n');
  };
})(window.FZA);
