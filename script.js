const input = document.querySelector("#decision-input");
const form = document.querySelector("#decision-form");
const tabs = Array.from(document.querySelectorAll(".tab"));
const output = document.querySelector("#framework-output");
const tensionScore = document.querySelector("#tension-score");
const sampleCards = document.querySelectorAll("[data-sample]");
const currentSituationText = document.querySelector("#current-situation");
const compassReply = document.querySelector("#compass-reply");
const newChatButton = document.querySelector("#new-chat-button");

let activeFramework = "Consequentialism";
let currentSituation = "";
let currentAnalyses = {};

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
      "This view tests duties, intentions, and whether the action could be universalized without contradiction.",
    reasoning: (s) =>
      `For "${s}", the focus is whether the action respects people as ends rather than using them as a means.`,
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

function buildAnalyses(situation) {
  return Object.fromEntries(
    Object.entries(frameworks).map(([name, framework]) => [
      name,
      {
        ...framework,
        reasoning: framework.reasoning(situation),
      },
    ]),
  );
}

function renderFramework() {
  const analysis = currentAnalyses[activeFramework];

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

analyze("My company wants me to dark pattern users into paying more.", false);
