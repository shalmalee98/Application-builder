export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function blankFormdata() {
  return {
    id: "form_1",
    type: "Form",
    label: "Form",
    colour: "White",
    width: 800,
    height: 500,
  };
}

export function blankPage(id, name) {
  return { id: id, name: name, components: [] };
}

export function emptyPages() {
  return [blankPage("page_1", "Home")];
}

export function snapshotOf(state) {
  return {
    appComponent: clone(state.appComponent || []),
    formdata: clone(state.formdata || blankFormdata()),
    componentID: state.componentID || 0,
    pages: clone(state.pages || emptyPages()),
    activePageId: state.activePageId || "page_1",
  };
}

export function withHistory(state, changes, meta) {
  const now = Date.now();
  const key = meta && meta.coalesceKey;
  if (
    key &&
    state.historyKey === key &&
    now - (state.historyAt || 0) < 700
  ) {
    return Object.assign({}, changes, {
      saved: false,
      historyKey: key,
      historyAt: now,
    });
  }
  const past = (state.past || []).concat([snapshotOf(state)]).slice(-40);
  return Object.assign({}, changes, {
    past: past,
    future: [],
    saved: false,
    historyKey: key || "",
    historyAt: now,
  });
}

export function undoState(state) {
  const past = (state.past || []).slice();
  if (!past.length) {
    return null;
  }
  const previous = past.pop();
  const future = (state.future || []).concat([snapshotOf(state)]);
  return Object.assign({}, previous, {
    past: past,
    future: future,
    saved: false,
    historyKey: "",
    historyAt: 0,
    componentBorder: null,
  });
}

export function redoState(state) {
  const future = (state.future || []).slice();
  if (!future.length) {
    return null;
  }
  const next = future.pop();
  const past = (state.past || []).concat([snapshotOf(state)]).slice(-40);
  return Object.assign({}, next, {
    past: past,
    future: future,
    saved: false,
    historyKey: "",
    historyAt: 0,
    componentBorder: null,
  });
}

export function syncPages(state) {
  const pages = clone(state.pages || emptyPages());
  const activeId = state.activePageId || (pages[0] && pages[0].id);
  return pages.map((page) => {
    if (page.id === activeId) {
      return Object.assign({}, page, {
        components: clone(state.appComponent || []),
      });
    }
    return page;
  });
}

export function switchPageState(state, pageId) {
  const pages = syncPages(state);
  const next = pages.find((page) => page.id === pageId || page.name === pageId);
  if (!next || next.id === state.activePageId) {
    return null;
  }
  return withHistory(state, {
    pages: pages,
    activePageId: next.id,
    appComponent: clone(next.components || []),
    componentBorder: null,
    ActionbarData: state.formdata,
  });
}

export function addPageState(state) {
  const pages = syncPages(state);
  const id = "page_" + (pages.length + 1) + "_" + Date.now();
  const page = blankPage(id, "Page " + (pages.length + 1));
  return withHistory(state, {
    pages: pages.concat([page]),
    activePageId: id,
    appComponent: [],
    componentBorder: null,
    ActionbarData: state.formdata,
  });
}

export function documentFromSaved(form) {
  const formdata = blankFormdata();
  if (form) {
    formdata.width = form.width || formdata.width;
    formdata.height = form.height || formdata.height;
    const style = form.style || {};
    if (style["background-color"]) {
      formdata.colour = style["background-color"];
    }
  }
  if (form && Array.isArray(form.pages) && form.pages.length) {
    const first =
      form.pages.find((page) => page.id === form.activePageId) || form.pages[0];
    return {
      pages: clone(form.pages),
      activePageId: first.id,
      appComponent: clone(first.components || []),
      componentID: form.componentID || 0,
      formdata: formdata,
      past: [],
      future: [],
    };
  }
  return {
    pages: [
      {
        id: "page_1",
        name: "Home",
        components: clone((form && form.components) || []),
      },
    ],
    activePageId: "page_1",
    appComponent: clone((form && form.components) || []),
    componentID: (form && form.componentID) || 0,
    formdata: formdata,
    past: [],
    future: [],
  };
}

export function moveZ(components, id, direction) {
  const list = components.slice();
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) {
    return list;
  }
  const target = direction < 0 ? index - 1 : index + 1;
  if (target < 0 || target >= list.length) {
    return list;
  }
  const swap = list[index];
  list[index] = list[target];
  list[target] = swap;
  return list;
}
