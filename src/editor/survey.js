import { downloadBlob, zipStore } from "./exportSite";

let questionSeq = 1;

export const ANSWER_TYPES = [
  { id: "short", label: "Short answer" },
  { id: "paragraph", label: "Paragraph" },
  { id: "radio", label: "Multiple choice" },
  { id: "checkbox", label: "Checkboxes" },
  { id: "dropdown", label: "Dropdown" },
  { id: "truefalse", label: "True / False" },
  { id: "date", label: "Date" },
  { id: "number", label: "Number" },
];

const CHOICE_TYPES = {
  radio: true,
  checkbox: true,
  dropdown: true,
  truefalse: true,
};

export function isChoiceType(type) {
  return !!CHOICE_TYPES[type];
}

function nextQuestionId() {
  questionSeq += 1;
  return "q_" + Date.now().toString(36) + "_" + questionSeq;
}

export function defaultOptions(type) {
  if (type === "truefalse") {
    return ["True", "False"];
  }
  if (type === "radio" || type === "checkbox" || type === "dropdown") {
    return ["Option 1", "Option 2"];
  }
  return [];
}

export function blankQuestion(type) {
  const kind = type || "short";
  return {
    id: nextQuestionId(),
    title: kind === "truefalse" ? "True or false" : "Untitled question",
    help: "",
    required: false,
    type: kind,
    options: defaultOptions(kind),
  };
}

export function starterSurvey(title) {
  const name = blankQuestion("short");
  name.title = "What is your name?";
  name.required = true;
  const choice = blankQuestion("radio");
  choice.title = "Which option fits you best?";
  choice.options = ["First choice", "Second choice", "Third choice"];
  const checks = blankQuestion("checkbox");
  checks.title = "Select everything that applies";
  checks.options = ["Choice A", "Choice B", "Choice C"];
  const statement = blankQuestion("truefalse");
  statement.title = "I agree with this statement";
  const notes = blankQuestion("paragraph");
  notes.title = "Anything else you want to add?";
  return {
    title: title || "Untitled form",
    description: "Tell people what this form is for.",
    submitLabel: "Submit",
    confirmation: "Thanks, your response was recorded.",
    questions: [name, choice, checks, statement, notes],
  };
}

export function surveyFromSaved(form) {
  if (!form || form.editorKind !== "forms" || !form.survey) {
    return null;
  }
  const survey = form.survey;
  return {
    title: survey.title || "Untitled form",
    description: survey.description || "",
    submitLabel: survey.submitLabel || "Submit",
    confirmation: survey.confirmation || "Thanks, your response was recorded.",
    questions: Array.isArray(survey.questions) ? survey.questions.map(normalizeQuestion) : [],
  };
}

function normalizeQuestion(question) {
  const type = ANSWER_TYPES.some((item) => item.id === question.type)
    ? question.type
    : "short";
  const options = Array.isArray(question.options) ? question.options.slice() : defaultOptions(type);
  return {
    id: question.id || nextQuestionId(),
    title: question.title || "Untitled question",
    help: question.help || "",
    required: !!question.required,
    type: type,
    options: type === "truefalse" && options.length < 2 ? ["True", "False"] : options,
  };
}

export function patchSurvey(survey, patch) {
  return Object.assign({}, survey, patch);
}

export function patchQuestion(survey, id, patch) {
  return Object.assign({}, survey, {
    questions: (survey.questions || []).map((question) => {
      if (question.id !== id) {
        return question;
      }
      return Object.assign({}, question, patch);
    }),
  });
}

export function setQuestionType(survey, id, type) {
  return Object.assign({}, survey, {
    questions: (survey.questions || []).map((question) => {
      if (question.id !== id) {
        return question;
      }
      const next = Object.assign({}, question, { type: type });
      if (type === "truefalse") {
        next.options = ["True", "False"];
      } else if (isChoiceType(type)) {
        const keep =
          isChoiceType(question.type) &&
          question.type !== "truefalse" &&
          question.options &&
          question.options.length;
        next.options = keep ? question.options.slice() : defaultOptions(type);
      } else {
        next.options = [];
      }
      return next;
    }),
  });
}

export function addQuestion(survey, type) {
  const question = blankQuestion(type || "short");
  return {
    survey: Object.assign({}, survey, {
      questions: (survey.questions || []).concat([question]),
    }),
    questionId: question.id,
  };
}

export function duplicateQuestion(survey, id) {
  const source = (survey.questions || []).find((question) => question.id === id);
  if (!source) {
    return { survey: survey, questionId: id };
  }
  const copy = Object.assign({}, source, {
    id: nextQuestionId(),
    title: source.title,
    options: (source.options || []).slice(),
  });
  const questions = [];
  (survey.questions || []).forEach((question) => {
    questions.push(question);
    if (question.id === id) {
      questions.push(copy);
    }
  });
  return {
    survey: Object.assign({}, survey, { questions: questions }),
    questionId: copy.id,
  };
}

export function removeQuestion(survey, id) {
  const questions = (survey.questions || []).filter((question) => question.id !== id);
  return Object.assign({}, survey, { questions: questions });
}

export function moveQuestion(survey, id, direction) {
  const questions = (survey.questions || []).slice();
  const index = questions.findIndex((question) => question.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= questions.length) {
    return survey;
  }
  const current = questions[index];
  questions[index] = questions[target];
  questions[target] = current;
  return Object.assign({}, survey, { questions: questions });
}

export function setOption(survey, questionId, index, value) {
  return patchQuestion(survey, questionId, {
    options: optionList(survey, questionId).map((option, optionIndex) =>
      optionIndex === index ? value : option
    ),
  });
}

