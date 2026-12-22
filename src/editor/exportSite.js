import { previewActionScript } from "./interactions";

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function boxStyle(component) {
  const box = component.Rndprops || {};
  return (
    "position:absolute;left:" +
    (box.x || 0) +
    "px;top:" +
    (box.y || 0) +
    "px;width:" +
    (box.width || 120) +
    "px;height:" +
    (box.height || 40) +
    "px;"
  );
}

function actionAttrs(component) {
  const action = component.action;
  if (!action || !action.type || action.type === "none") {
    return "";
  }
  if (action.type === "navigate") {
    return (
      ' data-ab-action="navigate" data-ab-target="' +
      escapeHtml(action.pageId || "") +
      '"'
    );
  }
  if (action.type === "submit") {
    return (
      ' data-ab-action="submit" data-ab-url="' +
      escapeHtml(action.url || "") +
      '"'
    );
  }
  return "";
}

export function renderComponentHtml(component) {
  const style = boxStyle(component);
  const attrs = actionAttrs(component);
  const type = component.type;
  if (type === "Heading") {
    const tag = component.level || "h2";
    return (
      "<" +
      tag +
      attrs +
      ' style="' +
      style +
      "margin:0;color:" +
      escapeHtml(component.textColour || "#12181d") +
      ";font-size:" +
      (component.fontSize || 28) +
      'px;">' +
      escapeHtml(component.text) +
      "</" +
      tag +
      ">"
    );
  }
  if (type === "Button") {
    return (
      "<button" +
      attrs +
      ' id="' +
      escapeHtml(component.id) +
      '" style="' +
      style +
      "background:" +
      escapeHtml(component.backgroundColour || "#187f71") +
      ";color:" +
      escapeHtml(component.textColour || "#fff") +
      ';">' +
      escapeHtml(component.label || "Button") +
      "</button>"
    );
  }
  if (type === "Input Box") {
    return (
      '<input id="' +
      escapeHtml(component.id) +
      '" placeholder="' +
      escapeHtml(component.inputText || "") +
      '" style="' +
      style +
      '" />'
    );
  }
  if (type === "Multiline Input Box") {
    return (
      '<textarea id="' +
      escapeHtml(component.id) +
      '" placeholder="' +
      escapeHtml(component.inputText || "") +
      '" style="' +
      style +
      '"></textarea>'
    );
  }
  if (type === "Label") {
    return (
      '<p style="' +
      style +
      'margin:0;">' +
      escapeHtml(component.inputText || component.label || "") +
      "</p>"
    );
  }
  if (type === "Card") {
    return (
      '<div style="' +
      style +
      'border:1px solid #c4d3d9;border-radius:12px;padding:12px;background:#fff;"><strong>' +
      escapeHtml(component.title || "") +
      "</strong><p>" +
      escapeHtml(component.body || "") +
      "</p></div>"
    );
  }
  if (type === "Date Field") {
    return (
      '<label style="' +
      style +
      '">' +
      escapeHtml(component.fieldLabel || "Date") +
      '<input id="' +
      escapeHtml(component.id) +
      '" type="date" value="' +
      escapeHtml(component.value || "") +
      '"></label>'
    );
  }
  if (type === "Number Field") {
    return (
      '<label style="' +
      style +
      '">' +
      escapeHtml(component.fieldLabel || "Number") +
      '<input id="' +
      escapeHtml(component.id) +
      '" type="number" value="' +
      escapeHtml(component.value || 0) +
      '"></label>'
    );
  }
  if (type === "Progress") {
    const max = Number(component.max) || 100;
    const value = Number(component.value) || 0;
    const pct = max ? Math.round((value / max) * 100) : 0;
    return (
      '<div style="' +
      style +
      '"><div style="height:10px;background:#e2eaed;border-radius:99px;"><div style="height:10px;width:' +
      pct +
      "%;background:" +
      escapeHtml(component.barColour || "#1f9d8a") +
      ';"></div></div></div>'
    );
  }
  if (type === "Link") {
    return (
      '<a style="' +
      style +
      '" href="' +
      escapeHtml(component.link || "#") +
      '">' +
      escapeHtml(component.linkname || component.label || "Link") +
      "</a>"
    );
  }
  if (type === "Image" && component.image) {
    return (
      '<img alt="' +
      escapeHtml(component.alt || "") +
      '" src="' +
      escapeHtml(component.image) +
      '" style="' +
      style +
      'object-fit:contain;">'
    );
  }
  if (type === "Radiogroup" || type === "Checkbox") {
    const inputType = type === "Checkbox" ? "checkbox" : "radio";
    const names = component.names || [];
    const choices = names
      .map((name, index) => {
        const id = escapeHtml((component.id || "choice") + "-" + index);
        return (
          '<label style="display:flex;gap:6px;align-items:center;margin:4px 0;">' +
          '<input type="' +
          inputType +
          '" name="' +
          escapeHtml(component.id || "choice") +
          '" id="' +
          id +
          '" value="' +
          escapeHtml(name) +
          '"><span>' +
          escapeHtml(name) +
          "</span></label>"
        );
      })
      .join("");
    return (
      '<div style="' +
      style +
      'font:13px Sora,sans-serif;color:' +
      escapeHtml(component.textColour || "#12181d") +
      ';"><strong>' +
      escapeHtml(component.title || "") +
      "</strong>" +
      choices +
      "</div>"
    );
  }
  if (type === "Dropdown") {
    const options = (component.names || [])
      .map((name) => "<option>" + escapeHtml(name) + "</option>")
      .join("");
    return (
      '<select id="' +
      escapeHtml(component.id) +
      '" style="' +
      style +
      '">' +
      options +
      "</select>"
    );
  }
  if (type === "Video") {
    if (!component.src) {
      return (
        '<div style="' +
        style +
        'display:flex;align-items:center;justify-content:center;border:1px dashed #97b0ba;border-radius:12px;color:#4f7382;font:13px sans-serif;">Video</div>'
      );
    }
    return (
      '<video src="' +
      escapeHtml(component.src) +
      '" controls style="' +
      style +
      'object-fit:cover;background:#12181d;"></video>'
    );
  }
  if (type === "Divider") {
    return (
      '<div style="' +
      style +
      'display:flex;align-items:center;"><hr style="width:100%;border:0;border-top:' +
      (parseInt(component.thickness, 10) || 1) +
      "px " +
      escapeHtml(component.styleType || "solid") +
      " " +
      escapeHtml(component.colour || "#c4d3d9") +
      ';margin:0;"></div>'
    );
  }
  if (type === "Spacer") {
    return '<div style="' + style + '"></div>';
  }
  if (
    type === "Tablechart" ||
    type === "Linechart" ||
    type === "Barchart" ||
    type === "Piechart" ||
    type === "Geochart"
  ) {
    const rows = Array.isArray(component.data) ? component.data : [];
    const table = rows
      .map((row, index) => {
        const tag = index === 0 ? "th" : "td";
        const cells = (row || [])
          .map(
            (cell) =>
              "<" +
              tag +
              ' style="border:1px solid #c4d3d9;padding:4px 8px;text-align:left;">' +
              escapeHtml(cell) +
              "</" +
              tag +
              ">"
          )
          .join("");
        return "<tr>" + cells + "</tr>";
      })
      .join("");
    return (
      '<div style="' +
      style +
      'overflow:auto;background:#fff;font:12px Sora,sans-serif;"><strong>' +
      escapeHtml(component.titlename || type) +
      '</strong><table style="border-collapse:collapse;margin-top:6px;width:100%;">' +
      table +
      "</table></div>"
    );
  }
  return (
    '<div style="' +
    style +
    "border:1px dashed #97b0ba;font:12px sans-serif;color:#4f7382;\">" +
    escapeHtml(type || "Component") +
    "</div>"
  );
}

