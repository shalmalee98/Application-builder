export function collectFields(root) {
  const fields = {};
  if (!root) {
    return fields;
  }
  const nodes = root.querySelectorAll("input, textarea, select");
  for (let i = 0; i < nodes.length; i += 1) {
    const node = nodes[i];
    const key = node.id || node.name;
    if (!key) {
      continue;
    }
    if (node.type === "checkbox" || node.type === "radio") {
      fields[key] = node.checked;
    } else {
      fields[key] = node.value;
    }
  }
  return fields;
}

export function runStructuredAction(data, hooks) {
  const action = data && data.action;
  if (!action || !action.type || action.type === "none") {
    return;
  }
  if (action.type === "navigate" && hooks && hooks.onNavigate) {
    hooks.onNavigate(action.pageId || action.pageName);
    return;
  }
  if (action.type === "submit") {
    const root = document.getElementById("form-content") || document.body;
    const fields = collectFields(root);
    const url = action.url;
    if (!url) {
      window.alert("Form values:\n" + JSON.stringify(fields, null, 2));
      return;
    }
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    })
      .then((response) => response.text())
      .then((text) => {
        window.alert(text || "Submitted");
      })
      .catch((err) => {
        window.alert((err && err.message) || "Submit failed");
      });
  }
}

export function previewActionScript() {
  return `
    function abCollect(root) {
      var fields = {};
      var nodes = (root || document).querySelectorAll("input, textarea, select");
      for (var i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        var key = node.id || node.name;
        if (!key) continue;
        fields[key] = (node.type === "checkbox" || node.type === "radio") ? node.checked : node.value;
      }
      return fields;
    }
    function abShowPage(id) {
      var pages = document.querySelectorAll("[data-ab-page]");
      for (var i = 0; i < pages.length; i++) {
        pages[i].style.display = pages[i].getAttribute("data-ab-page") === id ? "block" : "none";
      }
    }
    document.addEventListener("click", function (event) {
      var node = event.target.closest("[data-ab-action]");
      if (!node) return;
      var kind = node.getAttribute("data-ab-action");
      if (kind === "navigate") {
        abShowPage(node.getAttribute("data-ab-target"));
      }
      if (kind === "submit") {
        var fields = abCollect(document);
        var url = node.getAttribute("data-ab-url");
        if (!url) { window.alert(JSON.stringify(fields, null, 2)); return; }
        fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fields) })
          .then(function (r) { return r.text(); })
          .then(function (t) { window.alert(t || "Submitted"); })
          .catch(function (err) { window.alert(err.message || "Submit failed"); });
      }
    });
  `;
}
