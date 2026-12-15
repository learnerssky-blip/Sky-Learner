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

    document.body.appendChild(button);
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

  const playDroplet = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") audioContext.resume();

      const now = audioContext.currentTime;
      const oscillator = audioContext.createOscillator();
      const volume = audioContext.createGain();
      const echo = audioContext.createDelay(0.3);
      const echoVolume = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(1320, now);
      oscillator.frequency.exponentialRampToValueAtTime(610, now + 0.13);
      volume.gain.setValueAtTime(0.0001, now);
      volume.gain.exponentialRampToValueAtTime(0.032, now + 0.009);
      volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);
      echo.delayTime.setValueAtTime(0.085, now);
      echoVolume.gain.setValueAtTime(0.13, now);

      oscillator.connect(volume);
      volume.connect(audioContext.destination);
      oscillator.connect(echo);
      echo.connect(echoVolume);
      echoVolume.connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + 0.2);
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
      updateFeedbackButton();
      try {
        localStorage.setItem(feedbackKey, feedbackEnabled ? "on" : "off");
      } catch (error) {}
    });
    document.body.appendChild(button);
    updateFeedbackButton();
  };

  // Capture all normal controls and common custom quiz/chapter options consistently.
  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    if (!target || target.closest("#sky-sound-toggle,[data-sky-silent]")) return;
    const control = target.closest(
      'a,button,input,select,textarea,summary,label,[role="button"],[onclick],.option,.answer,.chapter,.course,.filter,.tab'
    );
    if (!control || control.disabled || control.getAttribute("aria-disabled") === "true") return;
    if (!feedbackEnabled) return;

    playDroplet();
    // Vibration is supported by some mobile browsers (notably not iOS Safari).
    try {
      if (navigator.vibrate) navigator.vibrate(8);
    } catch (error) {}
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addSoundButton, { once: true });
  } else {
    addSoundButton();
  }
})();