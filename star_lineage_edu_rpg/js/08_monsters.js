(function() {
  window.SL = window.SL || {};

  var SKILLS = {
    "いやし":         { mp: 3,  type: "heal_one", power: 34, desc: "味方1人のHPを回復" },
    "大いやし":       { mp: 6,  type: "heal_one", power: 82, desc: "味方1人のHPを大きく回復" },
    "いやしの調べ":   { mp: 7,  type: "heal_all", power: 40, desc: "味方全員のHPを回復" },
    "えいよう満点":   { mp: 9,  type: "heal_all", power: 68, desc: "味方全員のHPを大きく回復" },
    "全体いやし":     { mp: 12, type: "heal_all", power: 95, desc: "味方全員のHPを特大回復" },
    "めざめの光":       { mp: 10, type: "revive",   power: 0.6, desc: "倒れた味方1人を復活させる" },
    "ひばな":           { mp: 3,  type: "magic",    power: 18, desc: "炎の魔法で単体攻撃" },
    "せんこう":           { mp: 5,  type: "magic",    power: 30, desc: "閃光魔法で強攻撃" },
    "ほしづち":     { mp: 8,  type: "magic",    power: 52, desc: "星渡りの雷撃を落とす" },
    "統合の光":       { mp: 10, type: "magic",    power: 68, desc: "全12教科領域の知恵を束ねた極大光線" },
    "ことだま":       { mp: 4,  type: "magic",    power: 26, desc: "言葉の力で貫く魔法" },
    "わりあい斬り":   { mp: 4,  type: "phys",     mult: 1.65, desc: "弱点の割合を突く強打" },
    "スピーチ波":     { mp: 4,  type: "magic",    power: 27, desc: "響く音声の衝撃波" },
    "ちけい砕き":     { mp: 4,  type: "phys",     mult: 1.75, desc: "大地を揺らす一撃" },
    "でんりゅう":     { mp: 5,  type: "magic",    power: 34, desc: "オームの電撃を放つ" },
    "いろどり閃光":   { mp: 4,  type: "magic",    power: 28, desc: "まばゆい色彩の光" },
    "れんぞくキック": { mp: 4,  type: "phys",     mult: 1.85, desc: "素早い連続蹴り" },
    "アルゴリズム斬り":{ mp: 5, type: "phys",     mult: 1.95, desc: "最適解の精密斬撃" },
    "ちからアップ":     { mp: 5,  type: "buff_atk", power: 1.45, desc: "味方全員の攻撃力を上げる" },
    "まもりアップ":       { mp: 4,  type: "buff_def", power: 1.4,  desc: "味方全員の守備力を上げる" },
    "星雷の極み":     { mp: 14, type: "magic",    power: 96,   desc: "三代の絆が呼ぶ究極の雷撃" },
    "星渡りの極光":   { mp: 15, type: "magic",    power: 112,  desc: "全12教科領域の知恵を放つ最終奥義" },
    "完全いやし":     { mp: 18, type: "heal_full_all", power: 999, desc: "味方全員のHPを完全回復する" },
    "アストラルノヴァ":{ mp: 20, type: "magic",         power: 155, desc: "星海の極限エネルギーで敵を貫く神域魔法" },
    "星海の祈り":     { mp: 22, type: "heal_revive_all", power: 999, desc: "倒れた仲間も蘇生し全員のHPを完全回復" }
  };

  var SPECIES = [
    // --- Phase 1-2 Monsters (11 Subjects + Rare + Shrine Boss) ---
    {
      id: "kotoba_maru", name: "コトバまる", nick: "コトン",
      subject: "国語", pattern: "並行パターン", shape: "starblob",
      c1: "#3b82f6", c2: "#93c5fd", c3: "#fde047",
      hp: 26, mp: 10, atk: 8, def: 5, wis: 11, spd: 8,
      exp: 9, gold: 12, recruitRate: 0.42,
      skills: ["ことだま", "いやし"],
      zones: ["field_start"]
    },
    {
      id: "kazu_bomb", name: "カズボム", nick: "カズン",
      subject: "算数・数学", pattern: "並列パターン", shape: "orb",
      c1: "#0ea5e9", c2: "#bae6fd", c3: "#f97316",
      hp: 30, mp: 8, atk: 11, def: 6, wis: 10, spd: 7,
      exp: 11, gold: 15, recruitRate: 0.38,
      skills: ["わりあい斬り", "せんこう"],
      zones: ["field_start"]
    },
    {
      id: "alpha_bat", name: "アルファバット", nick: "アルフ",
      subject: "外国語・英語", pattern: "並行パターン", shape: "bat",
      c1: "#8b5cf6", c2: "#ddd6fe", c3: "#fde047",
      hp: 24, mp: 12, atk: 9, def: 5, wis: 12, spd: 13,
      exp: 10, gold: 14, recruitRate: 0.40,
      skills: ["スピーチ波", "いやし"],
      zones: ["field_start"]
    },
    {
      id: "mebae_koro", name: "めばえコロポ", nick: "メバエ",
      subject: "生活", pattern: "独自パターン", shape: "sprout",
      c1: "#84cc16", c2: "#d9f99d", c3: "#facc15",
      hp: 28, mp: 14, atk: 7, def: 6, wis: 10, spd: 9,
      exp: 9, gold: 13, recruitRate: 0.48,
      skills: ["いやし", "いやしの調べ"],
      zones: ["field_start"]
    },
    {
      id: "melody_bird", name: "メロディバード", nick: "メロリ",
      subject: "音楽", pattern: "並行パターン", shape: "bird",
      c1: "#6366f1", c2: "#c7d2fe", c3: "#f472b6",
      hp: 29, mp: 16, atk: 9, def: 6, wis: 13, spd: 14,
      exp: 13, gold: 18, recruitRate: 0.36,
      skills: ["いやしの調べ", "ちからアップ"],
      zones: ["field_start", "shrine_wisdom"]
    },
    {
      id: "sporty_wolf", name: "スポーティウルフ", nick: "ダッシュ",
      subject: "体育・保健体育", pattern: "独自パターン", shape: "wolf",
      c1: "#22c55e", c2: "#bbf7d0", c3: "#ef4444",
      hp: 36, mp: 10, atk: 13, def: 7, wis: 8, spd: 15,
      exp: 15, gold: 20, recruitRate: 0.34,
      skills: ["れんぞくキック", "ちからアップ"],
      zones: ["field_start", "shrine_wisdom"]
    },
    {
      id: "chizu_golem", name: "チズゴーレム", nick: "アトラス",
      subject: "社会", pattern: "並列パターン", shape: "golem",
      c1: "#d97706", c2: "#fde68a", c3: "#38bdf8",
      hp: 52, mp: 10, atk: 15, def: 13, wis: 9, spd: 5,
      exp: 22, gold: 28, recruitRate: 0.30,
      skills: ["ちけい砕き", "まもりアップ"],
      zones: ["shrine_wisdom", "continent_main"]
    },
    {
      id: "flask_spirit", name: "フラスコ精霊", nick: "ラボリン",
      subject: "理科", pattern: "並列パターン", shape: "flask",
      c1: "#14b8a6", c2: "#99f6e4", c3: "#fde047",
      hp: 40, mp: 20, atk: 11, def: 8, wis: 16, spd: 11,
      exp: 24, gold: 30, recruitRate: 0.32,
      skills: ["でんりゅう", "大いやし"],
      zones: ["shrine_wisdom", "continent_main"]
    },
    {
      id: "palette_mimic", name: "パレット精", nick: "パレト",
      subject: "図画工作・美術", pattern: "並行パターン", shape: "palette",
      c1: "#ec4899", c2: "#fbcfe8", c3: "#facc15",
      hp: 38, mp: 18, atk: 12, def: 8, wis: 15, spd: 12,
      exp: 21, gold: 26, recruitRate: 0.33,
      skills: ["いろどり閃光", "大いやし"],
      zones: ["shrine_wisdom", "continent_main"]
    },
    {
      id: "gear_knight", name: "ギアナイト", nick: "クロノ",
      subject: "情報・技術", pattern: "独自パターン", shape: "knight",
      c1: "#64748b", c2: "#cbd5e1", c3: "#38bdf8",
      hp: 48, mp: 12, atk: 16, def: 12, wis: 12, spd: 10,
      exp: 26, gold: 34, recruitRate: 0.28,
      skills: ["アルゴリズム斬り", "まもりアップ"],
      zones: ["shrine_wisdom", "continent_main"]
    },
    {
      id: "apron_mage", name: "エプロンマージ", nick: "クック",
      subject: "家庭", pattern: "独自パターン", shape: "mage",
      c1: "#f43f5e", c2: "#fecdd3", c3: "#fef08a",
      hp: 42, mp: 22, atk: 10, def: 9, wis: 15, spd: 10,
      exp: 23, gold: 29, recruitRate: 0.34,
      skills: ["えいよう満点", "ひばな"],
      zones: ["shrine_wisdom", "continent_main"]
    },
    {
      id: "silver_bunbuku", name: "しろがねぶんぶく", nick: "ギンジ",
      subject: "算数・数学", pattern: "並列パターン", shape: "starblob",
      c1: "#cbd5e1", c2: "#f8fafc", c3: "#38bdf8",
      hp: 18, mp: 20, atk: 10, def: 22, wis: 18, spd: 20,
      exp: 95, gold: 80, recruitRate: 0.22,
      rare: true,
      skills: ["せんこう", "まもりアップ"],
      zones: ["shrine_wisdom", "continent_main"]
    },
    // --- Phase 3: Continent & 3-Tower Monsters ---
    {
      id: "kotodama_dragon", name: "コトダマ竜", nick: "ドラゴト",
      subject: "国語", pattern: "並行パターン", shape: "dragon",
      c1: "#2563eb", c2: "#93c5fd", c3: "#fde047",
      hp: 76, mp: 24, atk: 23, def: 14, wis: 20, spd: 13,
      exp: 44, gold: 52, recruitRate: 0.26,
      skills: ["ことだま", "ほしづち"],
      zones: ["continent_main", "tower_parallel"]
    },
    {
      id: "chroma_phoenix", name: "クロマフェニックス", nick: "クロマ",
      subject: "図画工作・美術", pattern: "並行パターン", shape: "phoenix",
      c1: "#ec4899", c2: "#fde047", c3: "#38bdf8",
      hp: 68, mp: 28, atk: 20, def: 12, wis: 24, spd: 17,
      exp: 46, gold: 56, recruitRate: 0.25,
      skills: ["いろどり閃光", "めざめの光"],
      zones: ["tower_parallel"]
    },
    {
      id: "symphony_angel", name: "シンフォニア", nick: "ソナタ",
      subject: "音楽", pattern: "並行パターン", shape: "bird",
      c1: "#6366f1", c2: "#fef08a", c3: "#38bdf8",
      hp: 64, mp: 32, atk: 18, def: 13, wis: 23, spd: 16,
      exp: 42, gold: 50, recruitRate: 0.28,
      skills: ["全体いやし", "ちからアップ"],
      zones: ["tower_parallel"]
    },
    {
      id: "global_griffin", name: "グローバルグリフォン", nick: "グリン",
      subject: "外国語・英語", pattern: "並行パターン", shape: "phoenix",
      c1: "#7c3aed", c2: "#ddd6fe", c3: "#fbbf24",
      hp: 72, mp: 22, atk: 22, def: 14, wis: 20, spd: 18,
      exp: 45, gold: 54, recruitRate: 0.26,
      skills: ["スピーチ波", "ほしづち"],
      zones: ["continent_main", "tower_parallel"]
    },
    {
      id: "fractal_knight", name: "フラクタル騎士", nick: "パイ",
      subject: "算数・数学", pattern: "並列パターン", shape: "knight",
      c1: "#0284c7", c2: "#bae6fd", c3: "#fde047",
      hp: 82, mp: 20, atk: 25, def: 17, wis: 18, spd: 14,
      exp: 48, gold: 58, recruitRate: 0.25,
      skills: ["わりあい斬り", "まもりアップ"],
      zones: ["continent_main", "tower_serial"]
    },
    {
      id: "chronicle_titan", name: "クロニクル巨人", nick: "レキシ",
      subject: "社会", pattern: "並列パターン", shape: "golem",
      c1: "#b45309", c2: "#fde68a", c3: "#ef4444",
      hp: 94, mp: 18, atk: 26, def: 18, wis: 15, spd: 9,
      exp: 50, gold: 62, recruitRate: 0.24,
      skills: ["ちけい砕き", "ちからアップ"],
      zones: ["tower_serial"]
    },
    {
      id: "quantum_wyrm", name: "クォンタム竜", nick: "クォン",
      subject: "理科", pattern: "並列パターン", shape: "dragon",
      c1: "#0d9488", c2: "#99f6e4", c3: "#facc15",
      hp: 80, mp: 30, atk: 22, def: 15, wis: 25, spd: 15,
      exp: 52, gold: 64, recruitRate: 0.24,
      skills: ["でんりゅう", "統合の光"],
      zones: ["tower_serial"]
    },
    {
      id: "olympia_lion", name: "オリンピア獅子", nick: "レオ",
      subject: "体育・保健体育", pattern: "独自パターン", shape: "wolf",
      c1: "#16a34a", c2: "#fde047", c3: "#ef4444",
      hp: 88, mp: 18, atk: 27, def: 15, wis: 13, spd: 19,
      exp: 49, gold: 58, recruitRate: 0.25,
      skills: ["れんぞくキック", "ちからアップ"],
      zones: ["continent_main", "tower_unique"]
    },
    {
      id: "cyber_golem", name: "サイバーゴーレム", nick: "ロジック",
      subject: "情報・技術", pattern: "独自パターン", shape: "knight",
      c1: "#334155", c2: "#38bdf8", c3: "#22c55e",
      hp: 92, mp: 22, atk: 25, def: 20, wis: 19, spd: 12,
      exp: 52, gold: 65, recruitRate: 0.23,
      skills: ["アルゴリズム斬り", "まもりアップ"],
      zones: ["tower_unique"]
    },
    {
      id: "gourmet_valkyrie", name: "グルメ戦乙女", nick: "ミール",
      subject: "家庭", pattern: "独自パターン", shape: "mage",
      c1: "#e11d48", c2: "#fecdd3", c3: "#fde047",
      hp: 78, mp: 34, atk: 20, def: 15, wis: 23, spd: 15,
      exp: 48, gold: 60, recruitRate: 0.26,
      skills: ["えいよう満点", "めざめの光"],
      zones: ["tower_unique"]
    },
    {
      id: "swift_bunbuku", name: "はやぶさぶんぶく", nick: "ハヤテ",
      subject: "理科", pattern: "並列パターン", shape: "starblob",
      c1: "#94a3b8", c2: "#ffffff", c3: "#fde047",
      hp: 26, mp: 30, atk: 16, def: 32, wis: 24, spd: 26,
      exp: 260, gold: 180, recruitRate: 0.18,
      rare: true,
      skills: ["ほしづち", "まもりアップ"],
      zones: ["tower_parallel", "tower_serial", "tower_unique"]
    },

    {
      id: "bit_pipo", name: "ビットピポ", nick: "ピポ",
      subject: "情報（小・探究）", pattern: "独自パターン", shape: "orb",
      c1: "#06b6d4", c2: "#a5f3fc", c3: "#fde047",
      hp: 32, mp: 16, atk: 10, def: 7, wis: 15, spd: 13,
      exp: 14, gold: 18, recruitRate: 0.42,
      skills: ["でんりゅう", "いやし"],
      zones: ["field_start", "shrine_wisdom"]
    },
    {
      id: "net_owl", name: "ネットフクロウ", nick: "リンク",
      subject: "情報（小・探究）", pattern: "独自パターン", shape: "bird",
      c1: "#0891b2", c2: "#67e8f9", c3: "#facc15",
      hp: 74, mp: 30, atk: 21, def: 15, wis: 25, spd: 18,
      exp: 48, gold: 58, recruitRate: 0.28,
      skills: ["アルゴリズム斬り", "大いやし"],
      zones: ["continent_main", "tower_unique"]
    },
    {
      id: "synergy_dragon", name: "統合機龍シナジー", nick: "シナジー",
      subject: "情報・技術", pattern: "独自パターン", shape: "dragon",
      c1: "#334155", c2: "#06b6d4", c3: "#fde047",
      hp: 250, mp: 68, atk: 55, def: 36, wis: 48, spd: 25,
      exp: 225, gold: 260, recruitRate: 0.20,
      skills: ["アルゴリズム斬り", "アストラルノヴァ", "まもりアップ"],
      zones: ["demon_castle_1f", "hidden_dungeon_3"]
    },

    // --- Bosses ---
    {
      id: "boss_bundan_guardian", name: "ブンダンガーディアン", nick: "ガーディアン",
      subject: "理科", pattern: "並列パターン", shape: "boss",
      c1: "#991b1b", c2: "#f59e0b", c3: "#38bdf8",
      hp: 145, mp: 40, atk: 19, def: 10, wis: 16, spd: 11,
      exp: 120, gold: 250, recruitRate: 0,
      isBoss: true,
      skills: ["せんこう", "ちけい砕き", "でんりゅう"],
      zones: []
    },
    {
      id: "boss_hakushi", name: "ハクシの幻影（青の塔ボス）", nick: "ハクシ",
      subject: "国語", pattern: "並行パターン", shape: "boss",
      c1: "#1d4ed8", c2: "#a855f7", c3: "#fef08a",
      hp: 260, mp: 80, atk: 29, def: 15, wis: 26, spd: 16,
      exp: 240, gold: 420, recruitRate: 0,
      isBoss: true,
      skills: ["ことだま", "いろどり閃光", "ほしづち"],
      zones: []
    },
    {
      id: "boss_mujun", name: "ムジュン機神（緑の塔ボス）", nick: "ムジュン",
      subject: "算数・数学", pattern: "並列パターン", shape: "boss",
      c1: "#047857", c2: "#38bdf8", c3: "#fbbf24",
      hp: 290, mp: 80, atk: 31, def: 18, wis: 25, spd: 14,
      exp: 260, gold: 450, recruitRate: 0,
      isBoss: true,
      skills: ["わりあい斬り", "でんりゅう", "統合の光"],
      zones: []
    },
    {
      id: "boss_taida", name: "タイダ巨人（黄の塔ボス）", nick: "タイダ",
      subject: "体育・保健体育", pattern: "独自パターン", shape: "boss",
      c1: "#b45309", c2: "#ef4444", c3: "#fde047",
      hp: 320, mp: 60, atk: 34, def: 16, wis: 20, spd: 15,
      exp: 260, gold: 450, recruitRate: 0,
      isBoss: true,
      skills: ["れんぞくキック", "アルゴリズム斬り", "ちけい砕き"],
      zones: []
    },
    // --- Phase 4: Demon Castle Monsters & Rare ---
    {
      id: "void_librarian", name: "虚無の書庫番", nick: "ライブラ",
      subject: "国語", pattern: "並行パターン", shape: "mage",
      c1: "#4c1d95", c2: "#c4b5fd", c3: "#fde047",
      hp: 115, mp: 40, atk: 31, def: 19, wis: 30, spd: 18,
      exp: 78, gold: 95, recruitRate: 0.24,
      skills: ["ことだま", "星雷の極み"],
      zones: ["demon_castle_1f"]
    },
    {
      id: "paradox_emperor", name: "パラドクス皇帝", nick: "ゼロス",
      subject: "算数・数学", pattern: "並列パターン", shape: "knight",
      c1: "#0f766e", c2: "#5eead4", c3: "#f43f5e",
      hp: 130, mp: 35, atk: 35, def: 24, wis: 26, spd: 16,
      exp: 86, gold: 110, recruitRate: 0.22,
      skills: ["わりあい斬り", "統合の光"],
      zones: ["demon_castle_1f"]
    },
    {
      id: "eclipse_seraph", name: "エクリプス天使", nick: "セラフ",
      subject: "外国語・英語", pattern: "並行パターン", shape: "phoenix",
      c1: "#6d28d9", c2: "#f472b6", c3: "#fef08a",
      hp: 118, mp: 45, atk: 30, def: 20, wis: 32, spd: 22,
      exp: 82, gold: 102, recruitRate: 0.23,
      skills: ["スピーチ波", "全体いやし"],
      zones: ["demon_castle_1f"]
    },
    {
      id: "cosmos_dragon", name: "コスモス竜", nick: "コスモ",
      subject: "理科", pattern: "並列パターン", shape: "dragon",
      c1: "#0369a1", c2: "#38bdf8", c3: "#fde047",
      hp: 140, mp: 40, atk: 36, def: 22, wis: 31, spd: 19,
      exp: 92, gold: 120, recruitRate: 0.20,
      skills: ["でんりゅう", "星渡りの極光"],
      zones: ["demon_castle_1f"]
    },
    {
      id: "craft_overlord", name: "クラフト覇王", nick: "マスター",
      subject: "情報・技術", pattern: "独自パターン", shape: "golem",
      c1: "#b45309", c2: "#fbbf24", c3: "#38bdf8",
      hp: 148, mp: 30, atk: 38, def: 25, wis: 22, spd: 14,
      exp: 90, gold: 115, recruitRate: 0.21,
      skills: ["アルゴリズム斬り", "ちからアップ"],
      zones: ["demon_castle_1f"]
    },
    {
      id: "platinum_bunbuku", name: "プラチナぶんぶく", nick: "プラチナ",
      subject: "社会", pattern: "並列パターン", shape: "starblob",
      c1: "#e2e8f0", c2: "#ffffff", c3: "#f472b6",
      hp: 34, mp: 50, atk: 24, def: 44, wis: 30, spd: 32,
      exp: 650, gold: 450, recruitRate: 0.16,
      rare: true,
      skills: ["星雷の極み", "完全いやし"],
      zones: ["demon_castle_1f"]
    },
    // --- Phase 4: Demon Castle 3 Seal Generals ---
    {
      id: "boss_seal_parallel", name: "暗記の魔将（並行の封印）", nick: "魔将A",
      subject: "音楽", pattern: "並行パターン", shape: "boss",
      c1: "#312e81", c2: "#818cf8", c3: "#f43f5e",
      hp: 330, mp: 90, atk: 36, def: 20, wis: 30, spd: 18,
      exp: 320, gold: 480, recruitRate: 0,
      isBoss: true,
      skills: ["いろどり閃光", "ほしづち", "ことだま"],
      zones: []
    },
    {
      id: "boss_seal_serial", name: "孤立の魔将（並列の封印）", nick: "魔将B",
      subject: "社会", pattern: "並列パターン", shape: "boss",
      c1: "#064e3b", c2: "#34d399", c3: "#fbbf24",
      hp: 360, mp: 90, atk: 38, def: 23, wis: 30, spd: 16,
      exp: 340, gold: 500, recruitRate: 0,
      isBoss: true,
      skills: ["ちけい砕き", "でんりゅう", "統合の光"],
      zones: []
    },
    {
      id: "boss_seal_unique", name: "受動の魔将（独自の封印）", nick: "魔将C",
      subject: "家庭", pattern: "独自パターン", shape: "boss",
      c1: "#7c2d12", c2: "#fb923c", c3: "#fde047",
      hp: 380, mp: 80, atk: 40, def: 22, wis: 26, spd: 17,
      exp: 350, gold: 520, recruitRate: 0,
      isBoss: true,
      skills: ["アルゴリズム斬り", "れんぞくキック", "星雷の極み"],
      zones: []
    },
    // --- Phase 4: FINAL BOSS (2 Forms!) ---
    {
      id: "boss_xeno_1", name: "分断の魔王 ゼノ・ブンダン", nick: "ゼノ",
      subject: "国語", pattern: "全12教科領域", shape: "demon_lord",
      c1: "#581c87", c2: "#dc2626", c3: "#facc15",
      hp: 460, mp: 150, atk: 42, def: 23, wis: 35, spd: 20,
      exp: 500, gold: 800, recruitRate: 0,
      isBoss: true, isLastBoss: true, allSubjects: true,
      skills: ["統合の光", "星雷の極み", "アルゴリズム斬り"],
      zones: []
    },
    {
      id: "boss_xeno_2", name: "真・完全分断体 ゼノ・オメガ", nick: "オメガ",
      subject: "理科", pattern: "全12教科領域", shape: "omega_boss",
      c1: "#1e1b4b", c2: "#ec4899", c3: "#38bdf8",
      hp: 640, mp: 250, atk: 47, def: 25, wis: 40, spd: 22,
      exp: 1200, gold: 2000, recruitRate: 0,
      isBoss: true, isLastBoss: true, allSubjects: true,
      skills: ["星渡りの極光", "星雷の極み", "ちけい砕き", "統合の光"],
      zones: []
    },
    // --- Phase 5: Hidden Dungeon Monsters & Ultra Rare ---
    {
      id: "akashic_muse", name: "アカシックミューズ", nick: "ミューズ",
      subject: "音楽", pattern: "並行パターン", shape: "phoenix",
      c1: "#2563eb", c2: "#38bdf8", c3: "#fef08a",
      hp: 195, mp: 65, atk: 44, def: 28, wis: 46, spd: 26,
      exp: 165, gold: 190, recruitRate: 0.20,
      skills: ["星渡りの極光", "完全いやし"],
      zones: ["hidden_dungeon_1"]
    },
    {
      id: "epic_wyvern", name: "叙事詩ワイバーン", nick: "エピック",
      subject: "国語", pattern: "並行パターン", shape: "dragon",
      c1: "#4f46e5", c2: "#a5b4fc", c3: "#f472b6",
      hp: 215, mp: 55, atk: 49, def: 30, wis: 40, spd: 24,
      exp: 175, gold: 205, recruitRate: 0.19,
      skills: ["ことだま", "アストラルノヴァ"],
      zones: ["hidden_dungeon_1"]
    },
    {
      id: "eureka_golem", name: "エウレーカ機兵", nick: "エウレカ",
      subject: "理科", pattern: "並列パターン", shape: "knight",
      c1: "#059669", c2: "#6ee7b7", c3: "#fde047",
      hp: 240, mp: 60, atk: 52, def: 35, wis: 44, spd: 22,
      exp: 190, gold: 220, recruitRate: 0.19,
      skills: ["でんりゅう", "アストラルノヴァ"],
      zones: ["hidden_dungeon_2"]
    },
    {
      id: "theorem_dragon", name: "定理の古龍", nick: "セオレム",
      subject: "算数・数学", pattern: "並列パターン", shape: "dragon",
      c1: "#0284c7", c2: "#7dd3fc", c3: "#facc15",
      hp: 255, mp: 55, atk: 54, def: 34, wis: 45, spd: 23,
      exp: 200, gold: 235, recruitRate: 0.18,
      skills: ["わりあい斬り", "星雷の極み"],
      zones: ["hidden_dungeon_2"]
    },
    {
      id: "genesis_valkyrie", name: "創世の匠乙女", nick: "アルテ",
      subject: "情報・技術", pattern: "独自パターン", shape: "mage",
      c1: "#d97706", c2: "#fde68a", c3: "#38bdf8",
      hp: 245, mp: 70, atk: 53, def: 33, wis: 46, spd: 26,
      exp: 215, gold: 250, recruitRate: 0.18,
      skills: ["アルゴリズム斬り", "星海の祈り"],
      zones: ["hidden_dungeon_3"]
    },
    {
      id: "diamond_bunbuku", name: "ダイヤモンドぶんぶく", nick: "ダイヤン",
      subject: "理科", pattern: "全12教科領域", shape: "starblob",
      c1: "#38bdf8", c2: "#ffffff", c3: "#fde047",
      hp: 46, mp: 80, atk: 34, def: 62, wis: 45, spd: 40,
      exp: 1500, gold: 1000, recruitRate: 0.16,
      rare: true,
      skills: ["アストラルノヴァ", "完全いやし"],
      zones: ["hidden_dungeon_1", "hidden_dungeon_2", "hidden_dungeon_3"]
    },
    // --- Phase 5: 3 HIDDEN DUNGEON SUPERBOSSES ---
    {
      id: "sboss_akashic", name: "蒼穹の言霊神 アカシック", nick: "アカシック",
      subject: "国語", pattern: "並行パターン", shape: "super_akashic",
      c1: "#1d4ed8", c2: "#38bdf8", c3: "#fef08a",
      hp: 920, mp: 300, atk: 55, def: 31, wis: 52, spd: 25,
      exp: 1600, gold: 2200, recruitRate: 0,
      isBoss: true, isSuperBoss: true,
      skills: ["ことだま", "いろどり閃光", "星渡りの極光", "アストラルノヴァ"],
      zones: []
    },
    {
      id: "sboss_eureka", name: "真理機神 エウレーカ", nick: "エウレーカ",
      subject: "算数・数学", pattern: "並列パターン", shape: "super_eureka",
      c1: "#047857", c2: "#34d399", c3: "#facc15",
      hp: 1050, mp: 320, atk: 58, def: 35, wis: 54, spd: 24,
      exp: 1800, gold: 2500, recruitRate: 0,
      isBoss: true, isSuperBoss: true,
      skills: ["わりあい斬り", "でんりゅう", "統合の光", "アストラルノヴァ"],
      zones: []
    },
    {
      id: "sboss_arcadia", name: "創世の星龍 アルカディア", nick: "アルカディア",
      subject: "理科", pattern: "全12教科領域", shape: "super_arcadia",
      c1: "#9333ea", c2: "#f59e0b", c3: "#38bdf8",
      hp: 1450, mp: 500, atk: 64, def: 36, wis: 60, spd: 28,
      exp: 3500, gold: 5000, recruitRate: 0,
      isBoss: true, isLastBoss: true, isSuperBoss: true, allSubjects: true,
      skills: ["星渡りの極光", "アストラルノヴァ", "星雷の極み", "アルゴリズム斬り"],
      zones: []
    }
  ];

  var byId = {};
  for (var i = 0; i < SPECIES.length; i++) byId[SPECIES[i].id] = SPECIES[i];

  function pickForZone(zoneId) {
    var pool = [];
    for (var i = 0; i < SPECIES.length; i++) {
      var sp = SPECIES[i];
      if (sp.zones && sp.zones.indexOf(zoneId) !== -1) {
        if (sp.rare) {
          if (Math.random() < 0.13) return sp;
        } else {
          pool.push(sp);
        }
      }
    }
    if (pool.length === 0) return SPECIES[0];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function createEnemy(species) {
    var d = window.SL.State ? window.SL.State.getDifficulty() : { hpMult: 1, atkMult: 1, defMult: 1, expMult: 1, goldMult: 1, id: "normal" };
    // Keep rare low-HP spirits' HP crisp while scaling everything else smoothly
    var scaledHp = species.rare
      ? Math.max(8, Math.round(species.hp * (d.id === "easy" ? 0.85 : 1.0)))
      : Math.max(10, Math.round(species.hp * d.hpMult));
    var scaledAtk = Math.max(4, Math.round(species.atk * d.atkMult));
    var scaledDef = species.rare ? species.def : Math.max(2, Math.round(species.def * d.defMult));
    var scaledExp = Math.max(1, Math.round(species.exp * d.expMult));
    var scaledGold = Math.max(1, Math.round(species.gold * d.goldMult));
    return {
      species: species,
      id: species.id,
      name: species.name,
      subject: species.subject,
      pattern: species.pattern,
      hp: scaledHp,
      maxHp: scaledHp,
      mp: species.mp,
      atk: scaledAtk,
      def: scaledDef,
      wis: Math.max(4, Math.round(species.wis * d.atkMult)),
      spd: species.spd,
      exp: scaledExp,
      gold: scaledGold,
      diffId: d.id,
      isBoss: !!species.isBoss,
      isLastBoss: !!species.isLastBoss,
      isSuperBoss: !!species.isSuperBoss,
      allSubjects: !!species.allSubjects,
      skills: species.skills.slice()
    };
  }

  function createAlly(species) {
    var tierLv = 2;
    if (species.hp >= 180) tierLv = 14;
    else if (species.hp >= 110) tierLv = 11;
    else if (species.hp >= 60) tierLv = 7;
    else if (species.hp >= 38) tierLv = 4;
    return {
      id: "ally_" + species.id + "_" + Date.now() + "_" + Math.floor(Math.random() * 999),
      isHero: false,
      monsterId: species.id,
      name: species.nick,
      title: species.name + "（" + species.subject + "）",
      subject: species.subject,
      pattern: species.pattern,
      lv: tierLv,
      exp: 0,
      nextExp: tierLv * 18,
      hp: species.hp + 10,
      maxHp: species.hp + 10,
      mp: species.mp + 6,
      maxMp: species.mp + 6,
      atk: species.atk + 2,
      def: species.def + 2,
      wis: species.wis + 2,
      spd: species.spd + 1,
      weapon: null,
      armor: null,
      skills: species.skills.slice()
    };
  }

  function drawMonster(canvas, species) {
    var ctx = canvas.getContext("2d");
    canvas.width = 32;
    canvas.height = 32;
    ctx.clearRect(0, 0, 32, 32);
    ctx.imageSmoothingEnabled = false;

    function r(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
    var c1 = species.c1, c2 = species.c2, c3 = species.c3;

    r(7, 27, 18, 3, "rgba(0,0,0,0.45)");
    var sh = species.shape;

    if (sh === "starblob") {
      // Floating 4-point star emblem above head
      r(15, 1, 2, 6, c3); r(13, 3, 6, 2, c3); r(15, 3, 2, 2, "#ffffff");
      // Cute side ear-fins
      r(5, 11, 4, 6, c2); r(23, 11, 4, 6, c2);
      // Rounded square lantern body (distinct original silhouette)
      r(9, 8, 14, 16, c1); r(7, 10, 18, 12, c1);
      r(10, 9, 12, 3, c2);
      // Expressive star-spirit eyes & rosy cheeks
      r(11, 13, 3, 4, "#ffffff"); r(18, 13, 3, 4, "#ffffff");
      r(12, 14, 2, 3, "#0f172a"); r(19, 14, 2, 3, "#0f172a");
      r(9, 17, 2, 2, c3); r(21, 17, 2, 2, c3);
      r(14, 18, 4, 2, "#0f172a");
      // Little stubby feet
      r(10, 24, 4, 3, c2); r(18, 24, 4, 3, c2);
    } else if (sh === "orb") {
      r(9, 7, 14, 18, c1); r(7, 9, 18, 14, c1); r(10, 9, 5, 4, c2);
      r(14, 3, 4, 5, "#64748b"); r(15, 1, 3, 3, c3);
      r(10, 14, 4, 4, "#fef08a"); r(18, 14, 4, 4, "#fef08a");
      r(11, 15, 2, 2, "#0f172a"); r(19, 15, 2, 2, "#0f172a");
      r(12, 21, 8, 2, "#0f172a");
    } else if (sh === "bat") {
      r(2, 10, 8, 7, c1); r(4, 17, 5, 3, c1); r(22, 10, 8, 7, c1); r(23, 17, 5, 3, c1);
      r(4, 12, 5, 3, c2); r(23, 12, 5, 3, c2);
      r(10, 9, 12, 14, c1); r(10, 5, 3, 5, c1); r(19, 5, 3, 5, c1);
      r(12, 13, 3, 3, c3); r(17, 13, 3, 3, c3);
      r(13, 14, 1, 2, "#0f172a"); r(18, 14, 1, 2, "#0f172a");
      r(13, 19, 2, 2, "#ffffff"); r(17, 19, 2, 2, "#ffffff");
    } else if (sh === "sprout") {
      r(15, 4, 2, 6, "#16a34a"); r(10, 3, 5, 4, c1); r(17, 3, 5, 4, c2);
      r(9, 10, 14, 14, "#fde68a"); r(8, 12, 16, 10, "#fde68a"); r(9, 18, 14, 7, c1);
      r(11, 14, 2, 3, "#0f172a"); r(19, 14, 2, 3, "#0f172a"); r(14, 16, 4, 2, "#f43f5e");
    } else if (sh === "bird") {
      r(9, 7, 14, 14, c1); r(7, 11, 18, 8, c1);
      r(5, 12, 4, 7, c2); r(23, 12, 4, 7, c2); r(12, 14, 8, 6, "#f8fafc");
      r(11, 10, 3, 3, "#ffffff"); r(18, 10, 3, 3, "#ffffff");
      r(12, 11, 2, 2, "#0f172a"); r(19, 11, 2, 2, "#0f172a");
      r(14, 13, 4, 3, c3); r(12, 21, 2, 5, "#f59e0b"); r(18, 21, 2, 5, "#f59e0b");
    } else if (sh === "wolf") {
      r(8, 7, 4, 5, c1); r(20, 7, 4, 5, c1); r(8, 10, 16, 13, c1); r(10, 16, 12, 7, c2);
      r(10, 13, 3, 3, "#ffffff"); r(19, 13, 3, 3, "#ffffff");
      r(11, 14, 2, 2, c3); r(20, 14, 2, 2, c3); r(14, 18, 4, 2, "#0f172a");
      r(9, 23, 4, 4, c1); r(19, 23, 4, 4, c1); r(8, 10, 16, 2, c3);
    } else if (sh === "golem") {
      r(9, 4, 14, 9, c1); r(6, 12, 20, 11, c1); r(3, 13, 5, 11, c2); r(24, 13, 5, 11, c2);
      r(9, 23, 5, 5, c1); r(18, 23, 5, 5, c1); r(11, 7, 3, 3, c3); r(18, 7, 3, 3, c3);
      r(11, 15, 10, 5, c2);
    } else if (sh === "flask") {
      r(12, 4, 8, 6, "#cbd5e1"); r(11, 3, 10, 2, "#94a3b8");
      r(8, 10, 16, 15, "#e2e8f0"); r(6, 14, 20, 11, "#e2e8f0");
      r(8, 16, 16, 8, c1); r(10, 14, 12, 4, c2);
      r(11, 17, 3, 3, "#ffffff"); r(18, 17, 3, 3, "#ffffff");
      r(12, 18, 2, 2, "#0f172a"); r(19, 18, 2, 2, "#0f172a");
      r(13, 12, 2, 2, c3); r(17, 11, 2, 2, c3);
    } else if (sh === "palette") {
      r(6, 8, 20, 16, "#fde68a"); r(8, 6, 16, 20, "#fde68a"); r(18, 18, 4, 4, "#0f172a");
      r(9, 9, 4, 4, "#ef4444"); r(15, 8, 4, 4, "#3b82f6"); r(20, 11, 4, 4, "#22c55e");
      r(9, 16, 4, 4, c1); r(12, 13, 2, 3, "#0f172a"); r(17, 13, 2, 3, "#0f172a");
    } else if (sh === "knight") {
      r(10, 4, 12, 10, c1); r(12, 2, 8, 3, c3);
      r(11, 8, 10, 3, "#0f172a"); r(12, 9, 3, 2, c3); r(17, 9, 3, 2, c3);
      r(8, 14, 16, 10, c2); r(10, 15, 12, 8, c1);
      r(4, 15, 4, 8, c2); r(24, 13, 4, 10, c3); r(10, 24, 4, 4, c1); r(18, 24, 4, 4, c1);
    } else if (sh === "mage") {
      r(12, 2, 8, 5, c1); r(7, 6, 18, 3, c1); r(10, 9, 12, 7, "#fde0c2");
      r(12, 11, 2, 3, "#0f172a"); r(18, 11, 2, 3, "#0f172a");
      r(8, 16, 16, 10, c1); r(11, 17, 10, 9, "#ffffff"); r(14, 20, 4, 3, c3);
    } else if (sh === "dragon") {
      r(3, 6, 7, 10, c2); r(22, 6, 7, 10, c2); // wings
      r(11, 3, 10, 9, c1); r(9, 2, 3, 3, c3); r(20, 2, 3, 3, c3); // horns
      r(10, 12, 12, 13, c1); r(13, 14, 6, 9, c2); // belly
      r(12, 6, 3, 3, c3); r(17, 6, 3, 3, c3);
      r(9, 24, 4, 4, c1); r(19, 24, 4, 4, c1);
    } else if (sh === "phoenix") {
      r(2, 6, 10, 9, c1); r(20, 6, 10, 9, c1);
      r(4, 8, 7, 5, c2); r(21, 8, 7, 5, c2);
      r(11, 4, 10, 14, c1); r(13, 2, 6, 3, c2);
      r(13, 8, 2, 3, "#ffffff"); r(17, 8, 2, 3, "#ffffff");
      r(14, 11, 4, 3, c3); r(12, 18, 8, 8, c2); r(14, 21, 4, 6, c1);
    } else if (sh === "boss") {
      r(6, 2, 4, 6, c2); r(22, 2, 4, 6, c2);
      r(9, 4, 14, 10, c1); r(7, 12, 18, 12, c1);
      r(3, 11, 5, 13, c2); r(24, 11, 5, 13, c2);
      r(11, 8, 3, 3, c3); r(18, 8, 3, 3, c3);
      r(13, 15, 6, 6, c3); r(14, 16, 4, 4, "#ffffff");
      r(9, 24, 5, 4, "#1e293b"); r(18, 24, 5, 4, "#1e293b");
    } else if (sh === "demon_lord") {
      // Cape & Crowned Demon King
      r(3, 8, 26, 18, c2); r(5, 9, 22, 16, c1);
      r(8, 1, 3, 6, c3); r(21, 1, 3, 6, c3); r(14, 2, 4, 4, c3); // crown/horns
      r(10, 6, 12, 8, "#e2e8f0");
      r(12, 9, 3, 2, "#dc2626"); r(17, 9, 3, 2, "#dc2626"); // crimson eyes
      r(9, 14, 14, 11, "#1e1b4b"); r(13, 15, 6, 6, c3); r(14, 16, 4, 4, "#dc2626");
      r(2, 12, 4, 12, c3); r(26, 12, 4, 12, c3); // twin scepters
    } else if (sh === "omega_boss") {
      // Cosmic Winged Final Form
      r(1, 3, 9, 12, c2); r(22, 3, 9, 12, c2);
      r(3, 6, 6, 8, c3); r(23, 6, 6, 8, c3);
      r(10, 2, 12, 10, c1); r(12, 0, 8, 3, "#fef08a");
      r(11, 5, 3, 3, "#fef08a"); r(18, 5, 3, 3, "#fef08a");
      r(8, 12, 16, 14, c1); r(10, 14, 12, 10, c2);
      r(13, 16, 6, 6, c3); r(14, 17, 4, 4, "#ffffff"); // star core
      r(6, 25, 20, 3, c3);
    } else if (sh === "super_akashic") {
      // Celestial Seraph of Words & Arts
      r(1, 4, 8, 14, c2); r(23, 4, 8, 14, c2);
      r(3, 6, 5, 10, "#ffffff"); r(24, 6, 5, 10, "#ffffff");
      r(10, 1, 12, 3, c3); // halo
      r(11, 5, 10, 8, c1); r(12, 8, 3, 2, c3); r(17, 8, 3, 2, c3);
      r(8, 13, 16, 13, c1); r(11, 14, 10, 11, c2);
      r(13, 16, 6, 6, c3); r(14, 17, 4, 4, "#ffffff");
    } else if (sh === "super_eureka") {
      // Emerald Mechanical Oracle
      r(7, 2, 18, 4, c3); r(9, 6, 14, 9, c1);
      r(11, 9, 10, 3, "#020617"); r(13, 10, 6, 2, c3); // visor
      r(5, 14, 22, 11, c1); r(2, 12, 4, 13, c2); r(26, 12, 4, 13, c2);
      r(11, 16, 10, 6, c2); r(14, 17, 4, 4, "#ffffff");
      r(8, 25, 5, 4, "#1e293b"); r(19, 25, 5, 4, "#1e293b");
    } else if (sh === "super_arcadia") {
      // Ultimate Star Dragon of Creation
      r(1, 2, 9, 15, c2); r(22, 2, 9, 15, c2);
      r(3, 4, 6, 10, c3); r(23, 4, 6, 10, c3);
      r(9, 1, 3, 5, "#fef08a"); r(20, 1, 3, 5, "#fef08a");
      r(10, 4, 12, 9, c1); r(12, 7, 3, 3, "#fef08a"); r(17, 7, 3, 3, "#fef08a");
      r(8, 13, 16, 13, c1); r(11, 14, 10, 11, c2);
      r(13, 16, 6, 6, "#ffffff"); r(14, 17, 4, 4, c3);
      r(5, 25, 22, 3, "#fef08a");
    }
  }

  window.SL.Monsters = {
    SKILLS: SKILLS,
    SPECIES: SPECIES,
    get: function(id) { return byId[id]; },
    pickForZone: pickForZone,
    createEnemy: createEnemy,
    createAlly: createAlly,
    drawMonster: drawMonster
  };
})();
