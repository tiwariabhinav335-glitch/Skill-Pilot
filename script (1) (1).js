/* ===== SkillPilot script (vanilla JavaScript) =====
   The website asks the FastAPI backend for skills, careers, jobs, gaps,
   recommendations and the roadmap. This file only draws the results.
   Sections: 1 Settings · 2 Local data · 3 Helpers · 4 Talking to the backend ·
   5 Theme and navigation · 6 Resume upload · 7 Analysis · 8 Screens · 9 Roadmap ·
   10 History and profile · 11 Buttons and start-up · 12 Login, sign up, logout */

/* ---------- 1. Settings ---------- */

// Normally the page is served by the backend itself (any port), so we use relative URLs.
// If the backend is not reachable (or the page was opened by double-clicking index.html),
// the website switches to "demo mode": the same analysis runs inside the browser
// using local_engine.js. Demo data is saved in this browser only.
const API_BASE = location.port === "5500" ? "http://127.0.0.1:8000" : "";
let localMode = location.protocol === "file:";

const STORE_PREFIX = "skillpilot-demo";    // saved progress is kept separately for every user
const TOKEN_KEY = "skillpilot-token";      // the login token (the password is never stored)
const FLASH_KEY = "skillpilot-flash";      // one message to show after a page reload (for example "Logged out")
const THEME_KEY = "skillpilot-theme";
const MAX_FILE = 5 * 1024 * 1024;        // roadmap proof files: 5 MB
const MAX_RESUME_FILE = 1024 * 1024;     // resume .txt file: 1 MB
const MIN_RESUME_CHARS = 50;

/* ---------- 2. Local data (text only: the sample resume and interview questions) ---------- */

const SAMPLE_RESUME = `Alex Johnson
alex.johnson@example.com | +91 98765 43210
github.com/alexjohnson | linkedin.com/in/alexjohnson

Summary
Computer science student who enjoys working with data and wants to become an AI Engineer.

Education
BCA, Sample University, 2022 to 2025

Skills
Python, NumPy, Pandas, SQL, Git, Excel

Projects
Student Marks Analyzer: Python and Pandas script that cleans exam data and reports class averages.
Library Database: SQL database design for a college library, with queries for overdue books.
Portfolio on GitHub: All projects are published with notes and version history in Git.`;

// One interview question and hint per skill
const interviewQ = {
  "Python": ["What is the difference between a list and a tuple in Python?", "Think about mutability and when each one fits."],
  "NumPy": ["Why is a NumPy array faster than a Python list for math?", "Think about fixed data types and vectorized operations."],
  "Pandas": ["How would you find and fill missing values in a DataFrame?", "Look at isna(), fillna(), and dropna()."],
  "SQL": ["What is the difference between INNER JOIN and LEFT JOIN?", "Think about which rows are kept when there is no match."],
  "Git": ["What is the difference between git merge and git rebase?", "One keeps history as it happened, the other rewrites it into a line."],
  "Statistics": ["When is the median a better summary than the mean?", "Think about outliers."],
  "Machine Learning": ["What is overfitting and how can you reduce it?", "The model memorizes training data. Consider more data, simpler models, and validation."],
  "Deep Learning": ["What does an activation function do in a neural network?", "It adds non-linearity so the network can learn complex patterns."],
  "Model Deployment": ["How would you make a trained model available to other people?", "Think about saving the model and wrapping it in an API."],
  "scikit-learn": ["Why do we split data into training and test sets?", "To check how the model performs on data it has not seen."],
  "Data Visualization": ["How do you choose between a bar chart and a line chart?", "Compare categories versus change over time."],
  "Excel": ["What does VLOOKUP do, and what is one limitation?", "It looks up a value in the first column of a range."],
  "HTML": ["Why use semantic elements like section instead of div?", "Meaning for accessibility and search engines."],
  "CSS": ["What is the difference between Flexbox and Grid?", "One-dimensional versus two-dimensional layout."],
  "JavaScript": ["What is the difference between let, const, and var?", "Think about scope and reassignment."],
  "Responsive Design": ["How do media queries make a site responsive?", "They apply styles based on screen width."],
  "React": ["What is state in a React component?", "Data that changes over time and triggers a new render."],
  "REST APIs": ["What do GET and POST requests do?", "Reading data versus sending new data."],
  "Testing": ["What is a unit test and why write one?", "It checks one small piece of code and catches bugs early."]
};

/* ---------- App state (everything the screens draw from) ---------- */

const state = {
  text: "",          // resume text
  filename: "",      // name of the uploaded .txt file (if any)
  resumeId: null,    // id of the resume saved by the backend
  user: null,        // the logged-in account: { id, name, email }
  analysis: null,    // the latest result of POST /api/analysis/full
  jobs: [],          // sample jobs with your match %
  demand: null,      // how often each skill appears in the sample jobs
  careers: [],       // careers from GET /api/careers
  subs: {},          // roadmap submissions: { stepId: { name, size, note, date } }
  practised: {}      // interview questions marked as practised: { skill: true }
};

/* ---------- 3. Helpers ---------- */

const $ = (id) => document.getElementById(id);
const isReady = () => !!state.analysis;     // pages unlock when an analysis exists

// Escape text before putting it into HTML (names, notes and file names come from the user)
function esc(t) {
  return String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Turn a list of names into <li> chips
function chips(list, cls) {
  return list.map((s) => `<li class="${cls || ""}">${esc(s)}</li>`).join("");
}

const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

// A pop-up message (success, error or info)
function toast(message, type) {
  const box = $("toasts");
  while (box.children.length >= 4) box.firstChild.remove();
  const el = document.createElement("div");
  el.className = "toast " + (type || "info");
  el.innerHTML = `<span>${esc(message)}</span><button type="button" aria-label="Dismiss message">×</button>`;
  el.querySelector("button").addEventListener("click", () => el.remove());
  box.appendChild(el);
  setTimeout(() => el.remove(), type === "error" ? 8000 : 4500);
}

// Message under the Scan button. kind: "ok", "err" or "info"
function setScanMsg(text, kind) {
  const el = $("scanMsg");
  el.textContent = text;
  el.className = "inline-msg " + (kind || "info");
}

// Progress bar on the upload page
function showProgress(pct, label, busy) {
  $("progressWrap").hidden = false;
  const bar = document.querySelector("#progressWrap .progress");
  bar.setAttribute("aria-valuenow", String(pct));
  bar.classList.toggle("busy", !!busy);
  $("progressBar").style.width = pct + "%";
  $("progressLabel").textContent = label;
}
const hideProgress = () => { $("progressWrap").hidden = true; };

// Saved progress is kept per user, so two people sharing a browser never see each other's data
const storeKey = () => STORE_PREFIX + ":" + (localMode ? "local" : "api") + ":" + (state.user ? state.user.id : "anon");

// Save progress in the browser (ignored if the browser blocks storage)
function save() {
  if (!state.user) return;
  try {
    localStorage.setItem(storeKey(), JSON.stringify({
      text: state.text, filename: state.filename, resumeId: state.resumeId,
      target: $("careerSelect").value, subs: state.subs, practised: state.practised
    }));
  } catch (e) { /* storage not available, the demo still works */ }
}

function readSaved() {
  try { return JSON.parse(localStorage.getItem(storeKey())); } catch (e) { return null; }
}

/* ---------- 4. Talking to the backend ---------- */

class ApiError extends Error {
  constructor(message, status) { super(message); this.status = status; }
}

// Turn the backend's error JSON into one readable sentence
function errorText(data, status) {
  if (data && typeof data.detail === "string") return data.detail;
  if (data && Array.isArray(data.detail) && data.detail.length) {
    const first = data.detail[0];
    const field = Array.isArray(first.loc) ? first.loc[first.loc.length - 1] : "input";
    return `Please check "${field}": ${first.msg}.`;
  }
  return `Something went wrong (error ${status}). Please try again.`;
}

// Show whether the backend is reachable (sidebar light and red banner)
// state: true = backend connected, false = not running, "local" = built-in demo mode
function setBackend(state) {
  const el = $("backendStatus");
  el.dataset.state = state === "local" ? "local" : state ? "ok" : "down";
  el.querySelector("span").textContent = state === "local" ? "Demo mode (works offline)" : state ? "Backend connected" : "Backend not running";
  $("offlineBanner").hidden = state !== false;
}

/* The login token. It is a random string the backend gave us after a successful login.
   "Remember me" keeps it in localStorage (30 days); otherwise it lives in sessionStorage
   and disappears when the tab is closed. The password itself is never stored anywhere. */
const auth = { token: null };
const tokenKey = () => TOKEN_KEY + ":" + (localMode ? "local" : "api");

function loadToken() {
  try { auth.token = sessionStorage.getItem(tokenKey()) || localStorage.getItem(tokenKey()); } catch (e) { auth.token = null; }
  return auth.token;
}
function storeToken(token, remember) {
  auth.token = token;
  try {
    sessionStorage.removeItem(tokenKey());
    localStorage.removeItem(tokenKey());
    (remember ? localStorage : sessionStorage).setItem(tokenKey(), token);
  } catch (e) { /* storage blocked: the login lasts until the page is reloaded */ }
}
function clearToken() {
  auth.token = null;
  try { sessionStorage.removeItem(tokenKey()); localStorage.removeItem(tokenKey()); } catch (e) { /* ignore */ }
}
function setFlash(message, type) {
  try { sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message: message, type: type })); } catch (e) { /* ignore */ }
}
function takeFlash() {
  try {
    const f = JSON.parse(sessionStorage.getItem(FLASH_KEY));
    sessionStorage.removeItem(FLASH_KEY);
    return f;
  } catch (e) { return null; }
}

