import { useEffect, useState } from "react";
import examArchive from "./data/examArchive.json";

const STORAGE_KEY = "ib-math-ai-hl-progress";
const LEGACY_REFERENCE_YEAR = "2021";
const LEGACY_REFERENCE_SESSION = "May";

const topicData = [
  {
    id: "stats",
    name: "Statistics & Probability",
    priority: "CRITICAL",
    frequency: "Every paper, multiple questions",
    marks: "~25-35 marks per paper",
    color: "#dc2626",
    subtopics: [
      { name: "Poisson Distribution", papers: ["P1 TZ1 Q1", "P1 TZ1 Q11", "P1 TZ2 Q15", "P2 TZ2 Q5"], tips: "Know how to set up hypotheses, find p-values, combine Poisson over time periods. Always appears." },
      { name: "Normal Distribution", papers: ["P1 TZ1 Q14", "P2 TZ1 Q3", "P2 TZ2 Q2"], tips: "Sum of independent normals (mean = nμ, variance = nσ²), standardizing, inverse normal. Very common." },
      { name: "Chi-squared Tests", papers: ["P1 TZ2 Q9", "P2 TZ1 Q3", "P3 TZ1 Q2"], tips: "Goodness of fit AND independence tests. Know degrees of freedom, expected values, conclusions." },
      { name: "Hypothesis Testing", papers: ["P1 TZ1 Q11", "P1 TZ2 Q3", "P1 TZ2 Q15", "P3 TZ1 Q2"], tips: "t-tests, Poisson tests, Type I/II errors. Always state H₀, H₁, compare p-value to significance level." },
      { name: "Confidence Intervals", papers: ["P1 TZ2 Q10"], tips: "Know the formula, unbiased estimates for mean and variance. s²ₙ₋₁ formula." },
      { name: "Spearman's Rank", papers: ["P3 TZ1 Q2"], tips: "Ranking data, rₛ formula, interpreting validity/reliability. Paper 3 favorite." },
    ],
  },
  {
    id: "calc",
    name: "Calculus & Diff. Equations",
    priority: "CRITICAL",
    frequency: "Every paper, 2-4 questions",
    marks: "~20-30 marks per paper",
    color: "#7c3aed",
    subtopics: [
      { name: "Differential Equations (Separable)", papers: ["P1 TZ1 Q12", "P1 TZ2 Q16"], tips: "Separate variables, integrate both sides, use initial conditions. 'Show that' questions common." },
      { name: "Coupled Differential Equations", papers: ["P2 TZ1 Q7", "P2 TZ2 Q7"], tips: "ALWAYS on Paper 2. Eigenvalues, phase portraits, equilibrium points. High marks (17-18)." },
      { name: "Euler's Method", papers: ["P1 TZ2 Q16", "P2 TZ1 Q7"], tips: "Step-by-step table: tₙ, xₙ, dy/dx, xₙ₊₁ = xₙ + h·f(tₙ,xₙ). Know percentage error calculation." },
      { name: "Optimization", papers: ["P1 TZ1 Q7", "P2 TZ1 Q2", "P2 TZ2 Q3"], tips: "Find dA/dq, set = 0, solve. Often combined with 'show that' for area/volume formulas." },
      { name: "Slope Fields", papers: ["P1 TZ1 Q15"], tips: "Reading slope field diagrams, finding where dy/dx = 0 for local min/max lines." },
      { name: "Integration & Area", papers: ["P2 TZ1 Q2", "P2 TZ1 Q4"], tips: "Trapezoidal rule, definite integrals, volume of revolution. Know when to use each." },
      { name: "Kinematics", papers: ["P2 TZ2 Q6"], tips: "v = ds/dt, a = dv/dt, displacement = ∫v dt. Total distance = ∫|v| dt." },
    ],
  },
  {
    id: "matrices",
    name: "Matrices & Markov Chains",
    priority: "CRITICAL",
    frequency: "Every Paper 2 + Paper 1",
    marks: "~13-18 marks on Paper 2",
    color: "#0891b2",
    subtopics: [
      { name: "Markov Chains / Transition Matrices", papers: ["P1 TZ2 Q13", "P2 TZ1 Q5", "P2 TZ2 Q4"], tips: "GUARANTEED on Paper 2. Write transition matrix, find steady state, T^n for predictions." },
      { name: "Eigenvalues & Eigenvectors", papers: ["P2 TZ1 Q5", "P2 TZ2 Q4", "P2 TZ2 Q7"], tips: "det(A - λI) = 0, solve for λ. Diagonalization T = PDP⁻¹. Long-term behavior as D^∞." },
      { name: "Adjacency Matrices", papers: ["P1 TZ1 Q16"], tips: "M⁶ entry (1,1) gives walks of length 6 from A to A. Read graph carefully." },
      { name: "Matrix Transformations", papers: ["P1 TZ2 Q14"], tips: "Apply matrix to point, find fixed points, determinant = area scale factor." },
    ],
  },
  {
    id: "vectors",
    name: "Vectors & 3D Geometry",
    priority: "HIGH",
    frequency: "1-3 questions per paper",
    marks: "~10-18 marks",
    color: "#059669",
    subtopics: [
      { name: "Cross Product & Area", papers: ["P1 TZ1 Q5"], tips: "CA × CB, area = ½|CA × CB|. Practice the determinant method." },
      { name: "3D Lines", papers: ["P1 TZ1 Q13", "P1 TZ2 Q8"], tips: "r = a + λd. Find where z=0 for surface. Check perpendicularity: d₁·d₂ = 0." },
      { name: "Velocity/Position Vectors", papers: ["P2 TZ1 Q6"], tips: "Differentiate position to get velocity. Magnitude = √(vx² + vy²). Parametric motion." },
      { name: "Perpendicular Lines", papers: ["P1 TZ2 Q8"], tips: "Dot product = 0 gives equation for p. Then check intersection by solving system." },
    ],
  },
  {
    id: "complex",
    name: "Complex Numbers",
    priority: "HIGH",
    frequency: "1-2 questions per paper",
    marks: "~8 marks",
    color: "#d97706",
    subtopics: [
      { name: "Polar/Exponential Form", papers: ["P1 TZ2 Q12"], tips: "z = r·cis(θ) = re^(iθ). De Moivre: zⁿ = rⁿcis(nθ). Keep θ in (-π, π]." },
      { name: "Transformations on Argand Diagram", papers: ["P1 TZ1 Q9"], tips: "Multiplying by i = rotation 90° anticlockwise. Adding constant = translation." },
      { name: "Complex in Trig Modelling", papers: ["P3 TZ1 Q1"], tips: "Write sinusoidal sums as Im(z₁ - z₂). Convert to single sinusoidal form using exponentials." },
    ],
  },
  {
    id: "graph",
    name: "Graph Theory & Algorithms",
    priority: "HIGH",
    frequency: "1-2 questions per Paper 1",
    marks: "~7-12 marks",
    color: "#be185d",
    subtopics: [
      { name: "Voronoi Diagrams", papers: ["P1 TZ1 Q2"], tips: "Nearest tower = strongest signal. Edge = perpendicular bisector of two sites." },
      { name: "Prim's / Kruskal's Algorithm", papers: ["P1 TZ1 Q10"], tips: "MST for lower bound of TSP. Delete node, find MST, add two shortest edges back." },
      { name: "Chinese Postman Problem", papers: ["P1 TZ2 Q11"], tips: "Find odd vertices, pair them optimally, add shortest paths. Total = sum of all edges + repeated." },
      { name: "Adjacency/Walks", papers: ["P1 TZ1 Q16"], tips: "M^n entry (i,j) = number of walks of length n from vertex i to vertex j." },
    ],
  },
  {
    id: "sequences",
    name: "Sequences, Series & Finance",
    priority: "HIGH",
    frequency: "1-2 questions per paper",
    marks: "~8-19 marks",
    color: "#4338ca",
    subtopics: [
      { name: "Arithmetic Sequences", papers: ["P1 TZ1 Q3"], tips: "uₙ = u₁ + (n-1)d, Sₙ = n/2(2u₁ + (n-1)d). Charlie's running problem pattern." },
      { name: "Geometric Sequences", papers: ["P1 TZ1 Q3", "P1 TZ2 Q5", "P1 TZ2 Q7"], tips: "uₙ = u₁rⁿ⁻¹, S∞ = u₁/(1-r). Depreciation, balloon height models." },
      { name: "Financial Mathematics", papers: ["P2 TZ1 Q1"], tips: "Compound interest, loans, annuities. Use TVM solver on GDC. Big marks (19)." },
    ],
  },
  {
    id: "functions",
    name: "Functions & Modelling",
    priority: "MEDIUM",
    frequency: "1-2 questions per paper",
    marks: "~6-14 marks",
    color: "#0d9488",
    subtopics: [
      { name: "Exponential Models", papers: ["P1 TZ1 Q4"], tips: "R(t) = 100e^(-pt). Find p from conditions. Asymptote → never reaches 0." },
      { name: "Domain, Range, Inverse", papers: ["P1 TZ2 Q2"], tips: "Range of f = domain of f⁻¹. Swap x and y, solve for y." },
      { name: "Transformations of Functions", papers: ["P1 TZ1 Q17"], tips: "Translation by (a,b): f(x) → f(x-a) + b. Use given points to find a, b." },
      { name: "Quadratic Functions", papers: ["P1 TZ2 Q6"], tips: "Vertex form, find a,b,c from conditions. Axis of symmetry x = -b/(2a)." },
      { name: "Regression / Least Squares", papers: ["P2 TZ1 Q4"], tips: "Quadratic regression on GDC. Check gradient at key points for model validity." },
    ],
  },
  {
    id: "trig",
    name: "Trigonometry & Geometry",
    priority: "MEDIUM",
    frequency: "1-2 questions per paper",
    marks: "~5-15 marks",
    color: "#ea580c",
    subtopics: [
      { name: "Sine & Cosine Rule", papers: ["P1 TZ2 Q4", "P2 TZ2 Q1"], tips: "Area = ½ab sin C. Know when to use each rule. Diagram not to scale!" },
      { name: "Measurement Uncertainty", papers: ["P1 TZ1 Q6"], tips: "Upper bounds: 56.5m, 82.5m, 107.5°. Maximize area with upper bound values." },
      { name: "Trig Modelling", papers: ["P3 TZ1 Q1"], tips: "Sinusoidal models for real-world periodic data. Combining sine functions." },
    ],
  },
];

