/* =========================================================
   The Grammar Folio — External JavaScript
   Beginner-friendly vanilla JS demonstrating DOM manipulation,
   form validation, automatic grading, and XML DOMParser.
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {
  initMobileMenu();
  initInteractiveExamples();
  initPracticeExercises();
  initGrammarQuiz();
  initFeedbackForm();
  initXMLGrammarLoader();
});

/* ---------------------------------------------------------
   1. Mobile Navigation Toggle
   --------------------------------------------------------- */
function initMobileMenu() {
  var menuButton = document.getElementById("menu-toggle");
  var navMenu = document.getElementById("main-nav");

  if (!menuButton || !navMenu) {
    return;
  }

  menuButton.addEventListener("click", function () {
    var isOpen = navMenu.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.textContent = isOpen ? "Close" : "Menu";
  });
}

/* ---------------------------------------------------------
   2. Interactive Grammar Examples (examples.html)
   Switches between incorrect and correct sentences and
   shows or hides grammar explanations in the DOM.
   --------------------------------------------------------- */
function initInteractiveExamples() {
  var sentenceButtons = document.querySelectorAll(".toggle-sentence-btn");
  var explanationButtons = document.querySelectorAll(".toggle-explanation-btn");

  for (var i = 0; i < sentenceButtons.length; i++) {
    sentenceButtons[i].addEventListener("click", function () {
      var card = this.closest(".comparison-item");
      var sentenceEl = card.querySelector(".comparison-sentence");
      var badgeEl = card.querySelector(".sentence-badge");
      var currentState = card.getAttribute("data-state");

      if (currentState === "incorrect") {
        // Switch view to the grammatically correct sentence
        sentenceEl.textContent = card.getAttribute("data-correct");
        card.setAttribute("data-state", "correct");
        badgeEl.textContent = "Corrected Version";
        badgeEl.classList.remove("badge-incorrect");
        badgeEl.classList.add("badge-correct");
        this.textContent = "Show Incorrect Draft";
      } else {
        // Switch view back to the flawed sentence
        sentenceEl.textContent = card.getAttribute("data-incorrect");
        card.setAttribute("data-state", "incorrect");
        badgeEl.textContent = "Incorrect Draft";
        badgeEl.classList.remove("badge-correct");
        badgeEl.classList.add("badge-incorrect");
        this.textContent = "Switch to Correct Version";
      }
    });
  }

  for (var j = 0; j < explanationButtons.length; j++) {
    explanationButtons[j].addEventListener("click", function () {
      var card = this.closest(".comparison-item");
      var explanationEl = card.querySelector(".comparison-explanation");
      var isHidden = explanationEl.hasAttribute("hidden");

      if (isHidden) {
        explanationEl.removeAttribute("hidden");
        this.setAttribute("aria-expanded", "true");
        this.textContent = "Hide Explanation";
      } else {
        explanationEl.setAttribute("hidden", "");
        this.setAttribute("aria-expanded", "false");
        this.textContent = "Show Explanation";
      }
    });
  }
}

/* ---------------------------------------------------------
   3. Practice Exercises Evaluation (practice.html)
   Validates attempts, grades 3 exercise formats, and resets.
   --------------------------------------------------------- */
