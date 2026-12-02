(function() {
  window.SL = window.SL || {};
  var ctx = null;
  var enabled = true;
  var currentTrack = null;
  var timerId = null;
  var stepIdx = 0;

  var N = {
    R: 0,
    E2: 82.41, F2: 87.31, G2: 98.00, A2: 110.00, Bb2: 116.54, B2: 123.47,
    C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.00, G3: 196.00, Ab3: 207.65, A3: 220.00, Bb3: 233.08, B3: 246.94,
    C4: 261.63, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.00, Ab4: 415.30, A4: 440.00, Bb4: 466.16, B4: 493.88,
    C5: 523.25, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.00, B5: 987.77,
    C6: 1046.50
  };

  var TRACKS = {
    title: {
      tempo: 350,
      lead: ["E4","G4","C5","B4","A4","G4","E4","R","D4","F4","A4","G4","F4","E4","D4","R","E4","G4","C5","D5","E5","D5","C5","A4","G4","A4","B4","C5","R","R","R","R"],
      bass: ["C3","R","G3","R","A3","R","E3","R","F3","R","C3","R","G3","R","G3","R","C3","R","G3","R","A3","R","F3","R","G3","R","G3","R","C3","R","C3","R"]
    },
    town: {
      tempo: 255,
      lead: ["C5","D5","E5","G5","E5","D5","C5","R","A4","C5","D5","E5","D5","R","R","R","E5","G5","A5","G5","E5","D5","C5","D5","E5","D5","C5","R","R","R","R","R"],
      bass: ["C3","G3","C4","G3","C3","G3","C4","G3","F3","C4","F3","C4","G3","D4","G3","R","C3","G3","A3","E3","F3","C4","G3","D4","C3","G3","C3","R","C3","G3","C3","R"]
    },
    field: {
      tempo: 215,
      lead: ["G4","C5","D5","E5","G5","E5","D5","C5","A4","C5","F5","E5","D5","R","G4","R","G4","C5","D5","E5","A5","G5","E5","C5","D5","E5","D5","C5","C5","R","R","R"],
      bass: ["C3","C3","G3","G3","A3","A3","E3","E3","F3","F3","C3","C3","G3","G3","G3","R","C3","C3","G3","G3","F3","F3","C3","C3","G3","G3","G3","G3","C3","G3","C3","R"]
    },
    continent: {
      tempo: 210,
      lead: ["D4","A4","B4","A4","G4","Fs4","E4","D4","G4","A4","B4","D5","A4","R","R","R","B4","A4","G4","Fs4","E4","Fs4","G4","A4","B4","D5","E5","D5","A4","R","D5","R"],
      bass: ["D3","A3","D3","A3","G2","D3","A2","E3","G2","D3","G2","D3","D3","A3","D3","R","G2","D3","D3","A3","E3","B3","A2","E3","G2","D3","A2","E3","D3","A3","D3","R"]
    },
    shrine: {
      tempo: 320,
      lead: ["A4","C5","E5","D5","C5","B4","A4","R","F4","A4","C5","B4","A4","G4","E4","R","A4","E5","F5","E5","D5","C5","B4","C5","A4","R","E4","R","A4","R","R","R"],
      bass: ["A3","R","E3","R","A3","R","E3","R","F3","R","C3","R","E3","R","E3","R","A3","R","F3","R","D3","R","E3","R","A3","R","E3","R","A3","R","R","R"]
    },
    tower: {
      tempo: 230,
      lead: ["E4","B4","A4","G4","Fs4","G4","A4","B4","E4","G4","B4","E5","D5","C5","B4","R","C5","B4","A4","G4","Fs4","E4","Fs4","G4","A4","B4","C5","B4","E4","R","R","R"],
      bass: ["E3","E3","B2","E3","D3","D3","A2","D3","C3","C3","G2","C3","B2","B2","Fs3","B2","A2","A2","E3","A2","B2","B2","Fs3","B2","C3","D3","E3","B2","E3","R","E3","R"]
    },
    wedding: {
      tempo: 300,
      lead: ["C5","F5","F5","F5","G5","E5","D5","C5","A4","D5","D5","E5","F5","G5","A5","R","G5","F5","E5","D5","C5","D5","E5","F5","G5","A5","G5","F5","F5","R","R","R"],
      bass: ["F3","C4","F3","C4","C3","G3","C3","G3","D3","A3","Bb3","F3","C3","G3","C3","R","Bb3","F3","C3","G3","A3","E3","D3","A3","G3","C3","C3","G3","F3","C4","F3","R"]
    },
    castle: {
      tempo: 240,
      lead: ["C4","Eb4","G4","Fs4","F4","Eb4","D4","R","C4","Eb4","Ab4","G4","Fs4","G4","D4","R","G4","Ab4","G4","F4","Eb4","D4","C4","B4","C5","G4","Eb4","D4","C4","R","R","R"],
      bass: ["C3","R","G2","R","C3","R","G2","R","Ab3","R","Eb3","R","G2","R","G2","R","F3","R","C3","R","Eb3","R","D3","R","C3","R","G2","R","C3","R","C3","R"]
    },
    battle: {
      tempo: 145,
      lead: ["E4","E4","G4","A4","B4","A4","G4","E4","D4","D4","F4","G4","A4","G4","F4","D4","E4","G4","B4","C5","D5","C5","B4","A4","B4","R","E5","R","B4","A4","G4","Fs4"],
      bass: ["E3","E3","B2","E3","E3","E3","B2","E3","D3","D3","A2","D3","D3","D3","A2","D3","C3","C3","G2","C3","A2","A2","E3","A2","B2","B2","Fs3","B2","B2","B2","E3","R"]
    },
    boss: {
      tempo: 135,
      lead: ["A4","R","A4","C5","B4","A4","Ab4","E4","A4","C5","D5","Eb5","D5","C5","B4","R","E5","D5","C5","B4","A4","Ab4","A4","C5","E5","R","E5","F5","E5","D5","C5","B4"],
      bass: ["A2","A2","E3","A2","A2","A2","E3","Ab3","A2","A2","F3","F3","D3","D3","E3","E3","C3","C3","G3","G3","F3","F3","E3","E3","A2","A2","A2","F3","E3","E3","E3","E3"]
    },
    lastboss: {
      tempo: 120,
      lead: ["E5","Eb5","E5","B4","C5","A4","B4","R","E5","Fs5","G5","Fs5","E5","D5","C5","B4","A4","C5","E5","A5","G5","Fs5","E5","D5","E5","G5","B5","A5","G5","Fs5","E5","R"],
      bass: ["E3","E3","B2","E3","C3","C3","G2","C3","A2","A2","E3","A2","B2","B2","Fs3","B2","C3","C3","G2","C3","D3","D3","A2","D3","E3","E3","B2","E3","B2","B2","E3","R"]
    },
    ending: {
      tempo: 280,
      lead: ["C5","E5","G5","C6","B5","A5","G5","R","A5","G5","F5","E5","D5","E5","F5","G5","E5","G5","C6","B5","A5","G5","A5","B5","C6","R","G5","E5","C5","R","R","R"],
      bass: ["C3","G3","C4","G3","A2","E3","A3","E3","F3","C4","F3","C4","G3","D4","G3","D4","C3","G3","A2","E3","F3","C4","G3","D4","C3","G3","C4","G3","C3","R","C3","R"]
    },
    hidden_dungeon: {
      tempo: 195,
      lead: ["D4","F4","A4","C5","B4","A4","G4","E4","F4","A4","D5","C5","Bb4","A4","G4","R","A4","C5","E5","D5","C5","Bb4","A4","G4","F4","E4","D4","A4","D5","R","R","R"],
      bass: ["D3","R","A2","R","G2","R","A2","R","Bb2","R","F3","R","G2","R","A2","R","A2","R","E3","R","G2","R","D3","R","Bb2","R","A2","R","D3","R","D3","R"]
    },
    superboss: {
      tempo: 112,
      lead: ["A4","C5","E5","A5","Ab5","G5","Fs5","E5","F5","E5","D5","C5","B4","E5","Ab5","B5","A5","E5","C5","A4","D5","F5","A5","G5","E5","G5","B5","A5","Ab5","E5","A5","R"],
      bass: ["A2","A2","E3","A2","G2","G2","D3","G2","F2","F2","C3","F2","E2","E2","B2","E2","A2","A2","E3","A2","D3","D3","A2","D3","E3","E3","B2","E3","E3","Ab3","A2","R"]
    }
  };

  function ensureCtx() {
    try {
      if (!ctx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (AC) ctx = new AC();
      }
      if (ctx && ctx.state === "suspended") {
        var p = ctx.resume();
        if (p && typeof p.catch === "function") p.catch(function() {});
      }
    } catch (e) {
      return null;
    }
    return ctx;
  }

  function playTone(freq, dur, type, vol, delay) {
    if (!enabled || !freq) return;
    try {
      var ac = ensureCtx();
      if (!ac || ac.state === "suspended") return;
      var now = ac.currentTime + (delay || 0);
      var osc = ac.createOscillator();
      var gain = ac.createGain();
      osc.type = type || "square";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(vol || 0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + Math.max(0.02, dur));
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  }

  function stopBGM() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function playBGM(name) {
    if (currentTrack === name && timerId) return;
    currentTrack = name;
    stopBGM();
    if (!enabled || !TRACKS[name]) return;
    stepIdx = 0;
    var tr = TRACKS[name];
    timerId = setInterval(function() {
      if (!enabled) return;
      var l = tr.lead[stepIdx % tr.lead.length];
      var b = tr.bass[stepIdx % tr.bass.length];
      if (N[l]) playTone(N[l], (tr.tempo / 1000) * 0.82, "square", 0.042, 0);
      if (N[b]) playTone(N[b], (tr.tempo / 1000) * 0.9, "triangle", 0.062, 0);
      stepIdx++;
    }, tr.tempo);
  }

  function playSE(name) {
    if (!enabled) return;
    ensureCtx();
    if (name === "cursor") {
      playTone(880, 0.045, "square", 0.05, 0);
    } else if (name === "confirm") {
      playTone(659.25, 0.055, "square", 0.06, 0);
      playTone(987.77, 0.085, "square", 0.06, 0.05);
    } else if (name === "cancel") {
      playTone(392, 0.06, "square", 0.05, 0);
      playTone(261.63, 0.085, "square", 0.05, 0.05);
    } else if (name === "talk") {
      playTone(520 + Math.random() * 80, 0.03, "square", 0.03, 0);
    } else if (name === "warp" || name === "run") {
      playTone(523.25, 0.06, "triangle", 0.07, 0);
      playTone(392.00, 0.06, "triangle", 0.06, 0.05);
      playTone(261.63, 0.11, "triangle", 0.05, 0.10);
    } else if (name === "zoom") {
      playTone(392, 0.06, "triangle", 0.07, 0);
      playTone(523.25, 0.06, "triangle", 0.07, 0.05);
      playTone(659.25, 0.06, "triangle", 0.07, 0.10);
      playTone(1046.5, 0.16, "triangle", 0.08, 0.15);
    } else if (name === "coin" || name === "buy") {
      playTone(987.77, 0.06, "square", 0.06, 0);
      playTone(1318.5, 0.14, "square", 0.07, 0.06);
    } else if (name === "hit") {
      playTone(240, 0.05, "sawtooth", 0.08, 0);
      playTone(130, 0.09, "square", 0.08, 0.04);
    } else if (name === "crit" || name === "spark") {
      playTone(587.33, 0.06, "square", 0.08, 0);
      playTone(880.00, 0.07, "square", 0.08, 0.05);
      playTone(1174.66, 0.16, "square", 0.09, 0.11);
    } else if (name === "damage") {
      playTone(165, 0.08, "sawtooth", 0.08, 0);
      playTone(110, 0.12, "sawtooth", 0.08, 0.07);
    } else if (name === "magic" || name === "heal") {
      playTone(523.25, 0.07, "triangle", 0.07, 0);
      playTone(659.25, 0.07, "triangle", 0.07, 0.06);
      playTone(783.99, 0.07, "triangle", 0.07, 0.12);
      playTone(1046.5, 0.14, "triangle", 0.07, 0.18);
    } else if (name === "chest" || name === "correct") {
      playTone(523.25, 0.08, "square", 0.07, 0);
      playTone(659.25, 0.08, "square", 0.07, 0.08);
      playTone(783.99, 0.08, "square", 0.07, 0.16);
      playTone(1046.5, 0.20, "square", 0.08, 0.24);
    } else if (name === "wrong") {
      playTone(220, 0.13, "sawtooth", 0.06, 0);
      playTone(185, 0.20, "sawtooth", 0.06, 0.12);
    } else if (name === "levelup" || name === "recruit" || name === "fanfare" || name === "wedding") {
      var notes = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.5];
      var times = [0, 0.11, 0.22, 0.34, 0.47, 0.62];
      var durs  = [0.09, 0.09, 0.09, 0.11, 0.13, 0.40];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], durs[i], "square", 0.075, times[i]);
      }
    }
  }

  window.SL.Audio = {
    unlock: ensureCtx,
    isEnabled: function() { return enabled; },
    setEnabled: function(v) {
      enabled = !!v;
      if (!enabled) stopBGM();
      else if (currentTrack) {
        var t = currentTrack;
        currentTrack = null;
        playBGM(t);
      }
    },
    toggle: function() {
      this.setEnabled(!enabled);
      return enabled;
    },
    playBGM: playBGM,
    stopBGM: stopBGM,
    playSE: playSE
  };

  // Universal browser unlock & background tab pause
  if (typeof document !== "undefined") {
    var unlockOnce = function() { ensureCtx(); };
    document.addEventListener("touchstart", unlockOnce, { passive: true });
    document.addEventListener("mousedown", unlockOnce, { passive: true });
    document.addEventListener("keydown", unlockOnce, { passive: true });
    document.addEventListener("visibilitychange", function() {
      if (document.hidden) {
        stopBGM();
      } else if (enabled && currentTrack) {
        var trName = currentTrack;
        currentTrack = null;
        playBGM(trName);
      }
    });
  }
})();