const weekPlan = [
  {
    week: 1,
    title: "Statistics & Probability Foundations",
    focus: ["Poisson distribution", "Normal distribution", "Hypothesis testing basics"],
    practice: "P1 TZ1 Q1, Q11, Q14 · P1 TZ2 Q3, Q15",
    hours: 8,
  },
  {
    week: 2,
    title: "Advanced Statistics",
    focus: ["Chi-squared tests", "Confidence intervals", "Spearman's rank", "Type I/II errors"],
    practice: "P1 TZ2 Q9, Q10 · P2 TZ1 Q3 · P3 TZ1 Q2",
    hours: 8,
  },
  {
    week: 3,
    title: "Calculus Core",
    focus: ["Differentiation & optimization", "Integration & trapezoidal rule", "Separable DEs"],
    practice: "P1 TZ1 Q7, Q12 · P2 TZ1 Q2 · P2 TZ2 Q3, Q6",
    hours: 8,
  },
  {
    week: 4,
    title: "Differential Equations & Numerical Methods",
    focus: ["Euler's method", "Coupled DEs", "Slope fields", "Phase portraits"],
    practice: "P1 TZ1 Q15 · P1 TZ2 Q16 · P2 TZ1 Q7 · P2 TZ2 Q7",
    hours: 10,
  },
  {
    week: 5,
    title: "Matrices & Markov Chains",
    focus: ["Transition matrices", "Eigenvalues/eigenvectors", "Diagonalization", "Steady state"],
    practice: "P1 TZ2 Q13, Q14 · P2 TZ1 Q5 · P2 TZ2 Q4",
    hours: 8,
  },
  {
    week: 6,
    title: "Vectors & Complex Numbers",
    focus: ["3D lines", "Cross product", "Polar/exponential form", "De Moivre's theorem"],
    practice: "P1 TZ1 Q5, Q9, Q13 · P1 TZ2 Q8, Q12 · P2 TZ1 Q6",
    hours: 8,
  },
  {
    week: 7,
    title: "Graph Theory & Sequences",
    focus: ["Voronoi", "Prim's/Kruskal's", "Chinese postman", "Adjacency matrices", "AP/GP", "Finance"],
    practice: "P1 TZ1 Q2, Q3, Q10, Q16 · P1 TZ2 Q5, Q7, Q11 · P2 TZ1 Q1",
    hours: 8,
  },
  {
    week: 8,
    title: "Full Paper Practice & Review",
    focus: ["Timed full papers", "Paper 3 extended problems", "Weak topic review"],
    practice: "Complete P2 TZ2 timed · Complete P3 TZ1 timed · Review all errors",
    hours: 12,
  },
];