function initPracticeExercises() {
  var practiceForm = document.getElementById("practice-form");
  var resetButton = document.getElementById("reset-practice-btn");
  var validationBox = document.getElementById("practice-validation-msg");
  var resultBox = document.getElementById("practice-result-box");
  var scoreText = document.getElementById("practice-score-text");
  var feedbackSummary = document.getElementById("practice-feedback-summary");

  if (!practiceForm) {
    return;
  }

  // Answer key for all 10 practice questions
  var practiceKey = {
    blank1: {
      type: "text",
      accepted: ["an"],
      explanation: 'Use "an" before "hour" because the "h" is silent and the word starts with a vowel sound.'
    },
    blank2: {
      type: "text",
      accepted: ["were"],
      explanation: 'With "neither ... nor", the verb matches the closer subject ("students"), which is plural.'
    },
    blank3: {
      type: "text",
      accepted: ["at"],
      explanation: 'Use the preposition "at" for exact clock times such as 9:30 a.m.'
    },
    blank4: {
      type: "text",
      accepted: ["begun"],
      explanation: 'Past Perfect requires "had" + past participle ("begun").'
    },
    error1: {
      type: "select",
      accepted: ["B"],
      explanation: 'Segment B is wrong: the singular subject "Each" requires "was reviewed carefully".'
    },
    error2: {
      type: "select",
      accepted: ["C"],
      explanation: 'Segment C is wrong: use the object pronoun "me" after the preposition "between" ("between Rohan and me").'
    },
    error3: {
      type: "select",
      accepted: ["C"],
      explanation: 'Segment C is wrong: use "for three months" for a duration of time, not "since".'
    },
    mcq1: {
      type: "radio",
      accepted: ["b"],
      explanation: 'Option B ("were arranged ... by the students") places the receiver of the action as the subject.'
    },
    mcq2: {
      type: "radio",
      accepted: ["c"],
      explanation: '"Concise" describes the noun "explanation", so it is an adjective.'
    },
    mcq3: {
      type: "radio",
      accepted: ["a"],
      explanation: 'Simple Past shifts to Past Perfect ("had finished") and "yesterday" becomes "the previous day".'
    }
  };

  practiceForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var questionIds = Object.keys(practiceKey);
    var missingCount = 0;

    // Step 1: Validate that all questions have been attempted
    for (var i = 0; i < questionIds.length; i++) {
      var qId = questionIds[i];
      var block = practiceForm.querySelector('[data-question-id="' + qId + '"]');
      var answer = getPracticeAnswer(practiceForm, qId, practiceKey[qId].type);

      block.classList.remove("is-missing", "is-correct", "is-incorrect");
      block.querySelector(".question-feedback").setAttribute("hidden", "");

      if (answer === "") {
        missingCount++;
        block.classList.add("is-missing");
      }
    }

    if (missingCount > 0) {
      validationBox.textContent = "Please attempt all 10 exercises before submitting. (" + missingCount + " remaining.)";
      validationBox.removeAttribute("hidden");
      resultBox.setAttribute("hidden", "");
      validationBox.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    validationBox.setAttribute("hidden", "");

    // Step 2: Evaluate each answer and update the DOM
    var score = 0;
    for (var j = 0; j < questionIds.length; j++) {
      var id = questionIds[j];
      var item = practiceKey[id];
      var userAnswer = getPracticeAnswer(practiceForm, id, item.type);
      var qBlock = practiceForm.querySelector('[data-question-id="' + id + '"]');
      var feedbackEl = qBlock.querySelector(".question-feedback");

      var normalizedUser = item.type === "text" ? userAnswer.toLowerCase() : userAnswer;
      var isCorrect = item.accepted.indexOf(normalizedUser) !== -1;

      feedbackEl.classList.remove("feedback-correct", "feedback-incorrect");
      feedbackEl.removeAttribute("hidden");

      if (isCorrect) {
        score++;
        qBlock.classList.add("is-correct");
        feedbackEl.classList.add("feedback-correct");
        feedbackEl.textContent = "Correct! " + item.explanation;
      } else {
        qBlock.classList.add("is-incorrect");
        feedbackEl.classList.add("feedback-incorrect");
        feedbackEl.textContent = "Not quite. Expected answer: \"" + item.accepted[0] + "\". " + item.explanation;
      }
    }

    // Step 3: Display overall score and summary
    scoreText.textContent = "You scored " + score + " out of " + questionIds.length + " (" + Math.round((score / questionIds.length) * 100) + "%).";

    if (score >= 9) {
      feedbackSummary.textContent = "Strong accuracy across all three exercise formats. You are ready for the interactive quiz.";
    } else if (score >= 6) {
      feedbackSummary.textContent = "Good progress! Review the highlighted explanations below and try the missed items once more.";
    } else {
      feedbackSummary.textContent = "Take a few minutes to revisit the Grammar Lessons page, then reset and try these drills again.";
    }

    resultBox.removeAttribute("hidden");
    resultBox.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  // Reset all practice inputs and clear DOM feedback
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      practiceForm.reset();
      validationBox.setAttribute("hidden", "");
      resultBox.setAttribute("hidden", "");

      var blocks = practiceForm.querySelectorAll(".question-block");
      for (var k = 0; k < blocks.length; k++) {
        blocks[k].classList.remove("is-correct", "is-incorrect", "is-missing");
        var fb = blocks[k].querySelector(".question-feedback");
        if (fb) {
          fb.setAttribute("hidden", "");
          fb.textContent = "";
          fb.classList.remove("feedback-correct", "feedback-incorrect");
        }
      }
    });
  }
}

// Helper function to read text, select, or radio values cleanly
function getPracticeAnswer(form, fieldName, type) {
  if (type === "radio") {
    var selected = form.querySelector('input[name="' + fieldName + '"]:checked');
    return selected ? selected.value : "";
  }
  var field = form.elements[fieldName];
  return field ? field.value.trim() : "";
}