export function addOption(survey, questionId) {
  const options = optionList(survey, questionId).concat([
    "Option " + (optionList(survey, questionId).length + 1),
  ]);
  return patchQuestion(survey, questionId, { options: options });
}

export function removeOption(survey, questionId, index) {
  const options = optionList(survey, questionId).filter((_, optionIndex) => optionIndex !== index);
  return patchQuestion(survey, questionId, {
    options: options.length ? options : ["Option 1"],
  });
}

function optionList(survey, questionId) {
  const question = (survey.questions || []).find((item) => item.id === questionId);
  return (question && question.options ? question.options : []).slice();
}

function escapeHtml(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function answerControl(question) {
  const required = question.required ? " required" : "";
  const name = escapeHtml(question.id);
  if (question.type === "paragraph") {
    return '<textarea name="' + name + '"' + required + ' rows="4" placeholder="Your answer"></textarea>';
  }
  if (question.type === "date") {
    return '<input type="date" name="' + name + '"' + required + " />";
  }
  if (question.type === "number") {
    return '<input type="number" name="' + name + '"' + required + ' placeholder="0" />';
  }
  if (question.type === "dropdown") {
    const items = (question.options || [])
      .map((option) => '<option>' + escapeHtml(option) + "</option>")
      .join("");
    return '<select name="' + name + '"' + required + '><option value="">Choose</option>' + items + "</select>";
  }
  if (question.type === "radio" || question.type === "truefalse") {
    return (question.options || [])
      .map((option, index) => {
        const id = name + "_" + index;
        return (
          '<label class="choice"><input type="radio" name="' +
          name +
          '" value="' +
          escapeHtml(option) +
          '"' +
          (question.required && index === 0 ? " required" : "") +
          ' id="' +
          id +
          '" /><span>' +
          escapeHtml(option) +
          "</span></label>"
        );
      })
      .join("");
  }
  if (question.type === "checkbox") {
    const group = question.required ? ' data-ab-required-check="1"' : "";
    return (
      '<div' +
      group +
      ">" +
      (question.options || [])
        .map((option, index) => {
          return (
            '<label class="choice"><input type="checkbox" name="' +
            name +
            '" value="' +
            escapeHtml(option) +
            '" id="' +
            name +
            "_" +
            index +
            '" /><span>' +
            escapeHtml(option) +
            "</span></label>"
          );
        })
        .join("") +
      "</div>"
    );
  }
  return '<input type="text" name="' + name + '"' + required + ' placeholder="Your answer" />';
}

export function renderSurveyHtml(survey) {
  const form = survey || starterSurvey("Untitled form");
  const questions = (form.questions || [])
    .map((question) => {
      const star = question.required ? '<span class="req">*</span>' : "";
      const help = question.help
        ? '<p class="help">' + escapeHtml(question.help) + "</p>"
        : "";
      return (
        '<section class="q"><h2>' +
        escapeHtml(question.title || "Untitled question") +
        star +
        "</h2>" +
        help +
        answerControl(question) +
        "</section>"
      );
    })
    .join("");
  return (
    "<!DOCTYPE html><html><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" +
    escapeHtml(form.title || "Form") +
    "</title><style>" +
    "body{margin:0;background:#e7eef2;font-family:Sora,sans-serif;color:#1c2830}" +
    "main{max-width:720px;margin:32px auto;padding:0 16px 48px}" +
    "header,section.q{background:#fff;border-radius:12px;padding:22px 24px;margin-bottom:12px;box-shadow:0 10px 30px -24px rgba(18,24,29,.6)}" +
    "header{border-top:8px solid #1f9d8a}h1{margin:0;font-size:32px}header p{color:#4f7382}" +
    "h2{margin:0 0 8px;font-size:16px}.req{color:#c45f1a;margin-left:4px}.help{margin:0 0 10px;color:#4f7382;font-size:13px}" +
    "input[type=text],input[type=number],input[type=date],textarea,select{width:100%;box-sizing:border-box;border:0;border-bottom:1px solid #c4d3d9;padding:8px 0;font:inherit}" +
    ".choice{display:flex;gap:8px;align-items:center;margin:8px 0}button{margin-top:8px;background:#187f71;color:#fff;border:0;border-radius:8px;padding:10px 16px;font-weight:600}" +
    "</style></head><body><main><form id=\"survey\">" +
    "<header><h1>" +
    escapeHtml(form.title || "Untitled form") +
    "</h1><p>" +
    escapeHtml(form.description || "") +
    "</p></header>" +
    questions +
    "<button type=\"submit\">" +
    escapeHtml(form.submitLabel || "Submit") +
    "</button></form><section id=\"thanks\" hidden><h1>" +
    escapeHtml(form.confirmation || "Thanks, your response was recorded.") +
    "</h1></section></main><script>" +
    "document.getElementById('survey').addEventListener('submit',function(event){" +
    "if(!event.target.checkValidity()){return;}" +
    "var missing=false;event.target.querySelectorAll('[data-ab-required-check]').forEach(function(group){if(!group.querySelector('input:checked')){missing=true;}});" +
    "if(missing){event.preventDefault();window.alert('Please answer the required questions.');return;}" +
    "event.preventDefault();event.target.hidden=true;document.getElementById('thanks').hidden=false;});" +
    "</script></body></html>"
  );
}

export function exportSurveyZip(appName, survey) {
  downloadBlob(
    zipStore([
      { name: "index.html", data: renderSurveyHtml(survey) },
      { name: "form.json", data: JSON.stringify(survey, null, 2) },
    ]),
    (appName || "form") + ".zip"
  );
}
