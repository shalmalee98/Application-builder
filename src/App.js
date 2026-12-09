import React, { createRef } from "react";
import Application from "./container/application/application";
import SideNav from "./container/side-nav/side-nav";
import Header from "./container/header/header";
import ActionBar from "./container/action-bar/action-bar";
import LandingPage from "./container/landing-page/landing-page";
import "./App.css";
import { PROJECTS_PATH, save_file } from "./services/services";
import { notifyError, notifyInfo } from "./components/toast/notify";
import { previewAppUrl } from "./config";
import {
  withHistory,
  undoState,
  redoState,
  switchPageState,
  addPageState,
  documentFromSaved,
  moveZ,
  syncPages,
  emptyPages,
  clone,
} from "./editor/document";
import { buildTemplate } from "./editor/templates";
import { buildPreviewDocument, exportProjectZip } from "./editor/exportSite";
import { previewActionScript } from "./editor/interactions";
import {
  guestWorkspace,
  loadWorkspace,
  saveWorkspace,
  toStorageName,
  workspaceFromSignIn,
} from "./editor/workspace";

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
      pages: emptyPages(),
      activePageId: "page_1",
      past: [],
      future: [],
      clipboard: null,
      historyKey: "",
      historyAt: 0,
      storageName: "",
      workspace: loadWorkspace() || guestWorkspace(),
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

  componentDidMount() {
    window.addEventListener("keydown", this.onKeyDown);
  }

  componentWillUnmount() {
    window.removeEventListener("keydown", this.onKeyDown);
  }

  onKeyDown = (event) => {
    if (!this.state.open) {
      return;
    }
    const meta = event.metaKey || event.ctrlKey;
    if (!meta) {
      return;
    }
    const target = event.target;
    const typing =
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable);
    const key = String(event.key || "").toLowerCase();
    if (key === "z" && !event.shiftKey) {
      event.preventDefault();
      this.undo();
    } else if ((key === "z" && event.shiftKey) || key === "y") {
      event.preventDefault();
      this.redo();
    } else if (key === "c" && !typing) {
      event.preventDefault();
      this.copySelected();
    } else if (key === "v" && !typing) {
      event.preventDefault();
      this.pasteClipboard();
    }
  };

  applyHistory = (next) => {
    if (!next) {
      return null;
    }
    return Object.assign({}, next, {
      ActionbarData: next.formdata || this.state.formdata,
      openActionBar: true,
    });
  };

  undo = () => {
    this.setState((prev) => this.applyHistory(undoState(prev)));
  };

  redo = () => {
    this.setState((prev) => this.applyHistory(redoState(prev)));
  };

  copySelected = () => {
    const selected = (this.state.appComponent || []).find(
      (component) => component.id === this.state.componentBorder
    );
    if (!selected) {
      return;
    }
    this.setState({ clipboard: clone(selected) });
    notifyInfo("Copied " + (selected.label || selected.type || "component"));
  };

  pasteClipboard = () => {
    this.setState((prev) => {
      if (!prev.clipboard) {
        return null;
      }
      const nextId = (prev.componentID || 0) + 1;
      const copy = clone(prev.clipboard);
      copy.id = "comp_" + nextId;
      copy.Rndprops = Object.assign({}, copy.Rndprops, {
        x: Number((copy.Rndprops && copy.Rndprops.x) || 0) + 24,
        y: Number((copy.Rndprops && copy.Rndprops.y) || 0) + 24,
      });
      if (Array.isArray(copy.script)) {
        copy.script = copy.script.map((entry) =>
          Object.assign({}, entry, { id: copy.id })
        );
      }
      return withHistory(prev, {
        componentID: nextId,
        appComponent: (prev.appComponent || []).concat([copy]),
        ActionbarData: copy,
        componentBorder: copy.id,
        openActionBar: true,
      });
    });
  };

  bringForward = () => {
    this.setState((prev) => {
      if (!prev.componentBorder) {
        return null;
      }
      return withHistory(prev, {
        appComponent: moveZ(prev.appComponent, prev.componentBorder, 1),
      });
    });
  };

  sendBackward = () => {
    this.setState((prev) => {
      if (!prev.componentBorder) {
        return null;
      }
      return withHistory(prev, {
        appComponent: moveZ(prev.appComponent, prev.componentBorder, -1),
      });
    });
  };

  switchPage = (pageId) => {
    this.setState((prev) => switchPageState(prev, pageId) || null);
  };

  addPage = () => {
    this.setState((prev) => addPageState(prev));
  };

  signInWorkspace = (name, accessKey) => {
    const workspace = workspaceFromSignIn(name, accessKey);
    if (!workspace) {
      notifyError("Enter a name and an access key");
      return;
    }
    saveWorkspace(workspace);
    this.setState({ workspace: workspace });
    notifyInfo("Workspace “" + workspace.name + "” is active in this browser");
  };

  continueAsGuest = () => {
    const workspace = guestWorkspace();
    saveWorkspace(workspace);
    this.setState({ workspace: workspace });
  };

  setFormdata(d) {
    this.setState({
      formdata: d,
      saved: false,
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
    this.setState((prev) => {
      const tmpcomp = (prev.appComponent || []).filter(
        (component) => component.id !== compID
      );
      const clearing =
        prev.ActionbarData && prev.ActionbarData.id === compID;
      return withHistory(prev, {
        appComponent: tmpcomp,
        ActionbarData: clearing ? prev.formdata : prev.ActionbarData,
        componentBorder: clearing ? null : prev.componentBorder,
        openActionBar: true,
      });
    });
  };

  duplicateComponent = (compID) => {
    this.setState((prev) => {
      const source = (prev.appComponent || []).find(
        (component) => component.id === compID
      );
      if (!source) {
        return null;
      }
      const nextId = (prev.componentID || 0) + 1;
      const copy = clone(source);
      copy.id = "comp_" + nextId;
      if (copy.Rndprops) {
        copy.Rndprops = Object.assign({}, copy.Rndprops, {
          x: Number(copy.Rndprops.x || 0) + 24,
          y: Number(copy.Rndprops.y || 0) + 24,
        });
      }
      if (Array.isArray(copy.script)) {
        copy.script = copy.script.map((entry) =>
          Object.assign({}, entry, { id: copy.id })
        );
      }
      return withHistory(prev, {
        componentID: nextId,
        appComponent: (prev.appComponent || []).concat([copy]),
        ActionbarData: copy,
        componentBorder: copy.id,
        openActionBar: true,
      });
    });
  };

  addComponentToForm = (data) => {
    this.setState((prev) => {
      const nextId = (prev.componentID || 0) + 1;
      const component = Object.assign({}, data, { id: "comp_" + nextId });
      return withHistory(prev, {
        componentID: nextId,
        appComponent: (prev.appComponent || []).concat([component]),
        ActionbarData: component,
        componentBorder: component.id,
        openActionBar: true,
      });
    });
  };

  updateAppComponent = (data) => {
    this.setState((prev) => {
      const list = (prev.appComponent || []).map((comp) => {
        if (comp.id === data.id) {
          return Object.assign({}, comp, data);
        }
        return comp;
      });
      const selected = list.find((comp) => comp.id === data.id) || data;
      return withHistory(
        prev,
        {
          appComponent: list,
          ActionbarData: selected,
        },
        { coalesceKey: data.id }
      );
    });
  };

  projectPayload = () => {
    const pages = syncPages(this.state);
    const workspace = this.state.workspace || guestWorkspace();
    const storageName =
      this.state.storageName ||
      toStorageName(workspace.namespace, this.state.appName);
    const form = {
      name: this.state.appName,
      storageName: storageName,
      width: this.state.formdata.width,
      height: this.state.formdata.height,
      componentID: this.state.componentID,
      style: {
        "background-color": this.state.formdata.colour,
        margin: "10px",
      },
      components: this.state.appComponent,
      pages: pages,
      activePageId: this.state.activePageId,
    };
    const html =
      pages.length > 1
        ? buildPreviewDocument(pages, this.state.formdata, this.state.activePageId)
        : this.getFormHTMLData(
            this.state.formdata.width,
            this.state.formdata.height
          );
    return { pages: pages, storageName: storageName, form: form, html: html };
  };

  saveApp = () => {
    const payload = this.projectPayload();
    this.setState({
      jsonForm: payload.form,
      pages: payload.pages,
      storageName: payload.storageName,
    });
    save_file({
      name: payload.storageName,
      path: PROJECTS_PATH,
      Pages: [
        { type: "Json", content: payload.form },
        { type: "HTML", content: payload.html },
      ],
    }).then((result) => {
      if (result != null) {
        this.setSaved(true);
      }
    });
  };

  exportSite = () => {
    const pages = syncPages(this.state);
    exportProjectZip(this.state.appName, pages, this.state.formdata);
    notifyInfo("Downloaded " + (this.state.appName || "application") + ".zip");
  };

  sharePreview = () => {
    const storageName =
      this.state.storageName ||
      toStorageName(
        (this.state.workspace || guestWorkspace()).namespace,
        this.state.appName
      );
    const url = previewAppUrl(storageName);
    if (!this.state.saved) {
      notifyInfo("Save the project first, then copy the preview link. " + url);
      return;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(
        () => notifyInfo("Preview link copied"),
        () => notifyInfo(url)
      );
      return;
    }
    notifyInfo(url);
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

  openSavedApplication = (displayName, storageName, form) => {
    const doc = documentFromSaved(form);
    this.setState(
      Object.assign(
        {
          appName: displayName,
          storageName: storageName || displayName,
          open: true,
          saved: true,
          openSideNav: true,
          openActionBar: true,
          jsonForm: form || {},
          ActionbarData: doc.formdata,
          componentBorder: null,
          historyKey: "",
          historyAt: 0,
          clipboard: null,
        },
        doc
      )
    );
  };

  createNewApplication = (rawName, templateId) => {
    const name = String(rawName || "")
      .trim()
      .replace(/[\\/]/g, "");
    if (!name) {
      return;
    }
    const built = buildTemplate(templateId || "blank");
    const workspace = this.state.workspace || guestWorkspace();
    const storageName = toStorageName(workspace.namespace, name);
    const form = {
      name: name,
      storageName: storageName,
      width: built.formdata.width,
      height: built.formdata.height,
      componentID: built.componentID,
      style: {
        "background-color": built.formdata.colour,
        margin: "10px",
      },
      components: built.appComponent,
      pages: built.pages,
      activePageId: built.activePageId,
    };
    this.setState({
      appName: name,
      storageName: storageName,
      open: true,
      saved: false,
      openSideNav: true,
      openActionBar: true,
      appComponent: built.appComponent,
      componentID: built.componentID,
      jsonForm: form,
      formdata: built.formdata,
      ActionbarData: built.formdata,
      componentBorder: null,
      pages: built.pages,
      activePageId: built.activePageId,
      past: [],
      future: [],
      historyKey: "",
      historyAt: 0,
      clipboard: null,
    });
    notifyInfo(
      "Opening " +
        name +
        ". If the hosted API is waking up, Save may take a minute."
    );
    const html = buildPreviewDocument(
      built.pages,
      built.formdata,
      built.activePageId
    );
    save_file({
      name: storageName,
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
                  <script> ${componentScript}
                  ${previewActionScript()} </script>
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
          pages={this.state.pages}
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
          pages={this.state.pages}
          activePageId={this.state.activePageId}
          onSwitchPage={this.switchPage}
          onAddPage={this.addPage}
          canUndo={(this.state.past || []).length > 0}
          canRedo={(this.state.future || []).length > 0}
          onUndo={this.undo}
          onRedo={this.redo}
          onCopy={this.copySelected}
          onPaste={this.pasteClipboard}
          onSendBackward={this.sendBackward}
          onBringForward={this.bringForward}
          onNavigate={this.switchPage}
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
        previewName={this.state.storageName || this.state.appName}
        onExport={this.exportSite}
        onShare={this.sharePreview}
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
        namespace={(this.state.workspace && this.state.workspace.namespace) || "guest"}
        workspaceName={(this.state.workspace && this.state.workspace.name) || "Guest"}
        onSignIn={this.signInWorkspace}
        onGuest={this.continueAsGuest}
        onOpenSaved={this.openSavedApplication}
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
