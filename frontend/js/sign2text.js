(function () {
  var $ = function (id) { return document.getElementById(id); };
  var feed = $("feed"), empty = $("feed-empty"), status = $("status");
  var startBtn = $("start"), stopBtn = $("stop");

  function setStatus(msg, kind) { status.textContent = msg; status.dataset.kind = kind || "info"; }

  function start() {
    setStatus("Connecting to the camera…");
    feed.hidden = false; empty.hidden = true;
    startBtn.disabled = true; stopBtn.disabled = false;
    feed.src = window.ISL_API + "/video_feed?t=" + Date.now();
  }
  function stop(msg, kind) {
    feed.removeAttribute("src"); feed.hidden = true; empty.hidden = false;
    startBtn.disabled = false; stopBtn.disabled = true;
    setStatus(msg || "", kind);
  }
  feed.addEventListener("load", function () { setStatus("Camera is live."); });
  feed.addEventListener("error", function () {
    if (!feed.getAttribute("src")) return;
    stop("Can’t reach the camera stream. Check that the backend is running on a computer with a webcam.", "error");
  });
  startBtn.addEventListener("click", start);
  stopBtn.addEventListener("click", function () { stop("Camera stopped."); });
  window.addEventListener("pagehide", function () { feed.removeAttribute("src"); });
})();
