(function() {
  window.SL = window.SL || {};
  var LEGACY_SAVE_KEY  = "star_lineage_edu_rpg_save_v1";
  var SLOT_META_KEY    = "star_lineage_edu_rpg_slots_meta_v3";
  var SLOT_DATA_PREFIX = "star_lineage_edu_rpg_slot_v3_";
  var MIGRATED_KEY     = "star_lineage_edu_rpg_migrated_v3";
  var MAX_SLOTS        = 40;
  var MAX_HISTORY      = 2; // Keeps current + 1つ前 + 2つ前

  var ITEM_DEFS = {
    "かいふく草":         { price: 12, desc: "味方1人のHPを35回復する。", usableField: true, usableBattle: true, type: "heal_hp", power: 35 },
    "特上かいふく草":       { price: 35, desc: "味方1人のHPを85回復する。", usableField: true, usableBattle: true, type: "heal_hp", power: 85 },
    "ちえのしずく":     { price: 45, desc: "味方1人のMPを25回復する。", usableField: true, usableBattle: true, type: "heal_mp", power: 25 },
    "めぶきの葉":   { price: 180, desc: "倒れた味方1人をHP全快で蘇生する。", usableField: true, usableBattle: true, type: "revive", power: 999 },
    "星くずの霊薬":     { price: 220, desc: "味方全員のHPとMPを大きく回復する。", usableField: true, usableBattle: true, type: "elixir_all", power: 140 },
    "ひらめきの種":     { price: 0,  desc: "主人公のちえを永久に+2上げる。", usableField: true, usableBattle: false, type: "buff_wis", power: 2 },
    // Weapons
    "青銅の剣":     { price: 90,  desc: "【武器】こうげき+8。", type: "weapon", atk: 8, def: 0, wis: 0 },
    "知恵のタクト":     { price: 140, desc: "【武器】こうげき+6・ちえ+10。", type: "weapon", atk: 6, def: 0, wis: 10 },
    "鋼の剣":   { price: 240, desc: "【武器】こうげき+16。", type: "weapon", atk: 16, def: 0, wis: 0 },
    "統合の杖":         { price: 320, desc: "【武器】こうげき+12・ちえ+18。", type: "weapon", atk: 12, def: 0, wis: 18 },
    "星渡りの剣":       { price: 580, desc: "【武器】こうげき+26・ちえ+10。", type: "weapon", atk: 26, def: 2, wis: 10 },
    "総合発揮の杖":     { price: 780, desc: "【伝説武器】こうげき+22・ちえ+34。", type: "weapon", atk: 22, def: 4, wis: 34 },
    "三代継承の聖剣":   { price: 980, desc: "【伝説武器】こうげき+40・ちえ+18。", type: "weapon", atk: 40, def: 6, wis: 18 },
    "アカシックの宝剣": { price: 0,   desc: "【神域武器】こうげき+56・ちえ+30（蒼穹の迷宮制覇の証）。", type: "weapon", atk: 56, def: 8, wis: 30 },
    "真理の聖杖":       { price: 0,   desc: "【神域武器】こうげき+34・ちえ+58（真理の深淵制覇の証）。", type: "weapon", atk: 34, def: 8, wis: 58 },
    // Armors
    "旅人の服":     { price: 80,  desc: "【防具】しゅび+7。", type: "armor", atk: 0, def: 7, wis: 0 },
    "学者のローブ":     { price: 160, desc: "【防具】しゅび+10・ちえ+8。", type: "armor", atk: 0, def: 10, wis: 8 },
    "鉄の胸当て":     { price: 260, desc: "【防具】しゅび+16。", type: "armor", atk: 0, def: 16, wis: 0 },
    "光のマント":       { price: 460, desc: "【防具】しゅび+22・ちえ+12。", type: "armor", atk: 0, def: 22, wis: 12 },
    "統合の聖鎧":       { price: 820, desc: "【伝説防具】しゅび+36・ちえ+16。", type: "armor", atk: 4, def: 36, wis: 16 },
    "創世の星鎧":       { price: 0,   desc: "【神域防具】攻+12・守+54・知+30（真・裏ボス撃破の証）。", type: "armor", atk: 12, def: 54, wis: 30 },
    // Key Items
    "学びの手帳":       { price: 0, desc: "審議まとめ対応・全12教科領域（1,027単元）の知恵を記録する手帳。", type: "key" },
    "統合のオーブの欠片": { price: 0, desc: "知恵の祠で見つけた光る欠片。", type: "key" },
    "旅立ちの証":       { price: 0, desc: "知恵の祠の試練を突破した証。北西の関所を開く鍵。", type: "key" },
    "誓いのリング":     { price: 0, desc: "生涯のパートナーと結んだ愛と知恵の証。", type: "key" },
    "並行のオーブ":     { price: 0, desc: "青の塔『表現の塔』の証。国語・英語・図工美術・音楽の結晶。", type: "key" },
    "並列のオーブ":     { price: 0, desc: "緑の塔『探究の塔』の証。算数数学・社会・理科の結晶。", type: "key" },
    "独自のオーブ":     { price: 0, desc: "黄の塔『実践の塔』の証。体育・生活・技術・家庭の結晶。", type: "key" },
    "完全制覇の王冠":   { price: 0, desc: "全12教科領域・隠しダンジョン3種と裏ボスを制覇した究極の証。", type: "key" }
  };

  var DIFFICULTY_ORDER = ["easy", "normal", "hard", "master"];
  var DIFFICULTIES = {
    easy: {
      id: "easy", rank: 1, name: "やさしい", shortName: "やさしい",
      subtitle: "学び＆ストーリー優先",
      desc: "敵が弱めで全滅しても所持金が減らない。クイズはヒント付き2択で小学生や図鑑収集に最適！",
      specs: "敵強さ 0.75x ｜ EXP・G 1.35x ｜ 勧誘 +15% ｜ クイズ2択＋ヒント",
      hpMult: 0.75, atkMult: 0.75, defMult: 0.80,
      expMult: 1.35, goldMult: 1.35, recruitBonus: 0.15,
      skillRateNormal: 0.15, skillRateBoss: 0.30,
      sparkBonusMult: 1.10, defeatGoldLoss: 0.0,
      color: "#10b981"
    },
    normal: {
      id: "normal", rank: 2, name: "ふつう", shortName: "ふつう",
      subtitle: "王道RPGバランス",
      desc: "探索・育成・★ひらめきのバランスが整った標準モード。まずはここから冒険しよう！",
      specs: "敵強さ 1.00x ｜ EXP・G 1.00x ｜ 勧誘 標準 ｜ クイズ3択（異教科混在）",
      hpMult: 1.00, atkMult: 1.00, defMult: 1.00,
      expMult: 1.00, goldMult: 1.00, recruitBonus: 0.0,
      skillRateNormal: 0.25, skillRateBoss: 0.45,
      sparkBonusMult: 1.00, defeatGoldLoss: 0.5,
      color: "#3b82f6"
    },
    hard: {
      id: "hard", rank: 3, name: "むずかしい", shortName: "むず",
      subtitle: "熟練者・戦術バトル",
      desc: "敵が強化され特技も多彩に。クイズは同教科の紛らわしい選択肢が増えた4択に挑戦！",
      specs: "敵強さ 1.30x ｜ EXP・G 1.25x ｜ 勧誘 +5% ｜ クイズ4択（同教科優先）",
      hpMult: 1.30, atkMult: 1.25, defMult: 1.15,
      expMult: 1.25, goldMult: 1.25, recruitBonus: 0.05,
      skillRateNormal: 0.38, skillRateBoss: 0.60,
      sparkBonusMult: 1.08, defeatGoldLoss: 0.5,
      color: "#f97316"
    },
    master: {
      id: "master", rank: 4, name: "ちえの極み", shortName: "極み",
      subtitle: "最高難度・全12領域ガチ仕様",
      desc: "全選択肢が同教科の本格4択＆超強敵！装備・バフ・馬車・★ひらめきを総動員せよ！",
      specs: "敵強さ 1.65x ｜ EXP・G 1.50x ｜ 勧誘 +10% ｜ 本格同教科4択",
      hpMult: 1.65, atkMult: 1.45, defMult: 1.30,
      expMult: 1.50, goldMult: 1.50, recruitBonus: 0.10,
      skillRateNormal: 0.50, skillRateBoss: 0.75,
      sparkBonusMult: 1.15, defeatGoldLoss: 0.5,
      color: "#c084fc"
    }
  };

  var ZOOM_POINTS = {
    manabia_town:    { name: "学びの村 マナビア", mapId: "manabia_town", x: 8, y: 11, dir: "up" },
    shrine_wisdom:   { name: "知恵の祠（第1部）", mapId: "shrine_wisdom", x: 7, y: 11, dir: "up" },
    togo_city:       { name: "統合の都 トーゴ",   mapId: "togo_city", x: 8,  y: 13, dir: "up" },
    tower_parallel:  { name: "青の塔（表現・並行）", mapId: "tower_parallel", x: 7, y: 11, dir: "up" },
    tower_serial:    { name: "緑の塔（探究・並列）", mapId: "tower_serial", x: 7, y: 11, dir: "up" },
    tower_unique:    { name: "黄の塔（実践・独自）", mapId: "tower_unique", x: 7, y: 11, dir: "up" },
    star_altar:      { name: "星の祭壇（第3部拠点）", mapId: "star_altar", x: 7, y: 10, dir: "up" },
    demon_castle_1f: { name: "分断の魔城（最終決戦）", mapId: "demon_castle_1f", x: 8, y: 13, dir: "up" },
    hidden_dungeon_1:{ name: "【裏①】蒼穹の迷宮（並行極限）", mapId: "hidden_dungeon_1", x: 7, y: 12, dir: "up" },
    hidden_dungeon_2:{ name: "【裏②】真理の深淵（並列極限）", mapId: "hidden_dungeon_2", x: 7, y: 12, dir: "up" },
    hidden_dungeon_3:{ name: "【裏③】星海の神殿（真・裏ボス）", mapId: "hidden_dungeon_3", x: 7, y: 12, dir: "up" }
  };

  function defaultState(heroName) {
    var cleanName = sanitizeName(heroName) || "アルト";
    return {
      version: "6.0-ORIGINAL-UNIV",
      chapter: "第1部：芽吹きの章",
      generation: 1,
      mapId: "manabia_home",
      x: 5,
      y: 4,
      dir: "down",
      gold: 100,
      battleSpeed: 1,
      difficulty: "normal",
      clearedDifficulty: null,
      masterBossWins: 0,
      party: [
        {
          id: "hero",
          isHero: true,
          monsterId: null,
          name: cleanName,
          title: "星渡りの継承者",
          subject: "国語",
          lv: 1,
          exp: 0,
          nextExp: 18,
          hp: 38,
          maxHp: 38,
          mp: 14,
          maxMp: 14,
          atk: 11,
          def: 8,
          wis: 11,
          spd: 9,
          weapon: null,
          armor: null,
          skills: ["いやし", "ひばな"]
        }
      ],
      wagon: [],
      items: [
        { name: "かいふく草", qty: 3, desc: ITEM_DEFS["かいふく草"].desc },
        { name: "ちえのしずく", qty: 1, desc: ITEM_DEFS["ちえのしずく"].desc },
        { name: "学びの手帳", qty: 1, desc: ITEM_DEFS["学びの手帳"].desc }
      ],
      visitedZooms: ["manabia_town"],
      partnerId: null,
      orbs: { parallel: false, serial: false, unique: false },
      castleSeals: { parallel: false, serial: false, unique: false },
      twinsJoined: false,
      gameCleared: false,
      hiddenClears: { d1: false, d2: false, d3: false },
      achievements: {},
      bestStreak: 0,
      spiritJoined: false,
      openedChests: {},
      flags: {},
      discovered: {},
      mastered: {},
      recruitedSpecies: {},
      battlesWon: 0,
      quizSolvedCount: 0,
      steps: 0
    };
  }

  var state = defaultState("アルト");
  var activeSlot = 1;
  var dirty = false;

  function sanitizeName(raw) {
    if (raw === undefined || raw === null) return "";
    var s = String(raw).replace(/[\r\n\t]/g, "").trim();
    if (s.length > 10) s = s.slice(0, 10);
    return s;
  }

  function formatDateTime(dt) {
    var d = dt || new Date();
    function p2(n) { return n < 10 ? "0" + n : String(n); }
    return d.getFullYear() + "/" + p2(d.getMonth() + 1) + "/" + p2(d.getDate()) + " " + p2(d.getHours()) + ":" + p2(d.getMinutes());
  }

  function shortDateTime(fullStr) {
    if (!fullStr) return "";
    return fullStr.length >= 16 ? fullStr.slice(5, 16) : fullStr;
  }

  // ---- Compact Bitmask Codec for 1,007 Curriculum IDs (saves ~95% storage space for 40x3 slots) ----
  function encodeIdMap(mapObj) {
    var bytes = new Uint8Array(160); // up to 1280 IDs (backward-compatible with 128-byte saves)
    var hasAny = false;
    if (mapObj) {
      for (var k in mapObj) {
        if (!mapObj.hasOwnProperty(k) || !mapObj[k]) continue;
        var id = parseInt(k, 10);
        if (id >= 1 && id <= 1280) {
          var idx = id - 1;
          bytes[idx >> 3] |= (1 << (idx & 7));
          hasAny = true;
        }
      }
    }
    if (!hasAny) return "";
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    try { return btoa(bin); } catch (e) { return ""; }
  }

  function decodeIdMap(b64) {
    var out = {};
    if (!b64 || typeof b64 !== "string") return out;
    try {
      var bin = atob(b64);
      for (var i = 0; i < bin.length; i++) {
        var b = bin.charCodeAt(i);
        if (!b) continue;
        for (var bit = 0; bit < 8; bit++) {
          if (b & (1 << bit)) out[(i << 3) + bit + 1] = true;
        }
      }
    } catch (e) {}
    return out;
  }

  function compactSnapshot(st, savedAt) {
    var copy = JSON.parse(JSON.stringify(st));
    copy._dMask = encodeIdMap(copy.discovered);
    copy._mMask = encodeIdMap(copy.mastered);
    delete copy.discovered;
    delete copy.mastered;
    copy._savedAt = savedAt || formatDateTime(new Date());
    return copy;
  }

  function hydrateSnapshot(raw) {
    if (!raw || !raw.mapId || !raw.party || !raw.party.length) return null;
    var parsed = JSON.parse(JSON.stringify(raw));
    if (parsed._dMask !== undefined) {
      parsed.discovered = decodeIdMap(parsed._dMask);
      delete parsed._dMask;
    } else if (!parsed.discovered) {
      parsed.discovered = {};
    }
    if (parsed._mMask !== undefined) {
      parsed.mastered = decodeIdMap(parsed._mMask);
      delete parsed._mMask;
    } else if (!parsed.mastered) {
      parsed.mastered = {};
    }
    if (!parsed.battleSpeed) parsed.battleSpeed = 1;
    if (!parsed.recruitedSpecies) parsed.recruitedSpecies = {};
    if (parsed.battlesWon === undefined) parsed.battlesWon = 0;
    if (!parsed.visitedZooms) parsed.visitedZooms = ["manabia_town"];
    if (!parsed.orbs) parsed.orbs = { parallel: false, serial: false, unique: false };
    if (parsed.partnerId === undefined) parsed.partnerId = null;
    if (!parsed.castleSeals) parsed.castleSeals = { parallel: false, serial: false, unique: false };
    if (parsed.twinsJoined === undefined) parsed.twinsJoined = false;
    if (parsed.gameCleared === undefined) parsed.gameCleared = false;
    if (!parsed.hiddenClears) parsed.hiddenClears = { d1: false, d2: false, d3: false };
    if (!parsed.achievements) parsed.achievements = {};
    if (parsed.bestStreak === undefined) parsed.bestStreak = 0;
    if (parsed.spiritJoined === undefined) parsed.spiritJoined = false;
    if (!parsed.difficulty || !DIFFICULTIES[parsed.difficulty]) parsed.difficulty = "normal";
    if (parsed.clearedDifficulty === undefined) parsed.clearedDifficulty = null;
    if (parsed.masterBossWins === undefined) parsed.masterBossWins = 0;
    if (!parsed.wagon) parsed.wagon = [];
    if (!parsed.openedChests) parsed.openedChests = {};
    if (!parsed.flags) parsed.flags = {};
    for (var i = 0; i < parsed.party.length; i++) {
      if (parsed.party[i].weapon === undefined) parsed.party[i].weapon = null;
      if (parsed.party[i].armor === undefined) parsed.party[i].armor = null;
      if (parsed.party[i].subject === "技術") parsed.party[i].subject = "情報・技術";
    }
    for (var wi = 0; wi < parsed.wagon.length; wi++) {
      if (parsed.wagon[wi].subject === "技術") parsed.wagon[wi].subject = "情報・技術";
    }
    var _skMap = {"\u30db\u30a4\u30df":"いやし","\u30d9\u30db\u30a4\u30df":"大いやし","\u30d9\u30db\u30de\u30e9\u30fc":"全体いやし","\u30d9\u30db\u30de\u30ba\u30f3":"完全いやし","\u30b6\u30aa\u30e9\u30eb":"めざめの光","\u30e1\u30e9":"ひばな","\u30ae\u30e9":"せんこう","\u30e9\u30a4\u30c7\u30a4\u30f3":"ほしづち","\u30ae\u30ac\u30c7\u30a4\u30f3":"星雷の極み","\u30d0\u30a4\u30ad\u30eb\u30c8":"ちからアップ","\u30b9\u30af\u30eb\u30c8":"まもりアップ"};
    var _itMap = {"\u305b\u304b\u3044\u3058\u3085\u306e\u8449":"めぶきの葉","\u4e0a\u3084\u304f\u305d\u3046":"特上かいふく草","\u3084\u304f\u305d\u3046":"かいふく草","\u3069\u3046\u306e\u3064\u308b\u304e":"青銅の剣","\u306f\u304c\u306d\u306e\u3064\u308b\u304e":"鋼の剣","\u304b\u308f\u306e\u3088\u308d\u3044":"旅人の服","\u3066\u3064\u306e\u3088\u308d\u3044":"鉄の胸当て"};
    var _mnMap = {"\u006b\u006f\u0074\u006f\u0062\u0061\u005f\u0073\u006c\u0069\u006d\u0065":"kotoba_maru","\u006d\u0065\u0074\u0061\u006c\u005f\u0062\u0075\u006e\u0062\u0075\u006b\u0075":"silver_bunbuku","\u006d\u0065\u0074\u0061\u006c\u005f\u006b\u0069\u006e\u0067\u005f\u0062\u0075\u006e\u0062\u0075\u006b\u0075":"swift_bunbuku"};
    function _migUnit(u) {
      if (!u) return;
      if (u.weapon && _itMap[u.weapon]) u.weapon = _itMap[u.weapon];
      if (u.armor && _itMap[u.armor]) u.armor = _itMap[u.armor];
      if (u.monsterId && _mnMap[u.monsterId]) u.monsterId = _mnMap[u.monsterId];
      if (Array.isArray(u.skills)) {
        for (var si = 0; si < u.skills.length; si++) {
          if (_skMap[u.skills[si]]) u.skills[si] = _skMap[u.skills[si]];
        }
      }
    }
    for (var mi = 0; mi < parsed.party.length; mi++) _migUnit(parsed.party[mi]);
    for (var mw = 0; mw < parsed.wagon.length; mw++) _migUnit(parsed.wagon[mw]);
    if (Array.isArray(parsed.items)) {
      for (var ii = 0; ii < parsed.items.length; ii++) {
        var oldIn = parsed.items[ii].name;
        if (_itMap[oldIn]) {
          parsed.items[ii].name = _itMap[oldIn];
          if (ITEM_DEFS[parsed.items[ii].name]) parsed.items[ii].desc = ITEM_DEFS[parsed.items[ii].name].desc;
        }
      }
    }
    if (parsed.recruitedSpecies) {
      for (var rk in _mnMap) {
        if (parsed.recruitedSpecies[rk]) { parsed.recruitedSpecies[_mnMap[rk]] = true; delete parsed.recruitedSpecies[rk]; }
      }
    }
    if (parsed.party[0]) {
      parsed.party[0].isHero = true;
      parsed.party[0].name = sanitizeName(parsed.party[0].name) || "アルト";
      if (!parsed.party[0].skills || parsed.party[0].skills.indexOf("ひばな") === -1) {
        parsed.party[0].skills = ["いやし", "ひばな"];
      }
    }
    return parsed;
  }

  function buildMeta(st, savedAt) {
    var m = window.SL.Maps && window.SL.Maps.get ? window.SL.Maps.get(st.mapId) : null;
    var h = (st.party && st.party[0]) ? st.party[0] : { name: "アルト", lv: 1 };
    var dObj = DIFFICULTIES[st.difficulty] || DIFFICULTIES.normal;
    var mCount = st.mastered ? Object.keys(st.mastered).length : (st.quizSolvedCount || 0);
    return {
      savedAt: savedAt || st._savedAt || formatDateTime(new Date()),
      heroName: sanitizeName(h.name) || "アルト",
      lv: h.lv || 1,
      mapId: st.mapId,
      mapName: m ? m.name : st.mapId,
      chapter: st.chapter || "第1部：芽吹きの章",
      difficulty: dObj.id,
      diffShort: dObj.shortName,
      diffColor: dObj.color,
      masteredCount: mCount,
      partyCount: st.party ? st.party.length : 1,
      wagonCount: st.wagon ? st.wagon.length : 0,
      gold: st.gold || 0,
      gameCleared: !!st.gameCleared
    };
  }

  // ---- Universal Safe Storage (falls back to in-memory store if localStorage is blocked by browser/private mode/file://) ----
  var memStore = {};
  var storageMode = "local";
  (function detectStorage() {
    try {
      var testKey = "__sl_storage_test__";
      window.localStorage.setItem(testKey, "1");
      window.localStorage.removeItem(testKey);
      storageMode = "local";
    } catch (e) {
      storageMode = "memory";
    }
  })();

  function safeGet(key) {
    if (storageMode === "local") {
      try { return window.localStorage.getItem(key); } catch (e) { storageMode = "memory"; }
    }
    return Object.prototype.hasOwnProperty.call(memStore, key) ? memStore[key] : null;
  }
  function safeSet(key, val) {
    memStore[key] = String(val);
    if (storageMode === "local") {
      try { window.localStorage.setItem(key, String(val)); return true; } catch (e) {
        // QuotaExceeded or SecurityError: keep in memory so game never crashes
        return false;
      }
    }
    return true;
  }
  function safeRemove(key) {
    delete memStore[key];
    if (storageMode === "local") {
      try { window.localStorage.removeItem(key); } catch (e) {}
    }
  }

  // ---- 40-Slot Storage Manager ----
  function readMetaArray() {
    var arr = new Array(MAX_SLOTS);
    for (var i = 0; i < MAX_SLOTS; i++) arr[i] = null;
    try {
      var raw = safeGet(SLOT_META_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          for (var j = 0; j < Math.min(MAX_SLOTS, parsed.length); j++) {
            arr[j] = parsed[j] || null;
          }
        }
      }
    } catch (e) {}
    return arr;
  }

  function writeMetaArray(arr) {
    try {
      return safeSet(SLOT_META_KEY, JSON.stringify(arr));
    } catch (e) {
      return false;
    }
  }

  function readSlotRecord(slotNo) {
    if (slotNo < 1 || slotNo > MAX_SLOTS) return null;
    try {
      var raw = safeGet(SLOT_DATA_PREFIX + slotNo);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.current) {
        if (!Array.isArray(parsed.history)) parsed.history = [];
        return parsed;
      }
    } catch (e) {}
    return null;
  }

  function writeSlotRecord(slotNo, rec) {
    try {
      return safeSet(SLOT_DATA_PREFIX + slotNo, JSON.stringify(rec));
    } catch (e) {
      return false;
    }
  }

  function migrateLegacyIfNeeded() {
    try {
      if (safeGet(MIGRATED_KEY)) return;
      var legacyRaw = safeGet(LEGACY_SAVE_KEY);
      if (legacyRaw) {
        var hydrated = hydrateSnapshot(JSON.parse(legacyRaw));
        if (hydrated) {
          var metaArr = readMetaArray();
          if (!metaArr[0]) {
            var nowStr = formatDateTime(new Date());
            var snap = compactSnapshot(hydrated, nowStr);
            var rec = { current: snap, history: [] };
            if (writeSlotRecord(1, rec)) {
              metaArr[0] = { slot: 1, current: buildMeta(hydrated, nowStr), history: [] };
              writeMetaArray(metaArr);
            }
          }
        }
      }
      safeSet(MIGRATED_KEY, "1");
    } catch (e) {}
  }

  function listSlots() {
    migrateLegacyIfNeeded();
    return readMetaArray();
  }

  function countSavedSlots() {
    var arr = listSlots();
    var c = 0;
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].current) c++;
    }
    return c;
  }

  function findFirstEmptySlot() {
    var arr = listSlots();
    for (var i = 0; i < arr.length; i++) {
      if (!arr[i] || !arr[i].current) return i + 1;
    }
    return 1;
  }

  function saveToSlot(slotNo) {
    migrateLegacyIfNeeded();
    var sNo = parseInt(slotNo, 10);
    if (isNaN(sNo) || sNo < 1 || sNo > MAX_SLOTS) sNo = activeSlot || 1;

    var nowStr = formatDateTime(new Date());
    var newSnap = compactSnapshot(state, nowStr);
    var newMeta = buildMeta(state, nowStr);

    var existingRec = readSlotRecord(sNo);
    var metaArr = readMetaArray();
    var existingMeta = metaArr[sNo - 1];

    var newHistory = [];
    var newMetaHistory = [];
    if (existingRec && existingRec.current) {
      newHistory.push(existingRec.current);
      if (Array.isArray(existingRec.history)) {
        for (var i = 0; i < existingRec.history.length && newHistory.length < MAX_HISTORY; i++) {
          newHistory.push(existingRec.history[i]);
        }
      }
      if (existingMeta && existingMeta.current) {
        newMetaHistory.push(existingMeta.current);
        if (Array.isArray(existingMeta.history)) {
          for (var j = 0; j < existingMeta.history.length && newMetaHistory.length < MAX_HISTORY; j++) {
            newMetaHistory.push(existingMeta.history[j]);
          }
        }
      } else {
        for (var k = 0; k < newHistory.length; k++) {
          var hObj = hydrateSnapshot(newHistory[k]);
          if (hObj) newMetaHistory.push(buildMeta(hObj, newHistory[k]._savedAt));
        }
      }
    }

    var rec = { current: newSnap, history: newHistory };
    if (!writeSlotRecord(sNo, rec)) {
      return { ok: false, slot: sNo, reason: "storage_full" };
    }
    metaArr[sNo - 1] = { slot: sNo, current: newMeta, history: newMetaHistory };
    if (!writeMetaArray(metaArr)) {
      return { ok: false, slot: sNo, reason: "meta_write_failed" };
    }

    activeSlot = sNo;
    dirty = false;
    return { ok: true, slot: sNo, historyCount: newHistory.length, savedAt: nowStr };
  }

  function loadFromSlot(slotNo, versionIdx) {
    migrateLegacyIfNeeded();
    var sNo = parseInt(slotNo, 10);
    var vIdx = parseInt(versionIdx || 0, 10);
    var rec = readSlotRecord(sNo);
    if (!rec) return { ok: false };

    var snap = null;
    if (vIdx === 0) snap = rec.current;
    else if (vIdx >= 1 && rec.history && rec.history[vIdx - 1]) snap = rec.history[vIdx - 1];
    if (!snap) return { ok: false };

    var hydrated = hydrateSnapshot(snap);
    if (!hydrated) return { ok: false };

    state = hydrated;
    activeSlot = sNo;
    dirty = false;
    return { ok: true, slot: sNo, versionIdx: vIdx, savedAt: snap._savedAt || "" };
  }

  function deleteSlot(slotNo) {
    migrateLegacyIfNeeded();
    var sNo = parseInt(slotNo, 10);
    if (isNaN(sNo) || sNo < 1 || sNo > MAX_SLOTS) return false;
    try { safeRemove(SLOT_DATA_PREFIX + sNo); } catch (e) {}
    var metaArr = readMetaArray();
    metaArr[sNo - 1] = null;
    writeMetaArray(metaArr);
    if (activeSlot === sNo) dirty = true;
    return true;
  }

  // ---- Gameplay State Helpers ----
  function getEffectiveStats(u) {
    var atk = u.atk || 5;
    var def = u.def || 5;
    var wis = u.wis || 5;
    if (u.weapon && ITEM_DEFS[u.weapon]) {
      atk += ITEM_DEFS[u.weapon].atk || 0;
      def += ITEM_DEFS[u.weapon].def || 0;
      wis += ITEM_DEFS[u.weapon].wis || 0;
    }
    if (u.armor && ITEM_DEFS[u.armor]) {
      atk += ITEM_DEFS[u.armor].atk || 0;
      def += ITEM_DEFS[u.armor].def || 0;
      wis += ITEM_DEFS[u.armor].wis || 0;
    }
    return { atk: atk, def: def, wis: wis };
  }

  function addItem(name, qty, desc) {
    qty = qty || 1;
    dirty = true;
    var defDesc = (ITEM_DEFS[name] && ITEM_DEFS[name].desc) || desc || "冒険に役立つ大切などうぐ。";
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].name === name) {
        state.items[i].qty += qty;
        return;
      }
    }
    state.items.push({ name: name, qty: qty, desc: defDesc });
  }

  function consumeItem(name) {
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].name === name && state.items[i].qty > 0) {
        state.items[i].qty--;
        if (state.items[i].qty <= 0) state.items.splice(i, 1);
        dirty = true;
        return true;
      }
    }
    return false;
  }

  function equipItem(unit, itemName) {
    var def = ITEM_DEFS[itemName];
    if (!def || (def.type !== "weapon" && def.type !== "armor")) return false;
    if (!consumeItem(itemName)) return false;
    var slot = def.type;
    if (unit[slot]) addItem(unit[slot], 1);
    unit[slot] = itemName;
    dirty = true;
    return true;
  }

  function levelUpUnit(u) {
    var msgs = [];
    while (u.exp >= u.nextExp) {
      u.lv++;
      var gHp = 6 + Math.floor(Math.random() * 4);
      var gMp = 3 + Math.floor(Math.random() * 3);
      var gAtk = 2 + (u.lv % 2 === 0 ? 1 : 0);
      var gDef = 2 + (u.lv % 2 === 1 ? 1 : 0);
      var gWis = 2 + (u.lv % 3 === 0 ? 1 : 0);
      var gSpd = 1 + (u.lv % 3 === 1 ? 1 : 0);
      u.maxHp += gHp;
      u.hp = Math.min(u.maxHp, u.hp + gHp);
      u.maxMp += gMp;
      u.mp = Math.min(u.maxMp, u.mp + gMp);
      u.atk += gAtk;
      u.def += gDef;
      u.wis += gWis;
      u.spd += gSpd;
      u.nextExp = Math.floor(u.nextExp * 1.45) + 18;

      if (u.isHero) {
        if (u.lv === 3 && u.skills.indexOf("せんこう") === -1) { u.skills.push("せんこう"); msgs.push(u.name + "は じゅもん「せんこう」を おぼえた！"); }
        if (u.lv === 5 && u.skills.indexOf("大いやし") === -1) { u.skills.push("大いやし"); msgs.push(u.name + "は じゅもん「大いやし」を おぼえた！"); }
        if (u.lv === 7 && u.skills.indexOf("ちからアップ") === -1) { u.skills.push("ちからアップ"); msgs.push(u.name + "は じゅもん「ちからアップ」を おぼえた！"); }
        if (u.lv === 9 && u.skills.indexOf("ほしづち") === -1) { u.skills.push("ほしづち"); msgs.push(u.name + "は じゅもん「ほしづち」を おぼえた！"); }
        if (u.lv === 11 && u.skills.indexOf("全体いやし") === -1) { u.skills.push("全体いやし"); msgs.push(u.name + "は じゅもん「全体いやし」を おぼえた！"); }
        if (u.lv === 13 && u.skills.indexOf("星雷の極み") === -1) { u.skills.push("星雷の極み"); msgs.push(u.name + "は 究極じゅもん「星雷の極み」を おぼえた！"); }
      }
      msgs.unshift(u.name + "は Lv." + u.lv + " にあがった！（HP+" + gHp + " MP+" + gMp + " 攻+" + gAtk + "）");
    }
    return msgs;
  }

  function grantExpAll(expGain) {
    dirty = true;
    var logs = [];
    var all = state.party.concat(state.wagon);
    for (var i = 0; i < all.length; i++) {
      var u = all[i];
      if (u.hp <= 0) continue;
      u.exp += expGain;
      var up = levelUpUnit(u);
      for (var k = 0; k < up.length; k++) logs.push(up[k]);
    }
    return logs;
  }

  function addCustomAlly(ally, preferParty) {
    dirty = true;
    if (state.party.length + state.wagon.length >= 12) {
      if (preferParty) {
        var removed = false;
        for (var r = state.wagon.length - 1; r >= 0; r--) {
          if (!state.wagon[r].isPartner && !state.wagon[r].isChild) {
            state.wagon.splice(r, 1);
            removed = true;
            break;
          }
        }
        if (!removed) return { ok: false, reason: "full" };
      } else {
        return { ok: false, reason: "full" };
      }
    }
    if (preferParty && state.party.length >= 4 && state.wagon.length < 8) {
      var moved = state.party.pop();
      state.wagon.push(moved);
    }
    if (state.party.length < 4) {
      state.party.push(ally);
      return { ok: true, where: "party", ally: ally };
    } else {
      state.wagon.push(ally);
      return { ok: true, where: "wagon", ally: ally };
    }
  }

  function recruitMonster(species) {
    if (state.party.length + state.wagon.length >= 12) return { ok: false, reason: "full" };
    var ally = window.SL.Monsters.createAlly(species);
    state.recruitedSpecies[species.id] = true;
    dirty = true;
    return addCustomAlly(ally, false);
  }

  function moveToWagon(partyIdx) {
    if (partyIdx <= 0 || partyIdx >= state.party.length) return false;
    if (state.party.length <= 1 || state.wagon.length >= 8) return false;
    var u = state.party.splice(partyIdx, 1)[0];
    state.wagon.push(u);
    dirty = true;
    return true;
  }

  function moveToParty(wagonIdx) {
    if (wagonIdx < 0 || wagonIdx >= state.wagon.length) return false;
    if (state.party.length >= 4) return false;
    var u = state.wagon.splice(wagonIdx, 1)[0];
    state.party.push(u);
    dirty = true;
    return true;
  }

  function healAll() {
    var all = state.party.concat(state.wagon);
    for (var i = 0; i < all.length; i++) {
      all[i].hp = all[i].maxHp;
      all[i].mp = all[i].maxMp;
    }
    dirty = true;
  }

  function registerZoom(mapId) {
    if (!ZOOM_POINTS[mapId]) return;
    if (!state.visitedZooms) state.visitedZooms = ["manabia_town"];
    if (state.visitedZooms.indexOf(mapId) === -1) {
      state.visitedZooms.push(mapId);
      dirty = true;
    }
  }

  function countOrbs() {
    var o = state.orbs || {};
    return (o.parallel ? 1 : 0) + (o.serial ? 1 : 0) + (o.unique ? 1 : 0);
  }

  // Run one-time legacy save migration immediately
  migrateLegacyIfNeeded();

  window.SL.State = {
    MAX_SLOTS: MAX_SLOTS,
    getStorageMode: function() { return storageMode; },
    MAX_HISTORY: MAX_HISTORY,
    ITEM_DEFS: ITEM_DEFS,
    ZOOM_POINTS: ZOOM_POINTS,
    DIFFICULTIES: DIFFICULTIES,
    DIFFICULTY_ORDER: DIFFICULTY_ORDER,
    shortDateTime: shortDateTime,
    sanitizeName: sanitizeName,
    getHeroName: function() {
      return (state && state.party && state.party[0] && state.party[0].name) ? state.party[0].name : "アルト";
    },
    setHeroName: function(newName) {
      var clean = sanitizeName(newName);
      if (!clean) return false;
      if (state && state.party && state.party[0]) {
        state.party[0].name = clean;
        dirty = true;
        return true;
      }
      return false;
    },
    getActiveSlot: function() { return activeSlot; },
    setActiveSlot: function(sNo) {
      var n = parseInt(sNo, 10);
      if (n >= 1 && n <= MAX_SLOTS) activeSlot = n;
    },
    isDirty: function() { return dirty; },
    markDirty: function() { dirty = true; },
    clearDirty: function() { dirty = false; },
    getDifficultyId: function() {
      return (state && DIFFICULTIES[state.difficulty]) ? state.difficulty : "normal";
    },
    getDifficulty: function(id) {
      var key = id || this.getDifficultyId();
      return DIFFICULTIES[key] || DIFFICULTIES.normal;
    },
    setDifficulty: function(id) {
      if (!DIFFICULTIES[id]) return false;
      state.difficulty = id;
      dirty = true;
      return true;
    },
    recordClearDifficulty: function() {
      var cur = this.getDifficulty();
      var prev = state.clearedDifficulty ? DIFFICULTIES[state.clearedDifficulty] : null;
      if (!prev || cur.rank > prev.rank) {
        state.clearedDifficulty = cur.id;
      }
      dirty = true;
      return state.clearedDifficulty;
    },
    get: function() { return state; },
    reset: function(heroName) {
      state = defaultState(heroName || "アルト");
      activeSlot = findFirstEmptySlot();
      dirty = true;
      return state;
    },
    getEffectiveStats: getEffectiveStats,
    addItem: addItem,
    consumeItem: consumeItem,
    equipItem: equipItem,
    addGold: function(amount) { state.gold = Math.max(0, state.gold + amount); dirty = true; },
    setFlag: function(key, val) { state.flags[key] = val === undefined ? true : val; dirty = true; },
    hasFlag: function(key) { return !!state.flags[key]; },
    isChestOpen: function(id) { return !!state.openedChests[id]; },
    openChest: function(id) { state.openedChests[id] = true; dirty = true; },
    healAll: healAll,
    grantExpAll: grantExpAll,
    addCustomAlly: addCustomAlly,
    recruitMonster: recruitMonster,
    moveToWagon: moveToWagon,
    moveToParty: moveToParty,
    registerZoom: registerZoom,
    countOrbs: countOrbs,
    cycleBattleSpeed: function() {
      state.battleSpeed = state.battleSpeed === 1 ? 2 : (state.battleSpeed === 2 ? 3 : 1);
      dirty = true;
      return state.battleSpeed;
    },
    discover: function(id) {
      if (!id) return false;
      var isNew = !state.discovered[id];
      state.discovered[id] = true;
      if (isNew) dirty = true;
      return isNew;
    },
    master: function(id) {
      if (!id) return false;
      state.discovered[id] = true;
      var isNew = !state.mastered[id];
      state.mastered[id] = true;
      if (isNew) {
        state.quizSolvedCount = Object.keys(state.mastered).length;
        grantExpAll(8);
      }
      dirty = true;
      return isNew;
    },
    countDiscovered: function() { return Object.keys(state.discovered).length; },
    countMastered: function() { return Object.keys(state.mastered).length; },
    countRecruited: function() { return Object.keys(state.recruitedSpecies || {}).length; },
    listSlots: listSlots,
    countSavedSlots: countSavedSlots,
    findFirstEmptySlot: findFirstEmptySlot,
    hasSave: function() { return countSavedSlots() > 0; },
    hasAnySave: function() { return countSavedSlots() > 0; },
    saveToSlot: saveToSlot,
    loadFromSlot: loadFromSlot,
    deleteSlot: deleteSlot,
    save: function(slotNo) {
      var res = saveToSlot(slotNo || activeSlot || findFirstEmptySlot());
      return res.ok;
    },
    load: function(slotNo, versionIdx) {
      if (slotNo) {
        return loadFromSlot(slotNo, versionIdx || 0).ok;
      }
      var arr = listSlots();
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] && arr[i].current) return loadFromSlot(i + 1, 0).ok;
      }
      return false;
    },
    exportJSON: function() {
      try { return JSON.stringify(compactSnapshot(state)); } catch (e) { return ""; }
    },
    importJSON: function(jsonStr, targetSlot) {
      try {
        var parsed = JSON.parse(jsonStr);
        var hydrated = hydrateSnapshot(parsed);
        if (!hydrated) return false;
        state = hydrated;
        var sNo = targetSlot || activeSlot || findFirstEmptySlot();
        var res = saveToSlot(sNo);
        return res.ok;
      } catch (e) { return false; }
    }
  };
})();
