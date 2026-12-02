(function() {
  window.SL = window.SL || {};

  var LEGEND_SHOP_LIST = [
    "三代継承の聖剣",
    "総合発揮の杖",
    "統合の聖鎧",
    "星渡りの剣",
    "光のマント",
    "星くずの霊薬",
    "めぶきの葉",
    "特上かいふく草",
    "ちえのしずく"
  ];

  function createTwins(partnerId) {
    // Inherited traits from the chosen partner (Multi-generation lineage mechanic!)
    var soraBonus = { hp: 0, mp: 0, atk: 0, wis: 0, extraSkill: "ちからアップ" };
    var miraiBonus = { hp: 0, mp: 0, atk: 0, wis: 0, extraSkill: "統合の光" };
    var pLabel = "リナ";

    if (partnerId === "lina") {
      pLabel = "リナ（並行）";
      soraBonus = { hp: 8, mp: 10, atk: 3, wis: 8, extraSkill: "ことだま" };
      miraiBonus = { hp: 6, mp: 14, atk: 0, wis: 10, extraSkill: "めざめの光" };
    } else if (partnerId === "clara") {
      pLabel = "クララ（並列）";
      soraBonus = { hp: 6, mp: 16, atk: 2, wis: 10, extraSkill: "でんりゅう" };
      miraiBonus = { hp: 4, mp: 22, atk: 0, wis: 14, extraSkill: "星渡りの極光" };
    } else if (partnerId === "hinata") {
      pLabel = "ヒナタ（独自）";
      soraBonus = { hp: 28, mp: 6, atk: 8, wis: 4, extraSkill: "アルゴリズム斬り" };
      miraiBonus = { hp: 20, mp: 10, atk: 4, wis: 6, extraSkill: "えいよう満点" };
    }

    var sora = {
      id: "child_sora",
      isHero: false,
      isChild: true,
      name: "ソラ",
      title: "第3世代・星渡りの勇者（" + pLabel + "の子）",
      subject: "国語",
      pattern: "全12教科領域",
      lv: 10,
      exp: 0,
      nextExp: 220,
      hp: 118 + soraBonus.hp,
      maxHp: 118 + soraBonus.hp,
      mp: 48 + soraBonus.mp,
      maxMp: 48 + soraBonus.mp,
      atk: 34 + soraBonus.atk,
      def: 25,
      wis: 26 + soraBonus.wis,
      spd: 22,
      weapon: "星渡りの剣",
      armor: "光のマント",
      skills: ["ほしづち", "星雷の極み", "大いやし", soraBonus.extraSkill]
    };

    var mirai = {
      id: "child_mirai",
      isHero: false,
      isChild: true,
      name: "ミライ",
      title: "第3世代・総合発揮の賢者（" + pLabel + "の子）",
      subject: "理科",
      pattern: "全12教科領域",
      lv: 10,
      exp: 0,
      nextExp: 220,
      hp: 102 + miraiBonus.hp,
      maxHp: 102 + miraiBonus.hp,
      mp: 68 + miraiBonus.mp,
      maxMp: 68 + miraiBonus.mp,
      atk: 24 + miraiBonus.atk,
      def: 22,
      wis: 36 + miraiBonus.wis,
      spd: 21,
      weapon: "統合の杖",
      armor: "学者のローブ",
      skills: ["全体いやし", "完全いやし", "統合の光", miraiBonus.extraSkill]
    };

    return { sora: sora, mirai: mirai };
  }

  function triggerGenerationCeremony() {
    var st = window.SL.State.get();
    if (st.twinsJoined) return;

    var pNames = { lina: "リナ", clara: "クララ", hinata: "ヒナタ" };
    var pName = pNames[st.partnerId] || "伴侶";

    window.SL.Audio.playSE("fanfare");
    window.SL.UI.say("第3部『発揮の章』開幕 — 三代の継承", [
      "――あれから時は流れ、" + window.SL.State.getHeroName() + "と " + pName + " の間に生まれた双子・ソラとミライは 立派な若者へと成長した。",
      "しかし今、全12教科領域すべての知恵をバラバラに分断する『分断の魔王 ゼノ・ブンダン』が、北の魔城で目覚めようとしている！",
      "祖父エルド「" + window.SL.State.getHeroName() + "、そして孫のソラとミライよ！ わしらの世代から受け継いだ『学びの系統』を、今こそ未来へ発揮するときだ！」",
      "ソラ「父さん、" + pName + "、おじいちゃん！ 僕たちが3つのオーブの力を引き継ぎ、魔王を倒してみせる！」",
      "ミライ「" + window.SL.DB.total() + "単元の『統合的な理解』を『総合的な発揮』へ――！ さあ、三代みんなの力で魔城へ挑もう！」"
    ], function() {
      var twins = createTwins(st.partnerId);
      st.generation = 3;
      st.twinsJoined = true;
      st.chapter = "第3部：発揮の章（三代継承・最終決戦）";

      var r1 = window.SL.State.addCustomAlly(twins.sora, true);
      var r2 = window.SL.State.addCustomAlly(twins.mirai, true);
      window.SL.State.healAll();
      window.SL.State.markDirty();
      window.SL.Audio.playSE("wedding");
      window.SL.UI.updateHUD();

      window.SL.UI.say("三代の絆が覚醒した！", [
        "第3世代の双子『ソラ（勇者 Lv.10）』と『ミライ（賢者 Lv.10）』が 仲間に加わった！\n（※" + pName + " の資質を受け継いだ特別スキルを習得）",
        "さらに『★ひらめき』が『三代統合ブレイク』へ進化！ 正解すると特大ダメージに加え、味方全員のHPとMPが回復するぞ！",
        "星の祭壇で伝説の装備を整えたら、北の魔法陣から『分断の魔城』へ乗り込もう！"
      ]);
    });
  }

  function openLegendShop() {
    window.SL.UI.openShopPanel("星の祭壇・伝説の星鍛冶", LEGEND_SHOP_LIST);
  }

  var SEAL_INFO = {
    parallel: {
      bossId: "boss_seal_parallel",
      name: "青の封印（暗記の魔将・並行パターン）",
      pattern: "並行パターン",
      intro: "暗記の魔将「言葉も音楽も美術も、ただの丸暗記で十分だ！ 表現の心など我が封印に閉じ込めてくれる！」"
    },
    serial: {
      bossId: "boss_seal_serial",
      name: "緑の封印（孤立の魔将・並列パターン）",
      pattern: "並列パターン",
      intro: "孤立の魔将「知識と探究を切り離せ！ 意味を考えず答えだけを写す世界こそ完璧なのだ！」"
    },
    unique: {
      bossId: "boss_seal_unique",
      name: "黄の封印（受動の魔将・独自パターン）",
      pattern: "独自パターン",
      intro: "受動の魔将「自ら工夫し、体を動かし、暮らしを創るな！ すべて受け身で生きればよいのだ！」"
    }
  };

  function countCastleSeals() {
    var cs = window.SL.State.get().castleSeals || {};
    return (cs.parallel ? 1 : 0) + (cs.serial ? 1 : 0) + (cs.unique ? 1 : 0);
  }

  function challengeSeal(type) {
    var st = window.SL.State.get();
    var info = SEAL_INFO[type];
    if (!info) return;
    if (st.castleSeals && st.castleSeals[type]) {
      window.SL.UI.say(info.name, ["この封印はすでに解き放たれている！（封印解除 " + countCastleSeals() + "/3）"]);
      return;
    }

    window.SL.UI.say(info.name, [info.intro], function() {
      window.SL.UI.showChoices(info.name, "どのように 封印を打ち破りますか？", [
        { label: "⚔ 魔将と真っ向勝負（ボスバトル）", mode: "battle" },
        { label: "📖 総合発揮クイズ2連問で封印を解く", mode: "quiz" },
        { label: "いったん退く", mode: "cancel" }
      ], function(pick) {
        if (pick.mode === "cancel") return;
        if (pick.mode === "battle") {
          var sp = window.SL.Monsters.get(info.bossId);
          window.SL.Battle.start(sp, "demon_castle_1f", function(res) {
            if (res === "victory") {
              unlockSeal(type, info.name);
            }
          });
        } else if (pick.mode === "quiz") {
          var q1 = window.SL.DB.random({ pattern: info.pattern });
          window.SL.UI.launchSingleQuiz(q1, function(ok1) {
            if (!ok1) {
              window.SL.UI.say(info.name, ["フハハ！ まだ理解が浅いな！ 何度でも挑んでくるがよい！"]);
              return;
            }
            var q2 = window.SL.DB.random({ pattern: info.pattern });
            window.SL.UI.launchSingleQuiz(q2, function(ok2) {
              if (ok2) {
                unlockSeal(type, info.name);
              } else {
                window.SL.UI.say(info.name, ["おしいな！ あと一歩だったぞ。再び挑んでみせよ！"]);
              }
            });
          });
        }
      });
    });
  }

  function unlockSeal(type, sealName) {
    var st = window.SL.State.get();
    st.castleSeals[type] = true;
    window.SL.State.markDirty();
    window.SL.Audio.playSE("fanfare");
    var c = countCastleSeals();
    var msgs = [
      sealName + " を 完全に打ち砕いた！（封印解除 " + c + "/3）"
    ];
    if (c >= 3) {
      msgs.push("3つの封印がすべて解かれた！！\n北最奥の魔法陣から、ついに『分断の魔王』が待つ【玉座の間】へ行けるようになったぞ！");
    }
    window.SL.UI.say("封印解除！", msgs);
  }

  function enterThronePortal() {
    var c = countCastleSeals();
    if (c >= 3) {
      window.SL.Audio.playSE("zoom");
      window.SL.UI.say("玉座の間への魔法陣", [
        "3つの封印が解かれた魔法陣が 激しく脈動している！",
        "いざ、最終決戦『玉座の間』へ――！"
      ], function() {
        window.SL.Engine.warpTo("demon_throne", 6, 10, "up");
      });
    } else {
      window.SL.UI.say("閉ざされた魔法陣", [
        "強力な分断の結界が 行く手を阻んでいる。",
        "魔城1Fにある3つの封印（並行・並列・独自）をすべて解くのだ！（現在 " + c + "/3 解除）"
      ]);
    }
  }

  function startFinalBoss() {
    var st = window.SL.State.get();
    var already = !!st.gameCleared;
    var intro = already
      ? [
          "分断の魔王 ゼノ・ブンダン「再び我が玉座へ挑むか、星渡りの継承者よ…！」",
          "「よかろう！ 何度でも全力で相手になってやる！ 全12教科領域の知恵の極みを見せてみよ！」"
        ]
      : [
          "分断の魔王 ゼノ・ブンダン「よくぞここまで辿り着いた、三代に渡る星渡りの一族よ……。」",
          "「なぜ人は学びをつなごうとする？ 国語は国語、算数は算数、知識はテストが終われば忘れるもの……バラバラに分断されていれば楽ではないか！」",
          "ソラ「違う！ 知識と技能を『統合的に理解』し、未知の課題へ『総合的に発揮』するからこそ、人は未来を創れるんだ！」",
          "ミライ「おじいちゃん、父さん、母さんの想い、そして" + window.SL.DB.total() + "単元すべての知恵を束ねて――あなたを超える！」",
          "ゼノ・ブンダン「面白い！ ならば我が分断の闇で、その理想を砕いてやろう！！（最終決戦・2連戦！）」"
        ];

    window.SL.UI.say("分断の魔王 ゼノ・ブンダン", intro, function() {
      window.SL.UI.showChoices("最終決戦", "分断の魔王に 挑みますか？", [
        { label: "⚔ いざ、最終決戦へ！！", yes: true },
        { label: "もう少し準備する", yes: false }
      ], function(pick) {
        if (!pick.yes) return;
        var form1 = window.SL.Monsters.get("boss_xeno_1");
        window.SL.Battle.start(form1, "demon_throne", function(res1) {
          if (res1 !== "victory") return;

          // Intermission before True Final Form!
          window.SL.Audio.playSE("spark");
          // Restore 60% HP & 40% MP between phases through "Three Generations' Light"
          var party = window.SL.State.get().party;
          for (var i = 0; i < party.length; i++) {
            if (party[i].hp <= 0) party[i].hp = Math.floor(party[i].maxHp * 0.5);
            else party[i].hp = Math.min(party[i].maxHp, party[i].hp + Math.floor(party[i].maxHp * 0.6));
            party[i].mp = Math.min(party[i].maxMp, party[i].mp + Math.floor(party[i].maxMp * 0.45));
          }
          window.SL.UI.say("真・最終形態覚醒！！", [
            "ゼノ・ブンダン「ぐおおおっ……！ まさかここまでとは……だが、まだ終わらん！」",
            "「見よ！ すべての知識を虚無へと還す真の姿――『真・完全分断体 ゼノ・オメガ』を！！」",
            "祖父エルドと伴侶の祈りが星光となって降り注いだ！\n（パーティのHP・MPが大きく回復した！ いよいよ最後の戦いだ！）"
          ], function() {
            var form2 = window.SL.Monsters.get("boss_xeno_2");
            window.SL.Battle.start(form2, "demon_throne", function(res2) {
              if (res2 !== "victory") return;
              st.gameCleared = true;
              window.SL.State.recordClearDifficulty();
              st.chapter = "★クリア済み：星渡りの伝説（裏ダンジョン開放）";
              if (window.SL.Ach) window.SL.Ach.checkAll();
              window.SL.State.healAll();
              window.SL.State.markDirty();
              window.SL.UI.updateHUD();

              window.SL.UI.say("分断の終焉と希望の夜明け", [
                "ゼノ・オメガ「馬鹿な……バラバラだったはずの11の知恵が、世代を超えて一つに結ばれ……光を放つだと……！」",
                "「見事だ、星渡りの系譜よ……。お前たちの『統合と発揮』の力、しかと見届けたぞ……！」",
                "眩い星光が魔城の闇を払い、世界『マナビア』に澄みわたる朝日が昇った――。"
              ], function() {
                showEnding();
              });
            });
          });
        });
      });
    });
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showEnding() {
    var st = window.SL.State.get();
    var ov = document.getElementById("ending-overlay");
    if (!ov) return;

    window.SL.Audio.playBGM("ending");
    window.SL.Audio.playSE("fanfare");

    var epilogues = {
      lina:
        "平和を取り戻したマナビアで、" + window.SL.State.getHeroName() + "とリナは言葉・音楽・彩りあふれる新しい学舎を開いた。\n" +
        "ソラとミライは世界中を旅しながら、人々の思いをつなぐ物語と表現の輪を広げ続けている。",
      clara:
        "平和を取り戻したマナビアで、" + window.SL.State.getHeroName() + "とクララは全12教科領域の知恵を未来へつなぐ総合研究所を築いた。\n" +
        "ソラとミライは科学と論理の探究心を胸に、未知の課題を次々と解き明かしている。",
      hinata:
        "平和を取り戻したマナビアで、" + window.SL.State.getHeroName() + "とヒナタは暮らしとものづくりの知恵を分かち合う広場を創った。\n" +
        "ソラとミライは仲間モンスターと共に汗を流し、笑顔あふれる持続可能な未来を形にしている。"
    };
    var epiText = epilogues[st.partnerId] || epilogues.lina;

    var pNames = { lina: "リナ（並行パターン）", clara: "クララ（並列パターン）", hinata: "ヒナタ（独自パターン）" };
    var allMembers = st.party.concat(st.wagon);
    var mList = [];
    for (var i = 0; i < allMembers.length; i++) {
      mList.push(allMembers[i].name + "(Lv." + allMembers[i].lv + ")");
    }

    ov.innerHTML =
      '<div>' +
        '<div class="end-badge">★ CONGRATULATIONS! MAIN STORY CLEAR ★</div>' +
        '<h1 class="end-title">星渡りの系譜</h1>' +
        '<p class="end-sub">～知恵を継ぐ三代の旅路～　FIN</p>' +
      '</div>' +
      '<div class="rpg-win end-story">' +
        '【三代継承エピローグ】\n' +
        '第1世代・エルドが灯した学びの種は、第2世代・' + esc(window.SL.State.getHeroName()) + 'と ' + esc(pNames[st.partnerId] || "伴侶") + ' の手で統合され、\n' +
        '第3世代・双子ソラ＆ミライによって、未知の未来を切り拓く力として鮮やかに発揮された。\n\n' +
        esc(epiText) +
      '</div>' +
      '<div class="rpg-win end-stats">' +
        '<div style="color:#fde68a;font-weight:700;margin-bottom:4px;">■ 冒険の記録（終了時またはMENU『きろく』で保存できます）</div>' +
        '・クリア難易度：<strong style="color:#fde047;">' + esc(window.SL.State.getDifficulty(st.clearedDifficulty || st.difficulty).name) + '</strong>（現在：' + esc(window.SL.State.getDifficulty().name) + '）<br>' +
        '・主人公レベル：Lv.' + st.party[0].lv + '（戦闘勝利 ' + (st.battlesWon || 0) + ' 回 ／ 歩数 ' + st.steps + ' 歩）<br>' +
        '・知恵の図鑑：★習得 ' + window.SL.State.countMastered() + ' / ' + window.SL.DB.total() + ' 単元（発見 ' + window.SL.State.countDiscovered() + ' 件）<br>' +
        '・仲間モンスター種：' + window.SL.State.countRecruited() + ' 種<br>' +
        '・最終パーティ＆馬車（' + allMembers.length + '名）：<span style="color:#93c5fd;">' + esc(mList.join("、")) + '</span>' +
      '</div>' +
      '<div class="end-credits">' +
        '収録データ：次期学習指導要領『審議まとめ』完全対応（中『情報・技術科／技術の統合』・小『情報の領域』・内容精選反映）全' + window.SL.DB.total() + '単元<br>' +
        '並行パターン（' + window.SL.DB.filter({ pattern: '並行パターン' }).length + '件）／ 並列パターン（' + window.SL.DB.filter({ pattern: '並列パターン' }).length + '件）／ 独自パターン（' + window.SL.DB.filter({ pattern: '独自パターン' }).length + '件）<br>' +
        '★クリア特典開放！『星の祭壇』の【次元の番人】から『隠しダンジョン3種＆真・裏ボス』に挑めます！' +
      '</div>' +
      '<button type="button" class="action-btn gold" id="btn-end-continue" style="width:100%;padding:10px;font-size:13px;">★ クリア後の世界（星の祭壇）へ戻る</button>';

    ov.classList.add("open");

    document.getElementById("btn-end-continue").addEventListener("click", function() {
      ov.classList.remove("open");
      window.SL.Audio.playSE("confirm");
      window.SL.Engine.warpTo("star_altar", 7, 10, "up");
      window.SL.UI.showToast("★クリアデータで冒険を続行できます！");
    });
  }

  window.SL.Part3 = {
    triggerGenerationCeremony: triggerGenerationCeremony,
    openLegendShop: openLegendShop,
    challengeSeal: challengeSeal,
    enterThronePortal: enterThronePortal,
    startFinalBoss: startFinalBoss,
    showEnding: showEnding,
    isEndingOpen: function() {
      var ov = document.getElementById("ending-overlay");
      return !!(ov && ov.classList.contains("open"));
    }
  };
})();
