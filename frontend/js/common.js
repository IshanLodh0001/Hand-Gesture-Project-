// Shared helper: loads images served by the backend and hides them if unreachable.
(function () {
  var base = ((window.ISL_CONFIG && window.ISL_CONFIG.API_BASE) || "").replace(/\/$/, "");
  window.ISL_API = base;
  document.querySelectorAll("img[data-api-src]").forEach(function (img) {
    img.addEventListener("error", function () {
      var holder = img.closest("figure");
      if (holder) holder.hidden = true;
    });
    img.src = base + img.getAttribute("data-api-src");
  });
})();
