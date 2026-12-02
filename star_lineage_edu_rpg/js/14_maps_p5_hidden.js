(function() {
  window.SL = window.SL || {};

  var P5_MAPS = {
    hidden_dungeon_1: {
      id: "hidden_dungeon_1",
      name: "【裏①】無限書庫・蒼穹の迷宮（並行極限）",
      bgm: "hidden_dungeon",
      encounterZone: "hidden_dungeon_1",
      encounterRate: 0.14,
      grid: [
        "VVVVVVVVVVVVVVV",
        "VqqqqqqCqqqqqqV",
        "VqVqqqCCCqqqVqV",
        "VqqqqqCCCqqqqqV",
        "Vqq1qqqCqqq1qqV",
        "VqqqqqqCqqqqqqV",
        "VqVVqqqCqqqVVqV",
        "VqqqqqqCqqqqqqV",
        "Vqq1qqq3qqq1qqV",
        "VqqqqqqCqqqqqqV",
        "VqVqqqqCqqqqVqV",
        "VqqqqqqCqqqqqqV",
        "VqqqqqqJqqqqqqV",
        "VVVVVVVVVVVVVVV"
      ],
      warps: [
        { x: 7, y: 12, to: "star_altar", tx: 10, ty: 5, dir: "left" }
      ],
      chests: [
        { id: "hd1_chest1", x: 1, y: 1, item: "星くずの霊薬", gold: 500, text: "蒼穹の宝箱から『星くずの霊薬』と 500G を手に入れた！" },
        { id: "hd1_chest2", x: 13, y: 1, item: "めぶきの葉", gold: 500, text: "蒼穹の宝箱から『めぶきの葉』と 500G を手に入れた！" }
      ],
      npcs: [
        {
          id: "sboss_1_npc", name: "蒼穹の言霊神 アカシック", role: "super_boss", x: 7, y: 2, dir: "down",
          onInteract: function() { window.SL.Ach.startSuperBoss("d1"); }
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
            ctx.say("蒼穹の泉", ["言葉と旋律の輝きがパーティを癒やし、全員のHP・MPが全回復した！"]);
          }
        }
      ]
    },

    hidden_dungeon_2: {
      id: "hidden_dungeon_2",
      name: "【裏②】真理の深淵・理の回廊（並列極限）",
      bgm: "hidden_dungeon",
      encounterZone: "hidden_dungeon_2",
      encounterRate: 0.14,
      grid: [
        "NNNNNNNNNNNNNNN",
        "NnnnnnnCnnnnnnN",
        "NnNnnnCCCnnnNnN",
        "NnnnnnCCCnnnnnN",
        "Nnn2nnnCnnn2nnN",
        "NnnnnnnCnnnnnnN",
        "NnNNnnnCnnnNNnN",
        "NnnnnnnCnnnnnnN",
        "Nnn2nnn3nnn2nnN",
        "NnnnnnnCnnnnnnN",
        "NnNnnnnCnnnnNnN",
        "NnnnnnnCnnnnnnN",
        "NnnnnnnJnnnnnnN",
        "NNNNNNNNNNNNNNN"
      ],
      warps: [
        { x: 7, y: 12, to: "star_altar", tx: 10, ty: 5, dir: "left" }
      ],
      chests: [
        { id: "hd2_chest1", x: 1, y: 1, item: "星くずの霊薬", gold: 600, text: "深淵の宝箱から『星くずの霊薬』と 600G を手に入れた！" },
        { id: "hd2_chest2", x: 13, y: 1, item: "ひらめきの種", gold: 600, text: "深淵の宝箱から『ひらめきの種』と 600G を手に入れた！" }
      ],
      npcs: [
        {
          id: "sboss_2_npc", name: "真理機神 エウレーカ", role: "super_boss", x: 7, y: 2, dir: "down",
          onInteract: function() { window.SL.Ach.startSuperBoss("d2"); }
        }
      ],
      triggers: [
        { x: 3, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("算数・数学", ctx); } },
        { x: 11, y: 4, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("理科", ctx); } },
        { x: 3, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("社会", ctx); } },
        { x: 11, y: 8, onInspect: function(ctx) { window.SL.Events.inspectSubjectMonument("算数・数学", ctx); } },
        {
          x: 7, y: 8,
          onInspect: function(ctx) {
            window.SL.State.healAll();
            window.SL.Audio.playSE("heal");
            window.SL.UI.updateHUD();
            ctx.say("真理の泉", ["澄みわたる知性の光により、全員のHP・MPが全回復した！"]);
          }
        }
      ]
    },

    hidden_dungeon_3: {
      id: "hidden_dungeon_3",
      name: "【裏③】星海の大闘技場・創造の神殿（真・裏ボス）",
      bgm: "hidden_dungeon",
      encounterZone: "hidden_dungeon_3",
      encounterRate: 0.14,
      grid: [
        "YYYYYYYYYYYYYYY",
        "YggggggCggggggY",
        "YgYgggCCCgggYgY",
        "YgggggCCCgggggY",
        "Ygg3gggCggg3ggY",
        "YggggggCggggggY",
        "YgYYgggCgggYYgY",
        "YggggggCggggggY",
        "Ygg1ggg3ggg2ggY",
        "YggggggCggggggY",
        "YgYggggCggggYgY",
        "YggggggCggggggY",
        "YggggggJggggggY",
        "YYYYYYYYYYYYYYY"
      ],
      warps: [
        { x: 7, y: 12, to: "star_altar", tx: 10, ty: 5, dir: "left" }
      ],
      chests: [
        { id: "hd3_chest1", x: 1, y: 1, item: "星くずの霊薬", gold: 800, text: "星海の宝箱から『星くずの霊薬』と 800G を手に入れた！" },
        { id: "hd3_chest2", x: 13, y: 1, item: "めぶきの葉", gold: 800, text: "星海の宝箱から『めぶきの葉』と 800G を手に入れた！" }
      ],
      npcs: [
        {
          id: "sboss_3_npc", name: "創世の星龍 アルカディア", role: "super_boss", x: 7, y: 2, dir: "down",
          onInteract: function() { window.SL.Ach.startSuperBoss("d3"); }
        },
        {
          id: "hd3_arena_npc", name: "星海の審判者（連勝闘技場）", role: "spirit", x: 10, y: 10, dir: "left",
          onInteract: function() { window.SL.Ach.openArenaMenu(); }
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
            ctx.say("星海の泉", ["創世の星光が降り注ぎ、パーティ全員のHP・MPが完全回復した！"]);
          }
        }
      ]
    }
  };

  window.SL.Maps.register(P5_MAPS);
})();
