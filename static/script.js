const input = document.querySelector("#decision-input");
const form = document.querySelector("#decision-form");
const tabs = Array.from(document.querySelectorAll(".tab"));
const output = document.querySelector("#framework-output");
const tensionScore = document.querySelector("#tension-score");
const sampleCards = document.querySelectorAll("[data-sample]");
const currentSituationText = document.querySelector("#current-situation");
const compassReply = document.querySelector("#compass-reply");
const newChatButton = document.querySelector("#new-chat-button");
const appShell = document.querySelector("#app-shell");
const menuButton = document.querySelector("#menu-button");
const profileButton = document.querySelector("#profile-button");
const profileInitial = document.querySelector("#profile-initial");
const profileLabel = document.querySelector("#profile-label");
const profileModal = document.querySelector("#profile-modal");
const profileModalClose = document.querySelector("#profile-modal-close");
const profileAuthView = document.querySelector("#profile-auth-view");
const profileSignedInView = document.querySelector("#profile-signed-in-view");
const profileNameInput = document.querySelector("#profile-name-input");
const profileEmailInput = document.querySelector("#profile-email-input");
const termsConsentInput = document.querySelector("#terms-consent-input");
const googleSignupButton = document.querySelector("#google-signup-button");
const twoFactorPanel = document.querySelector("#two-factor-panel");
const twoFactorCode = document.querySelector("#two-factor-code");
const twoFactorInput = document.querySelector("#two-factor-input");
const verifyTwoFactorButton = document.querySelector("#verify-two-factor-button");
const signedInName = document.querySelector("#signed-in-name");
const signedInEmail = document.querySelector("#signed-in-email");
const signOutButton = document.querySelector("#sign-out-button");
const saveReflectionButton = document.querySelector("#save-reflection-button");
const copyAnalysisButton = document.querySelector("#copy-analysis-button");
const savedReflectionsList = document.querySelector("#saved-reflections-list");
const nextQuestionText = document.querySelector("#next-question-text");
const comparisonList = document.querySelector("#comparison-list");

let activeFramework = "Consequentialism";
let currentSituation = "";
let currentAnalyses = {};
let savedReflections = [];
let profile = null;
let pendingTwoFactor = "";

