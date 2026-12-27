/* ===== SkillPilot offline engine =====
   The same logic as backend/app/services.py, written in JavaScript so the website
   still works when no Python backend is running (for example when you double-click
   index.html). Data is stored in this browser only (localStorage). */
const SKILLPILOT_DATA = {"skills": {"Python": {"keywords": ["python"], "weeks": 2, "related": [], "activity": "Project: Write a script that cleans a list of student marks."}, "NumPy": {"keywords": ["numpy"], "weeks": 2, "related": ["Pandas"], "activity": "Activity: Solve 10 array problems and share your notebook."}, "Pandas": {"keywords": ["pandas"], "weeks": 2, "related": ["NumPy"], "activity": "Project: Analyze a sample sales CSV with Pandas."}, "SQL": {"keywords": ["sql", "mysql", "postgresql"], "weeks": 2, "related": [], "activity": "Project: Design a small database and write 10 queries."}, "Git": {"keywords": ["git", "github"], "weeks": 1, "related": [], "activity": "Activity: Create a repository with at least 5 commits."}, "Statistics": {"keywords": ["statistics", "statistical", "probability"], "weeks": 2, "related": [], "activity": "Activity: Summarize a dataset using mean, median, and spread."}, "Machine Learning": {"keywords": ["machine learning"], "weeks": 3, "related": ["scikit-learn", "Deep Learning"], "activity": "Project: Train a simple model and report its accuracy."}, "Deep Learning": {"keywords": ["deep learning", "neural network", "neural networks", "tensorflow", "pytorch"], "weeks": 4, "related": ["Machine Learning"], "activity": "Project: Train a small neural network on a sample dataset."}, "Model Deployment": {"keywords": ["model deployment", "deploy models", "flask", "fastapi", "docker"], "weeks": 2, "related": ["REST APIs"], "activity": "Project: Serve a trained model through a small web API."}, "scikit-learn": {"keywords": ["scikit-learn", "scikit learn", "sklearn"], "weeks": 1, "related": ["Machine Learning"], "activity": "Project: Train and test a classifier with scikit-learn."}, "Data Visualization": {"keywords": ["data visualization", "matplotlib", "seaborn", "tableau", "power bi"], "weeks": 2, "related": ["Excel"], "activity": "Project: Build a one-page chart report from a dataset."}, "Excel": {"keywords": ["excel"], "weeks": 1, "related": [], "activity": "Activity: Build a spreadsheet with formulas and a pivot table."}, "HTML": {"keywords": ["html", "html5"], "weeks": 1, "related": [], "activity": "Project: Build a personal page with semantic HTML."}, "CSS": {"keywords": ["css", "css3"], "weeks": 2, "related": [], "activity": "Project: Style your page with Flexbox and Grid."}, "JavaScript": {"keywords": ["javascript"], "weeks": 3, "related": [], "activity": "Project: Build a to-do list with JavaScript."}, "Responsive Design": {"keywords": ["responsive"], "weeks": 2, "related": ["CSS"], "activity": "Activity: Make your page work on phone, tablet, and desktop."}, "React": {"keywords": ["react"], "weeks": 3, "related": ["JavaScript"], "activity": "Project: Build a small app with React components."}, "REST APIs": {"keywords": ["rest api", "rest apis", "restful"], "weeks": 2, "related": [], "activity": "Project: Build a small API with GET and POST routes."}, "Testing": {"keywords": ["unit test", "unit tests", "unit testing", "pytest", "testing"], "weeks": 2, "related": [], "activity": "Activity: Write 10 unit tests for one of your projects."}}, "careers": {"ai": {"name": "AI Engineer", "skills": [{"skill": "Python", "relevance": 5, "why": "The main language used for AI and data work."}, {"skill": "NumPy", "relevance": 3, "why": "Fast number handling that most data libraries build on."}, {"skill": "Pandas", "relevance": 4, "why": "The standard tool for cleaning and exploring tables of data."}, {"skill": "SQL", "relevance": 3, "why": "Lets you pull data out of company databases."}, {"skill": "Git", "relevance": 2, "why": "Tracks your code changes and lets you work in a team."}, {"skill": "Statistics", "relevance": 4, "why": "Helps you understand data and judge whether a model's results can be trusted."}, {"skill": "Machine Learning", "relevance": 5, "why": "The core of AI work: training models that learn patterns from data."}, {"skill": "Deep Learning", "relevance": 5, "why": "Powers image, language, and speech systems built with neural networks."}, {"skill": "Model Deployment", "relevance": 4, "why": "Turns a trained model into a tool people can actually use."}]}, "data": {"name": "Data Analyst", "skills": [{"skill": "Python", "relevance": 4, "why": "Automates data cleaning and analysis."}, {"skill": "SQL", "relevance": 5, "why": "Lets you pull data out of company databases."}, {"skill": "Pandas", "relevance": 5, "why": "The standard tool for cleaning and exploring tables of data."}, {"skill": "Git", "relevance": 2, "why": "Tracks your code changes and lets you work in a team."}, {"skill": "Data Visualization", "relevance": 5, "why": "Charts help you explain findings to people who do not read code."}, {"skill": "Statistics", "relevance": 4, "why": "Lets you separate real trends from random noise."}, {"skill": "Excel", "relevance": 4, "why": "Most teams still share and review data in spreadsheets."}]}, "web": {"name": "Web Developer", "skills": [{"skill": "HTML", "relevance": 5, "why": "The structure of every web page."}, {"skill": "CSS", "relevance": 5, "why": "Controls layout, color, and the look of a site."}, {"skill": "JavaScript", "relevance": 5, "why": "Adds interactivity such as menus, forms, and live updates."}, {"skill": "Git", "relevance": 3, "why": "Tracks your code changes and lets you work in a team."}, {"skill": "Responsive Design", "relevance": 4, "why": "Makes sites work on phones, tablets, and desktops."}, {"skill": "React", "relevance": 4, "why": "A popular library for building larger interactive apps."}]}, "ml": {"name": "Machine Learning Engineer", "skills": [{"skill": "Python", "relevance": 5, "why": "The main language used for machine learning."}, {"skill": "NumPy", "relevance": 4, "why": "Fast number handling that most data libraries build on."}, {"skill": "Pandas", "relevance": 4, "why": "The standard tool for cleaning and exploring tables of data."}, {"skill": "SQL", "relevance": 2, "why": "Lets you pull data out of company databases."}, {"skill": "Git", "relevance": 2, "why": "Tracks your code changes and lets you work in a team."}, {"skill": "Statistics", "relevance": 5, "why": "Underpins model evaluation, testing, and feature choices."}, {"skill": "Machine Learning", "relevance": 5, "why": "You need the core algorithms before building production systems."}, {"skill": "scikit-learn", "relevance": 5, "why": "A beginner-friendly Python library for training and testing models."}]}}, "jobs": [{"id": 1, "title": "AI Engineer Intern", "company": "Orbit AI Studio (Sample Data)", "description": "Support the AI team by training small models in Python and cleaning datasets with Pandas and NumPy. Basic machine learning and statistics knowledge is expected.", "experience_level": "Entry", "career_key": "ai", "skills": ["Python", "Pandas", "NumPy", "Machine Learning", "Statistics"]}, {"id": 2, "title": "Junior AI Engineer", "company": "Kestrel Labs (Sample Data)", "description": "Build and test deep learning models for text and image tasks. You will use Python and PyTorch, keep code in Git, and help deploy models behind a REST API.", "experience_level": "Junior", "career_key": "ai", "skills": ["Python", "Deep Learning", "Machine Learning", "Git", "REST APIs", "Model Deployment"]}, {"id": 3, "title": "AI Developer", "company": "Brightline AI (Sample Data)", "description": "Turn trained models into services with FastAPI and Docker. Work with SQL databases and write unit tests in pytest.", "experience_level": "Junior", "career_key": "ai", "skills": ["Python", "Model Deployment", "SQL", "Testing", "Git"]}, {"id": 4, "title": "Applied AI Associate", "company": "Helix Research (Sample Data)", "description": "Apply machine learning and statistics to business problems using Python, Pandas and scikit-learn. Present results with matplotlib charts.", "experience_level": "Junior", "career_key": "ai", "skills": ["Python", "Pandas", "Machine Learning", "Statistics", "scikit-learn", "Data Visualization"]}, {"id": 5, "title": "Deep Learning Trainee", "company": "Nimbus Neural (Sample Data)", "description": "Train neural network models with TensorFlow, track experiments in Git, and use NumPy for data preparation.", "experience_level": "Entry", "career_key": "ai", "skills": ["Python", "NumPy", "Deep Learning", "Git"]}, {"id": 6, "title": "AI Engineer", "company": "Vertex Cognition (Sample Data)", "description": "Own the full model lifecycle: data in SQL, training in Python, statistics for validation, machine learning and deep learning methods, and model deployment with Docker.", "experience_level": "Mid", "career_key": "ai", "skills": ["Python", "SQL", "Statistics", "Machine Learning", "Deep Learning", "Model Deployment"]}, {"id": 7, "title": "Junior Python AI Developer", "company": "Lumen Data Works (Sample Data)", "description": "Write clean Python code for AI features, maintain Git history, use Pandas for preprocessing, and connect services through a REST API.", "experience_level": "Entry", "career_key": "ai", "skills": ["Python", "Pandas", "Git", "REST APIs"]}, {"id": 8, "title": "Junior Data Analyst", "company": "Northwind Analytics (Sample Data)", "description": "Pull data with SQL, clean it with Python and Pandas, and build dashboards using Tableau or Power BI.", "experience_level": "Entry", "career_key": "data", "skills": ["Python", "SQL", "Pandas", "Data Visualization"]}, {"id": 9, "title": "Business Data Analyst", "company": "Meridian Retail (Sample Data)", "description": "Analyse sales data in Excel and SQL, apply basic statistics, and report trends with clear charts.", "experience_level": "Junior", "career_key": "data", "skills": ["Excel", "SQL", "Statistics", "Data Visualization"]}, {"id": 10, "title": "Data Analyst Intern", "company": "Greenleaf Insights (Sample Data)", "description": "Clean spreadsheets in Excel, write simple SQL queries, and use Python for repeat reports. Git is used for sharing scripts.", "experience_level": "Entry", "career_key": "data", "skills": ["Excel", "SQL", "Python", "Git"]}, {"id": 11, "title": "Reporting Analyst", "company": "Summit Metrics (Sample Data)", "description": "Create weekly reports with Excel and data visualization tools such as Power BI. Use SQL for extracts and statistics for checks.", "experience_level": "Junior", "career_key": "data", "skills": ["Excel", "SQL", "Data Visualization", "Statistics"]}, {"id": 12, "title": "Data Analyst", "company": "Kestrel Insights (Sample Data)", "description": "Use Python, Pandas and matplotlib to explore data, SQL to query warehouses, statistics to test findings, and Git to track notebooks.", "experience_level": "Mid", "career_key": "data", "skills": ["Python", "Pandas", "SQL", "Statistics", "Data Visualization", "Git"]}, {"id": 13, "title": "Marketing Data Analyst", "company": "Pulse Media (Sample Data)", "description": "Analyse campaign results with SQL and Excel, visualise them with Tableau, and use probability and statistical tests.", "experience_level": "Junior", "career_key": "data", "skills": ["SQL", "Excel", "Data Visualization", "Statistics"]}, {"id": 14, "title": "Junior BI Analyst", "company": "Atlas Reporting (Sample Data)", "description": "Build dashboards using Power BI and SQL, and automate data cleaning in Python with Pandas.", "experience_level": "Junior", "career_key": "data", "skills": ["SQL", "Data Visualization", "Python", "Pandas"]}, {"id": 15, "title": "Web Developer Trainee", "company": "Pixel Forge (Sample Data)", "description": "Build web pages using HTML, CSS and JavaScript. Make layouts responsive and keep code in Git.", "experience_level": "Entry", "career_key": "web", "skills": ["HTML", "CSS", "JavaScript", "Git", "Responsive Design"]}, {"id": 16, "title": "Junior Frontend Developer", "company": "Bluebird Digital (Sample Data)", "description": "Create interactive interfaces using React and JavaScript, styled with CSS and checked across screen sizes with responsive design.", "experience_level": "Junior", "career_key": "web", "skills": ["React", "JavaScript", "CSS", "Responsive Design", "Git"]}, {"id": 17, "title": "Frontend Developer", "company": "Cobalt Studio (Sample Data)", "description": "Develop React components, consume a REST API, write unit tests, and use Git every day. Strong HTML5 and CSS3 skills needed.", "experience_level": "Mid", "career_key": "web", "skills": ["React", "JavaScript", "HTML", "CSS", "REST APIs", "Testing", "Git"]}, {"id": 18, "title": "Website Intern", "company": "Maple Web Works (Sample Data)", "description": "Help update company websites with HTML, CSS and a little JavaScript. Learn responsive layouts on the job.", "experience_level": "Entry", "career_key": "web", "skills": ["HTML", "CSS", "JavaScript", "Responsive Design"]}, {"id": 19, "title": "Web Developer", "company": "Harbor Creative (Sample Data)", "description": "Build responsive marketing sites using HTML, CSS and JavaScript. Connect forms to a REST API and keep work in Git.", "experience_level": "Junior", "career_key": "web", "skills": ["HTML", "CSS", "JavaScript", "Responsive Design", "REST APIs", "Git"]}, {"id": 20, "title": "UI Developer", "company": "Orchid Interfaces (Sample Data)", "description": "Turn designs into accessible, responsive pages using HTML5, CSS3 and React.", "experience_level": "Junior", "career_key": "web", "skills": ["HTML", "CSS", "React", "Responsive Design"]}, {"id": 21, "title": "Junior Full-Stack Developer", "company": "Anchor Apps (Sample Data)", "description": "Work on JavaScript and React front ends with a Python and SQL backend. Use Git, REST APIs and unit testing.", "experience_level": "Mid", "career_key": "web", "skills": ["JavaScript", "React", "Python", "SQL", "REST APIs", "Git", "Testing"]}, {"id": 22, "title": "Machine Learning Intern", "company": "Orbit AI Studio (Sample Data)", "description": "Train and evaluate simple models with scikit-learn, and prepare data with Pandas and NumPy.", "experience_level": "Entry", "career_key": "ml", "skills": ["Python", "NumPy", "Pandas", "Machine Learning", "scikit-learn"]}, {"id": 23, "title": "Junior ML Engineer", "company": "Quantum Leaf (Sample Data)", "description": "Build, test and tune machine learning models, check results with statistics, and track code in Git. Use SQL to prepare features.", "experience_level": "Junior", "career_key": "ml", "skills": ["Python", "Machine Learning", "Statistics", "SQL", "Git", "scikit-learn"]}, {"id": 24, "title": "Data Science Associate", "company": "Kestrel Insights (Sample Data)", "description": "Use Python, Pandas, SQL, statistics and machine learning to answer business questions.", "experience_level": "Junior", "career_key": "ml", "skills": ["Python", "Pandas", "SQL", "Statistics", "Machine Learning"]}, {"id": 25, "title": "ML Engineer", "company": "Vertex Cognition (Sample Data)", "description": "Develop machine learning pipelines using scikit-learn and NumPy, apply statistics for evaluation, deploy with FastAPI, and write pytest tests.", "experience_level": "Mid", "career_key": "ml", "skills": ["Python", "NumPy", "Machine Learning", "scikit-learn", "Statistics", "Model Deployment", "Testing"]}, {"id": 26, "title": "ML Research Assistant", "company": "Aurora Labs (Sample Data)", "description": "Run experiments on classic algorithms in Python with NumPy and Pandas, document statistics and results, and use Git for reproducibility. Machine learning background preferred.", "experience_level": "Entry", "career_key": "ml", "skills": ["Python", "NumPy", "Pandas", "Statistics", "Machine Learning", "Git"]}, {"id": 27, "title": "Applied ML Trainee", "company": "Lumen Data Works (Sample Data)", "description": "Learn to train machine learning models with scikit-learn, evaluate them with statistics, and visualise results with matplotlib.", "experience_level": "Entry", "career_key": "ml", "skills": ["Python", "scikit-learn", "Statistics", "Data Visualization", "Machine Learning"]}, {"id": 28, "title": "Junior MLOps Engineer", "company": "Nimbus Cloud (Sample Data)", "description": "Package machine learning models with Docker, serve them through a REST API, and run tests. Git and Python knowledge required.", "experience_level": "Junior", "career_key": "ml", "skills": ["Python", "Machine Learning", "Model Deployment", "REST APIs", "Testing", "Git"]}], "formula": {"name": "Skill-upgrade priority estimate (0 to 100)", "equation": "100 x (0.35 x demand + 0.30 x relevance + 0.20 x ease + 0.15 x match gain)", "weights": {"demand": 0.35, "relevance": 0.3, "ease": 0.2, "match_gain": 0.15}, "parts": [{"key": "demand", "label": "Demand (35%)", "text": "How many of the sample job postings ask for the skill."}, {"key": "relevance", "label": "Career relevance (30%)", "text": "How important the skill is for your chosen career, rated 1 to 5 in careers.json."}, {"key": "ease", "label": "Learning effort (20%)", "text": "Skills that take fewer weeks score higher. 1 week = 1.0 and 5 or more weeks = 0.2."}, {"key": "match_gain", "label": "Job-match gain (15%)", "text": "How much your average match with the sample jobs for this career would rise. 15 points or more earns the full score."}], "tiers": "High priority: 60 or more. Medium: 45 to 59. Lower: below 45.", "disclaimer": "This is a skill-upgrade priority estimate based on fictional sample data. It does not guarantee a higher salary, an interview or a job."}, "data_label": "Demonstration data: fictional sample job postings written for this college project. These are not live job-market statistics."};

