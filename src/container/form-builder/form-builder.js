import React from "react";
import {
  ANSWER_TYPES,
  addOption,
  addQuestion,
  duplicateQuestion,
  isChoiceType,
  moveQuestion,
  patchQuestion,
  patchSurvey,
  removeOption,
  removeQuestion,
  setOption,
  setQuestionType,
} from "../../editor/survey";
import "./form-builder.css";

function stop(event) {
  event.stopPropagation();
}

function AnswerPreview(props) {
  const question = props.question;
  if (!isChoiceType(question.type)) {
    const label =
      question.type === "paragraph"
        ? "Long answer text"
        : question.type === "date"
          ? "Date"
          : question.type === "number"
            ? "Number"
            : "Short answer text";
    return (
      <div className={"gf-fake-field" + (question.type === "paragraph" ? " is-tall" : "")}>
        {label}
      </div>
    );
  }
  const canEditOptions = question.type !== "truefalse";
  return (
    <div>
      {(question.options || []).map((option, index) => (
        <div className="gf-option" key={question.id + "-" + index}>
          <span className={"gf-mark is-" + question.type} aria-hidden="true">
            {question.type === "dropdown" ? index + 1 : ""}
          </span>
          <input
            value={option}
            aria-label={"Option " + (index + 1)}
            readOnly={!!props.readOnly}
            onClick={stop}
            onChange={(event) => props.onOption && props.onOption(index, event.target.value)}
          />
          {canEditOptions && !props.readOnly && (question.options || []).length > 1 ? (
            <button
              type="button"
              className="gf-icon-btn"
              aria-label="Remove option"
              onClick={(event) => {
                stop(event);
                props.onRemoveOption(index);
              }}
            >
              ×
            </button>
          ) : null}
        </div>
      ))}
      {canEditOptions && !props.readOnly ? (
        <button
          type="button"
          className="gf-add"
          onClick={(event) => {
            stop(event);
            props.onAddOption();
          }}
        >
          + Add option
        </button>
      ) : null}
    </div>
  );
}

