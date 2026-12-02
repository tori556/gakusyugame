(function() {
  window.SL = window.SL || {};

  var overlay, partyRow, enemyPill, enemyHpFill, enemyCanvas, logBox, cmdBox, subPanel;
  var active = false;
  var enemy = null;
  var onBattleEnd = null;
  var actingIdx = 0;
  var turnLocked = false;
  var atkBuff = 1.0;
  var defBuff = 1.0;
  var sparkBonus = 0;
  var zoneType = "field";

  function delayMs(base) {
    var spd = window.SL.State.get().battleSpeed || 1;
    return Math.max(90, Math.floor(base / spd));
  }

  function wait(ms, fn) {
    setTimeout(fn, delayMs(ms));
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setLog(msg) {
    logBox.textContent = msg;
    logBox.scrollTop = logBox.scrollHeight;
  }

  function renderParty() {
    var st = window.SL.State.get();
    var html = "";
    for (var i = 0; i < 4; i++) {
      var u = st.party[i];
      if (!u) {
        html += '<div class="bp-card" style="opacity:0.25;"><div class="bp-name">---</div><div class="bp-nums"><span>HP --</span><span>MP --</span></div></div>';
        continue;
      }
      var cls = "bp-card";
      if (!turnLocked && i === actingIdx) cls += " active-turn";
      if (u.hp <= 0) cls += " dead";
      else if (u.hp <= u.maxHp * 0.3) cls += " low-hp";
      html += '<div class="' + cls + '">' +
        '<div class="bp-name">' + esc(u.name) + ' <span style="font-size:9px;color:#93c5fd;">Lv' + u.lv + '</span></div>' +
        '<div class="bp-nums"><span>H ' + u.hp + '</span><span>M ' + u.mp + '</span></div>' +
      '</div>';
    }
    partyRow.innerHTML = html;
  }

  function renderEnemy() {
    var col = window.SL.DB.SUBJECT_COLORS[enemy.subject] || "#3b82f6";
    var dObj = window.SL.State.getDifficulty();
    var diffBadge = dObj.id !== "normal"
      ? '<span class="badge" style="background:' + dObj.color + ';font-size:9px;">' + esc(dObj.shortName) + '</span>'
      : '';
    enemyPill.innerHTML =
      '<span class="badge" style="background:' + (enemy.allSubjects ? '#7c3aed' : col) + '">' + esc(enemy.allSubjects ? '全12領域' : enemy.subject) + '</span>' +
      '<span>' + esc(enemy.name) + '</span>' +
      diffBadge +
      (sparkBonus > 0 ? '<span style="color:#fde047;font-size:10px;">★勧誘UP</span>' : '');
    var pct = Math.max(0, Math.min(100, Math.round((enemy.hp / enemy.maxHp) * 100)));
    enemyHpFill.style.width = pct + "%";
  }

  function flashEnemy() {
    enemyCanvas.classList.add("hit");
    setTimeout(function() { enemyCanvas.classList.remove("hit"); }, 140);
  }

  function findNextAlive(startIdx) {
    var party = window.SL.State.get().party;
    for (var i = startIdx; i < party.length; i++) {
      if (party[i].hp > 0) return i;
    }
    return -1;
  }

  function allPartyDead() {
    return findNextAlive(0) === -1;
  }

  function showCommands() {
    var st = window.SL.State.get();
    var u = st.party[actingIdx];
    if (!u || u.hp <= 0) {
      advanceTurn();
      return;
    }
    turnLocked = false;
    subPanel.classList.remove("open");
    subPanel.innerHTML = "";
    cmdBox.style.display = "grid";
    renderParty();
    setLog("▶ " + u.name + " は どうする？");

    cmdBox.innerHTML =
      '<button type="button" class="bcmd-btn" data-act="attack">⚔ たたかう</button>' +
      '<button type="button" class="bcmd-btn spark" data-act="spark">★ ひらめき</button>' +
      '<button type="button" class="bcmd-btn" data-act="magic">✨ じゅもん</button>' +
      '<button type="button" class="bcmd-btn" data-act="item">🎒 どうぐ</button>' +
      '<button type="button" class="bcmd-btn" data-act="defend">🛡 ぼうぎょ</button>' +
      '<button type="button" class="bcmd-btn" data-act="run"' + (enemy.isBoss ? ' disabled' : '') + '>💨 にげる</button>';

    var btns = cmdBox.querySelectorAll(".bcmd-btn");
    for (var i = 0; i < btns.length; i++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          if (turnLocked) return;
          var act = btn.getAttribute("data-act");
          window.SL.Audio.playSE("confirm");
          handleCommand(act);
        });
      })(btns[i]);
    }
  }

  function hideCommands() {
    turnLocked = true;
    cmdBox.style.display = "none";
    subPanel.classList.remove("open");
    renderParty();
  }

  function handleCommand(act) {
    var st = window.SL.State.get();
    var u = st.party[actingIdx];
    var eff = window.SL.State.getEffectiveStats(u);

    if (act === "attack") {
      hideCommands();
      var baseDmg = Math.max(1, Math.floor((eff.atk * atkBuff * 1.18) - enemy.def * 0.45));
      var crit = Math.random() < 0.12;
      var dmg = crit ? Math.floor(baseDmg * 1.8) + 4 : Math.max(1, baseDmg + Math.floor(Math.random() * 5) - 2);
      enemy.hp = Math.max(0, enemy.hp - dmg);
      window.SL.Audio.playSE(crit ? "crit" : "hit");
      flashEnemy();
      renderEnemy();
      setLog(u.name + " の こうげき！" + (crit ? "\nこんしんの いちげき！！" : "") + "\n" + enemy.name + " に " + dmg + " のダメージ！");
      wait(750, checkAfterPlayerAction);

    } else if (act === "spark") {
      openSparkQuiz(u);
    } else if (act === "magic") {
      openSkillMenu(u);
    } else if (act === "item") {
      openItemMenu(u);
    } else if (act === "defend") {
      hideCommands();
      u._defending = true;
      setLog(u.name + " は みをまもっている！");
      wait(600, checkAfterPlayerAction);
    } else if (act === "run") {
      if (enemy.isBoss) return;
      hideCommands();
      if (Math.random() < 0.78) {
        window.SL.Audio.playSE("run");
        setLog("パーティは うまく にげきった！");
        wait(700, function() { endBattle("escaped"); });
      } else {
        setLog("しかし まわりこまれてしまった！");
        wait(650, enemyTurn);
      }
    }
  }

  function openSparkQuiz(u) {
    cmdBox.style.display = "none";
    var opts = enemy.allSubjects ? {} : (enemy.isBoss && enemy.pattern ? { pattern: enemy.pattern } : { subject: enemy.subject });
    var target = window.SL.DB.random(opts);
    var q = window.SL.DB.generateQuiz(target);
    var eff = window.SL.State.getEffectiveStats(u);
    var label = enemy.allSubjects ? ("全12教科領域ランダム：" + target.subject) : (enemy.isBoss ? ("弱点類型：" + enemy.pattern) : ("弱点教科：" + enemy.subject));

    var html = '<div class="bquiz-prompt">★ひらめき発動！（' + esc(label) + '）\n' + esc(q.prompt) + '</div>';
    for (var i = 0; i < q.choices.length; i++) {
      html += '<button type="button" class="choice-btn" data-sq="' + i + '">' + (i + 1) + '. ' + esc(q.choices[i].text) + '</button>';
    }
    html += '<button type="button" class="bcmd-btn" id="sq-cancel" style="width:100%;margin-top:4px;">← もどる</button>';
    subPanel.innerHTML = html;
    subPanel.classList.add("open");

    document.getElementById("sq-cancel").addEventListener("click", function() {
      window.SL.Audio.playSE("cancel");
      showCommands();
    });

    var cBtns = subPanel.querySelectorAll("[data-sq]");
    for (var j = 0; j < cBtns.length; j++) {
      (function(idx) {
        cBtns[idx].addEventListener("click", function() {
          hideCommands();
          var picked = q.choices[idx];
          if (picked.correct) {
            var isNew = window.SL.State.master(q.target.id);
            sparkBonus = Math.min(0.45, sparkBonus + 0.35);
            var isGen3 = (window.SL.State.get().generation || 1) >= 3;
            var dObj = window.SL.State.getDifficulty();
            var mult = (isGen3 ? 1.75 : 1.5) * (dObj.sparkBonusMult || 1.0);
            var defPen = dObj.id === "master" ? 0.12 : 0.22;
            var dmg = Math.max(16, Math.floor((eff.atk + eff.wis) * atkBuff * mult) - Math.floor(enemy.def * defPen));
            enemy.hp = Math.max(0, enemy.hp - dmg);
            u.mp = Math.min(u.maxMp, u.mp + (isGen3 ? 6 : 4));
            if (isGen3) {
              var pList = window.SL.State.get().party;
              for (var h = 0; h < pList.length; h++) {
                if (pList[h].hp > 0) pList[h].hp = Math.min(pList[h].maxHp, pList[h].hp + 18);
              }
            }
            window.SL.Audio.playSE("spark");
            flashEnemy();
            renderEnemy();
            renderParty();
            setLog(
              "★ひらめき大成功！ " + (isGen3 ? "『三代統合ブレイク』" : "『統合ブレイク』") + "炸裂！！\n" +
              enemy.name + " に " + dmg + " の大ダメージ！" +
              (isGen3 ? "（全員HP+18・MP+6" : "（MP+4") + (isNew ? "／図鑑★習得！" : "") + "）"
            );
            wait(1100, checkAfterPlayerAction);
          } else {
            window.SL.State.discover(q.target.id);
            var rightTxt = q.mode === "k2" ? q.target.k2 : q.target.t2;
            var weakDmg = Math.max(2, Math.floor(eff.atk * 0.6));
            enemy.hp = Math.max(0, enemy.hp - weakDmg);
            window.SL.Audio.playSE("wrong");
            flashEnemy();
            renderEnemy();
            setLog(
              "おしい！ 正解は「" + rightTxt.slice(0, 42) + "…」\n" +
              u.name + " の かすめ攻撃！ " + enemy.name + " に " + weakDmg + " のダメージ。"
            );
            wait(1350, checkAfterPlayerAction);
          }
        });
      })(j);
    }
  }

  function openSkillMenu(u) {
    cmdBox.style.display = "none";
    var skills = u.skills || [];
    var html = '<div style="font-size:11px;color:#93c5fd;margin-bottom:5px;">' + esc(u.name) + ' の じゅもん・とくぎ（MP: ' + u.mp + '/' + u.maxMp + '）</div>';
    for (var i = 0; i < skills.length; i++) {
      var sName = skills[i];
      var sk = window.SL.Monsters.SKILLS[sName];
      if (!sk) continue;
      var can = u.mp >= sk.mp;
      html += '<button type="button" class="choice-btn" data-sk="' + esc(sName) + '"' + (can ? '' : ' disabled style="opacity:0.45;"') + '>' +
        esc(sName) + '（MP ' + sk.mp + '）— ' + esc(sk.desc) +
      '</button>';
    }
    html += '<button type="button" class="bcmd-btn" id="sk-cancel" style="width:100%;margin-top:4px;">← もどる</button>';
    subPanel.innerHTML = html;
    subPanel.classList.add("open");

    document.getElementById("sk-cancel").addEventListener("click", function() {
      window.SL.Audio.playSE("cancel");
      showCommands();
    });

    var sBtns = subPanel.querySelectorAll("[data-sk]");
    for (var j = 0; j < sBtns.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var sName = btn.getAttribute("data-sk");
          var sk = window.SL.Monsters.SKILLS[sName];
          if (!sk || u.mp < sk.mp) return;
          hideCommands();
          u.mp -= sk.mp;
          executeSkill(u, sName, sk);
        });
      })(sBtns[j]);
    }
  }

  function executeSkill(u, sName, sk) {
    var party = window.SL.State.get().party;
    var eff = window.SL.State.getEffectiveStats(u);

    if (sk.type === "heal_one") {
      var target = u;
      var minRatio = 2;
      for (var i = 0; i < party.length; i++) {
        if (party[i].hp > 0 && (party[i].hp / party[i].maxHp) < minRatio) {
          minRatio = party[i].hp / party[i].maxHp;
          target = party[i];
        }
      }
      var amt = sk.power + Math.floor(eff.wis * 0.6);
      target.hp = Math.min(target.maxHp, target.hp + amt);
      window.SL.Audio.playSE("heal");
      renderParty();
      setLog(u.name + " は " + sName + " を となえた！\n" + target.name + " のHPが " + amt + " かいふくした！");
      wait(800, checkAfterPlayerAction);
    } else if (sk.type === "heal_all") {
      var amtA = sk.power + Math.floor(eff.wis * 0.5);
      for (var j = 0; j < party.length; j++) {
        if (party[j].hp > 0) party[j].hp = Math.min(party[j].maxHp, party[j].hp + amtA);
      }
      window.SL.Audio.playSE("heal");
      renderParty();
      setLog(u.name + " は " + sName + " を となえた！\n味方全員のHPが " + amtA + " かいふくした！");
      wait(850, checkAfterPlayerAction);
    } else if (sk.type === "heal_full_all") {
      for (var jf = 0; jf < party.length; jf++) {
        if (party[jf].hp > 0) party[jf].hp = party[jf].maxHp;
      }
      window.SL.Audio.playSE("heal");
      renderParty();
      setLog(u.name + " は " + sName + " を となえた！\n生きている味方全員のHPが 完全回復した！");
      wait(850, checkAfterPlayerAction);
    } else if (sk.type === "heal_revive_all") {
      for (var jr = 0; jr < party.length; jr++) {
        party[jr].hp = party[jr].maxHp;
      }
      window.SL.Audio.playSE("heal");
      renderParty();
      setLog(u.name + " は " + sName + " を ささげた！\n倒れた仲間もよみがえり、全員のHPが完全回復した！");
      wait(900, checkAfterPlayerAction);
    } else if (sk.type === "revive") {
      var deadAlly = null;
      for (var d = 0; d < party.length; d++) {
        if (party[d].hp <= 0) { deadAlly = party[d]; break; }
      }
      if (deadAlly) {
        deadAlly.hp = Math.max(1, Math.floor(deadAlly.maxHp * sk.power));
        window.SL.Audio.playSE("heal");
        renderParty();
        setLog(u.name + " は " + sName + " を となえた！\n" + deadAlly.name + " が いきかえった！");
      } else {
        setLog(u.name + " は " + sName + " を となえたが、たおれている仲間はいなかった！");
      }
      wait(850, checkAfterPlayerAction);
    } else if (sk.type === "magic") {
      var dmgM = Math.max(5, Math.floor(sk.power + eff.wis * 0.95 - enemy.def * 0.2));
      enemy.hp = Math.max(0, enemy.hp - dmgM);
      window.SL.Audio.playSE("magic");
      flashEnemy();
      renderEnemy();
      setLog(u.name + " の " + sName + "！\n" + enemy.name + " に " + dmgM + " のダメージ！");
      wait(800, checkAfterPlayerAction);
    } else if (sk.type === "phys") {
      var dmgP = Math.max(4, Math.floor((eff.atk * atkBuff * sk.mult) - enemy.def * 0.35));
      enemy.hp = Math.max(0, enemy.hp - dmgP);
      window.SL.Audio.playSE("crit");
      flashEnemy();
      renderEnemy();
      setLog(u.name + " の とくぎ「" + sName + "」！\n" + enemy.name + " に " + dmgP + " のダメージ！");
      wait(800, checkAfterPlayerAction);
    } else if (sk.type === "buff_atk") {
      atkBuff = Math.min(1.8, atkBuff * sk.power);
      window.SL.Audio.playSE("magic");
      setLog(u.name + " は " + sName + " を となえた！\n味方全員の こうげき力が あがった！");
      wait(800, checkAfterPlayerAction);
    } else if (sk.type === "buff_def") {
      defBuff = Math.min(1.8, defBuff * sk.power);
      window.SL.Audio.playSE("magic");
      setLog(u.name + " は " + sName + " を となえた！\n味方全員の しゅび力が あがった！");
      wait(800, checkAfterPlayerAction);
    }
  }

  function openItemMenu(u) {
    cmdBox.style.display = "none";
    var st = window.SL.State.get();
    var defs = window.SL.State.ITEM_DEFS;
    var usable = [];
    for (var i = 0; i < st.items.length; i++) {
      var it = st.items[i];
      if (defs[it.name] && defs[it.name].usableBattle && it.qty > 0) usable.push(it);
    }
    var html = '<div style="font-size:11px;color:#93c5fd;margin-bottom:5px;">つかう どうぐを えらぼう</div>';
    if (usable.length === 0) {
      html += '<div style="font-size:11.5px;color:#94a3b8;padding:6px;">戦闘中につかえる どうぐがない！</div>';
    } else {
      for (var j = 0; j < usable.length; j++) {
        html += '<button type="button" class="choice-btn" data-bi="' + esc(usable[j].name) + '">' +
          esc(usable[j].name) + '（残り' + usable[j].qty + '）— ' + esc(usable[j].desc) +
        '</button>';
      }
    }
    html += '<button type="button" class="bcmd-btn" id="bi-cancel" style="width:100%;margin-top:4px;">← もどる</button>';
    subPanel.innerHTML = html;
    subPanel.classList.add("open");

    document.getElementById("bi-cancel").addEventListener("click", function() {
      window.SL.Audio.playSE("cancel");
      showCommands();
    });

    var bBtns = subPanel.querySelectorAll("[data-bi]");
    for (var k = 0; k < bBtns.length; k++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var name = btn.getAttribute("data-bi");
          var def = defs[name];
          if (!def || !window.SL.State.consumeItem(name)) return;
          hideCommands();
          var party = st.party;
          if (def.type === "heal_hp") {
            var tgt = u;
            var minR = 2;
            for (var p = 0; p < party.length; p++) {
              if (party[p].hp > 0 && party[p].hp / party[p].maxHp < minR) {
                minR = party[p].hp / party[p].maxHp;
                tgt = party[p];
              }
            }
            tgt.hp = Math.min(tgt.maxHp, tgt.hp + def.power);
            window.SL.Audio.playSE("heal");
            renderParty();
            setLog(u.name + " は " + name + " を つかった！\n" + tgt.name + " のHPが " + def.power + " かいふくした！");
          } else if (def.type === "heal_mp") {
            u.mp = Math.min(u.maxMp, u.mp + def.power);
            window.SL.Audio.playSE("heal");
            renderParty();
            setLog(u.name + " は " + name + " を つかった！\n" + u.name + " のMPが " + def.power + " かいふくした！");
          } else if (def.type === "elixir_all") {
            for (var ep = 0; ep < party.length; ep++) {
              if (party[ep].hp > 0) {
                party[ep].hp = Math.min(party[ep].maxHp, party[ep].hp + def.power);
                party[ep].mp = Math.min(party[ep].maxMp, party[ep].mp + 40);
              }
            }
            window.SL.Audio.playSE("heal");
            renderParty();
            setLog(u.name + " は " + name + " を つかった！\n味方全員のHP・MPが大きく回復した！");
          } else if (def.type === "revive") {
            var deadA = null;
            for (var d = 0; d < party.length; d++) {
              if (party[d].hp <= 0) { deadA = party[d]; break; }
            }
            if (deadA) {
              deadA.hp = deadA.maxHp;
              window.SL.Audio.playSE("heal");
              renderParty();
              setLog(u.name + " は " + name + " を つかった！\n" + deadA.name + " が 全快で いきかえった！");
            } else {
              window.SL.State.addItem(name, 1);
              setLog("たおれている 仲間はいなかった！（消費しなかった）");
            }
          }
          wait(750, checkAfterPlayerAction);
        });
      })(bBtns[k]);
    }
  }

  function checkAfterPlayerAction() {
    if (enemy.hp <= 0) {
      handleVictory();
      return;
    }
    advanceTurn();
  }

  function advanceTurn() {
    var next = findNextAlive(actingIdx + 1);
    if (next !== -1) {
      actingIdx = next;
      showCommands();
    } else {
      enemyTurn();
    }
  }

  function enemyTurn() {
    hideCommands();
    var party = window.SL.State.get().party;
    var alive = [];
    for (var i = 0; i < party.length; i++) {
      if (party[i].hp > 0) alive.push(party[i]);
    }
    if (alive.length === 0) { handleDefeat(); return; }

    var tgt = alive[Math.floor(Math.random() * alive.length)];
    var effTgt = window.SL.State.getEffectiveStats(tgt);
    var dObj = window.SL.State.getDifficulty();
    var useSkill = enemy.skills.length > 0 && Math.random() < (enemy.isBoss ? dObj.skillRateBoss : dObj.skillRateNormal);
    var dmg = 0;
    var msg = "";

    if (useSkill) {
      var sName = enemy.skills[Math.floor(Math.random() * enemy.skills.length)];
      dmg = Math.max(2, Math.floor((enemy.atk * 1.25) - (effTgt.def * defBuff * 0.48)));
      if (tgt._defending) dmg = Math.max(1, Math.floor(dmg * 0.5));
      msg = enemy.name + " の 「" + sName + "」！\n" + tgt.name + " は " + dmg + " のダメージをうけた！";
    } else {
      dmg = Math.max(1, Math.floor((enemy.atk * 1.05) - (effTgt.def * defBuff * 0.52)) + Math.floor(Math.random() * 3) - 1);
      if (tgt._defending) dmg = Math.max(1, Math.floor(dmg * 0.5));
      msg = enemy.name + " の こうげき！\n" + tgt.name + " は " + dmg + " のダメージをうけた！";
    }

    tgt.hp = Math.max(0, tgt.hp - dmg);
    window.SL.Audio.playSE("damage");
    if (tgt.hp <= 0) msg += "\n" + tgt.name + " は ちからつきた…！";
    renderParty();
    setLog(msg);

    for (var k = 0; k < party.length; k++) party[k]._defending = false;

    wait(850, function() {
      if (allPartyDead()) {
        handleDefeat();
      } else {
        actingIdx = findNextAlive(0);
        showCommands();
      }
    });
  }

  function handleVictory() {
    enemyCanvas.classList.add("defeated");
    window.SL.Audio.playSE("fanfare");
    var st = window.SL.State.get();
    st.battlesWon = (st.battlesWon || 0) + 1;
    if (enemy.isBoss && window.SL.State.getDifficultyId() === "master") {
      st.masterBossWins = (st.masterBossWins || 0) + 1;
    }
    window.SL.State.addGold(enemy.gold);
    var lvLogs = window.SL.State.grantExpAll(enemy.exp);

    var lines = [
      enemy.name + " を やっつけた！",
      enemy.exp + " の けいけんち と " + enemy.gold + "G を てにいれた！"
    ];
    for (var i = 0; i < lvLogs.length; i++) lines.push(lvLogs[i]);

    if (Math.random() < 0.25) {
      var dropName = enemy.maxHp >= 60 ? "特上かいふく草" : "かいふく草";
      window.SL.State.addItem(dropName, 1);
      lines.push(enemy.name + " は 「" + dropName + "」を おとしていった！");
    }

    renderParty();
    setLog(lines.join("\n"));

    wait(1350, function() {
      var sp = enemy.species;
      var totalAllies = st.party.length + st.wagon.length;
      var dObjV = window.SL.State.getDifficulty();
      var rate = (sp.recruitRate || 0) + sparkBonus + (dObjV.recruitBonus || 0);
      if (!enemy.isBoss && totalAllies < 12 && Math.random() < rate) {
        askRecruit(sp);
      } else {
        showContinueBtn("victory");
      }
    });
  }

  function askRecruit(sp) {
    window.SL.Audio.playSE("recruit");
    enemyCanvas.classList.remove("defeated");
    setLog("なんと！ " + sp.name + "（" + sp.subject + "）が 目をかがやかせて\nいっしょに旅をしたそうに こちらをみている！");

    subPanel.innerHTML =
      '<div style="font-size:12px;color:#fde68a;font-weight:700;margin-bottom:6px;">' + esc(sp.name) + '（愛称：' + esc(sp.nick) + '）を なかまにしますか？</div>' +
      '<button type="button" class="choice-btn selected" id="rec-yes">▶ はい、なかまにする！</button>' +
      '<button type="button" class="choice-btn" id="rec-no">　 いいえ、みおくる</button>';
    subPanel.classList.add("open");

    document.getElementById("rec-yes").addEventListener("click", function() {
      var res = window.SL.State.recruitMonster(sp);
      subPanel.classList.remove("open");
      window.SL.Audio.playSE("chest");
      renderParty();
      if (res.ok) {
        var place = res.where === "party" ? "戦闘パーティに 加わった！" : "馬車（控え枠）へ 向かった！";
        setLog(sp.nick + "（" + sp.name + "）が " + place);
      } else {
        setLog("馬車がいっぱいだった…！");
      }
      wait(1100, function() { endBattle("victory"); });
    });

    document.getElementById("rec-no").addEventListener("click", function() {
      subPanel.classList.remove("open");
      window.SL.Audio.playSE("cancel");
      setLog(sp.name + " は さみしそうに さっていった…。");
      wait(850, function() { endBattle("victory"); });
    });
  }

  function showContinueBtn(result) {
    subPanel.innerHTML = '<button type="button" class="bcmd-btn spark" id="btl-done-btn" style="width:100%;">▼ つぎへすすむ（A / Enter）</button>';
    subPanel.classList.add("open");
    document.getElementById("btl-done-btn").addEventListener("click", function() {
      window.SL.Audio.playSE("confirm");
      endBattle(result);
    });
  }

  function handleDefeat() {
    window.SL.Audio.playSE("wrong");
    var st = window.SL.State.get();
    var homeToAltar = st.visitedZooms && st.visitedZooms.indexOf("star_altar") !== -1;
    var homeToTogo = st.visitedZooms && st.visitedZooms.indexOf("togo_city") !== -1;
    var dObjD = window.SL.State.getDifficulty();
    var lossRate = dObjD.defeatGoldLoss !== undefined ? dObjD.defeatGoldLoss : 0.5;
    var goldNote = lossRate <= 0 ? "（難易度やさしい特典：所持金は減らなかった！）" : "（所持金が半分になった）";
    var destMsg = homeToAltar
      ? "星の祭壇の巫女の祈りにみちびかれ もどった。"
      : (homeToTogo ? "統合の都トーゴの宿へ はこばれた。" : "母セラの祈りにみちびかれ マナビアの自宅へ もどった。");
    setLog("パーティは ぜんめつしてしまった…！\n" + destMsg + goldNote);
    if (lossRate > 0) st.gold = Math.floor(st.gold * (1 - lossRate));
    window.SL.State.healAll();
    if (homeToAltar) {
      st.mapId = "star_altar"; st.x = 7; st.y = 10; st.dir = "up";
    } else if (homeToTogo) {
      st.mapId = "togo_city"; st.x = 8; st.y = 13; st.dir = "up";
    } else {
      st.mapId = "manabia_home"; st.x = 5; st.y = 4; st.dir = "down";
    }
    wait(1300, function() { showContinueBtn("defeat"); });
  }

  function endBattle(result) {
    active = false;
    overlay.classList.remove("open");
    subPanel.classList.remove("open");
    var st = window.SL.State.get();
    var m = window.SL.Maps.get(st.mapId);
    if (m && m.bgm) window.SL.Audio.playBGM(m.bgm);
    if (window.SL.Ach) window.SL.Ach.checkAll();
    window.SL.UI.updateHUD();
    var cb = onBattleEnd;
    onBattleEnd = null;
    if (cb) cb(result);
  }

  function start(species, bgType, callback) {
    active = true;
    enemy = window.SL.Monsters.createEnemy(species);
    onBattleEnd = callback || null;
    atkBuff = 1.0;
    defBuff = 1.0;
    sparkBonus = 0;
    zoneType = bgType || "field";

    overlay.className = "open";
    if (enemy.isSuperBoss) overlay.classList.add("bg-superboss");
    else if (enemy.isLastBoss) overlay.classList.add("bg-lastboss");
    else if (enemy.isBoss) overlay.classList.add("bg-boss");
    else if (zoneType === "hidden_dungeon_1") overlay.classList.add("bg-hidden1");
    else if (zoneType === "hidden_dungeon_2") overlay.classList.add("bg-hidden2");
    else if (zoneType === "hidden_dungeon_3") overlay.classList.add("bg-hidden3");
    else if (zoneType === "demon_castle_1f") overlay.classList.add("bg-castle");
    else if (zoneType === "shrine_wisdom" || zoneType.indexOf("tower_") === 0) overlay.classList.add("bg-shrine");

    enemyCanvas.classList.remove("hit", "defeated");
    window.SL.Monsters.drawMonster(enemyCanvas, species);
    renderEnemy();
    actingIdx = findNextAlive(0);
    renderParty();

    window.SL.Audio.playBGM(enemy.isSuperBoss ? "superboss" : (enemy.isLastBoss ? "lastboss" : (enemy.isBoss ? "boss" : "battle")));
    hideCommands();
    setLog((enemy.isBoss ? "【ボス出現！】" : "") + enemy.name + "（" + enemy.subject + "）が あらわれた！");
    wait(850, showCommands);
  }

  window.SL.Battle = {
    init: function() {
      overlay = document.getElementById("battle-overlay");
      partyRow = document.getElementById("battle-party-row");
      enemyPill = document.getElementById("enemy-info-pill");
      enemyHpFill = document.getElementById("enemy-hp-fill");
      enemyCanvas = document.getElementById("enemy-canvas");
      logBox = document.getElementById("battle-log");
      cmdBox = document.getElementById("battle-cmd-grid");
      subPanel = document.getElementById("battle-subpanel");
    },
    isActive: function() { return active; },
    start: start,
    triggerConfirmKey: function() {
      if (!active) return;
      var doneBtn = document.getElementById("btl-done-btn");
      if (doneBtn) { doneBtn.click(); return; }
      var recYes = document.getElementById("rec-yes");
      if (recYes) { recYes.click(); return; }
    }
  };
})();
