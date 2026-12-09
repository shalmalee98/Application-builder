import { defaultprops as buttonProps } from "../components/button/button";
import { defaultprops as textboxProps } from "../components/textbox/textbox";
import { defaultprops as textareaProps } from "../components/textArea/textArea";
import { defaultprops as labelProps } from "../components/label/label";
import { defaultprops as radioProps } from "../components/radiobutton/radiobutton";
import { defaultprops as checkboxProps } from "../components/checkbox/checkbox";
import { defaultprops as dropdownProps } from "../components/dropdown/dropdown";
import { defaultprops as linkProps } from "../components/anchor_tag/anchor_tag";
import { defaultprops as imageProps } from "../components/image/image";
import { defaultprops as headingProps } from "../components/heading/heading";
import { defaultprops as dateProps } from "../components/dateField/dateField";
import { defaultprops as numberProps } from "../components/numberField/numberField";
import { defaultprops as videoProps } from "../components/video/video";
import { defaultprops as cardProps } from "../components/card/card";
import { defaultprops as dividerProps } from "../components/divider/divider";
import { defaultprops as spacerProps } from "../components/spacer/spacer";
import { defaultprops as progressProps } from "../components/progress/progress";
import { defaultprops as lineProps } from "../components/charts/line-chart/line-chart";
import { defaultprops as barProps } from "../components/charts/barchart/barchart";
import { defaultprops as pieProps } from "../components/charts/pie-chart/pie-chart";
import { defaultprops as geoProps } from "../components/charts/geo-chart/geo-chart";
import { defaultprops as tableProps } from "../components/charts/table/table";

/**
 * @typedef {Object} ComponentDefinition
 * @property {string} key Palette id
 * @property {string} type Saved component type
 * @property {string} label
 * @property {"basics"|"layout"|"data"} category
 * @property {function(): Object} create
 */

/** @type {ComponentDefinition[]} */
export const COMPONENT_REGISTRY = [
  { key: "heading", type: "Heading", label: "Heading", category: "basics", create: headingProps },
  { key: "button", type: "Button", label: "Button", category: "basics", create: buttonProps },
  { key: "textbox", type: "Input Box", label: "Input", category: "basics", create: textboxProps },
  { key: "numberfield", type: "Number Field", label: "Number", category: "basics", create: numberProps },
  { key: "datefield", type: "Date Field", label: "Date", category: "basics", create: dateProps },
  { key: "textarea", type: "Multiline Input Box", label: "Text area", category: "basics", create: textareaProps },
  { key: "label", type: "Label", label: "Label", category: "basics", create: labelProps },
  { key: "radiogroup", type: "Radiogroup", label: "Radio", category: "basics", create: radioProps },
  { key: "checkbox", type: "Checkbox", label: "Checkbox", category: "basics", create: checkboxProps },
  { key: "dropdown", type: "Dropdown", label: "Dropdown", category: "basics", create: dropdownProps },
  { key: "link", type: "Link", label: "Link", category: "basics", create: linkProps },
  { key: "image", type: "Image", label: "Image", category: "basics", create: imageProps },
  { key: "video", type: "Video", label: "Video", category: "basics", create: videoProps },
  { key: "card", type: "Card", label: "Card", category: "layout", create: cardProps },
  { key: "divider", type: "Divider", label: "Divider", category: "layout", create: dividerProps },
  { key: "spacer", type: "Spacer", label: "Spacer", category: "layout", create: spacerProps },
  { key: "progress", type: "Progress", label: "Progress", category: "layout", create: progressProps },
  { key: "tablechart", type: "Tablechart", label: "Table", category: "data", create: tableProps },
  { key: "linechart", type: "Linechart", label: "Line", category: "data", create: lineProps },
  { key: "barchart", type: "Barchart", label: "Bar", category: "data", create: barProps },
  { key: "piechart", type: "Piechart", label: "Pie", category: "data", create: pieProps },
  { key: "geochart", type: "Geochart", label: "Geo", category: "data", create: geoProps },
];

export function createComponent(key) {
  const definition = COMPONENT_REGISTRY.find((item) => item.key === key);
  if (!definition) {
    return null;
  }
  return definition.create();
}

export function definitionsIn(category) {
  return COMPONENT_REGISTRY.filter((item) => item.category === category);
}
