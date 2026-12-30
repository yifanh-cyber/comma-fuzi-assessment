/* 報告的圖片版：畫成一張可以直接傳給老師或家長的 PNG */
(function (FZA) {
  'use strict';

  var W = 1080;
  var PAD = 56;
  var INNER = W - PAD * 2;

  var C = {
    paper: '#f7f5f2',
    white: '#ffffff',
    ink: '#111111',
    soft: '#333333',
    muted: '#8a857f',
    line: '#e6e6e6',
    red: '#e63946',
    amber: '#e9a23b',
    teal: '#2a9d8f',
    navy: '#1d3557'
  };

  var FAMILY = '"PingFang TC","Noto Sans TC","Heiti TC","Microsoft JhengHei",sans-serif';

  function font(weight, size) { return weight + ' ' + size + 'px ' + FAMILY; }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else {
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  }

  function strip(html) {
    return String(html).replace(/<br\s*\/?>/g, '　').replace(/<[^>]+>/g, '');
  }

  // 中文要逐字量寬換行
  function wrapLines(ctx, text, maxWidth) {
    var chars = String(text).split('');
    var lines = [];
    var line = '';
    for (var i = 0; i < chars.length; i++) {
      if (chars[i] === '\n') { lines.push(line); line = ''; continue; }
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = chars[i]; }
      else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  /* 每個區塊都是 (ctx|null, y, data, audience) => 新的 y；傳 null 只量高度 */

  function blockHeader(ctx, y, r) {
    if (ctx) {
      ctx.font = font(800, 26);
      ctx.fillStyle = C.red;
      ctx.fillText('夫子一對一', PAD, y + 26);
      var w = ctx.measureText('夫子一對一').width;
      ctx.fillStyle = C.ink;
      ctx.fillText('｜入班檢測報告', PAD + w, y + 26);

      ctx.font = font(700, 23);
      ctx.fillStyle = C.muted;
      ctx.textAlign = 'right';
      ctx.fillText(FZA.prettyDate(r.date), W - PAD, y + 26);
      ctx.textAlign = 'left';
    }
    y += 26 + 30;

    if (ctx) {
      ctx.font = font(800, 56);
      ctx.fillStyle = C.ink;
      ctx.fillText(r.student.name, PAD, y + 56);
    }
    y += 56 + 12;

    if (ctx) {
      ctx.font = font(700, 24);
      ctx.fillStyle = C.muted;
      ctx.fillText(FZA.gradeName(r.student.grade) + (r.student.school ? '　' + r.student.school : ''), PAD, y + 24);
    }
    y += 24 + 30;

    if (ctx) { ctx.fillStyle = C.ink; ctx.fillRect(PAD, y, INNER, 2); }
    return y + 2 + 34;
  }

  function blockTitle(ctx, y, text, note) {
    if (ctx) {
      ctx.font = font(800, 30);
      ctx.fillStyle = C.ink;
      ctx.fillText(text, PAD, y + 30);
      if (note) {
        var w = ctx.measureText(text).width;
        ctx.font = font(700, 21);
        ctx.fillStyle = C.muted;
        ctx.fillText('　' + note, PAD + w, y + 30);
      }
    }
    y += 30 + 12;
    if (ctx) { ctx.fillStyle = C.line; ctx.fillRect(PAD, y, INNER, 1); }
    return y + 1 + 22;
  }

  function blockPersona(ctx, y, r, audience) {
    y = blockTitle(ctx, y, '個性側寫', '孩子自評與家長觀察的平均');

    r.persona.dims.forEach(function (d) {
      if (ctx) {
        ctx.font = font(800, 24);
        ctx.fillStyle = C.ink;
        ctx.fillText(d.name, PAD, y + 22);

        ctx.font = font(700, 19);
        ctx.fillStyle = C.muted;
        ctx.fillText(d.left, PAD + 130, y + 21);
        ctx.textAlign = 'right';
        ctx.fillText(d.right, W - PAD, y + 21);
        ctx.textAlign = 'left';
      }
      y += 34;

      var trackX = PAD + 130;
      var trackW = INNER - 130;
      if (ctx) {
        ctx.fillStyle = '#f0eeea';
        roundRect(ctx, trackX, y, trackW, 12, 6);
        ctx.fill();
        ctx.fillStyle = C.navy;
        roundRect(ctx, trackX, y, Math.max(12, trackW * d.percent / 100), 12, 6);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(trackX + trackW * d.percent / 100, y + 6, 11, 0, Math.PI * 2);
        ctx.fillStyle = C.red;
        ctx.fill();
        ctx.lineWidth = 4;
        ctx.strokeStyle = C.white;
        ctx.stroke();
      }
      y += 12 + 14;

      if (ctx) { ctx.font = font(700, 22); ctx.fillStyle = C.soft; }
      var lines = wrapLines(measuringCtx(22, 700), d.label, INNER - 130);
      lines.forEach(function (ln) {
        if (ctx) ctx.fillText(ln, trackX, y + 22);
        y += 30;
      });
      y += 12;
    });

    if (audience === 'teacher' && r.persona.gaps.length) {
      var head = '⚠ 孩子自評與家長觀察有落差';
      var body = strip(FZA.personaGapNote(r.persona.gaps));
      var lines = wrapLines(measuringCtx(21, 700), body, INNER - 40);
      var h = 24 + 28 + lines.length * 29 + 18;
      if (ctx) {
        ctx.fillStyle = '#fdf6e8';
        roundRect(ctx, PAD, y, INNER, h, 12);
        ctx.fill();
        ctx.strokeStyle = C.amber;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = font(800, 22);
        ctx.fillStyle = C.ink;
        ctx.fillText(head, PAD + 20, y + 24 + 16);
        ctx.font = font(700, 21);
        ctx.fillStyle = C.soft;
        lines.forEach(function (ln, i) { ctx.fillText(ln, PAD + 20, y + 24 + 28 + 18 + i * 29); });
      }
      y += h + 14;
    }

    return y + 10;
  }

  function blockTips(ctx, y, r) {
    y = blockTitle(ctx, y, '給帶班老師的建議', '第一個月照這個方式帶');

    r.persona.tips.forEach(function (t) {
      var rows = [
        { k: '這樣帶', c: C.teal, text: t.dim + '｜' + t.label + '　' + strip(t.teach) },
        { k: '要避免', c: C.red, text: strip(t.avoid) }
      ];
      rows.forEach(function (row) {
        var textX = PAD + 20 + 94;
        var maxW = INNER - 40 - 94;
        var lines = wrapLines(measuringCtx(22, 700), row.text, maxW);
        var h = Math.max(54, lines.length * 31 + 24);
        if (ctx) {
          ctx.fillStyle = C.paper;
          roundRect(ctx, PAD, y, INNER, h, 12);
          ctx.fill();
          ctx.fillStyle = row.c;
          roundRect(ctx, PAD + 16, y + 14, 80, 30, 7);
          ctx.fill();
          ctx.font = font(800, 18);
          ctx.fillStyle = C.white;
          ctx.textAlign = 'center';
          ctx.fillText(row.k, PAD + 56, y + 34);
          ctx.textAlign = 'left';
          ctx.font = font(700, 22);
          ctx.fillStyle = C.soft;
          lines.forEach(function (ln, i) { ctx.fillText(ln, textX, y + 34 + i * 31); });
        }
        y += h + 10;
      });
    });

    return y + 14;
  }

  function blockSubjects(ctx, y, r, audience) {
    y = blockTitle(ctx, y, '各科程度與知識點',
      '共 ' + r.overall.correct + ' / ' + r.overall.total + ' 題　' + r.overall.pct + '%');

    r.subjects.forEach(function (s) {
      if (ctx) {
        ctx.font = font(800, 28);
        ctx.fillStyle = C.ink;
        ctx.fillText(s.name, PAD, y + 26);
        var w = ctx.measureText(s.name).width;
        ctx.font = font(700, 20);
        ctx.fillStyle = C.muted;
        ctx.fillText('　' + s.scopeName, PAD + w, y + 26);

        ctx.font = font(800, 30);
        ctx.fillStyle = s.pct >= 60 ? C.ink : s.pct >= 40 ? C.amber : C.red;
        ctx.textAlign = 'right';
        ctx.fillText(s.correct + ' / ' + s.total, W - PAD, y + 26);
        ctx.textAlign = 'left';
      }
      y += 26 + 14;

      if (ctx) {
        var label = s.level.label;
        ctx.font = font(800, 19);
        var lw = ctx.measureText(label).width + 26;
        ctx.fillStyle = s.pct >= 60 ? C.ink : s.pct >= 40 ? C.amber : C.red;
        roundRect(ctx, PAD, y, lw, 30, 15);
        ctx.fill();
        ctx.fillStyle = s.pct >= 40 && s.pct < 60 ? '#231703' : C.white;
        ctx.textAlign = 'center';
        ctx.fillText(label, PAD + lw / 2, y + 21);
        ctx.textAlign = 'left';
      }
      y += 30 + 14;

      var scopeLines = wrapLines(measuringCtx(20, 700), '範圍：' + s.units, INNER);
      if (ctx) {
        ctx.font = font(700, 20);
        ctx.fillStyle = C.muted;
        scopeLines.forEach(function (ln, i) { ctx.fillText(ln, PAD, y + 20 + i * 28); });
      }
      y += scopeLines.length * 28 + 10;

      var planLines = wrapLines(measuringCtx(21, 700), '怎麼處理：' + s.level.plan, INNER - 32);
      var planH = planLines.length * 29 + 24;
      if (ctx) {
        ctx.fillStyle = C.paper;
        roundRect(ctx, PAD, y, INNER, planH, 10);
        ctx.fill();
        ctx.font = font(700, 21);
        ctx.fillStyle = C.soft;
        planLines.forEach(function (ln, i) { ctx.fillText(ln, PAD + 16, y + 33 + i * 29); });
      }
      y += planH + 16;

      if (s.weak.length) {
        if (ctx) {
          ctx.font = font(800, 20);
          ctx.fillStyle = C.muted;
          ctx.fillText('要補強的知識點', PAD, y + 18);
        }
        y += 18 + 14;

        s.weak.forEach(function (wk) {
          var text = wk.point + '　' + wk.hint;
          var lines = wrapLines(measuringCtx(22, 700), text, INNER - 34);
          if (ctx) {
            ctx.font = font(800, 22);
            ctx.fillStyle = C.red;
            ctx.fillText('✗', PAD, y + 22);
            ctx.font = font(700, 22);
            ctx.fillStyle = C.soft;
            lines.forEach(function (ln, i) { ctx.fillText(ln, PAD + 34, y + 22 + i * 30); });
          }
          y += lines.length * 30 + 6;
        });
        y += 8;
      }

      if (s.strong.length) {
        var okText = '已掌握：' + s.strong.map(function (x) { return x.point; }).join('、');
        var okLines = wrapLines(measuringCtx(21, 700), okText, INNER);
        if (ctx) {
          ctx.font = font(700, 21);
          ctx.fillStyle = C.teal;
          okLines.forEach(function (ln, i) { ctx.fillText(ln, PAD, y + 21 + i * 29); });
        }
        y += okLines.length * 29 + 10;
      }

      if (ctx) { ctx.fillStyle = C.line; ctx.fillRect(PAD, y, INNER, 1); }
      y += 1 + 22;
    });

    return y;
  }

  function blockVerdict(ctx, y, r, audience) {
    var lines = (audience === 'parent' ? r.persona.verdictParent : r.persona.verdict).map(strip);
    if (r.weakestSubject && r.subjects.length > 1) {
      lines.push('第一個月建議把時間優先放在「' + r.weakestSubject.name + '」，那是目前落差最大的一科（' +
        r.weakestSubject.correct + '/' + r.weakestSubject.total + '）。');
    }

    var wrapped = [];
    lines.forEach(function (t) {
      wrapLines(measuringCtx(23, 700), '・' + t, INNER - 56).forEach(function (ln) { wrapped.push(ln); });
    });

    var h = wrapped.length * 34 + 72;
    if (ctx) {
      ctx.fillStyle = C.ink;
      roundRect(ctx, PAD, y, INNER, h, 14);
      ctx.fill();
      ctx.font = font(800, 18);
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillText(audience === 'teacher' ? '總結' : '給家長的一段話', PAD + 28, y + 36);
      ctx.font = font(700, 23);
      ctx.fillStyle = C.white;
      wrapped.forEach(function (ln, i) { ctx.fillText(ln, PAD + 28, y + 70 + i * 34); });
    }
    return y + h + 26;
  }

  function blockFoot(ctx, y, r, audience) {
    if (ctx) {
      ctx.font = font(700, 19);
      ctx.fillStyle = C.muted;
      ctx.fillText('夫子一對一　入班檢測', PAD, y + 19);
      ctx.textAlign = 'right';
      ctx.fillText(audience === 'teacher' ? '內含帶班策略，請勿轉給家長' : '歡迎隨時與老師討論', W - PAD, y + 19);
      ctx.textAlign = 'left';
    }
    return y + 19 + PAD;
  }

  // 量字用的離屏 context
  var _measure = null;
  function measuringCtx(size, weight) {
    if (!_measure) _measure = document.createElement('canvas').getContext('2d');
    _measure.font = font(weight, size);
    return _measure;
  }

  function blocks(audience) {
    var list = [blockHeader, blockPersona];
    if (audience === 'teacher') list.push(blockTips);
    list.push(blockSubjects, blockVerdict, blockFoot);
    return list;
  }

  FZA.renderReportImage = function (r, audience) {
    var list = blocks(audience);

    // 第一遍只量高度
    var y = PAD;
    list.forEach(function (fn) { y = fn(null, y, r, audience); });
    var H = Math.ceil(y);

    var ratio = 2;
    var canvas = document.createElement('canvas');
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    var ctx = canvas.getContext('2d');
    ctx.scale(ratio, ratio);
    ctx.fillStyle = C.white;
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = 'alphabetic';

    y = PAD;
    list.forEach(function (fn) { y = fn(ctx, y, r, audience); });

    canvas.toBlob(function (blob) {
      var a = FZA.el('a', {
        href: URL.createObjectURL(blob),
        download: '夫子檢測_' + r.student.name + '_' +
          (audience === 'teacher' ? '老師版' : '家長版') + '_' + r.date + '.png'
      });
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      FZA.toast('已下載' + (audience === 'teacher' ? '老師版' : '家長版') + '報告圖片');
    }, 'image/png');
  };
})(window.FZA);