/* ---------------------------------------------------------
   4. Automatic Interactive Quiz (quiz.html)
   Grades 10 MCQs, shows correct/incorrect review, and resets.
   --------------------------------------------------------- */
function initGrammarQuiz() {
  var quizForm = document.getElementById("quiz-form");
  var restartButton = document.getElementById("restart-quiz-btn");
  var validationBox = document.getElementById("quiz-validation-msg");
  var resultBox = document.getElementById("quiz-result-box");
  var scoreDisplay = document.getElementById("quiz-score-display");
  var performanceMsg = document.getElementById("quiz-performance-msg");

  if (!quizForm) {
    return;
  }

  var quizAnswers = {
    q1: {
      correct: "d",
      correctText: "thoughtfully",
      explanation: '"Thoughtfully" modifies the verb "answered", showing how the action was performed.'
    },
    q2: {
      correct: "b",
      correctText: "an / a",
      explanation: '"Inspiring" begins with a vowel sound ("an"), while "European" starts with a "yoo" consonant sound ("a").'
    },
    q3: {
      correct: "c",
      correctText: "is",
      explanation: 'The true subject is the singular noun "collection", not "manuscripts".'
    },
    q4: {
      correct: "a",
      correctText: "will have completed",
      explanation: '"By next Friday" signals an action finished before a future deadline (Future Perfect).'
    },
    q5: {
      correct: "c",
      correctText: "The workshop begins at 10:00 a.m. on Wednesday in Seminar Room 2.",
      explanation: 'Standard time/place usage pairs "at" with exact clock times, "on" with days, and "in" with rooms.'
    },
    q6: {
      correct: "b",
      correctText: "The final proofs are being checked by the editor.",
      explanation: 'Present Continuous ("is checking") converts to passive using "are being" + past participle.'
    },
    q7: {
      correct: "b",
      correctText: "Riya asked me where I had placed the notebook.",
      explanation: 'Reported questions keep statement word order ("I had placed"), and Simple Past shifts to Past Perfect.'
    },
    q8: {
      correct: "c",
      correctText: "Consistent revision can affect your writing in a lasting way.",
      explanation: '"Affect" is used accurately here as a verb meaning "to influence".'
    },
    q9: {
      correct: "d",
      correctText: "Each of the chapters ends with a concise summary.",
      explanation: 'Indefinite pronouns such as "each", "everyone", and "neither" take singular verbs ("ends").'
    },
    q10: {
      correct: "a",
      correctText: "The essay was concise; its argument was persuasive.",
      explanation: 'A semicolon cleanly joins two closely related independent clauses, and "its" shows possession.'
    }
  };

  quizForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var keys = Object.keys(quizAnswers);
    var unanswered = 0;

    // Check that all 10 questions are answered
    for (var i = 0; i < keys.length; i++) {
      var qName = keys[i];
      var questionCard = quizForm.querySelector('[data-question="' + qName + '"]');
      var chosen = quizForm.querySelector('input[name="' + qName + '"]:checked');

      questionCard.classList.remove("is-missing", "is-correct", "is-incorrect");
      questionCard.querySelector(".quiz-answer-review").setAttribute("hidden", "");
      if (!chosen) {
        unanswered++;
        questionCard.classList.add("is-missing");
      }
    }

    if (unanswered > 0) {
      validationBox.textContent = "Please answer all 10 questions before submitting the quiz. (" + unanswered + " unanswered.)";
      validationBox.removeAttribute("hidden");
      resultBox.setAttribute("hidden", "");
      validationBox.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    validationBox.setAttribute("hidden", "");

    // Calculate score and display per-question review
    var score = 0;
    for (var j = 0; j < keys.length; j++) {
      var key = keys[j];
      var data = quizAnswers[key];
      var card = quizForm.querySelector('[data-question="' + key + '"]');
      var selectedOption = quizForm.querySelector('input[name="' + key + '"]:checked');
      var reviewBox = card.querySelector(".quiz-answer-review");

      reviewBox.classList.remove("feedback-correct", "feedback-incorrect");
      reviewBox.removeAttribute("hidden");

      if (selectedOption.value === data.correct) {
        score++;
        card.classList.add("is-correct");
        reviewBox.classList.add("feedback-correct");
        reviewBox.textContent = "Correct (" + data.correctText + "). " + data.explanation;
      } else {
        card.classList.add("is-incorrect");
        reviewBox.classList.add("feedback-incorrect");
        reviewBox.textContent = "Incorrect. Correct answer: \"" + data.correctText + "\". " + data.explanation;
      }
    }

    var percentage = Math.round((score / keys.length) * 100);
    scoreDisplay.textContent = "Final Score: " + score + " / " + keys.length + " (" + percentage + "%)";

    if (score >= 9) {
      performanceMsg.textContent = "Excellent command of English grammar! Your accuracy across syntax, voice, and punctuation is outstanding.";
    } else if (score >= 7) {
      performanceMsg.textContent = "Well done! You have a solid grasp of the fundamentals with just one or two rules to polish.";
    } else if (score >= 5) {
      performanceMsg.textContent = "Fair attempt. Review the explanations below and revisit the corresponding units in Lessons.";
    } else {
      performanceMsg.textContent = "Keep practising! Reading through the Lessons and Examples pages will quickly strengthen your foundation.";
    }

    resultBox.removeAttribute("hidden");
    resultBox.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  if (restartButton) {
    restartButton.addEventListener("click", function () {
      quizForm.reset();
      validationBox.setAttribute("hidden", "");
      resultBox.setAttribute("hidden", "");

      var cards = quizForm.querySelectorAll(".quiz-question");
      for (var k = 0; k < cards.length; k++) {
        cards[k].classList.remove("is-correct", "is-incorrect", "is-missing");
        var review = cards[k].querySelector(".quiz-answer-review");
        if (review) {
          review.setAttribute("hidden", "");
          review.textContent = "";
          review.classList.remove("feedback-correct", "feedback-incorrect");
        }
      }

      quizForm.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

/* ---------------------------------------------------------
   5. Feedback Form Validation (about.html)
   Checks required fields, message length, and email format.
   --------------------------------------------------------- */
function initFeedbackForm() {
  var feedbackForm = document.getElementById("feedback-form");
  var statusBox = document.getElementById("feedback-status");

  if (!feedbackForm) {
    return;
  }

  var nameInput = document.getElementById("feedback-name");
  var emailInput = document.getElementById("feedback-email");
  var messageInput = document.getElementById("feedback-message");

  var nameError = document.getElementById("name-error");
  var emailError = document.getElementById("email-error");
  var messageError = document.getElementById("message-error");

  feedbackForm.addEventListener("submit", function (event) {
    event.preventDefault();

    var nameValue = nameInput.value.trim();
    var emailValue = emailInput.value.trim();
    var messageValue = messageInput.value.trim();

    var isValid = true;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Reset previous field errors
    clearFieldError(nameError);
    clearFieldError(emailError);
    clearFieldError(messageError);
    statusBox.setAttribute("hidden", "");
    statusBox.classList.remove("status-success", "status-error");

    if (nameValue === "") {
      showFieldError(nameError, "Please enter your full name.");
      isValid = false;
    }

    if (emailValue === "") {
      showFieldError(emailError, "Please enter your email address.");
      isValid = false;
    } else if (!emailPattern.test(emailValue)) {
      showFieldError(emailError, "Please enter a valid email address (for example, student@college.edu).");
      isValid = false;
    }

    if (messageValue === "") {
      showFieldError(messageError, "Please write a feedback message before submitting.");
      isValid = false;
    } else if (messageValue.length < 10) {
      showFieldError(messageError, "Please provide at least 10 characters in your message.");
      isValid = false;
    }

    if (!isValid) {
      statusBox.classList.add("status-error");
      statusBox.textContent = "Please fix the highlighted fields below and submit again.";
      statusBox.removeAttribute("hidden");
      return;
    }

    // Valid submission feedback (no backend needed for frontend academic project)
    statusBox.classList.add("status-success");
    statusBox.textContent = "Thank you, " + nameValue + "! Your message passed the form checks. This demo has no server, so nothing is sent or saved.";
    statusBox.removeAttribute("hidden");
    feedbackForm.reset();
  });
}

function showFieldError(errorElement, message) {
  errorElement.textContent = message;
  errorElement.removeAttribute("hidden");
}

function clearFieldError(errorElement) {
  errorElement.textContent = "";
  errorElement.setAttribute("hidden", "");
}

/* ---------------------------------------------------------
   6. XML Data Loading & Well-Formedness Verification
   Loads xml/grammar-data.xml, parses it with DOMParser,
   checks for <parsererror>, and renders topics in the DOM.
   --------------------------------------------------------- */
function initXMLGrammarLoader() {
  var statusBanner = document.getElementById("xml-status-message");
  var topicsContainer = document.getElementById("xml-topics-output");
  var difficultyFilter = document.getElementById("xml-topic-filter");

  // Only run on pages that display XML status or XML topics (lessons.html & about.html)
  if (!statusBanner && !topicsContainer) {
    return;
  }

  var xmlTopicsData = [];

  fetch("xml/grammar-data.xml")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP status " + response.status);
      }
      return response.text();
    })
    .then(function (xmlText) {
      // Parse the raw XML string into an XML DOM document
      var parser = new DOMParser();
      var xmlDoc = parser.parseFromString(xmlText, "application/xml");

      // Check for XML syntax or structure errors via <parsererror>
      var parserErrors = xmlDoc.getElementsByTagName("parsererror");
      if (parserErrors.length > 0) {
        if (statusBanner) {
          statusBanner.classList.remove("status-success");
          statusBanner.classList.add("status-error");
          statusBanner.textContent = "XML Parsing Error: The XML document is not well-formed (" + parserErrors[0].textContent + ").";
        }
        return;
      }

      // Extract <topic> elements from the validated XML document
      var topicNodes = xmlDoc.getElementsByTagName("topic");
      for (var i = 0; i < topicNodes.length; i++) {
        var node = topicNodes[i];
        var titleEl = node.getElementsByTagName("title")[0];
        var defEl = node.getElementsByTagName("definition")[0];
        var ruleEls = node.getElementsByTagName("rule");
        var exampleEls = node.getElementsByTagName("example");

        var rulesList = [];
        for (var r = 0; r < ruleEls.length; r++) {
          rulesList.push(ruleEls[r].textContent);
        }

        var examplesList = [];
        for (var e = 0; e < exampleEls.length; e++) {
          examplesList.push(exampleEls[e].textContent);
        }

        xmlTopicsData.push({
          id: node.getAttribute("id"),
          category: node.getAttribute("category"),
          difficulty: node.getAttribute("difficulty"),
          title: titleEl ? titleEl.textContent : "Untitled",
          definition: defEl ? defEl.textContent : "",
          rules: rulesList,
          examples: examplesList
        });
      }

      if (statusBanner) {
        statusBanner.classList.remove("status-error");
        statusBanner.classList.add("status-success");
        statusBanner.textContent = "XML Status: Parsed successfully via DOMParser. Well-formed XML verified with zero parser errors (" + xmlTopicsData.length + " topics loaded).";
      }

      if (topicsContainer) {
        renderXMLTopics(topicsContainer, xmlTopicsData, "all");

        if (difficultyFilter) {
          difficultyFilter.addEventListener("change", function () {
            renderXMLTopics(topicsContainer, xmlTopicsData, this.value);
          });
        }
      }
    })
    .catch(function (error) {
      if (statusBanner) {
        statusBanner.classList.remove("status-success");
        statusBanner.classList.add("status-error");
        statusBanner.textContent = "Unable to load xml/grammar-data.xml (" + error.message + "). Please open this site through a local development server (http://localhost).";
      }
    });
}

// Dynamically builds DOM elements from parsed XML topic objects
function renderXMLTopics(container, topics, filterValue) {
  container.innerHTML = "";

  for (var i = 0; i < topics.length; i++) {
    var topic = topics[i];

    if (filterValue !== "all" && topic.difficulty !== filterValue) {
      continue;
    }

    var card = document.createElement("article");
    card.className = "xml-topic-card";

    var metaRow = document.createElement("div");
    metaRow.className = "xml-topic-meta";

    var categorySpan = document.createElement("span");
    categorySpan.textContent = topic.category;

    var diffSpan = document.createElement("span");
    diffSpan.className = "difficulty-badge";
    diffSpan.textContent = topic.difficulty;

    metaRow.appendChild(categorySpan);
    metaRow.appendChild(diffSpan);

    var heading = document.createElement("h3");
    heading.textContent = topic.title;

    var definition = document.createElement("p");
    definition.textContent = topic.definition;

    var keyRule = document.createElement("p");
    if (topic.rules.length > 0) {
      var ruleStrong = document.createElement("strong");
      ruleStrong.textContent = "Key Rule: ";
      keyRule.appendChild(ruleStrong);
      keyRule.appendChild(document.createTextNode(topic.rules[0]));
    }

    var examplePara = document.createElement("p");
    if (topic.examples.length > 0) {
      var exStrong = document.createElement("strong");
      exStrong.textContent = "Example: ";
      examplePara.appendChild(exStrong);
      examplePara.appendChild(document.createTextNode(topic.examples[0]));
    }

    card.appendChild(metaRow);
    card.appendChild(heading);
    card.appendChild(definition);
    if (topic.rules.length > 0) {
      card.appendChild(keyRule);
    }
    if (topic.examples.length > 0) {
      card.appendChild(examplePara);
    }

    container.appendChild(card);
  }
}
