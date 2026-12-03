(function () {
  var $ = function (id) { return document.getElementById(id); };
  var video = $("feed");
  var empty = $("feed-empty");
  var status = $("status");
  var startBtn = $("start");
  var stopBtn = $("stop");
  var currentLetter = $("current-letter");
  var wordOutput = $("recognized-word");
  var canvas = document.createElement("canvas");

  var stream = null;
  var timer = null;
  var sending = false;
  var api = window.ISL_API || "";
  var builtWord = "";
  var candidate = "";
  var candidateSince = 0;
  var lastAddedLetter = "";
  var missedFrames = 0;
  var stableForMs = 1000;

  function setStatus(message, kind) {
    status.textContent = message;
    status.dataset.kind = kind || "info";
  }

  function renderWord() {
    wordOutput.textContent = builtWord || "Your letters will appear here";
  }

  function handlePrediction(result) {
    var label = result.label ? String(result.label).toUpperCase() : "";

    if (!label) {
      missedFrames += 1;
      candidate = "";
      candidateSince = 0;
      currentLetter.textContent = "—";

      // Briefly lowering the hand allows the same character to be entered again.
      if (missedFrames >= 3) lastAddedLetter = "";

      setStatus("Camera is live. Hold one sign steady in view.");
      return;
    }

    missedFrames = 0;
    currentLetter.textContent = label;

    if (candidate !== label) {
      candidate = label;
      candidateSince = Date.now();
      setStatus("Detected: " + label + ". Hold it steady to add it.");
      return;
    }

    var stableLongEnough = Date.now() - candidateSince >= stableForMs;
    if (stableLongEnough && lastAddedLetter !== label) {
      builtWord += label;
      renderWord();
      lastAddedLetter = label;
      setStatus("Added " + label + " to the word.");
      return;
    }

    setStatus("Detected: " + label);
  }

  async function sendFrame() {
    if (sending || !stream || video.readyState < 2) return;
    sending = true;

    try {
      var width = 320;
      var height = Math.round(width * video.videoHeight / video.videoWidth);
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(video, 0, 0, width, height);

      var blob = await new Promise(function (resolve) {
        canvas.toBlob(resolve, "image/jpeg", 0.75);
      });
      if (!blob) throw new Error("Could not capture a camera frame.");

      var form = new FormData();
      form.append("frame", blob, "frame.jpg");

      var response = await fetch(api + "/api/predict-frame", {
        method: "POST",
        body: form
      });

      var result = await response.json();
      if (!response.ok) {
        throw new Error(result.error || "Frame recognition failed.");
      }

      handlePrediction(result);
    } catch (error) {
      setStatus(error.message || "Could not send a camera frame.", "error");
    } finally {
      sending = false;
    }
  }

  async function start() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("Camera access requires a secure HTTPS page and a supported browser.", "error");
      return;
    }

    try {
      setStatus("Allow camera access when your browser asks.");
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });

      video.srcObject = stream;
      await video.play();
      video.hidden = false;
      empty.hidden = true;
      startBtn.disabled = true;
      stopBtn.disabled = false;
      setStatus("Camera is live. Hold one sign steady in view.");
      timer = setInterval(sendFrame, 500);
    } catch (error) {
      setStatus(
        error.name === "NotAllowedError"
          ? "Camera permission was blocked. Allow camera access in your browser, then try again."
          : "Could not open the camera. Check that it is connected and not being used by another app.",
        "error"
      );
    }
  }

  function stop() {
    clearInterval(timer);
    timer = null;

    if (stream) {
      stream.getTracks().forEach(function (track) { track.stop(); });
      stream = null;
    }

    video.srcObject = null;
    video.hidden = true;
    empty.hidden = false;
    startBtn.disabled = false;
    stopBtn.disabled = true;
    currentLetter.textContent = "—";
    setStatus("Camera stopped.");
  }

  $("add-space").addEventListener("click", function () {
    if (builtWord && !builtWord.endsWith(" ")) builtWord += " ";
    renderWord();
  });

  $("delete-letter").addEventListener("click", function () {
    builtWord = builtWord.slice(0, -1);
    renderWord();
  });

  $("clear-word").addEventListener("click", function () {
    builtWord = "";
    renderWord();
  });

  startBtn.addEventListener("click", start);
  stopBtn.addEventListener("click", stop);
  window.addEventListener("pagehide", stop);

  renderWord();
})();