const patterns = [
  { pattern: "Coupled DEs are GUARANTEED on Paper 2", detail: "Both TZ1 and TZ2 Paper 2 had coupled DEs as Q7 worth 17 marks. Always involves Euler's method + eigenvalues + equilibrium.", icon: "🔴" },
  { pattern: "Markov chains appear on EVERY Paper 2", detail: "P2 TZ1 Q5 (13 marks) and P2 TZ2 Q4 (18 marks). Eigenvalue diagonalization T=PDP⁻¹ and long-term behavior.", icon: "🔴" },
  { pattern: "Poisson appears on EVERY Paper 1", detail: "P1 TZ1 Q1+Q11, P1 TZ2 Q15. Combined with hypothesis testing. Know λ scaling over time.", icon: "🟡" },
  { pattern: "Graph theory is Paper 1 only", detail: "Voronoi, Prim's, Chinese postman, adjacency matrices. Never on Paper 2. ~12 marks total.", icon: "🟡" },
  { pattern: "Paper 2 Q1 is always accessible (15-19 marks)", detail: "Finance (TZ1) or Trigonometry (TZ2). Start here for easy marks.", icon: "🟢" },
  { pattern: "Paper 3 combines 2 big topics over 2 questions", detail: "Q1: Modelling + Complex numbers (27 marks). Q2: Statistics comprehensive (28 marks). Extended multi-step.", icon: "🔴" },
  { pattern: "'Show that' questions give you the answer", detail: "Use the given answer to guide your working. If you're stuck, work backwards from the result.", icon: "🟢" },
  { pattern: "Normal distribution appears with other topics", detail: "Combined with chi-squared (P2 TZ1 Q3), binomial (P2 TZ2 Q2), or sums of normals (P1 TZ1 Q14).", icon: "🟡" },
];

const topicStudyGuides = {
  "Statistics & Probability": {
    start: "Identify the distribution or test first, then write the parameters before touching the calculator.",
    structure: [
      "State the model or hypotheses clearly.",
      "Substitute values into the correct distribution or test setup.",
      "Report the probability, p-value, or interval with sensible accuracy.",
      "Finish with a conclusion in context, not just a number.",
    ],
    mistakes: "Common misses are skipping hypotheses, mixing up tails, or giving calculator output without interpretation.",
  },
  "Calculus & Differential Equations": {
    start: "Write the relationship you are differentiating or integrating before simplifying.",
    structure: [
      "Define variables and equations from the context.",
      "Show each derivative, integral, or rearrangement step.",
      "Use initial conditions or constraints at the correct point.",
      "State the final value and what it means in the problem.",
    ],
    mistakes: "Most lost marks come from missing constants, weak algebra, or not linking the result back to the scenario.",
  },
  "Matrices & Markov Chains": {
    start: "Set up the matrix correctly before raising powers or finding eigenvalues.",
    structure: [
      "Write the transition, adjacency, or transformation matrix clearly.",
      "Show the key operation such as T^n, steady state, or characteristic equation.",
      "Use calculator output only after the setup is visible.",
      "Interpret long-term behaviour or the transformed result in words.",
    ],
    mistakes: "The usual trap is a wrong matrix orientation or giving an answer with no explanation of what the entries mean.",
  },
  "Vectors & 3D Geometry": {
    start: "Translate the geometry into vector equations first, then solve from those.",
    structure: [
      "Write position or direction vectors explicitly.",
      "Choose the correct tool: dot product, cross product, magnitude, or parametric form.",
      "Show the substitution into the formula.",
      "State the geometric meaning of the result such as angle, distance, or area.",
    ],
    mistakes: "Students often lose marks by skipping vector definitions or mixing scalar and vector notation.",
  },
  "Complex Numbers": {
    start: "Decide whether the question is easiest in Cartesian or polar form before calculating.",
    structure: [
      "Rewrite the number in the most useful form.",
      "Apply the transformation or theorem step by step.",
      "Simplify carefully and keep track of modulus and argument.",
      "Relate the answer back to the Argand diagram or model when needed.",
    ],
    mistakes: "A common issue is giving the right number form but not explaining the geometric transformation.",
  },
  "Graph Theory & Algorithms": {
    start: "Identify the network task first: shortest path, MST, Chinese postman, Voronoi, or walks.",
    structure: [
      "State the relevant graph rule or algorithm.",
      "Show the key edges, vertices, or matrix steps.",
      "Compute the total or final network result.",
      "Explain why the chosen path or structure is valid.",
    ],
    mistakes: "Marks are often lost by giving the final route without enough supporting steps.",
  },
  "Sequences, Series & Finance": {
    start: "Write the sequence type or finance model first, then define the variables.",
    structure: [
      "Identify AP, GP, or the TVM setup.",
      "Substitute into the correct formula or solver inputs.",
      "Show the value being solved for.",
      "Report the answer with units or financial meaning.",
    ],
    mistakes: "The big errors are mixing up term formulas with sum formulas or hiding the calculator setup.",
  },
  "Functions & Modelling": {
    start: "State the function or model before finding anything from it.",
    structure: [
      "Write the model equation clearly.",
      "Substitute the known information to find parameters.",
      "Use graphs or regression only with enough supporting evidence.",
      "Interpret the result in the context of the model.",
    ],
    mistakes: "Typical lost marks come from weak parameter setup or failing to comment on whether the model makes sense.",
  },
  "Trigonometry & Geometry": {
    start: "Draw or read the diagram carefully and label the known sides, angles, or bearings.",
    structure: [
      "Choose the right rule: sine, cosine, area, or bounds.",
      "Substitute carefully with the diagram values.",
      "Show the calculator step when needed.",
      "State the final angle, distance, area, or geometric conclusion clearly.",
    ],
    mistakes: "Many errors come from using the wrong rule or not checking whether the diagram information matches the formula.",
  },
};