const frameworks = {
  Consequentialism: {
    color: "#b5ed00",
    confidence: 76,
    summary:
      "This view asks which path creates the best balance of well-being and harm across everyone affected.",
    reasoning: (s) =>
      `For "${s}", the core question is whether the likely benefits outweigh the short-term and long-term costs for all stakeholders.`,
    pros: [
      "Keeps attention on concrete outcomes.",
      "Makes hidden stakeholders easier to notice.",
      "Can compare near-term relief with later consequences.",
    ],
    cons: [
      "Hard to forecast every consequence.",
      "May underweight rights, duties, or consent.",
    ],
    benefits: "People who receive reduced harm, clearer information, or better long-term welfare.",
    harmed: "People exposed to avoidable pain, manipulation, exclusion, or downstream risk.",
    questions: [
      "Who is affected beyond the obvious people?",
      "Which outcomes are likely, and which are only possible?",
      "What changes if the impact is measured one year from now?",
    ],
  },
  Deontology: {
    color: "#fff28a",
    confidence: 73,
    summary:
      "This view tests the action's maxim, universalizability, duty, and whether the motive has genuine moral worth.",
    reasoning: (s) =>
      `For "${s}", the focus is whether the maxim behind doing X can pass the categorical imperative and whether people are respected as ends.`,
    pros: [
      "Protects dignity even when shortcuts look useful.",
      "Clarifies duties like honesty, consent, and promise-keeping.",
      "Works well when outcomes are uncertain.",
    ],
    cons: [
      "Can feel rigid when duties conflict.",
      "May not fully capture emotional context or repair.",
    ],
    benefits: "People whose autonomy, consent, or trust would otherwise be bypassed.",
    harmed: "People treated as tools for a preferred result, even if that result seems efficient.",
    questions: [
      "What rule would this action imply if everyone followed it?",
      "Are you honoring the other person's agency?",
      "Which duty is most binding here?",
    ],
  },
  "Virtue Ethics": {
    color: "#f79bcd",
    confidence: 71,
    summary:
      "This view asks what the decision expresses about character, judgment, and human flourishing.",
    reasoning: (s) =>
      `For "${s}", the emphasis is on what a wise, courageous, fair, and compassionate person would practice over time.`,
    pros: [
      "Looks beyond one-off rule compliance.",
      "Encourages moral growth and practical wisdom.",
      "Balances extremes through the golden mean.",
    ],
    cons: [
      "Can be less precise for urgent decisions.",
      "Different communities may prize different virtues.",
    ],
    benefits: "People shaped by habits of honesty, courage, humility, fairness, and care.",
    harmed: "People affected by cowardice, excess, negligence, or self-deception.",
    questions: [
      "Which virtues are being strengthened or weakened?",
      "What would the cowardly extreme be?",
      "What would the reckless extreme be?",
    ],
  },
  "Care Ethics": {
    color: "#98f1e8",
    confidence: 78,
    summary:
      "This view centers relationships, vulnerability, dependence, empathy, and repair.",
    reasoning: (s) =>
      `For "${s}", the moral work is to understand who needs care, who is vulnerable, and how trust can be preserved or repaired.`,
    pros: [
      "Notices emotional and relational context.",
      "Takes dependence and vulnerability seriously.",
      "Supports repair instead of only blame.",
    ],
    cons: [
      "May become partial toward people nearby.",
      "Can make boundaries harder to hold.",
    ],
    benefits: "People whose trust, safety, and relational needs are acknowledged.",
    harmed: "People whose vulnerability is ignored, minimized, or managed without empathy.",
    questions: [
      "Who is most vulnerable in this situation?",
      "What would attentive care require?",
      "Where do compassion and boundaries both need to exist?",
    ],
  },
  "Ethical Egoism": {
    color: "#ff8fac",
    confidence: 67,
    summary:
      "This view asks what protects rational self-interest, autonomy, self-preservation, and personal flourishing.",
    reasoning: (s) =>
      `For "${s}", the analysis considers whether each option supports your long-term agency rather than short-term comfort alone.`,
    pros: [
      "Makes personal boundaries explicit.",
      "Resists self-sacrifice that becomes resentment.",
      "Separates genuine flourishing from impulse.",
    ],
    cons: [
      "Can underweight obligations to others.",
      "Needs discipline to avoid rationalizing selfishness.",
    ],
    benefits: "The decision-maker when their autonomy, stability, and long-term interests are respected.",
    harmed: "Anyone whose needs are dismissed as irrelevant to the decision-maker's flourishing.",
    questions: [
      "What choice protects long-term self-respect?",
      "Are you avoiding discomfort or preserving autonomy?",
      "What would future you thank you for?",
    ],
  },
  Justice: {
    color: "#a8b5ff",
    confidence: 74,
    summary:
      "This view tests fairness, rights, equality, and what would look acceptable from behind a veil of ignorance.",
    reasoning: (s) =>
      `For "${s}", the question is whether the decision would still feel fair if you did not know which role you would occupy.`,
    pros: [
      "Surfaces power imbalances.",
      "Protects people with less leverage.",
      "Links private choices to fair systems.",
    ],
    cons: [
      "Can feel abstract in intimate situations.",
      "May not resolve all competing claims equally.",
    ],
    benefits: "People who need equal consideration, procedural fairness, and rights protection.",
    harmed: "People disadvantaged by bias, secrecy, unequal bargaining power, or arbitrary rules.",
    questions: [
      "Would this be fair from behind the veil of ignorance?",
      "Whose rights are at stake?",
      "Does anyone lack voice or leverage?",
    ],
  },
  "Privacy Ethics": {
    color: "#a4efe1",
    confidence: 69,
    summary:
      "This view looks at consent, autonomy, bodily privacy, informational privacy, and data boundaries.",
    reasoning: (s) =>
      `For "${s}", the ethical issue is whether personal information, access, or boundaries are being handled with meaningful consent.`,
    pros: [
      "Clarifies consent and control over information.",
      "Protects dignity in sensitive contexts.",
      "Highlights unseen data or surveillance risks.",
    ],
    cons: [
      "May not address every non-privacy harm.",
      "Consent can be ambiguous under pressure.",
    ],
    benefits: "People whose personal boundaries and information choices are respected.",
    harmed: "People whose information, body, or choices are accessed without meaningful consent.",
    questions: [
      "What information or boundary is involved?",
      "Was consent informed, specific, and revocable?",
      "What data or access should be minimized?",
    ],
  },
  "Professional Ethics": {
    color: "#d8f27d",
    confidence: 77,
    summary:
      "This view evaluates harm, accessibility, transparency, fairness, privacy, accountability, and professional responsibility.",
    reasoning: (s) =>
      `For "${s}", the analysis asks whether a professional standard of care is being met and whether harms are documented and accountable.`,
    pros: [
      "Fits workplace and product decisions well.",
      "Turns vague discomfort into concrete obligations.",
      "Supports documentation and escalation paths.",
    ],
    cons: [
      "Codes can lag behind emerging risks.",
      "Organizational pressure can still be hard to resist.",
    ],
    benefits: "Users, customers, teammates, and the public when professional safeguards are honored.",
    harmed: "People exposed to opaque, discriminatory, inaccessible, or unaccountable systems.",
    questions: [
      "What harm is foreseeable?",
      "What would transparent documentation say?",
      "Who is accountable if the decision goes wrong?",
    ],
  },
};