export function renderPageBody(page, formdata) {
  const colour = (formdata && formdata.colour) || "#ffffff";
  const width = (formdata && formdata.width) || 800;
  const height = (formdata && formdata.height) || 500;
  const inner = (page.components || []).map(renderComponentHtml).join("\n");
  return (
    '<section data-ab-page="' +
    escapeHtml(page.id) +
    '" style="position:relative;width:' +
    width +
    "px;height:" +
    height +
    "px;background:" +
    escapeHtml(colour) +
    ';">' +
    inner +
    "</section>"
  );
}

export function buildPreviewDocument(pages, formdata, activePageId) {
  const sections = (pages || [])
    .map((page) => renderPageBody(page, formdata))
    .join("\n");
  return (
    "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>Application</title></head><body>" +
    sections +
    "<script>" +
    previewActionScript() +
    "abShowPage(" +
    JSON.stringify(activePageId || (pages[0] && pages[0].id) || "") +
    ");</script></body></html>"
  );
}

function crc32(bytes) {
  let crc = ~0;
  for (let i = 0; i < bytes.length; i += 1) {
    crc ^= bytes[i];
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return ~crc >>> 0;
}

function u16(view, offset, value) {
  view.setUint16(offset, value, true);
}

function u32(view, offset, value) {
  view.setUint32(offset, value, true);
}

export function zipStore(files) {
  const encoder = new TextEncoder();
  const parts = [];
  const central = [];
  let offset = 0;
  files.forEach((file) => {
    const nameBytes = encoder.encode(file.name);
    const data =
      typeof file.data === "string" ? encoder.encode(file.data) : file.data;
    const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30 + nameBytes.length));
    u32(local, 0, 0x04034b50);
    u16(local, 4, 20);
    u16(local, 8, 0);
    u32(local, 14, crc);
    u32(local, 18, data.length);
    u32(local, 22, data.length);
    u16(local, 26, nameBytes.length);
    const localBytes = new Uint8Array(local.buffer);
    localBytes.set(nameBytes, 30);
    parts.push(localBytes, data);
    const centralView = new DataView(new ArrayBuffer(46 + nameBytes.length));
    u32(centralView, 0, 0x02014b50);
    u16(centralView, 4, 20);
    u16(centralView, 6, 20);
    u32(centralView, 16, crc);
    u32(centralView, 20, data.length);
    u32(centralView, 24, data.length);
    u16(centralView, 28, nameBytes.length);
    u32(centralView, 42, offset);
    const centralBytes = new Uint8Array(centralView.buffer);
    centralBytes.set(nameBytes, 46);
    central.push(centralBytes);
    offset += localBytes.length + data.length;
  });
  const centralSize = central.reduce((sum, part) => sum + part.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  u32(end, 0, 0x06054b50);
  u16(end, 8, files.length);
  u16(end, 10, files.length);
  u32(end, 12, centralSize);
  u32(end, 16, offset);
  const chunks = parts.concat(central, [new Uint8Array(end.buffer)]);
  return new Blob(chunks, { type: "application/zip" });
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportProjectZip(appName, pages, formdata) {
  const files = [
    {
      name: "index.html",
      data: buildPreviewDocument(pages, formdata, pages[0] && pages[0].id),
    },
    {
      name: "pages.json",
      data: JSON.stringify({ pages: pages, formdata: formdata }, null, 2),
    },
  ];
  (pages || []).forEach((page) => {
    files.push({
      name: (page.name || page.id) + ".html",
      data: buildPreviewDocument([page], formdata, page.id),
    });
  });
  downloadBlob(zipStore(files), (appName || "application") + ".zip");
}
