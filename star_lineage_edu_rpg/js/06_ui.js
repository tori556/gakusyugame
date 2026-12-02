(function() {
  window.SL = window.SL || {};

  var dlgBox, dlgSpeaker, dlgText, dlgNext;
  var choiceBox, menuOverlay, menuTitle, menuTabs, menuBody, toastEl, diffOverlay, modalOverlay;
  var hudLoc, hudStat;

  var dlgQueue = [];
  var dlgIdx = 0;
  var dlgFullText = "";
  var dlgCharIdx = 0;
  var dlgTimer = null;
  var dlgOnDone = null;
  var dlgActive = false;

  var choiceActive = false;
  var choiceItems = [];
  var choiceCursor = 0;
  var choiceOnSelect = null;

  var menuOpen = false;
  var diffOpen = false;
  var modalOpen = false;
  var slotRangeFilter = "saved";
  var activeTab = "status";
  var shopMode = null; // { title, list }
  var equipTargetIdx = 0;

  var encyFilter = { subject: "", pattern: "", school: "", keyword: "" };
  var encySelectedId = null;
  var encyPage = 0;
  var ENCY_PAGE_SIZE = 25;

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function() {
      toastEl.classList.remove("show");
    }, 2400);
  }

  function updateHUD() {
    var st = window.SL.State.get();
    var m = window.SL.Maps.get(st.mapId);
    if (hudLoc) hudLoc.textContent = (m ? m.name : st.mapId);
    if (hudStat) {
      var h = st.party[0];
      var slotTag = "S" + window.SL.State.getActiveSlot() + (window.SL.State.isDirty() ? "*" : "");
      hudStat.textContent =
        (st.gameCleared ? "★" : "") + h.name + " Lv." + h.lv +
        " " + st.gold + "G [" + slotTag + "] ★" + window.SL.State.countMastered();
    }
    var diffBtn = document.getElementById("btn-diff");
    if (diffBtn && window.SL.State) {
      var dObj = window.SL.State.getDifficulty();
      diffBtn.textContent = "難:" + dObj.shortName;
      diffBtn.className = "top-btn diff-" + dObj.id;
    }
  }

  // ---- Dialogue ----
  function startDialogue(speaker, lines, onDone) {
    if (typeof lines === "string") lines = [lines];
    dlgQueue = lines || [""];
    dlgIdx = 0;
    dlgOnDone = onDone || null;
    dlgActive = true;
    dlgBox.classList.add("open");
    dlgSpeaker.textContent = speaker || "メッセージ";
    dlgSpeaker.style.display = speaker ? "inline-block" : "none";
    renderCurrentLine();
  }

  function renderCurrentLine() {
    clearInterval(dlgTimer);
    dlgFullText = dlgQueue[dlgIdx] || "";
    dlgCharIdx = 0;
    dlgText.textContent = "";
    dlgNext.style.visibility = "hidden";
    dlgTimer = setInterval(function() {
      dlgCharIdx += 2;
      if (dlgCharIdx >= dlgFullText.length) {
        dlgText.textContent = dlgFullText;
        clearInterval(dlgTimer);
        dlgTimer = null;
        dlgNext.style.visibility = "visible";
      } else {
        dlgText.textContent = dlgFullText.slice(0, dlgCharIdx);
        if (dlgCharIdx % 6 === 0) window.SL.Audio.playSE("talk");
      }
    }, 22);
  }

  function advanceDialogue() {
    if (!dlgActive) return;
    if (dlgTimer) {
      clearInterval(dlgTimer);
      dlgTimer = null;
      dlgText.textContent = dlgFullText;
      dlgNext.style.visibility = "visible";
      return;
    }
    window.SL.Audio.playSE("confirm");
    dlgIdx++;
    if (dlgIdx < dlgQueue.length) {
      renderCurrentLine();
    } else {
      dlgActive = false;
      dlgBox.classList.remove("open");
      var cb = dlgOnDone;
      dlgOnDone = null;
      if (cb) cb();
    }
  }

  // ---- Choice Menu ----
  function showChoices(speaker, promptLine, choices, onSelect) {
    choiceActive = true;
    choiceItems = choices;
    choiceCursor = 0;
    choiceOnSelect = onSelect;

    dlgActive = false;
    clearInterval(dlgTimer);
    dlgTimer = null;
    dlgBox.classList.add("open");
    dlgSpeaker.textContent = speaker || "せんたく";
    dlgSpeaker.style.display = "inline-block";
    dlgText.textContent = promptLine || "";
    dlgNext.style.visibility = "hidden";

    renderChoices();
    choiceBox.classList.add("open");
  }

  function renderChoices() {
    var html = "";
    for (var i = 0; i < choiceItems.length; i++) {
      var cls = i === choiceCursor ? "choice-btn selected" : "choice-btn";
      var prefix = i === choiceCursor ? "▶ " : "　 ";
      html += '<button type="button" class="' + cls + '" data-cidx="' + i + '">' + prefix + esc(choiceItems[i].label) + "</button>";
    }
    choiceBox.innerHTML = html;
    var btns = choiceBox.querySelectorAll(".choice-btn");
    for (var j = 0; j < btns.length; j++) {
      (function(idx) {
        btns[idx].addEventListener("click", function() {
          choiceCursor = idx;
          confirmChoice();
        });
      })(j);
    }
  }

  function moveChoice(delta) {
    if (!choiceActive) return;
    choiceCursor = (choiceCursor + delta + choiceItems.length) % choiceItems.length;
    window.SL.Audio.playSE("cursor");
    renderChoices();
  }

  function confirmChoice() {
    if (!choiceActive) return;
    var picked = choiceItems[choiceCursor];
    choiceActive = false;
    choiceBox.classList.remove("open");
    dlgBox.classList.remove("open");
    window.SL.Audio.playSE("confirm");
    if (choiceOnSelect) {
      var cb = choiceOnSelect;
      choiceOnSelect = null;
      cb(picked, choiceCursor);
    }
  }

  // ---- Difficulty Selection Modal ----
  function openDifficultyModal(mode, onPicked, opts) {
    if (!diffOverlay) return;
    opts = opts || {};
    diffOpen = true;
    var curId = window.SL.State.getDifficultyId();
    var order = window.SL.State.DIFFICULTY_ORDER;
    var defs = window.SL.State.DIFFICULTIES;
    var isNew = mode === "new";
    var nameBadge = (isNew && opts.heroName) ? '（主人公：' + esc(opts.heroName) + '）' : '';

    var html =
      '<div class="menu-head">' +
        '<h2>' + (isNew ? 'STEP 2/2：難易度を選ぼう' + nameBadge : '難易度モードの変更（いつでも切替OK）') + '</h2>' +
        '<button type="button" class="menu-close" id="diff-close-btn">' + (isNew ? '← 名前へもどる' : '✕ とじる') + '</button>' +
      '</div>' +
      '<div style="font-size:11px;color:#93c5fd;margin-bottom:7px;line-height:1.45;">' +
        (isNew
          ? '※難易度は冒険の途中でも、画面上の「難:〇〇」ボタンやメニューからいつでも変更できます。'
          : '※次のバトルや★ひらめきクイズから即座に反映されます（変更内容はセーブ時に保存されます）。') +
      '</div>' +
      '<div class="diff-body">';

    for (var i = 0; i < order.length; i++) {
      var id = order[i];
      var d = defs[id];
      var isCur = (!isNew && id === curId) || (isNew && id === "normal");
      var tagText = (!isNew && id === curId) ? "選択中" : (isNew && id === "normal" ? "おすすめ" : d.subtitle);
      html += '<button type="button" class="diff-card d-' + id + (isCur ? ' current' : '') + '" data-diff-pick="' + id + '">' +
        '<div class="diff-card-head">' +
          '<span class="diff-card-name">▶ ' + esc(d.name) + '（' + esc(d.subtitle) + '）</span>' +
          '<span class="diff-card-tag">' + esc(tagText) + '</span>' +
        '</div>' +
        '<div class="diff-card-desc">' + esc(d.desc) + '</div>' +
        '<div class="diff-card-specs">' + esc(d.specs) + '</div>' +
      '</button>';
    }
    html += '</div>';

    diffOverlay.innerHTML = html;
    diffOverlay.classList.add("open");
    window.SL.Audio.playSE("confirm");

    document.getElementById("diff-close-btn").addEventListener("click", function() {
      closeDifficultyModal();
      if (opts.onBack) opts.onBack();
    });

    var cards = diffOverlay.querySelectorAll("[data-diff-pick]");
    for (var j = 0; j < cards.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var pickedId = btn.getAttribute("data-diff-pick");
          diffOpen = false;
          diffOverlay.classList.remove("open");
          window.SL.Audio.playSE("confirm");
          if (onPicked) {
            onPicked(pickedId);
          } else {
            window.SL.State.setDifficulty(pickedId);
            updateHUD();
            var dObj = window.SL.State.getDifficulty(pickedId);
            showToast("難易度を「" + dObj.name + "」に変更しました！");
            if (menuOpen) renderMenu();
          }
        });
      })(cards[j]);
    }
  }

  function closeDifficultyModal() {
    if (!diffOpen) return;
    diffOpen = false;
    if (diffOverlay) diffOverlay.classList.remove("open");
    window.SL.Audio.playSE("cancel");
  }

  // ---- v3 Modals: Hero Name / 40-Slot Save & History / Delete / Exit Confirm ----
  function closeModal() {
    if (!modalOpen) return;
    modalOpen = false;
    if (modalOverlay) {
      modalOverlay.classList.remove("open");
      modalOverlay.innerHTML = "";
    }
    window.SL.Audio.playSE("cancel");
  }

  function openNameModal(mode, onConfirm, initialVal) {
    if (!modalOverlay) return;
    modalOpen = true;
    var isNew = mode === "new";
    var curName = initialVal !== undefined ? initialVal : (isNew ? "アルト" : window.SL.State.getHeroName());
    var presets = ["アルト", "ひかり", "ゆうき", "はる", "そら", "ミナト"];

    var chipsHtml = "";
    for (var i = 0; i < presets.length; i++) {
      chipsHtml += '<button type="button" class="name-chip" data-nchip="' + esc(presets[i]) + '">' + esc(presets[i]) + '</button>';
    }
    chipsHtml += '<button type="button" class="name-chip" data-nclear="1" style="background:#334155;color:#fca5a5;">クリア</button>';

    modalOverlay.innerHTML =
      '<div class="menu-head">' +
        '<h2>' + (isNew ? 'STEP 1/2：主人公の名前を決めよう' : '主人公の名前を変更する') + '</h2>' +
        '<button type="button" class="menu-close" id="modal-close-btn">' + (isNew ? '← タイトルへ' : '✕ とじる') + '</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="name-box">' +
          '<div style="font-size:11.5px;color:#cbd5e1;margin-bottom:6px;line-height:1.5;">' +
            (isNew
              ? 'あなたの分身となる主人公の名前を自由に入力してください（1〜10文字）。<br><span style="color:#93c5fd;">※冒険の途中でも MENU『つよさ』や『きろく』からいつでも変更できます。</span>'
              : '新しい主人公の名前を入力してください（1〜10文字）。会話やエンディングにも反映されます。') +
          '</div>' +
          '<input type="text" id="hero-name-input" class="name-input" maxlength="10" placeholder="名前を入力（例：アルト）" value="' + esc(curName) + '">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:4px;font-size:10.5px;">' +
            '<span id="hero-name-err" style="color:#f87171;"></span>' +
            '<span id="hero-name-len" style="color:#93c5fd;">' + curName.length + ' / 10文字</span>' +
          '</div>' +
          '<div style="font-size:10.5px;color:#94a3b8;margin-top:8px;">候補から選ぶこともできます：</div>' +
          '<div class="name-chips">' + chipsHtml + '</div>' +
        '</div>' +
        '<button type="button" class="action-btn gold" id="hero-name-ok" style="width:100%;padding:9px;font-size:13px;">' +
          (isNew ? '▶ この名前でつぎへ（難易度を選ぶ）' : '✔ この名前に変更する') +
        '</button>' +
      '</div>';

    modalOverlay.classList.add("open");
    window.SL.Audio.playSE("confirm");

    var inp = document.getElementById("hero-name-input");
    var lenEl = document.getElementById("hero-name-len");
    var errEl = document.getElementById("hero-name-err");

    function updateLen() {
      lenEl.textContent = inp.value.length + " / 10文字";
      errEl.textContent = "";
    }
    inp.addEventListener("input", updateLen);

    function submitName() {
      var clean = window.SL.State.sanitizeName(inp.value);
      if (!clean) {
        window.SL.Audio.playSE("wrong");
        errEl.textContent = "※ 1文字以上の名前を入力してください";
        inp.focus();
        return;
      }
      modalOpen = false;
      modalOverlay.classList.remove("open");
      modalOverlay.innerHTML = "";
      window.SL.Audio.playSE("confirm");
      if (isNew) {
        if (onConfirm) onConfirm(clean);
      } else {
        window.SL.State.setHeroName(clean);
        updateHUD();
        showToast("主人公の名前を「" + clean + "」に変更しました！");
        if (menuOpen) renderMenu();
        if (onConfirm) onConfirm(clean);
      }
    }

    document.getElementById("modal-close-btn").addEventListener("click", closeModal);
    document.getElementById("hero-name-ok").addEventListener("click", submitName);
    inp.addEventListener("keydown", function(e) {
      if (e.key === "Enter") { e.preventDefault(); submitName(); }
      if (e.key === "Escape") { e.preventDefault(); closeModal(); }
    });

    var chips = modalOverlay.querySelectorAll("[data-nchip]");
    for (var j = 0; j < chips.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          inp.value = btn.getAttribute("data-nchip");
          updateLen();
          window.SL.Audio.playSE("cursor");
        });
      })(chips[j]);
    }
    var clrBtn = modalOverlay.querySelector("[data-nclear]");
    if (clrBtn) {
      clrBtn.addEventListener("click", function() {
        inp.value = "";
        updateLen();
        inp.focus();
        window.SL.Audio.playSE("cursor");
      });
    }
    setTimeout(function() { try { inp.focus(); inp.select(); } catch (e) {} }, 40);
  }

  function openDeleteConfirm(slotNo, slotMeta, onAfter) {
    if (!modalOverlay) return;
    modalOpen = true;
    var cur = slotMeta && slotMeta.current;
    var hCnt = (slotMeta && slotMeta.history) ? slotMeta.history.length : 0;

    modalOverlay.innerHTML =
      '<div class="menu-head">' +
        '<h2>セーブデータの削除確認</h2>' +
        '<button type="button" class="menu-close" id="del-cancel-x">← もどる</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="stat-card" style="border-color:#ef4444;">' +
          '<div style="font-size:13px;font-weight:900;color:#fca5a5;margin-bottom:6px;">⚠ スロット ' + slotNo + ' を本当に削除しますか？</div>' +
          (cur
            ? '<div style="font-size:11.5px;color:#e2e8f0;line-height:1.6;">' +
                '・主人公：<strong>' + esc(cur.heroName) + '</strong>（Lv.' + cur.lv + '）<br>' +
                '・場所：' + esc(cur.mapName) + '<br>' +
                '・保存日時：' + esc(cur.savedAt) + '<br>' +
                '・履歴データ：' + (hCnt > 0 ? ('1つ前' + (hCnt >= 2 ? '・2つ前' : '') + ' の計' + hCnt + '件も一緒に削除されます') : 'なし') +
              '</div>'
            : '') +
          '<div style="font-size:11px;color:#fde68a;margin-top:8px;">※一度削除したデータは元に戻せません。</div>' +
        '</div>' +
        '<button type="button" class="exit-action-btn no-save" id="del-confirm-yes">🗑 はい、スロット ' + slotNo + ' を完全に削除する</button>' +
        '<button type="button" class="exit-action-btn" id="del-confirm-no">✕ キャンセル（削除しない）</button>' +
      '</div>';

    modalOverlay.classList.add("open");
    window.SL.Audio.playSE("cursor");

    function goBack() {
      if (onAfter) onAfter(false);
      else closeModal();
    }
    document.getElementById("del-cancel-x").addEventListener("click", goBack);
    document.getElementById("del-confirm-no").addEventListener("click", goBack);
    document.getElementById("del-confirm-yes").addEventListener("click", function() {
      window.SL.State.deleteSlot(slotNo);
      window.SL.Audio.playSE("cancel");
      showToast("スロット " + slotNo + " のセーブデータを削除しました");
      updateHUD();
      if (window.SL.Engine && window.SL.Engine.refreshTitleButtons) window.SL.Engine.refreshTitleButtons();
      if (onAfter) onAfter(true);
      else closeModal();
    });
  }

  function openSlotModal(mode, opts) {
    if (!modalOverlay) return;
    opts = opts || {};
    modalOpen = true;

    var slots = window.SL.State.listSlots();
    var savedCount = window.SL.State.countSavedSlots();
    var curActive = window.SL.State.getActiveSlot();

    // Pick initial range smartly if caller didn't keep current filter
    if (!opts._keepFilter) {
      if (mode === "load") {
        slotRangeFilter = savedCount > 0 ? "saved" : "1-10";
      } else {
        if (curActive <= 10) slotRangeFilter = "1-10";
        else if (curActive <= 20) slotRangeFilter = "11-20";
        else if (curActive <= 30) slotRangeFilter = "21-30";
        else slotRangeFilter = "31-40";
      }
    }

    var titleMap = {
      load: "つづきから（全40枠／保存済 " + savedCount + "件）",
      save: "まなびの記録に保存（全40枠／2つ前まで履歴保持）",
      save_exit: "保存先スロットを選んで終了（全40枠）"
    };

    var ranges = [
      { id: "saved", label: "保存済(" + savedCount + ")" },
      { id: "1-10",  label: "1〜10" },
      { id: "11-20", label: "11〜20" },
      { id: "21-30", label: "21〜30" },
      { id: "31-40", label: "31〜40" }
    ];

    var filterHtml = '<div class="slot-filter-bar">';
    for (var f = 0; f < ranges.length; f++) {
      var rf = ranges[f];
      filterHtml += '<button type="button" class="slot-pill' + (slotRangeFilter === rf.id ? ' active' : '') + '" data-srange="' + rf.id + '">' + esc(rf.label) + '</button>';
    }
    filterHtml += '</div>';

    var indices = [];
    if (slotRangeFilter === "saved") {
      for (var i = 0; i < slots.length; i++) {
        if (slots[i] && slots[i].current) indices.push(i);
      }
    } else {
      var parts = slotRangeFilter.split("-");
      var sIdx = parseInt(parts[0], 10) - 1;
      var eIdx = parseInt(parts[1], 10) - 1;
      for (var k = sIdx; k <= eIdx; k++) indices.push(k);
    }

    var listHtml = "";
    if (indices.length === 0) {
      listHtml = '<div class="stat-card" style="color:#94a3b8;text-align:center;padding:16px;">保存済みのセーブデータがありません。<br>上の「1〜10」などの番号タブから空きスロットを確認できます。</div>';
    } else {
      for (var n = 0; n < indices.length; n++) {
        var idx = indices[n];
        var sNo = idx + 1;
        var entry = slots[idx];
        var isCurSlot = (sNo === curActive && !(window.SL.Engine && window.SL.Engine.isInTitle && window.SL.Engine.isInTitle()));

        if (!entry || !entry.current) {
          listHtml += '<div class="slot-card empty">' +
            '<span style="color:#94a3b8;font-size:11.5px;font-weight:700;">スロット ' + sNo + '（空き）</span>' +
            (mode === "save" || mode === "save_exit"
              ? '<button type="button" class="slot-btn gold" data-ssave="' + sNo + '">💾 ここに保存' + (mode === "save_exit" ? 'して終了' : '') + '</button>'
              : '<span style="font-size:10px;color:#475569;">データなし</span>') +
          '</div>';
        } else {
          var c = entry.current;
          var hList = entry.history || [];
          var diffColor = c.diffColor || "#3b82f6";
          var diffShort = c.diffShort || "ふつう";

          listHtml += '<div class="slot-card occupied' + (isCurSlot ? ' active-slot' : '') + '">' +
            '<div class="slot-head">' +
              '<span class="slot-title">スロット ' + sNo + (isCurSlot ? ' <span class="badge badge-star">プレイ中</span>' : '') + ' ' + (c.gameCleared ? '★' : '') + esc(c.heroName) + ' Lv.' + c.lv + '</span>' +
              '<span class="slot-time">' + esc(window.SL.State.shortDateTime(c.savedAt)) + '</span>' +
            '</div>' +
            '<div class="slot-meta">' +
              '<span class="badge" style="background:' + diffColor + ';font-size:9px;margin-right:4px;">' + esc(diffShort) + '</span>' +
              esc(c.mapName) + ' ｜ ' + c.gold + 'G ｜ ★' + c.masteredCount + '単元' +
              '<br><span style="color:#94a3b8;">' + esc(c.chapter) + '</span>' +
            '</div>' +
            '<div class="slot-actions">';

          if (mode === "save" || mode === "save_exit") {
            listHtml += '<button type="button" class="slot-btn gold" data-ssave="' + sNo + '">💾 上書き保存' + (mode === "save_exit" ? 'して終了' : '（履歴保持）') + '</button>';
          }
          if (mode === "load" || mode === "save") {
            listHtml += '<button type="button" class="slot-btn primary" data-sload="' + sNo + '" data-sver="0">▶ 最新から開始</button>';
          }
          listHtml += '<button type="button" class="slot-btn danger" data-sdel="' + sNo + '">🗑 削除</button>';
          listHtml += '</div>';

          // 1つ前 / 2つ前 backup buttons (always startable!)
          if (mode !== "save_exit" && hList.length > 0) {
            for (var hi = 0; hi < hList.length; hi++) {
              var hm = hList[hi];
              var vNum = hi + 1; // 1 = 1つ前, 2 = 2つ前
              listHtml += '<button type="button" class="slot-btn hist" data-sload="' + sNo + '" data-sver="' + vNum + '">' +
                '⏪ ' + vNum + 'つ前から開始：' + esc(hm.heroName) + ' Lv.' + hm.lv + '（' + esc(hm.mapName) + '／' + esc(window.SL.State.shortDateTime(hm.savedAt)) + '）' +
              '</button>';
            }
          }

          listHtml += '</div>';
        }
      }
    }

    var noteText = mode === "save_exit"
      ? "保存するスロット（1〜40）を選ぶと、前のデータを最大2世代（1つ前・2つ前）残して保存し終了します。"
      : (mode === "save"
        ? "最大40件まで保存可能。上書きすると前のセーブが「1つ前」「2つ前」に自動バックアップされます。"
        : "最新データだけでなく「1つ前」「2つ前」の履歴からも冒険を再開できます。不要な枠は削除できます。");

    modalOverlay.innerHTML =
      '<div class="menu-head">' +
        '<h2>' + esc(titleMap[mode] || "セーブデータ管理") + '</h2>' +
        '<button type="button" class="menu-close" id="slot-close-btn">✕ とじる</button>' +
      '</div>' +
      '<div style="font-size:10.5px;color:#93c5fd;margin-bottom:6px;line-height:1.4;">' + esc(noteText) + '</div>' +
      filterHtml +
      '<div class="modal-body">' + listHtml + '</div>';

    modalOverlay.classList.add("open");

    document.getElementById("slot-close-btn").addEventListener("click", function() {
      if (opts.onBack) {
        modalOpen = false;
        modalOverlay.classList.remove("open");
        opts.onBack();
      } else {
        closeModal();
      }
    });

    // Filter pills
    var pills = modalOverlay.querySelectorAll("[data-srange]");
    for (var p = 0; p < pills.length; p++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          slotRangeFilter = btn.getAttribute("data-srange");
          window.SL.Audio.playSE("cursor");
          openSlotModal(mode, { _keepFilter: true, onLoaded: opts.onLoaded, onSaved: opts.onSaved, onBack: opts.onBack });
        });
      })(pills[p]);
    }

    // Save buttons
    var saveBtns = modalOverlay.querySelectorAll("[data-ssave]");
    for (var sb = 0; sb < saveBtns.length; sb++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var sNo = parseInt(btn.getAttribute("data-ssave"), 10);
          var res = window.SL.State.saveToSlot(sNo);
          if (!res.ok) {
            window.SL.Audio.playSE("wrong");
            showToast("保存に失敗しました（ブラウザの保存容量を確認してください）");
            return;
          }
          window.SL.Audio.playSE("chest");
          updateHUD();
          if (mode === "save_exit") {
            modalOpen = false;
            modalOverlay.classList.remove("open");
            modalOverlay.innerHTML = "";
            if (menuOpen) closeMenu();
            if (window.SL.Engine && window.SL.Engine.showTitle) {
              window.SL.Engine.showTitle("✅ スロット " + sNo + " に保存して終了しました（ブラウザを閉じても安心です）");
            }
          } else {
            showToast("スロット " + sNo + " に記録しました！（履歴 " + res.historyCount + "/2件保持）");
            if (menuOpen) renderMenu();
            openSlotModal(mode, { _keepFilter: true, onLoaded: opts.onLoaded, onSaved: opts.onSaved, onBack: opts.onBack });
          }
          if (opts.onSaved) opts.onSaved(sNo);
        });
      })(saveBtns[sb]);
    }

    // Load buttons (latest / 1つ前 / 2つ前)
    var loadBtns = modalOverlay.querySelectorAll("[data-sload]");
    for (var lb = 0; lb < loadBtns.length; lb++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var sNo = parseInt(btn.getAttribute("data-sload"), 10);
          var ver = parseInt(btn.getAttribute("data-sver"), 10) || 0;
          var res = window.SL.State.loadFromSlot(sNo, ver);
          if (!res.ok) {
            window.SL.Audio.playSE("wrong");
            showToast("データの読み込みに失敗しました");
            return;
          }
          modalOpen = false;
          modalOverlay.classList.remove("open");
          modalOverlay.innerHTML = "";
          if (menuOpen) {
            menuOpen = false;
            menuOverlay.classList.remove("open");
          }
          var verLabel = ver === 0 ? "最新" : (ver + "つ前");
          if (opts.onLoaded) {
            opts.onLoaded(sNo, ver, verLabel);
          } else if (window.SL.Engine && window.SL.Engine.enterLoadedGame) {
            window.SL.Engine.enterLoadedGame(sNo, verLabel);
          }
        });
      })(loadBtns[lb]);
    }

    // Delete buttons
    var delBtns = modalOverlay.querySelectorAll("[data-sdel]");
    for (var dbIdx = 0; dbIdx < delBtns.length; dbIdx++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var sNo = parseInt(btn.getAttribute("data-sdel"), 10);
          var entry = slots[sNo - 1];
          openDeleteConfirm(sNo, entry, function() {
            openSlotModal(mode, { _keepFilter: true, onLoaded: opts.onLoaded, onSaved: opts.onSaved, onBack: opts.onBack });
          });
        });
      })(delBtns[dbIdx]);
    }
  }

  function openExitModal() {
    if (!modalOverlay) return;
    modalOpen = true;
    var st = window.SL.State.get();
    var m = window.SL.Maps.get(st.mapId);
    var curSlot = window.SL.State.getActiveSlot();
    var isDirty = window.SL.State.isDirty();

    modalOverlay.innerHTML =
      '<div class="menu-head">' +
        '<h2>アプリ終了の確認（セーブ確認）</h2>' +
        '<button type="button" class="menu-close" id="exit-cancel-x">✕ とじる</button>' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="stat-card">' +
          '<div style="font-weight:900;color:#fde68a;font-size:13px;margin-bottom:5px;">冒険を終了しますか？</div>' +
          '<div style="font-size:11.5px;color:#cbd5e1;line-height:1.6;">' +
            '・主人公：<strong>' + esc(window.SL.State.getHeroName()) + '</strong>（Lv.' + st.party[0].lv + '）<br>' +
            '・現在地：' + esc(m ? m.name : st.mapId) + '<br>' +
            '・保存先スロット：<strong>スロット ' + curSlot + '</strong>（' + (isDirty ? '<span style="color:#fbbf24;">未保存の変更あり</span>' : '<span style="color:#6ee7b7;">保存済み</span>') + '）' +
          '</div>' +
          '<div style="font-size:10.5px;color:#93c5fd;margin-top:6px;">※保存すると、上書き前のデータも「1つ前」「2つ前」として自動的に残ります。</div>' +
        '</div>' +
        '<button type="button" class="exit-action-btn save-go" id="exit-save-cur">💾 スロット ' + curSlot + ' に保存して終了する</button>' +
        '<button type="button" class="exit-action-btn save-pick" id="exit-save-pick">📂 別のスロット（1〜40）を選んで保存して終了</button>' +
        '<button type="button" class="exit-action-btn no-save" id="exit-no-save">🚪 保存せずに終了する</button>' +
        '<button type="button" class="exit-action-btn" id="exit-cancel-btn">✕ キャンセル（冒険をつづける）</button>' +
      '</div>';

    modalOverlay.classList.add("open");
    window.SL.Audio.playSE("confirm");

    document.getElementById("exit-cancel-x").addEventListener("click", closeModal);
    document.getElementById("exit-cancel-btn").addEventListener("click", closeModal);

    document.getElementById("exit-save-cur").addEventListener("click", function() {
      var res = window.SL.State.saveToSlot(curSlot);
      if (!res.ok) {
        window.SL.Audio.playSE("wrong");
        showToast("保存に失敗しました。別スロットをお試しください。");
        return;
      }
      window.SL.Audio.playSE("chest");
      modalOpen = false;
      modalOverlay.classList.remove("open");
      modalOverlay.innerHTML = "";
      if (menuOpen) closeMenu();
      window.SL.Engine.showTitle("✅ スロット " + curSlot + " に保存して終了しました（ブラウザを閉じても安心です）");
    });

    document.getElementById("exit-save-pick").addEventListener("click", function() {
      window.SL.Audio.playSE("cursor");
      openSlotModal("save_exit", { onBack: openExitModal });
    });

    document.getElementById("exit-no-save").addEventListener("click", function() {
      window.SL.Audio.playSE("cancel");
      window.SL.State.clearDirty();
      modalOpen = false;
      modalOverlay.classList.remove("open");
      modalOverlay.innerHTML = "";
      if (menuOpen) closeMenu();
      window.SL.Engine.showTitle("保存せずに終了しました");
    });
  }

  // ---- Main Menu & Shop ----
  function openMenu(tab) {
    shopMode = null;
    menuOpen = true;
    activeTab = tab || "status";
    encySelectedId = null;
    menuOverlay.classList.add("open");
    window.SL.Audio.playSE("confirm");
    renderMenu();
  }

  function openShopPanel(title, list) {
    shopMode = { title: title, list: list };
    menuOpen = true;
    menuOverlay.classList.add("open");
    window.SL.Audio.playSE("confirm");
    renderShop();
  }

  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    shopMode = null;
    menuOverlay.classList.remove("open");
    window.SL.Audio.playSE("cancel");
    updateHUD();
  }

  function renderShop() {
    var st = window.SL.State.get();
    var defs = window.SL.State.ITEM_DEFS;
    menuTitle.textContent = shopMode.title + "（所持金：" + st.gold + " G）";
    menuTabs.innerHTML = '<div style="font-size:11px;color:#93c5fd;padding:3px 2px;">ほしい装備・どうぐをタップして購入できます（購入後はMENU→『どうぐ』から装備できます）</div>';

    var html = "";
    for (var i = 0; i < shopMode.list.length; i++) {
      var name = shopMode.list[i];
      var def = defs[name];
      if (!def) continue;
      var afford = st.gold >= def.price;
      html += '<div class="stat-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<div>' +
          '<div style="font-weight:700;color:#fde68a;">' + esc(name) + ' <span style="color:#93c5fd;font-size:11px;">' + def.price + ' G</span></div>' +
          '<div style="color:#cbd5e1;font-size:11px;">' + esc(def.desc) + '</div>' +
        '</div>' +
        '<button type="button" class="top-btn ' + (afford ? 'active' : '') + '" data-buy="' + esc(name) + '"' + (afford ? '' : ' disabled') + '>かう</button>' +
      '</div>';
    }
    menuBody.innerHTML = html;

    var bBtns = menuBody.querySelectorAll("[data-buy]");
    for (var j = 0; j < bBtns.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var name = btn.getAttribute("data-buy");
          var def = defs[name];
          if (!def || st.gold < def.price) return;
          window.SL.State.addGold(-def.price);
          window.SL.State.addItem(name, 1);
          window.SL.Audio.playSE("buy");
          showToast(name + " を 購入した！（残 " + st.gold + "G）");
          renderShop();
          updateHUD();
        });
      })(bBtns[j]);
    }
  }

  function renderMenu() {
    var tabs = [
      { id: "status", label: "つよさ" },
      { id: "party",  label: "なかま" },
      { id: "bag",    label: "どうぐ" },
      { id: "zoom",   label: "そらとび" },
      { id: "ency",   label: "図鑑" },
      { id: "ach",    label: "実績" },
      { id: "save",   label: "きろく" }
    ];
    var th = "";
    for (var i = 0; i < tabs.length; i++) {
      var cls = tabs[i].id === activeTab ? "menu-tab active" : "menu-tab";
      th += '<button type="button" class="' + cls + '" data-tab="' + tabs[i].id + '" style="min-width:40px;font-size:10.5px;">' + tabs[i].label + "</button>";
    }
    menuTabs.innerHTML = th;
    var tBtns = menuTabs.querySelectorAll(".menu-tab");
    for (var j = 0; j < tBtns.length; j++) {
      (function(tid) {
        tBtns[j].addEventListener("click", function() {
          activeTab = tid;
          encySelectedId = null;
          window.SL.Audio.playSE("cursor");
          renderMenu();
        });
      })(tabs[j].id);
    }

    if (activeTab === "status") renderStatusTab();
    else if (activeTab === "party") renderPartyTab();
    else if (activeTab === "bag") renderBagTab();
    else if (activeTab === "zoom") renderZoomTab();
    else if (activeTab === "ency") renderEncyTab();
    else if (activeTab === "ach") renderAchTab();
    else if (activeTab === "save") renderSaveTab();
  }

  function renderStatusTab() {
    var st = window.SL.State.get();
    var h = st.party[0];
    var eff = window.SL.State.getEffectiveStats(h);
    var pMap = { lina: "リナ（並行）", clara: "クララ（並列）", hinata: "ヒナタ（独自）" };
    var pText = st.partnerId ? (pMap[st.partnerId] || st.partnerId) : "未選択（都トーゴの神殿へ）";
    var orbs = st.orbs || {};
    var orbStr = (orbs.parallel ? "🔵並行 " : "〇並行 ") + (orbs.serial ? "🟢並列 " : "〇並列 ") + (orbs.unique ? "🟡独自" : "〇独自");

    menuTitle.textContent = st.chapter;
    var html =
      '<div class="stat-card">' +
        '<div class="stat-row" style="align-items:center;"><span class="stat-label">主人公</span><span class="stat-val">' + esc(h.name) + ' Lv.' + h.lv + ' <button type="button" class="top-btn active" id="btn-status-rename" style="margin-left:4px;padding:1px 6px;font-size:10px;">✏ 名前変更</button></span></div>' +
        '<div class="stat-row"><span class="stat-label">次のレベルまで</span><span class="stat-val">EXP ' + Math.max(0, h.nextExp - h.exp) + ' ｜ 保存枠：スロット' + window.SL.State.getActiveSlot() + (window.SL.State.isDirty() ? '（未保存）' : '（保存済）') + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">HP / MP</span><span class="stat-val">' + h.hp + '/' + h.maxHp + '  |  MP ' + h.mp + '/' + h.maxMp + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">攻 / 守 / 知</span><span class="stat-val">' + eff.atk + ' / ' + eff.def + ' / ' + eff.wis + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">武器 / 防具</span><span class="stat-val">' + esc(h.weapon || "なし") + ' / ' + esc(h.armor || "なし") + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">じゅもん</span><span class="stat-val">' + esc((h.skills || []).join("・")) + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">所持金</span><span class="stat-val">' + st.gold + ' G</span></div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div class="stat-row"><span class="stat-label">現在の称号</span><span class="stat-val" style="color:#fde047;">' + esc(window.SL.Ach ? window.SL.Ach.getCurrentTitle() : '冒険者') + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">難易度モード</span><span class="stat-val" style="color:' + window.SL.State.getDifficulty().color + ';">' + esc(window.SL.State.getDifficulty().name) + (st.clearedDifficulty ? '（最高クリア：' + esc(window.SL.State.getDifficulty(st.clearedDifficulty).name) + '）' : '') + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">生涯のパートナー</span><span class="stat-val">' + esc(pText) + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">現在の世代</span><span class="stat-val">第' + (st.generation || 1) + '世代' + (st.gameCleared ? '（★本編クリア済み）' : '') + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">3つの統合オーブ</span><span class="stat-val">' + orbStr + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">仲間モンスター種</span><span class="stat-val">' + window.SL.State.countRecruited() + ' 種（隊' + st.party.length + '＋馬車' + st.wagon.length + '）</span></div>' +
        '<div class="stat-row"><span class="stat-label">知恵の図鑑 習得★</span><span class="stat-val">' + window.SL.State.countMastered() + ' / ' + window.SL.DB.total() + ' 件</span></div>' +
        '<div class="stat-row"><span class="stat-label">称号実績 / 闘技場連勝</span><span class="stat-val">' + (window.SL.Ach ? window.SL.Ach.countUnlocked() : 0) + '/' + (window.SL.Ach ? window.SL.Ach.LIST.length : 20) + '種 ｜ 最高' + (st.bestStreak || 0) + '連勝</span></div>' +
      '</div>';
    menuBody.innerHTML = html;
    var rnBtn = document.getElementById("btn-status-rename");
    if (rnBtn) rnBtn.addEventListener("click", function() { openNameModal("rename"); });
  }

  function renderPartyTab() {
    var st = window.SL.State.get();
    menuTitle.textContent = "なかま編成（戦闘4人 ＋ 馬車控え8人）";
    var html = '<div style="font-size:11px;color:#93c5fd;margin-bottom:6px;">■ 戦闘パーティ（' + st.party.length + ' / 4）</div>';
    for (var i = 0; i < st.party.length; i++) {
      var u = st.party[i];
      var eff = window.SL.State.getEffectiveStats(u);
      var canOut = i > 0 && st.wagon.length < 8;
      html += '<div class="member-card in-party">' +
        '<div>' +
          '<div class="member-title">' + esc(u.name) + ' <span style="font-size:10.5px;color:#93c5fd;">Lv.' + u.lv + '</span></div>' +
          '<div class="member-meta">' + esc(u.title) + '<br>HP ' + u.hp + '/' + u.maxHp + ' | MP ' + u.mp + '/' + u.maxMp + ' | 攻' + eff.atk + ' 守' + eff.def + ' 知' + eff.wis + '<br>装備:' + esc(u.weapon || "-") + '/' + esc(u.armor || "-") + ' 技:' + esc((u.skills || []).join("/")) + '</div>' +
        '</div>' +
        (canOut ? '<button type="button" class="top-btn" data-out="' + i + '">馬車へ</button>' : '<span style="font-size:10px;color:#64748b;">' + (i === 0 ? "リーダー" : "満員") + '</span>') +
      '</div>';
    }

    html += '<div style="font-size:11px;color:#fde68a;margin:10px 0 6px;">■ 馬車の控え（' + st.wagon.length + ' / 8）※馬車メンバーも経験値獲得！</div>';
    if (st.wagon.length === 0) {
      html += '<div class="stat-card" style="color:#94a3b8;font-size:11.5px;">まだ馬車に控えはいません。バトルで『★ひらめき』を決めて魔物を仲間にしよう！</div>';
    } else {
      for (var w = 0; w < st.wagon.length; w++) {
        var wu = st.wagon[w];
        var weff = window.SL.State.getEffectiveStats(wu);
        var canIn = st.party.length < 4;
        html += '<div class="member-card in-wagon">' +
          '<div>' +
            '<div class="member-title">' + esc(wu.name) + ' <span style="font-size:10.5px;color:#fde68a;">Lv.' + wu.lv + '</span></div>' +
            '<div class="member-meta">' + esc(wu.title) + '<br>HP ' + wu.hp + '/' + wu.maxHp + ' | MP ' + wu.mp + '/' + wu.maxMp + ' | 攻' + weff.atk + ' 守' + weff.def + ' 知' + weff.wis + '</div>' +
          '</div>' +
          '<button type="button" class="top-btn active" data-in="' + w + '"' + (canIn ? '' : ' disabled') + '>先発へ</button>' +
        '</div>';
      }
    }
    menuBody.innerHTML = html;

    var outBtns = menuBody.querySelectorAll("[data-out]");
    for (var a = 0; a < outBtns.length; a++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var idx = parseInt(btn.getAttribute("data-out"), 10);
          if (window.SL.State.moveToWagon(idx)) {
            window.SL.Audio.playSE("confirm");
            renderPartyTab();
            updateHUD();
          }
        });
      })(outBtns[a]);
    }
    var inBtns = menuBody.querySelectorAll("[data-in]");
    for (var b = 0; b < inBtns.length; b++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var idx = parseInt(btn.getAttribute("data-in"), 10);
          if (window.SL.State.moveToParty(idx)) {
            window.SL.Audio.playSE("confirm");
            renderPartyTab();
            updateHUD();
          }
        });
      })(inBtns[b]);
    }
  }

  function renderBagTab() {
    var st = window.SL.State.get();
    var defs = window.SL.State.ITEM_DEFS;
    if (equipTargetIdx >= st.party.length) equipTargetIdx = 0;
    menuTitle.textContent = "どうぐ・そうび";

    // Target selector for equipping
    var selHtml = '<div class="stat-card" style="padding:6px 8px;">' +
      '<div style="font-size:10.5px;color:#93c5fd;margin-bottom:4px;">装備する対象メンバー：</div>' +
      '<div style="display:flex;gap:4px;flex-wrap:wrap;">';
    for (var p = 0; p < st.party.length; p++) {
      selHtml += '<button type="button" class="top-btn ' + (p === equipTargetIdx ? 'active' : '') + '" data-eqt="' + p + '">' + esc(st.party[p].name) + '</button>';
    }
    var tu = st.party[equipTargetIdx];
    selHtml += '</div><div style="font-size:10.5px;color:#fde68a;margin-top:4px;">現在装備：武器「' + esc(tu.weapon || "なし") + '」／防具「' + esc(tu.armor || "なし") + '」</div></div>';

    var html = selHtml;
    for (var i = 0; i < st.items.length; i++) {
      var it = st.items[i];
      var def = defs[it.name];
      var isEquip = def && (def.type === "weapon" || def.type === "armor");
      var canUse = def && def.usableField && it.qty > 0;
      var btnHtml = "";
      if (isEquip) btnHtml = '<button type="button" class="top-btn active" data-equip="' + esc(it.name) + '">そうび</button>';
      else if (canUse) btnHtml = '<button type="button" class="top-btn active" data-use="' + esc(it.name) + '">つかう</button>';

      html += '<div class="stat-card" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
        '<div>' +
          '<div style="font-weight:700;color:#fde68a;">' + esc(it.name) + ' ×' + it.qty + '</div>' +
          '<div style="color:#94a3b8;font-size:11px;">' + esc(it.desc) + '</div>' +
        '</div>' + btnHtml +
      '</div>';
    }
    menuBody.innerHTML = html;

    var eqtBtns = menuBody.querySelectorAll("[data-eqt]");
    for (var t = 0; t < eqtBtns.length; t++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          equipTargetIdx = parseInt(btn.getAttribute("data-eqt"), 10);
          window.SL.Audio.playSE("cursor");
          renderBagTab();
        });
      })(eqtBtns[t]);
    }

    var eqBtns = menuBody.querySelectorAll("[data-equip]");
    for (var e = 0; e < eqBtns.length; e++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var name = btn.getAttribute("data-equip");
          var unit = st.party[equipTargetIdx];
          if (window.SL.State.equipItem(unit, name)) {
            window.SL.Audio.playSE("confirm");
            showToast(unit.name + " は " + name + " を そうびした！");
            renderBagTab();
            updateHUD();
          }
        });
      })(eqBtns[e]);
    }

    var uBtns = menuBody.querySelectorAll("[data-use]");
    for (var j = 0; j < uBtns.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var name = btn.getAttribute("data-use");
          var def = defs[name];
          if (!def || !window.SL.State.consumeItem(name)) return;
          var hero = st.party[equipTargetIdx] || st.party[0];
          if (def.type === "heal_hp") {
            var target = hero;
            var minR = 2;
            for (var p2 = 0; p2 < st.party.length; p2++) {
              if (st.party[p2].hp > 0 && st.party[p2].hp / st.party[p2].maxHp < minR) {
                minR = st.party[p2].hp / st.party[p2].maxHp;
                target = st.party[p2];
              }
            }
            target.hp = Math.min(target.maxHp, target.hp + def.power);
            window.SL.Audio.playSE("heal");
            showToast(target.name + " のHPが " + def.power + " 回復！");
          } else if (def.type === "heal_mp") {
            hero.mp = Math.min(hero.maxMp, hero.mp + def.power);
            window.SL.Audio.playSE("heal");
            showToast(hero.name + " のMPが " + def.power + " 回復！");
          } else if (def.type === "elixir_all") {
            for (var ep = 0; ep < st.party.length; ep++) {
              if (st.party[ep].hp > 0) {
                st.party[ep].hp = Math.min(st.party[ep].maxHp, st.party[ep].hp + def.power);
                st.party[ep].mp = Math.min(st.party[ep].maxMp, st.party[ep].mp + 40);
              }
            }
            window.SL.Audio.playSE("heal");
            showToast("味方全員のHP・MPが大きく回復した！");
          } else if (def.type === "revive") {
            var deadU = null;
            for (var d = 0; d < st.party.length; d++) {
              if (st.party[d].hp <= 0) { deadU = st.party[d]; break; }
            }
            if (deadU) {
              deadU.hp = deadU.maxHp;
              window.SL.Audio.playSE("heal");
              showToast(deadU.name + " が 全快で 蘇生した！");
            } else {
              window.SL.State.addItem(name, 1);
              showToast("倒れている仲間はいません！");
            }
          } else if (def.type === "buff_wis") {
            st.party[0].wis += def.power;
            window.SL.Audio.playSE("chest");
            showToast(st.party[0].name + " の『ちえ』が +" + def.power + " 上がった！");
          }
          renderBagTab();
          updateHUD();
        });
      })(uBtns[j]);
    }
  }

  function renderZoomTab() {
    var st = window.SL.State.get();
    var zPts = window.SL.State.ZOOM_POINTS;
    var visited = st.visitedZooms || ["manabia_town"];
    menuTitle.textContent = "そらとび（訪れた場所へ瞬時移動）";
    var html = '<div style="font-size:11px;color:#93c5fd;margin-bottom:8px;">一度訪れた村・都・塔へ、MP消費なしで一瞬で移動できます！</div>';
    for (var i = 0; i < visited.length; i++) {
      var id = visited[i];
      var pt = zPts[id];
      if (!pt) continue;
      html += '<button type="button" class="choice-btn" data-zoom="' + esc(id) + '">🕊 ' + esc(pt.name) + ' へ飛ぶ</button>';
    }
    menuBody.innerHTML = html;

    var zBtns = menuBody.querySelectorAll("[data-zoom]");
    for (var j = 0; j < zBtns.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function() {
          var id = btn.getAttribute("data-zoom");
          var pt = zPts[id];
          if (!pt) return;
          closeMenu();
          window.SL.Audio.playSE("zoom");
          window.SL.Engine.warpTo(pt.mapId, pt.x, pt.y, pt.dir);
        });
      })(zBtns[j]);
    }
  }

  function renderAchTab() {
    if (window.SL.Ach) window.SL.Ach.checkAll();
    var st = window.SL.State.get();
    var achApi = window.SL.Ach;
    var unlocked = st.achievements || {};
    var cnt = achApi ? achApi.countUnlocked() : 0;
    var totalAch = achApi ? achApi.LIST.length : 20;

    menuTitle.textContent = "称号・実績（" + cnt + " / " + totalAch + "）＆12教科領域習得率";

    var hc = st.hiddenClears || {};
    var html =
      '<div class="stat-card">' +
        '<div class="stat-row"><span class="stat-label">現在の最高称号</span><span class="stat-val" style="color:#fde047;">' + esc(achApi.getCurrentTitle()) + '</span></div>' +
        '<div class="stat-row"><span class="stat-label">隠しダンジョン制覇</span><span class="stat-val">' +
          (hc.d1 ? "🔵①済 " : "〇① ") + (hc.d2 ? "🟢②済 " : "〇② ") + (hc.d3 ? "🟡③完全制覇" : "〇③") +
        '</span></div>' +
        '<div class="stat-row"><span class="stat-label">闘技場 最高連勝記録</span><span class="stat-val">' + (st.bestStreak || 0) + ' 連勝</span></div>' +
        '<div class="stat-row"><span class="stat-label">仲間モンスター収集</span><span class="stat-val">' + window.SL.State.countRecruited() + ' / 38 種</span></div>' +
        '<button type="button" class="action-btn gold" id="btn-ach-arena" style="width:100%;">🔥 知恵の闘技場（全12教科領域エンドレス連勝）に挑戦！</button>' +
      '</div>';

    // 11-Subject Mastery Progress Bars
    html += '<div class="stat-card"><div style="font-weight:700;color:#93c5fd;margin-bottom:6px;">■ 小中全12教科領域別 ★習得プログレス（全' + window.SL.DB.total() + '単元）</div>';
    var sStats = achApi.getSubjectMasteryStats();
    for (var s = 0; s < sStats.length; s++) {
      var ss = sStats[s];
      var pct = ss.total > 0 ? Math.min(100, Math.round((ss.mastered / ss.total) * 100)) : 0;
      html += '<div class="subj-bar-row">' +
        '<span class="subj-bar-name">' + esc(ss.subject) + '</span>' +
        '<div class="subj-bar-track"><div class="subj-bar-fill" style="width:' + pct + '%;background:' + ss.color + ';"></div></div>' +
        '<span class="subj-bar-num">' + ss.mastered + '/' + ss.total + '</span>' +
      '</div>';
    }
    html += '</div>';

    // 16 Achievements List
    html += '<div style="font-weight:700;color:#fde68a;margin:8px 0 6px;font-size:11.5px;">■ 称号・実績リスト（達成で自動報酬G獲得！）</div>';
    for (var i = 0; i < achApi.LIST.length; i++) {
      var a = achApi.LIST[i];
      var ok = !!unlocked[a.id];
      html += '<div class="ach-card' + (ok ? ' unlocked' : '') + '">' +
        '<div>' +
          '<div class="ach-title">' + (ok ? '🏆 ' : '🔒 ') + esc(a.title) + '</div>' +
          '<div class="ach-desc">' + esc(a.desc) + '（報酬 +' + a.rewardGold + 'G）</div>' +
        '</div>' +
        '<span class="ach-badge ' + (ok ? 'ok' : 'no') + '">' + (ok ? '達成！' : '未達成') + '</span>' +
      '</div>';
    }
    menuBody.innerHTML = html;

    var arenaBtn = document.getElementById("btn-ach-arena");
    if (arenaBtn) {
      arenaBtn.addEventListener("click", function() {
        closeMenu();
        window.SL.Ach.openArenaMenu();
      });
    }
  }

  function renderSaveTab() {
    var curSlot = window.SL.State.getActiveSlot();
    var savedCnt = window.SL.State.countSavedSlots();
    var isDirty = window.SL.State.isDirty();
    menuTitle.textContent = "まなびの記録（最大40件・履歴2世代）";

    menuBody.innerHTML =
      '<div class="stat-card">' +
        '<div style="font-weight:700;color:#fde68a;margin-bottom:4px;">■ セーブ・ロード・履歴管理（使用中：スロット ' + curSlot + '／全' + savedCnt + '/40件）</div>' +
        '<div style="font-size:11px;color:#cbd5e1;margin-bottom:7px;line-height:1.5;">' +
          '状態：' + (isDirty ? '<span style="color:#fbbf24;font-weight:700;">未保存の変更があります</span>' : '<span style="color:#6ee7b7;font-weight:700;">保存済み</span>') +
          '（上書き時は 1つ前・2つ前 まで自動保持）' +
        '</div>' +
        '<button type="button" class="action-btn gold" id="btn-do-save" style="width:100%;margin-top:0;">💾 スロット ' + curSlot + ' に上書き保存する</button>' +
        '<div style="display:flex;gap:5px;margin-top:6px;">' +
          '<button type="button" class="action-btn" id="btn-open-slots-save" style="flex:1;margin-top:0;">📂 40枠から選んで保存</button>' +
          '<button type="button" class="action-btn" id="btn-open-slots-load" style="flex:1;margin-top:0;">⏪ 読込・履歴・削除</button>' +
        '</div>' +
        '<div style="display:flex;gap:5px;margin-top:6px;">' +
          '<button type="button" class="action-btn danger" id="btn-to-exit" style="flex:1;margin-top:0;">🚪 アプリ終了（保存確認）</button>' +
          (window.SL.State.get().gameCleared ? '<button type="button" class="action-btn gold" id="btn-replay-end" style="flex:1;margin-top:0;">★エンディングを見る</button>' : '') +
        '</div>' +
      '</div>' +
      '<div class="stat-card">' +
        '<div style="font-weight:700;color:#fde68a;margin-bottom:5px;">■ 主人公の名前・難易度設定</div>' +
        '<div style="font-size:11px;color:#cbd5e1;margin-bottom:6px;">主人公：<strong>' + esc(window.SL.State.getHeroName()) + '</strong> ｜ 難易度：<strong>' + esc(window.SL.State.getDifficulty().name) + '</strong></div>' +
        '<div style="display:flex;gap:5px;">' +
          '<button type="button" class="action-btn" id="btn-save-rename" style="flex:1;margin-top:0;">✏ 主人公の名前を変更</button>' +
          '<button type="button" class="action-btn" id="btn-save-diff" style="flex:1;margin-top:0;">⚙ 難易度を変更（4段階）</button>' +
        '</div>' +
      '</div>' +
      (window.SL.State.getStorageMode && window.SL.State.getStorageMode() === "memory"
        ? '<div class="storage-warn">⚠ 現在のブラウザ環境（シークレットモードや制限付きビュー等）では自動保存領域が制限されています。下の「ファイル保存(.json)」を使えば、どのブラウザでも確実にセーブを持ち運べます！</div>'
        : '') +
      '<div class="stat-card">' +
        '<div style="font-weight:700;color:#93c5fd;margin-bottom:5px;">■ どのブラウザ・端末でも持ち運べる セーブファイル保存／読込</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
          '<button type="button" class="top-btn active" id="btn-dl-save" style="flex:1;">📥 ファイル保存 (.json)</button>' +
          '<button type="button" class="top-btn" id="btn-ul-save" style="flex:1;">📤 ファイルから読込</button>' +
          '<input type="file" id="inp-ul-save" accept=".json,application/json,text/plain" style="display:none;">' +
        '</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
          '<button type="button" class="top-btn" id="btn-export-save" style="flex:1;">📋 文字列コピー表示</button>' +
          '<button type="button" class="top-btn" id="btn-import-save" style="flex:1;">スロット' + curSlot + 'へ文字列復元</button>' +
        '</div>' +
        '<textarea id="save-json-box" rows="2" placeholder="文字列での引き継ぎ用（ファイル保存ならボタン1つで完結！）" style="width:100%;background:#090d1a;color:#e2e8f0;border:1px solid #475569;border-radius:4px;font-size:10px;padding:4px;"></textarea>' +
      '</div>';

    document.getElementById("btn-do-save").addEventListener("click", function() {
      var res = window.SL.State.saveToSlot(curSlot);
      window.SL.Audio.playSE(res.ok ? "chest" : "wrong");
      showToast(res.ok ? ("スロット " + curSlot + " に保存しました！（履歴 " + res.historyCount + "/2件）") : "保存に失敗しました");
      updateHUD();
      renderSaveTab();
    });
    document.getElementById("btn-open-slots-save").addEventListener("click", function() {
      openSlotModal("save");
    });
    document.getElementById("btn-open-slots-load").addEventListener("click", function() {
      openSlotModal("load");
    });
    document.getElementById("btn-to-exit").addEventListener("click", function() {
      openExitModal();
    });
    document.getElementById("btn-save-rename").addEventListener("click", function() {
      openNameModal("rename");
    });
    document.getElementById("btn-save-diff").addEventListener("click", function() {
      openDifficultyModal("change");
    });
    var repBtn = document.getElementById("btn-replay-end");
    if (repBtn) repBtn.addEventListener("click", function() {
      closeMenu();
      if (window.SL.Part3) window.SL.Part3.showEnding();
    });

    var dlBtn = document.getElementById("btn-dl-save");
    var ulBtn = document.getElementById("btn-ul-save");
    var ulInp = document.getElementById("inp-ul-save");
    if (dlBtn) {
      dlBtn.addEventListener("click", function() {
        try {
          var jsonStr = window.SL.State.exportJSON();
          var blob = new Blob([jsonStr], { type: "application/json;charset=utf-8" });
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url;
          a.download = "hoshivatari_save_slot" + curSlot + ".json";
          document.body.appendChild(a);
          a.click();
          setTimeout(function() {
            document.body.removeChild(a);
            try { URL.revokeObjectURL(url); } catch (e2) {}
          }, 200);
          window.SL.Audio.playSE("chest");
          showToast("セーブファイル(.json)を保存しました！");
        } catch (e) {
          window.SL.Audio.playSE("wrong");
          showToast("ファイル保存非対応の環境です。下の「文字列コピー」をお使いください。");
        }
      });
    }
    if (ulBtn && ulInp) {
      ulBtn.addEventListener("click", function() { ulInp.click(); });
      ulInp.addEventListener("change", function(ev) {
        var file = ev.target.files && ev.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function() {
          if (window.SL.State.importJSON(String(reader.result || ""), curSlot)) {
            window.SL.Audio.playSE("fanfare");
            closeMenu();
            var st2 = window.SL.State.get();
            window.SL.Engine.warpTo(st2.mapId, st2.x, st2.y, st2.dir);
            showToast("セーブファイルをスロット " + curSlot + " に読み込みました！");
          } else {
            window.SL.Audio.playSE("wrong");
            showToast("有効なセーブファイルではありません");
          }
        };
        reader.readAsText(file);
      });
    }

    var expBtn = document.getElementById("btn-export-save");
    var impBtn = document.getElementById("btn-import-save");
    var box = document.getElementById("save-json-box");
    if (expBtn && box) {
      expBtn.addEventListener("click", function() {
        box.value = window.SL.State.exportJSON();
        box.select();
        try { navigator.clipboard.writeText(box.value); } catch (e) {}
        window.SL.Audio.playSE("confirm");
        showToast("セーブ文字列を書き出しました！（コピーして保存できます）");
      });
    }
    if (impBtn && box) {
      impBtn.addEventListener("click", function() {
        var txt = (box.value || "").trim();
        if (!txt) { showToast("復元するセーブ文字列を貼り付けてください"); return; }
        if (window.SL.State.importJSON(txt, curSlot)) {
          window.SL.Audio.playSE("fanfare");
          closeMenu();
          var st2 = window.SL.State.get();
          window.SL.Engine.warpTo(st2.mapId, st2.x, st2.y, st2.dir);
          showToast("スロット " + curSlot + " に復元しました！");
        } else {
          window.SL.Audio.playSE("wrong");
          showToast("セーブ文字列の形式が正しくありません");
        }
      });
    }
  }

  function renderEncyTab() {
    var db = window.SL.DB;
    var st = window.SL.State.get();
    menuTitle.textContent = "知恵の図鑑（審議まとめ対応・全" + db.total() + "件）";

    if (encySelectedId !== null) {
      var item = db.getById(encySelectedId);
      if (!item) { encySelectedId = null; renderEncyTab(); return; }
      window.SL.State.discover(item.id);
      var col = db.SUBJECT_COLORS[item.subject] || "#3b82f6";
      var isM = !!st.mastered[item.id];
      menuBody.innerHTML =
        '<button type="button" class="action-btn" id="btn-ency-back" style="margin-top:0;margin-bottom:8px;">← 一覧へ戻る</button>' +
        '<div class="ency-detail-box">' +
          '<div class="ency-badges">' +
            '<span class="badge" style="background:' + col + '">' + esc(item.subject) + '</span>' +
            '<span class="badge badge-pat">' + esc(item.pattern) + '</span>' +
            '<span class="badge badge-grd">' + esc(item.school) + '・' + esc(item.grade) + '</span>' +
            (isM ? '<span class="badge badge-star">★習得済み</span>' : '') +
          '</div>' +
          '<div style="font-size:13px;font-weight:700;color:#fde68a;margin:4px 0 2px;">' + esc(item.item) + '</div>' +
          '<div style="font-size:11px;color:#94a3b8;margin-bottom:6px;">領域・単元：' + esc(item.domain) + '（No.' + item.id + '）</div>' +
          '<div class="ency-sec-title sec-k1">① 個別の知識や技能</div>' +
          '<p class="ency-sec-text">' + esc(item.k1) + '</p>' +
          '<div class="ency-sec-title sec-k2">② 知識及び技能に関する統合的な理解</div>' +
          '<p class="ency-sec-text">' + esc(item.k2) + '</p>' +
          '<div class="ency-sec-title sec-t1">③ 個別の思考力、判断力、表現力等</div>' +
          '<p class="ency-sec-text">' + esc(item.t1) + '</p>' +
          '<div class="ency-sec-title sec-t2">④ 思考力、判断力、表現力等の総合的な発揮</div>' +
          '<p class="ency-sec-text">' + esc(item.t2) + '</p>' +
          '<button type="button" class="action-btn gold" id="btn-ency-quiz">★ この単元で腕試し（ミニクイズ）</button>' +
        '</div>';

      document.getElementById("btn-ency-back").addEventListener("click", function() {
        encySelectedId = null;
        window.SL.Audio.playSE("cancel");
        renderEncyTab();
      });
      document.getElementById("btn-ency-quiz").addEventListener("click", function() {
        closeMenu();
        launchSingleQuiz(item);
      });
      return;
    }

    var filtered = db.filter(encyFilter);
    var totalPages = Math.max(1, Math.ceil(filtered.length / ENCY_PAGE_SIZE));
    if (encyPage >= totalPages) encyPage = 0;
    var start = encyPage * ENCY_PAGE_SIZE;
    var slice = filtered.slice(start, start + ENCY_PAGE_SIZE);

    var subjOpts = '<option value="">教科・領域：すべて(' + db.SUBJECTS.length + ')</option>';
    for (var s = 0; s < db.SUBJECTS.length; s++) {
      var sn = db.SUBJECTS[s];
      subjOpts += '<option value="' + esc(sn) + '"' + (encyFilter.subject === sn ? " selected" : "") + '>' + esc(sn) + '</option>';
    }
    var patOpts = '<option value="">類型：すべて(3)</option>';
    for (var p = 0; p < db.PATTERNS.length; p++) {
      var pn = db.PATTERNS[p];
      patOpts += '<option value="' + esc(pn) + '"' + (encyFilter.pattern === pn ? " selected" : "") + '>' + esc(pn) + '</option>';
    }
    var schOpts = '<option value="">校種：小中すべて</option>' +
      '<option value="小学校"' + (encyFilter.school === "小学校" ? " selected" : "") + '>小学校（' + db.filter({ school: '小学校' }).length + '）</option>' +
      '<option value="中学校"' + (encyFilter.school === "中学校" ? " selected" : "") + '>中学校（' + db.filter({ school: '中学校' }).length + '）</option>';

    var html =
      '<div class="ency-filters">' +
        '<select class="ency-select" id="ef-subj">' + subjOpts + '</select>' +
        '<select class="ency-select" id="ef-pat">' + patOpts + '</select>' +
        '<select class="ency-select" id="ef-sch">' + schOpts + '</select>' +
        '<button type="button" class="top-btn" id="ef-rand" style="width:100%;">ランダム出題</button>' +
        '<input type="text" class="ency-input" id="ef-kw" placeholder="キーワード検索（例：審議まとめ、技術の統合、ローマ字、生成AI）" value="' + esc(encyFilter.keyword) + '">' +
      '</div>' +
      '<div class="ency-count">' +
        '<span>該当：' + filtered.length + '件（' + (encyPage + 1) + '/' + totalPages + '頁）</span>' +
        '<span>★習得 ' + window.SL.State.countMastered() + '/' + db.total() + '</span>' +
      '</div>';

    for (var i = 0; i < slice.length; i++) {
      var it = slice[i];
      var col = db.SUBJECT_COLORS[it.subject] || "#3b82f6";
      var isM = !!st.mastered[it.id];
      html += '<div class="ency-item' + (isM ? ' mastered' : '') + '" data-eid="' + it.id + '">' +
        '<div class="ency-badges">' +
          '<span class="badge" style="background:' + col + '">' + esc(it.subject) + '</span>' +
          '<span class="badge badge-grd">' + esc(it.grade) + '</span>' +
          '<span class="badge badge-pat">' + esc(it.pattern.replace("パターン", "")) + '</span>' +
          (isM ? '<span class="badge badge-star">★習得</span>' : '') +
        '</div>' +
        '<div class="ency-title">' + esc(it.item) + '</div>' +
        '<div class="ency-domain">' + esc(it.domain) + '</div>' +
      '</div>';
    }

    if (totalPages > 1) {
      html += '<div style="display:flex;justify-content:space-between;margin-top:8px;">' +
        '<button type="button" class="top-btn" id="ef-prev"' + (encyPage === 0 ? ' disabled' : '') + '>◀ 前の25件</button>' +
        '<button type="button" class="top-btn" id="ef-next"' + (encyPage >= totalPages - 1 ? ' disabled' : '') + '>次の25件 ▶</button>' +
      '</div>';
    }

    menuBody.innerHTML = html;

    document.getElementById("ef-subj").addEventListener("change", function(e) {
      encyFilter.subject = e.target.value; encyPage = 0; renderEncyTab();
    });
    document.getElementById("ef-pat").addEventListener("change", function(e) {
      encyFilter.pattern = e.target.value; encyPage = 0; renderEncyTab();
    });
    document.getElementById("ef-sch").addEventListener("change", function(e) {
      encyFilter.school = e.target.value; encyPage = 0; renderEncyTab();
    });
    document.getElementById("ef-kw").addEventListener("input", function(e) {
      encyFilter.keyword = e.target.value; encyPage = 0; renderEncyTab();
    });
    document.getElementById("ef-rand").addEventListener("click", function() {
      var pick = window.SL.DB.random(encyFilter);
      closeMenu();
      launchSingleQuiz(pick);
    });
    var pBtn = document.getElementById("ef-prev");
    if (pBtn) pBtn.addEventListener("click", function() { encyPage = Math.max(0, encyPage - 1); renderEncyTab(); });
    var nBtn = document.getElementById("ef-next");
    if (nBtn) nBtn.addEventListener("click", function() { encyPage = Math.min(totalPages - 1, encyPage + 1); renderEncyTab(); });

    var cards = menuBody.querySelectorAll(".ency-item");
    for (var k = 0; k < cards.length; k++) {
      (function(el) {
        el.addEventListener("click", function() {
          encySelectedId = parseInt(el.getAttribute("data-eid"), 10);
          window.SL.Audio.playSE("confirm");
          renderEncyTab();
        });
      })(cards[k]);
    }
  }

  function launchSingleQuiz(item, onFinish) {
    var q = window.SL.DB.generateQuiz(item);
    var opts = [];
    for (var i = 0; i < q.choices.length; i++) {
      opts.push({ label: q.choices[i].text, correct: q.choices[i].correct, full: q.choices[i].full });
    }
    showChoices("知恵の腕試し", q.prompt, opts, function(picked) {
      if (picked.correct) {
        window.SL.Audio.playSE("correct");
        var isNew = window.SL.State.master(q.target.id);
        if (window.SL.Ach) window.SL.Ach.checkAll();
        updateHUD();
        startDialogue("ひらめき成功！", [
          "せいかい！ 『" + q.target.item + "』の知恵を 深くつかんだ！",
          picked.full,
          isNew ? "★図鑑に習得マークが付き、全員に経験値＋8！" : "すでに習得済みの知恵を しっかり復習した！"
        ], function() {
          if (onFinish) onFinish(true);
        });
      } else {
        window.SL.Audio.playSE("wrong");
        window.SL.State.discover(q.target.id);
        updateHUD();
        var rightText = q.mode === "k2" ? q.target.k2 : q.target.t2;
        startDialogue("おしい！", [
          "ざんねん…！ 正しい『" + (q.mode === "k2" ? "統合的な理解" : "総合的な発揮") + "』はこちらだ。",
          rightText,
          "（知恵の図鑑に発見記録が追加された。何度でも挑戦できるぞ！）"
        ], function() {
          if (onFinish) onFinish(false);
        });
      }
    });
  }

  window.SL.UI = {
    init: function() {
      dlgBox = document.getElementById("dialogue-box");
      dlgSpeaker = document.getElementById("dlg-speaker");
      dlgText = document.getElementById("dlg-text");
      dlgNext = document.getElementById("dlg-next");
      choiceBox = document.getElementById("choice-box");
      menuOverlay = document.getElementById("menu-overlay");
      menuTitle = document.getElementById("menu-title");
      menuTabs = document.getElementById("menu-tabs");
      menuBody = document.getElementById("menu-body");
      toastEl = document.getElementById("toast");
      diffOverlay = document.getElementById("diff-overlay");
      modalOverlay = document.getElementById("modal-overlay");
      hudLoc = document.getElementById("hud-loc");
      hudStat = document.getElementById("hud-stat");

      dlgBox.addEventListener("click", function() {
        if (dlgActive) advanceDialogue();
      });
      document.getElementById("menu-close-btn").addEventListener("click", closeMenu);
    },
    isBusy: function() { return dlgActive || choiceActive || menuOpen || diffOpen || modalOpen || (window.SL.Battle && window.SL.Battle.isActive()) || (window.SL.Part3 && window.SL.Part3.isEndingOpen()); },
    isDialogue: function() { return dlgActive; },
    isChoice: function() { return choiceActive; },
    isMenu: function() { return menuOpen; },
    say: startDialogue,
    advanceDialogue: advanceDialogue,
    showChoices: showChoices,
    moveChoice: moveChoice,
    confirmChoice: confirmChoice,
    openMenu: openMenu,
    openShopPanel: openShopPanel,
    closeMenu: closeMenu,
    openDifficultyModal: openDifficultyModal,
    closeDifficultyModal: closeDifficultyModal,
    isDiffOpen: function() { return diffOpen; },
    isModalOpen: function() { return modalOpen; },
    closeModal: closeModal,
    openNameModal: openNameModal,
    openSlotModal: openSlotModal,
    openExitModal: openExitModal,
    launchSingleQuiz: launchSingleQuiz,
    showToast: showToast,
    updateHUD: updateHUD
  };
})();
