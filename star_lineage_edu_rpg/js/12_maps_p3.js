(function() {
  window.SL = window.SL || {};

  var P3_MAPS = {
    star_altar: {
      id: "star_altar",
      name: "星の祭壇（第3部・三代継承の聖地）",
      bgm: "shrine",
      encounterZone: null,
      grid: [
        "#######X#######",
        "#FFFFFCCFFFFFF#",
        "#FKKFFCCCFFKKF#",
        "#FFFFFCCCFFFFF#",
        "#FF1FFF3FFF2FF#",
        "#FFFFFFCFFFFFF#",
        "#FFFFFCCFFFFFF#",
        "#FFcFFCCCFFcFF#",
        "#FFFFFFCFFFFFF#",
        "#FFFFFFCFFFFFF#",
        "#FFFFFFCFFFFFF#",
        "#FFFFFF^FFFFFF#",
        "###############"
      ],
      warps: [
        { x: 7, y: 11, to: "continent_main", tx: 14, ty: 1, dir: "down" },
        { x: 7, y: 0,  to: "demon_castle_1f", tx: 8, ty: 13, dir: "up" }
      ],
      chests: [
        { id: "altar_elixir", x: 1, y: 5, item: "星くずの霊薬", gold: 300, text: "星の宝箱から『星くずの霊薬』と 300G を手に入れた！" }
      ],
      npcs: [
        {
          id: "altar_eldo", name: "祖父 エルド（第1世代）", role: "father", x: 6, y: 3, dir: "down",
          onInteract: function() {
            if (!window.SL.State.get().twinsJoined) {
              window.SL.Part3.triggerGenerationCeremony();
            } else if (window.SL.State.get().gameCleared) {
              window.SL.UI.say("祖父 エルド", [
                "おおっ！ ついに『分断の魔王』を打ち倒し、三代の悲願を成し遂げたな！",
                "世界は再び『統合と総合的発揮』の光に包まれた。この祭壇の東と西に開いた『次元の門』と『知恵の闘技場』で、さらなる高みへ挑むがよい！"
              ]);
            } else {
              window.SL.UI.say("祖父 エルド", [
                window.SL.State.getHeroName() + "、そして孫のソラとミライよ！ わしらの三代の知恵が今ひとつになった。",
                "北の星の門から『分断の魔城』へ乗り込み、全12教科領域の知恵を分断する魔王を打ち破ってこい！"
              ]);
            }
          }
        },
        {
          id: "altar_sophia", name: "大賢者ソフィア", role: "sage", x: 8, y: 3, dir: "down",
          talk: function() {
            return [
              "第3世代の双子・ソラとミライが加わり、『★ひらめき』が『三代統合ブレイク』へ進化したぞ！",
              "正解するたび超大ダメージに加え、パーティ全員のHPも回復するのじゃ。全" + window.SL.DB.total() + "単元の知恵を信じて挑め！"
            ];
          }
        },
        {
          id: "altar_sora", name: "ソラ（第3世代・勇者）", role: "sora", x: 5, y: 5, dir: "right",
          talk: function() {
            return [
              "父さん、おじいちゃん！ 僕たちが全12教科領域の知恵を受け継いで、絶対に魔王を倒してみせるよ！",
              "MENUの『なかま』でいつでも僕とミライを戦闘メンバーに入れ替えてね！"
            ];
          }
        },
        {
          id: "altar_mirai", name: "ミライ（第3世代・賢者）", role: "mirai", x: 9, y: 5, dir: "left",
          talk: function() {
            return [
              "魔城1Fには『並行・並列・独自』の3つの封印があるわ。",
              "3つの封印をすべて解くと、魔王の待つ『玉座の間』への魔法陣が開くの！"
            ];
          }
        },
        {
          id: "altar_smith", name: "伝説の星鍛冶", role: "merchant", x: 3, y: 8, dir: "up",
          onInteract: function() { window.SL.Part3.openLegendShop(); }
        },
        {
          id: "altar_healer", name: "星の巫女（無料全回復＆記録）", role: "priest", x: 11, y: 8, dir: "up",
          onInteract: function(ctx) {
            window.SL.State.healAll();
            window.SL.State.markDirty();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("星の巫女", [
              "星の祝福がみなぎった！（パーティ・馬車全員のHP・MPが全回復した！）"
            ], function() {
              window.SL.UI.showChoices("まなびの記録", "今の冒険を まなびの記録に 記録しますか？", [
                { label: "💾 はい、スロットを選んで記録する", save: true },
                { label: "いいえ、回復だけにする", save: false }
              ], function(sp) {
                if (sp.save) window.SL.UI.openSlotModal("save");
              });
            });
          }
        },
        {
          id: "altar_dim_guide", name: "次元の番人（隠しダンジョン3種）", role: "spirit", x: 11, y: 5, dir: "left",
          onInteract: function() { window.SL.Ach.openHiddenGateMenu(); }
        },
        {
          id: "altar_arena_master", name: "闘技場の賢者（連続ひらめき試練）", role: "guardian", x: 3, y: 5, dir: "right",
          onInteract: function() { window.SL.Ach.openArenaMenu(); }
        }
      ],
      triggers: [
        {
          x: 7, y: 4,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("星の泉", ["清らかな星光に包まれ、全員のHP・MPが全回復した！"]);
          }
        },
        {
          x: 3, y: 4,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "並行パターン" });
            window.SL.State.discover(it.id);
            ctx.say("星の石碑（並行）", ["【" + it.subject + "／" + it.grade + "】" + it.item, "総合的な発揮：" + it.t2]);
          }
        },
        {
          x: 11, y: 4,
          onInspect: function(ctx) {
            var it = window.SL.DB.random({ pattern: "並列パターン" });
            window.SL.State.discover(it.id);
            ctx.say("星の石碑（並列）", ["【" + it.subject + "／" + it.grade + "】" + it.item, "総合的な発揮：" + it.t2]);
          }
        }
      ]
    },

    demon_castle_1f: {
      id: "demon_castle_1f",
      name: "分断の魔城 1F（三封印の回廊）",
      bgm: "castle",
      encounterZone: "demon_castle_1f",
      encounterRate: 0.14,
      grid: [
        "ZZZZZZZZXZZZZZZZZ",
        "ZzzzzzzzCzzzzzzzZ",
        "ZzzLLzzzCzzzLLzzZ",
        "ZzzLLzzCCCzzLLzzZ",
        "ZzzzzzzCCCzzzzzzZ",
        "Zzz1zzzzCzzzz2zzZ",
        "ZzzzzzzzCzzzzzzzZ",
        "ZZZzzZZzCzZZzzZZZ",
        "ZzzzzzzzCzzzzzzzZ",
        "Zzzzzzz3CzzzzzzzZ",
        "ZzzLLzzzCzzzLLzzZ",
        "ZzzzzzzzCzzzzzzzZ",
        "ZzzzzzzzCzzzzzzzZ",
        "Zzzzzzzz^zzzzzzzZ",
        "ZZZZZZZZZZZZZZZZZ"
      ],
      warps: [
        { x: 8, y: 13, to: "star_altar", tx: 7, ty: 1, dir: "down" }
      ],
      chests: [
        { id: "castle_chest_l", x: 1, y: 1, item: "統合の聖鎧", gold: 350, text: "魔城北西の宝箱から伝説防具『統合の聖鎧』と 350G を手に入れた！" },
        { id: "castle_chest_r", x: 15, y: 1, item: "星くずの霊薬", gold: 350, text: "魔城北東の宝箱から『星くずの霊薬』と 350G を手に入れた！" }
      ],
      npcs: [
        {
          id: "seal_p_npc", name: "暗記の魔将（青の封印）", role: "guardian", x: 3, y: 6, dir: "down",
          onInteract: function() { window.SL.Part3.challengeSeal("parallel"); }
        },
        {
          id: "seal_s_npc", name: "孤立の魔将（緑の封印）", role: "guardian", x: 13, y: 6, dir: "down",
          onInteract: function() { window.SL.Part3.challengeSeal("serial"); }
        },
        {
          id: "seal_u_npc", name: "受動の魔将（黄の封印）", role: "guardian", x: 6, y: 9, dir: "right",
          onInteract: function() { window.SL.Part3.challengeSeal("unique"); }
        }
      ],
      triggers: [
        {
          x: 8, y: 0,
          onInspect: function() { window.SL.Part3.enterThronePortal(); }
        },
        {
          x: 7, y: 9,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("希望の魔石", ["淡い光がパーティを包み込み、全員のHP・MPが全回復した！"]);
          }
        },
        {
          x: 3, y: 5,
          onInspect: function() { window.SL.Part3.challengeSeal("parallel"); }
        },
        {
          x: 13, y: 5,
          onInspect: function() { window.SL.Part3.challengeSeal("serial"); }
        }
      ]
    },

    demon_throne: {
      id: "demon_throne",
      name: "分断の魔城・最奥 玉座の間",
      bgm: "castle",
      encounterZone: null,
      grid: [
        "ZZZZZZZZZZZZZ",
        "ZLLzzZQZzzLLZ",
        "ZLLzzCCCzzLLZ",
        "ZzzzzCCCzzzzZ",
        "ZzzzzzCzzzzzZ",
        "ZzzZzzCzzZzzZ",
        "ZzzzzzCzzzzzZ",
        "ZzzzzzCzzzzzZ",
        "ZzzZzzCzzZzzZ",
        "ZzzzzzCzzzzzZ",
        "ZzzzzzCzzzzzZ",
        "Zzzzzz^zzzzzZ",
        "ZZZZZZZZZZZZZ"
      ],
      warps: [
        { x: 6, y: 11, to: "demon_castle_1f", tx: 8, ty: 1, dir: "down" }
      ],
      chests: [],
      npcs: [
        {
          id: "xeno_boss_npc", name: "分断の魔王 ゼノ・ブンダン", role: "demon_lord", x: 6, y: 2, dir: "down",
          onInteract: function() { window.SL.Part3.startFinalBoss(); }
        }
      ],
      triggers: []
    }
  };

  window.SL.Maps.register(P3_MAPS);
})();