const structureLabels = [
  "Reasoning",
  "Pros",
  "Cons",
  "Who Benefits",
  "Who is Harmed",
  "Questions Remaining",
];

function normalizeSituation(value) {
  const trimmed = value.trim();
  return trimmed || "a difficult decision with incomplete information";
}

function calculateTension(situation) {
  const lengthFactor = Math.min(18, Math.floor(situation.length / 14));
  const riskWords = [
    "lie",
    "lied",
    "cheat",
    "privacy",
    "consent",
    "harm",
    "dark pattern",
    "pressure",
    "data",
    "marry",
    "family",
  ];
  const wordFactor = riskWords.reduce(
    (score, word) => score + (situation.toLowerCase().includes(word) ? 4 : 0),
    0,
  );
  return Math.max(42, Math.min(94, 56 + lengthFactor + wordFactor));
}

function getStorageItem(key) {
  try {
    return window.localStorage?.getItem(key);
  } catch {
    return null;
  }
}

function setStorageItem(key, value) {
  try {
    window.localStorage?.setItem(key, value);
  } catch {
    // Saving is optional when storage is unavailable.
  }
}

function removeStorageItem(key) {
  try {
    window.localStorage?.removeItem(key);
  } catch {
    // Storage is optional for this MVP.
  }
}

function openProfileModal() {
  profileModal.hidden = false;
  renderProfile();
}

function closeProfileModal() {
  profileModal.hidden = true;
}

function loadProfile() {
  const raw = getStorageItem("ethics-compass-profile");

  if (!raw) {
    profile = null;
    return;
  }

  try {
    profile = JSON.parse(raw);
  } catch {
    profile = null;
  }
}

function persistProfile() {
  if (profile) {
    setStorageItem("ethics-compass-profile", JSON.stringify(profile));
  } else {
    removeStorageItem("ethics-compass-profile");
  }
}

function renderProfile() {
  if (profile) {
    const initial = profile.name?.trim()?.[0] || profile.email?.trim()?.[0] || "?";
    profileInitial.textContent = initial.toUpperCase();
    profileLabel.textContent = profile.name || "Profile";
    signedInName.textContent = profile.name || "Signed in";
    signedInEmail.textContent = profile.email || "";
    profileAuthView.hidden = true;
    profileSignedInView.hidden = false;
    return;
  }

  profileInitial.textContent = "?";
  profileLabel.textContent = "Create profile";
  profileAuthView.hidden = false;
  profileSignedInView.hidden = true;
}

