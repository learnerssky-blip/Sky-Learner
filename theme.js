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

  // A soft, rounded water-drop tone with a gentle multi-tap spatial echo.
  const playDroplet = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === "suspended") audioContext.resume();
      const now = audioContext.currentTime;
      const master = audioContext.createGain();
      master.gain.setValueAtTime(0.92, now);
      master.connect(audioContext.destination);

      // Soft liquid/glass resonances: rounded onset, descending pitch, no sharp transient.
      [[1180,590,0.24,0.145],[2360,1180,0.19,0.062],[3180,1760,0.13,0.026]].forEach(([from,to,duration,level]) => {
        const tone=audioContext.createOscillator(), envelope=audioContext.createGain();
        tone.type="sine";
        tone.frequency.setValueAtTime(from,now);
        tone.frequency.exponentialRampToValueAtTime(to,now+duration);
        envelope.gain.setValueAtTime(0.0001,now);
        envelope.gain.exponentialRampToValueAtTime(level,now+0.009);
        envelope.gain.exponentialRampToValueAtTime(0.0001,now+duration+0.20);
        tone.connect(envelope); envelope.connect(master);
        tone.start(now); tone.stop(now+duration+0.14);
      });

      // Quiet filtered water texture, kept well below the resonant tone.
      const buffer=audioContext.createBuffer(1,Math.floor(audioContext.sampleRate*0.035),audioContext.sampleRate);
      const samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;i++) samples[i]=(Math.random()*2-1)*(1-i/samples.length);
      const texture=audioContext.createBufferSource(), filter=audioContext.createBiquadFilter(), textureGain=audioContext.createGain();
      filter.type="lowpass"; filter.frequency.setValueAtTime(1700,now);
      textureGain.gain.setValueAtTime(0.0001,now);
      textureGain.gain.linearRampToValueAtTime(0.002,now+0.004);
      textureGain.gain.exponentialRampToValueAtTime(0.0001,now+0.045);
      texture.buffer=buffer; texture.connect(filter); filter.connect(textureGain); textureGain.connect(master); texture.start(now);

      // Three restrained reflections give the droplet a spacious, soft echo.
      [[0.115,0.12],[0.255,0.065],[0.430,0.032]].forEach(([delayTime,level]) => {
        const delay=audioContext.createDelay(0.6), reflection=audioContext.createGain();
        delay.delayTime.setValueAtTime(delayTime,now);
        reflection.gain.setValueAtTime(level,now);
        master.connect(delay); delay.connect(reflection); reflection.connect(audioContext.destination);
      });
    } catch(error) {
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
      if (navigator.vibrate) navigator.vibrate(6);
    } catch (error) {}
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", addSoundButton, { once: true });
  } else {
    addSoundButton();
  }
})();