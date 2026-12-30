/* 個性檢測題庫 — 五個維度，學生自填 5 題、家長填 5 題，同一維度各一題可比對落差 */
window.FZA_PERSONA = {

  /* ---------------- 五個維度 ---------------- */
  dims: [
    {
      id: 'voice',
      name: '課堂表達',
      left: '安靜內斂',
      right: '主動發問',
      bands: [
        {
          max: 1.0,
          label: '不太會主動問，卡住會自己憋著',
          teach: '不要用「有沒有問題？」收尾，他一定說沒有。改成指定式提問：<b>「這一步你唸給我聽」</b>、<b>「你覺得下一步要做什麼」</b>，把他的沉默換成可觀察的反應。',
          avoid: '不要在全班（或其他三位同學）面前點他回答沒把握的題目，會讓他更縮。先私下確認會了再公開點他，讓他累積成功經驗。'
        },
        {
          max: 2.0,
          label: '會問，但要老師先開門',
          teach: '每 10～15 分鐘留一個明確的提問窗口（<b>「這段有哪裡想再聽一次？」</b>），他會在這種有框架的時機開口。先走幾步再讓他跟上。',
          avoid: '不要把提問時機全壓在下課前，他會來不及問就收東西走人。'
        },
        {
          max: 3.0,
          label: '會主動開口問，課堂反應快',
          teach: '可以放手用<b>對話式教學</b>，丟問題讓他推論，再<b>請他把解法反過來講給老師聽</b>——講得出來才是真懂。',
          avoid: '他問得多不代表每一題都真的卡住。先請他<b>說出自己卡在哪一步</b>，再決定要花多少時間，才不會把課堂時間用在已經會的地方。'
        }
      ]
    },
    {
      id: 'grit',
      name: '遇挫反應',
      left: '容易停住',
      right: '會自己硬撐',
      bands: [
        {
          max: 1.0,
          label: '一卡住就停下來，需要人在旁邊',
          teach: '把題目<b>切小步、給鷹架</b>：先給第一步，讓他接第二步。每完成一小步就明確肯定，重點是讓他相信「我想一下是有用的」。',
          avoid: '不要丟一句「再想想看」就走開，他會整節課空轉。也不要直接把完整解法寫給他抄，那會強化「等答案」的習慣。'
        },
        {
          max: 2.0,
          label: '會先自己試，撐不住才求助',
          teach: '給他<b>明確的求助時機</b>：「試三分鐘，不行就舉手」。這類孩子只要知道求助不丟臉，效率會很高。',
          avoid: '不要在他求助時先念他「上次不是講過」，會讓他下次寧可裝懂。'
        },
        {
          max: 3.0,
          label: '不弄懂不罷休，耐挫度高',
          teach: '可以給<b>難度拉高的挑戰題</b>當延伸，他吃得下。也適合讓他自己先做完整份再檢討。',
          avoid: '要幫他<b>踩煞車</b>：這類孩子容易為一題卡到超時，排擠其他進度。約定「<b>一題超過 5 分鐘就先做記號跳過</b>，整份寫完再回頭處理」。'
        }
      ]
    },
    {
      id: 'pace',
      name: '吸收步調',
      left: '求穩紮實',
      right: '求快跳躍',
      bands: [
        {
          max: 1.0,
          label: '需要慢講、多練幾次才會',
          teach: '<b>一次只給一個新觀念</b>，每講完立刻帶一題同型的讓他做。板書步驟要寫完整，不要省略跳步。',
          avoid: '不要因為「這很簡單」就口頭帶過，他沒看到過程就接不下去。也不要同一堂塞兩個以上的新單元。'
        },
        {
          max: 2.0,
          label: '聽得懂，但要練過才穩',
          teach: '標準節奏即可：講解 → 例題 → 他自己做一題 → 立刻訂正。<b>重點放在練習量</b>而不是講解量。',
          avoid: '不要只講不練就換下一個觀念，他的「懂」在隔週會蒸發。'
        },
        {
          max: 3.0,
          label: '一點就通，容易嫌講太慢',
          teach: '用<b>先做後講</b>：直接給題目讓他試，再針對他卡住的地方講。講解壓縮，把時間換成更難的題目。',
          avoid: '不要逐步從頭講起，他會放空甚至干擾別人。也要留意他<b>細節容易漏</b>（計算、單位、題目條件），訂正時要逼他講出每一步的理由。'
        }
      ]
    },
    {
      id: 'focus',
      name: '專注續航',
      left: '短衝型',
      right: '長跑型',
      bands: [
        {
          max: 1.0,
          label: '大約 15 分鐘就會開始分心',
          teach: '把兩小時<b>切成 15～20 分鐘的小段</b>，每段有一個明確的小結束（做完三題、訂正完）。換活動形式就是休息，不一定要離座。',
          avoid: '不要讓他連續寫 40 分鐘的卷子，後半段的錯誤是分心造成的、不是不會，會誤判他的程度。'
        },
        {
          max: 2.0,
          label: '可以撐 30～60 分鐘，中間要喘一下',
          teach: '以<b>半小時為一個單位</b>安排，中間穿插一次口頭檢討或換科目，續航就能撐完整堂。',
          avoid: '不要把最需要動腦的單元排在最後 20 分鐘。'
        },
        {
          max: 3.0,
          label: '進入狀況後可以專心很久',
          teach: '可以安排<b>整段的深度練習</b>（整份考卷、整個章節），不要頻繁打斷他。',
          avoid: '注意他「不想停」有時是因為卡在同一題，仍要定時確認他的進度，別讓專注變成空轉。'
        }
      ]
    },
    {
      id: 'drive',
      name: '動機來源',
      left: '外在推動',
      right: '內在興趣',
      bands: [
        {
          max: 1.0,
          label: '主要靠規定與盯梢，自主動機低',
          teach: '用<b>短週期、看得見的目標</b>：今天這五題全對就過關。把成就感切到一堂課內能拿到，不要談「會考還有兩年」。',
          avoid: '不要用長期後果（考不上好學校）當說服理由，對他沒有推力，只會換來關機。'
        },
        {
          max: 2.0,
          label: '被肯定與分數進步會有明顯動力',
          teach: '<b>把進步具體化</b>：上次這類題錯三題、這次錯一題，明確講出來。給他看得到的分數軌跡。',
          avoid: '不要只在他考差時給回饋，那會讓他把老師跟壞消息綁在一起。'
        },
        {
          max: 3.0,
          label: '對弄懂本身有興趣，自主性強',
          teach: '可以多給<b>為什麼</b>——原理、延伸、跟生活的關聯，他吃這一套，也最容易被養成自學習慣。',
          avoid: '不要用罰寫或重複抄寫當手段，會直接澆熄他原本的興趣。'
        }
      ]
    }
  ],

  /* ---------------- 學生自填（5 題） ---------------- */
  student: [
    {
      id: 'sq1', dim: 'voice',
      stem: '上課的時候老師講的某一段你沒聽懂，你通常會怎麼做？',
      options: [
        '不會講出來，回家自己再看一次',
        '下課以後才敢私下去問老師',
        '等老師問「有沒有問題」的時候才舉手',
        '當下就直接舉手，或是直接開口問'
      ]
    },
    {
      id: 'sq2', dim: 'grit',
      stem: '一題想很久還是算不出來，你會？',
      options: [
        '先跳過，等老師公布答案',
        '看一下詳解，照著再寫一次',
        '再自己試一次，真的不行才去問人',
        '一直試到弄懂為止，不太想先看答案'
      ]
    },
    {
      id: 'sq3', dim: 'pace',
      stem: '老師在教新的東西時，你比較喜歡哪一種？',
      options: [
        '講慢一點，每個步驟都寫清楚我才安心',
        '講完一小段就停下來，讓我自己做一題',
        '講重點就好，我邊做邊問',
        '直接給我題目，我先試試看再聽講解'
      ]
    },
    {
      id: 'sq4', dim: 'focus',
      stem: '你在寫作業或上課的時候，大概多久會開始想動一動、滑手機或發呆？',
      options: [
        '差不多 10 幾分鐘就會了',
        '大概半小時後開始坐不住',
        '可以撐一節課，但中間要休息一下',
        '認真起來可以寫很久都不想停'
      ]
    },
    {
      id: 'sq5', dim: 'drive',
      stem: '讀書這件事，哪個時候讓你最有感覺？',
      options: [
        '考完試，終於可以不用唸了',
        '考得好，爸媽或老師稱讚我',
        '看到自己的分數比上次進步',
        '原本不會的題目，突然想通的那一刻'
      ]
    }
  ],

  /* ---------------- 家長填（5 題） ---------------- */
  parent: [
    {
      id: 'pq1', dim: 'voice',
      stem: '孩子在學校或課堂上遇到不懂的地方，通常會？',
      options: [
        '幾乎不會說，要我們問他才講',
        '只敢私下問熟悉的老師或要好的同學',
        '老師主動問他，他才會說',
        '會自己舉手，或下課直接去找老師'
      ]
    },
    {
      id: 'pq2', dim: 'grit',
      stem: '寫作業遇到比較難的題目時，孩子的反應比較接近？',
      options: [
        '很快就說「我不會」然後停下來',
        '會有情緒或發脾氣，要有人陪著才願意繼續',
        '會先自己想一下，真的不行才求助',
        '不弄懂不罷休，有時會弄到很晚'
      ]
    },
    {
      id: 'pq3', dim: 'pace',
      stem: '孩子學新東西的樣子，比較像哪一種？',
      options: [
        '要多講幾次、多練幾題才學得起來',
        '當下聽懂了，但一定要練過才會穩',
        '一點就通，不過細節容易漏掉',
        '學很快，常覺得老師講太慢而放空'
      ]
    },
    {
      id: 'pq4', dim: 'focus',
      stem: '在家唸書時，孩子大約能連續專心多久？',
      options: [
        '不到 15 分鐘',
        '大約 15 到 30 分鐘',
        '大約 30 分鐘到 1 小時',
        '1 小時以上'
      ]
    },
    {
      id: 'pq5', dim: 'drive',
      stem: '什麼最能讓孩子願意主動唸書？',
      options: [
        '要規定與盯著，不盯就不會念',
        '實質獎勵，例如手機時間、零用錢、出去玩',
        '分數進步、被老師或同學肯定',
        '他自己對某些科目有興趣，想把它弄懂'
      ]
    }
  ]
};

