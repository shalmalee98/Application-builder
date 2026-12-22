import React from "react";

export function defaultprops() {
  return {
    type: "Dropdown",
    label: "Dropdown List",
    dropdownID: [],
    number: 2,
    title: "Title",
    names: ["Option 1", "Option 2"],
    font: "Sora, sans-serif",
    fontSize: 14,
    multiple: false,
    textColour: "#2a363d",
    backgroundColour: "#ffffff",
    defaultvalue: "None",
    script: [],
    Rndprops: {
      x: 24,
      y: 24,
      width: 250,
      height: 44,
    },
  };
}

export default function DropDown(props) {
  const names = props.data.names || [];
  return (
    <select
      id={props.data.id}
      multiple={props.data.multiple === true}
      defaultValue={props.data.multiple ? undefined : names[0]}
      style={{
        width: "100%",
        height: "100%",
        boxSizing: "border-box",
        border: "1px solid #c4d3d9",
        borderRadius: 8,
        padding: "0 10px",
        fontFamily: props.data.font || "Sora, sans-serif",
        fontSize: parseInt(props.data.fontSize, 10) || 14,
        color: props.data.textColour || "#2a363d",
        background: props.data.backgroundColour || "#ffffff",
      }}
    >
      {names.map((name, index) => (
        <option key={(props.data.id || "dropdown") + "-" + index} value={name}>
          {name}
        </option>
      ))}
    </select>
  );
}
