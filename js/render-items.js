/**
 * Renders the "Recently reported" list into #recent-items.
 */
(function () {
  "use strict";

  function createItemElement(item, index) {
    var li = document.createElement("li");
    li.className = "item";
    li.style.setProperty("--index", String(index));

    var thumb = document.createElement("span");
    thumb.className = "item__thumb";
    thumb.setAttribute("aria-hidden", "true");
    thumb.textContent = item.icon;

    var meta = document.createElement("div");
    meta.className = "item__meta";

    var name = document.createElement("strong");
    name.className = "item__name";
    name.textContent = item.name;

    var where = document.createElement("small");
    where.className = "item__where";
    where.textContent = item.location + " · " + item.reportedAt;

    meta.append(name, where);

    var match = document.createElement("span");
    match.className = "item__match";
    match.textContent = item.match + "% match";

    li.append(thumb, meta, match);
    return li;
  }

  function renderRecentItems() {
    var list = document.getElementById("recent-items");
    if (!list) return;

    var items = (window.LF_DATA && window.LF_DATA.recentItems) || [];

    if (items.length === 0) {
      var empty = document.createElement("li");
      empty.className = "item__where";
      empty.textContent = "No items reported yet.";
      list.append(empty);
      return;
    }

    var fragment = document.createDocumentFragment();
    items.forEach(function (item, index) {
      fragment.append(createItemElement(item, index));
    });

    list.append(fragment);
  }

  window.LFRender = { recentItems: renderRecentItems };
})();
