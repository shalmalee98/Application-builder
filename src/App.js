import React, { createRef } from "react";
import Application from "./container/application/application";
import SideNav from "./container/side-nav/side-nav";
import Header from "./container/header/header";
import ActionBar from "./container/action-bar/action-bar";
import LandingPage from "./container/landing-page/landing-page";
import "./App.css";
import { PROJECTS_PATH, save_file } from "./services/services";
import { notifyInfo } from "./components/toast/notify";

export default class AppBuilder extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      jsonForm: {},
      appComponent: [],
      componentID: 0,
      appName: "",
      open: false,
      saved: false,
      openActionBar: false,
      openSideNav: false,
      ActiobarData: {},
      componentBorder: null,
      formdata: {
        id: "form_1",
        type: "Form",
        label: "Form",
        colour: "White",
        width: 800,
        height: 500,
      },
    };

    this.setJsonForm = this.setJsonForm.bind(this);
    this.setSaved = this.setSaved.bind(this);
    this.setFormdata = this.setFormdata.bind(this);
    this.setComponentBorder = this.setComponentBorder.bind(this);
    this.setAppComponent = this.setAppComponent.bind(this);
    this.setComponentID = this.setComponentID.bind(this);
    this.setAppName = this.setAppName.bind(this);
    this.setOpen = this.setOpen.bind(this);
    this.setOpenSideNav = this.setOpenSideNav.bind(this);
    this.setOpenActionBar = this.setOpenActionBar.bind(this);
    this.setActionbarData = this.setActionbarData.bind(this);

    this.appContainer = createRef();
  }
  setFormdata(d) {
    this.setState({
      formdata: d,
    });
  }
  setSaved(d) {
    this.setState({
      saved: d,
    });
  }
  setComponentBorder(d) {
    this.setState({
      componentBorder: d,
    });
  }
  setJsonForm(d) {
    this.setState({
      jsonForm: d,
    });
  }

  setAppComponent(d) {
    this.setState({
      appComponent: d,
    });
  }

  setComponentID(d) {
    this.setState({
      componentID: d,
    });
  }
  setAppName(d) {
    this.setState({
      appName: d,
    });
  }
  setOpen(d) {
    this.setState({
      open: d,
    });
  }

  setOpenSideNav(d) {
    this.setState({
      openSideNav: d,
    });
  }

  setOpenActionBar(d) {
    this.setState({
      openActionBar: d,
    });
  }

  setActionbarData(d) {
    this.setState({
      ActionbarData: d,
    });
  }

  handleComponentDelete = (compID) => {
    const tmpcomp = this.state.appComponent.filter(
      (component) => component.id !== compID
    );
    this.setAppComponent(tmpcomp);
    if (this.state.ActionbarData && this.state.ActionbarData.id === compID) {
      this.setActionbarData({});
      this.setOpenActionBar(false);
      this.setComponentBorder(null);
    }
  };

  duplicateComponent = (compID) => {
    const source = this.state.appComponent.find(
      (component) => component.id === compID
    );
    if (!source) {
      return;
    }
    const nextId = this.state.componentID + 1;
    const clone = JSON.parse(JSON.stringify(source));
    clone.id = "comp_" + nextId;
    if (clone.Rndprops) {
      clone.Rndprops = Object.assign({}, clone.Rndprops, {
        x: Number(clone.Rndprops.x || 0) + 24,
        y: Number(clone.Rndprops.y || 0) + 24,
      });
    }
    if (Array.isArray(clone.script)) {
      clone.script = clone.script.map((entry) =>
        Object.assign({}, entry, { id: clone.id })
      );
    }
    this.setComponentID(nextId);
    this.setAppComponent([...this.state.appComponent, clone]);
    this.setActionbarData(clone);
    this.setComponentBorder(clone.id);
    this.setOpenActionBar(true);
  };

  addComponentToForm = (data) => {
    const nextId = this.state.componentID + 1;
    data.id = "comp_" + nextId;
    this.setComponentID(nextId);
    this.setAppComponent([...this.state.appComponent, data]);
    this.setActionbarData(data);
    this.setComponentBorder(data.id);
    this.setOpenActionBar(true);
  };

  updateAppComponent = (data) => {
    let tmpcomp = [...this.state.appComponent];
    tmpcomp.map((comp, index) => {
      if (data.id === comp.id) {
        comp = Object.assign(comp, data);
        return comp;
      } else {
        return comp;
      }
    });
    this.setAppComponent(tmpcomp);
  };

  saveApp = () => {
    const htmldata = this.getFormHTMLData(
      this.state.formdata.width,
      this.state.formdata.height
    );
    console.log(htmldata);
    let form = {
      name: this.state.appName,
      width: this.state.formdata.width,
      height: this.state.formdata.height,
      componentID: this.state.componentID,
      style: {
        "background-color": this.state.formdata.colour,
        margin: "10px",
      },
      components: this.state.appComponent,
    };
    this.setJsonForm(form);
    const app = {
      name: this.state.appName,
      path: PROJECTS_PATH,
      Pages: [
        {
          type: "Json",
          content: form,
        },
        {
          type: "HTML",
          content: htmldata,
        },
      ],
    };
    save_file(app).then((result) => {
      if (result != null) {
        this.setSaved(true);
      }
    });
  };

  onComponentSelect = (data) => {
    this.setActionbarData(data);
    this.setOpenActionBar(true);
  };

  openApplication = () => {
    this.setOpen(true);
    this.setOpenSideNav(true);
    this.setOpenActionBar(true);
    this.setActionbarData(this.state.formdata);
  };

  createNewApplication = (rawName) => {
    const name = String(rawName || "")
      .trim()
      .replace(/[\\/]/g, "");
    if (!name) {
      return;
    }
    const formdata = {
      id: "form_1",
      type: "Form",
      label: "Form",
      colour: "White",
      width: 800,
      height: 500,
    };
    const form = {
      name: name,
      width: formdata.width,
      height: formdata.height,
      componentID: 0,
      style: {
        "background-color": formdata.colour,
        margin: "10px",
      },
      components: [],
    };
    this.setState({
      appName: name,
      open: true,
      saved: false,
      openSideNav: true,
      openActionBar: true,
      appComponent: [],
      componentID: 0,
      jsonForm: form,
      formdata: formdata,
      ActionbarData: formdata,
      componentBorder: null,
    });
    notifyInfo(
      "Opening " +
        name +
        ". If the hosted API is waking up, Save may take a minute."
    );
    const html =
      "<!DOCTYPE html><html><head><title>" +
      name.replace(/</g, "") +
      "</title></head><body><div style=\"background-color: White; min-height: 500px;\"></div></body></html>";
    save_file({
      name: name,
      path: PROJECTS_PATH,
      Pages: [
        { type: "Json", content: form },
        { type: "HTML", content: html },
      ],
    }).then((result) => {
      if (result != null) {
        this.setSaved(true);
      }
    });
  };

  eventScriptCode = (code) => {
    if (!code) {
      return "";
    }
    return code
      .split("\n")
      .filter((line) => line.trim() !== "//Add Code")
      .join("\n")
      .trim();
  };

  createScriptForEvents = () => {
    const componentList = this.state.appComponent || [];
    let output = "";

    componentList.forEach((comp) => {
      if (!comp.script || comp.script.length === 0) {
        return;
      }
      comp.script.forEach((element) => {
        const eventName = element.event;
        const id = element.id || comp.id;
        const code = this.eventScriptCode(element.code);
        if (!eventName || !id || !code) {
          return;
        }
        const safeCode = code.replace(/<\/script/gi, "<\\/script");
        output += `\n\n document.getElementById('${id}').addEventListener("${eventName}", function(event){\n${safeCode}\n}); \n\n`;
      });
    });
    return output;
  };

  responsiveComponent = (formWidth, formHeight) => {
    return `
      function makeComponentResponsive(){
        var height = ${formHeight};
        var width = ${formWidth};
        var rootElement = document.querySelector('body');
        var componentList = rootElement.querySelectorAll('.react-draggable ,react-draggable-dragged');
        i=0;
        for(var t=componentList.length;i<t;i+=1){
          var computedStyle = window.getComputedStyle(componentList[i],null);
          var l = computedStyle.getPropertyValue('transform')||
                computedStyle.getPropertyValue('-moz-transform')||
                computedStyle.getPropertyValue('-webkit-transform')||
                computedStyle.getPropertyValue('-ms-transform')||
                computedStyle.getPropertyValue('-o-transform');
                var a = l.split(',');
                var w = a[4].trim();
                var h = a[5].replace(')','');
                var pw = w/width*100;
                var ph = h/height*100;
                var newX = pw/100*window.innerWidth;
                var newY = ph/100*window.innerHeight;
                componentList[i].style.transform='translate('+ newX +'px, '+ newY +'px)';
            }

            var removeItemList = rootElement.querySelectorAll('.remove-from-html');
            for(var r=0; r < removeItemList.length;r++){
              removeItemList[r].parentNode.removeChild(removeItemList[r]);
            }
            
            var myClass = 'rotating-border';
            var removeClassElement = rootElement.querySelectorAll('.rotating-border');
            var reg = new RegExp('(^| )'+myClass+'($| )','g');
            // remove class from all chosen removeClassElement
            for (var i=0; i<removeClassElement.length; i++) {
              removeClassElement[i].className = removeClassElement[i].className.replace(reg,' ');
            }

          }
      window.onload = makeComponentResponsive;
      `;
  };

  getStyleOFApplication = () => {
    const data = document.getElementsByTagName("style");
    let output = "";

    for (let i = 0; i < data.length; i++) {
      const element = data[i];
      output = output + "\n" + element.innerText;
    }
    return output;
  };

  getFormHTMLData = (w, h) => {
    const headerScript = this.responsiveComponent(w, h);
    const componentScript = this.createScriptForEvents();
    const style = this.getStyleOFApplication();
    console.log(headerScript);
    // const formHtml = this.appContainer.current.innerHTML;
    const formHtml = document.getElementById("form-content").innerHTML;
    return `<!DOCTYPE html>
            <html>
              <head> 
              <style type="text/css">
                ${style}
              </style>
                <script> ${headerScript}</script>
              </head>
                <body>
                  <div style="background-color: ${this.state.formdata.colour}; height: 100%; width: 100%; position: absolute;">
                  ${formHtml}
                    </div> 
                  <script> ${componentScript} </script>
              </body> 
            </html>`;
  };

  renderSideNav = () => {
    return (
      <div className="side-nav-container">
        <SideNav
          handleComponentClick={this.addComponentToForm}
          openSideNav={this.state.openSideNav}
          setOpenSideNav={this.setOpenSideNav}
        />
      </div>
    );
  };

  renderActionBar = () => {
    return (
      <div className="action-bar-container">
        <ActionBar
          handleComponentDelete={this.handleComponentDelete}
          duplicateComponent={this.duplicateComponent}
          formdata={this.state.formdata}
          setFormdata={this.setFormdata}
          openActionBar={this.state.openActionBar}
          setOpenActionBar={this.setOpenActionBar}
          ActionbarData={this.state.ActionbarData}
          setActionbarData={this.setActionbarData}
          updateAppComponent={this.updateAppComponent}
          appComponent={this.state.appComponent}
        />
      </div>
    );
  };

  renderApplication = () => {
    return (
      <div
        className="application-container min-w-0 flex-1"
        ref={this.appContainer}
      >
        <Application
          appComponent={this.state.appComponent}
          openActionBar={this.state.openActionBar}
          setOpenActionBar={this.setOpenActionBar}
          setAppComponent={this.setAppComponent}
          updateAppComponent={this.updateAppComponent}
          onComponentSelect={this.onComponentSelect}
          setActionbarData={this.setActionbarData}
          componentBorder={this.state.componentBorder}
          setComponentBorder={this.setComponentBorder}
          formdata={this.state.formdata}
          setFormdata={this.setFormdata}
        />
      </div>
    );
  };

  renderHeader = () => {
    let startbuttons = true;
    if (this.state.saved === true) {
      startbuttons = false;
    }
    return (
      <Header
        open={this.state.open}
        saveApp={this.saveApp}
        appName={this.state.appName}
        startbuttons={startbuttons}
        saved={this.state.saved}
        setSaved={this.setSaved}
        onBack={() => this.setOpen(false)}
      />
    );
  };

  renderLandingPage = () => {
    let startAppButton = true;
    if (this.state.appName === "") {
      startAppButton = true;
    } else {
      startAppButton = false;
    }
    return (
      <LandingPage
        setJsonForm={this.setJsonForm}
        setAppName={this.setAppName}
        setComponentID={this.setComponentID}
        openApplication={this.openApplication}
        onCreateNew={this.createNewApplication}
        setAppComponent={this.setAppComponent}
        startAppButton={startAppButton}
        setFormdata={this.setFormdata}
        appName={this.state.appName}
      />
    );
  };

  renderBody = () => {
    if (this.state.open) {
      return (
        <React.Fragment>
          {this.renderSideNav()}
          {this.renderApplication()}
          {this.renderActionBar()}
        </React.Fragment>
      );
    } else {
      return this.renderLandingPage();
    }
  };

  render() {
    return (
      <div className="flex h-full min-h-screen flex-col">
        {this.renderHeader()}
        <div
          className={
            this.state.open
              ? "ab-workspace"
              : "flex min-h-0 flex-1 flex-col"
          }
        >
          {this.renderBody()}
        </div>
      </div>
    );
  }
}