// These account requests work without being logged in
const AUTH_PUBLIC = /^\/auth\/(signup|login|forgot|reset)$/;

// If the server says "401" while the app is open, the session has ended: go back to the login page
let expiring = false;
function sessionExpired() {
  if (expiring || !state.user) return;
  expiring = true;
  clearToken();
  setFlash("Your session has expired. Please log in again.", "error");
  location.reload();
}
const endsSession = (path, status) => status === 401 && !AUTH_PUBLIC.test(path) && path !== "/auth/me" && path !== "/auth/logout";

// One function for every data request. Returns the JSON or throws an ApiError.
async function api(path, options) {
  const opts = options || {};
  const headers = { "Content-Type": "application/json" };
  if (auth.token) headers["Authorization"] = "Bearer " + auth.token;
  if (!localMode) {
    let res;
    try {
      res = await fetch(API_BASE + "/api" + path, {
        method: opts.method || "GET",
        headers: headers,
        body: opts.body ? JSON.stringify(opts.body) : undefined
      });
    } catch (e) {
      if (typeof LocalEngine === "undefined") {
        setBackend(false);
        throw new ApiError("Cannot reach the SkillPilot backend. Start it with: uvicorn app.main:app --reload", 0);
      }
      enterDemoMode();                       // no backend: use the built-in engine instead
    }
    if (!localMode) {
      let data = null;
      try { data = await res.json(); } catch (e) { /* no JSON body */ }
      if (data !== null) setBackend(true);   // only SkillPilot answers with JSON
      if (endsSession(path, res.status)) sessionExpired();
      if (!res.ok) throw new ApiError(errorText(data, res.status), res.status);
      return data;
    }
  }
  // Demo mode: the same requests are answered inside the browser (see local_engine.js)
  setBackend("local");
  try {
    const method = opts.method || "GET";
    if (path.indexOf("/auth/") === 0) return await LocalEngine.authCall(path, method, opts.body || null, auth.token);
    return LocalEngine.handle(path, method, opts.body || null, auth.token);
  } catch (e) {
    if (endsSession(path, e.status)) sessionExpired();
    throw new ApiError(e.message, e.status || 400);
  }
}

let demoAnnounced = false;
function enterDemoMode() {
  localMode = true;
  setBackend("local");
  if (!demoAnnounced) {
    demoAnnounced = true;
    toast("Demo mode: no backend found, so everything runs inside your browser. Accounts here are for demonstration only.", "info");
  }
}

/* ---------- 5. Theme and navigation ---------- */

function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("themeBtn").textContent = dark ? "Light mode" : "Dark mode";
  $("themeBtn").setAttribute("aria-pressed", String(dark));
  try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) { /* ignore */ }
}
$("themeBtn").addEventListener("click", () => setTheme(document.documentElement.dataset.theme !== "dark"));

const sidebar = $("sidebar");
const menuBtn = $("menuBtn");

function setMenu(open) {
  sidebar.classList.toggle("open", open);
  document.body.classList.toggle("menu-open", open);      // moves the button beside the menu (see style.css)
  menuBtn.textContent = open ? "✕" : "☰";
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
}
const closeMenu = () => setMenu(false);

