(function() {
  window.SL = window.SL || {};

  var P2_MAPS = {
    continent_main: {
      id: "continent_main",
      name: "統合の大陸（第2部ワールドマップ）",
      bgm: "continent",
      encounterZone: "continent_main",
      encounterRate: 0.12,
      grid: [
        "MMMMMMMMMMMMMMXMMMMMMMMMMMMM",
        "MMTTT..4.....MrM.....5..TTMM",
        "MT.....r.....MrM.....r....TM",
        "M..T...r.....MrM.....r..T..M",
        "M......rrrrrrrBrrrrrrr.....M",
        "M..,.......ww.r.ww.........M",
        "M.....T....ww.r.ww....TT...M",
        "M..........ww.r.ww.........M",
        "M..TT...Prrrrrr.......,,...M",
        "M.......r..ww.r..T.........M",
        "M.......r..ww.r............M",
        "M..,,,..r..ww.rrrrrrrrr....M",
        "M.......r..ww.........r..T.M",
        "M..T....r..ww...TT....r....M",
        "M......rS..ww.........r....M",
        "M......r...www........6....M",
        "M......r...wwww...TT.......M",
        "MT....rr...wwwww..........TM",
        "MMTTTTGTTTTwwwwwwTTTTTTTTTMM",
        "MMMMMMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      warps: [
        { x: 8,  y: 8,  to: "togo_city",      tx: 8,  ty: 13, dir: "up" },
        { x: 7,  y: 1,  to: "tower_parallel", tx: 7,  ty: 11, dir: "up" },
        { x: 21, y: 1,  to: "tower_serial",   tx: 7,  ty: 11, dir: "up" },
        { x: 22, y: 15, to: "tower_unique",   tx: 7,  ty: 11, dir: "up" }
      ],
      chests: [
        { id: "cont_chest_sw", x: 2, y: 15, item: "特上かいふく草", gold: 180, text: "大陸南西の宝箱から「特上かいふく草」と 180G をみつけた！" },
        { id: "cont_chest_ne", x: 25, y: 6, item: "めぶきの葉", gold: 220, text: "大陸北東の宝箱から「めぶきの葉」と 220G をみつけた！" }
      ],
      npcs: [
        {
          id: "cont_guide", name: "大陸の案内人", role: "villager", x: 10, y: 9, dir: "left",
          talk: function() {
            return [
              "ようこそ『統合の大陸』へ！ 西の『統合の都 トーゴ』には 宿屋・武器屋・道具屋・誓いの神殿があるぞ。",
              "北西が青の塔（並行）、北東が緑の塔（並列）、南東が黄の塔（独自）だ。",
              "一度訪れた町や塔には、MENUの『そらとび』で いつでも一瞬で飛べるようになるぞ！"
            ];
          }
        }
      ],
      triggers: [
        {
          x: 6, y: 18,
          onInspect: function(ctx) {
            ctx.say("南の関所", ["第1部『はじまりの草原』へ 戻りますか？"], function() {
              window.SL.UI.showChoices("南の関所", "はじまりの草原へ もどる？", [
                { label: "はい、もどる", yes: true },
                { label: "まだここにいる", yes: false }
              ], function(p) {
                if (p.yes) window.SL.Engine.warpTo("field_start", 7, 2, "down");
              });
            });
          }
        },
        {
          x: 8, y: 14,
          onInspect: function(ctx) {
            ctx.say("大陸の道標", ["↑ 北：統合の都 トーゴ ／ 北西：青の塔（並行）\n↗ 北東：緑の塔（並列） ／ ↘ 南東：黄の塔（独自）\n↑ 最北：星の頂（3つのオーブで開く第3部の門）"]);
          }
        },
        {
          x: 14, y: 0,
          onInspect: function(ctx) {
            var cnt = window.SL.State.countOrbs();
            var hasP = !!window.SL.State.get().partnerId;
            if (cnt >= 3 && hasP) {
              window.SL.Audio.playSE("zoom");
              ctx.say("星の頂への門", [
                "3つの統合オーブと 誓いのリングが 共鳴して まばゆく光り輝いた！",
                "星の扉が大きく開き、光り輝く聖地『星の祭壇』への道が現れた！"
              ], function() {
                window.SL.Engine.warpTo("star_altar", 7, 11, "up");
                if (!window.SL.State.get().twinsJoined) {
                  setTimeout(function() { window.SL.Part3.triggerGenerationCeremony(); }, 350);
                }
              });
            } else {
              ctx.say("星の頂への門", [
                "荘厳な星の門が 行く手を阻んでいる。",
                "「3つの塔のオーブ（現在 " + cnt + "/3）を集め、都トーゴで生涯のパートナー（" + (hasP ? "誓い済み" : "未選択") + "）と結ばれし者のみ、第3部への扉を開ける！」"
              ]);
            }
          }
        }
      ]
    },

    togo_city: {
      id: "togo_city",
      name: "統合の都 トーゴ",
      bgm: "town",
      encounterZone: null,
      grid: [
        "####################",
        "#KKfffOOOOOOfffOOOK#",
        "#fffffOAAAAOfffffff#",
        "#fffffCCCCCCfffffff#",
        "#fffffffrrfffffffff#",
        "#fRRRRffrrffUUUUfff#",
        "#fWccWffrrffWccWfff#",
        "#frffrffrrffrffrfff#",
        "#frrrrrrSrrrrrrrrff#",
        "#frffrffrrffrffrfff#",
        "#fWccWffrrffWccWfff#",
        "#fUUUUffrrffRRRRfff#",
        "#fffffffrrfffffffff#",
        "#f,,ffffrrffff,,fff#",
        "########rr##########",
        "####################"
      ],
      warps: [
        { x: 8, y: 14, to: "continent_main", tx: 9, ty: 8, dir: "right" },
        { x: 9, y: 14, to: "continent_main", tx: 9, ty: 8, dir: "right" }
      ],
      chests: [
        { id: "togo_chest_nw", x: 1, y: 2, item: "ひらめきの種", gold: 120, text: "都の書庫から「ひらめきの種」と 120G をみつけた！" }
      ],
      npcs: [
        {
          id: "togo_king", name: "トーゴ学長 アルカ", role: "king", x: 10, y: 12, dir: "down",
          talk: function() {
            var cnt = window.SL.State.countOrbs();
            var pid = window.SL.State.get().partnerId;
            if (cnt >= 3 && pid) {
              return [
                "おおっ！ 生涯の伴侶と結ばれ、3つの塔のオーブをすべて集めきったか！",
                "これで第2部『統合の章』は見事達成だ！ さあ大陸最北の『星の頂への門』をくぐり、第3部『発揮の章（三代継承・最終決戦）』へ旅立つのじゃ！"
              ];
            }
            return [
              "よくぞ『統合の都 トーゴ』へ参った！ ここは11教科＋小『情報の領域』の知恵が集う中心地じゃ。",
              "北の『誓いの祭壇』では、並行・並列・独自の3人の優れた仲間から『生涯のパートナー（結婚3択）』を選べる。",
              "そして装備を整え、大陸の3つの塔（青：並行／緑：並列／黄：独自）から 3つのオーブを集めてくるのじゃ！（現在 " + cnt + "/3）"
            ];
          }
        },
        {
          id: "togo_inn", name: "宿屋の女将", role: "innkeeper", x: 3, y: 7, dir: "down",
          onInteract: function() { window.SL.Events.stayInn(); }
        },
        {
          id: "togo_weapon", name: "武器・防具屋", role: "merchant", x: 13, y: 7, dir: "down",
          onInteract: function() { window.SL.Events.openShop("weapon"); }
        },
        {
          id: "togo_item", name: "道具屋", role: "merchant", x: 3, y: 9, dir: "up",
          onInteract: function() { window.SL.Events.openShop("item"); }
        },
        {
          id: "togo_priest", name: "誓いの神官", role: "priest", x: 8, y: 3, dir: "down",
          onInteract: function() { window.SL.Events.startPartnerCeremony(); }
        },
        {
          id: "cand_lina", name: "リナ（並行パターン）", role: "girl", x: 6, y: 3, dir: "down",
          talk: function() {
            if (window.SL.State.get().partnerId === "lina") {
              return [window.SL.State.getHeroName() + "と一緒に旅ができて幸せ！ 言葉と芸術の力で どこまでも支えるからね！"];
            }
            return [
              window.SL.State.getHeroName() + "！ マナビアからここまで追いかけてきたよ！",
              "私は【並行パターン（国語・英語・図工美術・音楽）】の表現と感性が得意なの。",
              "回復の『大いやし・めざめの光』と『ことだま・いろどり閃光』で みんなを守るよ！"
            ];
          }
        },
        {
          id: "cand_clara", name: "クララ（並列パターン）", role: "clara", x: 10, y: 3, dir: "down",
          talk: function() {
            if (window.SL.State.get().partnerId === "clara") {
              return ["論理と探究の力があれば、どんな難問も解き明かせます。共に未来を拓きましょう！"];
            }
            return [
              "はじめまして、統合研究所の学者クララです。",
              "私は【並列パターン（算数数学・社会・理科）】の論理と科学的探究が専門よ。",
              "圧倒的な『ちえ』と『ほしづち・でんりゅう・統合の光』で 敵の弱点を撃ち抜いてみせるわ！"
            ];
          }
        },
        {
          id: "cand_hinata", name: "ヒナタ（独自パターン）", role: "hinata", x: 12, y: 3, dir: "down",
          talk: function() {
            if (window.SL.State.get().partnerId === "hinata") {
              return ["よしっ！ 気合と工夫で どんな壁もぶち破ってやろうぜ、相棒！"];
            }
            return [
              "よっ、あんたが星渡りの継承者か！ 俺（私）はものづくりと実践の匠、ヒナタだ！",
              "得意分野は【独自パターン（体育・生活・情報・技術・家庭・小『情報の領域』）】！",
              "高いHP・こうげき力と『アルゴリズム斬り・ちからアップ・えいよう満点』で 前線を支えるぜ！"
            ];
          }
        }
      ],
      triggers: [
        {
          x: 8, y: 8,
          onInspect: function(ctx) {
            ctx.say("都の案内板", ["【統合の都 トーゴ】\n北：誓いの神殿（パートナー選択）\n北西：宿屋（30G） ／ 北東：武器・防具屋\n南西：道具屋 ／ 南：統合の大陸へ"]);
          }
        },
        {
          x: 13, y: 9,
          onInspect: function(ctx) {
            ctx.say("都の掲示板", ["【そらとびのご案内】\nMENU →『そらとび』タブから、一度訪れた村・都・3つの塔へ いつでもワープできます！"]);
          }
        }
      ]
    },

    tower_parallel: {
      id: "tower_parallel",
      name: "青の塔『表現の塔』（並行パターン）",
      bgm: "tower",
      encounterZone: "tower_parallel",
      encounterRate: 0.14,
      grid: [
        "###############",
        "#aaaaaaCaaaaaa#",
        "#a#aaaCCCaaa#a#",
        "#aaaaaCCCaaaaa#",
        "#aa1aaaCaaa1aa#",
        "#aaaaaaCaaaaaa#",
        "#a##aaaCaaa##a#",
        "#aaaaaaCaaaaaa#",
        "#aa1aaa3aaa1aa#",
        "#aaaaaaCaaaaaa#",
        "#a#aaaaCaaaa#a#",
        "#aaaaaaCaaaaaa#",
        "#aaaaaa^aaaaaa#",
        "###############"
      ],
      warps: [
        { x: 7, y: 12, to: "continent_main", tx: 7, ty: 2, dir: "down" }
      ],
      chests: [
        { id: "tp_chest", x: 2, y: 2, item: "知恵のタクト", gold: 180, text: "青の塔の宝箱から『知恵のタクト』と 180G を手に入れた！" }
      ],
      npcs: [
        {
          id: "boss_p_npc", name: "ハクシの幻影", role: "guardian", x: 7, y: 2, dir: "down",
          onInteract: function() { window.SL.Events.startTowerBoss("parallel"); }
        }
      ],
      triggers: [
        { x: 3, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("国語", ctx); } },
        { x: 11, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("外国語・英語", ctx); } },
        { x: 3, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("図画工作・美術", ctx); } },
        { x: 11, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("音楽", ctx); } },
        {
          x: 7, y: 8,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("表現の泉", ["澄んだ音色が響きわたり、全員のHP・MPが全回復した！"]);
          }
        }
      ]
    },

    tower_serial: {
      id: "tower_serial",
      name: "緑の塔『探究の塔』（並列パターン）",
      bgm: "tower",
      encounterZone: "tower_serial",
      encounterRate: 0.14,
      grid: [
        "###############",
        "#eeeeeeCeeeeee#",
        "#e#eeeCCCeee#e#",
        "#eeeeeCCCeeeee#",
        "#ee2eeeCeee2ee#",
        "#eeeeeeCeeeeee#",
        "#e##eeeCeee##e#",
        "#eeeeeeCeeeeee#",
        "#ee2eee3eeeeee#",
        "#eeeeeeCeeeeee#",
        "#e#eeeeCeeee#e#",
        "#eeeeeeCeeeeee#",
        "#eeeeee^eeeeee#",
        "###############"
      ],
      warps: [
        { x: 7, y: 12, to: "continent_main", tx: 21, ty: 2, dir: "down" }
      ],
      chests: [
        { id: "ts_chest", x: 12, y: 2, item: "学者のローブ", gold: 200, text: "緑の塔の宝箱から『学者のローブ』と 200G を手に入れた！" }
      ],
      npcs: [
        {
          id: "boss_s_npc", name: "ムジュン機神", role: "guardian", x: 7, y: 2, dir: "down",
          onInteract: function() { window.SL.Events.startTowerBoss("serial"); }
        }
      ],
      triggers: [
        { x: 3, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("算数・数学", ctx); } },
        { x: 11, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("理科", ctx); } },
        { x: 3, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("社会", ctx); } },
        {
          x: 7, y: 8,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("探究の泉", ["透き通る理（ことわり）の光で、全員のHP・MPが全回復した！"]);
          }
        }
      ]
    },

    tower_unique: {
      id: "tower_unique",
      name: "黄の塔『実践の塔』（独自パターン）",
      bgm: "tower",
      encounterZone: "tower_unique",
      encounterRate: 0.14,
      grid: [
        "###############",
        "#yyyyyyCyyyyyy#",
        "#y#yyyCCCyyy#y#",
        "#yyyyyCCCyyyyy#",
        "#yy3yyyCyyy3yy#",
        "#yyyyyyCyyyyyy#",
        "#y##yyyCyyy##y#",
        "#yyyyyyCyyyyyy#",
        "#yy3yyy1yyy3yy#",
        "#yyyyyyCyyyyyy#",
        "#y#yyyyCyyyy#y#",
        "#yyyyyyCyyyyyy#",
        "#yyyyyy^yyyyyy#",
        "###############"
      ],
      warps: [
        { x: 7, y: 12, to: "continent_main", tx: 22, ty: 14, dir: "up" }
      ],
      chests: [
        { id: "tu_chest", x: 2, y: 2, item: "鋼の剣", gold: 220, text: "黄の塔の宝箱から『鋼の剣』と 220G を手に入れた！" }
      ],
      npcs: [
        {
          id: "boss_u_npc", name: "タイダ巨人", role: "guardian", x: 7, y: 2, dir: "down",
          onInteract: function() { window.SL.Events.startTowerBoss("unique"); }
        }
      ],
      triggers: [
        { x: 3, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("体育・保健体育", ctx); } },
        { x: 11, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("情報・技術", ctx); } },
        { x: 3, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("家庭", ctx); } },
        { x: 11, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument(Math.random() < 0.5 ? "生活" : "情報（小・探究）", ctx); } },
        {
          x: 7, y: 8,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("実践の泉", ["活気あふれる光がみなぎり、全員のHP・MPが全回復した！"]);
          }
        }
      ]
    }
  };

  window.SL.Maps.register(P2_MAPS);
})();