const LocalEngine = (function () {
  const D = SKILLPILOT_DATA;
  const DB_KEY = "skillpilot-local-db";

  /* ----- tiny database in the browser ----- */
  let mem = null;
  function db() {
    if (mem) return mem;
    try { mem = JSON.parse(localStorage.getItem(DB_KEY)); } catch (e) { mem = null; }
    if (!mem) mem = { users: [], resumes: [], analyses: [], next: { user: 1, resume: 1, analysis: 1 } };
    mem.sessions = mem.sessions || [];       // demo-mode logins
    mem.resets = mem.resets || [];           // demo-mode password reset codes
    return mem;
  }
  function persist() { try { localStorage.setItem(DB_KEY, JSON.stringify(mem)); } catch (e) { /* ignore */ } }
  const now = () => new Date().toISOString();

  class Err extends Error { constructor(message, status) { super(message); this.status = status || 400; } }

  /* ----- skills ----- */
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const patterns = {};
  Object.keys(D.skills).forEach((s) => {
    patterns[s] = D.skills[s].keywords.map((k) => new RegExp("(^|[^a-z0-9+#])" + escapeRe(k.toLowerCase()) + "($|[^a-z0-9+#])"));
  });
  function extract(text) {
    const lower = (text || "").toLowerCase();
    return Object.keys(D.skills).filter((s) => patterns[s].some((p) => p.test(lower)));
  }
  function detectName(text) {
    const first = (text || "").split("\n").map((l) => l.trim()).find((l) => l);
    if (!first) return "";
    const ok = /^[A-Za-z][A-Za-z .'-]{1,38}$/.test(first) && first.split(/\s+/).length <= 4;
    return ok && !/resume|curriculum|cv/i.test(first) ? first : "";
  }
  function detectEmail(text) { const m = /[\w.+-]+@[\w-]+\.[\w.]+/.exec(text || ""); return m ? m[0] : ""; }

  const percent = (points, total) => (total ? Math.floor((points / total) * 100 + 0.5) : 0);
  function status(skill, have) {
    if (have.indexOf(skill) !== -1) return "matched";
    return (D.skills[skill].related || []).some((r) => have.indexOf(r) !== -1) ? "partial" : "missing";
  }
  function matchPercent(required, have) {
    let pts = 0;
    required.forEach((s) => { const st = status(s, have); pts += st === "matched" ? 1 : st === "partial" ? 0.5 : 0; });
    return percent(pts, required.length);
  }

  /* ----- scoring (same numbers as backend/app/scoring.py) ----- */
  const W = { demand: 0.35, relevance: 0.30, ease: 0.20, match_gain: 0.15 };
  const MAX_WEEKS = 5, CAP = 15, HIGH = 60, MEDIUM = 45;
  const r3 = (x) => Math.round(x * 1000) / 1000;
  const easeScore = (w) => r3(1 - (Math.max(1, Math.min(w, MAX_WEEKS)) - 1) / MAX_WEEKS);
  const gainScore = (g) => r3(Math.min(Math.max(g, 0) / CAP, 1));
  const priority = (p) => Math.round(100 * (W.demand * p.demand + W.relevance * p.relevance + W.ease * p.ease + W.match_gain * p.match_gain) * 10) / 10;
  const tier = (s) => (s >= HIGH ? "high" : s >= MEDIUM ? "medium" : "lower");

  /* ----- helpers ----- */
  function career(key) {
    const c = D.careers[key];
    if (!c) throw new Err("Unknown career '" + key + "'. Valid careers: " + Object.keys(D.careers).join(", ") + ".", 404);
    return c;
  }
  // Only YOUR resumes are visible. Someone else's resume looks like "not found".
  function resumeSkills(id, uid) {
    const r = db().resumes.find((x) => x.id === id && x.user_id === uid);
    if (!r) throw new Err("Resume not found. Please scan your resume again.", 404);
    return r;
  }
  function frequency() {
    const f = {};
    D.jobs.forEach((j) => j.skills.forEach((s) => { f[s] = (f[s] || 0) + 1; }));
    return f;
  }
  const plural = (n, w) => n + " " + w + (n === 1 ? "" : "s");

  function gap(key, have) {
    const c = career(key);
    const items = c.skills.map((s) => {
      const st = status(s.skill, have);
      return { skill: s.skill, status: st, relevance: s.relevance, why: s.why, weeks: D.skills[s.skill].weeks,
               because: st === "partial" ? D.skills[s.skill].related.filter((r) => have.indexOf(r) !== -1) : [] };
    });
    const matched = items.filter((i) => i.status === "matched");
    const partial = items.filter((i) => i.status === "partial");
    const missing = items.filter((i) => i.status === "missing");
    const f = frequency(), total = D.jobs.length;
    const demand = partial.concat(missing).map((i) => ({ skill: i.skill, status: i.status, job_count: f[i.skill] || 0,
      total_jobs: total, percent: percent(f[i.skill] || 0, total) }))
      .sort((a, b) => b.job_count - a.job_count || a.skill.localeCompare(b.skill));
    return { career: { key: key, name: c.name }, total_required: items.length,
      match_percent: percent(matched.length + 0.5 * partial.length, items.length),
      items: items, matched: matched, partial: partial, missing: missing, demand: demand, data_label: D.data_label };
  }

  function recommend(key, have, g) {
    g = g || gap(key, have);
    const f = frequency(), total = D.jobs.length;
    let cj = D.jobs.filter((j) => j.career_key === key);
    if (!cj.length) cj = D.jobs;
    const out = g.missing.map((item) => {
      const skill = item.skill, count = f[skill] || 0;
      const gains = [];
      let reach = 0;
      cj.forEach((j) => {
        if (j.skills.indexOf(skill) !== -1) {
          const before = matchPercent(j.skills, have), after = matchPercent(j.skills, have.concat([skill]));
          gains.push(after - before);
          if (before < 50 && after >= 50) reach++;
        } else gains.push(0);
      });
      const avg = gains.length ? gains.reduce((a, b) => a + b, 0) / gains.length : 0;
      const parts = { demand: total ? r3(count / total) : 0, relevance: r3(item.relevance / 5),
                      ease: easeScore(item.weeks), match_gain: gainScore(avg) };
      const score = priority(parts);
      let reason = skill + " appears in " + count + " of " + total + " sample job postings (" + percent(count, total) + "%). " +
        "It is rated " + item.relevance + "/5 for the " + g.career.name + " career. " +
        "A beginner can usually cover it in about " + plural(item.weeks, "week") + ". " +
        "Learning it would raise your average match with the " + cj.length + " sample " + g.career.name +
        " jobs by about " + Math.round(avg) + " points";
      reason += reach ? " and lift " + reach + " of them to a 50% match or more." : ".";
      return { skill: skill, priority_score: score, tier: tier(score), parts: parts, job_count: count, total_jobs: total,
        relevance: item.relevance, est_weeks: item.weeks, avg_match_gain: Math.round(avg * 10) / 10,
        jobs_reaching_50: reach, why: item.why, reason: reason };
    });
    out.sort((a, b) => b.priority_score - a.priority_score || a.skill.localeCompare(b.skill));
    out.forEach((r, i) => { r.rank = i + 1; });
    return out;
  }

  function roadmap(key, recs) {
    const steps = recs.slice(0, 5).map((r) => ({ id: r.skill, skill: r.skill, title: "Learn " + r.skill, desc: r.why,
      project: D.skills[r.skill].activity || "Project: Build a small project that uses " + r.skill + ".",
      est_weeks: r.est_weeks, priority_score: r.priority_score }));
    if (!steps.length) steps.push({ id: "capstone", skill: null, title: "Build a " + career(key).name + " capstone project",
      desc: "You cover every listed skill. Combine them in one complete project.",
      project: "Project: Build and document one end-to-end project.", est_weeks: 2, priority_score: null });
    steps.push({ id: "portfolio", skill: null, title: "GitHub Portfolio and Resume Preparation",
      desc: "Publish your work and present it clearly.",
      project: "Activity: Push your projects to GitHub and update your resume.", est_weeks: 1, priority_score: null });
    return steps;
  }

  function full(uid, resumeId, key) {
    const r = resumeSkills(resumeId, uid);
    const user = db().users.find((u) => u.id === r.user_id);
    const have = r.skills;
    const g = gap(key, have);
    const recs = recommend(key, have, g);
    const fit = Object.keys(D.careers).map((k) => ({ key: k, name: D.careers[k].name,
      match_percent: matchPercent(D.careers[k].skills.map((s) => s.skill), have) }))
      .sort((a, b) => b.match_percent - a.match_percent);
    return { resume: { id: r.id, user_id: r.user_id, filename: r.filename, name: user.name || "", email: user.email || "", skills: have },
      career: g.career, gap: g, recommendations: recs, roadmap: roadmap(key, recs), career_fit: fit,
      jobs_at_50: D.jobs.filter((j) => matchPercent(j.skills, have) >= 50).length,
      total_jobs: D.jobs.length, formula: D.formula, data_label: D.data_label };
  }

  function jobRows(jobs, have) {
    return jobs.map((j) => {
      const st = {};
      j.skills.forEach((s) => { st[s] = status(s, have); });
      const pick = (v) => j.skills.filter((s) => st[s] === v);
      return { id: j.id, title: j.title, company: j.company, description: j.description,
        experience_level: j.experience_level, career_key: j.career_key, skills: j.skills.slice(),
        match_percent: matchPercent(j.skills, have), matched_skills: pick("matched"),
        partial_skills: pick("partial"), missing_skills: pick("missing") };
    });
  }

  /* ----- request handler: same paths as the FastAPI backend ----- */
  const int = (v) => (v === null || v === undefined || v === "" ? null : parseInt(v, 10));

  // Who is logged in? (demo mode keeps sessions in this browser)
  function requireUser(token) {
    const D_ = db();
    const s = token ? D_.sessions.find((x) => x.token === token && x.exp > Date.now()) : null;
    const u = s ? D_.users.find((x) => x.id === s.uid) : null;
    if (!u) throw new Err("Your session has expired. Please log in again.", 401);
    return u;
  }

  function handle(path, method, body, token) {
    const url = new URL(path, "http://local");
    const p = url.pathname, q = url.searchParams, b = body || {};
    let m;
    if (method === "GET" && p === "/health") return { status: "ok", sample_jobs: D.jobs.length, data_label: D.data_label };

    const me = requireUser(token);            // everything below needs a login
    const uid = me.id;
    const D_ = db();

    if (method === "GET" && p === "/careers")
      return Object.keys(D.careers).map((k) => ({ key: k, name: D.careers[k].name, skill_count: D.careers[k].skills.length }));
    if ((m = /^\/careers\/(\w+)$/.exec(p)) && method === "GET") {
      const c = career(m[1]);
      return { key: m[1], name: c.name, required_skills: c.skills.map((s) => ({ skill: s.skill, relevance: s.relevance, why: s.why, weeks: D.skills[s.skill].weeks })) };
    }

    if (method === "POST" && p === "/skills/extract") {
      if (!String(b.text || "").trim()) throw new Err("Please send some text to scan.");
      const s = extract(b.text);
      return { skills: s, count: s.length };
    }

    if (method === "POST" && p === "/resume/analyze") {
      const text = String(b.text || "").trim();
      if (text.length < 20) throw new Err("The resume text is too short. Paste at least a few lines.");
      const skills = extract(text);
      if (!skills.length) throw new Err("No known skills were found. Make sure your resume lists skills such as Python, SQL or HTML.");
      const r = { id: D_.next.resume++, user_id: uid, filename: (b.filename || "").split(/[\\/]/).pop().slice(0, 120) || null, raw_text: text, skills: skills, created_at: now() };
      D_.resumes.push(r);
      persist();
      return { resume_id: r.id, user_id: uid, name: me.name, email: me.email, skills: skills, skill_count: skills.length };
    }

    if (method === "GET" && p === "/jobs") {
      const rid = int(q.get("resume_id")), c = q.get("career");
      const have = rid !== null ? resumeSkills(rid, uid).skills : [];
      let jobs = D.jobs;
      if (c) { career(c); jobs = jobs.filter((j) => j.career_key === c); }
      const rows = jobRows(jobs, have);
      return { data_label: D.data_label, count: rows.length, jobs: rows };
    }
    if (method === "GET" && p === "/jobs/demand") {
      const rid = int(q.get("resume_id")), limit = Math.max(1, Math.min(int(q.get("limit")) || 8, 50));
      const have = rid !== null ? resumeSkills(rid, uid).skills : [];
      const f = frequency(), total = D.jobs.length;
      const ranked = Object.keys(f).sort((a, b) => f[b] - f[a] || a.localeCompare(b)).slice(0, limit);
      return { data_label: D.data_label, total_jobs: total,
        skills: ranked.map((s) => ({ skill: s, job_count: f[s], percent: percent(f[s], total), have: have.indexOf(s) !== -1 })) };
    }

    if (method === "POST" && /^\/analysis\//.test(p)) {
      if (p === "/analysis/full") return full(uid, b.resume_id, b.career);
      let have;
      if (b.resume_id !== undefined && b.resume_id !== null) have = resumeSkills(b.resume_id, uid).skills;
      else if (Array.isArray(b.skills)) have = b.skills.filter((s) => D.skills[s]);
      else throw new Err("Send either a resume_id or a list of skills.");
      if (p === "/analysis/gap") return gap(b.career, have);
      if (p === "/analysis/recommend") { const g = gap(b.career, have); return { career: g.career, recommendations: recommend(b.career, have, g), formula: D.formula, data_label: D.data_label }; }
      if (p === "/analysis/roadmap") { const g = gap(b.career, have); return { career: g.career.name, steps: roadmap(b.career, recommend(b.career, have, g)), data_label: D.data_label }; }
      if (p === "/analysis/what-if") {
        const have2 = resumeSkills(b.resume_id, uid).skills;
        const extra = (b.learn || []).filter((s, i, a) => D.skills[s] && a.indexOf(s) === i);
        const after = have2.concat(extra.filter((s) => have2.indexOf(s) === -1));
        const c = career(b.career), req = c.skills.map((s) => s.skill);
        return { career: c.name, learn: extra, match_before: matchPercent(req, have2), match_after: matchPercent(req, after),
          jobs_before: D.jobs.filter((j) => matchPercent(j.skills, have2) >= 50).length,
          jobs_after: D.jobs.filter((j) => matchPercent(j.skills, after) >= 50).length };
      }
    }

    if (method === "POST" && p === "/history") {
      const result = full(uid, b.resume_id, b.career);
      result.saved_at = now();
      const a = { id: D_.next.analysis++, user_id: uid, career_key: b.career, match_percent: result.gap.match_percent,
        note: String(b.note || "").trim().slice(0, 300) || null, created_at: result.saved_at, result: result };
      D_.analyses.push(a);
      persist();
      return { id: a.id, created_at: a.created_at, career: result.career.name, match_percent: a.match_percent, note: a.note };
    }
    if (method === "GET" && p === "/history") {
      const list = D_.analyses.filter((a) => a.user_id === uid).sort((a, b) => b.id - a.id).map((a) => ({
        id: a.id, created_at: a.created_at, career_key: a.career_key, career_name: D.careers[a.career_key].name,
        match_percent: a.match_percent, note: a.note, top_skills: a.result.recommendations.slice(0, 3).map((r) => r.skill) }));
      return { count: list.length, history: list };
    }
    if ((m = /^\/history\/(\d+)$/.exec(p))) {
      const idx = D_.analyses.findIndex((a) => a.id === parseInt(m[1], 10) && a.user_id === uid);
      if (idx === -1) throw new Err("Saved analysis not found.", 404);
      if (method === "GET") { const a = D_.analyses[idx]; return { id: a.id, note: a.note, created_at: a.created_at, result: a.result }; }
      if (method === "DELETE") { const id = D_.analyses[idx].id; D_.analyses.splice(idx, 1); persist(); return { deleted: id }; }
    }

    if ((m = /^\/profile\/(\d+)$/.exec(p))) {
      if (parseInt(m[1], 10) !== uid) throw new Err("Profile not found.", 404);     // only your own profile
      const view = { id: me.id, name: me.name, email: me.email, career_goal: me.career_goal || "", created_at: me.created_at };
      if (method === "GET") return view;
      if (method === "PUT") {
        const name = String(b.name || "").split(/\s+/).filter(Boolean).join(" "), goal = String(b.career_goal || "").trim();
        if (name.length < 2 || name.length > 80) throw new Err("Name must be between 2 and 80 characters.");
        if (goal) career(goal);
        me.name = name; me.career_goal = goal;
        persist();
        return { id: me.id, name: me.name, email: me.email, career_goal: me.career_goal, created_at: me.created_at };
      }
    }
    throw new Err("No such endpoint: " + p, 404);
  }

  /* =====================================================================
     DEMO-MODE ACCOUNTS (sign up, log in, log out, reset password)
     DEMONSTRATION ONLY: everything lives in this browser's localStorage, so it is NOT
     real server security. Passwords are still never stored as text: they are hashed
     with PBKDF2-SHA256 (210,000 rounds, random salt) using the browser's Web Crypto.
     The real, secure version is the Python backend (backend/app/auth.py).
     ===================================================================== */
  const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  const ITERATIONS = 210000, MAX_FAILS = 5, LOCK_MS = 10 * 60 * 1000;
  const fails = {};                                   // {key: [timestamps]} (memory only)
  const hex = (u8) => Array.from(u8).map((x) => x.toString(16).padStart(2, "0")).join("");
  const unhex = (s) => new Uint8Array((s.match(/../g) || []).map((x) => parseInt(x, 16)));
  const b64url = (u8) => btoa(String.fromCharCode.apply(null, u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

  async function pbkdf2(password, salt, iterations) {
    if (!window.crypto || !crypto.subtle) throw new Err("Secure password hashing is not available in this browser. Open the page from http://localhost or the Python backend.", 400);
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: salt, iterations: iterations }, key, 256));
  }
  async function hashPassword(password) {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    return "pbkdf2_sha256$" + ITERATIONS + "$" + hex(salt) + "$" + hex(await pbkdf2(password, salt, ITERATIONS));
  }
  async function verifyPassword(password, stored) {
    const parts = String(stored || "").split("$");
    if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
    const got = hex(await pbkdf2(password, unhex(parts[2]), parseInt(parts[1], 10)));
    let diff = got.length ^ parts[3].length;                       // compare without stopping early
    for (let i = 0; i < got.length; i++) diff |= got.charCodeAt(i) ^ (parts[3].charCodeAt(i) || 0);
    return diff === 0;
  }

  function cleanEmail(e) {
    e = String(e || "").trim().toLowerCase();
    if (!EMAIL_RE.test(e) || e.length > 120) throw new Err("Please enter a valid email address, for example name@example.com.");
    return e;
  }
  function checkPassword(p) {
    p = String(p || "");
    if (p.length < 8) throw new Err("Password must be at least 8 characters long.");
    if (p.length > 128) throw new Err("Password must be 128 characters or fewer.");
    if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) throw new Err("Password must contain at least one letter and one number.");
    return p;
  }
  function cleanName(n) {
    n = String(n || "").split(/\s+/).filter(Boolean).join(" ");
    if (n.length < 2) throw new Err("Please enter your full name (at least 2 characters).");
    if (n.length > 80) throw new Err("Name must be 80 characters or fewer.");
    return n;
  }
  function checkLocked(key) {
    fails[key] = (fails[key] || []).filter((t) => t > Date.now() - LOCK_MS);
    if (fails[key].length >= MAX_FAILS) throw new Err("Too many failed attempts. Please try again in about " + Math.ceil((fails[key][0] + LOCK_MS - Date.now()) / 60000) + " minute(s).", 429);
  }
  const recordFail = (key) => { (fails[key] = fails[key] || []).push(Date.now()); };

  function newSession(uid, remember) {
    const D_ = db();
    const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
    const exp = Date.now() + (remember ? 30 * 24 : 12) * 3600 * 1000;
    D_.sessions = D_.sessions.filter((s) => s.exp > Date.now());
    D_.sessions.push({ token: token, uid: uid, exp: exp });
    persist();
    return { token: token, expires_at: new Date(exp).toISOString() };
  }
  const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email });

  async function authCall(path, method, body, token) {
    const D_ = db(), b = body || {};
    if (method === "POST" && path === "/auth/signup") {
      const name = cleanName(b.name), email = cleanEmail(b.email), pw = checkPassword(b.password);
      if (D_.users.some((u) => u.email_lower === email)) throw new Err("An account with this email already exists. Please log in instead.", 409);
      const u = { id: D_.next.user++, name: name, email: email, email_lower: email, pw: await hashPassword(pw), career_goal: "", created_at: now() };
      D_.users.push(u);
      persist();
      return Object.assign(newSession(u.id, false), { user: publicUser(u) });
    }
    if (method === "POST" && path === "/auth/login") {
      const email = String(b.email || "").trim().toLowerCase();
      if (!email || !b.password) throw new Err("Please enter your email and password.");
      checkLocked(email);
      const u = D_.users.find((x) => x.email_lower === email && x.pw);
      const ok = u ? await verifyPassword(b.password, u.pw) : (await hashPassword(b.password), false);
      if (!ok) { recordFail(email); throw new Err("Incorrect email or password.", 401); }
      delete fails[email];
      return Object.assign(newSession(u.id, !!b.remember), { user: publicUser(u) });
    }
    if (method === "POST" && path === "/auth/logout") {
      D_.sessions = D_.sessions.filter((s) => s.token !== token);
      persist();
      return { logged_out: true };
    }
    if (method === "GET" && path === "/auth/me") return { user: publicUser(requireUser(token)) };
    if (method === "POST" && path === "/auth/forgot") {
      const email = String(b.email || "").trim().toLowerCase();
      if (!EMAIL_RE.test(email)) throw new Err("Please enter a valid email address.");
      checkLocked("forgot:" + email); recordFail("forgot:" + email);
      const u = D_.users.find((x) => x.email_lower === email);
      const out = { message: "Demo mode: there is no email service, so the reset code is shown right here on screen." };
      if (u) {
        const code = hex(crypto.getRandomValues(new Uint8Array(5))).toUpperCase();
        D_.resets = D_.resets.filter((r) => r.uid !== u.id).concat([{ uid: u.id, code: code, exp: Date.now() + 15 * 60 * 1000 }]);
        persist();
        out.demo_code = code;
      }
      return out;
    }
    if (method === "POST" && path === "/auth/reset") {
      const email = String(b.email || "").trim().toLowerCase(), code = String(b.code || "").trim().toUpperCase();
      const pw = checkPassword(b.new_password);
      checkLocked("reset:" + email);
      const u = D_.users.find((x) => x.email_lower === email);
      const r = u ? D_.resets.find((x) => x.uid === u.id && x.code === code && x.exp > Date.now()) : null;
      if (!r) { recordFail("reset:" + email); throw new Err("That reset code is not valid or has expired. Please request a new one."); }
      u.pw = await hashPassword(pw);
      D_.resets = D_.resets.filter((x) => x !== r);
      D_.sessions = D_.sessions.filter((s) => s.uid !== u.id);
      persist();
      return { message: "Password changed. You can now log in with your new password." };
    }
    throw new Err("No such endpoint: " + path, 404);
  }

  return {
    // Data requests (synchronous). `token` is the logged-in session token.
    handle: function (path, method, body, token) { return JSON.parse(JSON.stringify(handle(path, method, body, token))); },
    // Account requests (asynchronous because password hashing takes a moment).
    authCall: async function (path, method, body, token) { return JSON.parse(JSON.stringify(await authCall(path, method, body, token))); }
  };
})();
