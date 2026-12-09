import { defaultprops as headingProps } from "../components/heading/heading";
import { defaultprops as buttonProps } from "../components/button/button";
import { defaultprops as textboxProps } from "../components/textbox/textbox";
import { defaultprops as cardProps } from "../components/card/card";
import { defaultprops as dateProps } from "../components/dateField/dateField";
import { defaultprops as numberProps } from "../components/numberField/numberField";
import { defaultprops as progressProps } from "../components/progress/progress";
import { defaultprops as labelProps } from "../components/label/label";
import { blankFormdata } from "./document";

export const TEMPLATES = [
  { id: "blank", label: "Blank" },
  { id: "form", label: "Form" },
  { id: "dashboard", label: "Dashboard" },
  { id: "landing", label: "Landing" },
];

function place(factory, x, y, width, height, patch) {
  const data = factory();
  data.Rndprops = Object.assign({}, data.Rndprops, {
    x: x,
    y: y,
    width: width,
    height: height,
  });
  return Object.assign(data, patch || {});
}

function assignIds(components) {
  return components.map((component, index) => {
    const next = Object.assign({}, component, { id: "comp_" + (index + 1) });
    if (Array.isArray(next.script)) {
      next.script = next.script.map((entry) =>
        Object.assign({}, entry, { id: next.id })
      );
    }
    return next;
  });
}

export function buildTemplate(templateId) {
  const formdata = blankFormdata();
  if (templateId === "form") {
    formdata.height = 640;
    const components = assignIds([
      place(headingProps, 32, 24, 420, 56, { text: "Request form", level: "h1" }),
      place(labelProps, 32, 96, 360, 40, { inputText: "Tell us what you need." }),
      place(textboxProps, 32, 150, 320, 56, { inputText: "Your name" }),
      place(dateProps, 32, 230, 240, 64, { fieldLabel: "Needed by" }),
      place(numberProps, 32, 320, 200, 64, { fieldLabel: "Quantity", value: 1 }),
      place(buttonProps, 32, 420, 160, 44, {
        label: "Submit",
        backgroundColour: "#187f71",
        textColour: "#ffffff",
        action: { type: "submit", url: "" },
      }),
    ]);
    return {
      formdata: formdata,
      componentID: components.length,
      pages: [{ id: "page_1", name: "Form", components: components }],
      activePageId: "page_1",
      appComponent: components,
    };
  }

  if (templateId === "dashboard") {
    formdata.colour = "#f4f7f8";
    formdata.height = 640;
    const components = assignIds([
      place(headingProps, 24, 20, 360, 52, { text: "Operations", level: "h1" }),
      place(cardProps, 24, 90, 240, 140, {
        title: "Open requests",
        body: "12 waiting on review",
      }),
      place(cardProps, 284, 90, 240, 140, {
        title: "Completed",
        body: "48 closed this week",
      }),
      place(progressProps, 24, 260, 500, 64, { value: 68, max: 100 }),
      place(labelProps, 24, 340, 480, 48, {
        inputText: "Upload a CSV on the chart inspector to replace sample numbers.",
      }),
    ]);
    return {
      formdata: formdata,
      componentID: components.length,
      pages: [{ id: "page_1", name: "Overview", components: components }],
      activePageId: "page_1",
      appComponent: components,
    };
  }

  if (templateId === "landing") {
    formdata.height = 700;
    const home = assignIds([
      place(headingProps, 40, 36, 480, 72, {
        text: "Ship the page today",
        level: "h1",
        fontSize: 36,
      }),
      place(cardProps, 40, 130, 420, 150, {
        title: "Visual builder",
        body: "Arrange sections, then send people to the contact page.",
      }),
      place(buttonProps, 40, 310, 180, 46, {
        label: "Contact",
        backgroundColour: "#187f71",
        textColour: "#ffffff",
        action: { type: "navigate", pageId: "page_2" },
      }),
    ]);
    const contact = assignIds([
      place(headingProps, 40, 36, 420, 56, { text: "Contact", level: "h1" }),
      place(textboxProps, 40, 120, 320, 56, { inputText: "Email" }),
      place(textboxProps, 40, 200, 320, 56, { inputText: "Message" }),
      place(buttonProps, 40, 290, 140, 44, {
        label: "Send",
        backgroundColour: "#187f71",
        textColour: "#ffffff",
        action: { type: "submit", url: "" },
      }),
      place(buttonProps, 200, 290, 140, 44, {
        label: "Back",
        action: { type: "navigate", pageId: "page_1" },
      }),
    ]);
    return {
      formdata: formdata,
      componentID: Math.max(home.length, contact.length),
      pages: [
        { id: "page_1", name: "Home", components: home },
        { id: "page_2", name: "Contact", components: contact },
      ],
      activePageId: "page_1",
      appComponent: home,
    };
  }

  return {
    formdata: formdata,
    componentID: 0,
    pages: [{ id: "page_1", name: "Home", components: [] }],
    activePageId: "page_1",
    appComponent: [],
  };
}
