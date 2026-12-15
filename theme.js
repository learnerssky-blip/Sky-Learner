(()=> {
  "use strict";
  const key = "sky-learner-theme";
  const root = document.documentElement;
  const icons = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 14.2A8.7 8.7 0 0 1 9.8 3.2 8.8 8.8 0 1 0 20.8 14.2Z"></path></svg>'
  };

  let saved = "dark";
  try {
    saved = localStorage.getItem(key) || "dark";
  } catch (error) {}

  const getControls = () => {
    let controls = document.getElementById("sky-controls");
    if (!controls) {
      controls = document.createElement("div");
      controls.id = "sky-controls";
      controls.className = "sky-controls";
      controls.setAttribute("aria-label", "Display and sound controls");
      document.body.appendChild(controls);
    }
    return controls;
  };

  const apply = (theme) => {
    const selected = theme === "light" ? "light" : "dark";
    root.setAttribute("data-theme", selected);

    const button = document.getElementById("sky-theme-toggle");
    if (button) {
      const nextIsLight = selected === "dark";
      button.innerHTML = (nextIsLight ? icons.sun : icons.moon) +
        '<span>' + (nextIsLight ? "Light mode" : "Dark mode") + '</span>';
      button.setAttribute("aria-label", nextIsLight ? "Switch to light theme" : "Switch to dark theme");
      button.setAttribute("aria-pressed", String(selected === "light"));
      button.setAttribute("title", nextIsLight ? "Switch to light theme" : "Switch to dark theme");
    }

    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.content = selected === "dark" ? "#081426" : "#f4f6fa";
  };

  apply(saved);

  const addButton = () => {
    if (document.getElementById("sky-theme-toggle")) return;

    const button = document.createElement("button");
    button.id = "sky-theme-toggle";
    button.type = "button";
    button.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      apply(next);
      try {
        localStorage.setItem(key, next);
      } catch (error) {}
    });

    getControls().appendChild(button);
    apply(root.getAttribute("data-theme") || "dark");
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addButton, { once: true });
  } else {
    addButton();
  }

  // Premium interaction feedback: a soft synthesized water-drop tap and gentle haptic.
  const feedbackKey = "sky-learner-interaction-feedback";
  let feedbackEnabled = true;
  try {
    feedbackEnabled = localStorage.getItem(feedbackKey) !== "off";
  } catch (error) {}

  const soundIcons = {
    on: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg>',
    off: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"></path><path d="m16 9 5 6m0-6-5 6"></path></svg>'
  };
  let audioContext = null;
  let audioMaster = null;
  let currentVoice = null;
  let lastSoundAt = 0;

  const updateFeedbackButton = () => {
    const button = document.getElementById("sky-sound-toggle");
    if (!button) return;
    button.innerHTML = soundIcons[feedbackEnabled ? "on" : "off"];
    button.setAttribute("aria-pressed", String(feedbackEnabled));
    button.setAttribute("aria-label", feedbackEnabled
      ? "Mute interaction sounds and vibration"
      : "Enable interaction sounds and vibration");
    button.setAttribute("title", feedbackEnabled
      ? "Interaction sounds and vibration: on"
      : "Interaction sounds and vibration: off");
  };

  const stopCurrentVoice = (fadeSeconds = 0.025) => {
    if (!audioContext || !currentVoice) return;
    const voice = currentVoice;
    currentVoice = null;
    const now = audioContext.currentTime;
    try {
      voice.gain.gain.cancelScheduledValues(now);
      voice.gain.gain.setTargetAtTime(0.0001, now, fadeSeconds / 3);
      voice.sources.forEach(source => {
        try { source.stop(now + fadeSeconds * 4); } catch (error) {}
      });
    } catch (error) {}
  };

  const ensureAudio = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return false;
    if (!audioContext) {
      audioContext = new AudioContextClass();
      const compressor = audioContext.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-18, audioContext.currentTime);
      compressor.knee.setValueAtTime(12, audioContext.currentTime);
      compressor.ratio.setValueAtTime(3, audioContext.currentTime);
      compressor.attack.setValueAtTime(0.004, audioContext.currentTime);
      compressor.release.setValueAtTime(0.16, audioContext.currentTime);
      audioMaster = audioContext.createGain();
      audioMaster.gain.setValueAtTime(0.60, audioContext.currentTime);
      audioMaster.connect(compressor);
      compressor.connect(audioContext.destination);
    }
    return true;
  };

  // A restrained glass-like two-note chime: fixed tone, fixed level, no random samples or echo tails.
  const playInterfaceSound = () => {
    try {
      if (!feedbackEnabled || !ensureAudio()) return;
      const nowMs = performance.now();
      if (nowMs - lastSoundAt < 85) return;
      lastSoundAt = nowMs;

      // Resume directly inside the original tap gesture, without waiting before scheduling audio.
      if (audioContext.state === "suspended") {
        const resume = audioContext.resume();
        if (resume && typeof resume.catch === "function") resume.catch(() => {});
      }
      stopCurrentVoice(0.035);
      const now = audioContext.currentTime;
      const voiceGain = audioContext.createGain();
      voiceGain.gain.setValueAtTime(0.0001, now);
      voiceGain.gain.exponentialRampToValueAtTime(0.24, now + 0.012);
      voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.31);
      voiceGain.connect(audioMaster);

      const notes = [
        { frequency: 660, end: 588, level: 0.72 },
        { frequency: 990, end: 882, level: 0.20 },
        { frequency: 330, end: 330, level: 0.075 }
      ];
      const sources = [];
      notes.forEach(note => {
        const oscillator = audioContext.createOscillator();
        const partialGain = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(note.frequency, now);
        if (note.end !== note.frequency) {
          oscillator.frequency.exponentialRampToValueAtTime(note.end, now + 0.22);
        }
        partialGain.gain.setValueAtTime(note.level, now);
        oscillator.connect(partialGain);
        partialGain.connect(voiceGain);
        oscillator.start(now);
        oscillator.stop(now + 0.34);
        oscillator.onended = () => {
          try { oscillator.disconnect(); partialGain.disconnect(); } catch (error) {}
        };
        sources.push(oscillator);
      });
      currentVoice = { gain: voiceGain, sources };
      sources[0].onended = () => {
        sources.forEach(source => { try { source.disconnect(); } catch (error) {} });
        try { voiceGain.disconnect(); } catch (error) {}
        if (currentVoice && currentVoice.gain === voiceGain) currentVoice = null;
      };
    } catch (error) {
      // Audio is optional; unsupported or blocked audio must never interrupt the page.
    }
  };

  const addSoundButton = () => {
    if (document.getElementById("sky-sound-toggle")) return;
    const button = document.createElement("button");
    button.id = "sky-sound-toggle";
    button.type = "button";
    button.addEventListener("click", () => {
      feedbackEnabled = !feedbackEnabled;
      if (!feedbackEnabled) stopCurrentVoice(0.012);
      updateFeedbackButton();
      try {
        localStorage.setItem(feedbackKey, feedbackEnabled ? "on" : "off");
      } catch (error) {}
    });
    const footer = document.querySelector("footer");
    if (footer) {
      let dock = footer.querySelector(".sky-sound-dock");
      if (!dock) {
        dock = document.createElement("div");
        dock.className = "sky-sound-dock";
        dock.setAttribute("aria-label", "Sound settings");
        footer.appendChild(dock);
      }
      dock.appendChild(button);
    } else {
      button.classList.add("sky-sound-floating-fallback");
      document.body.appendChild(button);
    }
    updateFeedbackButton();
  };

  // Capture every interactive surface, including subject cards and nested card content.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target && event.target.parentElement;
    if (!target || target.closest("#sky-sound-toggle,[data-sky-silent]")) return;
    const control = target.closest(
      'a,button,input,select,textarea,summary,label,[role="button"],[role="link"],[onclick],[tabindex]:not([tabindex="-1"]),.option,.answer,.chapter,.course,.filter,.tab'
    );
    if (!control || control.disabled || control.getAttribute("aria-disabled") === "true") return;
    if (!feedbackEnabled) return;

    playInterfaceSound();
    // Give same-tab link navigation a brief moment so the tap chime is not cut off.
    // Preserve modified clicks, downloads and new-tab behaviour.
    if (control instanceof HTMLAnchorElement && control.href &&
        !control.hasAttribute("download") && (!control.target || control.target === "_self") &&
        !event.defaultPrevented && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
        event.button === 0) {
      event.preventDefault();
      const destination = control.href;
      window.setTimeout(() => { window.location.assign(destination); }, 135);
    }
    // Vibration is supported by some mobile browsers (notably not iOS Safari).
    try {
      if (navigator.vibrate) navigator.vibrate(6);
    } catch (error) {}
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addSoundButton, { once: true });
  } else {
    addSoundButton();
  }
})();