function PreviewAnswer(props) {
  const question = props.question;
  const name = question.id;
  if (question.type === "paragraph") {
    return <textarea className="gf-help" name={name} required={!!question.required} placeholder="Your answer" />;
  }
  if (question.type === "date") {
    return <input className="gf-help" type="date" name={name} required={!!question.required} />;
  }
  if (question.type === "number") {
    return <input className="gf-help" type="number" name={name} required={!!question.required} />;
  }
  if (question.type === "dropdown") {
    return (
      <select className="gf-type" name={name} required={!!question.required} defaultValue="">
        <option value="">Choose</option>
        {(question.options || []).map((option, index) => (
          <option key={name + index} value={option}>{option}</option>
        ))}
      </select>
    );
  }
  if (question.type === "radio" || question.type === "truefalse") {
    return (
      <div>
        {(question.options || []).map((option, index) => (
          <label className="gf-option" key={name + index}>
            <input type="radio" name={name} value={option} required={!!question.required && index === 0} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    );
  }
  if (question.type === "checkbox") {
    return (
      <div>
        {(question.options || []).map((option, index) => (
          <label className="gf-option" key={name + index}>
            <input type="checkbox" name={name} value={option} />
            <span>{option}</span>
          </label>
        ))}
      </div>
    );
  }
  return <input className="gf-help" name={name} required={!!question.required} placeholder="Your answer" />;
}

function RespondentPreview(props) {
  const survey = props.survey;
  const [sent, setSent] = React.useState(false);
  if (sent) {
    return (
      <section className="gf-card gf-title-card">
        <h2 className="gf-title">{survey.confirmation || "Thanks, your response was recorded."}</h2>
      </section>
    );
  }
  return (
    <form
      className="gf-column"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.target;
        const missing = (survey.questions || []).some((question) => {
          if (!question.required || question.type !== "checkbox") {
            return false;
          }
          return !form.querySelector('input[name="' + question.id + '"]:checked');
        });
        if (missing) {
          window.alert("Please answer the required questions.");
          return;
        }
        setSent(true);
      }}
    >
      <section className="gf-card gf-title-card">
        <h2 className="gf-title">{survey.title || "Untitled form"}</h2>
        <p className="gf-desc">{survey.description}</p>
      </section>
      {(survey.questions || []).map((question, index) => (
        <section className="gf-card" key={question.id}>
          <p className="gf-q-index">Question {index + 1}</p>
          <p className="gf-question is-static">
            {question.title || "Untitled question"}
            {question.required ? <span className="gf-star"> *</span> : null}
          </p>
          {question.help ? <p className="gf-help">{question.help}</p> : null}
          <PreviewAnswer question={question} />
        </section>
      ))}
      <button type="submit" className="gf-add-question">
        {survey.submitLabel || "Submit"}
      </button>
    </form>
  );
}

export default function FormBuilder(props) {
  const survey = props.survey || { title: "", description: "", questions: [] };
  const questions = survey.questions || [];
  const [selectedId, setSelectedId] = React.useState(
    questions[0] ? questions[0].id : ""
  );
  const [preview, setPreview] = React.useState(false);

  React.useEffect(() => {
    if (!questions.some((question) => question.id === selectedId)) {
      setSelectedId(questions[0] ? questions[0].id : "");
    }
  }, [questions, selectedId]);

  const change = (next) => {
    props.onChange(next);
  };

  if (preview) {
    return (
      <div className="gf-shell">
        <div className="gf-column">
          <div className="gf-mode">
            <button type="button" className="gf-text-btn" onClick={() => setPreview(false)}>
              Back to editing
            </button>
          </div>
          <RespondentPreview survey={survey} />
        </div>
      </div>
    );
  }

  return (
    <div className="gf-shell">
      <div className="gf-column">
      <div className="gf-mode">
        <button
          type="button"
          className="gf-text-btn"
          disabled={!props.canUndo}
          onClick={props.onUndo}
        >
          Undo
        </button>
        <button
          type="button"
          className="gf-text-btn"
          disabled={!props.canRedo}
          onClick={props.onRedo}
        >
          Redo
        </button>
        <button type="button" className="gf-text-btn" onClick={() => setPreview(true)}>
          Preview
        </button>
      </div>
        <section className="gf-card gf-title-card">
          <input
            className="gf-title"
            aria-label="Form title"
            value={survey.title || ""}
            onChange={(event) => change(patchSurvey(survey, { title: event.target.value }))}
          />
          <textarea
            className="gf-desc"
            aria-label="Form description"
            rows={2}
            value={survey.description || ""}
            onChange={(event) =>
              change(patchSurvey(survey, { description: event.target.value }))
            }
          />
          <div className="gf-settings">
            <label>
              Submit button
              <input
                className="gf-help"
                value={survey.submitLabel || "Submit"}
                onChange={(event) =>
                  change(patchSurvey(survey, { submitLabel: event.target.value }))
                }
              />
            </label>
            <label>
              After submit
              <input
                className="gf-help"
                value={survey.confirmation || ""}
                onChange={(event) =>
                  change(patchSurvey(survey, { confirmation: event.target.value }))
                }
              />
            </label>
          </div>
        </section>

        {questions.length === 0 ? (
          <p className="gf-empty">This form has no questions yet.</p>
        ) : null}

        {questions.map((question, index) => {
          const selected = question.id === selectedId;
          return (
            <article
              key={question.id}
              className={"gf-card" + (selected ? " is-selected" : "")}
              onClick={() => setSelectedId(question.id)}
            >
              <div className="gf-q-top">
                <span className="gf-q-index">{index + 1}</span>
                <input
                  className="gf-question"
                  aria-label={"Question " + (index + 1)}
                  value={question.title || ""}
                  onClick={stop}
                  onFocus={() => setSelectedId(question.id)}
                  onChange={(event) =>
                    change(patchQuestion(survey, question.id, { title: event.target.value }))
                  }
                />
                {selected ? (
                  <select
                    className="gf-type"
                    aria-label="Answer type"
                    value={question.type}
                    onClick={stop}
                    onChange={(event) =>
                      change(setQuestionType(survey, question.id, event.target.value))
                    }
                  >
                    {ANSWER_TYPES.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="gf-type" aria-hidden="true">
                    {(ANSWER_TYPES.find((type) => type.id === question.type) || {}).label}
                  </span>
                )}
              </div>
              {selected ? (
                <input
                  className="gf-help"
                  placeholder="Description (optional)"
                  aria-label="Question description"
                  value={question.help || ""}
                  onClick={stop}
                  onChange={(event) =>
                    change(patchQuestion(survey, question.id, { help: event.target.value }))
                  }
                />
              ) : question.help ? (
                <p className="gf-help">{question.help}</p>
              ) : null}
              <div className="gf-answer">
                <AnswerPreview
                  question={question}
                  onOption={(optionIndex, value) =>
                    change(setOption(survey, question.id, optionIndex, value))
                  }
                  onAddOption={() => change(addOption(survey, question.id))}
                  onRemoveOption={(optionIndex) =>
                    change(removeOption(survey, question.id, optionIndex))
                  }
                />
              </div>
              {selected ? (
                <div className="gf-footer">
                  <label className="gf-required">
                    <input
                      type="checkbox"
                      checked={!!question.required}
                      onChange={(event) =>
                        change(
                          patchQuestion(survey, question.id, {
                            required: event.target.checked,
                          })
                        )
                      }
                    />
                    Required
                  </label>
                  <button
                    type="button"
                    className="gf-text-btn"
                    disabled={index === 0}
                    onClick={(event) => {
                      stop(event);
                      change(moveQuestion(survey, question.id, -1));
                    }}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className="gf-text-btn"
                    disabled={index === questions.length - 1}
                    onClick={(event) => {
                      stop(event);
                      change(moveQuestion(survey, question.id, 1));
                    }}
                  >
                    Down
                  </button>
                  <button
                    type="button"
                    className="gf-text-btn"
                    onClick={(event) => {
                      stop(event);
                      const result = duplicateQuestion(survey, question.id);
                      change(result.survey);
                      setSelectedId(result.questionId);
                    }}
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    className="gf-text-btn is-danger"
                    onClick={(event) => {
                      stop(event);
                      change(removeQuestion(survey, question.id));
                    }}
                  >
                    Delete
                  </button>
                </div>
              ) : null}
            </article>
          );
        })}

        <div className="gf-add-row">
          {ANSWER_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              className="gf-text-btn"
              onClick={() => {
                const result = addQuestion(survey, type.id);
                change(result.survey);
                setSelectedId(result.questionId);
              }}
            >
              + {type.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
