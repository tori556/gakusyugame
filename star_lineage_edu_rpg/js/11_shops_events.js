(function() {
  window.SL = window.SL || {};

  var WEAPON_SHOP_LIST = [
    "青銅の剣",
    "旅人の服",
    "知恵のタクト",
    "学者のローブ",
    "鋼の剣",
    "鉄の胸当て",
    "統合の杖",
    "光のマント",
    "星渡りの剣"
  ];

  var ITEM_SHOP_LIST = [
    "かいふく草",
    "特上かいふく草",
    "ちえのしずく",
    "めぶきの葉"
  ];

  var PARTNERS = {
    lina: {
      id: "partner_lina",
      isHero: false,
      isPartner: true,
      partnerKey: "lina",
      name: "リナ",
      title: "伴侶・表現の紡ぎ手（並行）",
      subject: "国語",
      pattern: "並行パターン",
      lv: 6,
      exp: 0,
      nextExp: 110,
      hp: 74,
      maxHp: 74,
      mp: 44,
      maxMp: 44,
      atk: 19,
      def: 15,
      wis: 26,
      spd: 17,
      weapon: "知恵のタクト",
      armor: "学者のローブ",
      skills: ["大いやし", "めざめの光", "ことだま", "いろどり閃光"]
    },
    clara: {
      id: "partner_clara",
      isHero: false,
      isPartner: true,
      partnerKey: "clara",
      name: "クララ",
      title: "伴侶・探究の賢者（並列）",
      subject: "理科",
      pattern: "並列パターン",
      lv: 6,
      exp: 0,
      nextExp: 110,
      hp: 68,
      maxHp: 68,
      mp: 52,
      maxMp: 52,
      atk: 17,
      def: 14,
      wis: 32,
      spd: 16,
      weapon: "統合の杖",
      armor: "学者のローブ",
      skills: ["ほしづち", "でんりゅう", "統合の光", "大いやし"]
    },
    hinata: {
      id: "partner_hinata",
      isHero: false,
      isPartner: true,
      partnerKey: "hinata",
      name: "ヒナタ",
      title: "伴侶・実践の匠（独自）",
      subject: "情報・技術",
      pattern: "独自パターン",
      lv: 6,
      exp: 0,
      nextExp: 110,
      hp: 94,
      maxHp: 94,
      mp: 32,
      maxMp: 32,
      atk: 28,
      def: 21,
      wis: 18,
      spd: 18,
      weapon: "鋼の剣",
      armor: "鉄の胸当て",
      skills: ["アルゴリズム斬り", "ちからアップ", "えいよう満点", "まもりアップ"]
    }
  };

  function stayInn() {
    var st = window.SL.State.get();
    var fee = 30;
    window.SL.UI.say("宿屋の女将", ["いらっしゃいませ！ 統合の都トーゴの宿屋へようこそ。\n一晩 " + fee + "G で 全員のHP・MPを全回復しますよ。"], function() {
      window.SL.UI.showChoices("宿屋（所持金 " + st.gold + "G）", "お泊まりになりますか？（" + fee + "G）", [
        { label: "はい、泊まる（" + fee + "G）", yes: true },
        { label: "いいえ、やめておく", yes: false }
      ], function(pick) {
        if (!pick.yes) {
          window.SL.UI.say("宿屋の女将", ["またいつでも 疲れを癒やしに来てくださいね！"]);
          return;
        }
        if (st.gold < fee) {
          window.SL.Audio.playSE("wrong");
          window.SL.UI.say("宿屋の女将", ["あら、お金が足りないようですわ。草原や大陸で少し稼いできてくださいね。"]);
          return;
        }
        window.SL.State.addGold(-fee);
        window.SL.State.healAll();
        window.SL.State.markDirty();
        window.SL.Audio.playSE("heal");
        window.SL.UI.updateHUD();
        window.SL.UI.say("宿屋の女将", [
          "ぐっすり休んで、パーティも馬車のみんなも HP・MPが全回復した！"
        ], function() {
          window.SL.UI.showChoices("まなびの記録", "今の冒険を まなびの記録に 記録しますか？", [
            { label: "💾 はい、スロットを選んで記録する", save: true },
            { label: "いいえ、そのまま出発する", save: false }
          ], function(sp) {
            if (sp.save) window.SL.UI.openSlotModal("save");
          });
        });
      });
    });
  }

  function openShop(mode) {
    var list = mode === "weapon" ? WEAPON_SHOP_LIST : ITEM_SHOP_LIST;
    var title = mode === "weapon" ? "トーゴ 武器・防具屋" : "トーゴ 道具屋";
    window.SL.UI.openShopPanel(title, list);
  }

  function startPartnerCeremony() {
    var st = window.SL.State.get();
    if (st.partnerId) {
      var pName = PARTNERS[st.partnerId] ? PARTNERS[st.partnerId].name : "パートナー";
      window.SL.UI.say("誓いの神官", [
        "おお、星渡りの継承者と " + pName + " よ！",
        "二人が結んだ『誓いのリング』の絆は永遠なり。3つの塔のオーブを集め、次世代へ知恵をつなぐのだ！"
      ]);
      return;
    }

    window.SL.UI.say("誓いの神官", [
      "ここは『誓いの神殿』。星渡りの系譜を次の世代へ継ぐための、生涯の伴侶（パートナー）を選ぶ聖地なり。",
      "3つの類型を象徴する3人――リナ（並行）・クララ（並列）・ヒナタ（独自）が そなたの決断を待っている。",
      "（※一度結ばれると、第2部・第3部の物語を共に歩む一生のパートナーとなります！）"
    ], function() {
      window.SL.UI.showChoices("誓いの神官", "誰と 生涯の誓い（結婚）を 結びますか？", [
        { label: "❤ リナ（並行：国英美音／大いやし・めざめの光万能型）", key: "lina" },
        { label: "💙 クララ（並列：算社理／ほしづち・統合の光 魔法特化型）", key: "clara" },
        { label: "💛 ヒナタ（独自：体生情技家／高HP・ちからアップ・全体回復型）", key: "hinata" },
        { label: "もう少し 3人と話してから決める", key: null }
      ], function(pick) {
        if (!pick.key) {
          window.SL.UI.say("誓いの神官", ["うむ、一生に一度の大切な選択じゃ。ゆっくり3人の話を聞いてみるがよい。"]);
          return;
        }
        var tmpl = PARTNERS[pick.key];
        var partnerUnit = JSON.parse(JSON.stringify(tmpl));
        st.partnerId = pick.key;
        st.chapter = "第2部：統合の章（伴侶 " + partnerUnit.name + " との旅）";
        window.SL.State.addItem("誓いのリング", 1);
        var res = window.SL.State.addCustomAlly(partnerUnit, true);
        window.SL.State.healAll();
        window.SL.State.markDirty();

        window.SL.Audio.playBGM("wedding");
        window.SL.Audio.playSE("wedding");
        window.SL.UI.updateHUD();

        var speech = pick.key === "lina"
          ? "リナ「ありがとう、" + window.SL.State.getHeroName() + "！ 幼いころからの夢がかなったよ。言葉と音楽と彩りの力で、ずっと一緒に歩こうね！」"
          : (pick.key === "clara"
            ? "クララ「私を選んでくれたのですね…！ 私の探究心とあなたの統合の力があれば、どんな未来も切り拓けますわ！」"
            : "ヒナタ「へへっ、俺（私）でいいのか！ よし、一生をかけてあんたの背中と暮らしを守り抜くぜ！」");

        window.SL.UI.say("誓いの儀式", [
          "神殿に祝福の鐘が鳴り響き、二人は『誓いのリング』を交わした！",
          speech,
          partnerUnit.name + " が " + (res.where === "party" ? "戦闘パーティ" : "馬車") + " に正式加入した！",
          "さあ、パートナーと共に 3つの塔（青：並行／緑：並列／黄：独自）のオーブを集めよう！"
        ], function() {
          window.SL.Audio.playBGM("town");
        });
      });
    });
  }

  var TOWER_BOSS_INFO = {
    parallel: {
      bossId: "boss_hakushi",
      orbKey: "parallel",
      orbName: "並行のオーブ",
      towerName: "青の塔『表現の塔』",
      intro: [
        "我は『ハクシの幻影』――言葉・音・形をただの暗記に閉じ込める者。",
        "並行パターン（国語・英語・図工美術・音楽）の真の表現力で、我が幻影を打ち破ってみせよ！"
      ]
    },
    serial: {
      bossId: "boss_mujun",
      orbKey: "serial",
      orbName: "並列のオーブ",
      towerName: "緑の塔『探究の塔』",
      intro: [
        "我は『ムジュン機神』――公式や年号を丸暗記させ、思考を止める番人なり。",
        "並列パターン（算数数学・社会・理科）の論理と科学的根拠で、我が装甲を貫いてみせよ！"
      ]
    },
    unique: {
      bossId: "boss_taida",
      orbKey: "unique",
      orbName: "独自のオーブ",
      towerName: "黄の塔『実践の塔』",
      intro: [
        "我は『タイダ巨人』――体験と工夫を忘れさせ、生活を停滞させる巨像なり。",
        "独自パターン（体育・生活・情報・技術・家庭・小『情報の領域』）の実践知と創造力で、我を乗り越えてみせよ！"
      ]
    }
  };

  function startTowerBoss(type) {
    var info = TOWER_BOSS_INFO[type];
    if (!info) return;
    var st = window.SL.State.get();
    var already = !!(st.orbs && st.orbs[info.orbKey]);

    var lines = already
      ? [info.towerName + " の守護者はすでに認めている。さらなる修行として再戦を挑むか？"]
      : info.intro;

    window.SL.UI.say(info.towerName + "・最奥", lines, function() {
      window.SL.UI.showChoices("ボス戦", info.towerName + " のボスに 挑みますか？", [
        { label: "⚔ はい、挑む！", yes: true },
        { label: "まだ準備する", yes: false }
      ], function(pick) {
        if (!pick.yes) return;
        var sp = window.SL.Monsters.get(info.bossId);
        window.SL.Battle.start(sp, "tower_" + type, function(res) {
          if (res === "victory") {
            var first = !st.orbs[info.orbKey];
            st.orbs[info.orbKey] = true;
            if (first) {
              window.SL.State.addItem(info.orbName, 1);
            }
            window.SL.State.markDirty();
            window.SL.UI.updateHUD();

            var orbCnt = window.SL.State.countOrbs();
            var msg = [
              "見事だ！ " + sp.name + " を打ち破った！",
              first ? "『" + info.orbName + "』を手に入れた！（オーブ " + orbCnt + "/3）" : "さらなる強さを証明した！"
            ];
            if (orbCnt >= 3) {
              msg.push("ついに3つの統合オーブがすべて揃った！！\n大陸最北の『星の頂への門』または都トーゴの学長のもとへ向かおう！");
            }
            window.SL.UI.say(info.towerName, msg);
          }
        });
      });
    });
  }

  function inspectSubjectMonument(subjectName, ctx) {
    var it = window.SL.DB.random({ subject: subjectName });
    window.SL.State.discover(it.id);
    window.SL.UI.updateHUD();
    ctx.say(subjectName + " の石碑", [
      "【" + it.subject + "／" + it.grade + "】" + it.item,
      "②統合的な理解：" + it.k2,
      "④総合的な発揮：" + it.t2
    ]);
  }

  window.SL.Events = {
    PARTNERS: PARTNERS,
    stayInn: stayInn,
    openShop: openShop,
    startPartnerCeremony: startPartnerCeremony,
    startTowerBoss: startTowerBoss,
    inspectSubjectMonument: inspectSubjectMonument
  };
})();
