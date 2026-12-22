import React from "react";

export function defaultprops() {
  return {
    type: "Checkbox",
    label: "Checkbox",
    checkboxID: [],
    number: 2,
    title: "Title",
    names: ["Option1", "Option2"],
    actionOptions: [],
    font: "Sora, sans-serif",
    fontSize: 14,
    textColour: "#2a363d",
    script: [],
    Rndprops: {
      x: 24,
      y: 24,
      width: 220,
      height: 96,
    },
  };
}

export default function Checkbox(props) {
  const names = props.data.names || [];
  const fontSize = parseInt(props.data.fontSize, 10) || 14;
  return (
    <div
      id={props.data.id}
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        fontFamily: props.data.font || "Sora, sans-serif",
        color: props.data.textColour || "#2a363d",
        fontSize: fontSize,
      }}
    >
      <div style={{ fontWeight: 600, marginBottom: 6 }}>{props.data.title}</div>
      {names.map((name, index) => {
        const optionId = (props.data.id || "check") + "-Option" + (index + 1);
        return (
          <label
            key={optionId}
            htmlFor={optionId}
            style={{ display: "flex", alignItems: "center", gap: 8, margin: "4px 0" }}
          >
            <input
              type="checkbox"
              id={optionId}
              name={props.data.id}
              value={name}
            />
            <span>{name}</span>
          </label>
        );
      })}
    </div>
  );
}
