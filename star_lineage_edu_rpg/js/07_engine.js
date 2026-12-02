(function() {
  window.SL = window.SL || {};

  var VIEW_W = 320;
  var VIEW_H = 240;
  var TILE = 16;

  var canvas, ctx;
  var titleOverlay;
  var inTitle = true;

  var moving = false;
  var moveFromX = 0, moveFromY = 0;
  var moveToX = 0, moveToY = 0;
  var moveProgress = 0;
  var MOVE_SPEED = 0.14;
  var walkFrame = 0;
  var animTick = 0;
  var fadeAlpha = 0;
  var safeSteps = 5;

  var heldDir = null;
  var keyDirs = {};

  function getDirDelta(dir) {
    if (dir === "up") return { dx: 0, dy: -1 };
    if (dir === "down") return { dx: 0, dy: 1 };
    if (dir === "left") return { dx: -1, dy: 0 };
    if (dir === "right") return { dx: 1, dy: 0 };
    return { dx: 0, dy: 0 };
  }

  function isBlocked(mapObj, x, y) {
    if (y < 0 || y >= mapObj.grid.length) return true;
    var row = mapObj.grid[y];
    if (x < 0 || x >= row.length) return true;
    var ch = row[x];
    var info = window.SL.Maps.TILE_LEGEND[ch];
    if (!info || info.solid) return true;
    if (mapObj.chests) {
      for (var i = 0; i < mapObj.chests.length; i++) {
        if (mapObj.chests[i].x === x && mapObj.chests[i].y === y) return true;
      }
    }
    if (mapObj.npcs) {
      for (var j = 0; j < mapObj.npcs.length; j++) {
        if (mapObj.npcs[j].x === x && mapObj.npcs[j].y === y) return true;
      }
    }
    return false;
  }

  function warpTo(mapId, tx, ty, dir) {
    var st = window.SL.State.get();
    st.mapId = mapId;
    st.x = tx;
    st.y = ty;
    st.dir = dir || st.dir;
    moving = false;
    moveProgress = 0;
    heldDir = null;
    keyDirs = {};
    fadeAlpha = 1.0;
    safeSteps = 5;
    window.SL.State.registerZoom(mapId);
    var nm = window.SL.Maps.get(mapId);
    if (nm && nm.bgm) window.SL.Audio.playBGM(nm.bgm);
    window.SL.UI.updateHUD();
    window.SL.UI.showToast(nm ? nm.name : mapId);
  }

  function checkWarp(mapObj, x, y) {
    if (!mapObj.warps) return false;
    for (var i = 0; i < mapObj.warps.length; i++) {
      var w = mapObj.warps[i];
      if (w.x === x && w.y === y) {
        window.SL.Audio.playSE("warp");
        warpTo(w.to, w.tx, w.ty, w.dir);
        return true;
      }
    }
    return false;
  }

  function checkEncounter(mapObj) {
    if (!mapObj.encounterZone) return false;
    if (safeSteps > 0) { safeSteps--; return false; }
    var rate = mapObj.encounterRate || 0.12;
    if (Math.random() < rate) {
      heldDir = null;
      keyDirs = {};
      safeSteps = 6;
      var sp = window.SL.Monsters.pickForZone(mapObj.encounterZone);
      window.SL.Battle.start(sp, mapObj.encounterZone);
      return true;
    }
    return false;
  }

  function startShrineTrial() {
    var bossCleared = window.SL.State.hasFlag("shrine_boss_clear");
    var intro = bossCleared
      ? [
          "よくぞ再び訪れた、星渡りの継承者よ。",
          "守護者との再戦か、あるいは3類型の『知恵の試練』か、望む修行を選ぶがよい！"
        ]
      : [
          "我は『知恵の祠』の守護者なり。",
          "この先へ進むには、知識を分断する魔像『ブンダンガーディアン』を打ち破るか、3類型の試練を突破する力を示せ！",
          "（※推奨：草原や祠で仲間を1〜2匹増やし、『★ひらめき』を活用して挑もう！）"
        ];

    window.SL.UI.say("試練の守護者", intro, function() {
      window.SL.UI.showChoices("試練の守護者", "どちらの試練に 挑戦しますか？", [
        { label: "⚔ ボス戦：ブンダンガーディアンに挑む！", mode: "boss" },
        { label: "📖 知識試練：3類型ランダムクイズ（全3問）", mode: "quiz" },
        { label: "もう少し準備する", mode: "cancel" }
      ], function(pick) {
        if (pick.mode === "cancel") {
          window.SL.UI.say("試練の守護者", ["うむ。中央の『癒やしの石碑』で回復しつつ、仲間を育てて再び挑むがよい。"]);
          return;
        }
        if (pick.mode === "boss") {
          var bossSp = window.SL.Monsters.get("boss_bundan_guardian");
          window.SL.Battle.start(bossSp, "shrine_wisdom", function(res) {
            if (res === "victory") {
              var first = !window.SL.State.hasFlag("shrine_boss_clear");
              window.SL.State.setFlag("shrine_boss_clear", true);
              window.SL.State.setFlag("shrine_clear", true);
              if (first) {
                window.SL.State.addItem("旅立ちの証", 1);
                window.SL.State.addItem("特上かいふく草", 2);
              }
              window.SL.State.markDirty();
              window.SL.UI.updateHUD();
              window.SL.UI.say("試練の守護者", [
                "見事なり！ 『ブンダンガーディアン』を打ち破ったな！",
                first ? "そなたに『旅立ちの証』と『特上かいふく草×2』を授けよう！" : "さらなる成長を遂げたな！",
                "学びの村マナビアの父エルドに報告しよう。\n北西の関所が解放されたぞ！ いざ第2部『統合の大陸』と都トーゴ・3つの塔へ旅立とう！"
              ]);
            }
          });
          return;
        }

        // Quiz Trial (3 Patterns)
        var pats = ["並行パターン", "並列パターン", "独自パターン"];
        var score = 0;
        var qIdx = 0;
        function nextQ() {
          if (qIdx >= pats.length) {
            if (score >= 2) {
              window.SL.Audio.playSE("fanfare");
              var firstClear = !window.SL.State.hasFlag("shrine_clear");
              window.SL.State.setFlag("shrine_clear", true);
              if (firstClear) {
                window.SL.State.addItem("旅立ちの証", 1);
                window.SL.State.addGold(200);
              }
              window.SL.State.markDirty();
              window.SL.UI.updateHUD();
              window.SL.UI.say("試練の守護者", [
                "見事なり！ 3問中 " + score + "問 正解！",
                firstClear ? "『旅立ちの証』と 200G を授けよう！ 次はぜひボス『ブンダンガーディアン』にも挑んでみるがよい！" : "素晴らしい統合の力だ！"
              ]);
            } else {
              window.SL.UI.say("試練の守護者", [
                "結果は 3問中 " + score + "問 正解だった。",
                "間違えた単元も『知恵の図鑑』に刻まれた。何度でも挑み直すのだ！"
              ]);
            }
            return;
          }
          var pat = pats[qIdx];
          var item = window.SL.DB.random({ pattern: pat });
          qIdx++;
          window.SL.UI.say("試練の守護者", ["第" + qIdx + "問（" + pat + "）！"], function() {
            window.SL.UI.launchSingleQuiz(item, function(ok) {
              if (ok) score++;
              nextQ();
            });
          });
        }
        nextQ();
      });
    });
  }

  function interact() {
    if (inTitle) return;
    if (window.SL.UI.isModalOpen()) return;
    if (window.SL.UI.isDiffOpen()) return;
    if (window.SL.Part3 && window.SL.Part3.isEndingOpen()) return;
    if (window.SL.Battle && window.SL.Battle.isActive()) {
      window.SL.Battle.triggerConfirmKey();
      return;
    }
    if (window.SL.UI.isChoice()) { window.SL.UI.confirmChoice(); return; }
    if (window.SL.UI.isDialogue()) { window.SL.UI.advanceDialogue(); return; }
    if (window.SL.UI.isMenu()) return;
    if (moving) return;

    var st = window.SL.State.get();
    var m = window.SL.Maps.get(st.mapId);
    if (!m) return;
    var d = getDirDelta(st.dir);
    var fx = st.x + d.dx;
    var fy = st.y + d.dy;

    var actionCtx = {
      say: function(sp, lines, cb) { window.SL.UI.say(sp, lines, cb); },
      startShrineTrial: startShrineTrial
    };

    if (m.npcs) {
      for (var i = 0; i < m.npcs.length; i++) {
        var npc = m.npcs[i];
        if (npc.x === fx && npc.y === fy) {
          if (st.dir === "up") npc.dir = "down";
          else if (st.dir === "down") npc.dir = "up";
          else if (st.dir === "left") npc.dir = "right";
          else if (st.dir === "right") npc.dir = "left";
          window.SL.Audio.playSE("confirm");
          if (npc.onInteract) npc.onInteract(actionCtx);
          else if (npc.talk) window.SL.UI.say(npc.name, npc.talk());
          return;
        }
      }
    }

    if (m.chests) {
      for (var c = 0; c < m.chests.length; c++) {
        var ch = m.chests[c];
        if (ch.x === fx && ch.y === fy) {
          if (window.SL.State.isChestOpen(ch.id)) {
            window.SL.UI.say("宝箱", ["宝箱は からっぽだ。"]);
          } else {
            window.SL.State.openChest(ch.id);
            if (ch.item) window.SL.State.addItem(ch.item, 1);
            if (ch.gold) window.SL.State.addGold(ch.gold);
            window.SL.Audio.playSE("chest");
            window.SL.UI.updateHUD();
            window.SL.UI.say("宝箱", [ch.text]);
          }
          return;
        }
      }
    }

    if (m.triggers) {
      for (var t = 0; t < m.triggers.length; t++) {
        var tr = m.triggers[t];
        if (tr.x === fx && tr.y === fy) {
          window.SL.Audio.playSE("confirm");
          tr.onInspect(actionCtx);
          return;
        }
      }
    }
  }

  function handleBack() {
    if (window.SL.UI.isModalOpen()) { window.SL.UI.closeModal(); return; }
    if (window.SL.UI.isDiffOpen()) { window.SL.UI.closeDifficultyModal(); return; }
    if (inTitle) return;
    if (window.SL.Battle && window.SL.Battle.isActive()) return;
    if (window.SL.UI.isMenu()) { window.SL.UI.closeMenu(); return; }
    if (window.SL.UI.isDialogue()) { window.SL.UI.advanceDialogue(); return; }
  }

  function getActiveDir() {
    if (heldDir) return heldDir;
    var order = ["up", "down", "left", "right"];
    for (var i = 0; i < order.length; i++) {
      if (keyDirs[order[i]]) return order[i];
    }
    return null;
  }

  function update() {
    animTick++;
    if (fadeAlpha > 0) fadeAlpha = Math.max(0, fadeAlpha - 0.08);
    if (inTitle || window.SL.UI.isBusy()) return;

    var st = window.SL.State.get();
    var m = window.SL.Maps.get(st.mapId);
    if (!m) return;

    if (moving) {
      moveProgress += MOVE_SPEED;
      if (moveProgress >= 1) {
        moving = false;
        moveProgress = 0;
        st.x = moveToX;
        st.y = moveToY;
        st.steps++;
        window.SL.State.markDirty();
        walkFrame = 1 - walkFrame;
        if (checkWarp(m, st.x, st.y)) return;
        if (checkEncounter(m)) return;
      }
    }

    if (!moving) {
      var dir = getActiveDir();
      if (dir) {
        st.dir = dir;
        var d = getDirDelta(dir);
        var nx = st.x + d.dx;
        var ny = st.y + d.dy;
        if (!isBlocked(m, nx, ny)) {
          moving = true;
          moveFromX = st.x;
          moveFromY = st.y;
          moveToX = nx;
          moveToY = ny;
          moveProgress = 0;
        }
      }
    }
  }

  function draw() {
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = "#050814";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    if (inTitle) {
      for (var i = 0; i < 42; i++) {
        var sx = (i * 73 + Math.floor(animTick * 0.15)) % VIEW_W;
        var sy = (i * 47) % VIEW_H;
        var alpha = 0.35 + 0.55 * Math.abs(Math.sin(animTick * 0.04 + i));
        ctx.fillStyle = "rgba(253, 230, 138, " + alpha.toFixed(2) + ")";
        ctx.fillRect(sx, sy, (i % 3 === 0 ? 2 : 1), (i % 3 === 0 ? 2 : 1));
      }
      return;
    }

    var st = window.SL.State.get();
    var m = window.SL.Maps.get(st.mapId);
    if (!m) return;

    var px = moving ? (moveFromX + (moveToX - moveFromX) * moveProgress) * TILE : st.x * TILE;
    var py = moving ? (moveFromY + (moveToY - moveFromY) * moveProgress) * TILE : st.y * TILE;

    var mapW = m.grid[0].length * TILE;
    var mapH = m.grid.length * TILE;

    var camX = Math.floor(px + TILE / 2 - VIEW_W / 2);
    var camY = Math.floor(py + TILE / 2 - VIEW_H / 2);
    if (mapW <= VIEW_W) camX = -Math.floor((VIEW_W - mapW) / 2);
    else camX = Math.max(0, Math.min(mapW - VIEW_W, camX));
    if (mapH <= VIEW_H) camY = -Math.floor((VIEW_H - mapH) / 2);
    else camY = Math.max(0, Math.min(mapH - VIEW_H, camY));

    var waterAnim = Math.floor(animTick / 24) % 2 === 1;
    var sprites = window.SL.Sprites;

    for (var y = 0; y < m.grid.length; y++) {
      var row = m.grid[y];
      for (var x = 0; x < row.length; x++) {
        var dx = x * TILE - camX;
        var dy = y * TILE - camY;
        if (dx < -TILE || dy < -TILE || dx > VIEW_W || dy > VIEW_H) continue;
        var ch = row[x];
        var info = window.SL.Maps.TILE_LEGEND[ch];
        var tName = info ? info.name : "wall_stone";
        if (tName === "water" && waterAnim) tName = "water2";
        ctx.drawImage(sprites.getTile(tName), dx, dy);
      }
    }

    if (m.chests) {
      for (var c = 0; c < m.chests.length; c++) {
        var chObj = m.chests[c];
        var tChest = window.SL.State.isChestOpen(chObj.id) ? "chest_open" : "chest_closed";
        ctx.drawImage(sprites.getTile(tChest), chObj.x * TILE - camX, chObj.y * TILE - camY);
      }
    }

    var npcStep = Math.floor(animTick / 30) % 2;
    if (m.npcs) {
      for (var n = 0; n < m.npcs.length; n++) {
        var npc = m.npcs[n];
        ctx.drawImage(sprites.getChar(npc.role, npc.dir || "down", npcStep), npc.x * TILE - camX, npc.y * TILE - camY);
      }
    }

    var heroStep = moving ? (moveProgress > 0.5 ? 1 : 0) : 0;
    ctx.drawImage(sprites.getChar("hero", st.dir, heroStep), Math.round(px - camX), Math.round(py - camY));

    if (fadeAlpha > 0) {
      ctx.fillStyle = "rgba(0,0,0," + fadeAlpha.toFixed(2) + ")";
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
    }
  }

  var raf = window.requestAnimationFrame || window.webkitRequestAnimationFrame || window.mozRequestAnimationFrame || function(cb) { return setTimeout(cb, 16); };

  function syncViewportHeight() {
    try {
      var h = window.innerHeight || document.documentElement.clientHeight;
      if (h > 200) document.documentElement.style.setProperty("--app-h", h + "px");
    } catch (e) {}
  }

  function loop() {
    update();
    draw();
    raf(loop);
  }

  function syncSpeedBtn() {
    var btn = document.getElementById("btn-speed");
    if (!btn) return;
    var sp = window.SL.State.get().battleSpeed || 1;
    btn.textContent = "速度:" + sp + "x";
    btn.classList.toggle("active", sp > 1);
  }

  function syncExitBtn() {
    var exBtn = document.getElementById("btn-exit");
    if (exBtn) exBtn.classList.toggle("hidden", inTitle);
  }

  function refreshTitleButtons() {
    var contBtn = document.getElementById("btn-continue");
    if (contBtn) {
      var cnt = window.SL.State.countSavedSlots();
      contBtn.disabled = cnt === 0;
      contBtn.textContent = cnt > 0
        ? ("▶ つづきから（" + cnt + " / " + window.SL.State.MAX_SLOTS + "件）")
        : "▶ つづきから（セーブなし）";
    }
  }

  function startNewGameConfigured(heroName, diffId) {
    window.SL.State.reset(heroName || "アルト");
    window.SL.State.setDifficulty(diffId || "normal");
    var dObj = window.SL.State.getDifficulty();
    var hName = window.SL.State.getHeroName();
    var slotNo = window.SL.State.getActiveSlot();
    syncSpeedBtn();
    inTitle = false;
    titleOverlay.classList.add("hidden");
    syncExitBtn();
    var m = window.SL.Maps.get(window.SL.State.get().mapId);
    window.SL.Audio.playBGM(m.bgm);
    window.SL.UI.updateHUD();
    window.SL.UI.say("物語のはじまり【" + hName + "／難易度：" + dObj.name + "】", [
      "ここは次期指導要領『審議まとめ』対応・全" + window.SL.DB.total() + "単元の知恵が息づく星『マナビア』。",
      hName + "、難易度『" + dObj.name + "』で冒険スタート！（保存候補：スロット" + slotNo + "）\n※名前や難易度は途中からでもいつでも変更でき、アプリ終了時に保存するか選べます！",
      "まずは村を出て草原で仲間モンスターを集め、北東の『知恵の祠』ボスに挑もう！"
    ]);
  }

  function startNewGame(defaultName) {
    window.SL.Audio.unlock();
    var initVal = typeof defaultName === "string" ? defaultName : "アルト";
    window.SL.UI.openNameModal("new", function(pickedName) {
      window.SL.UI.openDifficultyModal("new", function(pickedId) {
        startNewGameConfigured(pickedName, pickedId);
      }, {
        heroName: pickedName,
        onBack: function() { startNewGame(pickedName); }
      });
    }, initVal);
  }

  function enterLoadedGame(slotNo, verLabel) {
    syncSpeedBtn();
    window.SL.Audio.playSE("confirm");
    inTitle = false;
    titleOverlay.classList.add("hidden");
    syncExitBtn();
    var m = window.SL.Maps.get(window.SL.State.get().mapId);
    window.SL.Audio.playBGM(m ? m.bgm : "town");
    if (window.SL.Ach) window.SL.Ach.checkAll();
    window.SL.UI.updateHUD();
    window.SL.UI.showToast("スロット " + slotNo + "（" + (verLabel || "最新") + "）を読み込みました！");
  }

  function continueGame() {
    window.SL.Audio.unlock();
    window.SL.Audio.playSE("confirm");
    window.SL.UI.openSlotModal("load", {
      onLoaded: function(sNo, ver, verLabel) {
        enterLoadedGame(sNo, verLabel);
      }
    });
  }

  function showTitle(exitNotice) {
    inTitle = true;
    heldDir = null;
    keyDirs = {};
    titleOverlay.classList.remove("hidden");
    syncExitBtn();
    refreshTitleButtons();
    window.SL.Audio.playBGM("title");
    if (exitNotice) window.SL.UI.showToast(exitNotice);
  }

  function bindControls() {
    document.getElementById("btn-new-game").addEventListener("click", startNewGame);
    document.getElementById("btn-continue").addEventListener("click", continueGame);
    document.getElementById("btn-title-ency").addEventListener("click", function() {
      window.SL.Audio.unlock();
      window.SL.UI.openMenu("ency");
    });

    var diffBtn = document.getElementById("btn-diff");
    if (diffBtn) {
      diffBtn.addEventListener("click", function() {
        window.SL.Audio.unlock();
        if (window.SL.Battle && window.SL.Battle.isActive()) {
          window.SL.UI.showToast("バトル終了後に難易度を変更できます！");
          return;
        }
        if (window.SL.UI.isModalOpen()) return;
        if (window.SL.Part3 && window.SL.Part3.isEndingOpen()) return;
        if (inTitle) {
          startNewGame();
          return;
        }
        if (window.SL.UI.isDiffOpen()) window.SL.UI.closeDifficultyModal();
        else window.SL.UI.openDifficultyModal("change");
      });
    }

    var spdBtn = document.getElementById("btn-speed");
    if (spdBtn) {
      spdBtn.addEventListener("click", function() {
        window.SL.Audio.unlock();
        window.SL.State.cycleBattleSpeed();
        syncSpeedBtn();
        window.SL.Audio.playSE("cursor");
      });
    }

    var sndBtn = document.getElementById("btn-sound");
    sndBtn.addEventListener("click", function() {
      window.SL.Audio.unlock();
      var on = window.SL.Audio.toggle();
      sndBtn.textContent = on ? "音:ON" : "音:OFF";
      sndBtn.classList.toggle("active", on);
    });

    var exitBtn = document.getElementById("btn-exit");
    if (exitBtn) {
      exitBtn.addEventListener("click", function() {
        window.SL.Audio.unlock();
        if (inTitle) return;
        if (window.SL.Battle && window.SL.Battle.isActive()) {
          window.SL.UI.showToast("バトル終了後にアプリを終了できます！");
          return;
        }
        if (window.SL.Part3 && window.SL.Part3.isEndingOpen()) return;
        window.SL.UI.openExitModal();
      });
    }

    window.addEventListener("beforeunload", function(e) {
      if (!inTitle && window.SL.State && window.SL.State.isDirty()) {
        e.preventDefault();
        e.returnValue = "未保存のセーブデータがあります。アプリを終了しますか？";
        return e.returnValue;
      }
    });

    var padBtn = document.getElementById("btn-pad");
    var gamepadEl = document.getElementById("gamepad");
    padBtn.addEventListener("click", function() {
      var hidden = gamepadEl.classList.toggle("hidden");
      padBtn.textContent = hidden ? "パッド:OFF" : "パッド:ON";
      padBtn.classList.toggle("active", !hidden);
    });

    function bindHoldButton(el, onDown, onUp) {
      if (!el) return;
      el.addEventListener("contextmenu", function(e) { e.preventDefault(); });
      if (window.PointerEvent) {
        el.addEventListener("pointerdown", onDown);
        if (onUp) {
          el.addEventListener("pointerup", onUp);
          el.addEventListener("pointercancel", onUp);
          el.addEventListener("pointerleave", onUp);
        }
      } else {
        var touchActive = false;
        el.addEventListener("touchstart", function(e) { touchActive = true; onDown(e); }, { passive: false });
        if (onUp) {
          el.addEventListener("touchend", function(e) { onUp(e); setTimeout(function() { touchActive = false; }, 350); }, { passive: false });
          el.addEventListener("touchcancel", function(e) { onUp(e); touchActive = false; }, { passive: false });
        }
        el.addEventListener("mousedown", function(e) { if (!touchActive) onDown(e); });
        if (onUp) {
          el.addEventListener("mouseup", function(e) { if (!touchActive) onUp(e); });
          el.addEventListener("mouseleave", function(e) { if (!touchActive) onUp(e); });
        }
      }
    }

    var dBtns = document.querySelectorAll("[data-dir]");
    for (var i = 0; i < dBtns.length; i++) {
      (function(btn) {
        var dir = btn.getAttribute("data-dir");
        function press(e) {
          if (e && e.preventDefault) e.preventDefault();
          window.SL.Audio.unlock();
          btn.classList.add("pressed");
          if (window.SL.UI.isChoice()) {
            if (dir === "up") window.SL.UI.moveChoice(-1);
            if (dir === "down") window.SL.UI.moveChoice(1);
            return;
          }
          heldDir = dir;
        }
        function release(e) {
          if (e && e.preventDefault) e.preventDefault();
          btn.classList.remove("pressed");
          if (heldDir === dir) heldDir = null;
        }
        bindHoldButton(btn, press, release);
      })(dBtns[i]);
    }

    bindHoldButton(document.getElementById("pad-a"), function(e) {
      if (e && e.preventDefault) e.preventDefault();
      window.SL.Audio.unlock();
      interact();
    });
    bindHoldButton(document.getElementById("pad-b"), function(e) {
      if (e && e.preventDefault) e.preventDefault();
      window.SL.Audio.unlock();
      handleBack();
    });

    // Release stuck movement if window loses focus
    window.addEventListener("blur", function() { heldDir = null; keyDirs = {}; });

    // Allow tapping canvas directly to advance / interact (great for mouse & 1-hand mobile play)
    if (canvas) {
      canvas.addEventListener("click", function() {
        window.SL.Audio.unlock();
        if (!inTitle && !window.SL.UI.isMenu() && !window.SL.UI.isChoice() && !window.SL.UI.isModalOpen() && !window.SL.UI.isDiffOpen()) {
          interact();
        }
      });
    }
    document.getElementById("pad-menu").addEventListener("click", function() {
      window.SL.Audio.unlock();
      if (window.SL.Battle && window.SL.Battle.isActive()) return;
      if (window.SL.UI.isModalOpen() || window.SL.UI.isDiffOpen()) return;
      if (inTitle) {
        window.SL.UI.openMenu("ency");
        return;
      }
      if (window.SL.UI.isMenu()) window.SL.UI.closeMenu();
      else if (!window.SL.UI.isBusy()) window.SL.UI.openMenu("status");
    });

    window.addEventListener("keydown", function(e) {
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "SELECT" || document.activeElement.tagName === "TEXTAREA")) {
        if (e.key === "Escape") {
          if (window.SL.UI.isModalOpen()) window.SL.UI.closeModal();
          else window.SL.UI.closeMenu();
        }
        return;
      }
      var k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") {
        e.preventDefault();
        if (window.SL.UI.isChoice()) { window.SL.UI.moveChoice(-1); return; }
        keyDirs.up = true;
      } else if (k === "ArrowDown" || k === "s" || k === "S") {
        e.preventDefault();
        if (window.SL.UI.isChoice()) { window.SL.UI.moveChoice(1); return; }
        keyDirs.down = true;
      } else if (k === "ArrowLeft" || k === "a" || k === "A") {
        e.preventDefault(); keyDirs.left = true;
      } else if (k === "ArrowRight" || k === "d" || k === "D") {
        e.preventDefault(); keyDirs.right = true;
      } else if (k === "Enter" || k === " " || k === "z" || k === "Z") {
        e.preventDefault();
        window.SL.Audio.unlock();
        interact();
      } else if (k === "Escape" || k === "x" || k === "X") {
        e.preventDefault();
        handleBack();
      } else if (k === "m" || k === "M") {
        e.preventDefault();
        if (!inTitle && !window.SL.UI.isDialogue() && !window.SL.UI.isChoice() && !(window.SL.Battle && window.SL.Battle.isActive())) {
          if (window.SL.UI.isMenu()) window.SL.UI.closeMenu();
          else window.SL.UI.openMenu("status");
        }
      }
    });

    window.addEventListener("keyup", function(e) {
      var k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") keyDirs.up = false;
      if (k === "ArrowDown" || k === "s" || k === "S") keyDirs.down = false;
      if (k === "ArrowLeft" || k === "a" || k === "A") keyDirs.left = false;
      if (k === "ArrowRight" || k === "d" || k === "D") keyDirs.right = false;
    });
  }

  function init() {
    canvas = document.getElementById("game-canvas");
    canvas.width = VIEW_W;
    canvas.height = VIEW_H;
    ctx = canvas.getContext("2d");
    titleOverlay = document.getElementById("title-overlay");

    window.SL.UI.init();
    window.SL.Battle.init();
    bindControls();
    syncSpeedBtn();
    window.SL.UI.updateHUD();
    showTitle();
    syncViewportHeight();
    window.addEventListener("resize", syncViewportHeight);
    window.addEventListener("orientationchange", function() { setTimeout(syncViewportHeight, 120); });
    raf(loop);
  }

  window.SL.Engine = {
    init: init,
    showTitle: showTitle,
    warpTo: warpTo,
    enterLoadedGame: enterLoadedGame,
    refreshTitleButtons: refreshTitleButtons,
    isInTitle: function() { return inTitle; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