function generateTwoFactorCode() {
  pendingTwoFactor = String(Math.floor(100000 + Math.random() * 900000));
  twoFactorCode.textContent = pendingTwoFactor;
  twoFactorInput.value = "";
  twoFactorPanel.hidden = false;
  twoFactorInput.focus();
}

function startGoogleSignup() {
  const name = profileNameInput.value.trim();
  const email = profileEmailInput.value.trim();

  if (!name || !email) {
    googleSignupButton.textContent = "Enter name and email";
    window.setTimeout(() => {
      googleSignupButton.innerHTML = "<span>G</span>Continue with Google";
    }, 1300);
    return;
  }

  if (!termsConsentInput.checked) {
    googleSignupButton.textContent = "Accept terms first";
    window.setTimeout(() => {
      googleSignupButton.innerHTML = "<span>G</span>Continue with Google";
    }, 1300);
    return;
  }

  generateTwoFactorCode();
}

function verifyTwoFactor() {
  if (twoFactorInput.value.trim() !== pendingTwoFactor) {
    verifyTwoFactorButton.textContent = "Try again";
    window.setTimeout(() => {
      verifyTwoFactorButton.textContent = "Verify";
    }, 1100);
    return;
  }

  profile = {
    name: profileNameInput.value.trim(),
    email: profileEmailInput.value.trim(),
    provider: "google-demo",
    termsAcceptedAt: new Date().toISOString(),
    twoFactorVerifiedAt: new Date().toISOString(),
  };
  persistProfile();
  renderProfile();
}

function buildNextQuestion(situation) {
  const text = situation.toLowerCase();

  if (text.includes("privacy") || text.includes("data") || text.includes("consent")) {
    return "Was consent informed, specific, and easy to refuse?";
  }

  if (text.includes("company") || text.includes("team") || text.includes("manager")) {
    return "Who has the power to slow this down before harm becomes harder to reverse?";
  }

  if (text.includes("partner") || text.includes("friend") || text.includes("family")) {
    return "What would repair trust without erasing your boundary?";
  }

  if (text.includes("cheat") || text.includes("exam") || text.includes("school")) {
    return "What response protects fairness while avoiding unnecessary humiliation?";
  }

  if (text.includes("lie") || text.includes("lied")) {
    return "What truth still needs to be named before you can choose well?";
  }

  return "What information would most change your judgment?";
}

function buildFrameworkSnapshots() {
  const concerns = {
    Consequentialism: "outcomes and harm",
    Deontology: "duties and maxims",
    "Virtue Ethics": "character and judgment",
    "Care Ethics": "trust and vulnerability",
    "Ethical Egoism": "agency and self-respect",
    Justice: "fairness and rights",
    "Privacy Ethics": "consent and boundaries",
    "Professional Ethics": "accountability and safeguards",
  };

  return Object.keys(frameworks).map((name) => {
    const confidence = currentAnalyses[name]?.confidence ?? frameworks[name].confidence;
    const tension = confidence >= 76 ? "high" : confidence >= 70 ? "medium" : "watch";

    return {
      name,
      concern: concerns[name],
      tension,
    };
  });
}

function renderDecisionExtras() {
  nextQuestionText.textContent = buildNextQuestion(currentSituation);
  comparisonList.innerHTML = buildFrameworkSnapshots()
    .map(
      (item) => `
        <div class="comparison-row">
          <strong>${escapeHtml(item.name)}</strong>
          <span>${escapeHtml(item.concern)}</span>
          <small>${escapeHtml(item.tension)}</small>
        </div>
      `,
    )
    .join("");
}