// Show one page and highlight its nav item. Locked until a resume is scanned.
function showPage(id, moveFocus) {
  if (!isReady() && id !== "start") {
    id = "start";
    setScanMsg("Add your resume and scan it first. The other pages unlock after the scan.", "info");
  }
  document.querySelectorAll(".page").forEach((p) => p.classList.toggle("active", p.id === id));
  document.querySelectorAll(".nav-item").forEach((n) => {
    const on = n.dataset.target === id;
    n.classList.toggle("active", on);
    if (on) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current");
  });
  closeMenu();
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (moveFocus !== false) {                 // move keyboard focus to the new page heading
    const h = document.querySelector("#" + id + " h1");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
}

document.querySelectorAll(".nav-item").forEach((btn) => btn.addEventListener("click", () => showPage(btn.dataset.target)));
document.querySelectorAll("[data-go]").forEach((btn) => btn.addEventListener("click", () => showPage(btn.dataset.go)));
menuBtn.addEventListener("click", () => setMenu(!sidebar.classList.contains("open")));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

// Mark every page except "Upload Resume" as locked until the scan is done
function updateLocks() {
  document.querySelectorAll(".nav-item").forEach((n) => {
    const locked = !isReady() && n.dataset.target !== "start";
    n.classList.toggle("locked", locked);
    n.setAttribute("aria-disabled", String(locked));
  });
}

/* ---------- 6. Resume upload and scan ---------- */

function updateCharCount() {
  const n = $("resumeText").value.trim().length;
  $("charCount").textContent = n >= MIN_RESUME_CHARS
    ? `${n} characters. Ready to scan.`
    : `${n} characters. At least ${MIN_RESUME_CHARS} are needed.`;
}
$("resumeText").addEventListener("input", () => { state.filename = ""; updateCharCount(); });

// Check a file before reading it. Returns an error message or "".
function validateResumeFile(file) {
  if (!/\.txt$/i.test(file.name) && file.type !== "text/plain") {
    return "Only .txt files can be uploaded. For a PDF or Word file, copy the text and paste it into the box.";
  }
  if (file.size === 0) return "That file is empty. Choose another file.";
  if (file.size > MAX_RESUME_FILE) return "That file is larger than 1 MB. A text resume should be much smaller.";
  return "";
}

// Read a .txt file into the text box, with a real progress bar
function readResumeFile(file) {
  const problem = validateResumeFile(file);
  if (problem) {
    $("fileInfo").textContent = "";
    $("resumeFile").value = "";
    setScanMsg(problem, "err");
    toast(problem, "error");
    return;
  }
  const reader = new FileReader();
  showProgress(0, `Reading ${file.name}…`);
  reader.onprogress = (e) => {
    if (e.lengthComputable) showProgress(Math.round((e.loaded / e.total) * 100), `Reading ${file.name}…`);
  };
  reader.onload = () => {
    const text = String(reader.result);
    if (text.indexOf("\u0000") !== -1) {      // binary files contain null characters
      setScanMsg("That file does not look like plain text. Please choose a .txt file.", "err");
      toast("That file does not look like plain text.", "error");
      hideProgress();
      return;
    }
    $("resumeText").value = text;
    state.filename = file.name;
    updateCharCount();
    showProgress(100, "File loaded");
    setTimeout(hideProgress, 800);
    $("fileInfo").textContent = `${file.name} (${Math.max(1, Math.round(file.size / 1024))} KB) loaded. Click Scan Resume to continue.`;
    setScanMsg("", "info");
    toast("File loaded. Click Scan Resume to continue.", "success");
  };
  reader.onerror = () => {
    hideProgress();
    setScanMsg("The file could not be read. Please try again.", "err");
    toast("The file could not be read.", "error");
  };
  reader.readAsText(file);
}

$("resumeFile").addEventListener("change", (e) => { if (e.target.files[0]) readResumeFile(e.target.files[0]); });

// Drag and drop onto the dashed box
const dz = $("dropzone");
["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("drag"); }));
["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("drag"); }));
dz.addEventListener("drop", (e) => { if (e.dataTransfer.files[0]) readResumeFile(e.dataTransfer.files[0]); });

// Send the resume to the backend, then load the analysis and the jobs
async function scanResume(text, go) {
  text = text.trim();
  if (text.length < MIN_RESUME_CHARS) {
    const msg = `Your resume text is too short. Add at least ${MIN_RESUME_CHARS} characters.`;
    setScanMsg(msg, "err");
    toast(msg, "error");
    return false;
  }
  $("scanBtn").disabled = true;
  $("sampleBtn").disabled = true;
  setScanMsg("", "info");
  showProgress(15, "Sending your resume to the backend…", true);
  try {
    const data = await api("/resume/analyze", {
      method: "POST",
      body: { text: text, filename: state.filename || null }
    });
    state.text = text;
    state.resumeId = data.resume_id;
    showProgress(55, `Found ${plural(data.skill_count, "skill")}. Building your analysis…`, true);
    await runAnalysis();
    showProgress(85, "Loading sample job matches…", true);
    await loadJobs();
    showProgress(100, "Done");
    const skills = state.analysis.resume.skills;
    setScanMsg(`Found ${plural(skills.length, "skill")}: ${skills.join(", ")}. Scan again any time to replace your resume.`, "ok");
    toast("Resume scanned. Your analysis is ready.", "success");
    loadHistory();
    if (go) showPage("analyzer");
    return true;
  } catch (e) {
    setScanMsg(e.message, "err");
    toast(e.message, "error");
    return false;
  } finally {
    $("scanBtn").disabled = false;
    $("sampleBtn").disabled = false;
    setTimeout(hideProgress, 700);
  }
}

$("scanBtn").addEventListener("click", () => scanResume($("resumeText").value, true));
$("sampleBtn").addEventListener("click", () => {
  $("resumeText").value = SAMPLE_RESUME;
  state.filename = "sample-resume.txt";
  updateCharCount();
  scanResume(SAMPLE_RESUME, true);
});
$("clearBtn").addEventListener("click", () => {
  $("resumeText").value = "";
  $("resumeFile").value = "";
  $("fileInfo").textContent = "";
  state.filename = "";
  updateCharCount();
  setScanMsg("", "info");
  $("resumeText").focus();
});

/* ---------- 7. Analysis (the backend does the work) ---------- */

let analysisSeq = 0;   // used to ignore old answers if the career is changed quickly

// Ask the backend for the full analysis of this resume and the selected career
async function runAnalysis() {
  const seq = ++analysisSeq;
  const data = await api("/analysis/full", {
    method: "POST",
    body: { career: $("careerSelect").value, resume_id: state.resumeId }
  });
  if (seq !== analysisSeq) return;
  state.analysis = data;
  refresh();
  save();
}

// Used by the career dropdown, the "Analyze" button and the career shortcuts
async function changeCareer(showToast) {
  try {
    await runAnalysis();
    if (showToast) toast("Analysis updated for " + state.analysis.career.name + ".", "success");
  } catch (e) {
    toast(e.message, "error");
  }
}

async function loadJobs() {
  const [jobs, demand] = await Promise.all([
    api(`/jobs?resume_id=${state.resumeId}`),
    api(`/jobs/demand?resume_id=${state.resumeId}&limit=8`)
  ]);
  state.jobs = jobs.jobs;
  state.demand = demand;
  $("jobsNotice").textContent = jobs.data_label;
  renderJobs();
  renderDemand();
}

async function loadCareers() {
  try {
    state.careers = await api("/careers");
    const options = state.careers.map((c) => `<option value="${esc(c.key)}">${esc(c.name)}</option>`).join("");
    const current = $("careerSelect").value;
    $("careerSelect").innerHTML = options;
    $("pfGoal").innerHTML = options;
    if (state.careers.some((c) => c.key === current)) $("careerSelect").value = current;
  } catch (e) { /* the offline banner is already shown */ }
}

$("analyzeBtn").addEventListener("click", () => changeCareer(true));
$("careerSelect").addEventListener("change", () => { $("pfGoal").value = $("careerSelect").value; changeCareer(false); });

/* ---------- 8. Screens ---------- */

// Simple resume health checks (basic text checks, not real recruiter software)
function healthCheck(raw) {
  const words = raw.trim().split(/\s+/).length;
  const checks = [
    { label: "Email address", ok: /[\w.+-]+@[\w-]+\.[\w.]+/.test(raw), tip: "Add an email address so recruiters can contact you." },
    { label: "Phone number", ok: /\+?\d[\d\s-]{8,}\d/.test(raw), tip: "Add a phone number." },
    { label: "GitHub or LinkedIn link", ok: /github\.com|linkedin\.com/i.test(raw), tip: "Link your GitHub or LinkedIn profile." },
    { label: "Projects section", ok: /project/i.test(raw), tip: "List 2 or 3 projects that use your skills." },
    { label: "Education section", ok: /education|degree|university|college|b\.?tech|bca|bsc/i.test(raw), tip: "Add your degree and college." },
    { label: "Experience or internship", ok: /experience|internship|intern\b/i.test(raw), tip: "Add any internship, job, or volunteer work." },
    { label: "Enough detail (150+ words)", ok: words >= 150, tip: "Describe what you built and what you used." }
  ];
  return { checks, score: Math.round((checks.filter((c) => c.ok).length / checks.length) * 100) };
}

function renderHealth() {
  const h = healthCheck(state.text);
  $("healthCard").innerHTML = `
    <h2>Resume health</h2>
    <div class="health-top">
      <span class="health-score">${h.score}%</span>
      <div class="bar big" role="progressbar" aria-valuenow="${h.score}" aria-valuemin="0" aria-valuemax="100" aria-label="Resume health score"><span style="width:${h.score}%"></span></div>
    </div>
    <ul class="health-list">
      ${h.checks.map((c) => `<li class="${c.ok ? "ok" : "bad"}">${c.label}${c.ok ? "" : `<span class="tip">${c.tip}</span>`}</li>`).join("")}
    </ul>
    <p class="disclaimer">These are simple text checks for the demo.</p>`;
}

// Radar chart (inline SVG): dashed ring = what the career needs, orange shape = you
function radar(items) {
  const n = items.length, cx = 200, cy = 150, R = 95;
  const pt = (i, r) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const level = (it) => (it.status === "matched" ? 1 : it.status === "partial" ? 0.55 : 0.12);
  const poly = (f) => items.map((it, i) => pt(i, R * f(it)).map((v) => v.toFixed(1)).join(",")).join(" ");
  const rings = [0.33, 0.66].map((f) => `<polygon class="r-grid" points="${poly(() => f)}"/>`).join("");
  const spokes = items.map((it, i) => { const p = pt(i, R); return `<line class="r-grid" x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}"/>`; }).join("");
  const labels = items.map((it, i) => {
    const p = pt(i, R + 14);
    const anchor = p[0] < cx - 5 ? "end" : p[0] > cx + 5 ? "start" : "middle";
    return `<text class="r-text" x="${p[0].toFixed(1)}" y="${(p[1] + 3).toFixed(1)}" text-anchor="${anchor}">${esc(it.skill)}</text>`;
  }).join("");
  const have = items.filter((it) => it.status === "matched").map((it) => it.skill).join(", ") || "none";
  return `<div class="radar-wrap">
    <svg viewBox="0 0 400 300" role="img" aria-label="Radar chart. Skills you have: ${esc(have)}.">
      ${rings}${spokes}
      <polygon class="r-req" points="${poly(() => 1)}"/>
      <polygon class="r-you" points="${poly(level)}"/>
      ${labels}
    </svg>
    <div class="legend"><span><i style="background:var(--accent-2)"></i>You</span><span><i style="border:1px dashed var(--muted)"></i>Career needs</span></div>
  </div>`;
}

const TIER_LABEL = { high: "High priority", medium: "Medium priority", lower: "Lower priority" };

// One ranked recommendation with its score and the reason it ranks here
function recItem(r) {
  const partLabels = { demand: "Demand", relevance: "Relevance", ease: "Ease of learning", match_gain: "Job-match gain" };
  const parts = Object.keys(partLabels).map((k) => {
    const pct = Math.round(r.parts[k] * 100);
    return `<div class="part">${partLabels[k]}: ${pct}%<div class="bar" aria-hidden="true"><span style="width:${pct}%"></span></div></div>`;
  }).join("");
  return `
    <li class="rec-item">
      <span class="rank" aria-label="Rank ${r.rank}">${r.rank}</span>
      <div>
        <h4>${esc(r.skill)} <span class="tag ${r.tier}">${TIER_LABEL[r.tier]}</span></h4>
        <div class="rec-score">
          <div class="bar big" role="img" aria-label="Priority estimate ${r.priority_score} out of 100"><span style="width:${r.priority_score}%"></span></div>
          <strong>${r.priority_score}/100</strong>
        </div>
        <p class="reason"><strong>What it is:</strong> ${esc(r.why)}</p>
        <p class="reason"><strong>Why it ranks here:</strong> ${esc(r.reason)}</p>
        <div class="parts">${parts}</div>
      </div>
    </li>`;
}

// "How is the score calculated?" box, text comes from the backend
function formulaBox(f) {
  return `
    <details class="formula">
      <summary>How is this score calculated?</summary>
      <p class="eq">${esc(f.equation)}</p>
      <ul>${f.parts.map((p) => `<li><strong>${esc(p.label)}:</strong> ${esc(p.text)}</li>`).join("")}</ul>
      <p class="meta">${esc(f.tiers)}</p>
      <p class="meta"><strong>${esc(f.name)}.</strong> ${esc(f.disclaimer)}</p>
    </details>`;
}

// The Skill Gap Analyzer results
function renderAnalyzer() {
  const a = state.analysis;
  const g = a.gap;
  $("skillsList").innerHTML = chips(a.resume.skills);

  const demandRows = g.demand.map((d) => `
    <div class="demand-row ${d.status === "partial" ? "partial" : "missing"}">
      <span>${esc(d.skill)}</span>
      <div class="bar" role="img" aria-label="${esc(d.skill)} appears in ${d.job_count} of ${d.total_jobs} sample jobs"><span style="width:${d.percent}%"></span></div>
      <span class="state">${d.job_count} of ${d.total_jobs} jobs</span>
    </div>`).join("");

  const simBlock = g.missing.length ? `
    <h3>What if I learn...?</h3>
    <div class="sim">
      <p class="meta">Tick skills to see how your match and job matches would change.</p>
      <div class="sim-chips">${g.missing.map((m) => `<label class="sim-chip"><input type="checkbox" class="sim-box" value="${esc(m.skill)}"> ${esc(m.skill)}</label>`).join("")}</div>
      <p class="sim-out" id="simOut">Tick a skill to try it.</p>
    </div>` : "";

  const box = $("results");
  box.hidden = false;
  box.innerHTML = `
    <div class="summary">
      <div class="ring xl" style="--p:${g.match_percent}" role="img" aria-label="${g.match_percent} percent skill match"><span>${g.match_percent}%</span></div>
      <div class="summary-body">
        <h2>Results for ${esc(a.career.name)}</h2>
        <p class="match">${g.match_percent}% match</p>
        <div class="bar big" role="progressbar" aria-valuenow="${g.match_percent}" aria-valuemin="0" aria-valuemax="100" aria-label="Skill match"><span style="width:${g.match_percent}%"></span></div>
        <div class="pills">
          <span class="pill have"><strong>${g.matched.length}</strong> matched</span>
          <span class="pill part"><strong>${g.partial.length}</strong> partially matched</span>
          <span class="pill miss"><strong>${g.missing.length}</strong> missing</span>
          <span class="pill all">of <strong>${g.total_required}</strong> required skills</span>
        </div>
      </div>
    </div>
    <div class="split">
      <div>
        <h3>Skill comparison</h3>
        ${radar(g.items)}
      </div>
      <div>
        <h3>Skills you already have</h3>
        <ul class="chips">${g.matched.length ? chips(g.matched.map((m) => m.skill), "have") : "<li>None yet</li>"}</ul>
        <h3>Partially matched skills</h3>
        <ul class="chips">${g.partial.length ? g.partial.map((p) => `<li class="part" title="Counted as half a match because you have ${esc(p.because.join(", "))}">${esc(p.skill)} (you have ${esc(p.because.join(", "))})</li>`).join("") : "<li>None</li>"}</ul>
        <h3>Missing skills</h3>
        <ul class="chips">${g.missing.length ? chips(g.missing.map((m) => m.skill), "miss") : "<li class='have'>None. You cover every skill.</li>"}</ul>
      </div>
    </div>
    ${g.demand.length ? `<h3>Job demand for the skills you still need</h3><p class="meta">${esc(g.data_label)}</p>${demandRows}` : ""}
    <h3>Top recommended skills to learn</h3>
    ${a.recommendations.length
      ? `<ol class="rec-list">${a.recommendations.map(recItem).join("")}</ol>`
      : "<p>You already have all the listed skills for this career.</p>"}
    ${formulaBox(a.formula)}
    ${simBlock}
    <h3>Save this analysis</h3>
    <label class="label" for="saveNote">Note for this snapshot (optional)</label>
    <input type="text" id="saveNote" maxlength="300" placeholder="For example: after adding my SQL project">
    <p class="disclaimer">${esc(a.formula.disclaimer)} The match percentage counts a partial match as half and is based on sample data.</p>
    <button class="btn" data-save="1">Save analysis</button>
    <button class="btn ghost" data-report="1">Download report</button>
    <button class="btn ghost" data-print="1">Print or save as PDF</button>`;
}

// What-if simulator: the backend works out the new numbers
$("results").addEventListener("change", async (e) => {
  if (!e.target.matches(".sim-box")) return;
  const learn = Array.from(document.querySelectorAll(".sim-box:checked")).map((b) => b.value);
  const out = $("simOut");
  if (!learn.length) { out.textContent = "Tick a skill to try it."; return; }
  try {
    const w = await api("/analysis/what-if", {
      method: "POST", body: { career: $("careerSelect").value, resume_id: state.resumeId, learn: learn }
    });
    out.textContent = `Match for ${w.career}: ${w.match_before}% to ${w.match_after}%. Sample jobs at 50% or more: ${w.jobs_before} to ${w.jobs_after}.`;
  } catch (err) {
    out.textContent = err.message;
  }
});

function nextRoadmapStep() {
  const steps = state.analysis.roadmap;
  const idx = steps.findIndex((s) => !state.subs[s.id]);
  return { steps, idx };
}

// Dashboard numbers, ring, coverage bar and next step
function updateDashboard() {
  const a = state.analysis;
  const g = a.gap;
  const first = (a.resume.name || "").split(/\s+/)[0];
  const { steps, idx } = nextRoadmapStep();

  $("h-dash").textContent = first ? `Welcome back, ${first}!` : "Welcome back!";
  $("statMatch").textContent = g.match_percent + "%";
  $("statMastered").textContent = a.resume.skills.length;
  $("statImprove").textContent = g.missing.length + g.partial.length;
  $("statJobs").textContent = a.jobs_at_50;
  $("ring").style.setProperty("--p", g.match_percent);
  $("ringText").textContent = g.match_percent + "%";
  $("ringTitle").textContent = a.career.name + " match";
  $("ringNote").textContent = `Your resume fully covers ${g.matched.length} of ${g.total_required} core skills` +
    (g.partial.length ? ` and partly covers ${g.partial.length}` : "") + `. Match values are estimates based on sample data.`;
  $("nextText").textContent = idx === -1
    ? "Your roadmap is complete. Update your resume and scan it again."
    : `Step ${idx + 1}: ${steps[idx].title}. ${steps[idx].project}`;

  // Coverage bar
  const pct = (n) => (g.total_required ? (n / g.total_required) * 100 : 0);
  $("stackBar").innerHTML = `<span class="s-have" style="width:${pct(g.matched.length)}%"></span><span class="s-part" style="width:${pct(g.partial.length)}%"></span><span class="s-miss" style="width:${pct(g.missing.length)}%"></span>`;
  $("stackBar").setAttribute("aria-label", `${g.matched.length} matched, ${g.partial.length} partial, ${g.missing.length} missing`);
  $("stackLegend").innerHTML = `<span><i style="background:#22a06b"></i>Matched (${g.matched.length})</span><span><i style="background:var(--accent)"></i>Partial (${g.partial.length})</span><span><i style="background:#ef6b3b"></i>Missing (${g.missing.length})</span>`;
}

// Best-fit careers, ranked by match
function renderFit() {
  $("fitList").innerHTML = state.analysis.career_fit.map((c, i) => `
    <button class="fit-row ${i === 0 ? "top" : ""}" data-career="${esc(c.key)}" aria-label="Analyze ${esc(c.name)}, ${c.match_percent}% match">
      <span class="name">${esc(c.name)}</span>
      <div class="bar"><span style="width:${c.match_percent}%"></span></div>
      <strong>${c.match_percent}%</strong>
    </button>`).join("");
}

// Top 3 recommended skills with their priority estimate
function renderRecSkills() {
  const a = state.analysis;
  const top = a.recommendations.slice(0, 3);
  $("recSkills").innerHTML = top.length ? top.map((r) => `
    <article class="card rec-card">
      <span class="tag ${r.tier}">${TIER_LABEL[r.tier]}</span>
      <h3>${esc(r.skill)}</h3>
      <p class="score">${r.priority_score}<small> / 100 priority estimate</small></p>
      <div class="bar" role="img" aria-label="Priority estimate ${r.priority_score} out of 100"><span style="width:${r.priority_score}%"></span></div>
      <p>${esc(r.why)}</p>
      <p class="meta">Estimated time: ${plural(r.est_weeks, "week")} · Asked for in ${r.job_count} of ${r.total_jobs} sample jobs</p>
      <span class="meta">${state.subs[r.skill] ? "Roadmap step complete" : "Roadmap step not finished yet"}</span>
    </article>`).join("")
    : `<article class="card"><h3>All set</h3><p>Your resume covers every skill for ${esc(a.career.name)}.</p></article>`;
}

// Job cards (from the sample dataset), filtered and sorted by the dropdowns
function renderJobs() {
  if (!state.jobs.length) { $("jobGrid").innerHTML = ""; return; }
  const target = $("careerSelect").value;
  let list = state.jobs.slice();
  if ($("jobCareer").value === "target") list = list.filter((j) => j.career_key === target);
  list.sort((a, b) => $("jobSort").value === "title" ? a.title.localeCompare(b.title) : b.match_percent - a.match_percent || a.title.localeCompare(b.title));
  $("jobCount").textContent = `Showing ${plural(list.length, "sample job")}.`;
  $("jobGrid").innerHTML = list.map((j) => {
    const lacking = j.missing_skills.concat(j.partial_skills);
    const initials = j.company.replace(/\(.*?\)/g, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
    const hue = j.company.split("").reduce((a, ch) => a + ch.charCodeAt(0), 0) % 5;
    const tone = j.match_percent >= 75 ? "m-high" : j.match_percent >= 50 ? "m-mid" : "m-low";
    return `
    <article class="card job">
      <div class="job-top">
        <span class="co-avatar av${hue}" aria-hidden="true">${esc(initials)}</span>
        <div><h3>${esc(j.title)}</h3><p class="company">${esc(j.company)}</p></div>
        <span class="match-badge ${tone}" aria-label="${j.match_percent} percent match">${j.match_percent}%</span>
      </div>
      <span class="level">${esc(j.experience_level)} level</span>
      <div class="bar" role="img" aria-label="${j.match_percent} percent match"><span style="width:${j.match_percent}%"></span></div>
      <span class="label">Required skills</span>
      <ul class="chips">${j.skills.map((s) => `<li class="${j.matched_skills.includes(s) ? "have" : j.partial_skills.includes(s) ? "part" : ""}">${esc(s)}</li>`).join("")}</ul>
      <span class="label">Skills to work on</span>
      <ul class="chips">${lacking.length ? chips(lacking, "miss") : "<li class='have'>None</li>"}</ul>
      <button class="btn" data-career="${esc(j.career_key)}">Explore Skills</button>
    </article>`;
  }).join("") || `<p class="empty-state">No sample jobs to show.</p>`;
}
$("jobSort").addEventListener("change", renderJobs);
$("jobCareer").addEventListener("change", renderJobs);

// "Skills companies ask for most": counted by the backend with Pandas
function renderDemand() {
  const d = state.demand;
  if (!d) return;
  $("demandNote").textContent = `Counted across the ${d.total_jobs} sample listings.`;
  $("demandList").innerHTML = d.skills.map((s) => `
    <div class="demand-row ${s.have ? "have" : "missing"}">
      <span>${esc(s.skill)}</span>
      <div class="bar" role="img" aria-label="${esc(s.skill)} appears in ${s.job_count} of ${d.total_jobs} listings"><span style="width:${s.percent}%"></span></div>
      <span class="state">${s.have ? "You have" : "Missing"}</span>
    </div>`).join("");
}

// Interview prep: skill gaps first, with a "practised" checkbox
function renderInterview() {
  const a = state.analysis;
  $("ivSub").textContent = `Practice questions for ${a.career.name}.`;
  const rank = { missing: 0, partial: 1, matched: 2 };
  const items = a.gap.items.slice().sort((x, y) => rank[x.status] - rank[y.status]);
  const done = items.filter((it) => state.practised[it.skill]).length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;
  $("ivProgressText").textContent = `${done} of ${items.length} practised`;
  $("ivBar").style.width = pct + "%";
  $("ivBarWrap").setAttribute("aria-valuenow", String(pct));

  const label = { missing: "Skill gap", partial: "Partly on your resume", matched: "On your resume" };
  const cls = { missing: "gap", partial: "medium", matched: "ok" };
  $("ivList").innerHTML = items.map((it) => {
    const q = interviewQ[it.skill] || [`Explain ${it.skill} in your own words.`, "Start with what it is and when you would use it."];
    const isDone = !!state.practised[it.skill];
    return `
    <article class="card iv-card ${isDone ? "done" : ""}">
      <span class="tag ${cls[it.status]}">${label[it.status]}: ${esc(it.skill)}</span>
      <h3>${esc(q[0])}</h3>
      <details><summary>Show hint</summary><p>${esc(q[1])}</p></details>
      <label class="practised"><input type="checkbox" data-practised="${esc(it.skill)}" ${isDone ? "checked" : ""}> I practised this answer</label>
    </article>`;
  }).join("");
}
$("ivList").addEventListener("change", (e) => {
  const box = e.target.closest("[data-practised]");
  if (!box) return;
  if (box.checked) state.practised[box.dataset.practised] = true; else delete state.practised[box.dataset.practised];
  save();
  renderInterview();
});

// Profile built from the resume
function renderProfile() {
  const a = state.analysis;
  const name = a.resume.name;
  const n = a.resume.skills.length;
  $("profName").textContent = name || "Student";
  $("avatar").textContent = name ? name.split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("") : "ST";
  $("profGoal").textContent = a.career.name;
  $("profLevel").textContent = n <= 5 ? "Beginner" : n <= 9 ? "Intermediate" : "Advanced";
  $("profileSkills").innerHTML = chips(a.resume.skills);
  const form = $("profileForm");
  if (!form.contains(document.activeElement)) {      // do not overwrite what the person is typing
    $("pfName").value = name;
    $("pfEmail").value = state.user ? state.user.email : a.resume.email;
    $("pfGoal").value = a.career.key;
  }
}

/* ---------- 9. Roadmap with proof upload ---------- */

function renderRoadmap() {
  const a = state.analysis;
  const weeks = a.roadmap;
  const doneCount = weeks.filter((w) => state.subs[w.id]).length;
  const pct = Math.round((doneCount / weeks.length) * 100);
  const totalWeeks = weeks.reduce((sum, w) => sum + w.est_weeks, 0);
  $("rmSub").textContent = `A ${weeks.length}-step plan for ${a.career.name} (about ${plural(totalWeeks, "week")} in total), built from your highest-priority missing skills.`;
  $("overallText").textContent = `${doneCount} of ${weeks.length} steps (${pct}%)`;
  $("overallBar").style.width = pct + "%";
  $("overallBarWrap").setAttribute("aria-valuenow", String(pct));
  $("profileBar").style.width = pct + "%";
  $("profileBarWrap").setAttribute("aria-valuenow", String(pct));
  $("profileText").textContent = `${pct}% of the roadmap complete`;

  $("roadmapList").innerHTML = weeks.map((w, i) => {
    const sub = state.subs[w.id];
    const unlocked = i === 0 || !!state.subs[weeks[i - 1].id];
    const stateClass = sub ? "done" : unlocked ? "" : "locked";
    const status = sub ? "Complete" : unlocked ? "In progress" : `Locked: finish Step ${i} first`;
    let body;
    if (sub) {
      body = `<div class="proof full">
        <p><strong>Submitted:</strong> ${esc(sub.name)} (${Math.max(1, Math.round(sub.size / 1024))} KB) on ${esc(sub.date)}</p>
        <p><strong>Your note:</strong> ${esc(sub.note)}</p>
        <button class="btn ghost small" data-remove="${esc(w.id)}">Remove submission</button>
      </div>`;
    } else if (unlocked) {
      body = `<div class="upload full">
        <label class="label" for="file-${i}">Upload your project or activity (max 5 MB)</label>
        <input type="file" id="file-${i}" accept=".pdf,.zip,.png,.jpg,.jpeg,.txt,.py,.ipynb,.js,.html,.css,.md,.docx,.pptx">
        <label class="label spaced" for="note-${i}">What did you build or learn? (at least 30 characters)</label>
        <textarea id="note-${i}" rows="3" placeholder="Describe your project, what you used, and what you learned"></textarea>
        <button class="btn small" data-submit="${esc(w.id)}">Submit for review</button>
        <p class="upload-err" role="alert"></p>
      </div>`;
    } else {
      body = `<p class="meta full">Submit proof for Step ${i} to unlock this step.</p>`;
    }
    const score = w.priority_score != null ? ` · Priority estimate ${w.priority_score}/100` : "";
    return `
    <li class="card week ${stateClass}">
      <h3>Step ${i + 1}: ${esc(w.title)}</h3>
      <span class="status">${status}</span>
      <p class="muted full">${esc(w.desc)}</p>
      <p class="full">${esc(w.project)}</p>
      <p class="meta full">Estimated time: ${plural(w.est_weeks, "week")}${score}</p>
      ${body}
    </li>`;
  }).join("");
}

// Submit or remove proof (one listener for every step)
$("roadmapList").addEventListener("click", (e) => {
  const submit = e.target.closest("[data-submit]");
  const remove = e.target.closest("[data-remove]");
  if (remove) {
    delete state.subs[remove.dataset.remove];
    save();
    refresh();
    toast("Submission removed.", "info");
    return;
  }
  if (!submit) return;
  const card = submit.closest(".week");
  const file = card.querySelector("input[type=file]").files[0];
  const note = card.querySelector("textarea").value.trim();
  const err = card.querySelector(".upload-err");
  if (!file) { err.textContent = "Choose a file to upload."; return; }
  if (file.size === 0) { err.textContent = "That file is empty. Choose another file."; return; }
  if (file.size > MAX_FILE) { err.textContent = "The file is larger than 5 MB. Choose a smaller file."; return; }
  if (note.length < 30) { err.textContent = "Write at least 30 characters about what you built or learned."; return; }
  // Only the file name, size, and note are saved. The file itself stays on your computer.
  state.subs[submit.dataset.submit] = { name: file.name, size: file.size, note: note, date: new Date().toLocaleDateString() };
  save();
  refresh();
  toast("Step submitted. Nice work!", "success");
});

/* ---------- Report download ---------- */

function downloadReport() {
  const a = state.analysis;
  const g = a.gap;
  const lines = [
    "SKILLPILOT REPORT (demo, based on fictional sample job data)",
    "Name: " + (a.resume.name || "Student"),
    "Target career: " + a.career.name,
    "Match: " + g.match_percent + "% (estimate; a partial match counts as half)",
    "",
    "Skills found in resume: " + a.resume.skills.join(", "),
    "Matched skills: " + (g.matched.map((m) => m.skill).join(", ") || "none"),
    "Partially matched skills: " + (g.partial.map((m) => m.skill).join(", ") || "none"),
    "Missing skills: " + (g.missing.map((m) => m.skill).join(", ") || "none"),
    "",
    "Skill-upgrade priority estimate (0 to 100). This is not a promise of a job or a salary:"
  ].concat(a.recommendations.map((r) => `  ${r.rank}. ${r.skill}: ${r.priority_score}/100 (${TIER_LABEL[r.tier]})`))
   .concat(["", "Roadmap:"])
   .concat(a.roadmap.map((w, i) => `  Step ${i + 1}: ${w.title} - ${state.subs[w.id] ? "submitted (" + state.subs[w.id].name + ")" : "not submitted"}`));
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain" }));
  link.download = "skillpilot-report.txt";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  toast("Report downloaded.", "success");
}

/* ---------- Redraw everything ---------- */

function refresh() {
  updateLocks();
  if (!isReady()) return;
  renderHealth();
  renderAnalyzer();
  renderRoadmap();
  updateDashboard();
  renderFit();
  renderRecSkills();
  renderJobs();
  renderInterview();
  renderProfile();
}

/* ---------- 10. History and profile ---------- */

const fmtDate = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

async function saveAnalysis() {
  const note = $("saveNote") ? $("saveNote").value.trim() : "";
  try {
    const saved = await api("/history", {
      method: "POST", body: { career: $("careerSelect").value, resume_id: state.resumeId, note: note || null }
    });
    toast(`Analysis saved: ${saved.career}, ${saved.match_percent}% match.`, "success");
    if ($("saveNote")) $("saveNote").value = "";
    loadHistory();
  } catch (e) {
    toast(e.message, "error");
  }
}

async function loadHistory() {
  const box = $("historyList");
  if (!state.user) { box.innerHTML = `<p class="empty-state">Log in to see your saved analyses.</p>`; return; }
  try {
    const data = await api("/history");
    box.innerHTML = data.history.length ? data.history.map((h) => `
      <div class="history-item">
        <div>
          <strong>${esc(h.career_name)}: ${h.match_percent}% match</strong>
          <span class="meta"> · ${esc(fmtDate(h.created_at))}</span>
          <ul class="chips">${chips(h.top_skills)}</ul>
          ${h.note ? `<p class="meta">Note: ${esc(h.note)}</p>` : ""}
        </div>
        <div class="btn-row">
          <button class="btn ghost small" data-hview="${h.id}">View</button>
          <button class="btn danger small" data-hdel="${h.id}">Delete</button>
        </div>
      </div>`).join("") : `<p class="empty-state">No saved analyses yet.</p>`;
  } catch (e) {
    box.innerHTML = `<p class="empty-state">${esc(e.message)}</p>`;
  }
}

async function viewHistory(id) {
  try {
    const h = await api(`/history/${id}`);
    const r = h.result;
    const g = r.gap;
    const detail = $("historyDetail");
    detail.hidden = false;
    detail.innerHTML = `
      <h3>Saved on ${esc(fmtDate(h.created_at))}: ${esc(r.career.name)}, ${g.match_percent}% match</h3>
      ${h.note ? `<p class="meta">Note: ${esc(h.note)}</p>` : ""}
      <span class="label">Matched</span><ul class="chips">${g.matched.length ? chips(g.matched.map((m) => m.skill), "have") : "<li>None</li>"}</ul>
      <span class="label spaced">Partially matched</span><ul class="chips">${g.partial.length ? chips(g.partial.map((m) => m.skill), "part") : "<li>None</li>"}</ul>
      <span class="label spaced">Missing</span><ul class="chips">${g.missing.length ? chips(g.missing.map((m) => m.skill), "miss") : "<li>None</li>"}</ul>
      <h3>Recommended skills at that time</h3>
      ${r.recommendations.length ? `<ol class="rec-list">${r.recommendations.map(recItem).join("")}</ol>` : "<p>No missing skills.</p>"}
      <button class="btn ghost small spaced" id="closeDetail" type="button">Close</button>`;
    detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } catch (e) {
    toast(e.message, "error");
  }
}

async function deleteHistory(id) {
  if (!confirm("Delete this saved analysis?")) return;
  try {
    await api(`/history/${id}`, { method: "DELETE" });
    $("historyDetail").hidden = true;
    toast("Saved analysis deleted.", "success");
    loadHistory();
  } catch (e) {
    toast(e.message, "error");
  }
}

$("historyList").addEventListener("click", (e) => {
  const v = e.target.closest("[data-hview]");
  const d = e.target.closest("[data-hdel]");
  if (v) viewHistory(v.dataset.hview);
  if (d) deleteHistory(d.dataset.hdel);
});
$("historyDetail").addEventListener("click", (e) => {
  if (e.target.closest("#closeDetail")) $("historyDetail").hidden = true;
});
$("refreshHistory").addEventListener("click", loadHistory);

// Edit profile (name and career goal) and save it in the database.
// The email is the login name, so it is shown but cannot be changed here.
$("profileForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("pfErr");
  const name = $("pfName").value.trim().replace(/\s+/g, " ");
  if (name.length < 2) {
    msg.textContent = "Please enter your name (at least 2 characters).";
    msg.className = "inline-msg err";
    $("pfName").focus();
    return;
  }
  try {
    const goal = $("pfGoal").value;
    await api(`/profile/${state.user.id}`, { method: "PUT", body: { name: name, career_goal: goal } });
    state.user.name = name;
    updateUserCard();
    msg.textContent = "Profile saved.";
    msg.className = "inline-msg ok";
    toast("Profile saved.", "success");
    $("careerSelect").value = goal;      // the career goal is also the target career
    await runAnalysis();
  } catch (err) {
    msg.textContent = err.message;
    msg.className = "inline-msg err";
    toast(err.message, "error");
  }
});

/* ---------- 11. Buttons and start-up ---------- */

document.addEventListener("click", (e) => {
  const careerBtn = e.target.closest("[data-career]");
  if (careerBtn) {
    $("careerSelect").value = careerBtn.dataset.career;
    $("pfGoal").value = careerBtn.dataset.career;
    changeCareer(false).then(() => showPage("analyzer"));
    return;
  }
  if (e.target.closest("[data-save]")) saveAnalysis();
  if (e.target.closest("[data-print]")) window.print();
  if (e.target.closest("[data-report]")) downloadReport();
  if (e.target.closest("[data-logout]")) logout();
});

// Reset demo: clear this browser's saved data and reload (the database file is not deleted)
$("resetBtn").addEventListener("click", () => {
  try { localStorage.removeItem(storeKey()); } catch (e) { /* ignore */ }
  location.reload();
});

// Load this user's previous resume and analysis (if they have one). The person still lands on
// the Resume Upload page after logging in, but the other pages are already unlocked.
async function restoreSession() {
  const saved = readSaved();
  if (!saved) return;
  if (saved.subs && typeof saved.subs === "object") state.subs = saved.subs;
  if (saved.practised && typeof saved.practised === "object") state.practised = saved.practised;
  if (state.careers.some((c) => c.key === saved.target)) $("careerSelect").value = saved.target;
  if (typeof saved.text === "string") { $("resumeText").value = saved.text; state.text = saved.text; updateCharCount(); }
  state.filename = saved.filename || "";
  if (!saved.resumeId) return;

  state.resumeId = saved.resumeId;
  try {
    await runAnalysis();
    await loadJobs();
    setScanMsg(`Your last resume is loaded (${plural(state.analysis.resume.skills.length, "skill")} found). Open the Dashboard from the menu, or scan a new resume here.`, "info");
  } catch (e) {
    state.resumeId = null;
    if (e.status === 404 && saved.text) {            // the saved resume no longer exists: scan the text again
      await scanResume(saved.text, false);
    }
  }
}

/* ---------- 12. Login, sign up and logout ---------- */

// Same rules as the backend (backend/app/auth.py). The backend always checks again,
// because a browser check alone is never real security.
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
const emailMsg = (v) => !v.trim() ? "Please enter your email address."
  : EMAIL_RE.test(v.trim()) ? "" : "Please enter a valid email address, for example name@example.com.";
const nameMsg = (v) => {
  const n = v.trim().split(/\s+/).filter(Boolean).join(" ");
  return n.length < 2 ? "Please enter your full name (at least 2 characters)." : n.length > 80 ? "Name must be 80 characters or fewer." : "";
};
const passMsg = (v) => !v ? "Please enter a password."
  : v.length < 8 ? "Password must be at least 8 characters long."
  : (!/[A-Za-z]/.test(v) || !/\d/.test(v)) ? "Password must contain at least one letter and one number." : "";

const AUTH_VIEWS = { login: "viewLogin", signup: "viewSignup", forgot: "viewForgot", reset: "viewReset" };

// Show one of: login, signup, forgot, reset
function showAuthView(name) {
  $("authCard").dataset.view = name;
  Object.keys(AUTH_VIEWS).forEach((v) => {
    const form = $(AUTH_VIEWS[v]);
    form.hidden = v !== name;
    if (v !== name) clearAuthErrors(form);
  });
  $("tabLogin").setAttribute("aria-selected", String(name === "login"));
  $("tabSignup").setAttribute("aria-selected", String(name === "signup"));
  const first = $(AUTH_VIEWS[name]).querySelector("input");
  if (first && document.body.classList.contains("auth")) first.focus({ preventScroll: true });
}

function fieldError(id, message) {
  if (!$(id + "Err")) return;                 // some inputs (like the "Remember me" checkbox) have no error line
  $(id + "Err").textContent = message || "";
  if (message) $(id).setAttribute("aria-invalid", "true"); else $(id).removeAttribute("aria-invalid");
}
function clearAuthErrors(form) {
  form.querySelectorAll("input").forEach((i) => fieldError(i.id, ""));
  const box = form.querySelector(".a-form-err");
  if (box) box.textContent = "";
}
// Show the messages next to the fields. Returns the id of the first invalid field (or "").
function applyChecks(list) {
  let bad = "";
  list.forEach((c) => { fieldError(c[0], c[1]); if (c[1] && !bad) bad = c[0]; });
  if (bad) $(bad).focus();
  return bad;
}
function setLoading(buttonId, on) {
  const b = $(buttonId);
  b.classList.toggle("loading", on);
  b.disabled = on;
  b.setAttribute("aria-busy", String(on));
}

// Show or hide a password
document.addEventListener("click", (e) => {
  const t = e.target.closest(".pw-toggle");
  if (!t) return;
  const input = $(t.dataset.for);
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  t.textContent = show ? "Hide" : "Show";
  t.setAttribute("aria-pressed", String(show));
  t.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

// Switch between Log in / Sign up / Forgot password
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-view-btn]");
  if (b) showAuthView(b.dataset.viewBtn);
});

// Password strength meter on the sign-up form
$("suPass").addEventListener("input", () => {
  const p = $("suPass").value;
  let score = 0;
  if (p.length >= 8) score++;
  if (p.length >= 12) score++;
  if (/[A-Za-z]/.test(p) && /\d/.test(p)) score++;
  if (/[^A-Za-z0-9]/.test(p) || (/[a-z]/.test(p) && /[A-Z]/.test(p))) score++;
  const names = ["Too weak", "Weak", "Okay", "Good", "Strong"];
  const colours = ["#b3261e", "#e0561f", "#f59e0b", "#7cb342", "#22a06b"];
  $("meterBar").style.width = (p ? Math.max(score, 1) * 25 : 0) + "%";
  $("meterBar").style.background = colours[p ? Math.max(score, 1) : 0];
  $("meterText").textContent = p ? "Password strength: " + names[p ? Math.max(score, 1) : 0] : "Use 8+ characters with a letter and a number.";
});

// What is shown once someone is logged in
function updateUserCard() {
  const u = state.user;
  if (!u) return;
  $("ucName").textContent = u.name || "Signed in";
  $("ucEmail").textContent = u.email;
  $("ucAvatar").textContent = (u.name || u.email).split(/\s+/).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
}

// The person is logged in: open the app and send them to the Resume Upload page
async function enterApp(user) {
  state.user = user;
  document.body.className = "authed";
  updateUserCard();
  await loadCareers();
  await restoreSession();
  loadHistory();
  showPage("start");
}

// Show the login screen
function showAuth() {
  document.body.className = "auth";
  showAuthView("login");
  if (localMode) {
    const n = $("authNotice");
    n.hidden = false;
    n.textContent = "Demo mode: the backend is not running, so accounts are saved only in this browser. This is a demonstration, not real server-side security. Start the Python backend for real authentication.";
  }
  const flash = takeFlash();
  if (flash) toast(flash.message, flash.type);
}

// Log out: end the session on the server, forget the token, and reload (this also clears everything shown on screen)
async function logout() {
  try { await api("/auth/logout", { method: "POST" }); } catch (e) { /* the session may already be gone */ }
  clearToken();
  setFlash("You have been logged out.", "success");
  location.reload();
}
$("logoutBtn").addEventListener("click", logout);

// ----- Log in
$("viewLogin").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthErrors(e.target);
  const email = $("lgEmail").value.trim(), password = $("lgPass").value;
  if (applyChecks([["lgEmail", emailMsg(email)], ["lgPass", password ? "" : "Please enter your password."]])) return;
  setLoading("loginBtn", true);
  try {
    const remember = $("lgRemember").checked;
    const res = await api("/auth/login", { method: "POST", body: { email: email, password: password, remember: remember } });
    storeToken(res.token, remember);
    $("lgPass").value = "";
    toast(`Welcome back, ${res.user.name.split(" ")[0]}!`, "success");
    await enterApp(res.user);
  } catch (err) {
    $("loginError").textContent = err.message;
    $("lgPass").value = "";
    $("lgPass").focus();
  } finally {
    setLoading("loginBtn", false);
  }
});

