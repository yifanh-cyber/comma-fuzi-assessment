/* 入口頁：建立一筆檢測 */
(function (FZA) {
  'use strict';

  var $ = FZA.$;
  var grade = FZA.pref.get('lastGrade', 7);

  FZA.renderSteps($('#steps'), 'intake');

  /* ---- 年級 ---- */

  function paintGrades() {
    var host = $('#grade-list');
    FZA.clear(host);
    FZA.GRADES.forEach(function (g) {
      host.appendChild(FZA.el('button', {
        class: 'pick' + (g.id === grade ? ' is-on' : ''),
        type: 'button',
        onclick: function () { grade = g.id; paintGrades(); refresh(); }
      }, [
        FZA.el('div', { class: 'pick__name', text: g.name }),
        FZA.el('div', { class: 'pick__meta', text: g.alt })
      ]));
    });
  }

  /* ---- 可否開始 ---- */

  function refresh() {
    var ok = $('#f-name').value.trim().length > 0;
    $('#btn-start').disabled = !ok;
    $('#dock-info').textContent = ok
      ? $('#f-name').value.trim() + '｜' + FZA.GRADES.filter(function (g) { return g.id === grade; })[0].name
      : '填好姓名與年級就可以開始';
  }

  $('#f-name').addEventListener('input', refresh);

  /* ---- 近期紀錄 ---- */

  function paintRecent() {
    var all = FZA.store.list().slice(0, 6);
    if (!all.length) return;
    $('#recent-card').hidden = false;
    var host = $('#recent-list');
    FZA.clear(host);
    all.forEach(function (s) {
      var subjects = Object.keys(s.ability || {}).length;
      var persona = Object.keys((s.persona || {}).student || {}).length +
                    Object.keys((s.persona || {}).parent || {}).length;
      var state = s.finishedAt ? '已完成' :
        (subjects ? '程度檢測進行中' : persona ? '個性檢測進行中' : '剛建立');
      host.appendChild(FZA.el('div', { class: 'lrow' }, [
        FZA.el('button', {
          class: 'lrow__pick',
          type: 'button',
          onclick: function () {
            FZA.store.setCurrent(s.id);
            FZA.go(s.finishedAt ? 'report.html' : persona >= 10 ? 'ability.html' : 'persona.html', { s: s.id });
          }
        }, [
          FZA.el('div', { class: 'lrow__name', text: s.student.name || '（未填姓名）' }),
          FZA.el('div', {
            class: 'lrow__meta',
            text: FZA.prettyDate(s.date) + '｜' + FZA.gradeName(s.student.grade) + '｜' + state +
                  (subjects ? '｜已測 ' + subjects + ' 科' : '')
          })
        ]),
        FZA.el('button', {
          class: 'btn btn--sm btn--ghost',
          type: 'button',
          text: '刪除',
          onclick: function () {
            if (!window.confirm('要刪掉「' + (s.student.name || '未填姓名') + '」這一筆檢測紀錄嗎？')) return;
            FZA.store.remove(s.id);
            FZA.clear(host);
            $('#recent-card').hidden = true;
            paintRecent();
          }
        })
      ]));
    });
  }

  /* ---- 開始 ---- */

  $('#btn-start').addEventListener('click', function () {
    var name = $('#f-name').value.trim();
    if (!name) { FZA.toast('請先填孩子的姓名', 'warn'); return; }
    FZA.pref.set('lastGrade', grade);
    var session = FZA.store.create({
      name: name,
      grade: grade,
      school: $('#f-school').value.trim(),
      guardian: $('#f-guardian').value.trim(),
      contact: $('#f-contact').value.trim(),
      note: $('#f-note').value.trim()
    });
    FZA.go('persona.html', { s: session.id });
  });

  $('#btn-export').addEventListener('click', function () {
    var blob = new Blob([FZA.store.exportJSON()], { type: 'application/json' });
    var a = FZA.el('a', {
      href: URL.createObjectURL(blob),
      download: '夫子入班檢測紀錄_' + FZA.today() + '.json'
    });
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    FZA.toast('已匯出這台平板上的所有檢測紀錄');
  });

  paintGrades();
  paintRecent();
  refresh();
})(window.FZA);