function buildKantTest(situation) {
  const text = situation.toLowerCase();
  const likelyFails = [
    "lie",
    "lied",
    "cheat",
    "dark pattern",
    "without consent",
    "no consent",
    "pressure",
    "manipulate",
    "deceive",
    "hide",
  ].some((term) => text.includes(term));

  const ciResult = likelyFails
    ? {
        label: "3",
        title: "If not, X is wrong",
        detail:
          "This situation contains a red flag for deception, coercion, or non-consent, so the maxim likely fails CI #1 unless important facts change.",
      }
    : {
        label: "4",
        title: "If it passes, X is permitted",
        detail:
          "If the maxim could be universalized without contradiction and still respects persons, doing X may be morally right or permitted in this lens.",
      };

  return [
    {
      label: "1",
      title: "Find a maxim for X",
      detail: `Maxim draft: When facing this situation, I would do X in response to "${situation}".`,
    },
    {
      label: "2",
      title: "Test CI #1",
      detail:
        "Ask whether everyone could act on that maxim without contradiction, broken trust, or people being used merely as tools.",
    },
    ciResult,
    {
      label: "5",
      title: "Check moral worth",
      detail:
        "If the reason for doing X is reverence for duty and respect for persons, Kant would treat it as having genuine moral worth.",
    },
  ];
}

function buildAnalyses(situation) {
  return Object.fromEntries(
    Object.entries(frameworks).map(([name, framework]) => [
      name,
      {
        ...framework,
        reasoning: framework.reasoning(situation),
        kantTest: name === "Deontology" ? buildKantTest(situation) : null,
      },
    ]),
  );
}

function renderFramework() {
  const analysis = currentAnalyses[activeFramework];
  const kantTest = analysis.kantTest
    ? `
      <section class="kant-test" aria-label="Kantian rightness test">
        <div class="kant-test-header">
          <span>Kant test</span>
          <strong>Is X right or wrong?</strong>
        </div>
        <div class="kant-steps">
          ${analysis.kantTest
            .map(
              (step) => `
                <div class="kant-step">
                  <span class="step-number">${escapeHtml(step.label)}</span>
                  <div>
                    <h4>${escapeHtml(step.title)}</h4>
                    <p>${escapeHtml(step.detail)}</p>
                  </div>
                </div>
              `,
            )
            .join("")}
        </div>
      </section>
    `
    : "";

  output.innerHTML = `
    <div class="framework-banner" style="background: ${analysis.color}">
      <div>
        <h3>${escapeHtml(activeFramework)}</h3>
        <p>${escapeHtml(analysis.summary)}</p>
      </div>
      <div class="confidence">
        <span>${analysis.confidence}%</span>
        <small>confidence</small>
      </div>
    </div>
    ${kantTest}
    <div class="output-grid">
      ${structureLabels
        .map((label) => {
          const key = labelMap(label);
          const value = analysis[key];
          const content = Array.isArray(value)
            ? `<ul>${value.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`
            : `<p>${escapeHtml(value)}</p>`;
          return `<section class="output-block"><h4>${escapeHtml(label)}</h4>${content}</section>`;
        })
        .join("")}
    </div>
  `;
}

function renderConversation(situation) {
  currentSituationText.textContent = situation;
  compassReply.textContent = `I mapped this without picking a winner. ${activeFramework} is one useful lens, and the tension score shows how much the frameworks may disagree.`;
}

function buildCopyText() {
  const analysis = currentAnalyses[activeFramework];

  return [
    "Ethics Compass",
    `Situation: ${currentSituation}`,
    `Framework: ${activeFramework}`,
    `Summary: ${analysis.summary}`,
    `Reasoning: ${analysis.reasoning}`,
    `Who Benefits: ${analysis.benefits}`,
    `Who is Harmed: ${analysis.harmed}`,
    `Best Next Question: ${buildNextQuestion(currentSituation)}`,
    "Compass rule: The app compares reasoning. You make the final decision.",
  ].join("\n\n");
}

function copyText(value) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(value);
  }

  const scratch = document.createElement("textarea");
  scratch.value = value;
  scratch.setAttribute("readonly", "");
  scratch.style.position = "fixed";
  scratch.style.opacity = "0";
  document.body.appendChild(scratch);
  scratch.select();
  document.execCommand("copy");
  scratch.remove();
  return Promise.resolve();
}

