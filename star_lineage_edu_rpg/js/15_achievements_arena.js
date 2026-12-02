(function() {
  window.SL = window.SL || {};

  function getSubjectMasteryStats() {
    var db = window.SL.DB;
    var st = window.SL.State.get();
    var mastered = st.mastered || {};
    var stats = [];
    for (var i = 0; i < db.SUBJECTS.length; i++) {
      var sName = db.SUBJECTS[i];
      var list = db.filter({ subject: sName });
      var mCnt = 0;
      for (var j = 0; j < list.length; j++) {
        if (mastered[list[j].id]) mCnt++;
      }
      stats.push({
        subject: sName,
        color: db.SUBJECT_COLORS[sName] || "#3b82f6",
        mastered: mCnt,
        total: list.length
      });
    }
    return stats;
  }

  function hasAllElevenSubjectsMastered() {
    var arr = getSubjectMasteryStats();
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].mastered <= 0) return false;
    }
    return true;
  }

  var ACHIEVEMENTS = [
    { id: "shrine",    title: "旅立ちの芽吹き",        desc: "第1部『知恵の祠』の試練を突破する",           rewardGold: 100, check: function(st) { return !!(st.flags.shrine_clear || st.flags.shrine_boss_clear); } },
    { id: "partner",   title: "運命の誓い",            desc: "都トーゴで生涯のパートナーと結ばれる",         rewardGold: 150, check: function(st) { return !!st.partnerId; } },
    { id: "orb_p",     title: "表現の極み（並行）",    desc: "青の塔を制覇し『並行のオーブ』を得る",         rewardGold: 200, check: function(st) { return !!(st.orbs && st.orbs.parallel); } },
    { id: "orb_s",     title: "探究の極み（並列）",    desc: "緑の塔を制覇し『並列のオーブ』を得る",         rewardGold: 200, check: function(st) { return !!(st.orbs && st.orbs.serial); } },
    { id: "orb_u",     title: "実践の極み（独自）",    desc: "黄の塔を制覇し『独自のオーブ』を得る",         rewardGold: 200, check: function(st) { return !!(st.orbs && st.orbs.unique); } },
    { id: "gen3",      title: "三代の継承",            desc: "第3世代の双子・ソラとミライが仲間に加わる",   rewardGold: 250, check: function(st) { return !!st.twinsJoined; } },
    { id: "clear",     title: "星渡りの英雄",          desc: "分断の魔王 ゼノ・オメガを撃破し本編クリア",   rewardGold: 500, check: function(st) { return !!st.gameCleared; } },
    { id: "mon5",      title: "モンスター博士見習い",  desc: "仲間モンスターを5種以上仲間にする",           rewardGold: 150, check: function(st) { return window.SL.State.countRecruited() >= 5; } },
    { id: "mon12",     title: "全教科領域ブリーダー",      desc: "仲間モンスターを12種以上仲間にする",          rewardGold: 400, check: function(st) { return window.SL.State.countRecruited() >= 12; } },
    { id: "quiz10",    title: "ひらめきの達人",        desc: "知恵の図鑑で10単元以上を★習得する",          rewardGold: 150, check: function(st) { return window.SL.State.countMastered() >= 10; } },
    { id: "quiz50",    title: "知恵の探究者",          desc: "知恵の図鑑で50単元以上を★習得する",          rewardGold: 500, check: function(st) { return window.SL.State.countMastered() >= 50; } },
    { id: "all11",     title: "全12教科領域マスター",desc: "全11教科＋小『情報の領域』すべてで1単元以上★習得する",         rewardGold: 600, check: function()   { return hasAllElevenSubjectsMastered(); } },
    { id: "streak5",   title: "連勝チャレンジャー",    desc: "知恵の闘技場（連続ひらめき）で5連勝達成",     rewardGold: 350, check: function(st) { return (st.bestStreak || 0) >= 5; } },
    { id: "hd1",       title: "蒼穹の覇者",            desc: "隠しダンジョン①裏ボス『アカシック』撃破",     rewardGold: 600, check: function(st) { return !!(st.hiddenClears && st.hiddenClears.d1); } },
    { id: "hd2",       title: "真理の到達者",          desc: "隠しダンジョン②裏ボス『エウレーカ』撃破",     rewardGold: 700, check: function(st) { return !!(st.hiddenClears && st.hiddenClears.d2); } },
    { id: "hd3",       title: "星海の創世主（完全制覇）", desc: "真・裏ボス『創世の星龍 アルカディア』撃破", rewardGold: 1000, check: function(st) { return !!(st.hiddenClears && st.hiddenClears.d3); } },
    { id: "diff_hard", title: "熟練の星渡り",             desc: "難易度『むずかしい』以上で本編クリアを達成", rewardGold: 600,  check: function(st) { var d = st.clearedDifficulty ? window.SL.State.getDifficulty(st.clearedDifficulty) : null; return !!(d && d.rank >= 3); } },
    { id: "diff_mast", title: "極限の知恵王",             desc: "最高難度『ちえの極み』でボスまたは裏ボス撃破", rewardGold: 800,  check: function(st) { return (st.masterBossWins || 0) >= 1; } },
    { id: "info_elem", title: "デジタル探究者（小・情報）", desc: "小学校新設『情報（小・探究）』を3単元以上★習得", rewardGold: 250,  check: function(st) {
      var list = window.SL.DB.filter({ subject: "情報（小・探究）" });
      var c = 0; for (var i = 0; i < list.length; i++) if (st.mastered && st.mastered[list[i].id]) c++;
      return c >= 3;
    } },
    { id: "tech_integ", title: "技術の統合マスター",        desc: "中学『情報・技術』の横断内容『技術の統合』を★習得", rewardGold: 300, check: function(st) {
      var list = window.SL.DB.filter({ subject: "情報・技術", keyword: "技術の統合" });
      for (var i = 0; i < list.length; i++) if (st.mastered && st.mastered[list[i].id]) return true;
      return false;
    } }
  ];

  function checkAll() {
    var st = window.SL.State.get();
    if (!st.achievements) st.achievements = {};
    var newly = [];
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      var a = ACHIEVEMENTS[i];
      if (!st.achievements[a.id] && a.check(st)) {
        st.achievements[a.id] = true;
        if (a.rewardGold) window.SL.State.addGold(a.rewardGold);
        newly.push(a);
      }
    }
    if (newly.length > 0) {
      window.SL.Audio.playSE("chest");
      window.SL.UI.showToast("🏆 称号獲得！「" + newly[0].title + "」（+" + newly[0].rewardGold + "G）");
      window.SL.State.markDirty();
    }
    return newly;
  }

  function countUnlocked() {
    var st = window.SL.State.get();
    var a = st.achievements || {};
    var c = 0;
    for (var i = 0; i < ACHIEVEMENTS.length; i++) {
      if (a[ACHIEVEMENTS[i].id]) c++;
    }
    return c;
  }

  function getCurrentTitle() {
    var st = window.SL.State.get();
    var a = st.achievements || {};
    if (a.hd3) return "★星海の創世主（完全制覇）";
    if (a.hd1 && a.hd2) return "蒼穹と真理の賢王";
    if (a.clear) return "星渡りの伝説の英雄";
    if (a.gen3) return "三代継承の星渡り";
    if (a.orb_p && a.orb_s && a.orb_u) return "三塔統べし統合者";
    if (a.partner) return "誓いを結びし冒険者";
    if (a.shrine) return "知恵の祠の突破者";
    return "芽吹きの学び人";
  }

  // ---- Hidden Dungeons Dimensional Gate Menu ----
  function openHiddenGateMenu() {
    var st = window.SL.State.get();
    if (!st.gameCleared) {
      window.SL.UI.say("次元の番人", [
        "ここはクリア後に開かれる『3つの隠しダンジョン』への次元の門じゃ。",
        "まずは北の『分断の魔城』で 分断の魔王ゼノ・ブンダンを打ち倒し、本編をクリアしてくるがよい！"
      ]);
      return;
    }

    var hc = st.hiddenClears || {};
    var d1Mark = hc.d1 ? "★制覇 " : "";
    var d2Mark = hc.d2 ? "★制覇 " : "";
    var d3Mark = hc.d3 ? "★制覇 " : "";
    var canD3 = !!(hc.d1 && hc.d2);

    window.SL.UI.say("次元の番人", [
      "おお、分断の魔王を超えた星渡りの英雄よ！",
      "3つの隠しダンジョンへの次元が開かれた。どの極限試練へ挑むか選ぶがよい！"
    ], function() {
      var opts = [
        { label: "🔵 " + d1Mark + "裏①：蒼穹の迷宮（並行極限／ボス：アカシック）", dest: "hidden_dungeon_1" },
        { label: "🟢 " + d2Mark + "裏②：真理の深淵（並列極限／ボス：エウレーカ）", dest: "hidden_dungeon_2" },
        { label: "🟡 " + d3Mark + "裏③：星海の神殿（真・裏ボス：星龍アルカディア）" + (canD3 ? "" : "※要①②制覇"), dest: "hidden_dungeon_3", locked: !canD3 },
        { label: "やめておく", dest: null }
      ];
      window.SL.UI.showChoices("次元の門（隠しダンジョン3種）", "どこへ 転移しますか？", opts, function(pick) {
        if (!pick.dest) return;
        if (pick.locked) {
          window.SL.Audio.playSE("wrong");
          window.SL.UI.say("次元の番人", ["真・裏ボスが待つ『星海の神殿』を開くには、まず『裏① 蒼穹の迷宮』と『裏② 真理の深淵』の両方を制覇する必要があるぞ！"]);
          return;
        }
        window.SL.Audio.playSE("zoom");
        window.SL.Engine.warpTo(pick.dest, 7, 11, "up");
      });
    });
  }

  // ---- Hidden Dungeon Superboss Handler ----
  var SUPERBOSS_META = {
    d1: {
      bossId: "sboss_akashic",
      name: "蒼穹の言霊神 アカシック",
      rewardItem: "アカシックの宝剣",
      intro: [
        "蒼穹の言霊神 アカシック「無限の書庫へようこそ。言葉・音・美の極限を司る我が試練に挑むか！」",
        "「並行パターン（国語・英語・図工美術・音楽）の真髄をもって、我を超えてみせよ！」"
      ]
    },
    d2: {
      bossId: "sboss_eureka",
      name: "真理機神 エウレーカ",
      rewardItem: "真理の聖杖",
      intro: [
        "真理機神 エウレーカ「よくぞ真理の深淵へ到達した。数・社会・自然の理を演算する我を超えるか？」",
        "「並列パターン（算数数学・社会・理科）の探究力で、最適解を示してみせよ！」"
      ]
    },
    d3: {
      bossId: "sboss_arcadia",
      name: "創世の星龍 アルカディア",
      rewardItem: "創世の星鎧",
      intro: [
        "創世の星龍 アルカディア「我は星海を創りし究極の知恵の龍――アルカディア。」",
        "「小中全12教科領域・" + window.SL.DB.total() + "単元の『統合的な理解』と『総合的な発揮』、そのすべてを賭けて我と戦え！！」"
      ]
    }
  };

  function createSecretSpiritAlly() {
    return {
      id: "ally_spirit_arca",
      isHero: false,
      isChild: true,
      name: "アルカ",
      title: "星の精霊（裏ボス制覇・最強仲間）",
      subject: "理科",
      pattern: "全12教科領域",
      lv: 18,
      exp: 0,
      nextExp: 600,
      hp: 210,
      maxHp: 210,
      mp: 120,
      maxMp: 120,
      atk: 54,
      def: 44,
      wis: 64,
      spd: 34,
      weapon: "真理の聖杖",
      armor: "創世の星鎧",
      skills: ["アストラルノヴァ", "星渡りの極光", "星海の祈り", "ちからアップ"]
    };
  }

  function startSuperBoss(key) {
    var meta = SUPERBOSS_META[key];
    if (!meta) return;
    var st = window.SL.State.get();
    var already = !!(st.hiddenClears && st.hiddenClears[key]);

    var lines = already
      ? [meta.name + "「すでに我を超えた星渡りの大賢者よ。さらなる腕試しとして再戦を望むか？」"]
      : meta.intro;

    window.SL.UI.say(meta.name, lines, function() {
      window.SL.UI.showChoices("神域裏ボス戦", meta.name + " に 挑みますか？", [
        { label: "⚔ はい、全力で挑む！", yes: true },
        { label: "まだ準備する", yes: false }
      ], function(pick) {
        if (!pick.yes) return;
        var sp = window.SL.Monsters.get(meta.bossId);
        window.SL.Battle.start(sp, "hidden_" + key, function(res) {
          if (res !== "victory") return;
          var first = !(st.hiddenClears && st.hiddenClears[key]);
          if (!st.hiddenClears) st.hiddenClears = { d1: false, d2: false, d3: false };
          st.hiddenClears[key] = true;

          var msgs = ["見事だ！！ 神域の裏ボス『" + meta.name + "』を 打ち破った！！"];
          if (first) {
            window.SL.State.addItem(meta.rewardItem, 1);
            msgs.push("神域の秘宝『" + meta.rewardItem + "』を手に入れた！");
          }
          if (key === "d3" && !st.spiritJoined) {
            st.spiritJoined = true;
            window.SL.State.addItem("完全制覇の王冠", 1);
            var allyRes = window.SL.State.addCustomAlly(createSecretSpiritAlly(), true);
            msgs.push("『完全制覇の王冠』を授かり、最強の隠し仲間『星の精霊 アルカ（Lv.18）』が " + (allyRes.where === "party" ? "戦闘パーティ" : "馬車") + " に加入した！！");
            msgs.push("★おめでとうございます！ 『星渡りの系譜 ～知恵を継ぐ三代の旅路～』全ストーリー＆全隠しダンジョン完全制覇達成！！");
          } else if ((key === "d1" || key === "d2") && st.hiddenClears.d1 && st.hiddenClears.d2 && !st.hiddenClears.d3) {
            msgs.push("裏①・裏②の両方を制覇したことで、ついに最奥の隠しダンジョン【裏③ 星海の神殿】への扉が開かれた！");
          }

          window.SL.State.healAll();
          checkAll();
          window.SL.State.markDirty();
          window.SL.UI.updateHUD();
          window.SL.UI.say("神域制覇！！", msgs);
        });
      });
    });
  }

  // ---- Endless Knowledge Arena (飽きない連続ひらめきチャレンジ！) ----
  function openArenaMenu() {
    var st = window.SL.State.get();
    window.SL.UI.say("知恵の闘技場（エンドレス連勝チャレンジ）", [
      "ここは全12教科領域・" + window.SL.DB.total() + "単元から連続で『★ひらめき』に挑む【知恵の闘技場】じゃ！",
      "現在の最高連勝記録：【" + (st.bestStreak || 0) + " 連勝】\n3連勝ごとに豪華報酬（経験値・ゴールド・レアどうぐ）を授けるぞ！"
    ], function() {
      window.SL.UI.showChoices("出題コースを選択", "どのコースで 連勝チャレンジしますか？", [
        { label: "🌟 全12教科領域ミックス（全" + window.SL.DB.total() + "単元）", filter: {} },
        { label: "🔵 並行パターン（国語・英語・図工美術・音楽）", filter: { pattern: "並行パターン" } },
        { label: "🟢 並列パターン（算数数学・社会・理科）", filter: { pattern: "並列パターン" } },
        { label: "🟡 独自パターン（体育・生活・情報技術・家庭・小情報）", filter: { pattern: "独自パターン" } },
        { label: "🏫 小学校コース（" + window.SL.DB.filter({ school: "小学校" }).length + "単元・情報の領域含む）", filter: { school: "小学校" } },
        { label: "🏫 中学校コース（" + window.SL.DB.filter({ school: "中学校" }).length + "単元・情報技術科含む）", filter: { school: "中学校" } },
        { label: "💻 審議まとめ新設・再編コース（情報・技術＆小・情報）", filter: { keyword: "審議まとめ" } },
        { label: "やめておく", filter: null }
      ], function(pick) {
        if (!pick.filter) return;
        runArenaStreak(pick.filter, 0);
      });
    });
  }

  function runArenaStreak(filterObj, streak) {
    var item = window.SL.DB.random(filterObj);
    var q = window.SL.DB.generateQuiz(item);
    var opts = [];
    for (var i = 0; i < q.choices.length; i++) {
      opts.push({ label: q.choices[i].text, correct: q.choices[i].correct, full: q.choices[i].full });
    }
    window.SL.UI.showChoices("知恵の闘技場【現在 " + streak + " 連勝中】", q.prompt, opts, function(picked) {
      var st = window.SL.State.get();
      if (picked.correct) {
        var nextStreak = streak + 1;
        window.SL.Audio.playSE("correct");
        window.SL.State.master(q.target.id);
        var isNewBest = nextStreak > (st.bestStreak || 0);
        if (isNewBest) st.bestStreak = nextStreak;

        var dA = window.SL.State.getDifficulty();
        var rewardGold = Math.round((25 + nextStreak * 12) * dA.goldMult);
        var rewardExp = Math.round((18 + nextStreak * 8) * dA.expMult);
        window.SL.State.addGold(rewardGold);
        window.SL.State.grantExpAll(rewardExp);

        var extra = "";
        if (nextStreak % 3 === 0) {
          var bonusItem = nextStreak >= 9 ? "星くずの霊薬" : (nextStreak >= 6 ? "めぶきの葉" : "ひらめきの種");
          window.SL.State.addItem(bonusItem, 1);
          extra = "\n🎁 " + nextStreak + "連勝ボーナス！『" + bonusItem + "』を獲得！！";
        }
        checkAll();
        window.SL.UI.updateHUD();

        window.SL.UI.say("正解！【" + nextStreak + " 連勝！】" + (isNewBest ? " ★自己ベスト更新！" : ""), [
          "せいかい！ " + rewardExp + " EXP と " + rewardGold + "G を獲得！" + extra
        ], function() {
          window.SL.UI.showChoices("連勝チャレンジ継続", "さらに " + (nextStreak + 1) + " 連勝目を 目指しますか？", [
            { label: "🔥 つぎの問題へ挑む！", cont: true },
            { label: "ここで記録して終了する", cont: false }
          ], function(p2) {
            if (p2.cont) runArenaStreak(filterObj, nextStreak);
            else {
              window.SL.State.markDirty();
              window.SL.UI.showToast("闘技場を終了しました（最高 " + st.bestStreak + "連勝）");
            }
          });
        });
      } else {
        window.SL.Audio.playSE("wrong");
        window.SL.State.discover(q.target.id);
        window.SL.State.markDirty();
        window.SL.UI.updateHUD();
        var rightText = q.mode === "k2" ? q.target.k2 : q.target.t2;
        window.SL.UI.say("連勝ストップ！（結果：" + streak + " 連勝）", [
          "ざんねん！ 正解は「" + rightText + "」じゃった。",
          "今回の記録は " + streak + " 連勝（自己ベスト：" + (st.bestStreak || 0) + " 連勝）！ またいつでも挑戦するのじゃ！"
        ]);
      }
    });
  }

  window.SL.Ach = {
    LIST: ACHIEVEMENTS,
    checkAll: checkAll,
    countUnlocked: countUnlocked,
    getCurrentTitle: getCurrentTitle,
    getSubjectMasteryStats: getSubjectMasteryStats,
    openHiddenGateMenu: openHiddenGateMenu,
    startSuperBoss: startSuperBoss,
    openArenaMenu: openArenaMenu
  };
})();
