/* 檢測報告 */
(function (FZA) {
  'use strict';

  var $ = FZA.$;
  var session = FZA.store.resolve();
  if (!session) { FZA.go('index.html'); return; }

  var data = FZA.buildReport(session);
  var audience = 'teacher';

  FZA.renderSteps($('#steps'), 'report');

  /* ---------------- 版面 ---------------- */

  function sect(title, note) {
    return FZA.el('div', { class: 'sect__title' }, [
      FZA.el('span', { text: title }),
      note ? FZA.el('small', { text: note }) : null
    ]);
  }

  /* 錯題卡。報告要讓老師看到「孩子實際選了什麼」，
     而不是只看到一個知識點名稱配一段通用解析，否則對不上孩子當下的想法。 */
  function missCard(w) {
    var box = FZA.el('div', { class: 'miss' });

    box.appendChild(FZA.el('div', { class: 'miss__head' }, [
      FZA.el('span', { class: 'miss__mark', text: '✗' }),
      FZA.el('span', { class: 'miss__point', text: w.point }),
      FZA.el('span', { class: 'subj__spacer' }),
      w.guessed ? FZA.el('span', { class: 'pill pill--mid', text: '自述是猜的' }) : null
    ]));

    box.appendChild(FZA.el('div', { class: 'miss__hint', text: w.hint }));
    box.appendChild(FZA.el('div', { class: 'miss__stem', html: FZA.rich(w.stem) }));
    if (w.figure) box.appendChild(FZA.el('div', { class: 'qcard__figure', html: FZA.rich(w.figure) }));

    box.appendChild(FZA.el('div', { class: 'miss__ab' }, [
      FZA.el('div', { class: 'miss__pick miss__pick--wrong' }, [
        FZA.el('span', { class: 'miss__k', text: '孩子選 ' + w.pickedKey }),
        FZA.el('span', { html: FZA.rich(w.picked) })
      ]),
      FZA.el('div', { class: 'miss__pick miss__pick--right' }, [
        FZA.el('span', { class: 'miss__k', text: '正解 ' + w.answerKey }),
        FZA.el('span', { html: FZA.rich(w.answer) })
      ])
    ]));

    if (audience !== 'teacher') return box;

    if (w.detail) {
      [
        ['可能錯因', w.detail.cause],
        ['老師追問', w.detail.ask],
        ['教學建議', w.detail.teach],
        ['驗證題', w.detail.check]
      ].forEach(function (row) {
        box.appendChild(FZA.el('div', { class: 'miss__row' }, [
          FZA.el('span', { class: 'miss__rk', text: row[0] }),
          FZA.el('div', { html: FZA.rich(row[1]) })
        ]));
      });
    } else {
      // 這題還沒有專屬的逐選項解析，退回中性的通用解法
      box.appendChild(FZA.el('div', { class: 'miss__row' }, [
        FZA.el('span', { class: 'miss__rk', text: '通用解法' }),
        FZA.el('div', { html: FZA.rich(w.solve) })
      ]));
    }

    return box;
  }

  function paint() {
    var sheet = $('#sheet');
    FZA.clear(sheet);
    var st = data.student;

    /* 表頭 */
    sheet.appendChild(FZA.el('div', { class: 'sheet__head' }, [
      FZA.el('img', { class: 'sheet__logo', src: 'assets/img/fuzi-logo.png', alt: '' }),
      FZA.el('div', {}, [
        FZA.el('div', { class: 'sheet__brand', html: '夫子<b>一對一</b>' }),
        FZA.el('div', { class: 'sheet__title', text: '入班檢測報告' })
      ]),
      FZA.el('div', { class: 'topbar__spacer' }),
      FZA.el('div', { style: 'text-align:right;' }, [
        FZA.el('div', { class: 'sheet__title', text: st.name }),
        FZA.el('div', {
          class: 'sheet__meta',
          text: FZA.gradeName(st.grade) + (st.school ? '｜' + st.school : '') + '｜' + FZA.prettyDate(data.date)
        })
      ])
    ]));

    /* 一、個性側寫。兩邊的答案並列，不做平均 */
    var p = data.persona;
    var s1 = FZA.el('div', { class: 'sect' }, [sect('一、個性側寫', '孩子自評與家長觀察分開呈現，未做平均')]);

    p.dims.forEach(function (d) {
      var dim = FZA.el('div', { class: 'dim' });
      var track = FZA.el('div', { class: 'dim__track' }, [
        FZA.el('div', { class: 'dim__fill', style: 'width:' + d.percent + '%' }),
        FZA.el('div', { class: 'dim__pin', style: 'left:' + d.percent + '%' }),
        d.parentPercent === null ? null
          : FZA.el('div', { class: 'dim__pin dim__pin--parent', style: 'left:' + d.parentPercent + '%' })
      ]);
      dim.appendChild(FZA.el('div', { class: 'dim__row' }, [
        FZA.el('span', { class: 'dim__name', text: d.name }),
        FZA.el('span', { class: 'dim__end', text: d.left }),
        track,
        FZA.el('span', { class: 'dim__end dim__end--r', text: d.right })
      ]));

      dim.appendChild(FZA.el('div', { class: 'twoview' }, [
        FZA.el('div', { class: 'twoview__col' }, [
          FZA.el('div', { class: 'twoview__k', text: '孩子自評' }),
          FZA.el('div', { class: 'twoview__v', html: '<b>' + d.studentLabel + '</b>' }),
          d.studentText ? FZA.el('div', { class: 'twoview__raw', text: '「' + d.studentText + '」' }) : null
        ]),
        FZA.el('div', { class: 'twoview__col' }, [
          FZA.el('div', { class: 'twoview__k', text: '家長觀察' }),
          FZA.el('div', { class: 'twoview__v', html: '<b>' + d.parentLabel + '</b>' }),
          d.parentText ? FZA.el('div', { class: 'twoview__raw', text: '「' + d.parentText + '」' }) : null
        ]),
        FZA.el('div', { class: 'twoview__col' }, [
          FZA.el('div', { class: 'twoview__k', text: '雙方差異' }),
          FZA.el('div', {
            class: 'twoview__v' + (d.gap >= 2 ? ' is-gap' : ''),
            html: '<b>' + (d.gap === null ? '其中一方未填答'
              : d.gap === 0 ? '一致' : '相差 ' + d.gap + ' 級') + '</b>'
          })
        ])
      ]));

      if (audience === 'teacher') {
        dim.appendChild(FZA.el('div', { class: 'dim__read', html: '<b>建議觀察方向</b>　' + d.watch }));
      }
      s1.appendChild(dim);
    });

    if (audience === 'teacher' && p.gaps.length) {
      s1.appendChild(FZA.el('div', { class: 'gap-note' }, [
        FZA.el('div', { html: '<b>⚠ 以下維度兩邊差距達 2 級以上，第一堂課請直接確認</b>' }),
        FZA.el('div', { html: FZA.personaGapNote(p.gaps) })
      ]));
    }
    sheet.appendChild(s1);

    /* 二、帶班建議（家長版不印） */
    if (audience === 'teacher') {
      var s2 = FZA.el('div', { class: 'sect' }, [sect('二、給帶班老師的建議', '第一堂課的起手方式，之後依實際觀察調整')]);
      var tips = FZA.el('div', { class: 'tips' });
      p.tips.forEach(function (t) {
        tips.appendChild(FZA.el('div', { class: 'tip tip--do' }, [
          FZA.el('span', { class: 'tip__k', text: '這樣帶' }),
          FZA.el('div', { html: '<b>' + t.dim + '｜' + t.label + '</b>（' + t.from + '）<br>' + t.teach })
        ]));
        tips.appendChild(FZA.el('div', { class: 'tip tip--avoid' }, [
          FZA.el('span', { class: 'tip__k', text: '要避免' }),
          FZA.el('div', { html: t.avoid })
        ]));
        if (t.other) {
          tips.appendChild(FZA.el('div', { class: 'tip' }, [
            FZA.el('span', { class: 'tip__k', text: '另需確認' }),
            FZA.el('div', { html: t.other })
          ]));
        }
      });
      s2.appendChild(tips);
      sheet.appendChild(s2);
    }

    /* 三、各科程度 */
    if (data.subjects.length) {
      var s3 = FZA.el('div', { class: 'sect' }, [
        sect((audience === 'teacher' ? '三' : '二') + '、各科程度與知識點',
          data.overall.enough
            ? '有效作答 ' + data.overall.correct + ' / ' + data.overall.valid + ' 題　' + data.overall.pct + '%'
            : '沒有可判讀的有效作答')
      ]);

      if (data.overall.untaught || data.overall.unsure) {
        var notes = [];
        if (data.overall.untaught) {
          notes.push('另有 <b>' + data.overall.untaught + '</b> 題標為「學校還沒教過」，未列入正確率的分母。');
        }
        if (data.overall.unsure) {
          notes.push('其中 <b>' + data.overall.unsure + '</b> 題孩子自述是猜的，列為待確認，不視為已掌握。');
        }
        s3.appendChild(FZA.el('div', { class: 'notice', html: notes.join('<br>') }));
      }

      data.subjects.forEach(function (s) {
        var box = FZA.el('div', { class: 'subj' });
        box.appendChild(FZA.el('div', { class: 'subj__head' }, [
          FZA.el('span', { class: 'subj__name', text: s.name }),
          FZA.el('span', { class: 'subj__scope', text: s.scopeName }),
          FZA.el('span', { class: 'subj__spacer' }),
          FZA.el('span', { class: 'pill pill--' + s.level.key, text: s.level.label }),
          FZA.el('span', {
            class: 'subj__score',
            html: s.enough ? '<b>' + s.correct + '</b> / ' + s.valid : '<b>—</b>'
          })
        ]));
        box.appendChild(FZA.el('div', {
          class: 'card__note',
          style: 'margin-bottom:10px;',
          text: '範圍：' + s.units +
            (s.untaught.length ? '　｜　' + s.untaught.length + ' 題標為還沒教過，未列入分母' : '') +
            (s.blank.length ? '　｜　' + s.blank.length + ' 題未作答' : '')
        }));
        box.appendChild(FZA.el('div', { class: 'tip', style: 'margin-bottom:12px;' }, [
          FZA.el('span', { class: 'tip__k', text: '怎麼判讀' }),
          FZA.el('div', { text: s.level.plan })
        ]));

        if (s.weak.length) {
          box.appendChild(FZA.el('div', { class: 'subhead', text: '答錯的題目（' + s.weak.length + '）' }));
          s.weak.forEach(function (w) { box.appendChild(missCard(w)); });
        }

        if (s.unsure.length) {
          box.appendChild(FZA.el('div', { class: 'subhead', text: '答對但自述是猜的，待確認（' + s.unsure.length + '）' }));
          var up = FZA.el('div', { class: 'pills' });
          s.unsure.forEach(function (w) {
            up.appendChild(FZA.el('span', { class: 'pill pill--mid', text: w.point }));
          });
          box.appendChild(up);
        }

        if (s.strong.length) {
          box.appendChild(FZA.el('div', { class: 'subhead', text: '本次答對（' + s.strong.length + '）' }));
          var pills = FZA.el('div', { class: 'pills' });
          s.strong.forEach(function (w) {
            pills.appendChild(FZA.el('span', { class: 'pill pill--ok', text: w.point }));
          });
          box.appendChild(pills);
        }

        if (s.untaught.length) {
          box.appendChild(FZA.el('div', { class: 'subhead', text: '學校還沒教過（' + s.untaught.length + '）' }));
          var np = FZA.el('div', { class: 'pills' });
          s.untaught.forEach(function (w) {
            np.appendChild(FZA.el('span', { class: 'pill pill--none', text: w.point }));
          });
          box.appendChild(np);
        }

        s3.appendChild(box);
      });
      sheet.appendChild(s3);
    }

    /* 四、總結 */
    var s4 = FZA.el('div', { class: 'sect' });
    var lines = (audience === 'parent' ? p.verdictParent : p.verdict).slice();
    s4.appendChild(FZA.el('div', { class: 'verdict' }, [
      FZA.el('div', { class: 'verdict__label', text: audience === 'teacher' ? '總結' : '給家長的一段話' }),
      FZA.el('div', { html: lines.join('<br>') })
    ]));

    /* 課堂觀察區：第一堂課前就要給家長看檢測結果，但課堂觀察本來就還沒發生，
       所以這一塊明確標成「第一堂課後更新」，不要讓家長誤以為已經上過課。 */
    s4.appendChild(FZA.el('div', { class: 'pending' }, [
      FZA.el('div', { class: 'pending__label', text: '課堂觀察　第一堂課後更新' }),
      FZA.el('div', {
        text: audience === 'teacher'
          ? '以上為入班檢測當下的資料。第一堂課後請回填：實際課堂反應、與檢測結果不符之處、以及調整後的帶班方式。'
          : '以上是入班檢測當下看到的狀況。孩子實際在課堂上的反應，老師會在第一堂課後補充給您，兩邊對照才看得準。'
      })
    ]));
    sheet.appendChild(s4);

    sheet.appendChild(FZA.el('div', { class: 'sheet__foot' }, [
      FZA.el('span', { text: '夫子一對一　入班檢測' }),
      FZA.el('span', { class: 'topbar__spacer' }),
      FZA.el('span', { text: '本報告供教學安排參考，' + (audience === 'teacher' ? '內含帶班策略，請勿轉給家長' : '歡迎隨時與老師討論') })
    ]));

    $('#report-text').value = FZA.reportText(data, audience);
    $('#dock-info').textContent = st.name + '｜' + data.subjects.length + ' 科｜' +
      (data.overall.enough
        ? '有效作答 ' + data.overall.correct + '/' + data.overall.valid + ' 題'
        : '資料不足') +
      (data.overall.untaught ? '（另 ' + data.overall.untaught + ' 題未教過）' : '') +
      '（' + (audience === 'teacher' ? '老師版' : '家長版') + '）';
    $('#btn-text-toggle').textContent = audience === 'teacher' ? '切換家長版' : '切回老師版';
  }

  /* ---------------- 操作 ---------------- */

  $('#btn-text-toggle').addEventListener('click', function () {
    audience = audience === 'teacher' ? 'parent' : 'teacher';
    paint();
    FZA.toast(audience === 'teacher' ? '已切回老師版（含帶班策略）' : '已切成家長版（隱藏帶班策略）');
  });

  $('#btn-copy').addEventListener('click', function () {
    var box = $('#report-text');
    box.removeAttribute('readonly');
    box.select();
    try { document.execCommand('copy'); FZA.toast('已複製，可以直接貼到 LINE'); }
    catch (e) { FZA.toast('複製失敗，請手動選取', 'bad'); }
    box.setAttribute('readonly', 'readonly');
    window.getSelection().removeAllRanges();
  });

  $('#btn-print').addEventListener('click', function () { window.print(); });

  $('#btn-image').addEventListener('click', function () {
    FZA.renderReportImage(data, audience);
  });

  $('#btn-home').addEventListener('click', function () { FZA.go('index.html'); });

  paint();
})(window.FZA);
