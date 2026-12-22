import React from "react";
import ChevronLeftIcon from "@material-ui/icons/ChevronLeft";
import MenuIcon from "@material-ui/icons/Menu";
import TextFieldsIcon from "@material-ui/icons/TextFields";
import ShowChartOutlinedIcon from "@material-ui/icons/ShowChartOutlined";
import InsertChartOutlinedIcon from "@material-ui/icons/InsertChartOutlined";
import PieChartIcon from "@material-ui/icons/PieChart";
import MapIcon from "@material-ui/icons/Map";
import LabelOutlinedIcon from "@material-ui/icons/LabelOutlined";
import RadioButtonCheckedOutlinedIcon from "@material-ui/icons/RadioButtonCheckedOutlined";
import Crop54RoundedIcon from "@material-ui/icons/Crop54Rounded";
import CheckBoxIcon from "@material-ui/icons/CheckBox";
import ViewHeadlineIcon from "@material-ui/icons/ViewHeadline";
import LinkIcon from "@material-ui/icons/Link";
import TableChartIcon from "@material-ui/icons/TableChart";
import ImageIcon from "@material-ui/icons/Image";
import ArrowDropDownCircleIcon from "@material-ui/icons/ArrowDropDownCircle";
import TitleIcon from "@material-ui/icons/Title";
import EventIcon from "@material-ui/icons/Event";
import Filter1Icon from "@material-ui/icons/Filter1";
import VideocamIcon from "@material-ui/icons/Videocam";
import CropLandscapeIcon from "@material-ui/icons/CropLandscape";
import RemoveIcon from "@material-ui/icons/Remove";
import SpaceBarIcon from "@material-ui/icons/SpaceBar";
import TrendingUpIcon from "@material-ui/icons/TrendingUp";
import "./side-nav.css";
import { createComponent, definitionsIn } from "../../model/components";

const ICONS = {
  heading: TitleIcon,
  button: Crop54RoundedIcon,
  textbox: TextFieldsIcon,
  numberfield: Filter1Icon,
  datefield: EventIcon,
  textarea: ViewHeadlineIcon,
  label: LabelOutlinedIcon,
  radiogroup: RadioButtonCheckedOutlinedIcon,
  checkbox: CheckBoxIcon,
  dropdown: ArrowDropDownCircleIcon,
  link: LinkIcon,
  image: ImageIcon,
  video: VideocamIcon,
  card: CropLandscapeIcon,
  divider: RemoveIcon,
  spacer: SpaceBarIcon,
  progress: TrendingUpIcon,
  tablechart: TableChartIcon,
  linechart: ShowChartOutlinedIcon,
  barchart: InsertChartOutlinedIcon,
  piechart: PieChartIcon,
  geochart: MapIcon,
};

function paletteItems(category) {
  return definitionsIn(category).map((item) => ({
    type: item.key,
    label: item.label,
    Icon: ICONS[item.key] || Crop54RoundedIcon,
  }));
}

export default function SideNav(props) {
  const handleDrawerClose = () => {
    props.setOpenSideNav(false);
  };
  const handleDrawerOpen = () => {
    props.setOpenSideNav(true);
  };

  const handleComponentSelect = (type) => {
    const component = createComponent(type);
    if (component) {
      props.handleComponentClick(component);
    }
  };

  const renderItem = (item) => {
    const Icon = item.Icon;
    return (
      <button
        key={item.type}
        type="button"
        className="ab-palette-item"
        onClick={() => handleComponentSelect(item.type)}
        title={`Add ${item.label}`}
      >
        <span className="ab-palette-icon">
          <Icon fontSize="small" />
        </span>
        {props.openSideNav ? <span className="ab-palette-text">{item.label}</span> : null}
      </button>
    );
  };

  return (
    <aside
      className={`ab-side-nav ${
        props.openSideNav ? "ab-side-nav-open" : "ab-side-nav-closed"
      }`}
    >
      <div className="ab-side-nav-head">
        {props.openSideNav ? (
          <div className="min-w-0 px-1">
            <p className="ab-palette-kicker">Insert</p>
            <p className="truncate text-sm font-semibold text-white">
              Components
            </p>
          </div>
        ) : (
          <span className="sr-only">Components</span>
        )}
        <button
          type="button"
          className="ab-icon-btn"
          onClick={props.openSideNav ? handleDrawerClose : handleDrawerOpen}
          aria-label={props.openSideNav ? "Collapse palette" : "Expand palette"}
        >
          {props.openSideNav ? <ChevronLeftIcon /> : <MenuIcon />}
        </button>
      </div>

      <div className="ab-side-nav-scroll">
        <div className="ab-palette-group">
          {props.openSideNav ? (
            <p className="ab-palette-label">Basics</p>
          ) : null}
          {paletteItems("basics").map(renderItem)}
        </div>
        <div className="ab-palette-group">
          {props.openSideNav ? (
            <p className="ab-palette-label">Layout</p>
          ) : null}
          {paletteItems("layout").map(renderItem)}
        </div>
        <div className="ab-palette-group">
          {props.openSideNav ? (
            <p className="ab-palette-label">Data & charts</p>
          ) : null}
          {paletteItems("data").map(renderItem)}
        </div>
      </div>
    </aside>
  );
}