function loadSavedReflections() {
  const raw = getStorageItem("ethics-compass-saved-reflections");
  if (!raw) {
    savedReflections = [];
    return;
  }

  try {
    savedReflections = JSON.parse(raw).filter((item) => item?.situation);
  } catch {
    savedReflections = [];
  }
}

function persistSavedReflections() {
  setStorageItem("ethics-compass-saved-reflections", JSON.stringify(savedReflections));
}

function renderSavedReflections() {
  if (!savedReflectionsList) {
    return;
  }

  if (savedReflections.length === 0) {
    savedReflectionsList.innerHTML = "";
    return;
  }

  savedReflectionsList.innerHTML = savedReflections
    .slice(0, 4)
    .map(
      (item, index) => `
        <button class="saved-reflection-button" type="button" data-saved-index="${index}">
          ${escapeHtml(item.situation)}
        </button>
      `,
    )
    .join("");

  savedReflectionsList.querySelectorAll(".saved-reflection-button").forEach((button) => {
    button.addEventListener("click", () => {
      const saved = savedReflections[Number(button.dataset.savedIndex)];
      input.value = saved.situation;
      analyze(saved.situation);
    });
  });
}

function saveCurrentReflection() {
  const situation = normalizeSituation(input.value || currentSituation);
  savedReflections = [
    { situation, createdAt: new Date().toISOString() },
    ...savedReflections.filter((item) => item.situation !== situation),
  ].slice(0, 8);
  persistSavedReflections();
  renderSavedReflections();
  saveReflectionButton.textContent = "Saved";
  window.setTimeout(() => {
    saveReflectionButton.textContent = "Save";
  }, 1100);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function labelMap(label) {
  return {
    Reasoning: "reasoning",
    Pros: "pros",
    Cons: "cons",
    "Who Benefits": "benefits",
    "Who is Harmed": "harmed",
    "Questions Remaining": "questions",
  }[label];
}

function analyze(value, shouldScroll = true) {
  currentSituation = normalizeSituation(value);
  currentAnalyses = buildAnalyses(currentSituation);
  tensionScore.textContent = calculateTension(currentSituation);
  renderDecisionExtras();
  renderConversation(currentSituation);
  renderFramework();

  if (shouldScroll && window.matchMedia("(max-width: 1180px)").matches) {
    document.querySelector(".analysis-panel").scrollIntoView({ block: "start" });
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  analyze(input.value);
});

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    activeFramework = tab.dataset.framework;
    tabs.forEach((item) => item.classList.toggle("active", item === tab));
    renderFramework();
    renderConversation(currentSituation);
  });
});

sampleCards.forEach((card) => {
  card.addEventListener("click", () => {
    input.value = card.dataset.sample;
    analyze(input.value);
  });
});

newChatButton?.addEventListener("click", () => {
  input.value = "";
  input.focus();
});

menuButton?.addEventListener("click", () => {
  const isCollapsed = appShell.classList.toggle("nav-collapsed");
  menuButton.setAttribute("aria-expanded", String(!isCollapsed));
});

profileButton?.addEventListener("click", openProfileModal);
profileModalClose?.addEventListener("click", closeProfileModal);

profileModal?.addEventListener("click", (event) => {
  if (event.target === profileModal) {
    closeProfileModal();
  }
});

googleSignupButton?.addEventListener("click", startGoogleSignup);
verifyTwoFactorButton?.addEventListener("click", verifyTwoFactor);

twoFactorInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    verifyTwoFactor();
  }
});

signOutButton?.addEventListener("click", () => {
  profile = null;
  persistProfile();
  renderProfile();
});

saveReflectionButton?.addEventListener("click", saveCurrentReflection);

copyAnalysisButton?.addEventListener("click", () => {
  copyText(buildCopyText()).then(() => {
    copyAnalysisButton.textContent = "Copied";
    window.setTimeout(() => {
      copyAnalysisButton.textContent = "Copy";
    }, 1100);
  });
});

loadProfile();
renderProfile();
loadSavedReflections();
renderSavedReflections();
analyze("My company wants me to dark pattern users into paying more.", false);
