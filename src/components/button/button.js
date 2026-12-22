import React from "react";

export function defaultprops() {
  const data = {
    type: "Button",
    label: "Button",
    backgroundColour: "#187f71",
    textColour: "#ffffff",
    fontSize: 14,
    font: "Sora, sans-serif",
    script: [],
    Rndprops: {
      x: 0,
      y: 0,
      width: 90,
      height: 40,
    },
  };

  return data;
}
export default class Button extends React.Component {
  render() {
    const action = this.props.data.action || {};
    const actionAttrs = {};
    if (action.type === "navigate") {
      actionAttrs["data-ab-action"] = "navigate";
      actionAttrs["data-ab-target"] = action.pageId || "";
    } else if (action.type === "submit") {
      actionAttrs["data-ab-action"] = "submit";
      actionAttrs["data-ab-url"] = action.url || "";
    }
    return (
      <button
        type="button"
        id={this.props.data.id}
        {...actionAttrs}
        style={{
          width: "100%",
          height: "100%",
          background:
            this.props.data.backgroundColour === "Default"
              ? "#187f71"
              : this.props.data.backgroundColour,
          color:
            this.props.data.backgroundColour === "Default" &&
            this.props.data.textColour === "Black"
              ? "#ffffff"
              : this.props.data.textColour,
          fontSize: parseInt(this.props.data.fontSize, 10) || 14,
          fontFamily: this.props.data.font || "Sora, sans-serif",
          border: 0,
          borderRadius: 8,
          fontWeight: 600,
          cursor: "pointer",
        }}
      >
        {this.props.data.label}
      </button>
    );
  }
}
