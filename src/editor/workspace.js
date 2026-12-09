const STORAGE_KEY = "ab.workspace.v1";

export function guestWorkspace() {
  return { name: "Guest", namespace: "guest" };
}

export function loadWorkspace() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return guestWorkspace();
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.namespace) {
      return guestWorkspace();
    }
    return parsed;
  } catch (err) {
    return guestWorkspace();
  }
}

export function saveWorkspace(workspace) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(workspace));
  return workspace;
}

function slug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);
}

function hashKey(value) {
  let hash = 2166136261;
  const text = String(value || "");
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0").slice(0, 8);
}

export function workspaceFromSignIn(name, accessKey) {
  const nice = String(name || "").trim();
  const key = String(accessKey || "").trim();
  if (!nice || !key) {
    return null;
  }
  const namespace = (slug(nice) || "workspace") + "-" + hashKey(key);
  return { name: nice, namespace: namespace };
}

export function toStorageName(namespace, displayName) {
  return namespace + "__" + displayName;
}

export function listForWorkspace(all, namespace) {
  const prefix = namespace + "__";
  const apps = {};
  const storageNames = {};
  Object.keys(all || {}).forEach((key) => {
    if (key.indexOf("__healthcheck") !== -1 || key.indexOf("_api_smoke") === 0) {
      return;
    }
    if (key.indexOf(prefix) === 0) {
      const display = key.slice(prefix.length);
      apps[display] = all[key];
      storageNames[display] = key;
      return;
    }
    if (namespace === "guest" && key.indexOf("__") === -1) {
      apps[key] = all[key];
      storageNames[key] = key;
    }
  });
  return { apps: apps, storageNames: storageNames };
}
