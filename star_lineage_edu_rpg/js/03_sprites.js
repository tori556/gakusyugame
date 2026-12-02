(function() {
  window.SL = window.SL || {};
  var T = 16;
  var tileCache = {};
  var charCache = {};

  function makeCanvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function px(ctx, x, y, w, h, col) {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  }

  function buildTile(name) {
    var c = makeCanvas(T, T);
    var g = c.getContext("2d");

    if (name === "grass") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 2, 3, 2, 1, "#52b860"); px(g, 10, 8, 2, 1, "#52b860");
      px(g, 5, 12, 2, 1, "#2f7f3c"); px(g, 12, 2, 1, 2, "#2f7f3c");
    } else if (name === "flower") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 3, 4, 2, 2, "#fef08a"); px(g, 4, 3, 1, 1, "#f43f5e");
      px(g, 10, 10, 2, 2, "#f9a8d4"); px(g, 11, 9, 1, 1, "#fde047");
      px(g, 4, 6, 1, 2, "#166534"); px(g, 11, 12, 1, 2, "#166534");
    } else if (name === "road") {
      px(g, 0, 0, 16, 16, "#cfa974");
      px(g, 2, 2, 3, 2, "#dfc090"); px(g, 9, 10, 3, 2, "#b58d58");
      px(g, 11, 3, 2, 2, "#dfc090"); px(g, 4, 11, 2, 2, "#b58d58");
    } else if (name === "water" || name === "water2") {
      px(g, 0, 0, 16, 16, "#1d6fa5");
      var shift = name === "water2" ? 4 : 0;
      px(g, (2 + shift) % 14, 4, 4, 1, "#60a5fa");
      px(g, (8 + shift) % 14, 10, 5, 1, "#93c5fd");
      px(g, (4 + shift) % 14, 13, 3, 1, "#3b82f6");
    } else if (name === "bridge") {
      px(g, 0, 0, 16, 16, "#1d6fa5");
      px(g, 0, 2, 16, 12, "#9a6534");
      px(g, 0, 2, 16, 2, "#78481d");
      px(g, 0, 12, 16, 2, "#78481d");
      for (var bx = 2; bx < 16; bx += 4) px(g, bx, 4, 1, 8, "#6e4019");
    } else if (name === "tree") {
      px(g, 0, 0, 16, 16, "#2f7f3c");
      px(g, 6, 11, 4, 5, "#6b4423");
      px(g, 2, 2, 12, 10, "#156534");
      px(g, 4, 1, 8, 9, "#228b44");
      px(g, 5, 3, 4, 3, "#4ade80");
    } else if (name === "mountain") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 1, 12, 14, 4, "#64748b");
      px(g, 3, 8, 10, 6, "#475569");
      px(g, 5, 4, 6, 6, "#64748b");
      px(g, 7, 2, 2, 3, "#e2e8f0");
      px(g, 6, 4, 4, 2, "#cbd5e1");
    } else if (name === "roof_red") {
      px(g, 0, 0, 16, 16, "#b91c1c");
      for (var ry = 0; ry < 16; ry += 4) px(g, 0, ry, 16, 1, "#7f1d1d");
      px(g, 2, 2, 12, 2, "#ef4444");
    } else if (name === "roof_blue") {
      px(g, 0, 0, 16, 16, "#1d4ed8");
      for (var by = 0; by < 16; by += 4) px(g, 0, by, 16, 1, "#1e3a8a");
      px(g, 2, 2, 12, 2, "#3b82f6");
    } else if (name === "roof_gold") {
      px(g, 0, 0, 16, 16, "#b45309");
      for (var gy = 0; gy < 16; gy += 4) px(g, 0, gy, 16, 1, "#78350f");
      px(g, 2, 2, 12, 2, "#f59e0b");
    } else if (name === "wall_wood") {
      px(g, 0, 0, 16, 16, "#d6b88d");
      px(g, 0, 0, 2, 16, "#78481d");
      px(g, 14, 0, 2, 16, "#78481d");
      px(g, 0, 14, 16, 2, "#5c3415");
      px(g, 5, 4, 6, 5, "#38bdf8");
      px(g, 5, 4, 6, 1, "#78481d"); px(g, 7, 4, 2, 5, "#78481d");
    } else if (name === "door") {
      px(g, 0, 0, 16, 16, "#d6b88d");
      px(g, 3, 2, 10, 14, "#6b3e1b");
      px(g, 4, 3, 8, 12, "#8c5327");
      px(g, 10, 9, 2, 2, "#fde047");
    } else if (name === "floor_wood") {
      px(g, 0, 0, 16, 16, "#b68652");
      px(g, 0, 4, 16, 1, "#9a6c3c"); px(g, 0, 9, 16, 1, "#9a6c3c"); px(g, 0, 14, 16, 1, "#9a6c3c");
      px(g, 7, 0, 1, 4, "#9a6c3c"); px(g, 12, 5, 1, 4, "#9a6c3c");
    } else if (name === "floor_stone") {
      px(g, 0, 0, 16, 16, "#475569");
      px(g, 1, 1, 6, 6, "#64748b"); px(g, 9, 1, 6, 6, "#58687d");
      px(g, 1, 9, 6, 6, "#58687d"); px(g, 9, 9, 6, 6, "#64748b");
    } else if (name === "floor_blue") {
      px(g, 0, 0, 16, 16, "#1e3a5f");
      px(g, 1, 1, 6, 6, "#274b7a"); px(g, 9, 9, 6, 6, "#274b7a");
    } else if (name === "floor_green") {
      px(g, 0, 0, 16, 16, "#164e3b");
      px(g, 1, 1, 6, 6, "#1f664e"); px(g, 9, 9, 6, 6, "#1f664e");
    } else if (name === "floor_yellow") {
      px(g, 0, 0, 16, 16, "#5c3d14");
      px(g, 1, 1, 6, 6, "#78511b"); px(g, 9, 9, 6, 6, "#78511b");
    } else if (name === "wall_stone") {
      px(g, 0, 0, 16, 16, "#1e293b");
      px(g, 1, 1, 14, 6, "#334155"); px(g, 1, 9, 6, 6, "#334155"); px(g, 9, 9, 6, 6, "#334155");
      px(g, 1, 1, 14, 1, "#475569");
    } else if (name === "carpet") {
      px(g, 0, 0, 16, 16, "#991b1b");
      px(g, 2, 2, 12, 12, "#dc2626");
      px(g, 4, 4, 8, 8, "#fbbf24");
      px(g, 5, 5, 6, 6, "#dc2626");
    } else if (name === "stairs_down" || name === "stairs_up") {
      px(g, 0, 0, 16, 16, "#1e293b");
      for (var sy = 0; sy < 4; sy++) {
        var col = name === "stairs_down" ? (sy % 2 === 0 ? "#64748b" : "#475569") : (sy % 2 === 0 ? "#cbd5e1" : "#94a3b8");
        px(g, 2, 2 + sy * 3, 12, 3, col);
      }
    } else if (name === "chest_closed") {
      px(g, 0, 0, 16, 16, "#475569");
      px(g, 2, 4, 12, 10, "#92400e");
      px(g, 2, 4, 12, 4, "#b45309");
      px(g, 2, 7, 12, 2, "#fbbf24");
      px(g, 7, 7, 2, 3, "#fef08a");
    } else if (name === "chest_open") {
      px(g, 0, 0, 16, 16, "#475569");
      px(g, 2, 3, 12, 4, "#78350f");
      px(g, 2, 7, 12, 7, "#92400e");
      px(g, 4, 7, 8, 4, "#1e293b");
    } else if (name === "sign") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 7, 9, 2, 6, "#78350f");
      px(g, 2, 3, 12, 7, "#d97706");
      px(g, 3, 4, 10, 5, "#fde68a");
      px(g, 4, 5, 8, 1, "#78350f"); px(g, 4, 7, 6, 1, "#78350f");
    } else if (name === "monument_p" || name === "monument_l" || name === "monument_u") {
      px(g, 0, 0, 16, 16, "#475569");
      px(g, 3, 2, 10, 13, "#94a3b8");
      px(g, 4, 3, 8, 11, "#cbd5e1");
      var gem = name === "monument_p" ? "#3b82f6" : (name === "monument_l" ? "#10b981" : "#f59e0b");
      px(g, 6, 5, 4, 4, gem);
      px(g, 7, 6, 2, 2, "#ffffff");
    } else if (name === "shrine_ent") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 2, 2, 12, 12, "#cbd5e1");
      px(g, 4, 4, 8, 10, "#1e293b");
      px(g, 5, 1, 6, 3, "#f59e0b");
    } else if (name === "town_ent") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 2, 6, 5, 7, "#d6b88d"); px(g, 1, 3, 7, 4, "#b91c1c");
      px(g, 9, 7, 5, 6, "#d6b88d"); px(g, 8, 4, 7, 4, "#1d4ed8");
    } else if (name === "castle_ent") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      px(g, 2, 4, 12, 11, "#cbd5e1");
      px(g, 2, 2, 3, 3, "#e2e8f0"); px(g, 6, 1, 4, 4, "#fde047"); px(g, 11, 2, 3, 3, "#e2e8f0");
      px(g, 6, 9, 4, 6, "#1e293b");
    } else if (name === "tower_b" || name === "tower_g" || name === "tower_y") {
      px(g, 0, 0, 16, 16, "#3b9c4a");
      var tc = name === "tower_b" ? "#2563eb" : (name === "tower_g" ? "#10b981" : "#f59e0b");
      px(g, 4, 1, 8, 14, "#cbd5e1");
      px(g, 3, 1, 10, 3, tc);
      px(g, 6, 5, 4, 3, tc);
      px(g, 6, 10, 4, 5, "#1e293b");
    } else if (name === "portal") {
      px(g, 0, 0, 16, 16, "#1e293b");
      px(g, 2, 2, 12, 12, "#4338ca");
      px(g, 4, 4, 8, 8, "#38bdf8");
      px(g, 6, 6, 4, 4, "#fef08a");
    } else if (name === "gate") {
      px(g, 0, 0, 16, 16, "#cfa974");
      px(g, 0, 2, 16, 4, "#78350f");
      px(g, 2, 2, 2, 13, "#92400e"); px(g, 12, 2, 2, 13, "#92400e");
      px(g, 5, 6, 6, 4, "#fde047");
    } else if (name === "counter") {
      px(g, 0, 0, 16, 16, "#b68652");
      px(g, 0, 3, 16, 10, "#78350f");
      px(g, 1, 4, 14, 7, "#92400e");
    } else if (name === "altar") {
      px(g, 0, 0, 16, 16, "#dc2626");
      px(g, 2, 2, 12, 12, "#f8fafc");
      px(g, 4, 4, 8, 8, "#fde047");
      px(g, 6, 6, 4, 4, "#f43f5e");
    } else if (name === "bed") {
      px(g, 0, 0, 16, 16, "#b68652");
      px(g, 2, 1, 12, 14, "#78350f");
      px(g, 3, 2, 10, 4, "#f8fafc");
      px(g, 3, 6, 10, 8, "#2563eb");
    } else if (name === "bookshelf") {
      px(g, 0, 0, 16, 16, "#6b3e1b");
      px(g, 2, 2, 3, 5, "#ef4444"); px(g, 6, 2, 3, 5, "#3b82f6"); px(g, 10, 2, 4, 5, "#10b981");
      px(g, 2, 9, 4, 5, "#f59e0b"); px(g, 7, 9, 3, 5, "#a855f7"); px(g, 11, 9, 3, 5, "#ec4899");
    } else if (name === "desk") {
      px(g, 0, 0, 16, 16, "#b68652");
      px(g, 2, 3, 12, 9, "#78350f");
      px(g, 3, 4, 10, 7, "#92400e");
      px(g, 5, 5, 6, 4, "#fef9c3");
    } else if (name === "floor_dark") {
      px(g, 0, 0, 16, 16, "#231936");
      px(g, 1, 1, 6, 6, "#31234a"); px(g, 9, 9, 6, 6, "#31234a");
      px(g, 9, 1, 6, 6, "#281c3d"); px(g, 1, 9, 6, 6, "#281c3d");
    } else if (name === "wall_dark") {
      px(g, 0, 0, 16, 16, "#140c24");
      px(g, 1, 1, 14, 6, "#3b1c54"); px(g, 1, 9, 6, 6, "#3b1c54"); px(g, 9, 9, 6, 6, "#3b1c54");
      px(g, 1, 1, 14, 1, "#6b21a8");
    } else if (name === "lava") {
      px(g, 0, 0, 16, 16, "#991b1b");
      px(g, 2, 3, 5, 2, "#f97316"); px(g, 8, 9, 6, 2, "#fbbf24");
      px(g, 3, 12, 4, 2, "#ef4444");
    } else if (name === "throne") {
      px(g, 0, 0, 16, 16, "#231936");
      px(g, 3, 1, 10, 13, "#7f1d1d");
      px(g, 4, 2, 8, 10, "#dc2626");
      px(g, 2, 0, 12, 3, "#facc15");
      px(g, 6, 4, 4, 4, "#a855f7");
    } else if (name === "star_floor") {
      px(g, 0, 0, 16, 16, "#172554");
      px(g, 2, 2, 12, 12, "#1e3a8a");
      px(g, 7, 3, 2, 2, "#fef08a"); px(g, 3, 11, 2, 2, "#93c5fd"); px(g, 11, 9, 2, 2, "#fef08a");
    } else if (name === "floor_crystal") {
      px(g, 0, 0, 16, 16, "#0f294a");
      px(g, 1, 1, 6, 6, "#1d4ed8"); px(g, 9, 9, 6, 6, "#1d4ed8");
      px(g, 3, 3, 2, 2, "#93c5fd"); px(g, 11, 11, 2, 2, "#93c5fd");
    } else if (name === "wall_crystal") {
      px(g, 0, 0, 16, 16, "#081226");
      px(g, 1, 1, 14, 6, "#1e3a8a"); px(g, 1, 9, 6, 6, "#1e3a8a"); px(g, 9, 9, 6, 6, "#1e3a8a");
      px(g, 2, 2, 4, 2, "#38bdf8");
    } else if (name === "floor_abyss") {
      px(g, 0, 0, 16, 16, "#063b2c");
      px(g, 1, 1, 6, 6, "#047857"); px(g, 9, 9, 6, 6, "#047857");
      px(g, 7, 7, 2, 2, "#34d399");
    } else if (name === "wall_abyss") {
      px(g, 0, 0, 16, 16, "#021c15");
      px(g, 1, 1, 14, 6, "#065f46"); px(g, 1, 9, 6, 6, "#065f46"); px(g, 9, 9, 6, 6, "#065f46");
      px(g, 3, 2, 4, 2, "#6ee7b7");
    } else if (name === "floor_gold") {
      px(g, 0, 0, 16, 16, "#4a2c0a");
      px(g, 1, 1, 6, 6, "#784410"); px(g, 9, 9, 6, 6, "#784410");
      px(g, 3, 3, 2, 2, "#fde047"); px(g, 11, 11, 2, 2, "#fde047");
    } else if (name === "wall_gold") {
      px(g, 0, 0, 16, 16, "#291504");
      px(g, 1, 1, 14, 6, "#92400e"); px(g, 1, 9, 6, 6, "#92400e"); px(g, 9, 9, 6, 6, "#92400e");
      px(g, 2, 2, 12, 1, "#fbbf24");
    } else if (name === "portal_gold") {
      px(g, 0, 0, 16, 16, "#451a03");
      px(g, 2, 2, 12, 12, "#d97706");
      px(g, 4, 4, 8, 8, "#fde047");
      px(g, 6, 6, 4, 4, "#ffffff");
    } else {
      px(g, 0, 0, 16, 16, "#0f172a");
    }
    return c;
  }

  var CHAR_PALETTES = {
    hero:      { hair: "#3b2314", tunic: "#2563eb", trim: "#fde047", skin: "#fbd3a8" },
    father:    { hair: "#4a2e19", tunic: "#7c2d12", trim: "#fbbf24", skin: "#f3c095" },
    mother:    { hair: "#7c3aed", tunic: "#db2777", trim: "#fbcfe8", skin: "#fde0c2" },
    sage:      { hair: "#e2e8f0", tunic: "#4338ca", trim: "#fde047", skin: "#fbd3a8" },
    villager:  { hair: "#57534e", tunic: "#15803d", trim: "#bbf7d0", skin: "#fbd3a8" },
    girl:      { hair: "#b45309", tunic: "#e11d48", trim: "#fef08a", skin: "#fde0c2" },
    clara:     { hair: "#cbd5e1", tunic: "#0d9488", trim: "#fef08a", skin: "#fde0c2" },
    hinata:    { hair: "#9a3412", tunic: "#d97706", trim: "#fef08a", skin: "#fbd3a8" },
    merchant:  { hair: "#1e293b", tunic: "#b45309", trim: "#fde047", skin: "#fbd3a8" },
    innkeeper: { hair: "#78350f", tunic: "#059669", trim: "#f8fafc", skin: "#fde0c2" },
    priest:    { hair: "#f8fafc", tunic: "#f8fafc", trim: "#fbbf24", skin: "#fbd3a8" },
    king:      { hair: "#facc15", tunic: "#7f1d1d", trim: "#fde047", skin: "#fbd3a8" },
    guardian:   { hair: "#38bdf8", tunic: "#0f766e", trim: "#fde047", skin: "#e0f2fe" },
    sora:       { hair: "#f59e0b", tunic: "#0284c7", trim: "#fef08a", skin: "#fbd3a8" },
    mirai:      { hair: "#38bdf8", tunic: "#7c3aed", trim: "#fef08a", skin: "#fde0c2" },
    demon_lord: { hair: "#a855f7", tunic: "#7f1d1d", trim: "#facc15", skin: "#cbd5e1" },
    spirit:     { hair: "#fef08a", tunic: "#0ea5e9", trim: "#ffffff", skin: "#e0f2fe" },
    super_boss: { hair: "#f472b6", tunic: "#312e81", trim: "#fde047", skin: "#f8fafc" }
  };

  function buildChar(role, dir, step) {
    var key = role + "_" + dir + "_" + step;
    if (charCache[key]) return charCache[key];
    var p = CHAR_PALETTES[role] || CHAR_PALETTES.villager;
    var c = makeCanvas(T, T);
    var g = c.getContext("2d");

    px(g, 3, 13, 10, 2, "rgba(0,0,0,0.35)");
    px(g, 4, 1, 8, 7, p.skin);
    px(g, 3, 1, 10, 3, p.hair);
    if (dir === "up") {
      px(g, 3, 1, 10, 6, p.hair);
    } else if (dir === "down") {
      px(g, 5, 4, 2, 2, "#0f172a");
      px(g, 9, 4, 2, 2, "#0f172a");
    } else if (dir === "left") {
      px(g, 4, 4, 2, 2, "#0f172a");
      px(g, 9, 2, 4, 5, p.hair);
    } else if (dir === "right") {
      px(g, 10, 4, 2, 2, "#0f172a");
      px(g, 3, 2, 4, 5, p.hair);
    }
    px(g, 4, 8, 8, 5, p.tunic);
    px(g, 4, 10, 8, 1, p.trim);
    var legOffset = step === 1 ? 1 : 0;
    px(g, 2, 8 + legOffset, 2, 4, p.tunic);
    px(g, 12, 8 + (1 - legOffset), 2, 4, p.tunic);
    px(g, 4, 13, 3, 2 - legOffset, "#1e293b");
    px(g, 9, 13, 3, 2 - (1 - legOffset), "#1e293b");

    charCache[key] = c;
    return c;
  }

  window.SL.Sprites = {
    TILE_SIZE: T,
    getTile: function(name) {
      if (!tileCache[name]) tileCache[name] = buildTile(name);
      return tileCache[name];
    },
    getChar: buildChar
  };
})();