export default function StudyPlan() {
  const [activeTab, setActiveTab] = useState("overview");
  const [expandedTopic, setExpandedTopic] = useState(null);
  const [expandedQuestion, setExpandedQuestion] = useState(null);
  const [highlightedQuestion, setHighlightedQuestion] = useState(null);
  const [expandedMarkscheme, setExpandedMarkscheme] = useState(null);
  const [expandedGuide, setExpandedGuide] = useState(null);
  const [checkedItems, setCheckedItems] = useState(() => {
    if (typeof window === "undefined") {
      return {};
    }
    try {
      return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    } catch {
      return {};
    }
  });
  const [selectedSubject, setSelectedSubject] = useState("all");

  const toggleCheck = (key) => {
    setCheckedItems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedItems));
  }, [checkedItems]);

  useEffect(() => {
    if (activeTab !== "archive" || !expandedQuestion) {
      return;
    }

    const element = document.getElementById(`question-${expandedQuestion}`);
    if (!element) {
      return;
    }

    element.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [activeTab, expandedQuestion, selectedSubject]);

  const completedCount = Object.values(checkedItems).filter(Boolean).length;
  const totalTasks = weekPlan.reduce((acc, w) => acc + w.focus.length, 0);
  const archiveYears = examArchive.years.map((item) => item.year);
  const archiveSubjects = examArchive.hotspotTopics.map((item) => item.topic);
  const papersWithPrimarySubject = examArchive.papers.map((paper) => ({
    ...paper,
    primarySubject: paper.topTopics.find((topic) => topic !== "Mixed / Other") || "Mixed / Other",
  }));
  const visiblePapers =
    selectedSubject === "all"
      ? papersWithPrimarySubject
      : papersWithPrimarySubject.filter((paper) => paper.primarySubject === selectedSubject);
  const groupedPapers = visiblePapers.reduce((acc, paper) => {
    const key = paper.primarySubject;
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(paper);
    return acc;
  }, {});
  const orderedSubjects =
    selectedSubject === "all"
      ? archiveSubjects.filter((topic) => groupedPapers[topic]?.length)
      : [selectedSubject];
  const totalArchiveQuestions = examArchive.papers.reduce((acc, paper) => acc + paper.questionCount, 0);
  const totalSubtopics = topicData.reduce((acc, topic) => acc + topic.subtopics.length, 0);
  const completedTopics = topicData.filter((topic) => checkedItems[`topic-${topic.id}`]).length;
  const completedSubtopics = topicData.reduce(
    (acc, topic) => acc + topic.subtopics.filter((sub, index) => checkedItems[`subtopic-${topic.id}-${index}`]).length,
    0
  );
  const completedArchiveQuestions = examArchive.papers.reduce(
    (acc, paper) => acc + paper.questions.filter((question) => checkedItems[`question-${question.id}`]).length,
    0
  );

  const jumpToPaperReference = (reference) => {
    const match = reference.match(/^P(\d)\s+(TZ\d)\s+Q(\d+)$/i);
    if (!match) {
      return;
    }

    const [, paperNumber, tz, questionNumber] = match;
    const targetPaper = examArchive.papers.find(
      (paper) =>
        paper.year === LEGACY_REFERENCE_YEAR &&
        paper.session === LEGACY_REFERENCE_SESSION &&
        paper.paper === paperNumber &&
        paper.tz.toUpperCase() === tz.toUpperCase()
    );

    if (!targetPaper) {
      return;
    }

    const targetQuestion = targetPaper.questions.find((question) => question.number === Number(questionNumber));
    if (!targetQuestion) {
      return;
    }

    setSelectedSubject("all");
    setActiveTab("archive");
    setExpandedQuestion(targetQuestion.id);
    setHighlightedQuestion(targetQuestion.id);
  };

  return (
    <div style={{ fontFamily: "'Crimson Pro', Georgia, serif", background: "#0f0f0f", color: "#e8e4df", minHeight: "100vh", padding: "0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Crimson+Pro:wght@300;400;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1a1a1a; }
        ::-webkit-scrollbar-thumb { background: #444; border-radius: 3px; }
        .tab-btn { background: none; border: none; color: #888; font-family: 'JetBrains Mono', monospace; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; padding: 12px 20px; cursor: pointer; border-bottom: 2px solid transparent; transition: all 0.3s; }
        .tab-btn:hover { color: #e8e4df; }
        .tab-btn.active { color: #f59e0b; border-bottom-color: #f59e0b; }
        .topic-card { background: #1a1a1a; border-radius: 8px; padding: 20px; cursor: pointer; transition: all 0.3s; border: 1px solid #2a2a2a; }
        .topic-card:hover { border-color: #444; transform: translateY(-2px); }
        .subtopic-row { padding: 12px 16px; border-left: 3px solid #333; margin: 8px 0; background: #111; border-radius: 0 6px 6px 0; }
        .week-card { background: #1a1a1a; border-radius: 8px; padding: 20px; border: 1px solid #2a2a2a; margin-bottom: 16px; }
        .pattern-card { background: #1a1a1a; border-radius: 8px; padding: 16px 20px; border: 1px solid #2a2a2a; margin-bottom: 12px; }
        .check-btn { width: 20px; height: 20px; border-radius: 4px; border: 2px solid #555; background: none; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #22c55e; font-size: 14px; flex-shrink: 0; transition: all 0.2s; }
        .check-btn.checked { background: #22c55e22; border-color: #22c55e; }
        .priority-badge { font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 1px; padding: 3px 8px; border-radius: 4px; font-weight: 500; }
        .progress-bar { height: 4px; background: #2a2a2a; border-radius: 2px; overflow: hidden; }
        .progress-fill { height: 100%; background: linear-gradient(90deg, #f59e0b, #22c55e); border-radius: 2px; transition: width 0.5s; }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .archive-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
        .archive-stat { background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 8px; padding: 18px; }
        .filter-btn { background: none; border: 1px solid #333; color: #999; border-radius: 999px; padding: 8px 12px; cursor: pointer; font-size: 12px; transition: all 0.2s; }
        .filter-btn.active { border-color: #f59e0b; color: #f59e0b; background: #f59e0b11; }
        .text-btn { background: none; border: none; color: #f59e0b; padding: 0; cursor: pointer; font: inherit; }
        .paper-link { background: #222; border: 1px solid transparent; color: #aaa; border-radius: 3px; cursor: pointer; }
        .paper-link:hover { border-color: #f59e0b66; color: #f59e0b; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(180deg, #1a1a1a 0%, #0f0f0f 100%)", borderBottom: "1px solid #2a2a2a", padding: "40px 24px 0" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 4 }}>
            <span className="mono" style={{ color: "#f59e0b", fontSize: 11, letterSpacing: 3 }}>IB MATHEMATICS</span>
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 300, letterSpacing: -1, marginBottom: 8 }}>
            AI HL Study Plan
          </h1>
          <p style={{ color: "#888", fontSize: 15, marginBottom: 24, maxWidth: 600 }}>
            Interactive AI HL revision dashboard with topic priorities, weekly planning, and a paper archive mined from local past papers.
          </p>

          {/* Progress */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span className="mono" style={{ fontSize: 11, color: "#888" }}>STUDY PROGRESS</span>
              <span className="mono" style={{ fontSize: 11, color: "#f59e0b" }}>{completedCount}/{totalTasks} tasks</span>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${totalTasks > 0 ? (completedCount / totalTasks) * 100 : 0}%` }} />
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, borderBottom: "1px solid #2a2a2a", marginBottom: 0, marginLeft: -24, marginRight: -24, paddingLeft: 24 }}>
            {[
              { id: "overview", label: "Topic Analysis" },
              { id: "patterns", label: "Exam Patterns" },
              { id: "weekly", label: "8-Week Plan" },
              { id: "archive", label: "Paper Archive" },
              { id: "tips", label: "Exam Strategy" },
            ].map((t) => (
              <button key={t.id} className={`tab-btn ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "24px 24px 60px" }}>

        {/* TOPIC ANALYSIS */}
        {activeTab === "overview" && (
          <div>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>
              9 topic areas ranked by exam frequency. Click any topic to see subtopics, exact paper references, study tips, and mark items complete as you go.
            </p>
            <div className="archive-grid" style={{ marginBottom: 20 }}>
              <div className="archive-stat">
                <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>TOPICS DONE</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{completedTopics}/{topicData.length}</div>
              </div>
              <div className="archive-stat">
                <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>SUBTOPICS DONE</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{completedSubtopics}/{totalSubtopics}</div>
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {topicData.map((topic) => (
                <div key={topic.id}>
                  <div
                    className="topic-card"
                    style={{ borderLeftColor: topic.color, borderLeftWidth: 3 }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
                      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", flex: 1 }}>
                        <button
                          className={`check-btn ${checkedItems[`topic-${topic.id}`] ? "checked" : ""}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleCheck(`topic-${topic.id}`);
                          }}
                        >
                          {checkedItems[`topic-${topic.id}`] ? "✓" : ""}
                        </button>
                        <div onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)} style={{ flex: 1 }}>
                        <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>{topic.name}</h3>
                        <span className="mono" style={{ fontSize: 11, color: "#888" }}>{topic.frequency}</span>
                        </div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <span
                          className="priority-badge"
                          style={{
                            background: topic.priority === "CRITICAL" ? "#dc262622" : topic.priority === "HIGH" ? "#f59e0b22" : "#22c55e22",
                            color: topic.priority === "CRITICAL" ? "#ef4444" : topic.priority === "HIGH" ? "#f59e0b" : "#22c55e",
                          }}
                        >
                          {topic.priority}
                        </span>
                        <div className="mono" style={{ fontSize: 11, color: "#666", marginTop: 4 }}>{topic.marks}</div>
                      </div>
                    </div>
                    <div onClick={() => setExpandedTopic(expandedTopic === topic.id ? null : topic.id)} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ fontSize: 12, color: "#666" }}>{topic.subtopics.length} subtopics</span>
                      <span style={{ color: "#555", fontSize: 12 }}>{expandedTopic === topic.id ? "▲" : "▼"}</span>
                    </div>
                  </div>

                  {expandedTopic === topic.id && (
                    <div style={{ padding: "8px 0 8px 12px" }}>
                      {topic.subtopics.map((sub, i) => (
                        <div key={i} className="subtopic-row" style={{ borderLeftColor: topic.color }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 6 }}>
                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                              <button className={`check-btn ${checkedItems[`subtopic-${topic.id}-${i}`] ? "checked" : ""}`} onClick={() => toggleCheck(`subtopic-${topic.id}-${i}`)}>
                                {checkedItems[`subtopic-${topic.id}-${i}`] ? "✓" : ""}
                              </button>
                              <span style={{ fontWeight: 600, fontSize: 15, textDecoration: checkedItems[`subtopic-${topic.id}-${i}`] ? "line-through" : "none", color: checkedItems[`subtopic-${topic.id}-${i}`] ? "#666" : "#e8e4df" }}>
                                {sub.name}
                              </span>
                            </div>
                          </div>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
                            {sub.papers.map((p, j) => (
                              <button
                                key={j}
                                type="button"
                                className="mono paper-link"
                                onClick={() => jumpToPaperReference(p)}
                                style={{ fontSize: 10, padding: "2px 6px" }}
                                title="Open this question in Paper Archive"
                              >
                                {p}
                              </button>
                            ))}
                          </div>
                          <p style={{ fontSize: 13, color: "#999", lineHeight: 1.5 }}>💡 {sub.tips}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PATTERNS */}
        {activeTab === "patterns" && (
          <div>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>
              Recurring patterns discovered across all 5 papers. These are near-guarantees for what you'll see on exam day.
            </p>
            {patterns.map((p, i) => (
              <div key={i} className="pattern-card">
                <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
                  <span style={{ fontSize: 20, lineHeight: 1 }}>{p.icon}</span>
                  <div>
                    <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 6 }}>{p.pattern}</h4>
                    <p style={{ fontSize: 13, color: "#999", lineHeight: 1.6 }}>{p.detail}</p>
                  </div>
                </div>
              </div>
            ))}

            <div style={{ marginTop: 24, background: "#1a1a1a", borderRadius: 8, padding: 20, border: "1px solid #2a2a2a" }}>
              <h4 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12, color: "#f59e0b" }}>Mark Distribution by Topic (approx.)</h4>
              {[
                { topic: "Statistics & Probability", pct: 25 },
                { topic: "Calculus & DEs", pct: 22 },
                { topic: "Matrices & Markov", pct: 15 },
                { topic: "Vectors", pct: 12 },
                { topic: "Complex Numbers", pct: 8 },
                { topic: "Graph Theory", pct: 7 },
                { topic: "Sequences & Finance", pct: 6 },
                { topic: "Functions & Trig", pct: 5 },
              ].map((item, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                    <span style={{ fontSize: 13 }}>{item.topic}</span>
                    <span className="mono" style={{ fontSize: 11, color: "#888" }}>{item.pct}%</span>
                  </div>
                  <div style={{ height: 6, background: "#2a2a2a", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", width: `${item.pct}%`, background: `hsl(${40 + i * 30}, 70%, 50%)`, borderRadius: 3 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WEEKLY PLAN */}
        {activeTab === "weekly" && (
          <div>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>
              8-week study plan prioritized by exam frequency. Check off topics as you complete them. ~70 hours total.
            </p>
            {weekPlan.map((week, wi) => (
              <div key={wi} className="week-card">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                  <div>
                    <span className="mono" style={{ fontSize: 10, color: "#f59e0b", letterSpacing: 2 }}>WEEK {week.week}</span>
                    <h3 style={{ fontSize: 17, fontWeight: 600, marginTop: 2 }}>{week.title}</h3>
                  </div>
                  <span className="mono" style={{ fontSize: 11, color: "#666", background: "#222", padding: "3px 8px", borderRadius: 4 }}>
                    {week.hours}h
                  </span>
                </div>

                <div style={{ marginBottom: 12 }}>
                  {week.focus.map((f, fi) => {
                    const key = `w${wi}-f${fi}`;
                    return (
                      <div key={fi} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                        <button className={`check-btn ${checkedItems[key] ? "checked" : ""}`} onClick={() => toggleCheck(key)}>
                          {checkedItems[key] ? "✓" : ""}
                        </button>
                        <span style={{ fontSize: 14, textDecoration: checkedItems[key] ? "line-through" : "none", color: checkedItems[key] ? "#555" : "#e8e4df" }}>
                          {f}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div style={{ background: "#111", borderRadius: 6, padding: "10px 14px" }}>
                  <span className="mono" style={{ fontSize: 10, color: "#888", letterSpacing: 1 }}>PRACTICE QUESTIONS</span>
                  <p className="mono" style={{ fontSize: 12, color: "#aaa", marginTop: 4, lineHeight: 1.6 }}>{week.practice}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PAPER ARCHIVE */}
        {activeTab === "archive" && (
          <div>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>
              Local archive scan of {examArchive.paperCount} papers across {archiveYears.length} years. Topic tags are heuristic, so treat them as a fast revision guide rather than a perfect classification.
            </p>

            <div className="archive-grid" style={{ marginBottom: 18 }}>
              <div className="archive-stat">
                <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>TOTAL PAPERS</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{examArchive.paperCount}</div>
              </div>
              <div className="archive-stat">
                <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>TOTAL QUESTIONS</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{totalArchiveQuestions}</div>
              </div>
              <div className="archive-stat">
                <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>QUESTIONS DONE</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{completedArchiveQuestions}/{totalArchiveQuestions}</div>
              </div>
              <div className="archive-stat">
                <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 6 }}>YEARS COVERED</div>
                <div style={{ fontSize: 28, fontWeight: 600 }}>{archiveYears[0]}-{archiveYears[archiveYears.length - 1]}</div>
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 10 }}>HOTSPOT TOPICS</div>
              {examArchive.hotspotTopics.map((item, index) => (
                <div key={item.topic} style={{ marginBottom: 10 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ fontSize: 13 }}>{item.topic}</span>
                    <span className="mono" style={{ fontSize: 11, color: "#888" }}>
                      {item.questionCount} questions · {item.paperCount} papers
                    </span>
                  </div>
                  <div style={{ height: 6, background: "#2a2a2a", borderRadius: 3, overflow: "hidden" }}>
                    <div
                      style={{
                        height: "100%",
                        width: `${(item.paperCount / examArchive.paperCount) * 100}%`,
                        background: `hsl(${35 + index * 22}, 75%, 52%)`,
                        borderRadius: 3,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginBottom: 24 }}>
              <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 10 }}>YEARLY SNAPSHOT</div>
              <div className="archive-grid">
                {examArchive.years.map((year) => (
                  <div key={year.year} className="archive-stat">
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                      <h3 style={{ fontSize: 18, fontWeight: 600 }}>{year.year}</h3>
                      <span className="mono" style={{ fontSize: 11, color: "#666" }}>{year.paperCount} papers</span>
                    </div>
                    <p style={{ fontSize: 13, color: "#999", marginBottom: 8 }}>{year.questionCount} questions tagged</p>
                    <div className="mono" style={{ fontSize: 10, color: "#666", marginBottom: 8 }}>
                      {Object.entries(year.sessions).map(([session, count]) => `${session}: ${count}`).join(" · ")}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {year.topTopics.map((topic) => (
                        <span key={topic} className="mono" style={{ fontSize: 10, background: "#222", padding: "3px 6px", borderRadius: 3, color: "#aaa" }}>
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div className="mono" style={{ fontSize: 11, color: "#888", marginBottom: 10 }}>BROWSE BY SUBJECT</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <button className={`filter-btn ${selectedSubject === "all" ? "active" : ""}`} onClick={() => setSelectedSubject("all")}>
                  All Subjects
                </button>
                {archiveSubjects.map((subject) => (
                  <button key={subject} className={`filter-btn ${selectedSubject === subject ? "active" : ""}`} onClick={() => setSelectedSubject(subject)}>
                    {subject}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {orderedSubjects.map((subject) => (
                <div key={subject}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
                    <h3 style={{ fontSize: 18, fontWeight: 600 }}>{subject}</h3>
                    <span className="mono" style={{ fontSize: 11, color: "#666" }}>{groupedPapers[subject]?.length || 0} papers</span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    {(groupedPapers[subject] || []).map((paper) => (
                <div key={paper.fileName} className="week-card" style={{ marginBottom: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, marginBottom: 10 }}>
                    <div>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{paper.label}</h3>
                      <div className="mono" style={{ fontSize: 11, color: "#666", marginTop: 4 }}>
                        {paper.questionCount} questions · {paper.pageCount} pages
                      </div>
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "flex-end" }}>
                      {paper.topTopics.map((topic) => (
                        <span key={topic} className="mono" style={{ fontSize: 10, background: "#222", padding: "3px 6px", borderRadius: 3, color: "#aaa" }}>
                          {topic}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {paper.questions.map((question) => (
                      <div
                        key={question.id}
                        id={`question-${question.id}`}
                        style={{
                          background: highlightedQuestion === question.id ? "#1d1608" : "#111",
                          borderRadius: 6,
                          padding: "10px 12px",
                          borderLeft: `3px solid ${highlightedQuestion === question.id ? "#f59e0b" : "#333"}`,
                        }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
                          <div style={{ display: "flex", gap: 10, alignItems: "flex-start", flex: 1 }}>
                            <button className={`check-btn ${checkedItems[`question-${question.id}`] ? "checked" : ""}`} onClick={() => toggleCheck(`question-${question.id}`)}>
                              {checkedItems[`question-${question.id}`] ? "✓" : ""}
                            </button>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, marginBottom: 4 }}>
                                <span style={{ fontWeight: 600, fontSize: 13, textDecoration: checkedItems[`question-${question.id}`] ? "line-through" : "none", color: checkedItems[`question-${question.id}`] ? "#666" : "#e8e4df" }}>
                                  Question {question.number}
                                </span>
                                <span className="mono" style={{ fontSize: 10, color: question.confidence > 1 ? "#f59e0b" : "#666" }}>
                                  {question.topic}
                                </span>
                              </div>
                              <p style={{ fontSize: 12, color: "#888", lineHeight: 1.5, marginBottom: 6 }}>{question.preview}...</p>
                              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                                <button className="text-btn" onClick={() => setExpandedQuestion(expandedQuestion === question.id ? null : question.id)}>
                                  {expandedQuestion === question.id ? "Hide full question" : "Show full question"}
                                </button>
                                {question.markscheme && (
                                  <button className="text-btn" onClick={() => setExpandedMarkscheme(expandedMarkscheme === question.id ? null : question.id)}>
                                    {expandedMarkscheme === question.id ? "Hide markscheme" : "Show markscheme"}
                                  </button>
                                )}
                                {topicStudyGuides[question.topic] && (
                                  <button className="text-btn" onClick={() => setExpandedGuide(expandedGuide === question.id ? null : question.id)}>
                                    {expandedGuide === question.id ? "Hide how to answer" : "How to answer"}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                        {expandedQuestion === question.id && (
                          <div style={{ background: "#171717", borderRadius: 6, padding: "12px 14px", marginTop: 8 }}>
                            <p style={{ fontSize: 12, color: "#b8b8b8", lineHeight: 1.7 }}>{question.text}</p>
                          </div>
                        )}
                        {expandedMarkscheme === question.id && question.markscheme && (
                          <div style={{ background: "#131915", borderRadius: 6, padding: "12px 14px", marginTop: 8, borderLeft: "3px solid #22c55e" }}>
                            <div className="mono" style={{ fontSize: 10, color: "#7dd3a6", marginBottom: 8, letterSpacing: 1 }}>MARKSCHEME</div>
                            <p style={{ fontSize: 12, color: "#c3d6c8", lineHeight: 1.7 }}>{question.markscheme.text}</p>
                          </div>
                        )}
                        {expandedGuide === question.id && topicStudyGuides[question.topic] && (
                          <div style={{ background: "#181410", borderRadius: 6, padding: "12px 14px", marginTop: 8, borderLeft: "3px solid #f59e0b" }}>
                            <div className="mono" style={{ fontSize: 10, color: "#fbbf24", marginBottom: 8, letterSpacing: 1 }}>HOW TO ANSWER</div>
                            <p style={{ fontSize: 12, color: "#d8c9b8", lineHeight: 1.7, marginBottom: 10 }}>
                              {topicStudyGuides[question.topic].start}
                            </p>
                            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 10 }}>
                              {topicStudyGuides[question.topic].structure.map((step) => (
                                <div key={step} style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                                  <span style={{ color: "#f59e0b", fontSize: 12 }}>•</span>
                                  <span style={{ fontSize: 12, color: "#d8c9b8", lineHeight: 1.6 }}>{step}</span>
                                </div>
                              ))}
                            </div>
                            <p style={{ fontSize: 12, color: "#bda88d", lineHeight: 1.6 }}>
                              <strong>Watch out:</strong> {topicStudyGuides[question.topic].mistakes}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXAM STRATEGY */}
        {activeTab === "tips" && (
          <div>
            <p style={{ color: "#888", fontSize: 14, marginBottom: 20 }}>
              Strategies derived from analyzing the structure and mark allocation of all 5 papers.
            </p>

            {[
              {
                title: "Paper 1 Strategy (2 hours, 110 marks)",
                tips: [
                  "17 questions (TZ1) or 16 questions (TZ2) — average ~7 minutes per question",
                  "Questions 1-6 are generally easier (4-8 marks each). Aim to complete these in ~35 min",
                  "Graph theory questions are ONLY on Paper 1 — know Voronoi, Prim's, Chinese Postman",
                  "Later questions (Q12+) are harder but worth similar marks — don't spend too long on any one",
                  "Complex number and DE questions tend to be in the second half",
                ],
              },
              {
                title: "Paper 2 Strategy (2 hours, 110 marks)",
                tips: [
                  "Only 7 questions — average ~17 minutes each, but Q1 is easier, Q6-7 are harder",
                  "Q1 is ALWAYS the most accessible (finance or trig) — start here and secure 15-19 marks",
                  "Markov chain question is GUARANTEED — practice eigenvalue diagonalization until automatic",
                  "Coupled DEs question is GUARANTEED as Q7 (~17 marks) — know Euler's method cold",
                  "Statistics long question combines multiple concepts (normal + chi-squared + conclusions)",
                ],
              },
              {
                title: "Paper 3 Strategy (1 hour, 55 marks)",
                tips: [
                  "Only 2 questions, each ~27 marks — deep, multi-step problem-solving",
                  "Each question builds: early parts give results you use in later parts",
                  "If stuck on part (c), use the GIVEN result to continue to part (d)",
                  "One question is typically modelling + pure math, the other is statistics-heavy",
                  "Practice reading long question stems quickly and identifying what's being asked",
                ],
              },
              {
                title: "General GDC Tips",
                tips: [
                  "Know your TVM solver for finance questions — saves 5+ minutes",
                  "Use matrix functions for eigenvalues, M^n, and system solving",
                  "Poisson/Normal CDF functions for hypothesis testing — practice before exam",
                  "Store intermediate results in variables to avoid rounding errors",
                  "Sketch GDC graphs in your answer when the question says 'using your GDC'",
                ],
              },
              {
                title: "High-Value Study Resources",
                tips: [
                  "mrmacmaths.com — topic-by-topic notes with practice problems (the site you shared)",
                  "Formula booklet — memorize WHERE things are, not the formulas themselves",
                  "Past papers — do at least 3 full timed papers before the exam",
                  "Focus 60% of study time on CRITICAL topics (Stats, Calculus/DEs, Matrices)",
                  "For each wrong answer, write a '1-line lesson' — review these before the exam",
                ],
              },
            ].map((section, i) => (
              <div key={i} className="week-card">
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: "#f59e0b" }}>{section.title}</h3>
                {section.tips.map((tip, j) => (
                  <div key={j} style={{ display: "flex", gap: 10, marginBottom: 8, alignItems: "flex-start" }}>
                    <span style={{ color: "#555", fontSize: 14, lineHeight: 1.6, flexShrink: 0 }}>→</span>
                    <p style={{ fontSize: 14, color: "#bbb", lineHeight: 1.6 }}>{tip}</p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
