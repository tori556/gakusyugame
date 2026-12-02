(function() {
  window.SL = window.SL || {};

  var TILE_LEGEND = {
    ".": { name: "grass", solid: false },
    ",": { name: "flower", solid: false },
    "r": { name: "road", solid: false },
    "w": { name: "water", solid: true },
    "B": { name: "bridge", solid: false },
    "T": { name: "tree", solid: true },
    "M": { name: "mountain", solid: true },
    "R": { name: "roof_red", solid: true },
    "U": { name: "roof_blue", solid: true },
    "W": { name: "wall_wood", solid: true },
    "D": { name: "door", solid: false },
    "f": { name: "floor_wood", solid: false },
    "s": { name: "floor_stone", solid: false },
    "#": { name: "wall_stone", solid: true },
    "C": { name: "carpet", solid: false },
    "v": { name: "stairs_down", solid: false },
    "^": { name: "stairs_up", solid: false },
    "S": { name: "sign", solid: true },
    "G": { name: "gate", solid: true },
    "E": { name: "town_ent", solid: false },
    "H": { name: "shrine_ent", solid: false },
    "b": { name: "bed", solid: true },
    "K": { name: "bookshelf", solid: true },
    "d": { name: "desk", solid: true },
    "1": { name: "monument_p", solid: true },
    "2": { name: "monument_l", solid: true },
    "3": { name: "monument_u", solid: true },
    "O": { name: "roof_gold", solid: true },
    "P": { name: "castle_ent", solid: false },
    "4": { name: "tower_b", solid: false },
    "5": { name: "tower_g", solid: false },
    "6": { name: "tower_y", solid: false },
    "X": { name: "portal", solid: false },
    "a": { name: "floor_blue", solid: false },
    "e": { name: "floor_green", solid: false },
    "y": { name: "floor_yellow", solid: false },
    "c": { name: "counter", solid: true },
    "A": { name: "altar", solid: true },
    "z": { name: "floor_dark", solid: false },
    "Z": { name: "wall_dark", solid: true },
    "L": { name: "lava", solid: true },
    "Q": { name: "throne", solid: true },
    "F": { name: "star_floor", solid: false },
    "q": { name: "floor_crystal", solid: false },
    "V": { name: "wall_crystal", solid: true },
    "n": { name: "floor_abyss", solid: false },
    "N": { name: "wall_abyss", solid: true },
    "g": { name: "floor_gold", solid: false },
    "Y": { name: "wall_gold", solid: true },
    "J": { name: "portal_gold", solid: false }
  };

  var MAPS = {
    manabia_home: {
      id: "manabia_home",
      name: "主人公の家（マナビア）",
      bgm: "town",
      encounterZone: null,
      grid: [
        "############",
        "#KKffddffbb#",
        "#ffffffffff#",
        "#ffffffffff#",
        "#ffffCCffff#",
        "#ffffCCffff#",
        "#ffffffffff#",
        "#####CC#####",
        "############"
      ],
      warps: [
        { x: 5, y: 7, to: "manabia_town", tx: 5, ty: 4, dir: "down" },
        { x: 6, y: 7, to: "manabia_town", tx: 5, ty: 4, dir: "down" }
      ],
      chests: [
        { id: "home_herb", x: 1, y: 6, item: "かいふく草", gold: 30, text: "宝箱から「かいふく草」と 30G をみつけた！" }
      ],
      npcs: [
        {
          id: "mother", name: "母 セラ", role: "mother", x: 6, y: 3, dir: "down",
          onInteract: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("母 セラ", [
              "おかえりなさい！ 少し休んでいきなさいね。\n（パーティと馬車の全員のHP・MPが全回復した！）",
              "草原や祠では 11教科＋小『情報の領域』の魔物たちが現れるから、『ひらめき』で弱点を突いて 仲間にしていくといいわよ。"
            ]);
          }
        }
      ],
      triggers: [
        {
          x: 5, y: 1,
          onInspect: function(ctx) {
            var item = window.SL.DB.random({ school: "小学校" });
            window.SL.State.discover(item.id);
            ctx.say("学習机のノート", [
              "机の上に『学びの系統ノート』が ひらいてある！",
              "【" + item.subject + "・" + item.grade + "】" + item.item,
              "『統合的な理解』：" + item.k2,
              "（知恵の図鑑に 記録された！）"
            ]);
          }
        },
        {
          x: 6, y: 1,
          onInspect: function(ctx) {
            ctx.say("学習机", ["メニューの『知恵の図鑑』では、全" + window.SL.DB.total() + "単元の「個別知技→統合的理解→個別思判表→総合的発揮」（審議まとめ再編・精選反映）を検索できるぞ！"]);
          }
        }
      ]
    },

    manabia_town: {
      id: "manabia_town",
      name: "学びの村 マナビア",
      bgm: "town",
      encounterZone: null,
      grid: [
        "TTTTTTTTTTTTTTTTTT",
        "T..RRRR....UUUU..T",
        "T..RRRR....UUUU..T",
        "T..WWDW....WWDW..T",
        "T..rrrr....rrrr..T",
        "T..rrrrrSrrrrrr..T",
        "T..rrrrrrrrrrrr..T",
        "T.,rrrr..,.rrrr..T",
        "T..rrrr..,.rrrr..T",
        "T..rr...ww...rr..T",
        "T..rr...ww...rr..T",
        "T..rrrrrrrrrrrr..T",
        "TTTTTTTTrrTTTTTTTT",
        "TTTTTTTTrrTTTTTTTT"
      ],
      warps: [
        { x: 5, y: 3, to: "manabia_home", tx: 5, ty: 6, dir: "up" },
        { x: 13, y: 3, to: "manabia_school", tx: 5, ty: 6, dir: "up" },
        { x: 8, y: 13, to: "field_start", tx: 7, ty: 10, dir: "right" },
        { x: 9, y: 13, to: "field_start", tx: 7, ty: 10, dir: "right" }
      ],
      chests: [
        { id: "town_seed", x: 16, y: 1, item: "ひらめきの種", gold: 50, text: "村のすみで「ひらめきの種」と 50G をみつけた！" }
      ],
      npcs: [
        {
          id: "father", name: "父 エルド", role: "father", x: 8, y: 6, dir: "down",
          talk: function() {
            if (window.SL.State.hasFlag("shrine_boss_clear")) {
              return [
                "おおっ！ 祠の守護者『ブンダンガーディアン』を打ち破り、『旅立ちの証』を手に入れたか！",
                "仲間モンスターも増え、馬車（控え8枠）の編成も様になってきたな。",
                "北西の関所が開かれたはずだ！ さあ『統合の大陸』へ渡り、都トーゴで生涯のパートナーと出会い、3つの塔のオーブを集めてこい！"
              ];
            }
            return [
              "よく来たな！ 草原や『知恵の祠』には 全12教科領域（11教科＋小『情報の領域』）の知恵を宿した魔物たちが現れるようになったぞ。",
              "バトルで『★ひらめき』を使って正解すれば、強力な一撃が出るうえに魔物が仲間になりやすくなる！",
              "まずは草原で仲間を増やして鍛え、北東の『知恵の祠』最奥にいる守護者に挑んでこい！"
            ];
          }
        },
        {
          id: "lina", name: "幼馴染 リナ", role: "girl", x: 5, y: 8, dir: "right",
          talk: function() {
            return [
              "草原にいろんな教科のモンスターが出てるんだって！ 私もバトルに参加してみたいな。",
              "疲れたらお家のセラおばさんに話しかけると、パーティも馬車も全員全回復してくれるよ！"
            ];
          }
        },
        {
          id: "villager1", name: "馬車屋の親方", role: "villager", x: 12, y: 8, dir: "left",
          talk: function() {
            var totalAllies = window.SL.State.get().party.length + window.SL.State.get().wagon.length;
            return [
              "おお、あんたの馬車は頑丈だぜ！ 戦闘4人＋馬車控え8人の合計12人まで一緒に行動できる。",
              "今は合計 " + totalAllies + "人（匹）だな。メニューの『なかま』タブで いつでも先発メンバーを入れ替えられるぞ！"
            ];
          }
        }
      ],
      triggers: [
        {
          x: 8, y: 5,
          onInspect: function(ctx) {
            ctx.say("立て札", ["【学びの村 マナビア】\n左：主人公の家（休むと全回復） ／ 右：マナビア学舎\n南へ出ると『はじまりの草原』（魔物出現！）"]);
          }
        }
      ]
    },

    manabia_school: {
      id: "manabia_school",
      name: "マナビア学舎（カリキュラム研究所）",
      bgm: "town",
      encounterZone: null,
      grid: [
        "############",
        "#KKKffffKKK#",
        "#f1ff2fff3f#",
        "#ffffffffff#",
        "#ffddffddff#",
        "#ffffCCffff#",
        "#ffffCCffff#",
        "#####CC#####",
        "############"
      ],
      warps: [
        { x: 5, y: 7, to: "manabia_town", tx: 13, ty: 4, dir: "down" },
        { x: 6, y: 7, to: "manabia_town", tx: 13, ty: 4, dir: "down" }
      ],
      chests: [],
      npcs: [
        {
          id: "sage_main", name: "大賢者ソフィア", role: "sage", x: 5, y: 3, dir: "down",
          talk: function() {
            return [
              "ようこそ、マナビア学舎へ。ここには次期学習指導要領『審議まとめ』の3つの類型が祀られておる。",
              "バトル中の『★ひらめき』は、目の前の魔物が司る教科の単元から出題されるぞ。",
              "正解すれば『統合ブレイク』で大ダメージを与え、さらに仲間勧誘率も大きく上がるのじゃ！"
            ];
          }
        }
      ],
      triggers: [
        {
          x: 2, y: 2,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "並行パターン" });
            window.SL.State.discover(it.id);
            ctx.say("青の石碑（並行パターン）", [
              "【並行パターン：全" + window.SL.DB.filter({ pattern: "並行パターン" }).length + "件】\n国語・外国語（英語）・図画工作/美術・音楽",
              "「思考力、判断力、表現力等」の深まりを「知識及び技能」が全体として支える教科群。",
              "例）【" + it.subject + "／" + it.grade + "】" + it.item + "\n→ " + it.k2
            ]);
          }
        },
        {
          x: 5, y: 2,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "並列パターン" });
            window.SL.State.discover(it.id);
            ctx.say("緑の石碑（並列パターン）", [
              "【並列パターン：全" + window.SL.DB.filter({ pattern: "並列パターン" }).length + "件】\n算数/数学・社会・理科",
              "「知識及び技能」の内容のまとまりに対応した「思考力、判断力、表現力等」が明確な教科群。",
              "例）【" + it.subject + "／" + it.grade + "】" + it.item + "\n→ " + it.k2
            ]);
          }
        },
        {
          x: 9, y: 2,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "独自パターン" });
            window.SL.State.discover(it.id);
            ctx.say("黄の石碑（独自パターン）", [
              "【独自パターン：全" + window.SL.DB.filter({ pattern: "独自パターン" }).length + "件】\n体育/保健体育・生活・情報・技術（技術の統合含む）・独立家庭・小『情報（探究）』",
              "体験・実践・運動・ものづくりの中で、統合的な理解と総合的な発揮を一体的に育てる教科群。",
              "例）【" + it.subject + "／" + it.grade + "】" + it.item + "\n→ " + it.k2
            ]);
          }
        }
      ]
    },

    field_start: {
      id: "field_start",
      name: "はじまりの草原（第1部フィールド）",
      bgm: "field",
      encounterZone: "field_start",
      encounterRate: 0.14,
      grid: [
        "MMMMMMMMMMMMMMMMMMMMMMMM",
        "MMTTT..G....MM....TTTMMM",
        "MTT....r.....M..TT..H.MM",
        "MT..,,.r..T..w......r.MM",
        "M......r.....w...T..r..M",
        "M..TT..rrrrrrBrrrrrrr..M",
        "M......r.....w......,..M",
        "M.,....r.S...w..TT.....M",
        "M......r.....w......,..M",
        "M..TT..r.....w...T.....M",
        "M.....Er..T..w.........M",
        "M......r.....w..,,,..T.M",
        "M..T...r.....w.........M",
        "M......r.....w...TT....M",
        "M..,,,.......ww........M",
        "MT..........wwww......TM",
        "MMTTT......wwwwww...TTMM",
        "MMMMMMMMMMMMMMMMMMMMMMMM"
      ],
      warps: [
        { x: 6, y: 10, to: "manabia_town", tx: 8, ty: 12, dir: "up" },
        { x: 20, y: 2, to: "shrine_wisdom", tx: 7, ty: 11, dir: "up" }
      ],
      chests: [
        { id: "field_chest1", x: 18, y: 12, item: "ちえのしずく", gold: 100, text: "草原の宝箱から「ちえのしずく」と 100G をみつけた！" }
      ],
      npcs: [
        {
          id: "traveler", name: "旅のモンスター博士", role: "villager", x: 11, y: 6, dir: "left",
          talk: function() {
            return [
              "この草原には 国語・算数・英語・生活・体育・音楽モチーフの魔物が出るぞ！",
              "東の橋を渡った『知恵の祠』には 理科・社会・図工・技術・家庭の少し強い魔物や、レアな『しろがねぶんぶく』も現れるらしい！"
            ];
          }
        }
      ],
      triggers: [
        {
          x: 9, y: 7,
          onInspect: function(ctx) {
            ctx.say("草原の道標", ["← 西：学びの村マナビア\n→ 東（橋を渡って北）：知恵の祠\n↑ 北西の関所：統合の大陸（Phase 3で開放）"]);
          }
        },
        {
          x: 7, y: 1,
          onInspect: function(ctx) {
            if (window.SL.State.hasFlag("shrine_clear") || window.SL.State.hasFlag("shrine_boss_clear")) {
              window.SL.Audio.playSE("zoom");
              var st = window.SL.State.get();
              st.chapter = "第2部：統合の章（三つの塔と誓い）";
              ctx.say("北西の関所", [
                "『旅立ちの証』が まばゆく輝いた！ 関所の扉が ひらいた！",
                "いよいよ 第2部『統合の大陸』へ 旅立つ！"
              ], function() {
                window.SL.Engine.warpTo("continent_main", 6, 17, "up");
              });
            } else {
              ctx.say("北西の関所", [
                "大きな関所が 固く閉じられている。",
                "「北東の『知恵の祠』で試練を突破し、『旅立ちの証』を手に入れた者のみ通す！」"
              ]);
            }
          }
        }
      ]
    },

    shrine_wisdom: {
      id: "shrine_wisdom",
      name: "知恵の祠（試練と修行の場）",
      bgm: "shrine",
      encounterZone: "shrine_wisdom",
      encounterRate: 0.13,
      grid: [
        "###############",
        "#ssssssCssssss#",
        "#s#sssCCCsss#s#",
        "#sssssCCCsssss#",
        "#ss1sssCsss2ss#",
        "#ssssssCssssss#",
        "#s##sssCsss##s#",
        "#ssssssCssssss#",
        "#ssssss3ssssss#",
        "#ssssssCssssss#",
        "#s#ssssCssss#s#",
        "#ssssssCssssss#",
        "#ssssss^ssssss#",
        "###############"
      ],
      warps: [
        { x: 7, y: 12, to: "field_start", tx: 20, ty: 3, dir: "down" }
      ],
      chests: [
        { id: "shrine_orb", x: 12, y: 2, item: "統合のオーブの欠片", gold: 150, text: "宝箱から『統合のオーブの欠片』と 150G を手に入れた！" }
      ],
      npcs: [
        {
          id: "guardian", name: "試練の守護者", role: "guardian", x: 7, y: 2, dir: "down",
          onInteract: function(ctx) {
            ctx.startShrineTrial();
          }
        }
      ],
      triggers: [
        {
          x: 3, y: 4,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "並行パターン" });
            window.SL.State.discover(it.id);
            ctx.say("祠の石碑（並行）", ["【" + it.subject + "／" + it.grade + "】" + it.item, "統合的な理解：" + it.k2, "総合的な発揮：" + it.t2]);
          }
        },
        {
          x: 11, y: 4,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "並列パターン" });
            window.SL.State.discover(it.id);
            ctx.say("祠の石碑（並列）", ["【" + it.subject + "／" + it.grade + "】" + it.item, "統合的な理解：" + it.k2, "総合的な発揮：" + it.t2]);
          }
        },
        {
          x: 7, y: 8,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("癒やしの石碑（独自）", ["石碑から温かい光があふれ出した！\n（パーティと馬車の全員のHP・MPが全回復した！）"]);
          }
        }
      ]
    }
  };

  window.SL.Maps = {
    TILE_LEGEND: TILE_LEGEND,
    get: function(id) { return MAPS[id]; },
    register: function(dict) {
      for (var k in dict) { if (dict.hasOwnProperty(k)) MAPS[k] = dict[k]; }
    }
  };
})();
