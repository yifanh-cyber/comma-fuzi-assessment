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

    /* 一、個性側寫 */
    var p = data.persona;
    var s1 = FZA.el('div', { class: 'sect' }, [sect('一、個性側寫', '孩子自評與家長觀察的平均')]);

    p.dims.forEach(function (d) {
      var dim = FZA.el('div', { class: 'dim' });
      var track = FZA.el('div', { class: 'dim__track' }, [
        FZA.el('div', { class: 'dim__fill', style: 'width:' + d.percent + '%' }),
        FZA.el('div', { class: 'dim__pin', style: 'left:' + d.percent + '%' })
      ]);
      dim.appendChild(FZA.el('div', { class: 'dim__row' }, [
        FZA.el('span', { class: 'dim__name', text: d.name }),
        FZA.el('span', { class: 'dim__end', text: d.left }),
        track,
        FZA.el('span', { class: 'dim__end dim__end--r', text: d.right })
      ]));
      dim.appendChild(FZA.el('div', { class: 'dim__read', html: '<b>' + d.label + '</b>' }));
      s1.appendChild(dim);
    });

    if (audience === 'teacher' && p.gaps.length) {
      s1.appendChild(FZA.el('div', { class: 'gap-note' }, [
        FZA.el('div', { html: '<b>⚠ 孩子自評與家長觀察有落差</b>' }),
        FZA.el('div', { html: FZA.personaGapNote(p.gaps) })
      ]));
    }
    sheet.appendChild(s1);

    /* 二、帶班建議（家長版不印） */
    if (audience === 'teacher') {
      var s2 = FZA.el('div', { class: 'sect' }, [sect('二、給帶班老師的建議', '第一個月照這個方式帶')]);
      var tips = FZA.el('div', { class: 'tips' });
      p.tips.forEach(function (t) {
        tips.appendChild(FZA.el('div', { class: 'tip tip--do' }, [
          FZA.el('span', { class: 'tip__k', text: '這樣帶' }),
          FZA.el('div', { html: '<b>' + t.dim + '｜' + t.label + '</b><br>' + t.teach })
        ]));
        tips.appendChild(FZA.el('div', { class: 'tip tip--avoid' }, [
          FZA.el('span', { class: 'tip__k', text: '要避免' }),
          FZA.el('div', { html: t.avoid })
        ]));
      });
      s2.appendChild(tips);
      sheet.appendChild(s2);
    }

    /* 三、各科程度 */
    if (data.subjects.length) {
      var s3 = FZA.el('div', { class: 'sect' }, [
        sect((audience === 'teacher' ? '三' : '二') + '、各科程度與知識點',
          '共 ' + data.overall.correct + ' / ' + data.overall.total + ' 題　' + data.overall.pct + '%')
      ]);

      data.subjects.forEach(function (s) {
        var box = FZA.el('div', { class: 'subj' });
        box.appendChild(FZA.el('div', { class: 'subj__head' }, [
          FZA.el('span', { class: 'subj__name', text: s.name }),
          FZA.el('span', { class: 'subj__scope', text: s.scopeName }),
          FZA.el('span', { class: 'subj__spacer' }),
          FZA.el('span', { class: 'pill pill--' + s.level.key, text: s.level.label }),
          FZA.el('span', { class: 'subj__score', html: '<b>' + s.correct + '</b> / ' + s.total })
        ]));
        box.appendChild(FZA.el('div', {
          class: 'card__note',
          style: 'margin-bottom:10px;',
          text: '範圍：' + s.units
        }));
        box.appendChild(FZA.el('div', { class: 'tip', style: 'margin-bottom:12px;' }, [
          FZA.el('span', { class: 'tip__k', text: '怎麼處理' }),
          FZA.el('div', { text: s.level.plan })
        ]));

        if (s.weak.length) {
          box.appendChild(FZA.el('div', { class: 'subhead', text: '要補強的知識點（' + s.weak.length + '）' }));
          var ul = FZA.el('ul', { class: 'ptlist' });
          s.weak.forEach(function (w) {
            ul.appendChild(FZA.el('li', {}, [
              FZA.el('span', { class: 'ptlist__mark ptlist__mark--bad', text: '✗' }),
              FZA.el('div', {
                html: '<b>' + w.point + '</b>　' + w.hint +
                  (audience === 'teacher' ? '<br><span style="color:#8a857f;">' + w.why + '</span>' : '')
              })
            ]));
          });
          box.appendChild(ul);
        }

        if (s.strong.length) {
          box.appendChild(FZA.el('div', { class: 'subhead', text: '已掌握（' + s.strong.length + '）' }));
          var pills = FZA.el('div', { class: 'pills' });
          s.strong.forEach(function (w) {
            pills.appendChild(FZA.el('span', { class: 'pill pill--ok', text: w.point }));
          });
          box.appendChild(pills);
        }

        s3.appendChild(box);
      });
      sheet.appendChild(s3);
    }

    /* 四、總結 */
    var s4 = FZA.el('div', { class: 'sect' });
    var lines = (audience === 'parent' ? p.verdictParent : p.verdict).slice();
    if (data.weakestSubject && data.subjects.length > 1) {
      lines.push('第一個月建議把時間優先放在<b>' + data.weakestSubject.name +
        '</b>，那是目前落差最大的一科（' + data.weakestSubject.correct + '/' + data.weakestSubject.total + '）。');
    }
    s4.appendChild(FZA.el('div', { class: 'verdict' }, [
      FZA.el('div', { class: 'verdict__label', text: audience === 'teacher' ? '總結' : '給家長的一段話' }),
      FZA.el('div', { html: lines.join('<br>') })
    ]));
    sheet.appendChild(s4);

    sheet.appendChild(FZA.el('div', { class: 'sheet__foot' }, [
      FZA.el('span', { text: '夫子一對一　入班檢測' }),
      FZA.el('span', { class: 'topbar__spacer' }),
      FZA.el('span', { text: '本報告供教學安排參考，' + (audience === 'teacher' ? '內含帶班策略，請勿轉給家長' : '歡迎隨時與老師討論') })
    ]));

    $('#report-text').value = FZA.reportText(data, audience);
    $('#dock-info').textContent = st.name + '｜' + data.subjects.length + ' 科｜' +
      data.overall.correct + '/' + data.overall.total + ' 題（' +
      (audience === 'teacher' ? '老師版' : '家長版') + '）';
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