/* ---------------- 計分與解讀 ---------------- */
(function (FZA) {
  'use strict';

  var P = window.FZA_PERSONA;

  function qOf(list, dimId) {
    var hit = null;
    list.some(function (q) { if (q.dim === dimId) { hit = q; return true; } return false; });
    return hit;
  }

  function bandOf(dim, idx) {
    for (var i = 0; i < dim.bands.length; i++) {
      if (idx <= dim.bands[i].max) return dim.bands[i];
    }
    return dim.bands[dim.bands.length - 1];
  }

  /* 建議觀察方向：親子兩邊的答案本來就不該被平均掉。
     平均會製造出一個兩邊都沒說過的第三種描述——例如兩邊都選第二個選項
     （「被稱讚會有動力」「給實質獎勵」），平均完卻變成「自主動機低」。
     所以這裡改成把兩筆原始答案並列，再告訴老師第一堂課要親自確認什麼。 */
  function watchOf(dim, s, p) {
    if (s === null && p === null) return '兩邊都還沒填，第一堂課請直接觀察。';
    if (s === null) return '孩子這一題沒有填答，目前只有家長的觀察。第一堂課請直接向孩子確認。';
    if (p === null) return '家長這一題沒有填答，目前只有孩子的自評。可以在第一次聯絡時向家長補問。';

    var gap = Math.abs(s - p);
    if (gap === 0) return '孩子自評與家長觀察一致，但這只代表「兩邊的印象相同」，第一堂課仍請以實際課堂表現確認。';
    if (gap === 1) return '兩邊的描述只差一級，屬於正常範圍。第一堂課以實際表現為準即可。';

    return s > p
      ? '孩子把自己看得比家長觀察到的更靠近「' + dim.right + '」。可能在家裡沒有表現出來，也可能是孩子對自己的期待高於現況——第一堂課請以實際課堂表現為準，不要先採信任何一邊。'
      : '家長看到的孩子比他自己認為的更靠近「' + dim.right + '」。孩子對自己的評價偏保守，這類情況通常缺的是信心而不是能力——第一堂課請留意他是否會低估自己已經會的部分。';
  }

  // persona = { student: {sq1:0..3}, parent: {pq1:0..3} }
  FZA.scorePersona = function (persona) {
    persona = persona || {};
    var sAns = persona.student || {};
    var pAns = persona.parent || {};

    var dims = P.dims.map(function (dim) {
      var sq = qOf(P.student, dim.id);
      var pq = qOf(P.parent, dim.id);
      var s = sq && sAns[sq.id] !== undefined && sAns[sq.id] !== null ? Number(sAns[sq.id]) : null;
      var p = pq && pAns[pq.id] !== undefined && pAns[pq.id] !== null ? Number(pAns[pq.id]) : null;

      // 帶班建議以孩子自評為主（課堂行為是他自己的第一手描述），
      // 孩子沒填才退而用家長觀察。兩者不相加、不平均。
      var base = s !== null ? s : p;
      var band = base === null ? null : bandOf(dim, base);

      return {
        id: dim.id,
        name: dim.name,
        left: dim.left,
        right: dim.right,
        student: s,
        parent: p,
        studentText: sq && s !== null ? sq.options[s] : '',
        parentText: pq && p !== null ? pq.options[p] : '',
        studentBand: s === null ? null : bandOf(dim, s),
        parentBand: p === null ? null : bandOf(dim, p),
        studentLabel: s === null ? '尚未作答' : bandOf(dim, s).label,
        parentLabel: p === null ? '尚未作答' : bandOf(dim, p).label,
        gap: (s !== null && p !== null) ? Math.abs(s - p) : null,
        watch: watchOf(dim, s, p),
        base: base,
        baseFrom: s !== null ? 'student' : (p !== null ? 'parent' : ''),
        // 進度條畫的是孩子自評的位置，不是平均值
        percent: s === null ? (p === null ? 0 : Math.round((p / 3) * 100)) : Math.round((s / 3) * 100),
        parentPercent: p === null ? null : Math.round((p / 3) * 100),
        band: band,
        label: band ? band.label : '尚未作答'
      };
    });

    var answered = dims.filter(function (d) { return d.base !== null; });
    var gaps = dims.filter(function (d) { return d.gap !== null && d.gap >= 2; });

    return {
      dims: dims,
      done: answered.length === dims.length,
      answered: answered.length,
      gaps: gaps,
      tips: FZA.personaTips(dims),
      verdict: FZA.personaVerdict(dims, 'teacher'),
      verdictParent: FZA.personaVerdict(dims, 'parent')
    };
  };

  // 挑出最需要老師注意的三個維度，轉成帶班建議
  FZA.personaTips = function (dims) {
    var ranked = dims.filter(function (d) { return d.band; }).slice().sort(function (a, b) {
      // 極端值（很低或很高）優先，中間值最不需要特別處理
      return Math.abs(b.base - 1.5) - Math.abs(a.base - 1.5);
    });
    return ranked.slice(0, 3).map(function (d) {
      return {
        dim: d.name,
        label: d.label,
        from: d.baseFrom === 'parent' ? '依家長觀察' : '依孩子自評',
        teach: d.band.teach,
        avoid: d.band.avoid,
        // 家長觀察落在不同區間時一併提醒，不把兩邊合成一個數字
        other: (d.parentBand && d.studentBand && d.parentBand !== d.studentBand)
          ? '家長觀察到的是「' + d.parentLabel + '」，第一堂課請自行確認實際落在哪一邊。'
          : ''
      };
    });
  };

  // 同一組判讀，老師版講「怎麼帶」，家長版講「我們會怎麼做」
  FZA.personaVerdict = function (dims, audience) {
    var forParent = audience === 'parent';
    var by = {};
    dims.forEach(function (d) { by[d.id] = d; });
    var out = [];
    // 以孩子自評（沒填則家長觀察）的原始選項為準，0～3 四級分成三段
    function pick(d, low, mid, high) {
      return d.base <= 1 ? low : d.base >= 3 ? high : mid;
    }

    if (by.voice && by.voice.base !== null) {
      out.push(forParent
        ? pick(by.voice,
            '孩子<b>卡住的時候不太會說出來</b>，上課我們會主動去問、去看他的反應，不會等他舉手。',
            '孩子<b>想問但需要一個時機</b>，上課會固定留一段時間讓他發問。',
            '孩子<b>敢問、反應也快</b>，上課會用對話一路帶著他把想法講出來。')
        : pick(by.voice,
            '這孩子<b>不會主動反映卡住</b>，老師要自己去問、去看他的手有沒有在動，不能等他舉手。',
            '這孩子<b>有開口的意願但需要時機</b>，課堂中段固定留一次提問窗口就夠。',
            '這孩子<b>敢問、課堂反應快</b>，可以用對話推進，並請他把解法反過來講給老師聽。'));
    }

    if (by.pace && by.focus && by.pace.base !== null && by.focus.base !== null) {
      var paceText = pick(by.pace,
        forParent ? '一次只教一個新觀念、步驟寫完整' : '一次只推一個新觀念、步驟寫滿',
        '講一段練一段，重點放在練習量',
        forParent ? '先讓他做、再補講解，把時間換到更難的題' : '先做後講、把講解壓縮換成更難的題');
      var focusText = pick(by.focus,
        '一個單位抓 15～20 分鐘就要換個方式',
        '一個單位抓半小時',
        '可以一次做整段深度練習');
      out.push((forParent ? '上課節奏會<b>' : '節奏上建議<b>') + paceText +
        '</b>，' + focusText + '。');
    }

    if (by.grit && by.drive && by.grit.base !== null && by.drive.base !== null) {
      var driveText = pick(by.drive,
        forParent ? '每堂課都有一個他拿得到的小成就' : '一堂課內拿得到的小過關',
        forParent ? '讓他看得見自己的進步' : '看得見的進步軌跡',
        forParent ? '多講原理和「為什麼」' : '原理與延伸、為什麼');
      var gritText = pick(by.grit,
        forParent ? '我們會<b>先在旁邊幫他起第一步</b>，不會只叫他再想想看。' : '要<b>在旁邊給第一步</b>，不能只說「再想想看」。',
        forParent ? '我們會告訴他<b>什麼時候該開口求助</b>。' : '給他<b>明確的求助時機</b>即可。',
        forParent ? '反而要提醒他<b>適時換題</b>，避免一題卡太久。' : '反而要<b>幫他踩煞車</b>，避免一題卡到超時。');
      out.push((forParent ? '要讓他想學，重點是<b>' : '動機要抓<b>') + driveText +
        '</b>；卡住的時候，' + gritText);
    }

    return out;
  };

  FZA.personaGapNote = function (gaps) {
    if (!gaps || !gaps.length) return '';
    return gaps.map(function (d) {
      return '<b>' + d.name + '</b>　孩子自評：' + d.studentLabel +
        '　／　家長觀察：' + d.parentLabel + '<br>' + d.watch;
    }).join('<br><br>');
  };
})(window.FZA);
