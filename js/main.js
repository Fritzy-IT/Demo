/**
 * Welcome page bootstrap.
 */
(function () {
  "use strict";

  function stampUpdatedAt() {
    var el = document.getElementById("updated-at");
    if (!el) return;

    var now = new Date();
    el.textContent = "Updated " + now.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    el.setAttribute("datetime", now.toISOString());
  }

  function init() {
    window.LFRender.recentItems();
    stampUpdatedAt();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
