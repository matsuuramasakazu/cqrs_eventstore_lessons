/* Shared interactive exercise runner for FINOS CDM WorkflowStep Event Sourcing × Async CQRS course.
 * Zero dependencies; works over local file:// URLs.
 *
 * Supported modes:
 *   1. Choice quiz:       <article class="quiz-card" data-quiz="choice" data-correct="0">
 *                           ... <button class="choice-btn" data-index="0" data-explanation="..."> ...
 *                           <div class="quiz-feedback"></div>
 *                         </article>
 *   2. Classification:    <div class="classify-list" data-quiz="classify">
 *                           <div class="classify-item" data-answer="Event Sourcing" data-explanation="...">
 *                             ... <div class="classify-buttons">
 *                               <button class="choice-btn" data-value="Event Sourcing">Event Sourcing</button>
 *                             </div>
 *                             <div class="quiz-feedback"></div>
 *                           </div>
 *                         </div>
 */

(function () {
  "use strict";

  function initQuizzes() {
    var choiceCards = Array.prototype.slice.call(
      document.querySelectorAll('[data-quiz="choice"]')
    );
    var classifyItems = Array.prototype.slice.call(
      document.querySelectorAll('[data-quiz="classify"] .classify-item')
    );

    var totalItems = choiceCards.length + classifyItems.length;
    if (totalItems === 0) {
      return;
    }

    var state = {
      answered: 0,
      correct: 0,
      total: totalItems,
    };

    var scoreEls = Array.prototype.slice.call(
      document.querySelectorAll("[data-quiz-score]")
    );
    var resetBtns = Array.prototype.slice.call(
      document.querySelectorAll("[data-quiz-reset]")
    );

    function updateScoreUI() {
      var text =
        "回答済み " +
        state.answered +
        " / " +
        state.total +
        " ・ 正解 " +
        state.correct;
      scoreEls.forEach(function (el) {
        el.textContent = text;
        var badge = el.parentElement
          ? el.parentElement.querySelector("[data-quiz-status]")
          : null;
        if (badge) {
          if (state.answered === 0) {
            badge.textContent = "未着手";
          } else if (state.answered < state.total) {
            badge.textContent = "進行中";
          } else if (state.correct === state.total) {
            badge.textContent = "全問正解";
          } else {
            badge.textContent = "完了";
          }
        }
      });
    }

    function createParagraph(text, className) {
      var p = document.createElement("div");
      if (className) {
        p.className = className;
      }
      p.textContent = text;
      return p;
    }

    function bindChoiceCard(card) {
      var correctIndex = parseInt(card.getAttribute("data-correct"), 10);
      var buttons = Array.prototype.slice.call(
        card.querySelectorAll(".choice-btn")
      );
      var feedback = card.querySelector(".quiz-feedback");

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (card.getAttribute("data-answered") === "true") {
            return;
          }
          card.setAttribute("data-answered", "true");

          var chosenIndex = parseInt(btn.getAttribute("data-index"), 10);
          var isCorrect = chosenIndex === correctIndex;
          var chosenExplanation = btn.getAttribute("data-explanation") || "";
          var correctBtn = buttons.find(function (b) {
            return parseInt(b.getAttribute("data-index"), 10) === correctIndex;
          });
          var correctExplanation = correctBtn
            ? correctBtn.getAttribute("data-explanation") || ""
            : "";

          state.answered += 1;
          if (isCorrect) {
            state.correct += 1;
          }

          buttons.forEach(function (b) {
            b.disabled = true;
            var idx = parseInt(b.getAttribute("data-index"), 10);
            if (idx === chosenIndex) {
              b.classList.add(isCorrect ? "is-correct" : "is-wrong");
            } else if (idx === correctIndex && !isCorrect) {
              b.classList.add("is-revealed");
            }
          });

          if (feedback) {
            feedback.innerHTML = "";
            feedback.classList.remove("is-ok", "is-ng");
            feedback.classList.add("is-visible", isCorrect ? "is-ok" : "is-ng");

            feedback.appendChild(
              createParagraph(
                isCorrect ? "正解です。" : "不正解です。",
                "fb-heading"
              )
            );
            if (chosenExplanation) {
              feedback.appendChild(createParagraph(chosenExplanation));
            }
            if (!isCorrect && correctBtn) {
              var correctLabel =
                correctBtn.querySelector(".choice-label")?.textContent ||
                correctBtn.textContent.trim();
              feedback.appendChild(
                createParagraph(
                  "正解: 「" +
                    correctLabel +
                    "」— " +
                    correctExplanation,
                  "fb-correct-note"
                )
              );
            }

            // Toggle to inspect explanations for every option
            var toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "all-explanations-toggle";
            toggle.textContent = "全選択肢の解説を見る";

            var list = document.createElement("ul");
            list.className = "all-explanations-list";
            list.hidden = true;

            buttons.forEach(function (b) {
              var idx = parseInt(b.getAttribute("data-index"), 10);
              var marker =
                b.querySelector(".choice-marker")?.textContent || String(idx + 1);
              var exp = b.getAttribute("data-explanation") || "";
              var li = document.createElement("li");
              var tag = idx === correctIndex ? "【正解】 " : "";
              li.textContent = marker + " " + tag + exp;
              list.appendChild(li);
            });

            toggle.addEventListener("click", function () {
              var nextHidden = !list.hidden;
              list.hidden = nextHidden;
              toggle.textContent = nextHidden
                ? "全選択肢の解説を見る"
                : "全選択肢の解説を閉じる";
            });

            feedback.appendChild(toggle);
            feedback.appendChild(list);
          }

          updateScoreUI();
        });
      });
    }

    function bindClassifyItem(item) {
      var answer = item.getAttribute("data-answer") || "";
      var explanation = item.getAttribute("data-explanation") || "";
      var buttons = Array.prototype.slice.call(
        item.querySelectorAll(".choice-btn")
      );
      var feedback = item.querySelector(".quiz-feedback");

      buttons.forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (item.getAttribute("data-answered") === "true") {
            return;
          }
          item.setAttribute("data-answered", "true");

          var chosen = btn.getAttribute("data-value") || btn.textContent.trim();
          var isCorrect = chosen === answer;

          state.answered += 1;
          if (isCorrect) {
            state.correct += 1;
          }

          buttons.forEach(function (b) {
            b.disabled = true;
            var val = b.getAttribute("data-value") || b.textContent.trim();
            if (val === chosen) {
              b.classList.add(isCorrect ? "is-correct" : "is-wrong");
            } else if (val === answer && !isCorrect) {
              b.classList.add("is-revealed");
            }
          });

          if (feedback) {
            feedback.innerHTML = "";
            feedback.classList.remove("is-ok", "is-ng");
            feedback.classList.add("is-visible", isCorrect ? "is-ok" : "is-ng");

            feedback.appendChild(
              createParagraph(
                isCorrect
                  ? "正解です（" + answer + "）。"
                  : "不正解です。正解は「" + answer + "」です。",
                "fb-heading"
              )
            );
            if (explanation) {
              feedback.appendChild(createParagraph(explanation));
            }
          }

          updateScoreUI();
        });
      });
    }

    function resetAll() {
      state.answered = 0;
      state.correct = 0;

      choiceCards.forEach(function (card) {
        card.removeAttribute("data-answered");
        var buttons = card.querySelectorAll(".choice-btn");
        buttons.forEach(function (b) {
          b.disabled = false;
          b.classList.remove("is-correct", "is-wrong", "is-revealed");
        });
        var feedback = card.querySelector(".quiz-feedback");
        if (feedback) {
          feedback.innerHTML = "";
          feedback.classList.remove("is-visible", "is-ok", "is-ng");
        }
      });

      classifyItems.forEach(function (item) {
        item.removeAttribute("data-answered");
        var buttons = item.querySelectorAll(".choice-btn");
        buttons.forEach(function (b) {
          b.disabled = false;
          b.classList.remove("is-correct", "is-wrong", "is-revealed");
        });
        var feedback = item.querySelector(".quiz-feedback");
        if (feedback) {
          feedback.innerHTML = "";
          feedback.classList.remove("is-visible", "is-ok", "is-ng");
        }
      });

      updateScoreUI();
    }

    choiceCards.forEach(bindChoiceCard);
    classifyItems.forEach(bindClassifyItem);

    resetBtns.forEach(function (btn) {
      btn.addEventListener("click", resetAll);
    });

    updateScoreUI();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initQuizzes);
  } else {
    initQuizzes();
  }
})();
