(function () {
  var API = window.ISL_API || "";
  var $ = function (id) { return document.getElementById(id); };
  var form = $("form"), input = $("text"), convertBtn = $("convert"), speakBtn = $("speak");
  var statusEl = $("status"), hintEl = $("speech-hint"), stage = $("stage");
  var labelEl = $("label"), groupEl = $("group"), strip = $("strip"), skipped = $("skipped");
  var controls = $("controls"), playBtn = $("play"), prevBtn = $("prev"), nextBtn = $("next");
  var STEP_MS = 1800;
  var steps = [], index = 0, timer = null;

  function setStatus(msg, kind) { statusEl.textContent = msg; statusEl.dataset.kind = kind || "info"; }

  /* ---------- Voice output (reads the text aloud) ---------- */
  var voiceBtn = $("voice");
  var synth = window.speechSynthesis;
  var voiceOn = true;
  try { voiceOn = localStorage.getItem("isl-voice") !== "off"; } catch (e) {}

  function paintVoice() {
    voiceBtn.textContent = voiceOn ? "Voice: on" : "Voice: off";
    voiceBtn.setAttribute("aria-pressed", String(voiceOn));
  }
  function pickVoice() {
    var list = synth.getVoices();
    return list.find(function (v) { return v.lang === "en-IN"; }) ||
           list.find(function (v) { return /^en/i.test(v.lang); }) || null;
  }
  function say(text) {
    if (!synth || !voiceOn || !text) return;
    synth.cancel();
    var u = new SpeechSynthesisUtterance(text);
    var v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = "en-IN"; }
    u.rate = 0.95;
    synth.speak(u);
  }
  if (!synth) {
    voiceBtn.disabled = true; voiceBtn.textContent = "Voice unavailable";
  } else {
    paintVoice();
    voiceBtn.addEventListener("click", function () {
      voiceOn = !voiceOn;
      try { localStorage.setItem("isl-voice", voiceOn ? "on" : "off"); } catch (e) {}
      if (!voiceOn) synth.cancel();
      paintVoice();
    });
    synth.getVoices(); // some browsers load voices lazily
  }

  /* ---------- Player ---------- */
  function mediaEl(url) {
    var full = API + url, el;
    if (/\.(mp4|webm)(\?|$)/i.test(url)) {
      el = document.createElement("video");
      el.src = full; el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true;
    } else {
      el = document.createElement("img"); el.src = full; el.alt = "";
    }
    return el;
  }
  function show(i) {
    index = i;
    var s = steps[i];
    stage.replaceChildren(mediaEl(s.url));
    labelEl.textContent = s.label;
    groupEl.textContent = s.group;
    Array.prototype.forEach.call(strip.children, function (c, n) {
      if (n === i) c.setAttribute("aria-current", "true"); else c.removeAttribute("aria-current");
    });
  }
  function stopPlay() { clearInterval(timer); timer = null; playBtn.textContent = "Play"; }
  function startPlay() {
    if (index >= steps.length - 1) show(0);
    playBtn.textContent = "Pause";
    timer = setInterval(function () {
      if (index >= steps.length - 1) { stopPlay(); return; }
      show(index + 1);
    }, STEP_MS);
  }
  playBtn.addEventListener("click", function () { timer ? stopPlay() : startPlay(); });
  prevBtn.addEventListener("click", function () { stopPlay(); if (index > 0) show(index - 1); });
  nextBtn.addEventListener("click", function () { stopPlay(); if (index < steps.length - 1) show(index + 1); });

  function render(data) {
    steps = []; strip.replaceChildren(); skipped.hidden = true;
    var noSign = [];
    data.tokens.forEach(function (t) {
      if (t.type === "word") {
        steps.push({ label: t.text, group: "Sign for “" + t.text + "”", url: t.url });
      } else {
        t.letters.forEach(function (l) {
          if (l.url) steps.push({ label: l.char.toUpperCase(), group: "Spelling “" + t.text + "”", url: l.url });
          else noSign.push(l.char.toUpperCase());
        });
      }
    });
    if (noSign.length) {
      skipped.textContent = "No sign available for: " + noSign.join(", ");
      skipped.hidden = false;
    }
    if (!steps.length) {
      var p = document.createElement("p");
      p.className = "empty"; p.textContent = "No signs found for that text.";
      stage.replaceChildren(p);
      labelEl.textContent = "\u00a0"; groupEl.textContent = ""; controls.hidden = true;
      setStatus("Nothing to show. Try different words.", "error");
      return;
    }
    steps.forEach(function (s, n) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.textContent = s.label;
      b.addEventListener("click", function () { stopPlay(); show(n); });
      strip.appendChild(b);
    });
    controls.hidden = false;
    setStatus(steps.length + (steps.length === 1 ? " sign" : " signs") + " ready.");
    show(0); startPlay();
  }

  /* ---------- Convert ---------- */
  async function convert() {
    var text = input.value.trim();
    if (!text) { setStatus("Type or speak something first.", "error"); input.focus(); return; }
    stopPlay(); convertBtn.disabled = true; setStatus("Converting…");
    say(text);
    try {
      var r = await fetch(API + "/api/text2sign", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: text })
      });
      if (!r.ok) {
        var err = await r.json().catch(function () { return {}; });
        throw new Error(err.error || "The server returned an error (" + r.status + ").");
      }
      render(await r.json());
    } catch (e) {
      setStatus(e instanceof TypeError
        ? "Can’t reach the server at " + (API || "this address") + ". Check that the backend is running."
        : e.message, "error");
    } finally { convertBtn.disabled = false; }
  }
  form.addEventListener("submit", function (e) { e.preventDefault(); convert(); });

  /* ---------- Speech input (Web Speech API) ---------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = null, listening = false, failed = false;

  function speechUnavailable(msg) { speakBtn.disabled = true; hintEl.textContent = msg; hintEl.hidden = false; }
  if (!SR) speechUnavailable("Voice input isn’t supported in this browser. Use Chrome, Edge or Safari, or type instead.");
  else if (!window.isSecureContext) speechUnavailable("Voice input only works on HTTPS or localhost. Open this site over HTTPS, or type instead.");

  var ERRORS = {
    "not-allowed": "Microphone access is blocked. Allow the microphone in the address bar, then press Speak again.",
    "service-not-allowed": "Microphone access is blocked. Allow the microphone in the address bar, then press Speak again.",
    "no-speech": "Didn’t hear anything. Press Speak and try again, closer to the microphone.",
    "audio-capture": "No microphone found. Connect one and try again.",
    "network": "Voice recognition needs an internet connection. Check your connection and try again.",
    "language-not-supported": "This browser doesn’t support that language for voice input."
  };

  function resetSpeakBtn() {
    listening = false;
    speakBtn.classList.remove("live"); speakBtn.setAttribute("aria-pressed", "false");
    speakBtn.textContent = "Speak";
  }
  function toggleSpeech() {
    if (listening) { rec.stop(); return; }
    failed = false;
    rec = new SR();
    rec.lang = "en-IN"; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 1;
    rec.onstart = function () {
      listening = true;
      speakBtn.classList.add("live"); speakBtn.setAttribute("aria-pressed", "true");
      speakBtn.textContent = "Stop listening";
      setStatus("Listening… speak now.");
    };
    rec.onresult = function (e) {
      var finalText = "", interim = "";
      for (var i = 0; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalText += e.results[i][0].transcript;
        else interim += e.results[i][0].transcript;
      }
      input.value = (finalText + " " + interim).trim();
    };
    rec.onerror = function (e) {
      if (e.error === "aborted") return;
      failed = true;
      setStatus(ERRORS[e.error] || "Voice input failed (" + e.error + "). Try again or type instead.", "error");
    };
    rec.onend = function () {
      resetSpeakBtn();
      if (failed) return;
      if (input.value.trim()) convert();
      else setStatus("Didn’t hear anything. Press Speak and try again.", "error");
    };
    try { rec.start(); }
    catch (err) { resetSpeakBtn(); setStatus("Couldn’t start voice input. Try again.", "error"); }
  }
  speakBtn.addEventListener("click", toggleSpeech);
})();