// ----- Sign up
$("viewSignup").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthErrors(e.target);
  const name = $("suName").value, email = $("suEmail").value.trim(), password = $("suPass").value, again = $("suPass2").value;
  if (applyChecks([["suName", nameMsg(name)], ["suEmail", emailMsg(email)], ["suPass", passMsg(password)],
                   ["suPass2", !again ? "Please confirm your password." : again !== password ? "The two passwords do not match." : ""]])) return;
  setLoading("signupBtn", true);
  try {
    const res = await api("/auth/signup", { method: "POST", body: { name: name.trim(), email: email, password: password } });
    storeToken(res.token, false);
    $("suPass").value = ""; $("suPass2").value = "";
    toast(`Account created. Welcome to SkillPilot, ${res.user.name.split(" ")[0]}!`, "success");
    await enterApp(res.user);
  } catch (err) {
    $("signupError").textContent = err.message;
  } finally {
    setLoading("signupBtn", false);
  }
});

// ----- Forgot password: ask for a reset code
$("viewForgot").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthErrors(e.target);
  const email = $("fgEmail").value.trim();
  if (applyChecks([["fgEmail", emailMsg(email)]])) return;
  setLoading("forgotBtn", true);
  try {
    const res = await api("/auth/forgot", { method: "POST", body: { email: email } });
    $("rsEmail").value = email;
    showAuthView("reset");
    const help = $("resetHelp");
    help.textContent = res.message + " ";
    if (res.demo_code) {                                  // demo mode only: there is no email service
      const code = document.createElement("span");
      code.className = "demo-code";
      code.textContent = res.demo_code;
      help.appendChild(code);
    }
    $("rsCode").focus();
  } catch (err) {
    $("forgotError").textContent = err.message;
  } finally {
    setLoading("forgotBtn", false);
  }
});

