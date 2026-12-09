import React from "react";

export default function EditorBar(props) {
  const pages = props.pages || [];
  return (
    <div className="ab-editor-bar" onClick={(event) => event.stopPropagation()}>
      <div className="ab-page-tabs">
        {pages.map((page) => (
          <button
            key={page.id}
            type="button"
            className={
              "ab-canvas-chip" +
              (page.id === props.activePageId ? " is-active" : "")
            }
            onClick={() => props.onSwitchPage(page.id)}
          >
            {page.name}
          </button>
        ))}
        <button type="button" className="ab-canvas-chip" onClick={props.onAddPage}>
          + Page
        </button>
      </div>
      <div className="ab-editor-actions">
        <button type="button" className="ab-canvas-chip" onClick={props.onUndo} disabled={!props.canUndo}>
          Undo
        </button>
        <button type="button" className="ab-canvas-chip" onClick={props.onRedo} disabled={!props.canRedo}>
          Redo
        </button>
        <button type="button" className="ab-canvas-chip" onClick={props.onCopy}>
          Copy
        </button>
        <button type="button" className="ab-canvas-chip" onClick={props.onPaste}>
          Paste
        </button>
        <button type="button" className="ab-canvas-chip" onClick={props.onSendBackward}>
          Back
        </button>
        <button type="button" className="ab-canvas-chip" onClick={props.onBringForward}>
          Front
        </button>
      </div>
    </div>
  );
}