// ----- Reset password with the code
$("viewReset").addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAuthErrors(e.target);
  const email = $("rsEmail").value.trim(), code = $("rsCode").value.trim(), password = $("rsPass").value;
  if (applyChecks([["rsEmail", emailMsg(email)], ["rsCode", code ? "" : "Please enter the reset code."], ["rsPass", passMsg(password)]])) return;
  setLoading("resetBtnSubmit", true);
  try {
    const res = await api("/auth/reset", { method: "POST", body: { email: email, code: code, new_password: password } });
    $("rsPass").value = ""; $("rsCode").value = "";
    $("lgEmail").value = email;
    showAuthView("login");
    toast(res.message, "success");
  } catch (err) {
    $("resetError").textContent = err.message;
  } finally {
    setLoading("resetBtnSubmit", false);
  }
});

/* ---------- Start-up: login first, then the app ---------- */

async function start() {
  try { setTheme(localStorage.getItem(THEME_KEY) === "dark"); } catch (e) { setTheme(false); }
  updateLocks();
  updateCharCount();
  try {
    await api("/health");                 // is the backend running?
  } catch (e) {
    if (typeof LocalEngine !== "undefined") enterDemoMode();   // wrong server or no server: use demo mode
  }
  if (loadToken()) {                      // already logged in (remembered, or same tab)?
    try {
      const me = await api("/auth/me");
      await enterApp(me.user);
      return;
    } catch (e) {
      clearToken();                       // expired or invalid: show the login screen
    }
  }
  showAuth();
}
start();
