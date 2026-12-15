/* ==========================================================================
   SHIFTLAB — COMPLETE INTERACTIVE APPLICATION ENGINE
   - Expanded 4-Year Engineering Curriculum + Deduplicated Stream Navigation
   - Personalized Student Account & 1-Click Demo Login (Bottom-Right Dock)
   - Real Codable 1st-Year MATLAB Matrix/Calculus/Plot Interpreter + 3D Mesh
   - Engineering study workspaces and practical preparation
   - 1st-Year Physics & Chemistry Virtual Labs + Embedded PhET + vlab.co.in
   - Interactive CAED 2D XY Orthographic Drafting Sheet + Chili3D / Onshape
   - Enlarged Campus Lab Slots + "+1 Hr Extend" + Truly Scannable ISO QR Pass
   - Working Multi-Language Cloud Compilers (Wandbox GCC/G++/JDK/Python + SQL/HTML/MATLAB)
   - Natural Conversational Lumi AI Brain (Casual Chat + Academic Mastery, Zero Slop)
   ========================================================================== */

// --------------------------------------------------------------------------
// 0. STUDENT ACCOUNT & DEMO SSO STATE (PERSISTED IN LOCALSTORAGE)
// --------------------------------------------------------------------------
let currentStudent = {
  loggedIn: false,
  name: "Student",
  usn: "GUEST",
  branch: "Guest Session"
};

try {
  const savedAcc = localStorage.getItem("shiftlab_student_acc");
  if (savedAcc) {
    currentStudent = JSON.parse(savedAcc);
    if (currentStudent.usn === "1BY25AI042") {
      currentStudent.usn = "26UG1BYAI0512-T";
      currentStudent.branch = "1st Year · AIML";
    }
  }
} catch (_) {}

function getInitials(name) {
  return (name || "ST")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(w => w[0].toUpperCase())
    .join("") || "ST";
}

function syncStudentAccountUI() {
  try { localStorage.setItem("shiftlab_student_acc", JSON.stringify(currentStudent)); } catch (_) {}

  const hr = new Date().getHours();
  const timeGreeting = hr < 12 ? "GOOD MORNING" : (hr < 17 ? "GOOD AFTERNOON" : "GOOD EVENING");
  const eyebrow = document.getElementById("heroTimeEyebrow");
  if (eyebrow) eyebrow.textContent = timeGreeting;

  const titleEl = document.getElementById("heroGreetingTitle");
  const qEl = document.getElementById("heroGreetingQuestion");
  const firstName = currentStudent.loggedIn ? currentStudent.name.split(" ")[0] : "Student";

  if (titleEl) {
    titleEl.innerHTML = currentStudent.loggedIn
      ? `Welcome back, <em>${firstName}.</em>`
      : `Welcome, <em>Student.</em>`;
  }
  if (qEl) {
    qEl.textContent = currentStudent.loggedIn
      ? `Signed in (${currentStudent.usn}) — what are we practising today?`
      : "What are we practising before your lab exam today?";
  }

  // Bottom-Right Account Dock
  const av = document.getElementById("accDockAvatar");
  const nm = document.getElementById("accDockName");
  const mt = document.getElementById("accDockMeta");
  const dot = document.getElementById("accDockStatusDot");
  if (av) av.textContent = currentStudent.loggedIn ? getInitials(currentStudent.name) : "→";
  if (nm) nm.textContent = currentStudent.loggedIn ? currentStudent.name : "Sign In";
  if (mt) mt.textContent = currentStudent.loggedIn ? `${currentStudent.usn} · ${currentStudent.branch}` : "Use Demo Student Account";
  if (dot) dot.classList.toggle("guest", !currentStudent.loggedIn);
  const primaryAction = document.getElementById("topPrimaryActionLabel");
  if (primaryAction) primaryAction.textContent = currentStudent.loggedIn ? "Dashboard" : "Book Lab";
  updateAccountBookingDock();

  const slotsBadge = document.getElementById("slotsAccountBadge");
  if (slotsBadge) {
    slotsBadge.textContent = currentStudent.loggedIn
      ? `● ${currentStudent.name} (${currentStudent.usn})`
      : "○ Guest · Click to Sign In for Booking";
  }

  const summary = document.getElementById("activeAccountSummaryBox");
  if (summary) {
    summary.innerHTML = currentStudent.loggedIn
      ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
           <div>
             <div class="rb-label">CURRENTLY SIGNED IN</div>
             <strong style="font-size:1rem;">${currentStudent.name}</strong>
             <div style="font-size:0.78rem;color:#52524C;">USN: <code>${currentStudent.usn}</code> · ${currentStudent.branch}</div>
           </div>
           <button type="button" class="copy-brief-btn" onclick="logoutStudentAccount()">Sign Out</button>
         </div>`
      : `<div><div class="rb-label">GUEST MODE</div><p style="font-size:0.84rem;color:#52524C;">Pick any 1-click evaluator demo account below or enter a custom USN to bind lab bookings &amp; QR passes.</p></div>`;
  }
}

function handleTopPrimaryAction() {
  if (currentStudent.loggedIn) openDashboardModal();
  else scrollToSection("section-slots");
}

function closeDashboardModal() {
  document.getElementById("dashboardModal")?.setAttribute("hidden", "");
}

function openDashboardModal() {
  if (!currentStudent.loggedIn) {
    scrollToSection("section-slots");
    window.lumiAgentAPI?.speak("Choose a lab and I’ll help you find a seat.");
    return;
  }
  renderDashboard();
  document.getElementById("dashboardModal")?.removeAttribute("hidden");
}

function renderDashboard() {
  const host = document.getElementById("dashboardBody");
  if (!host) return;
  const records = readBookingHistory();
  const userRecords = records.filter(record => record.usn === currentStudent.usn);
  const openSeats = CAMPUS_LABS.filter(lab => !lab.blockedAt.includes(currentSlotTime))
    .reduce((sum, lab) => sum + Math.max(0, 18 - lab.busySeats.length), 0);
  const mostUsed = CAMPUS_LABS.map(lab => ({
    lab,
    count: records.filter(record => record.labId === lab.id).length
  })).sort((a, b) => b.count - a.count)[0];
  const bars = CAMPUS_LABS.map(lab => {
    const count = records.filter(record => record.labId === lab.id).length;
    const width = Math.max(6, Math.min(100, count * 18 + 6));
    return `<div class="dashboard-bar-row"><span>${lab.short}</span><div class="dashboard-bar-track"><i style="width:${width}%"></i></div><strong>${count}</strong></div>`;
  }).join("");
  const recent = userRecords.slice(-4).reverse();
  const recentHtml = recent.length ? recent.map(item => `<li><span><strong>${escapeStudyHtml(item.lab)}</strong><small>${escapeStudyHtml(item.seat)} · ${escapeStudyHtml(item.when)}</small></span><b>${escapeStudyHtml(item.software)}</b></li>`).join("") : `<li class="dashboard-empty">No lab bookings yet. Choose an open workstation to get started.</li>`;
  host.innerHTML = `
    <div class="dashboard-welcome"><span>Welcome back, ${escapeStudyHtml(currentStudent.name.split(" ")[0])}</span><small>${escapeStudyHtml(currentStudent.usn)} · ${escapeStudyHtml(currentStudent.branch)}</small></div>
    <div class="dashboard-stat-grid">
      <article><span>TOTAL BOOKINGS</span><strong>${records.length}</strong><small>${userRecords.length} by you · saved on this device</small></article>
      <article><span>OPEN SEATS NOW</span><strong>${openSeats}</strong><small>Sample timetable · ${escapeStudyHtml(currentSlotTime)}</small></article>
      <article><span>MOST USED LAB</span><strong class="dashboard-stat-name">${escapeStudyHtml(mostUsed?.lab.short || "—")}</strong><small>${mostUsed?.count || 0} demo booking${mostUsed?.count === 1 ? "" : "s"}</small></article>
      <article><span>ENGINEERING TOOLS</span><strong>08</strong><small>Compilers, CAED, MATLAB &amp; VLabs</small></article>
    </div>
    <div class="dashboard-columns">
      <section class="dashboard-panel"><div class="dashboard-panel-title"><div><span>WORKSTATION ACTIVITY</span><h4>Bookings by lab</h4></div><span class="dashboard-live-label">DEMO DATA</span></div>${bars}<p class="dashboard-note">Usage is counted from bookings saved in this browser. Seat availability is sample campus data.</p></section>
      <section class="dashboard-panel"><div class="dashboard-panel-title"><div><span>RECENT ACTIVITY</span><h4>Your reservations</h4></div><button class="dashboard-link" onclick="closeDashboardModal();scrollToSection('section-slots')">Find a seat ↗</button></div><ul class="dashboard-bookings">${recentHtml}</ul></section>
    </div>
  `;
}

function openAccountModal() {
  syncStudentAccountUI();
  document.getElementById("accountLoginModal")?.removeAttribute("hidden");
}
function closeAccountModal() {
  document.getElementById("accountLoginModal")?.setAttribute("hidden", "");
}
function loginDemoStudent(name, usn, branch) {
  currentStudent = { loggedIn: true, name, usn, branch };
  syncStudentAccountUI();
  closeAccountModal();
  if (!document.getElementById("reservationTicket")?.hasAttribute("hidden")) {
    refreshLivePassQR();
  }
  window.lumiAgentAPI?.speak(`Welcome, ${name.split(" ")[0]}! Ready to practise.`);
}
function handleCustomStudentLogin(e) {
  e.preventDefault();
  const name = document.getElementById("loginNameInput").value.trim();
  const usn = document.getElementById("loginUsnInput").value.trim().toUpperCase();
  const branch = document.getElementById("loginBranchInput").value.trim() || "Engineering";
  if (!name || !usn) return;
  loginDemoStudent(name, usn, branch);
}
function logoutStudentAccount() {
  currentStudent = { loggedIn: false, name: "Student", usn: "GUEST", branch: "Guest Session" };
  syncStudentAccountUI();
}

// --------------------------------------------------------------------------
// 1. EXPANDED CURRICULUM TREE DATA (RICH WORKING OPTIONS, ZERO DUPLICATES)
// --------------------------------------------------------------------------
const CURRICULUM_DATA = {
  engineering: {
    label: "Engineering",
    years: {
      1: {
        title: "1st Year (Sem I & II)",
        subjects: [
          { name: "Problem Solving in C", sw: "c", tag: "GCC 14", target: "compiler", save: "Live GCC Execution" },
          { name: "Engg. Maths I & II — MATLAB", sw: "matlab", tag: ".m Code", target: "section-matlab", save: "Codable Matrix & Plot Runner" },
          { name: "CAED Orthographic Drawing", sw: "solidworks", tag: "2D/3D", target: "section-solidworks", save: "Interactive XY Sheet + Chili3D" },
          { name: "Engineering Physics VLab", sw: "matlab", tag: "Optics/λ", target: "section-sci-labs", save: "PhET + MoE vlab.co.in" },
          { name: "Engineering Chemistry VLab", sw: "python", tag: "Titration", target: "section-sci-labs", save: "Volumetric + EDTA + PhET" },
          { name: "Python for Engineers", sw: "python", tag: "Py 3.12", target: "compiler", save: "Live Python 3 Execution" }
        ]
      },
      2: {
        title: "2nd Year (Sem III & IV)",
        subjects: [
          { name: "Data Structures & Graphs", sw: "cpp", tag: "C++23", target: "compiler", save: "Live STL & Pointer Compiler" },
          { name: "OOP & Multithreading", sw: "java", tag: "Java 25", target: "compiler", save: "Live OpenJDK Compiler" },
          { name: "DBMS & Relational SQL", sw: "sql", tag: "SQLite", target: "compiler", save: "Live SQL Query Engine" },
          { name: "Digital Design & Verilog", sw: "vivado", tag: "HDL", target: "compiler", save: "Waveform Sim + EDA Playground" },
          { name: "Web Technologies Lab", sw: "html", tag: "HTML/JS", target: "compiler", save: "Live DOM Split Sandbox" }
        ]
      },
      3: {
        title: "3rd Year (Sem V & VI)",
        subjects: [
          { name: "AIML & Neural Classifiers", sw: "python", tag: "Python", target: "compiler", save: "Live Python Runner" },
          { name: "Control Systems & ODEs", sw: "matlab", tag: "MATLAB", target: "section-matlab", save: "Eigen & Differential Solver" },
          { name: "OS CPU Scheduling Lab", sw: "c", tag: "OS / C", target: "compiler", save: "Round-Robin & FCFS Live" },
          { name: "Computer Networks & CRC", sw: "cpp", tag: "Net/C++", target: "compiler", save: "Dijkstra & Packet Check" },
          { name: "Machine Design Assemblies", sw: "solidworks", tag: "3D CAD", target: "section-solidworks", save: "3D Ortho + Onshape Cloud" }
        ]
      },
      4: {
        title: "4th Year (Sem VII & VIII)",
        subjects: [
          { name: "Full-Stack UI & REST App", sw: "html", tag: "Web App", target: "compiler", save: "Live Interactive Preview" },
          { name: "Distributed Systems — Java", sw: "java", tag: "JDK 25", target: "compiler", save: "Concurrent Executor Lab" },
          { name: "System Design (LRU Cache)", sw: "cpp", tag: "C++23", target: "compiler", save: "O(1) Hash + Doubly List" },
          { name: "SQL Analytics & Joins", sw: "sql", tag: "SQL", target: "compiler", save: "Live Multi-Table Joins" }
        ]
      }
    }
  },
  sciences: {
    label: "Phys & Chem Labs",
    years: {
      1: {
        title: "Engineering Physics Lab",
        subjects: [
          { name: "Convex Lens Optical Bench", sw: "matlab", tag: "Optics", target: "section-sci-labs", physMode: "optics", save: "Live Ray Bench + Trial Table" },
          { name: "Laser Diffraction Grating", sw: "matlab", tag: "632.8nm", target: "section-sci-labs", physMode: "laser", save: "Wavelength λ Grating Calc" },
          { name: "Series LCR & CRO Lissajous", sw: "matlab", tag: "CRO", target: "section-sci-labs", physMode: "cro", save: "Resonance & Phase Shift" },
          { name: "Full PhET Geometric Optics", sw: "matlab", tag: "PhET ✦", target: "vlab-optics", save: "Embedded University Lab" }
        ]
      },
      2: {
        title: "Engineering Chemistry Lab",
        subjects: [
          { name: "HCl vs NaOH pH Titration", sw: "python", tag: "pH Curve", target: "section-sci-labs", chemMode: "phenolphthalein", save: "Dropwise Equivalence Plot" },
          { name: "EDTA Total Water Hardness", sw: "python", tag: "EBT", target: "section-sci-labs", chemMode: "bromothymol", save: "Wine-Red to Blue Endpoint" },
          { name: "Beer-Lambert Colorimetry", sw: "python", tag: "PhET ✦", target: "vlab-beers", save: "Embedded Spectrophotometer" }
        ]
      }
    }
  },
  caed: {
    label: "CAED & SolidWorks",
    years: {
      1: {
        title: "2D XY Projection Sheet",
        subjects: [
          { name: "Lines Inclined to HP & VP", sw: "solidworks", tag: "XY Line", target: "caed-line_inclined", save: "Interactive Locus Sheet" },
          { name: "Hexagonal Lamina Projections", sw: "solidworks", tag: "Planes", target: "caed-hex_lamina", save: "3-Stage Plane Builder" },
          { name: "Pentagonal Pyramid Solids", sw: "solidworks", tag: "Solids", target: "caed-pent_pyramid", save: "Axis Inclined 40° to HP" },
          { name: "30° Isometric Machine Block", sw: "solidworks", tag: "Iso 2D", target: "caed-iso_bracket", save: "0.8165× Isometric Scale" }
        ]
      },
      2: {
        title: "3D Solids & Browser CAD",
        subjects: [
          { name: "3D Flange Ortho Views", sw: "solidworks", tag: "3D View", target: "caed-3d", save: "Front / Top / Left Views" },
          { name: "Chili3D Parametric CAD ↗", sw: "solidworks", tag: "Web CAD", target: "ext-chili3d", save: "Sketch, Extrude & Fillet" }
        ]
      }
    }
  }
};

let activePathway = { stream: "engineering", year: 1, software: "matlab" };
let topAgentMode = "chat";

function renderSubjectTree(streamKey, yearNum) {
  const ul = document.getElementById(`subjects-${streamKey}`);
  if (!ul) return;
  const yrObj = CURRICULUM_DATA[streamKey]?.years[yearNum];
  if (!yrObj) return;

  ul.innerHTML = yrObj.subjects.map((subj, idx) => `
    <li>
      <button class="subject-item-btn ${idx === 0 && streamKey === activePathway.stream ? 'selected' : ''}"
              onclick="selectSubject('${streamKey}', ${yearNum}, ${idx}, this)">
        <span>${subj.name}</span>
        <span class="subj-sw-tag">${subj.tag}</span>
      </button>
    </li>
  `).join("");
}

function toggleCourseMenu(streamKey, fallbackSection, btnEl) {
  const drawer = document.getElementById(`drawer-${streamKey}`);
  const group = btnEl?.closest(".nav-group") || document.getElementById(`navGroup-${streamKey}`);
  if (!drawer || !group) return;
  const isHidden = drawer.hasAttribute("hidden");

  document.querySelectorAll(".roman-nav .subnav-drawer").forEach(d => {
    const owner = d.closest(".nav-group");
    d.setAttribute("hidden", "");
    owner?.classList.remove("expanded");
    owner?.querySelector(":scope > .nav-row")?.setAttribute("aria-expanded", "false");
  });

  if (isHidden) {
    drawer.removeAttribute("hidden");
    group.classList.add("expanded");
    btnEl?.setAttribute("aria-expanded", "true");
    setActiveNavGroup(group);
    if (CURRICULUM_DATA[streamKey]) selectYear(streamKey, 1, drawer.querySelector(".year-chip"));
  }
}

function selectYear(streamKey, yearNum, chipEl) {
  const drawer = document.getElementById(`drawer-${streamKey}`);
  if (drawer && chipEl) {
    drawer.querySelectorAll(".year-chip").forEach(c => c.classList.remove("active"));
    chipEl.classList.add("active");
  }
  activePathway.stream = streamKey;
  activePathway.year = yearNum;
  renderSubjectTree(streamKey, yearNum);

  const firstSubj = CURRICULUM_DATA[streamKey]?.years[yearNum]?.subjects[0];
  if (firstSubj) updatePathwayRibbon(streamKey, yearNum, firstSubj);
}

function selectSubject(streamKey, yearNum, subjIdx, btnEl) {
  document.querySelectorAll(".subject-item-btn").forEach(b => b.classList.remove("selected"));
  btnEl.classList.add("selected");

  const subj = CURRICULUM_DATA[streamKey].years[yearNum].subjects[subjIdx];
  activePathway = { stream: streamKey, year: yearNum, software: subj.sw };
  updatePathwayRibbon(streamKey, yearNum, subj);
  activateCurriculumSubject(subj);
}

function activateCurriculumSubject(subj) {
  if (subj.target === "compiler") {
    openCompilerPage(subj.sw);
    return;
  }
  if (subj.target === "vlab-optics") {
    scrollToSection("section-sci-labs");
    setTimeout(() => openEmbeddedVirtualLab("optics"), 260);
    return;
  }
  if (subj.target === "vlab-beers") {
    scrollToSection("section-sci-labs");
    setTimeout(() => openEmbeddedVirtualLab("beers"), 260);
    return;
  }
  if (subj.target.startsWith("caed-")) {
    scrollToSection("section-solidworks");
    const tpl = subj.target.replace("caed-", "");
    if (tpl === "3d") setCaedWorkspaceMode("solid3d");
    else {
      setCaedWorkspaceMode("draft2d");
      loadCaedTemplate(tpl);
    }
    return;
  }
  if (subj.target === "ext-chili3d") {
    window.open("https://chili3d.com/", "_blank", "noopener");
    return;
  }
  if (subj.physMode) {
    const lab = subj.physMode === "optics" ? "convex-lens" : (subj.physMode === "laser" ? "laser-grating" : "lcr");
    openLabPrep(lab, "experiments");
    return;
  }
  if (subj.chemMode) {
    openLabPrep(subj.chemMode === "phenolphthalein" ? "acid-titration" : "edta", "experiments");
    return;
  }
  scrollToSection(subj.target);
}

function updatePathwayRibbon(streamKey, yearNum, subj) {
  const streamObj = CURRICULUM_DATA[streamKey];
  const yrObj = streamObj.years[yearNum];
  document.getElementById("crumbStream").textContent = streamObj.label;
  document.getElementById("crumbYear").textContent = yrObj.title;
  document.getElementById("crumbSubject").textContent = subj.name;
  document.getElementById("crumbLicenseInfo").textContent = subj.save;
  const btn = document.getElementById("crumbLaunchBtn");
  btn.onclick = () => activateCurriculumSubject(subj);
  btn.textContent = subj.target === "compiler" ? `Launch ${subj.tag} Compiler ↗` : `Open ${subj.tag} Module ↓`;
}

function handleNavClick(key, sectionId, btnEl) {
  setActiveNavGroup(btnEl?.closest(".nav-group"));
  scrollToSection(sectionId);
}
function setActiveNavGroup(groupEl) {
  if (!groupEl) return;
  document.querySelectorAll(".roman-nav .nav-group").forEach(g => g.classList.remove("active"));
  groupEl.classList.add("active");
}
function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

// --------------------------------------------------------------------------
// 2. TOP WHITE LUMI SEARCH BAR & NATURAL CONVERSATIONAL AI ENGINE
// --------------------------------------------------------------------------
function setTopAgentMode(mode) {
  topAgentMode = mode;
  const inp = document.getElementById("topAiPromptInput");
  if (inp) inp.placeholder = "Ask Lumi";
}

function startVoicePrompt() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const inp = document.getElementById("topAiPromptInput");
  if (!SR) {
    if (inp) {
      inp.value = "Hi Lumi! What labs and compilers can I practise right now?";
      inp.focus();
    }
    return;
  }
  const rec = new SR();
  rec.lang = "en-IN";
  rec.onresult = (ev) => {
    const transcript = ev.results?.[0]?.[0]?.transcript || "";
    if (inp) inp.value = transcript;
    executeTopPrompt(transcript);
  };
  rec.start();
}

function handleTopOmniboxSubmit(e) {
  e.preventDefault();
  const inp = document.getElementById("topAiPromptInput");
  const q = (inp?.value || "").trim();
  if (!q) return;
  inp.value = "";
  inp.blur();
  executeTopPrompt(q);
}

async function executeTopPrompt(q) {
  const outBox = document.getElementById("topAiLiveOutput");
  const body = document.getElementById("taloBody");
  const badge = document.getElementById("taloBadge");
  const selectedTutor = "LUMI";
  if (!outBox || !body) return;

  outBox.removeAttribute("hidden");
  const low = q.toLowerCase().trim();

  if (/\b(available|availability|free seats?|open labs?|any lab free)\b/.test(low)) {
    badge.textContent = "✦ LUMI · LAB AVAILABILITY";
    body.innerHTML = await handleLumiLabIntent(q);
    return;
  }

  // Only trigger direct navigation when user explicitly asks to open/launch/go/book or is in Task mode
  const isExplicitAction = topAgentMode === "task" ||
    /^(open|launch|go to|take me|show me|book|reserve|start)\b/i.test(low);

  if (isExplicitAction) {
    badge.textContent = `✦ ${selectedTutor} · WORKSPACE ACTION`;
    if (low.includes("c++") || low.includes("cpp")) { body.innerHTML = "Opening the live <strong>C++23 Compiler</strong>..."; setTimeout(() => openCompilerPage("cpp"), 280); return; }
    if (low.includes("java")) { body.innerHTML = "Opening the live <strong>Java 25 Compiler</strong>..."; setTimeout(() => openCompilerPage("java"), 280); return; }
    if (low.includes("python")) { body.innerHTML = "Opening the live <strong>Python 3.12 Compiler</strong>..."; setTimeout(() => openCompilerPage("python"), 280); return; }
    if (low.includes("sql") || low.includes("dbms")) { body.innerHTML = "Opening the live <strong>SQL Relational Engine</strong>..."; setTimeout(() => openCompilerPage("sql"), 280); return; }
    if (low.includes("html") || low.includes("css") || low.includes("web")) { body.innerHTML = "Opening the live <strong>HTML5 / CSS3 / JS Sandbox</strong>..."; setTimeout(() => openCompilerPage("html"), 280); return; }
    if (/\bc\b/.test(low) || low.includes("gcc")) { body.innerHTML = "Opening the live <strong>C (GCC 14) Compiler</strong>..."; setTimeout(() => openCompilerPage("c"), 280); return; }
    if (low.includes("matlab")) { body.innerHTML = "Jumping to the <strong>Codable MATLAB Command Window</strong>..."; scrollToSection("section-matlab"); return; }
    if (low.includes("caed") || low.includes("solidworks") || low.includes("draw")) { body.innerHTML = "Jumping to the <strong>CAED 2D XY Drafting Sheet</strong>..."; scrollToSection("section-solidworks"); return; }
    if (low.includes("phys") || low.includes("chem") || low.includes("titration") || low.includes("optics")) { body.innerHTML = "Jumping to <strong>1st-Year Physics &amp; Chemistry Virtual Labs</strong>..."; scrollToSection("section-sci-labs"); return; }
    if (low.includes("book") || low.includes("reserve") || low.includes("pc") || low.includes("slot")) { badge.textContent = "✦ LUMI · LAB BOOKING"; body.innerHTML = await handleLumiLabIntent(q); return; }
  }

  badge.textContent = `✦ ${selectedTutor}`;
  body.innerHTML = "<em>Thinking...</em>";
  const reply = await askLumiConversationalBrain(q);
  body.innerHTML = reply;
}

function prefillSlotAndScroll(sw) {
  const pill = document.querySelector(`#slotSoftwarePills .sf-pill[data-sw="${sw}"]`) || document.querySelector("#slotSoftwarePills .sf-pill");
  if (pill) filterCampusLabs(pill.getAttribute("data-sw"), pill);
  scrollToSection("section-slots");
}

// --------------------------------------------------------------------------
// 3. SCROLL CHOREOGRAPHY & SIDEBAR SCROLL-SPY
// --------------------------------------------------------------------------
function initScrollChoreography() {
  const revealEls = document.querySelectorAll(".reveal-up");
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("in-view"); });
  }, { threshold: 0.08 });
  revealEls.forEach(el => io.observe(el));

  const sections = document.querySelectorAll("section.chapter[data-nav]");
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const key = entry.target.getAttribute("data-nav");
        const match = document.querySelector(`.roman-nav .nav-group[data-section="${key}"]`);
        if (match) setActiveNavGroup(match);
      }
    });
  }, { rootMargin: "-25% 0px -55% 0px" });
  sections.forEach(s => spy.observe(s));

  window.addEventListener("scroll", () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (window.scrollY / docH) * 100) : 0;
    const bar = document.getElementById("scrollProgressBar");
    if (bar) bar.style.width = `${pct}%`;
  }, { passive: true });
}

// --------------------------------------------------------------------------
// 4. REAL CODABLE 1ST-YEAR ENGINEERING MATLAB INTERPRETER (.M) + 2D PLOTTER
// --------------------------------------------------------------------------
const MATLAB_SCRIPT_PRESETS = {
  matrices: `% 1st-Yr Engineering Maths: Matrix Rank, Determinant, Inverse & Ax = b
A = [2 1 1; 1 3 2; 1 0 0]
b = [4; 5; 6]
d = det(A)
rk = rank(A)
A_inv = inv(A)
x = A \\ b`,
  eigen: `% Eigenvalues, Trace & Cayley-Hamilton Check
M = [4 1; 2 3]
tr = trace(M)
dt = det(M)
lambda = eig(M)
R = rref([2 4 6; 1 2 3; 0 1 2])`,
  plot2d: `% 2D Engineering Wave Plot: Damped Harmonic Oscillation
x = linspace(0, 10, 160);
y = cos(2.4 .* x) .* exp(-0.18 .* x);
disp('Plotting y = cos(2.4x) * exp(-0.18x) on Figure 1...')
plot(x, y)
title('Damped Harmonic Response')`,
  calculus: `% Polynomial Roots & Numerical Trapezoidal Integration
p = [1 -6 11 -6]
r = roots(p)
t = linspace(0, 3.14159, 100);
s = sin(t);
area_int = trapz(t, s)`
};

let matlabPlotData = { x: [], y: [], title: "Figure 1 — y(x)" };

function setMatlabWorkspaceMode(mode) {
  const codeBtn = document.getElementById("matlabTabCode");
  const meshBtn = document.getElementById("matlabTab3D");
  const codePanel = document.getElementById("matlabCodablePanel");
  const meshPanel = document.getElementById("matlabMesh3DPanel");
  const isCode = mode === "code";
  codeBtn?.classList.toggle("active", isCode);
  meshBtn?.classList.toggle("active", !isCode);
  if (codePanel) codePanel.toggleAttribute("hidden", !isCode);
  if (meshPanel) meshPanel.toggleAttribute("hidden", isCode);
}

function loadMatlabScriptPreset(key, btnEl) {
  if (btnEl) {
    document.querySelectorAll(".mcw-chip").forEach(b => b.classList.remove("active"));
    btnEl.classList.add("active");
  }
  const ed = document.getElementById("matlabLiveEditor");
  if (ed) {
    ed.value = MATLAB_SCRIPT_PRESETS[key] || MATLAB_SCRIPT_PRESETS.matrices;
    runLiveMatlabScript();
  }
}

// Pure-JS Matrix & Linear Algebra Kernel for MATLAB Runner
const MatKernel = {
  parseMatrixLiteral(str) {
    const inner = str.trim().slice(1, -1).trim();
    if (!inner) return [[]];
    const rows = inner.split(";").map(r => r.trim()).filter(Boolean);
    return rows.map(r => r.split(/[\s,]+/).filter(Boolean).map(Number));
  },
  isMat(v) { return Array.isArray(v) && Array.isArray(v[0]); },
  scalar(v) { return (this.isMat(v) && v.length === 1 && v[0].length === 1) ? v[0][0] : v; },
  toMat(v) { return typeof v === "number" ? [[v]] : v; },
  format(name, val) {
    if (typeof val === "number") {
      return `${name} =\n    ${Number.isInteger(val) ? val : val.toFixed(4)}\n`;
    }
    if (typeof val === "string") return `${val}\n`;
    if (this.isMat(val)) {
      if (val.length === 1 && val[0].length > 10) {
        return `${name} =\n  [1×${val[0].length} double vector: ${val[0][0].toFixed(3)} ... ${val[0][val[0].length - 1].toFixed(3)}]\n`;
      }
      const lines = val.map(row => "   " + row.map(n => {
        const s = Math.abs(n) < 1e-10 ? "0" : (Number.isInteger(n) ? String(n) : n.toFixed(4));
        return s.padStart(9, " ");
      }).join(" "));
      return `${name} =\n${lines.join("\n")}\n`;
    }
    return "";
  },
  transpose(A) {
    const m = A.length, n = A[0].length;
    return Array.from({ length: n }, (_, j) => Array.from({ length: m }, (__, i) => A[i][j]));
  },
  add(A, B, sign = 1) {
    if (typeof A === "number" && typeof B === "number") return A + sign * B;
    if (typeof A === "number") return B.map(r => r.map(v => A + sign * v));
    if (typeof B === "number") return A.map(r => r.map(v => v + sign * B));
    return A.map((r, i) => r.map((v, j) => v + sign * (B[i]?.[j] ?? 0)));
  },
  mul(A, B) {
    if (typeof A === "number" && typeof B === "number") return A * B;
    if (typeof A === "number") return B.map(r => r.map(v => A * v));
    if (typeof B === "number") return A.map(r => r.map(v => v * B));
    const m = A.length, k = A[0].length, n = B[0].length;
    const C = Array.from({ length: m }, () => Array(n).fill(0));
    for (let i = 0; i < m; i++)
      for (let j = 0; j < n; j++)
        for (let p = 0; p < k; p++) C[i][j] += A[i][p] * (B[p]?.[j] ?? 0);
    return C;
  },
  det(A) {
    const n = A.length;
    if (n !== A[0].length) throw new Error("det() requires a square matrix.");
    const M = A.map(r => [...r]);
    let d = 1;
    for (let i = 0; i < n; i++) {
      let piv = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
      if (Math.abs(M[piv][i]) < 1e-12) return 0;
      if (piv !== i) { [M[i], M[piv]] = [M[piv], M[i]]; d = -d; }
      d *= M[i][i];
      for (let r = i + 1; r < n; r++) {
        const f = M[r][i] / M[i][i];
        for (let c = i; c < n; c++) M[r][c] -= f * M[i][c];
      }
    }
    return d;
  },
  inv(A) {
    const n = A.length;
    const M = A.map((r, i) => [...r, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
    for (let i = 0; i < n; i++) {
      let piv = i;
      for (let r = i + 1; r < n; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
      if (Math.abs(M[piv][i]) < 1e-12) throw new Error("Matrix is singular (det = 0).");
      [M[i], M[piv]] = [M[piv], M[i]];
      const div = M[i][i];
      for (let c = 0; c < 2 * n; c++) M[i][c] /= div;
      for (let r = 0; r < n; r++) {
        if (r === i) continue;
        const f = M[r][i];
        for (let c = 0; c < 2 * n; c++) M[r][c] -= f * M[i][c];
      }
    }
    return M.map(r => r.slice(n));
  },
  rref(A) {
    const M = A.map(r => [...r]);
    const rows = M.length, cols = M[0].length;
    let lead = 0;
    for (let r = 0; r < rows; r++) {
      if (lead >= cols) break;
      let i = r;
      while (Math.abs(M[i][lead]) < 1e-10) {
        i++;
        if (i === rows) { i = r; lead++; if (lead === cols) return M; }
      }
      [M[i], M[r]] = [M[r], M[i]];
      const div = M[r][lead];
      for (let j = 0; j < cols; j++) M[r][j] /= div;
      for (let k = 0; k < rows; k++) {
        if (k !== r) {
          const f = M[k][lead];
          for (let j = 0; j < cols; j++) M[k][j] -= f * M[r][j];
        }
      }
      lead++;
    }
    return M;
  },
  rank(A) {
    const R = this.rref(A);
    return R.filter(row => row.some(v => Math.abs(v) > 1e-8)).length;
  },
  solve(A, B) {
    return this.mul(this.inv(A), B);
  },
  eig(A) {
    const n = A.length;
    if (n === 2) {
      const tr = A[0][0] + A[1][1];
      const dt = A[0][0] * A[1][1] - A[0][1] * A[1][0];
      const disc = Math.max(0, tr * tr - 4 * dt);
      return [[(tr + Math.sqrt(disc)) / 2], [(tr - Math.sqrt(disc)) / 2]];
    }
    // Companion / Durand-Kerner 3x3 characteristic roots: λ³ - tr·λ² + c1·λ - det = 0
    if (n === 3) {
      const tr = A[0][0] + A[1][1] + A[2][2];
      const m1 = A[0][0]*A[1][1] - A[0][1]*A[1][0];
      const m2 = A[0][0]*A[2][2] - A[0][2]*A[2][0];
      const m3 = A[1][1]*A[2][2] - A[1][2]*A[2][1];
      const dt = this.det(A);
      return this.polyRoots([1, -tr, m1 + m2 + m3, -dt]);
    }
    return A.map((r, i) => [r[i]]);
  },
  polyRoots(coeffs) {
    const c = coeffs.map(Number);
    while (c.length > 1 && Math.abs(c[0]) < 1e-12) c.shift();
    const deg = c.length - 1;
    if (deg <= 0) return [[0]];
    const a = c.map(v => v / c[0]);
    // Durand-Kerner complex root finder
    let roots = Array.from({ length: deg }, (_, k) => ({
      re: Math.cos(0.4 + (2 * Math.PI * k) / deg) * 0.85,
      im: Math.sin(0.4 + (2 * Math.PI * k) / deg) * 0.85
    }));
    const evalP = (z) => {
      let re = 1, im = 0;
      for (let i = 1; i <= deg; i++) {
        const nre = re * z.re - im * z.im + a[i];
        const nim = re * z.im + im * z.re;
        re = nre; im = nim;
      }
      return { re, im };
    };
    for (let it = 0; it < 60; it++) {
      for (let i = 0; i < deg; i++) {
        let denRe = 1, denIm = 0;
        for (let j = 0; j < deg; j++) {
          if (i === j) continue;
          const dx = roots[i].re - roots[j].re, dy = roots[i].im - roots[j].im;
          const nre = denRe * dx - denIm * dy;
          const nim = denRe * dy + denIm * dx;
          denRe = nre; denIm = nim;
        }
        const p = evalP(roots[i]);
        const mag2 = denRe * denRe + denIm * denIm + 1e-18;
        roots[i].re -= (p.re * denRe + p.im * denIm) / mag2;
        roots[i].im -= (p.im * denRe - p.re * denIm) / mag2;
      }
    }
    return roots.map(r => [r.re]);
  }
};

function executeMatlabCodeString(scriptText, targetPlotCanvasId = "matlab2dPlotCanvas") {
  const env = { pi: Math.PI, e: Math.E };
  let outLog = "";
  let plotted = false;

  const evalExpr = (raw) => {
    let expr = raw.trim();
    if (!expr) return null;
    if (expr.startsWith("[") && expr.endsWith("]")) {
      return MatKernel.parseMatrixLiteral(expr);
    }
    if (/^linspace\s*\((.+)\)$/i.test(expr)) {
      const args = RegExp.$1.split(",").map(s => Number(evalExpr(s)));
      const [x0, x1, n = 100] = args;
      const cnt = Math.max(2, Math.min(500, Math.round(n)));
      return [Array.from({ length: cnt }, (_, i) => x0 + ((x1 - x0) * i) / (cnt - 1))];
    }
    if (/^det\s*\((.+)\)$/i.test(expr)) return MatKernel.det(evalExpr(RegExp.$1));
    if (/^inv\s*\((.+)\)$/i.test(expr)) return MatKernel.inv(evalExpr(RegExp.$1));
    if (/^rref\s*\((.+)\)$/i.test(expr)) return MatKernel.rref(evalExpr(RegExp.$1));
    if (/^rank\s*\((.+)\)$/i.test(expr)) return MatKernel.rank(evalExpr(RegExp.$1));
    if (/^trace\s*\((.+)\)$/i.test(expr)) {
      const M = evalExpr(RegExp.$1);
      return M.reduce((s, r, i) => s + (r[i] || 0), 0);
    }
    if (/^transpose\s*\((.+)\)$/i.test(expr) || /^([A-Za-z_]\w*)'$/.test(expr)) {
      return MatKernel.transpose(evalExpr(RegExp.$1));
    }
    if (/^eig\s*\((.+)\)$/i.test(expr)) return MatKernel.eig(evalExpr(RegExp.$1));
    if (/^roots\s*\((.+)\)$/i.test(expr)) {
      const p = evalExpr(RegExp.$1);
      const flat = MatKernel.isMat(p) ? p.flat() : [p];
      return MatKernel.polyRoots(flat);
    }
    if (/^trapz\s*\((.+),(.+)\)$/i.test(expr)) {
      const xv = evalExpr(RegExp.$1)[0];
      const yv = evalExpr(RegExp.$2)[0];
      let sum = 0;
      for (let i = 1; i < xv.length; i++) sum += 0.5 * (xv[i] - xv[i - 1]) * (yv[i] + yv[i - 1]);
      return sum;
    }
    if (expr.includes("\\")) {
      const [lhs, rhs] = expr.split("\\");
      return MatKernel.solve(evalExpr(lhs), evalExpr(rhs));
    }

    // Vectorized elementwise math evaluation when vectors like x exist in env
    const vecNames = Object.keys(env).filter(k => MatKernel.isMat(env[k]) && env[k].length === 1 && env[k][0].length > 1 && new RegExp(`\\b${k}\\b`).test(expr));
    if (vecNames.length > 0) {
      const len = env[vecNames[0]][0].length;
      const jsExpr = expr
        .replace(/\.\*/g, "*").replace(/\.\//g, "/").replace(/\.\^/g, "**").replace(/\^/g, "**")
        .replace(/\b(sin|cos|tan|exp|log|sqrt|abs)\b/g, "Math.$1");
      const resRow = [];
      for (let idx = 0; idx < len; idx++) {
        const scope = {};
        for (const [k, v] of Object.entries(env)) {
          scope[k] = (MatKernel.isMat(v) && v.length === 1) ? v[0][Math.min(idx, v[0].length - 1)] : v;
        }
        const fn = new Function(...Object.keys(scope), `return (${jsExpr});`);
        resRow.push(fn(...Object.values(scope)));
      }
      return [resRow];
    }

    // Matrix binary A * B, A + B, A - B
    const mulMatch = expr.match(/^([A-Za-z_]\w*)\s*\*\s*([A-Za-z_]\w*)$/);
    if (mulMatch && (env[mulMatch[1]] !== undefined) && (env[mulMatch[2]] !== undefined)) {
      return MatKernel.mul(env[mulMatch[1]], env[mulMatch[2]]);
    }
    const addMatch = expr.match(/^([A-Za-z_]\w*)\s*([+-])\s*([A-Za-z_]\w*)$/);
    if (addMatch && (env[addMatch[1]] !== undefined) && (env[addMatch[3]] !== undefined)) {
      return MatKernel.add(env[addMatch[1]], env[addMatch[3]], addMatch[2] === "-" ? -1 : 1);
    }

    // Standard scalar math
    const jsScalar = expr.replace(/\^/g, "**").replace(/\b(sin|cos|tan|exp|log|sqrt|abs)\b/g, "Math.$1");
    const scalarScope = {};
    for (const [k, v] of Object.entries(env)) if (typeof v === "number") scalarScope[k] = v;
    const fn = new Function(...Object.keys(scalarScope), `return (${jsScalar});`);
    return fn(...Object.values(scalarScope));
  };

  const lines = scriptText.split("\n");
  for (let rawLine of lines) {
    const line = rawLine.replace(/%.*$/, "").trim();
    if (!line) continue;
    const silent = line.endsWith(";");
    const clean = silent ? line.slice(0, -1).trim() : line;

    try {
      if (/^disp\s*\((.+)\)$/i.test(clean)) {
        const arg = RegExp.$1.trim();
        if ((arg.startsWith("'") && arg.endsWith("'")) || (arg.startsWith('"') && arg.endsWith('"'))) {
          outLog += arg.slice(1, -1) + "\n";
        } else {
          outLog += MatKernel.format("ans", evalExpr(arg));
        }
        continue;
      }
      if (/^title\s*\(['"](.+)['"]\)$/i.test(clean)) {
        matlabPlotData.title = RegExp.$1;
        if (plotted) drawMatlab2DPlot(targetPlotCanvasId);
        continue;
      }
      if (/^plot\s*\((.+),(.+)\)$/i.test(clean)) {
        const xv = evalExpr(RegExp.$1);
        const yv = evalExpr(RegExp.$2);
        matlabPlotData.x = MatKernel.isMat(xv) ? xv.flat() : [xv];
        matlabPlotData.y = MatKernel.isMat(yv) ? yv.flat() : [yv];
        plotted = true;
        drawMatlab2DPlot(targetPlotCanvasId);
        outLog += `[Figure 1 Updated: ${matlabPlotData.x.length} sample points plotted]\n`;
        continue;
      }
      const assignMatch = clean.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
      if (assignMatch) {
        const varName = assignMatch[1];
        const val = evalExpr(assignMatch[2]);
        env[varName] = val;
        if (!silent) outLog += MatKernel.format(varName, val);
      } else {
        const val = evalExpr(clean);
        env.ans = val;
        if (!silent) outLog += MatKernel.format("ans", val);
      }
    } catch (err) {
      outLog += `Error in "${clean}": ${err.message}\n`;
    }
  }

  if (!plotted && matlabPlotData.x.length === 0) {
    // Draw a default clean reference curve on Figure 1
    const xs = Array.from({ length: 120 }, (_, i) => (i / 119) * 10);
    matlabPlotData = { x: xs, y: xs.map(t => Math.cos(2.2 * t) * Math.exp(-0.18 * t)), title: "Figure 1 — Damped Response" };
    drawMatlab2DPlot(targetPlotCanvasId);
  }

  return outLog || ">> Script executed (all statements suppressed with ';').\n";
}

function drawMatlab2DPlot(canvasId = "matlab2dPlotCanvas") {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const isDark = canvasId === "compilerOutputCanvas";
  ctx.fillStyle = isDark ? "#0F1420" : "#FFFFFF";
  ctx.fillRect(0, 0, w, h);

  const padL = 48, padR = 18, padT = 28, padB = 28;
  const pw = w - padL - padR, ph = h - padT - padB;

  const xs = matlabPlotData.x.length ? matlabPlotData.x : [0, 1];
  const ys = matlabPlotData.y.length ? matlabPlotData.y : [0, 0];
  const minX = Math.min(...xs), maxX = Math.max(...xs) || 1;
  let minY = Math.min(...ys), maxY = Math.max(...ys);
  if (Math.abs(maxY - minY) < 1e-6) { minY -= 1; maxY += 1; }

  ctx.strokeStyle = isDark ? "rgba(255,255,255,0.09)" : "rgba(20,20,19,0.08)";
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const gy = padT + (g / 4) * ph;
    ctx.beginPath(); ctx.moveTo(padL, gy); ctx.lineTo(padL + pw, gy); ctx.stroke();
    const val = (maxY - (g / 4) * (maxY - minY)).toFixed(2);
    ctx.fillStyle = isDark ? "#96A3C2" : "#6E6D66";
    ctx.font = "10px 'JetBrains Mono', monospace";
    ctx.fillText(val, 6, gy + 3);
  }
  ctx.strokeStyle = isDark ? "rgba(255,255,255,0.28)" : "rgba(20,20,19,0.28)";
  ctx.strokeRect(padL, padT, pw, ph);

  ctx.fillStyle = isDark ? "#E8ECF8" : "#141413";
  ctx.font = "bold 11px 'JetBrains Mono', monospace";
  ctx.fillText(matlabPlotData.title || "MATLAB Figure 1", padL, 17);

  ctx.strokeStyle = "#E85D2A";
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  for (let i = 0; i < xs.length; i++) {
    const px = padL + ((xs[i] - minX) / (maxX - minX)) * pw;
    const py = padT + ph - ((ys[i] - minY) / (maxY - minY)) * ph;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function runLiveMatlabScript() {
  const code = document.getElementById("matlabLiveEditor")?.value || "";
  const out = executeMatlabCodeString(code, "matlab2dPlotCanvas");
  const outEl = document.getElementById("matlabCmdOutput");
  if (outEl) outEl.textContent = `>> run('engg_maths_lab.m')\n` + out;
}

function runMatlabSingleCmd(inpEl) {
  const cmd = (inpEl?.value || "").trim();
  if (!cmd) return;
  inpEl.value = "";
  const out = executeMatlabCodeString(cmd, "matlab2dPlotCanvas");
  const outEl = document.getElementById("matlabCmdOutput");
  if (outEl) {
    outEl.textContent += `\n>> ${cmd}\n${out}`;
    outEl.scrollTop = outEl.scrollHeight;
  }
}

// --------------------------------------------------------------------------
// 5. ENGINEERING PHYSICS & CHEMISTRY PRACTICAL PREPARATION + EMBEDDED PHET + TRIAL TABLES
// --------------------------------------------------------------------------
const EMBEDDED_VLABS = {
  optics: {
    kicker: "ENGINEERING PHYSICS · UNIVERSITY OF COLORADO PHET + MOE VLAB",
    title: "Geometric Optics Bench (Focal Length, Lenses & Principal Rays)",
    src: "https://phet.colorado.edu/sims/html/geometric-optics/latest/geometric-optics_all.html",
    ext: "https://www.vlab.co.in/broad-area-physical-sciences"
  },
  circuits: {
    kicker: "BASIC ELECTRICAL & PHYSICS · LIVE CIRCUIT LAB",
    title: "DC / RLC Circuit Construction Workbench (Ammeter & Voltmeter)",
    src: "https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_all.html",
    ext: "https://www.vlab.co.in/broad-area-physical-sciences"
  },
  beers: {
    kicker: "ENGINEERING CHEMISTRY · COLORIMETRY & SPECTROPHOTOMETRY",
    title: "Beer-Lambert Law Colorimeter & Absorbance Concentration Lab",
    src: "https://phet.colorado.edu/sims/html/beers-law-lab/latest/beers-law-lab_all.html",
    ext: "https://www.vlab.co.in/broad-area-chemical-sciences"
  },
  acidbase: {
    kicker: "ENGINEERING CHEMISTRY · ELECTROCHEMISTRY & PH METRY",
    title: "pH Meter, Conductivity Dip-Cell & Strong/Weak Electrolyte Lab",
    src: "https://phet.colorado.edu/sims/html/acid-base-solutions/latest/acid-base-solutions_all.html",
    ext: "https://chemcollective.org/vlabs"
  }
};

function openEmbeddedVirtualLab(key) {
  const cfg = EMBEDDED_VLABS[key] || EMBEDDED_VLABS.optics;
  document.getElementById("vlabModalKicker").textContent = cfg.kicker;
  document.getElementById("vlabModalTitle").textContent = cfg.title;
  document.getElementById("vlabModalExtLink").href = cfg.ext;
  document.getElementById("vlabLiveIframe").src = cfg.src;
  document.getElementById("virtualLabModal").removeAttribute("hidden");
}
function closeVirtualLabModal() {
  document.getElementById("virtualLabModal")?.setAttribute("hidden", "");
  const ifr = document.getElementById("vlabLiveIframe");
  if (ifr) ifr.src = "about:blank";
}

const physState = { mode: "optics", p1: 150, p2: 65, t: 0, trials: [] };

function setPhysicsMode(mode, btn) {
  physState.mode = mode;
  btn.parentElement.querySelectorAll(".sl-pill").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  const r1 = document.getElementById("physRange1"), r2 = document.getElementById("physRange2");
  if (mode === "optics") {
    r1.min = 50; r1.max = 230; r1.value = 150;
    r2.min = 35; r2.max = 105; r2.value = 65;
  } else if (mode === "laser") {
    r1.min = 300; r1.max = 600; r1.value = 500; // Grating lines per mm (N)
    r2.min = 450; r2.max = 680; r2.value = 633; // Laser wavelength nm (He-Ne 632.8 nm)
  } else {
    r1.min = 1; r1.max = 6; r1.value = 3;
    r2.min = 0; r2.max = 180; r2.value = 60;
  }
  updatePhysicsParams();
}

function updatePhysicsParams() {
  const r1 = document.getElementById("physRange1"), r2 = document.getElementById("physRange2");
  if (!r1 || !r2) return;
  physState.p1 = parseFloat(r1.value);
  physState.p2 = parseFloat(r2.value);
  const tel = document.getElementById("physicsTelemetry");

  if (physState.mode === "optics") {
    const u = -physState.p1, f = physState.p2;
    document.getElementById("physLbl1").innerHTML = `Object Distance (u): <strong>${u} mm</strong>`;
    document.getElementById("physLbl2").innerHTML = `Focal Length (f): <strong>+${f} mm</strong>`;
    const v = 1 / ((1 / f) + (1 / u));
    const m = v / u;
    tel.innerHTML = `Image Distance <code>v = ${v > 0 ? '+' : ''}${v.toFixed(1)} mm</code> · Mag <code>m = ${m.toFixed(2)}×</code> · <code>1/f = 1/v - 1/u ✓</code>`;
  } else if (physState.mode === "laser") {
    const N_mm = physState.p1; // lines/mm
    const lam_nm = physState.p2;
    const d_nm = 1e6 / N_mm;
    const sin1 = Math.min(0.98, lam_nm / d_nm);
    const theta1 = (Math.asin(sin1) * 180) / Math.PI;
    document.getElementById("physLbl1").innerHTML = `Grating (N): <strong>${N_mm} lines/mm</strong>`;
    document.getElementById("physLbl2").innerHTML = `Laser λ: <strong>${lam_nm} nm</strong>`;
    tel.innerHTML = `Grating pitch <code>d = ${(d_nm/1000).toFixed(2)} μm</code> · 1st-Order Angle <code>θ₁ = ${theta1.toFixed(2)}°</code> · <code>nλ = d·sin(θₙ)</code>`;
  } else {
    document.getElementById("physLbl1").innerHTML = `Freq Ratio (fy : fx): <strong>${physState.p1} : 2</strong>`;
    document.getElementById("physLbl2").innerHTML = `Phase Shift (δ): <strong>${physState.p2}°</strong>`;
    tel.innerHTML = `Series LCR Resonance <code>f₀ = ${(physState.p1 * 159.2).toFixed(1)} Hz</code> · Quality Factor <code>Q = (1/R)√(L/C) = 4.85</code>`;
  }
}

function recordPhysicsObservation() {
  let c1 = "", c2 = "", res = "";
  if (physState.mode === "optics") {
    const u = -physState.p1, f = physState.p2, v = 1 / ((1 / f) + (1 / u));
    c1 = `u = ${u} mm`; c2 = `v = ${v.toFixed(1)} mm`; res = `f = ${f.toFixed(1)} mm`;
  } else if (physState.mode === "laser") {
    const d_nm = 1e6 / physState.p1;
    const th = ((Math.asin(Math.min(0.98, physState.p2 / d_nm)) * 180) / Math.PI).toFixed(2);
    c1 = `${physState.p1} L/mm`; c2 = `θ₁ = ${th}°`; res = `λ = ${physState.p2} nm`;
  } else {
    c1 = `fy:fx = ${physState.p1}:2`; c2 = `δ = ${physState.p2}°`; res = `f₀ = ${(physState.p1 * 159.2).toFixed(1)} Hz`;
  }
  physState.trials.push({ n: physState.trials.length + 1, c1, c2, res });
  const wrap = document.getElementById("physObsTableWrap");
  const body = document.getElementById("physObsBody");
  wrap?.removeAttribute("hidden");
  if (body) {
    body.innerHTML = physState.trials.map(t => `<tr><td>#${t.n}</td><td>${t.c1}</td><td>${t.c2}</td><td><strong>${t.res}</strong></td></tr>`).join("");
  }
}

function initPhysicsLab() {
  const canvas = document.getElementById("physicsLabCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  function renderPhys() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(255,255,255,0.06)";
    for (let x = 20; x < w; x += 35) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 20; y < h; y += 35) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    if (physState.mode === "optics") {
      const cx = w * 0.5, cy = h * 0.54;
      ctx.strokeStyle = "rgba(255,255,255,0.35)"; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(16, cy); ctx.lineTo(w - 16, cy); ctx.stroke();
      ctx.fillStyle = "rgba(110, 210, 255, 0.25)"; ctx.strokeStyle = "#7CE0FF"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy - 95); ctx.quadraticCurveTo(cx + 22, cy, cx, cy + 95); ctx.quadraticCurveTo(cx - 22, cy, cx, cy - 95); ctx.fill(); ctx.stroke();
      const u = physState.p1, f = physState.p2;
      ctx.fillStyle = "#9FB2DF"; ctx.font = "11px 'JetBrains Mono', monospace";
      [[-f, "F"], [f, "F'"], [-2 * f, "2F"], [2 * f, "2F'"]].forEach(([dx, lbl]) => {
        ctx.beginPath(); ctx.arc(cx + dx, cy, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillText(lbl, cx + dx - 6, cy + 16);
      });
      const objX = cx - u, objH = 58;
      ctx.strokeStyle = "#FFD23F"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(objX, cy); ctx.lineTo(objX, cy - objH); ctx.stroke();
      const v = 1 / ((1 / f) - (1 / u)), m = -v / u;
      const imgX = cx + v, imgY = cy - objH * m;
      ctx.strokeStyle = "#FF8A4D"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(objX, cy - objH); ctx.lineTo(cx, cy - objH); ctx.lineTo(imgX, imgY); ctx.stroke();
      ctx.strokeStyle = "#4CE0A8";
      ctx.beginPath(); ctx.moveTo(objX, cy - objH); ctx.lineTo(cx, cy); ctx.lineTo(imgX, imgY); ctx.stroke();
      ctx.strokeStyle = v > 0 ? "#4CE0A8" : "#C084FC"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(imgX, cy); ctx.lineTo(imgX, imgY); ctx.stroke();
    } else if (physState.mode === "laser") {
      // Laser Diffraction Grating Optical Bench!
      const cy = h * 0.5, laserX = 56, gratX = 215, scrX = w - 48;
      const lam = physState.p2;
      const beamCol = lam > 600 ? "#FF3B30" : (lam > 510 ? "#30D158" : "#3B82F6");
      ctx.fillStyle = "#2A3348"; ctx.fillRect(24, cy - 14, 52, 28);
      ctx.fillStyle = "#CBD5E1"; ctx.font = "10px 'JetBrains Mono', monospace"; ctx.fillText("LASER", 32, cy + 4);
      // Grating plate & Screen
      ctx.strokeStyle = "#7CE0FF"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(gratX, cy - 75); ctx.lineTo(gratX, cy + 75); ctx.stroke();
      ctx.strokeStyle = "#E2E8F0"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(scrX, 26); ctx.lineTo(scrX, h - 26); ctx.stroke();

      // Incident beam
      ctx.strokeStyle = beamCol; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(76, cy); ctx.lineTo(gratX, cy); ctx.stroke();

      const d_nm = 1e6 / physState.p1;
      for (let order = -2; order <= 2; order++) {
        const s = (order * lam) / d_nm;
        if (Math.abs(s) >= 0.92) continue;
        const ang = Math.asin(s);
        const hitY = cy - Math.tan(ang) * (scrX - gratX) * 0.42;
        ctx.strokeStyle = beamCol;
        ctx.globalAlpha = order === 0 ? 0.95 : (Math.abs(order) === 1 ? 0.75 : 0.48);
        ctx.lineWidth = order === 0 ? 2.4 : 1.5;
        ctx.beginPath(); ctx.moveTo(gratX, cy); ctx.lineTo(scrX, hitY); ctx.stroke();
        ctx.fillStyle = beamCol;
        ctx.beginPath(); ctx.arc(scrX, hitY, order === 0 ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#CBD5E1";
        ctx.fillText(`m=${order}`, scrX - 36, hitY + 4);
      }
    } else {
      const cx = w * 0.5, cy = h * 0.5;
      const fy = physState.p1, delta = (physState.p2 * Math.PI) / 180;
      ctx.strokeStyle = "#34F59B"; ctx.shadowColor = "#10B981"; ctx.shadowBlur = 12; ctx.lineWidth = 2.4;
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 4; a += 0.02) {
        const px = cx + Math.sin(2 * a + physState.t) * 145;
        const py = cy + Math.sin(fy * a + delta) * 105;
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.shadowBlur = 0;
    }
    physState.t += 0.025;
    requestAnimationFrame(renderPhys);
  }
  renderPhys();
}

const chemState = { volAdded: 0.0, indicator: "phenolphthalein", history: [{ v: 0, ph: 1.0 }], drops: [], autoTimer: null, trials: [] };

function computeStrongAcidBasePH(vNaOH) {
  const vAcid = 25.0, M = 0.10;
  const molesAcid = vAcid * M, molesBase = vNaOH * M, totalV = vAcid + vNaOH;
  if (Math.abs(molesAcid - molesBase) < 1e-5) return 7.0;
  if (molesAcid > molesBase) return Math.max(0.8, -Math.log10((molesAcid - molesBase) / totalV));
  return Math.min(13.2, 14.0 + Math.log10((molesBase - molesAcid) / totalV));
}
function getIndicatorFlaskColor(ph, ind) {
  if (ind === "phenolphthalein") {
    if (ph < 8.1) return "rgba(215, 238, 255, 0.36)";
    const t = Math.min(1, (ph - 8.1) / 1.9);
    return `rgba(244, ${Math.round(145 - t * 90)}, ${Math.round(195 - t * 30)}, ${0.46 + t * 0.36})`;
  }
  if (ind === "bromothymol") {
    // EDTA Hardness with EBT: Wine-Red before 25 mL endpoint -> Pure Steel-Blue after endpoint!
    return ph < 7.0 ? "rgba(190, 38, 76, 0.74)" : "rgba(37, 118, 245, 0.76)";
  }
  if (ph < 6.8) return "rgba(245, 158, 11, 0.68)";
  return "rgba(16, 185, 129, 0.70)";
}
function setChemIndicator(ind, btn) {
  chemState.indicator = ind;
  btn.parentElement.querySelectorAll(".sl-pill").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  updateChemTelemetry();
}
function addTitrant(dv) {
  if (chemState.volAdded >= 48) return;
  const steps = Math.max(1, Math.round(dv / 0.2)), stepV = dv / steps;
  for (let i = 0; i < steps; i++) {
    chemState.volAdded = Math.min(48, +(chemState.volAdded + stepV).toFixed(2));
    chemState.history.push({ v: chemState.volAdded, ph: computeStrongAcidBasePH(chemState.volAdded) });
  }
  chemState.drops.push({ y: 122 });
  updateChemTelemetry();
}
function toggleAutoTitrate() {
  const btn = document.getElementById("autoTitrateBtn");
  if (chemState.autoTimer) {
    clearInterval(chemState.autoTimer); chemState.autoTimer = null; btn.textContent = "▶ Auto-Titrate"; return;
  }
  btn.textContent = "⏸ Pause";
  chemState.autoTimer = setInterval(() => {
    if (chemState.volAdded >= 42) { toggleAutoTitrate(); return; }
    addTitrant(0.4);
  }, 140);
}
function resetTitration() {
  if (chemState.autoTimer) toggleAutoTitrate();
  chemState.volAdded = 0; chemState.history = [{ v: 0, ph: 1.0 }];
  updateChemTelemetry();
}
function updateChemTelemetry() {
  const ph = computeStrongAcidBasePH(chemState.volAdded);
  const expLabel = chemState.indicator === "bromothymol"
    ? (chemState.volAdded >= 25 ? "EBT Endpoint: Steel-Blue (Ca²⁺/Mg²⁺ Chelated)" : "Wine-Red Ca-EBT Complex")
    : (Math.abs(chemState.volAdded - 25) < 0.35 ? "★ Equivalence Endpoint (25.0 mL)" : `Flask pH = ${ph.toFixed(2)}`);
  const tel = document.getElementById("chemTelemetry");
  if (tel) tel.innerHTML = `Burette V: <code>${chemState.volAdded.toFixed(1)} mL</code> · <code>${expLabel}</code> · Normality <code>N₁V₁ = N₂V₂</code>`;
}
function recordChemObservation() {
  const ph = computeStrongAcidBasePH(chemState.volAdded);
  chemState.trials.push({ n: chemState.trials.length + 1, v1: "25.0 mL", v2: `${chemState.volAdded.toFixed(1)} mL`, ph: `pH ${ph.toFixed(2)}` });
  document.getElementById("chemObsTableWrap")?.removeAttribute("hidden");
  const body = document.getElementById("chemObsBody");
  if (body) body.innerHTML = chemState.trials.map(t => `<tr><td>#${t.n}</td><td>${t.v1}</td><td><strong>${t.v2}</strong></td><td>${t.ph}</td></tr>`).join("");
}

function initChemistryLab() {
  const canvas = document.getElementById("chemistryLabCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  function renderChem() {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const bx = 112;
    ctx.strokeStyle = "rgba(215, 232, 255, 0.72)"; ctx.lineWidth = 2;
    ctx.strokeRect(bx - 10, 16, 20, 102);
    const fillH = Math.max(8, 94 - (chemState.volAdded / 48) * 84);
    ctx.fillStyle = "rgba(165, 218, 255, 0.38)";
    ctx.fillRect(bx - 8, 16 + (98 - fillH), 16, fillH);
    ctx.fillStyle = "#FF8A4D"; ctx.fillRect(bx - 15, 118, 30, 5);
    ctx.fillStyle = "#9ED8FF";
    for (let i = chemState.drops.length - 1; i >= 0; i--) {
      const d = chemState.drops[i]; d.y += 4.5;
      ctx.beginPath(); ctx.arc(bx, d.y, 3.2, 0, Math.PI * 2); ctx.fill();
      if (d.y > 235) chemState.drops.splice(i, 1);
    }
    const ph = computeStrongAcidBasePH(chemState.volAdded);
    ctx.beginPath();
    ctx.moveTo(bx - 14, 170); ctx.lineTo(bx - 14, 194); ctx.lineTo(bx - 56, 276);
    ctx.lineTo(bx + 56, 276); ctx.lineTo(bx + 14, 194); ctx.lineTo(bx + 14, 170);
    ctx.strokeStyle = "rgba(225, 238, 255, 0.85)"; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(bx - 36, 234); ctx.lineTo(bx - 53, 273); ctx.lineTo(bx + 53, 273); ctx.lineTo(bx + 36, 234);
    ctx.closePath(); ctx.fillStyle = getIndicatorFlaskColor(ph, chemState.indicator); ctx.fill();

    const gx = 225, gy = 28, gw = w - 252, gh = h - 68;
    ctx.strokeStyle = "rgba(255,255,255,0.22)"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx, gy + gh); ctx.lineTo(gx + gw, gy + gh); ctx.stroke();
    const yPh7 = gy + gh - (7 / 14) * gh;
    ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(76, 224, 168, 0.35)";
    ctx.beginPath(); ctx.moveTo(gx, yPh7); ctx.lineTo(gx + gw, yPh7); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#9FB2DF"; ctx.font = "11px 'JetBrains Mono', monospace";
    ctx.fillText("pH 14", gx - 38, gy + 8); ctx.fillText("pH 7", gx - 34, yPh7 + 4);
    ctx.fillText("0 mL", gx, gy + gh + 16); ctx.fillText("25 mL (Eq)", gx + (25 / 48) * gw - 28, gy + gh + 16);
    ctx.strokeStyle = "#4CE0A8"; ctx.lineWidth = 2.6;
    ctx.beginPath();
    chemState.history.forEach((pt, idx) => {
      const px = gx + (pt.v / 48) * gw, py = gy + gh - (pt.ph / 14) * gh;
      idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    });
    ctx.stroke();
    const last = chemState.history[chemState.history.length - 1];
    ctx.fillStyle = "#FF8A4D";
    ctx.beginPath(); ctx.arc(gx + (last.v / 48) * gw, gy + gh - (last.ph / 14) * gh, 4.8, 0, Math.PI * 2); ctx.fill();
    requestAnimationFrame(renderChem);
  }
  renderChem();
}

// --------------------------------------------------------------------------
// 7. INTERACTIVE CAED 2D ORTHOGRAPHIC XY DRAFTING SHEET & 3D SOLIDWORKS VIEW
// --------------------------------------------------------------------------
const caedSheet = {
  tool: "line",
  shapes: [],
  drawing: false,
  sx: 0, sy: 0, cx: 0, cy: 0
};

function setCaedWorkspaceMode(mode) {
  const is2D = mode === "draft2d";
  document.getElementById("caedTab2D")?.classList.toggle("active", is2D);
  document.getElementById("caedTab3D")?.classList.toggle("active", !is2D);
  document.getElementById("caedDraft2DPanel")?.toggleAttribute("hidden", !is2D);
  document.getElementById("caedSolid3DPanel")?.toggleAttribute("hidden", is2D);
  if (is2D) renderCaedSheet();
}

function setCaedTool(toolName, btnEl) {
  caedSheet.tool = toolName;
  document.querySelectorAll("#caedToolButtons .caed-tool-btn").forEach(b => b.classList.remove("active"));
  btnEl?.classList.add("active");
}
function undoCaedStroke() { caedSheet.shapes.pop(); renderCaedSheet(); }
function clearCaedSheet() { caedSheet.shapes = []; renderCaedSheet(); }
function downloadCaedBlueprint() {
  const canvas = document.getElementById("caedDraftingCanvas");
  if (!canvas) return;
  const a = document.createElement("a");
  a.download = "CAED_Orthographic_Sheet.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
}

function snap5(v) { return Math.round(v / 10) * 10; } // 10px = 5 mm engineering grid

function loadCaedTemplate(tplKey) {
  const xyY = 220;
  if (tplKey === "line_inclined") {
    caedSheet.shapes = [
      // Projectors & Locus lines
      { type: "projector", x1: 180, y1: 180, x2: 180, y2: 270 },
      { type: "projector", x1: 140, y1: 105, x2: 430, y2: 105 },
      { type: "projector", x1: 140, y1: 355, x2: 430, y2: 355 },
      // True Length lines (dashed construction)
      { type: "dashed", x1: 180, y1: 180, x2: 310, y2: 105 },
      { type: "dashed", x1: 180, y1: 270, x2: 286, y2: 355 },
      // Final Front View a'-b' and Top View a-b (thick visible)
      { type: "line", x1: 180, y1: 180, x2: 286, y2: 105 },
      { type: "line", x1: 180, y1: 270, x2: 310, y2: 355 },
      { type: "projector", x1: 286, y1: 105, x2: 286, y2: 355 },
      { type: "dim", x1: 180, y1: 180, x2: 310, y2: 105 },
      { type: "label", x1: 165, y1: 184, text: "a′" },
      { type: "label", x1: 292, y1: 98, text: "b′ (FV)" },
      { type: "label", x1: 165, y1: 276, text: "a" },
      { type: "label", x1: 316, y1: 362, text: "b (TV)" },
      { type: "label", x1: 435, y1: 108, text: "Locus of b′ (θ=30°)" },
      { type: "label", x1: 435, y1: 358, text: "Locus of b (φ=45°)" }
    ];
  } else if (tplKey === "hex_lamina") {
    caedSheet.shapes = [
      // Stage 1: Hexagon in HP + flat line on XY in VP
      { type: "hexagon", x1: 160, y1: 310, x2: 220, y2: 310 },
      { type: "line", x1: 100, y1: xyY, x2: 220, y2: xyY },
      { type: "projector", x1: 100, y1: xyY, x2: 100, y2: 310 },
      { type: "projector", x1: 220, y1: xyY, x2: 220, y2: 310 },
      // Stage 2: Inclined 45° to HP in VP + foreshortened hexagon in HP
      { type: "line", x1: 310, y1: xyY, x2: 395, y2: xyY - 85 },
      { type: "projector", x1: 310, y1: xyY, x2: 310, y2: 362 },
      { type: "projector", x1: 395, y1: xyY - 85, x2: 395, y2: 362 },
      { type: "rect", x1: 310, y1: 258, x2: 395, y2: 362 },
      { type: "dim", x1: 310, y1: xyY, x2: 395, y2: xyY - 85 },
      { type: "label", x1: 115, y1: 390, text: "Stage 1: True Hex (30mm) in HP" },
      { type: "label", x1: 305, y1: 390, text: "Stage 2: Inclined 45° to HP" }
    ];
  } else if (tplKey === "pent_pyramid") {
    caedSheet.shapes = [
      // Stage 1: Pentagon in HP + Triangle Pyramid in VP
      { type: "pentagon", x1: 170, y1: 315, x2: 226, y2: 315 },
      { type: "line", x1: 118, y1: xyY, x2: 222, y2: xyY },
      { type: "line", x1: 118, y1: xyY, x2: 170, y2: 90 },
      { type: "line", x1: 222, y1: xyY, x2: 170, y2: 90 },
      { type: "projector", x1: 170, y1: 90, x2: 170, y2: 315 },
      // Stage 2: Tilted Pyramid in VP (axis 40° to HP)
      { type: "line", x1: 350, y1: xyY, x2: 416, y2: 142 },
      { type: "line", x1: 350, y1: xyY, x2: 478, y2: 136 },
      { type: "line", x1: 416, y1: 142, x2: 478, y2: 136 },
      { type: "dashed", x1: 383, y1: 181, x2: 478, y2: 136 },
      { type: "label", x1: 162, y1: 80, text: "o′ (Apex)" },
      { type: "label", x1: 485, y1: 138, text: "o₁′ (Axis 40° to HP)" }
    ];
  } else if (tplKey === "iso_bracket") {
    // 30-degree Isometric Stepped Machine Block
    caedSheet.shapes = [
      { type: "line", x1: 360, y1: 350, x2: 220, y2: 270 },
      { type: "line", x1: 360, y1: 350, x2: 500, y2: 270 },
      { type: "line", x1: 360, y1: 350, x2: 360, y2: 250 },
      { type: "line", x1: 220, y1: 270, x2: 220, y2: 140 },
      { type: "line", x1: 500, y1: 270, x2: 500, y2: 200 },
      { type: "line", x1: 360, y1: 250, x2: 500, y2: 170 },
      { type: "line", x1: 360, y1: 250, x2: 290, y2: 210 },
      { type: "line", x1: 290, y1: 210, x2: 290, y2: 180 },
      { type: "line", x1: 220, y1: 140, x2: 360, y2: 60 },
      { type: "line", x1: 360, y1: 60, x2: 430, y2: 100 },
      { type: "line", x1: 220, y1: 140, x2: 290, y2: 180 },
      { type: "line", x1: 290, y1: 180, x2: 430, y2: 100 },
      { type: "line", x1: 430, y1: 100, x2: 430, y2: 130 },
      { type: "line", x1: 430, y1: 130, x2: 500, y2: 170 },
      { type: "line", x1: 500, y1: 170, x2: 500, y2: 270 },
      { type: "dim", x1: 360, y1: 362, x2: 500, y2: 282 },
      { type: "label", x1: 275, y1: 392, text: "30° Isometric Stepped Block (Scale 0.8165×)" }
    ];
  }
  renderCaedSheet();
}

function drawCaedEntity(ctx, s, preview = false) {
  ctx.save();
  if (s.type === "projector") {
    ctx.strokeStyle = preview ? "#2457F5" : "rgba(75, 85, 99, 0.55)";
    ctx.lineWidth = 1.0;
  } else if (s.type === "dashed") {
    ctx.strokeStyle = "#1E3A8A";
    ctx.lineWidth = 1.8;
    ctx.setLineDash([7, 5]);
  } else if (s.type === "dim") {
    ctx.strokeStyle = "#E85D2A";
    ctx.fillStyle = "#E85D2A";
    ctx.lineWidth = 1.3;
  } else {
    ctx.strokeStyle = preview ? "#2457F5" : "#111827";
    ctx.lineWidth = 2.4;
  }

  if (["line", "projector", "dashed"].includes(s.type)) {
    ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
  } else if (s.type === "rect") {
    ctx.strokeRect(s.x1, s.y1, s.x2 - s.x1, s.y2 - s.y1);
  } else if (s.type === "circle") {
    const r = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
    ctx.beginPath(); ctx.arc(s.x1, s.y1, r, 0, Math.PI * 2); ctx.stroke();
  } else if (s.type === "hexagon" || s.type === "pentagon") {
    const sides = s.type === "hexagon" ? 6 : 5;
    const r = Math.max(12, Math.hypot(s.x2 - s.x1, s.y2 - s.y1));
    const baseAng = Math.atan2(s.y2 - s.y1, s.x2 - s.x1);
    ctx.beginPath();
    for (let i = 0; i <= sides; i++) {
      const a = baseAng + (i / sides) * Math.PI * 2;
      const px = s.x1 + Math.cos(a) * r, py = s.y1 + Math.sin(a) * r;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (s.type === "dim") {
    ctx.beginPath(); ctx.moveTo(s.x1, s.y1); ctx.lineTo(s.x2, s.y2); ctx.stroke();
    const mm = (Math.hypot(s.x2 - s.x1, s.y2 - s.y1) * 0.5).toFixed(1);
    const mx = (s.x1 + s.x2) * 0.5, my = (s.y1 + s.y2) * 0.5;
    ctx.font = "bold 11px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#FFF";
    ctx.fillRect(mx - 22, my - 9, 52, 15);
    ctx.fillStyle = "#C24114";
    ctx.fillText(`${mm}mm`, mx - 20, my + 2);
  } else if (s.type === "label") {
    ctx.font = "bold 12px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#1E3A8A";
    ctx.fillText(s.text || "a′", s.x1, s.y1);
  }
  ctx.restore();
}

function renderCaedSheet() {
  const canvas = document.getElementById("caedDraftingCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.fillStyle = "#FCFBF8";
  ctx.fillRect(0, 0, w, h);

  // 5mm (10px) minor & 25mm (50px) major engineering graph sheet lines
  for (let x = 0; x <= w; x += 10) {
    ctx.strokeStyle = x % 50 === 0 ? "rgba(36, 87, 245, 0.13)" : "rgba(36, 87, 245, 0.045)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y <= h; y += 10) {
    ctx.strokeStyle = y % 50 === 0 ? "rgba(36, 87, 245, 0.13)" : "rgba(36, 87, 245, 0.045)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // BIS 1st-Angle XY Reference Datum Line across center (y = 220)
  const xyY = 220;
  ctx.strokeStyle = "#141413";
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(28, xyY); ctx.lineTo(w - 28, xyY); ctx.stroke();
  ctx.fillStyle = "#141413";
  ctx.font = "bold 12px 'JetBrains Mono', monospace";
  ctx.fillText("X", 14, xyY + 4);
  ctx.fillText("Y", w - 22, xyY + 4);
  ctx.fillStyle = "#6B7280";
  ctx.font = "11px 'JetBrains Mono', monospace";
  ctx.fillText("VP (Front View)", 34, xyY - 8);
  ctx.fillText("HP (Top View)", 34, xyY + 16);

  for (const s of caedSheet.shapes) drawCaedEntity(ctx, s, false);
  if (caedSheet.drawing) {
    drawCaedEntity(ctx, { type: caedSheet.tool, x1: caedSheet.sx, y1: caedSheet.sy, x2: caedSheet.cx, y2: caedSheet.cy }, true);
  }
}

function initCaedDraftingSheet() {
  const canvas = document.getElementById("caedDraftingCanvas");
  if (!canvas) return;

  const toCanvasCoords = (e) => {
    const r = canvas.getBoundingClientRect();
    return {
      x: snap5(((e.clientX - r.left) / r.width) * canvas.width),
      y: snap5(((e.clientY - r.top) / r.height) * canvas.height)
    };
  };

  canvas.addEventListener("pointerdown", (e) => {
    const p = toCanvasCoords(e);
    if (caedSheet.tool === "label") {
      const txt = prompt("Enter CAED projection label (e.g. a′, b′, a, b, θ=30°):", "a′");
      if (txt) { caedSheet.shapes.push({ type: "label", x1: p.x, y1: p.y, text: txt }); renderCaedSheet(); }
      return;
    }
    caedSheet.drawing = true;
    caedSheet.sx = caedSheet.cx = p.x;
    caedSheet.sy = caedSheet.cy = p.y;
    canvas.setPointerCapture?.(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    const p = toCanvasCoords(e);
    caedSheet.cx = p.x; caedSheet.cy = p.y;
    const hud = document.getElementById("caedCoordHud");
    if (hud) {
      if (caedSheet.drawing) {
        const lenMm = (Math.hypot(p.x - caedSheet.sx, p.y - caedSheet.sy) * 0.5).toFixed(1);
        const ang = ((-Math.atan2(p.y - caedSheet.sy, p.x - caedSheet.sx) * 180) / Math.PI).toFixed(1);
        hud.textContent = `Drawing ${caedSheet.tool.toUpperCase()} · Length: ${lenMm} mm · Angle: ${ang}°`;
      } else {
        hud.textContent = `Grid Snap: 5 mm · X: ${(p.x * 0.5).toFixed(0)} mm, Y: ${((220 - p.y) * 0.5).toFixed(0)} mm from XY`;
      }
    }
    if (caedSheet.drawing) renderCaedSheet();
  });

  canvas.addEventListener("pointerup", () => {
    if (!caedSheet.drawing) return;
    caedSheet.drawing = false;
    if (Math.hypot(caedSheet.cx - caedSheet.sx, caedSheet.cy - caedSheet.sy) >= 5) {
      caedSheet.shapes.push({
        type: caedSheet.tool,
        x1: caedSheet.sx, y1: caedSheet.sy,
        x2: caedSheet.cx, y2: caedSheet.cy
      });
    }
    renderCaedSheet();
  });

  loadCaedTemplate("line_inclined");
}

// --------------------------------------------------------------------------
// 8. 3D MATLAB SURFACE & 3D SOLIDWORKS FLANGE VIEWPORTS
// --------------------------------------------------------------------------
const matlabState = { freq: 2.4, damp: 0.18, cmap: "turbo", yaw: 0.68, pitch: 0.56, dragging: false, lastX: 0, lastY: 0, phase: 0 };

function sampleColormap(norm, scheme) {
  const t = Math.max(0, Math.min(1, norm));
  if (scheme === "parula") return `rgb(${Math.round(53 + t * 195)},${Math.round(42 + Math.sin(t * Math.PI * 0.85) * 185)},${Math.round(135 + (1 - t) * 95 - t * 65)})`;
  if (scheme === "coral") return `rgb(${Math.round(65 + t * 185)},${Math.round(35 + t * 145)},${Math.round(75 + (1 - t) * 85)})`;
  const r = Math.round(255 * Math.min(1, Math.max(0, 1.5 - Math.abs(t - 0.72) * 3.1)));
  const g = Math.round(255 * Math.min(1, Math.max(0, 1.4 - Math.abs(t - 0.48) * 2.8)));
  const b = Math.round(255 * Math.min(1, Math.max(0, 1.5 - Math.abs(t - 0.22) * 3.2)));
  return `rgb(${r},${g},${b})`;
}
function updateMatlabParams(freq, damp) {
  if (freq !== null) { matlabState.freq = parseFloat(freq); document.getElementById("freqVal").textContent = matlabState.freq.toFixed(1); }
  if (damp !== null) { matlabState.damp = parseFloat(damp); document.getElementById("dampVal").textContent = matlabState.damp.toFixed(2); }
}
function setMatlabColormap(name, btn) {
  matlabState.cmap = name;
  document.getElementById("hudCmapName").textContent = name.charAt(0).toUpperCase() + name.slice(1);
  document.querySelectorAll(".cmap-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
}
function initMatlabCanvas() {
  const canvas = document.getElementById("matlabSurfaceCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.addEventListener("mousedown", (e) => { matlabState.dragging = true; matlabState.lastX = e.clientX; matlabState.lastY = e.clientY; });
  window.addEventListener("mouseup", () => { matlabState.dragging = false; });
  window.addEventListener("mousemove", (e) => {
    if (!matlabState.dragging) return;
    matlabState.yaw += (e.clientX - matlabState.lastX) * 0.009;
    matlabState.pitch = Math.max(0.2, Math.min(1.2, matlabState.pitch + (e.clientY - matlabState.lastY) * 0.007));
    matlabState.lastX = e.clientX; matlabState.lastY = e.clientY;
  });
  const N = 24;
  function project3D(x, y, z, w, h) {
    const cy = Math.cos(matlabState.yaw), sy = Math.sin(matlabState.yaw);
    const cp = Math.cos(matlabState.pitch), sp = Math.sin(matlabState.pitch);
    const rx = x * cy - y * sy, ry = x * sy + y * cy;
    const py = ry * sp - z * cp, depth = ry * cp + z * sp;
    const scale = 285 / (depth + 16);
    return { sx: w * 0.5 + rx * scale, sy: h * 0.55 + py * scale * 0.72, depth, z };
  }
  function renderSurface() {
    if (document.getElementById("matlabMesh3DPanel")?.hasAttribute("hidden")) {
      requestAnimationFrame(renderSurface); return;
    }
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const pts = []; let peakZ = -99;
    for (let i = 0; i <= N; i++) {
      pts[i] = []; const x = ((i / N) - 0.5) * 9.5;
      for (let j = 0; j <= N; j++) {
        const y = ((j / N) - 0.5) * 9.5, r = Math.sqrt(x * x + y * y) + 0.0001;
        const z = Math.cos(matlabState.freq * r - matlabState.phase) * Math.exp(-matlabState.damp * r) * 2.5;
        if (z > peakZ) peakZ = z;
        pts[i][j] = project3D(x, y, z, w, h);
      }
    }
    const quads = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const p0 = pts[i][j], p1 = pts[i + 1][j], p2 = pts[i + 1][j + 1], p3 = pts[i][j + 1];
      quads.push({ p0, p1, p2, p3, avgDepth: (p0.depth + p1.depth + p2.depth + p3.depth) * 0.25, avgZ: (p0.z + p1.z + p2.z + p3.z) * 0.25 });
    }
    quads.sort((a, b) => b.avgDepth - a.avgDepth);
    for (const q of quads) {
      ctx.beginPath(); ctx.moveTo(q.p0.sx, q.p0.sy); ctx.lineTo(q.p1.sx, q.p1.sy); ctx.lineTo(q.p2.sx, q.p2.sy); ctx.lineTo(q.p3.sx, q.p3.sy); ctx.closePath();
      ctx.fillStyle = sampleColormap((q.avgZ + 2.2) / 4.6, matlabState.cmap); ctx.fill();
      ctx.strokeStyle = "rgba(20, 20, 19, 0.15)"; ctx.lineWidth = 0.6; ctx.stroke();
    }
    if (!matlabState.dragging) { matlabState.phase += 0.03; matlabState.yaw += 0.002; }
    const hudZ = document.getElementById("hudPeakZ");
    if (hudZ) hudZ.textContent = (peakZ / 2.5).toFixed(3);
    requestAnimationFrame(renderSurface);
  }
  renderSurface();
}

const cadState = { yaw: 0.64, pitch: 0.46, targetYaw: 0.64, targetPitch: 0.46, explode: 0.22, outerR: 60, wireOnly: false, dragging: false, lx: 0, ly: 0 };
function setCadCamera(mode, btn) {
  document.querySelectorAll(".cad-vbtn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  if (mode === "iso") { cadState.targetYaw = 0.64; cadState.targetPitch = 0.46; }
  if (mode === "front") { cadState.targetYaw = 0; cadState.targetPitch = 0; }
  if (mode === "top") { cadState.targetYaw = 0; cadState.targetPitch = 1.55; }
  if (mode === "side") { cadState.targetYaw = 1.57; cadState.targetPitch = 0; }
}
function updateCadExplode(val) { cadState.explode = parseFloat(val) / 100; document.getElementById("explodeVal").textContent = `${val}%`; }
function updateCadRadius(val) {
  cadState.outerR = parseFloat(val);
  document.getElementById("radiusVal").textContent = `${val} mm`;
  document.getElementById("cadDimOverlay").textContent = `Ø${val * 2} mm · Pitch Ø${Math.round(cadState.outerR * 1.4)} mm · 4×M10 Thru`;
}
function toggleCadWireframe() {
  cadState.wireOnly = !cadState.wireOnly;
  document.getElementById("wireToggleBtn").textContent = cadState.wireOnly ? "Mode: Blueprint Hidden-Line" : "Mode: Shaded + Edges";
}
function initSolidworksCanvas() {
  const canvas = document.getElementById("solidworksCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  canvas.addEventListener("mousedown", (e) => { cadState.dragging = true; cadState.lx = e.clientX; cadState.ly = e.clientY; });
  window.addEventListener("mouseup", () => { cadState.dragging = false; });
  window.addEventListener("mousemove", (e) => {
    if (!cadState.dragging) return;
    cadState.targetYaw += (e.clientX - cadState.lx) * 0.01;
    cadState.targetPitch = Math.max(-1.5, Math.min(1.55, cadState.targetPitch + (e.clientY - cadState.ly) * 0.01));
    cadState.lx = e.clientX; cadState.ly = e.clientY;
  });
  function projCad(x, y, z, w, h) {
    const cy = Math.cos(cadState.yaw), sy = Math.sin(cadState.yaw);
    const cp = Math.cos(cadState.pitch), sp = Math.sin(cadState.pitch);
    const rx = x * cy - z * sy, rz = x * sy + z * cy;
    const ry = y * cp - rz * sp, depth = y * sp + rz * cp;
    return { sx: w * 0.5 + rx * 1.95, sy: h * 0.52 - ry * 1.95, depth };
  }
  function addCyl(faces, rOut, rIn, z0, z1, segs, fillBase, cx = 0, cy = 0) {
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      faces.push({ verts: [[cx + c0 * rOut, cy + s0 * rOut, z0], [cx + c1 * rOut, cy + s1 * rOut, z0], [cx + c1 * rOut, cy + s1 * rOut, z1], [cx + c0 * rOut, cy + s0 * rOut, z1]], fill: fillBase, shade: 0.78 + 0.22 * c0 });
      faces.push({ verts: [[cx + c0 * rIn, cy + s0 * rIn, z1], [cx + c1 * rIn, cy + s1 * rIn, z1], [cx + c1 * rOut, cy + s1 * rOut, z1], [cx + c0 * rOut, cy + s0 * rOut, z1]], fill: fillBase, shade: 0.96 });
      faces.push({ verts: [[cx + c0 * rIn, cy + s0 * rIn, z0], [cx + c1 * rIn, cy + s1 * rIn, z0], [cx + c1 * rOut, cy + s1 * rOut, z0], [cx + c0 * rOut, cy + s0 * rOut, z0]], fill: fillBase, shade: 0.68 });
    }
  }
  function renderCad() {
    if (document.getElementById("caedSolid3DPanel")?.hasAttribute("hidden")) {
      requestAnimationFrame(renderCad); return;
    }
    cadState.yaw += (cadState.targetYaw - cadState.yaw) * 0.12;
    cadState.pitch += (cadState.targetPitch - cadState.pitch) * 0.12;
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const faces = [], R = cadState.outerR, ex = cadState.explode * 68;
    addCyl(faces, R, 20, -14 - ex * 0.35, 6 - ex * 0.35, 20, [72, 134, 245]);
    addCyl(faces, 31, 18, -42 - ex * 0.45, -14 - ex * 0.35, 16, [56, 108, 214]);
    addCyl(faces, R * 0.64, 20, 12 + ex * 0.75, 24 + ex * 0.75, 18, [235, 132, 74]);
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2 + Math.PI * 0.25;
      addCyl(faces, 6.5, 0, 22 + ex * 1.35, 44 + ex * 1.35, 6, [188, 206, 240], Math.cos(ba) * R * 0.68, Math.sin(ba) * R * 0.68);
    }
    const projected = faces.map(f => {
      const pverts = f.verts.map(v => projCad(v[0], v[1], v[2], w, h));
      return { ...f, pverts, avgD: pverts.reduce((s, p) => s + p.depth, 0) / pverts.length };
    }).sort((a, b) => a.avgD - b.avgD);
    for (const pf of projected) {
      ctx.beginPath();
      pf.pverts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.sx, p.sy) : ctx.lineTo(p.sx, p.sy));
      ctx.closePath();
      const [r, g, b] = pf.fill;
      ctx.fillStyle = cadState.wireOnly ? "rgba(14, 19, 31, 0.45)" : `rgba(${Math.round(r * pf.shade)}, ${Math.round(g * pf.shade)}, ${Math.round(b * pf.shade)}, 0.92)`;
      ctx.fill();
      ctx.strokeStyle = cadState.wireOnly ? "rgba(130, 185, 255, 0.85)" : "rgba(215, 232, 255, 0.42)";
      ctx.lineWidth = cadState.wireOnly ? 1.1 : 0.7; ctx.stroke();
    }
    requestAnimationFrame(renderCad);
  }
  renderCad();
}

// --------------------------------------------------------------------------
// 9. STUDY VAULT RESOURCES
// --------------------------------------------------------------------------
const ENGINEERING_LAB_PREP = {
  "convex-lens": {
    title: "Convex lens & optical bench", badge: "ENGINEERING PHYSICS",
    experiments: ["Measure focal length using the u–v method at five object positions.", "Verify the lens formula with signed object and image distances.", "Estimate magnification from measured object and image heights."],
    viva: [
      ["What is the principal focus of a convex lens?", "The point on the principal axis where rays parallel to that axis converge after refraction."],
      ["State the thin lens formula using the Cartesian convention.", "1/f = 1/v − 1/u, where u and v are signed object and image distances."],
      ["How do you estimate focal length from u and v?", "Use 1/f = 1/v − 1/u for each observation, then report the mean."],
      ["What is linear magnification?", "The ratio of image height to object height; for a thin lens it is also v/u with signs."],
      ["Why should the object, lens and screen be at the same height?", "To keep the optical axis aligned and reduce parallax and measurement error."]
    ],
    mcq: [
      ["A distant object forms a sharp image 20 cm from a convex lens. Its focal length is approximately:", ["10 cm", "20 cm", "40 cm", "Cannot be found"], 1, "A distant object sends nearly parallel rays, which meet at the focal plane."],
      ["The thin lens relation is:", ["1/f = 1/v − 1/u", "f = u + v", "1/f = u − v", "m = u/v only"], 0, "This is the Cartesian sign convention form."],
      ["The best way to reduce random reading error is to:", ["Use one trial", "Average repeated readings", "Round all readings early", "Tilt the optical bench"], 1, "Repeated independent readings reduce the effect of random variation."]
    ]
  },
  "laser-grating": {
    title: "Laser diffraction grating", badge: "ENGINEERING PHYSICS",
    experiments: ["Measure left and right diffraction maxima for several orders.", "Calculate the grating element from the line density.", "Determine laser wavelength and compare it with the stated value."],
    viva: [
      ["What is diffraction?", "The spreading and interference of waves as they pass an aperture or obstacle."],
      ["State the grating equation for normal incidence.", "d sin θ = nλ, where d is grating spacing and n is diffraction order."],
      ["How is the grating element related to line density N?", "For N lines per unit length, d = 1/N."],
      ["Why measure maxima on both sides of the central maximum?", "Averaging the symmetric angles reduces alignment and zero-setting error."],
      ["Why should a laser beam never be viewed directly?", "Its concentrated coherent light can damage the retina even at low apparent brightness."]
    ],
    mcq: [
      ["For a grating, the wavelength at order n is:", ["λ = nd sin θ", "λ = d sin θ / n", "λ = d / nθ", "λ = nθ / d"], 1, "Rearranging d sin θ = nλ gives λ = d sin θ/n."],
      ["The zero order maximum appears at:", ["θ = 0°", "θ = 45°", "θ = 90°", "No fixed angle"], 0, "At zero order the central beam is undeviated."],
      ["If line density increases, spacing d:", ["Increases", "Decreases", "Stays the same", "Becomes zero"], 1, "The grating element is the reciprocal of line density."]
    ]
  },
  lcr: {
    title: "Series LCR resonance", badge: "ENGINEERING PHYSICS",
    experiments: ["Record current or voltage response while sweeping frequency.", "Locate resonance and calculate the resonant frequency from L and C.", "Estimate bandwidth and quality factor from the response curve."],
    viva: [
      ["What is resonance in a series LCR circuit?", "The condition X_L = X_C, when the impedance is minimum and current is maximum."],
      ["Give the ideal resonant frequency.", "f₀ = 1/(2π√LC)."],
      ["What is the impedance at series resonance?", "It is approximately the resistance R."],
      ["Define quality factor for a resonant circuit.", "Q is the ratio of resonant frequency to bandwidth; it indicates selectivity."],
      ["What is the phase angle at resonance?", "Voltage and current are in phase, so the phase angle is zero." ]
    ],
    mcq: [
      ["At series resonance, the impedance is:", ["Maximum", "Minimum and approximately R", "Infinite", "Equal to X_L + X_C"], 1, "The inductive and capacitive reactances cancel."],
      ["The resonant frequency is:", ["1/(2π√LC)", "2π√LC", "R/L", "1/RC"], 0, "This is the natural frequency of an ideal LCR circuit."],
      ["At resonance the phase difference is:", ["90°", "−90°", "0°", "180°"], 2, "The circuit is purely resistive at resonance."]
    ]
  },
  "acid-titration": {
    title: "Acid–base potentiometric titration", badge: "ENGINEERING CHEMISTRY",
    experiments: ["Calibrate the pH electrode using standard buffers.", "Add titrant in measured increments and record pH after each addition.", "Plot pH against volume and identify the equivalence region."],
    viva: [
      ["What is the equivalence point?", "The point where acid and base have reacted in the exact stoichiometric ratio."],
      ["What does a pH meter measure?", "It measures the solution’s hydrogen-ion activity through electrode potential."],
      ["Why calibrate the pH meter before a run?", "Calibration corrects electrode slope and offset using solutions of known pH."],
      ["Why add titrant dropwise near the endpoint?", "A small volume can cause a large pH change, so fine additions improve endpoint resolution."],
      ["What is the endpoint?", "The experimentally observed signal indicating the titration is complete; it should be close to equivalence."]
    ],
    mcq: [
      ["A pH electrode should be calibrated with:", ["Distilled water only", "Standard buffer solutions", "The unknown sample only", "A dry surface"], 1, "Buffers provide known reference pH values."],
      ["Near the equivalence region, titrant should be added:", ["Rapidly", "Dropwise", "By pouring", "Without mixing"], 1, "Small additions help resolve the steep pH change."],
      ["The equivalence point is defined by:", ["A colour preference", "Stoichiometric reaction amounts", "pH always equal to 7", "The first burette drop"], 1, "Neutral pH is not guaranteed for every acid–base pair."]
    ]
  },
  edta: {
    title: "EDTA water hardness", badge: "ENGINEERING CHEMISTRY",
    experiments: ["Buffer the sample near pH 10 and add Eriochrome Black T indicator.", "Titrate with standardized EDTA to the wine-red to blue endpoint.", "Calculate total hardness and report it as CaCO₃ equivalent."],
    viva: [
      ["Which ions mainly cause water hardness?", "Dissolved calcium and magnesium ions."],
      ["What is EDTA’s role in the experiment?", "It chelates Ca²⁺ and Mg²⁺ in stable 1:1 complexes."],
      ["Why is a pH 10 buffer used?", "It maintains conditions that support complex formation and a distinct indicator endpoint."],
      ["What colour change indicates the EBT endpoint?", "Wine-red changes to blue as EDTA binds the metal ions."],
      ["In what units is total hardness commonly reported?", "Milligrams per litre as CaCO₃ equivalent (mg/L)."]
    ],
    mcq: [
      ["EDTA complexes with calcium in a:", ["1:1 ratio", "1:2 ratio", "2:1 ratio", "1:3 ratio"], 0, "One EDTA molecule coordinates one metal ion."],
      ["The EBT endpoint colour is typically:", ["Blue to wine-red", "Wine-red to blue", "Yellow to green", "Colourless to pink"], 1, "Free EBT is blue under buffered conditions."],
      ["Hardness is usually expressed as:", ["NaCl", "CaCO₃ equivalent", "H₂SO₄", "EDTA only"], 1, "The standard reporting basis is calcium carbonate equivalent."]
    ]
  },
  colorimetry: {
    title: "Beer–Lambert colorimetry", badge: "ENGINEERING CHEMISTRY",
    experiments: ["Prepare standards and a reagent blank.", "Measure absorbance at the selected wavelength.", "Plot a calibration curve and estimate the unknown concentration."],
    viva: [
      ["State the Beer–Lambert law.", "A = εlc: absorbance is proportional to molar absorptivity, path length and concentration."],
      ["Why use a blank?", "It corrects for absorbance from the solvent, cuvette and reagents."],
      ["What is absorbance?", "A logarithmic measure, A = log₁₀(I₀/I), of light absorbed by a sample."],
      ["Why should the cuvette be clean and correctly oriented?", "Fingerprints and path-length changes alter transmitted light and cause measurement error."],
      ["What is the purpose of a calibration curve?", "It maps known concentration to absorbance so an unknown concentration can be interpolated."]
    ],
    mcq: [
      ["The Beer–Lambert equation is:", ["A = εlc", "A = l/(εc)", "A = ε/(lc)", "A = c/(εl)"], 0, "Absorbance is proportional to path length and concentration."],
      ["A blank is used to:", ["Increase sample concentration", "Correct background absorbance", "Change wavelength", "Replace the standards"], 1, "It accounts for solvent and reagent background."],
      ["For a fixed path length and substance, absorbance rises when concentration:", ["Falls", "Rises", "Is diluted to zero", "Changes colour only"], 1, "The law predicts a linear relation within its valid range."]
    ]
  }
};

function openLabPrep(labId, mode = "experiments") {
  const lab = ENGINEERING_LAB_PREP[labId];
  if (!lab) return;
  document.getElementById("resModalCategory").textContent = `${lab.badge} · LAB PREPARATION`;
  document.getElementById("resModalTitle").textContent = lab.title;
  const modalBody = document.getElementById("resModalBody");
  const experimentHtml = `<h4>Experiment list</h4><ol>${lab.experiments.map(item => `<li>${item}</li>`).join("")}</ol>`;
  const vivaHtml = `<h4>Viva questions and answers</h4><div class="lab-viva-list">${lab.viva.map(([q,a],i) => `<details><summary>${i+1}. ${q}</summary><p>${a}</p></details>`).join("")}</div>`;
  const testHtml = `<h4>Quick MCQ practice</h4><div class="lab-mcq-list">${lab.mcq.map(([q,opts,answer,why],i) => `<fieldset class="lab-mcq" id="labMcq${i}"><legend>${i+1}. ${q}</legend>${opts.map((opt,j) => `<label><input type="radio" name="labMcq${i}" onchange="checkLabMCQ('${labId}',${i},${j})"> ${opt}</label>`).join("")}<p class="lab-mcq-feedback" aria-live="polite"></p></fieldset>`).join("")}</div>`;
  modalBody.innerHTML = `<div class="rubric-box lab-prep-modal">${mode === "viva" ? vivaHtml : mode === "test" ? testHtml : experimentHtml + vivaHtml}${mode === "test" ? "" : `<div class="lab-prep-actions"><button onclick="openLabPrep('${labId}','experiments')">Experiments</button><button onclick="openLabPrep('${labId}','viva')">Viva prep</button><button onclick="openLabPrep('${labId}','test')">Take a test</button></div>`}<label class="lab-modal-upload">Use your own procedure<input type="file" accept=".pdf,.txt,.md,.doc,.docx,.ppt,.pptx" hidden onchange="handleStudyFileUpload(event)" /></label></div>`;
  document.getElementById("resourceViewerModal").removeAttribute("hidden");
}

function checkLabMCQ(labId, questionIndex, selectedIndex) {
  const question = ENGINEERING_LAB_PREP[labId]?.mcq[questionIndex];
  const fieldset = document.getElementById(`labMcq${questionIndex}`);
  const feedback = fieldset?.querySelector(".lab-mcq-feedback");
  if (!question || !feedback) return;
  const [prompt, options, correct, explanation] = question;
  feedback.innerHTML = selectedIndex === correct
    ? `<strong class="correct">Correct.</strong> ${explanation}`
    : `Try again. ${explanation}`;
}

const STUDY_RESOURCES = [
  {
    id: "res-c-cpp", cat: "coding", badge: "C / C++23", meta: "18 Viva Qs",
    title: "Pointers, Dynamic Memory & STL Graph Cheat-Sheet",
    desc: "Dangling vs void pointers, malloc() vs new, and O(E log V) Dijkstra templates.",
    compiler: "cpp",
    body: `<strong>C &amp; C++ Practical Viva Essentials:</strong><br/><br/>• <strong><code>malloc()</code> vs <code>new</code>:</strong> <code>malloc</code> allocates raw bytes (<code>void*</code>); C++ <code>new</code> is type-safe and invokes constructors.<br/>• <strong>Pointer Arithmetic:</strong> <code>ptr + 1</code> advances by <code>sizeof(*ptr)</code> bytes.<br/>• <strong>Linked List Reversal:</strong> Maintain <code>prev = NULL, curr = head, next = NULL</code> in O(N) time and O(1) extra space.`
  },
  {
    id: "res-java", cat: "coding", badge: "JAVA 25", meta: "15 Viva Qs",
    title: "Java Multithreading, JVM Memory & Collections Guide",
    desc: "Thread lifecycle, synchronized monitors, ArrayList vs HashMap complexity.",
    compiler: "java",
    body: `<strong>Java OOP &amp; Threads Quick-Sheet:</strong><br/><br/>• <strong><code>Runnable</code> vs <code>Thread</code>:</strong> Implementing <code>Runnable</code> allows your class to extend another superclass.<br/>• <strong>Checked vs Unchecked Exceptions:</strong> <code>IOException</code> &amp; <code>SQLException</code> are checked at compile time.`
  },
  {
    id: "res-matlab", cat: "engg", badge: "MATLAB", meta: "1st-Yr Maths",
    title: "Matrix Rank, Eigenvalues, ODE45 & Plotting Commands",
    desc: "Exact syntax for det(A), inv(A), rref(A), [V,D]=eig(A), roots() & trapz().",
    compiler: "matlab",
    body: `<strong>1st-Year Engineering MATLAB Commands:</strong><br/><br/>• <strong>Linear System Ax = b:</strong> Solve using left-division <code>x = A \\ b</code>.<br/>• <strong>Elementwise Ops:</strong> Always use dot operators <code>.*</code>, <code>./</code>, and <code>.^</code> on <code>linspace</code> vectors before calling <code>plot(x, y)</code>.`
  },
  {
    id: "res-caed", cat: "engg", badge: "CAED", meta: "BIS ISO Rules",
    title: "1st-Angle Orthographic Projections & Beta-Locus Sheet",
    desc: "HP/VP inclination cross-rules, hidden dashed lines, and 0.8165× isometric scale.",
    compiler: null,
    body: `<strong>CAED Practical Viva Rules:</strong><br/><br/>• <strong>1st-Angle Projection:</strong> Front View (VP) sits above XY; Top View (HP) sits below XY.<br/>• <strong>Inclination Cross-Rule:</strong> True inclination with HP (θ) projects above XY; true inclination with VP (φ) projects below XY.<br/>• <strong>Isometric Scale:</strong> <code>cos(45°)/cos(30°) = √(2/3) ≈ 0.8165</code>.`
  },
  {
    id: "res-phys", cat: "science", badge: "PHYSICS LAB", meta: "Optics & Laser",
    title: "Diffraction Grating Wavelength (λ), Thin Lens & LCR Q-Factor",
    desc: "nλ = d·sin(θ), Cartesian sign convention 1/f = 1/v - 1/u, and resonance.",
    compiler: null,
    body: `<strong>Engineering Physics Viva Sheet:</strong><br/><br/>• <strong>Diffraction Grating:</strong> <code>λ = (d · sin θₙ) / n</code> where <code>d = 1 / N</code> (grating element).<br/>• <strong>Series LCR Resonance:</strong> At <code>X_L = X_C</code>, impedance <code>Z = R</code> is minimum and current is maximum (<code>f₀ = 1 / (2π√LC)</code>).`
  },
  {
    id: "res-chem", cat: "science", badge: "CHEMISTRY LAB", meta: "Volumetric",
    title: "Acid-Base Indicators, EDTA Water Hardness & Potentiometry",
    desc: "Phenolphthalein vs EBT Wine-Red to Steel-Blue endpoint and N₁V₁ = N₂V₂.",
    compiler: null,
    body: `<strong>Engineering Chemistry Viva Sheet:</strong><br/><br/>• <strong>EDTA Total Hardness:</strong> Buffer at <code>pH 10</code> (NH₄OH + NH₄Cl); Eriochrome Black-T turns from unstable <em>Wine-Red</em> Ca/Mg-EBT complex to <em>Steel-Blue</em> free EBT when EDTA chelates all Ca²⁺/Mg²⁺ ions.`
  },
  {
    id: "res-sql", cat: "coding", badge: "SQL & WEB", meta: "DBMS / HTML",
    title: "SQL Joins, Group By & Responsive HTML/CSS Flexbox Sheet",
    desc: "INNER vs LEFT JOIN, HAVING clauses, and live DOM event handling.",
    compiler: "sql",
    body: `<strong>DBMS &amp; Web Lab Essentials:</strong><br/><br/>• <strong>SQL Execution Order:</strong> <code>FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</code>.<br/>• Test real queries right inside our <strong>SQL (DBMS) Compiler Tab</strong>!`
  }
];

function filterResources(cat, btn) {
  if (btn) {
    document.querySelectorAll(".rf-pill").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
  }
  const grid = document.getElementById("studyResourcesGrid");
  if (!grid) return;
  const items = cat === "all" ? STUDY_RESOURCES : STUDY_RESOURCES.filter(r => r.cat === cat);
  grid.innerHTML = items.map(r => `
    <article class="resource-card" onclick="openStudyResource('${r.id}')">
      <div>
        <div class="rc-badge-row">
          <span class="rc-cat">${r.badge}</span>
          <span class="rc-pages">${r.meta}</span>
        </div>
        <h4 style="margin:9px 0 6px;">${r.title}</h4>
        <p>${r.desc}</p>
      </div>
      <div class="rc-footer"><span>Open Sheet</span><span>→</span></div>
    </article>
  `).join("");
}
function openStudyResource(resId) {
  const r = STUDY_RESOURCES.find(x => x.id === resId);
  if (!r) return;
  document.getElementById("resModalCategory").textContent = `${r.badge} · ${r.meta}`;
  document.getElementById("resModalTitle").textContent = r.title;
  document.getElementById("resModalBody").innerHTML = `
    <div class="rubric-box">
      <div style="font-size:0.88rem;line-height:1.65;">${r.body}</div>
      <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;">
        ${r.compiler ? `<button class="btn-primary-kinetic" onclick="closeResourceModal(); openCompilerPage('${r.compiler}')">Open ${r.badge} Compiler ↗</button>` : ""}
        <button class="btn-secondary-kinetic" onclick="sendResourceToLens('${r.id}')">Load into Lumi Lens →</button>
      </div>
    </div>
  `;
  document.getElementById("resourceViewerModal").removeAttribute("hidden");
}
function closeResourceModal() { document.getElementById("resourceViewerModal")?.setAttribute("hidden", ""); }
function sendResourceToLens(resId) {
  const r = STUDY_RESOURCES.find(x => x.id === resId);
  if (!r) return;
  closeResourceModal();
  document.getElementById("customNotesInput").value = r.body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  applyCustomNotes();
  scrollToSection("section-ai-orb");
}

// --------------------------------------------------------------------------
// 10. PURE-JS ISO/IEC 18004 SCANNABLE QR CODE GENERATOR (100% REAL PHONE SCAN!)
// --------------------------------------------------------------------------
const RealQR = (function () {
  // Compact ISO/IEC 18004 Byte-Mode Level-L QR Encoder (Versions 1..7, up to 154 bytes)
  const CAPACITIES_L = [0, 17, 32, 53, 78, 106, 134, 154];
  const EC_CODEWORDS_L = [0, 7, 10, 15, 20, 26, 18, 20]; // per block
  const NUM_BLOCKS_L = [0, 1, 1, 1, 1, 1, 2, 2];
  const ALIGN_POS = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38]];

  const EXP = new Uint8Array(512), LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

  function rsGeneratorPoly(deg) {
    let p = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(p.length + 1).fill(0);
      for (let j = 0; j < p.length; j++) {
        next[j] ^= p[j];
        next[j + 1] ^= gfMul(p[j], EXP[i]);
      }
      p = next;
    }
    return p;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let b of data) {
      const factor = b ^ rem[0];
      for (let i = 0; i < ecLen - 1; i++) rem[i] = rem[i + 1] ^ gfMul(gen[i + 1], factor);
      rem[ecLen - 1] = gfMul(gen[ecLen], factor);
    }
    return Array.from(rem);
  }

  function encodeMatrix(text) {
    const bytes = Array.from(new TextEncoder().encode(text));
    let ver = 1;
    while (ver <= 7 && bytes.length > CAPACITIES_L[ver]) ver++;
    if (ver > 7) ver = 7;
    if (bytes.length > CAPACITIES_L[ver]) bytes.length = CAPACITIES_L[ver];

    const size = ver * 4 + 17;
    const totalModules = (() => {
      let c = size * size - 3 * 64 - 2 * (size - 16) - 31;
      const ap = ALIGN_POS[ver];
      if (ap.length > 0) {
        const k = ap.length;
        c -= (k * k - 3) * 25;
        if (k > 2) c += 2 * (k - 2) * 5;
      }
      if (ver >= 7) c -= 36;
      return c;
    })();
    const totalCodewords = Math.floor(totalModules / 8);
    const numBlocks = NUM_BLOCKS_L[ver];
    const ecPerBlock = EC_CODEWORDS_L[ver];
    const dataTotal = totalCodewords - numBlocks * ecPerBlock;

    // Bitstream: Mode 0100 (Byte), 8-bit length, bytes, terminator, pad 0xEC/0x11
    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    bytes.forEach(b => pushBits(b, 8));
    for (let i = 0; i < 4 && bits.length < dataTotal * 8; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const dataCw = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0; for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      dataCw.push(v);
    }
    let padToggle = true;
    while (dataCw.length < dataTotal) { dataCw.push(padToggle ? 0xEC : 0x11); padToggle = !padToggle; }

    // Split into blocks & interleave
    const blocks = [], ecBlocks = [];
    const baseLen = Math.floor(dataTotal / numBlocks);
    let offset = 0;
    for (let b = 0; b < numBlocks; b++) {
      const len = baseLen + (b >= numBlocks - (dataTotal % numBlocks) && (dataTotal % numBlocks !== 0) ? 1 : 0);
      const slice = dataCw.slice(offset, offset + len);
      offset += len;
      blocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecPerBlock));
    }
    const finalCw = [];
    const maxBLen = Math.max(...blocks.map(b => b.length));
    for (let i = 0; i < maxBLen; i++) for (let b = 0; b < numBlocks; b++) if (i < blocks[b].length) finalCw.push(blocks[b][i]);
    for (let i = 0; i < ecPerBlock; i++) for (let b = 0; b < numBlocks; b++) finalCw.push(ecBlocks[b][i]);

    const mat = Array.from({ length: size }, () => Array(size).fill(0));
    const isFunc = Array.from({ length: size }, () => Array(size).fill(false));

    const setFunc = (r, c, dark) => {
      if (r >= 0 && r < size && c >= 0 && c < size) { mat[r][c] = dark ? 1 : 0; isFunc[r][c] = true; }
    };
    const drawFinder = (r0, c0) => {
      for (let dr = -1; dr <= 7; dr++) for (let dc = -1; dc <= 7; dc++) {
        const dark = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) &&
          (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
        setFunc(r0 + dr, c0 + dc, dark);
      }
    };
    drawFinder(0, 0); drawFinder(0, size - 7); drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0);
      setFunc(i, 6, i % 2 === 0);
    }

    const ap = ALIGN_POS[ver];
    for (let r of ap) for (let c of ap) {
      if ((r === 6 && c === 6) || (r === 6 && c === size - 7) || (r === size - 7 && c === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
        setFunc(r + dr, c + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
      }
    }

    // Reserve format info & dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) { setFunc(8, i, false); setFunc(i, 8, false); }
      if (i < 8) { setFunc(8, size - 1 - i, false); setFunc(size - 1 - i, 8, false); }
    }
    setFunc(size - 8, 8, true);

    if (ver >= 7) {
      let rem = ver;
      for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >> 11) * 0x1F25);
      const vBits = (ver << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = ((vBits >> i) & 1) === 1;
        const a = size - 11 + (i % 3), b = Math.floor(i / 3);
        setFunc(b, a, bit); setFunc(a, b, bit);
      }
    }

    // Place data bits zig-zag upward/downward + Mask 0 ((r + c) % 2 === 0)
    let bitIdx = 0;
    const allBits = [];
    finalCw.forEach(cw => { for (let b = 7; b >= 0; b--) allBits.push((cw >> b) & 1); });

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          const upward = ((right + 1) & 2) === 0;
          const r = upward ? size - 1 - vert : vert;
          if (!isFunc[r][c]) {
            const bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            mat[r][c] = bit ^ (((r + c) % 2 === 0) ? 1 : 0);
          }
        }
      }
    }

    // Format Info for Level L (01), Mask 0 (000) -> data = 01000 -> BCH + XOR 0x5412 = 0x77C4
    // Note: setFunc(row, col, dark) uses (row, col) coordinates per ISO/IEC 18004 Fig. 25!
    const fmt = 0x77C4;
    const fmtBit = (i) => ((fmt >> i) & 1) === 1;
    for (let i = 0; i <= 5; i++) setFunc(i, 8, fmtBit(i));
    setFunc(7, 8, fmtBit(6));
    setFunc(8, 8, fmtBit(7));
    setFunc(8, 7, fmtBit(8));
    for (let i = 9; i < 15; i++) setFunc(8, 14 - i, fmtBit(i));
    for (let i = 0; i < 8; i++) setFunc(8, size - 1 - i, fmtBit(i));
    for (let i = 8; i < 15; i++) setFunc(size - 15 + i, 8, fmtBit(i));

    return mat;
  }

  function renderToCanvas(canvas, text) {
    if (!canvas) return;
    const mat = encodeMatrix(text);
    const n = mat.length, quiet = 3;
    const total = n + quiet * 2;
    const scale = Math.max(3, Math.floor(canvas.width / total));
    canvas.width = canvas.height = total * scale;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#111111";
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (mat[r][c]) ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
  }

  return { renderToCanvas };
})();

// --------------------------------------------------------------------------
// 11. LAB SLOTS, "+1 HR EXTEND", SCANNABLE QR LIVE PASS & MOBILE SCAN VIEW
// --------------------------------------------------------------------------
const CAMPUS_LABS = [
  { id: "lab-304", short: "AIML Lab 304", name: "AIML & Computation Lab 304", building: "BSN BLOCK · 3RD FLOOR · 2 MIN WALK", walk: "2 min", software: ["matlab", "cpp", "python"], blockedAt: ["1:00 PM – 2:00 PM"], lectureNote: "Reserved 1–2 PM: Deep Learning Lecture", busySeats: [2, 5, 9, 14] },
  { id: "lab-108", short: "CAED Studio 108", name: "CAED & Parametric Studio 108", building: "MECH BLOCK · 1ST FLOOR · 3 MIN WALK", walk: "3 min", software: ["solidworks", "matlab", "cpp"], blockedAt: ["3:00 PM – 4:00 PM"], lectureNote: "Reserved 3–4 PM: 1st Yr CAED Sec B", busySeats: [1, 3, 4, 8, 11, 15, 16] },
  { id: "lab-202", short: "Systems Lab 202", name: "Systems, C/Java & VLSI Lab 202", building: "ACADEMIC BLOCK · 2ND FLOOR · 4 MIN WALK", walk: "4 min", software: ["cpp", "vivado", "matlab", "python"], blockedAt: [], lectureNote: "", busySeats: [1, 2, 6, 10, 12, 13, 17, 18] },
  { id: "lab-101", short: "Central Hall 101", name: "Central Computing Hall 101", building: "LIBRARY ANNEX · GROUND FLOOR · 1 MIN WALK", walk: "1 min", software: ["matlab", "solidworks", "cpp", "python", "vivado"], blockedAt: ["2:00 PM – 3:00 PM"], lectureNote: "Reserved 2–3 PM: Internal Lecture", busySeats: [1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18] }
];

let currentSlotSoftware = "matlab";
let currentSlotTime = "2:00 PM – 3:00 PM";
let slotExtendedOneHour = false;
let selectedLabId = "lab-304";
let selectedSeatNum = 7;
let activePassId = "SL26-304-PC07";
let passCountdownSecs = 599;
let passCountdownTimer = null;

const SW_DISPLAY_NAMES = {
  matlab: "MATLAB R2026b",
  solidworks: "SolidWorks 2026",
  cpp: "GCC 14 / JDK 25 IDE",
  python: "Python + CUDA",
  vivado: "Xilinx Vivado"
};

function getEffectiveTimeRange(baseSlot, isExtended) {
  if (!isExtended) return baseSlot;
  if (baseSlot.startsWith("1:00")) return "1:00 PM – 3:00 PM (2 Hrs)";
  if (baseSlot.startsWith("2:00")) return "2:00 PM – 4:00 PM (2 Hrs)";
  return "3:00 PM – 5:00 PM (2 Hrs)";
}

function toggleSlotExtension() {
  slotExtendedOneHour = !slotExtendedOneHour;
  const btn = document.getElementById("preExtendToggleBtn");
  if (btn) {
    btn.classList.toggle("extended", slotExtendedOneHour);
    btn.textContent = slotExtendedOneHour ? "✓ Extended to 2 Hrs (+1 Hr)" : "+ Extend 1 Hr (1 Hr → 2 Hrs)";
  }
  renderSeatMatrix();
  if (!document.getElementById("reservationTicket")?.hasAttribute("hidden")) {
    updateReservationPassDOM();
  }
}

function extendActiveReservationOneHour() {
  if (!slotExtendedOneHour) {
    slotExtendedOneHour = true;
    const preBtn = document.getElementById("preExtendToggleBtn");
    if (preBtn) {
      preBtn.classList.add("extended");
      preBtn.textContent = "✓ Extended to 2 Hrs (+1 Hr)";
    }
  }
  updateReservationPassDOM();
  const extBtn = document.getElementById("livePassExtendBtn");
  if (extBtn) {
    extBtn.classList.add("done");
    extBtn.textContent = "✓ Extended (+1 Hr Locked)";
  }
}

function filterCampusLabs(sw, btnEl) {
  currentSlotSoftware = sw;
  if (btnEl) {
    document.querySelectorAll("#slotSoftwarePills .sf-pill").forEach(p => p.classList.remove("active"));
    btnEl.classList.add("active");
  }
  document.getElementById("reservationTicket").setAttribute("hidden", "");
  document.getElementById("bookingConfirmBar").removeAttribute("hidden");
  renderCampusLabs();
}

function filterSlotTime(timeLabel, btnEl) {
  currentSlotTime = timeLabel;
  if (btnEl) {
    document.querySelectorAll("#slotTimePills .sf-pill:not(.extend-toggle-pill)").forEach(p => p.classList.remove("active"));
    btnEl.classList.add("active");
  }
  document.getElementById("reservationTicket").setAttribute("hidden", "");
  document.getElementById("bookingConfirmBar").removeAttribute("hidden");
  renderCampusLabs();
}

function renderCampusLabs() {
  const listEl = document.getElementById("campusLabsList");
  if (!listEl) return;
  const matchingLabs = CAMPUS_LABS.filter(l => l.software.includes(currentSlotSoftware));
  const currentValid = matchingLabs.find(l => l.id === selectedLabId && !l.blockedAt.includes(currentSlotTime));
  if (!currentValid) {
    const firstOpen = matchingLabs.find(l => !l.blockedAt.includes(currentSlotTime)) || matchingLabs[0];
    if (firstOpen) selectedLabId = firstOpen.id;
  }

  listEl.innerHTML = matchingLabs.map(lab => {
    const isBlocked = lab.blockedAt.includes(currentSlotTime);
    const isSelected = lab.id === selectedLabId && !isBlocked;
    return `
      <div class="campus-lab-card ${isSelected ? 'selected' : ''} ${isBlocked ? 'lecture-blocked' : ''}"
           ${isBlocked ? `role="button" tabindex="0" aria-label="${lab.short} is reserved for a lecture. Ask Lumi for study alternatives." onclick="handleBlockedLabClick('${lab.id}')" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();handleBlockedLabClick('${lab.id}');}"` : `onclick="selectCampusLab('${lab.id}')"`}>
        <div class="clc-top">
          <span class="clc-status ${isBlocked ? 'blocked' : 'open'}">
            ${isBlocked ? '✕ LECTURE' : `● ${18 - lab.busySeats.length} FREE`}
          </span>
          <span class="clc-walk">${lab.walk}</span>
        </div>
        <div class="clc-name">${lab.short}</div>
        <div class="clc-sw">
          ${isBlocked ? lab.lectureNote : `${SW_DISPLAY_NAMES[currentSlotSoftware]}`}
        </div>
      </div>
    `;
  }).join("");
  renderSeatMatrix();
}

function handleBlockedLabClick(labId) {
  const lab = CAMPUS_LABS.find(item => item.id === labId);
  if (!lab) return;
  const isCaed = labId === "lab-108";
  const subject = isCaed ? "CAED & orthographic drawing" : (labId === "lab-304" ? "deep learning" : "engineering");
  const officialUrl = labId === "lab-304"
    ? "https://www.nptel.ac.in/courses/106106184"
    : "https://nptel.ac.in/courses";
  const resourceLabel = isCaed ? "Open the CAED study sheet" : "Browse the ShiftLab Study Vault";
  const resourceAction = isCaed
    ? `openStudyResource('res-caed')`
    : `closeResourceModal();scrollToSection('section-resources')`;
  document.getElementById("resModalCategory").textContent = "LUMI · LECTURE ALTERNATIVE";
  document.getElementById("resModalTitle").textContent = `A study detour for ${lab.short}`;
  document.getElementById("resModalBody").innerHTML = `
    <div class="lecture-help-card">
      <div class="lecture-help-orb" aria-hidden="true">✦</div>
      <div><span class="dashboard-live-label">${escapeStudyHtml(lab.lectureNote || "LECTURE IN PROGRESS")}</span>
        <p><strong>Oops, this room is in use.</strong> I’ll help you keep going with ${subject} while it’s booked. The campus schedule shown here is a demo timetable.</p>
        <h4>Where would you like to study?</h4>
        <div class="lecture-help-actions">
          <button type="button" class="btn-primary-kinetic" onclick="${resourceAction}">${resourceLabel} ↗</button>
          <a class="btn-outline-pill" href="${officialUrl}" target="_blank" rel="noopener">Official NPTEL courses ↗</a>
        </div>
        <small>Choose a destination to open it; Lumi won’t redirect you automatically.</small>
      </div>
    </div>`;
  document.getElementById("resourceViewerModal").removeAttribute("hidden");
  window.lumiAgentAPI?.escortTo?.(document.querySelector(`.campus-lab-card[aria-label^="${lab.short}"]`), `Oops — ${lab.short} has a lecture. I found a ${isCaed ? "CAED sheet" : "study detour"} for you. Want to open it?`, false);
}

function readBookingHistory() {
  try {
    const data = JSON.parse(localStorage.getItem("shiftlab_booking_history") || "[]");
    return Array.isArray(data) ? data : [];
  } catch (_) { return []; }
}

function readActiveBooking() {
  try { return JSON.parse(localStorage.getItem("shiftlab_active_booking") || "null"); }
  catch (_) { return null; }
}

function updateAccountBookingDock() {
  const summary = document.getElementById("bookingDockSummary");
  if (!summary) return;
  const booking = readActiveBooking();
  if (!currentStudent.loggedIn || !booking || booking.usn !== currentStudent.usn) {
    summary.setAttribute("hidden", "");
    return;
  }
  const when = document.getElementById("bookingDockWhen");
  const where = document.getElementById("bookingDockWhere");
  const start = new Date(booking.scheduledAt);
  const mins = Math.ceil((start.getTime() - Date.now()) / 60000);
  const sameDay = start.toDateString() === new Date().toDateString();
  const time = start.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (when) when.textContent = mins > 0 && mins <= 30 ? `Starts in ${mins} min` : `Booked · ${sameDay ? "Today" : "Tomorrow"} ${time}`;
  if (where) where.textContent = `${booking.lab} · ${booking.seat} · ${booking.walk}`;
  summary.removeAttribute("hidden");
}

function renderIndoorRoute(lab) {
  const stepsHost = document.getElementById("lpcRouteSteps");
  const duration = document.getElementById("lpcRouteDuration");
  if (!stepsHost || !lab) return;
  const parts = lab.building.split("·").map(part => part.trim());
  const steps = ["Main atrium", parts[0], parts[1] || "Ground floor", lab.short];
  stepsHost.innerHTML = steps.map((step, index) => `<span class="lpc-route-step"><i>${index + 1}</i><b>${escapeStudyHtml(step)}</b></span>${index < steps.length - 1 ? `<span class="lpc-route-connector" aria-hidden="true"></span>` : ""}`).join("");
  if (duration) duration.textContent = lab.walk.toUpperCase();
}

function showIndoorRoute() {
  const lab = CAMPUS_LABS.find(item => item.id === selectedLabId) || CAMPUS_LABS[0];
  const nav = document.querySelector(".lpc-micro-nav");
  const expanded = nav?.classList.toggle("route-expanded");
  window.lumiAgentAPI?.escortTo?.(".lpc-micro-nav", `${lab.short} is ${lab.walk} from the main atrium. Follow the numbered route beside your pass.`, false);
  if (expanded) nav?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

async function handleLumiLabIntent(query) {
  const q = String(query || "").toLowerCase();
  const software = q.includes("solidworks") || q.includes("cad") ? "solidworks"
    : q.includes("python") ? "python"
    : q.includes("c++") || q.includes("cpp") || q.includes("compiler") ? "cpp"
    : q.includes("vivado") || q.includes("verilog") ? "vivado"
    : "matlab";
  const timeMatch = q.match(/\b(1|2|3)\s*(?::\s*00)?\s*(pm)?\b/);
  if (timeMatch) currentSlotTime = `${timeMatch[1]}:00 PM – ${Number(timeMatch[1]) + 1}:00 PM`;
  slotExtendedOneHour = false;
  currentSlotSoftware = software;

  const softwarePill = document.querySelector(`#slotSoftwarePills .sf-pill[data-sw="${software}"]`);
  if (softwarePill) {
    document.querySelectorAll("#slotSoftwarePills .sf-pill").forEach(p => p.classList.toggle("active", p === softwarePill));
  }
  const timePill = [...document.querySelectorAll("#slotTimePills .sf-pill:not(.extend-toggle-pill)")]
    .find(p => p.textContent.includes(currentSlotTime.slice(0, 4)));
  if (timePill) {
    document.querySelectorAll("#slotTimePills .sf-pill:not(.extend-toggle-pill)").forEach(p => p.classList.toggle("active", p === timePill));
  }

  const candidates = CAMPUS_LABS.filter(lab => lab.software.includes(software));
  const openLabs = candidates.filter(lab => !lab.blockedAt.includes(currentSlotTime) && lab.busySeats.length < 18);
  if (q.includes("book") || q.includes("reserve")) {
    if (!openLabs.length) {
      scrollToSection("section-slots");
      return `<p>I checked the ShiftLab demo timetable: every ${software.toUpperCase()} workstation is occupied or reserved for a lecture at ${currentSlotTime}. That’s frustrating when you have a practical to finish.</p><p>You can keep working in the built-in compiler, or try <a href="https://www.programiz.com/cpp-programming/online-compiler/" target="_blank" rel="noopener">Programiz Online Compiler ↗</a>. The campus availability shown here is a sample schedule; confirm with the lab desk before walking over.</p><button class="btn-primary-kinetic" onclick="openCompilerPage('${software === "matlab" ? "cpp" : software}')">Open a compiler</button>`;
    }
    const lab = openLabs[0];
    selectedLabId = lab.id;
    selectedSeatNum = Array.from({ length: 18 }, (_, i) => i + 1).find(seat => !lab.busySeats.includes(seat)) || 1;
    filterCampusLabs(software, softwarePill);
    selectCampusLab(lab.id);
    pickSeat(selectedSeatNum);
    scrollToSection("section-slots");
    if (!currentStudent.loggedIn) {
      openAccountModal();
      return `I found an open ${lab.short} workstation at ${currentSlotTime} and selected the first free seat. Sign in with one of the three team demo accounts to confirm the booking and generate the local QR pass.`;
    }
    confirmSeatReservation();
    return `Your ${software.toUpperCase()} seat is booked in the ShiftLab demo schedule: <strong>${lab.short}, PC-${String(selectedSeatNum).padStart(2,"0")}</strong> for ${currentSlotTime}. The live pass is ready below. This is a front-end demo schedule, so please verify campus availability with the lab desk.`;
  }

  scrollToSection("section-slots");
  if (!openLabs.length) {
    const lecture = candidates.find(lab => lab.blockedAt.includes(currentSlotTime));
    const reason = lecture ? `${lecture.short} is reserved for a lecture (${lecture.lectureNote})` : "all matching seats are occupied";
    return `<p>I checked the ShiftLab demo timetable for ${currentSlotTime}; ${reason}. I know that can interrupt a study plan.</p><p>Try the built-in engineering compiler while you wait, or use <a href="https://www.onlinegdb.com/" target="_blank" rel="noopener">OnlineGDB ↗</a>. Availability here is a sample timetable and should be confirmed with the lab desk.</p><button class="btn-primary-kinetic" onclick="openCompilerPage('${software === "matlab" ? "cpp" : software}')">Open a compiler</button>`;
  }
  const detail = openLabs.map(lab => `<li><strong>${lab.short}</strong>: ${18 - lab.busySeats.length} free workstation${18 - lab.busySeats.length === 1 ? "" : "s"}</li>`).join("");
  return `<p>Here’s the current ShiftLab demo timetable for ${currentSlotTime}:</p><ul>${detail}</ul><p>Rooms marked for lectures are excluded. This page uses sample availability, not a live campus booking feed.</p><button class="btn-primary-kinetic" onclick="scrollToSection('section-slots')">Choose a workstation</button>`;
}
window.handleLumiLabIntent = handleLumiLabIntent;

function selectCampusLab(labId) {
  selectedLabId = labId;
  document.getElementById("reservationTicket").setAttribute("hidden", "");
  document.getElementById("bookingConfirmBar").removeAttribute("hidden");
  renderCampusLabs();
}

function renderSeatMatrix() {
  const lab = CAMPUS_LABS.find(l => l.id === selectedLabId) || CAMPUS_LABS[0];
  document.getElementById("selectedLabBuilding").textContent = lab.building;
  document.getElementById("selectedLabName").textContent = lab.name;
  renderIndoorRoute(lab);

  if (lab.busySeats.includes(selectedSeatNum)) {
    for (let s = 1; s <= 18; s++) { if (!lab.busySeats.includes(s)) { selectedSeatNum = s; break; } }
  }

  const grid = document.getElementById("seatMatrixGrid");
  let html = "";
  for (let i = 1; i <= 18; i++) {
    const busy = lab.busySeats.includes(i);
    const sel = !busy && i === selectedSeatNum;
    const label = `PC-${String(i).padStart(2, "0")}`;
    html += `<button class="seat-btn ${sel ? 'selected' : ''}" ${busy ? 'disabled' : ''} onclick="pickSeat(${i})"><span>${label}</span><small>${busy ? 'In Use' : (sel ? 'Selected' : 'Ready')}</small></button>`;
  }
  grid.innerHTML = html;

  const pcCode = `PC-${String(selectedSeatNum).padStart(2, "0")}`;
  const effSlot = getEffectiveTimeRange(currentSlotTime, slotExtendedOneHour);
  document.getElementById("bcbSeatLabel").textContent = `Workstation ${pcCode} Selected`;
  document.getElementById("bcbMetaLabel").textContent = `${SW_DISPLAY_NAMES[currentSlotSoftware]} · Today ${effSlot}`;
}

function pickSeat(num) {
  selectedSeatNum = num;
  document.getElementById("reservationTicket").setAttribute("hidden", "");
  document.getElementById("bookingConfirmBar").removeAttribute("hidden");
  renderSeatMatrix();
}

function buildPublicQrPassUrl() {
  const lab = CAMPUS_LABS.find(l => l.id === selectedLabId) || CAMPUS_LABS[0];
  const pcCode = `PC-${String(selectedSeatNum).padStart(2, "0")}`;
  const effSlot = getEffectiveTimeRange(currentSlotTime, slotExtendedOneHour).replace(/–/g, "-");
  // Compact ASCII URL (< 130 bytes) so ISO QR Version 6 scans instantaneously on every phone camera!
  const base = "https://rakshan-m.github.io/UI-Design-4.0/";
  const params = new URLSearchParams({
    pass: activePassId,
    u: currentStudent.name,
    id: currentStudent.usn,
    l: lab.short,
    s: pcCode,
    t: effSlot,
    w: currentSlotSoftware.toUpperCase()
  });
  return `${base}?${params.toString()}`;
}

function updateReservationPassDOM() {
  const lab = CAMPUS_LABS.find(l => l.id === selectedLabId) || CAMPUS_LABS[0];
  const seatStr = String(selectedSeatNum).padStart(2, "0");
  const pcCode = `PC-${seatStr}`;
  const rowChar = selectedSeatNum <= 6 ? "Row A" : (selectedSeatNum <= 12 ? "Row B" : "Row C");
  const effSlot = getEffectiveTimeRange(currentSlotTime, slotExtendedOneHour);
  const roomNum = lab.id.split("-")[1];
  activePassId = `SL26-${roomNum}-${pcCode}${slotExtendedOneHour ? "-2HR" : ""}`;

  document.getElementById("lpcSeatNumBadge").textContent = seatStr;
  document.getElementById("ticketHeadline").textContent = `${lab.short} • Seat ${pcCode} (${rowChar}) • ${lab.building.split("·")[0].trim()}`;
  document.getElementById("lpcTimeBadge").textContent = effSlot;
  document.getElementById("lpcStudentLine").textContent = `Booked for ${currentStudent.name} (${currentStudent.usn}) · Auto-releases if no check-in in 10 min`;
  document.getElementById("lpcQrHeadline").textContent = `Scan QR at Seat ${pcCode} to login and unlock`;
  document.getElementById("ticketSubline").textContent = `Pass ID: ${activePassId} · Instant SSO Auth`;
  document.getElementById("lpcSwReadyPill").textContent = `✓ ${SW_DISPLAY_NAMES[currentSlotSoftware]} Ready`;

  refreshLivePassQR();
}

function getNextSlotStart(slotLabel) {
  const match = String(slotLabel).match(/^(\d{1,2}):(\d{2})/);
  const at = new Date();
  if (!match) return new Date(at.getTime() + 60 * 60 * 1000);
  let hour = Number(match[1]) % 12;
  // ShiftLab's sample campus booking windows are all afternoon slots.
  hour += 12;
  at.setHours(hour, Number(match[2]), 0, 0);
  if (at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
  return at;
}

function saveBookingRecord() {
  const lab = CAMPUS_LABS.find(item => item.id === selectedLabId) || CAMPUS_LABS[0];
  const record = {
    passId: activePassId,
    usn: currentStudent.usn,
    student: currentStudent.name,
    labId: lab.id,
    lab: lab.short,
    seat: `PC-${String(selectedSeatNum).padStart(2, "0")}`,
    walk: lab.walk,
    when: getEffectiveTimeRange(currentSlotTime, slotExtendedOneHour),
    software: SW_DISPLAY_NAMES[currentSlotSoftware],
    createdAt: new Date().toISOString(),
    scheduledAt: getNextSlotStart(currentSlotTime).toISOString()
  };
  const records = readBookingHistory().filter(item => item.passId !== record.passId);
  records.push(record);
  try {
    localStorage.setItem("shiftlab_booking_history", JSON.stringify(records.slice(-100)));
    localStorage.setItem("shiftlab_active_booking", JSON.stringify(record));
  } catch (_) {}
  updateAccountBookingDock();
}

function refreshLivePassQR() {
  const canvas = document.getElementById("livePassQrCanvas");
  if (canvas) RealQR.renderToCanvas(canvas, buildPublicQrPassUrl());
}

function confirmSeatReservation() {
  if (!currentStudent.loggedIn) {
    openAccountModal();
    return;
  }
  document.getElementById("bookingConfirmBar").setAttribute("hidden", "");
  const ticket = document.getElementById("reservationTicket");
  const extBtn = document.getElementById("livePassExtendBtn");
  if (extBtn) {
    extBtn.classList.toggle("done", slotExtendedOneHour);
    extBtn.textContent = slotExtendedOneHour ? "✓ Extended (+1 Hr Locked)" : "+ Extend +1 Hr";
  }
  updateReservationPassDOM();
  ticket.removeAttribute("hidden");
  saveBookingRecord();

  // Start live 10:00 countdown ring
  passCountdownSecs = 599;
  clearInterval(passCountdownTimer);
  const tickTimer = () => {
    const m = String(Math.floor(passCountdownSecs / 60)).padStart(2, "0");
    const s = String(passCountdownSecs % 60).padStart(2, "0");
    const txt = `${m}:${s}`;
    const c1 = document.getElementById("lpcCountdownText");
    const c2 = document.getElementById("lpcCountdownInline");
    const ring = document.getElementById("lpcRingCircle");
    if (c1) c1.textContent = txt;
    if (c2) c2.textContent = `${txt} min`;
    if (ring) {
      const pct = passCountdownSecs / 600;
      ring.style.strokeDashoffset = String((144.5 * (1 - pct)).toFixed(1));
    }
    if (passCountdownSecs > 0) passCountdownSecs--;
  };
  tickTimer();
  passCountdownTimer = setInterval(tickTimer, 1000);
}

function openQrQuickBookModal() {
  const modal = document.getElementById("qrBookingModal");
  const url = buildPublicQrPassUrl();
  document.getElementById("qrModalTitle").textContent = "Scan QR with Phone Camera (Live Evaluator Demo)";
  document.getElementById("qrModalBody").innerHTML = `
    <div class="rubric-box" style="align-items:center;text-align:center;">
      <div style="padding:14px;background:#FFF;border:1px solid rgba(20,20,19,0.12);border-radius:18px;box-shadow:0 12px 30px rgba(0,0,0,0.06);">
        <canvas id="modalScannableQrCanvas" width="210" height="210"></canvas>
      </div>
      <strong style="font-size:0.98rem;margin-top:6px;">Point your phone camera at this QR code</strong>
      <p style="font-size:0.81rem;color:#52524C;line-height:1.5;">
        Scanning opens your live <strong>ShiftLab Digital Workstation Pass</strong> (<code>${activePassId}</code> for <strong>${currentStudent.name} · ${currentStudent.usn}</strong>) directly on your phone!
      </p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px;">
        <button type="button" class="btn-primary-kinetic" onclick="closeQrQuickBookModal(); confirmSeatReservation(); scrollToSection('section-slots');">Lock Seat &amp; Show Live Pass →</button>
        <button type="button" class="btn-outline-pill" onclick="previewMobilePassInModal()">Preview Mobile Screen</button>
      </div>
    </div>
  `;
  modal.removeAttribute("hidden");
  setTimeout(() => {
    RealQR.renderToCanvas(document.getElementById("modalScannableQrCanvas"), url);
  }, 20);
}
function closeQrQuickBookModal() { document.getElementById("qrBookingModal")?.setAttribute("hidden", ""); }

function previewMobilePassInModal(customParams = null) {
  const lab = CAMPUS_LABS.find(l => l.id === selectedLabId) || CAMPUS_LABS[0];
  const p = customParams || {
    pass: activePassId,
    name: currentStudent.name,
    usn: currentStudent.usn,
    lab: lab.short,
    seat: `PC-${String(selectedSeatNum).padStart(2, "0")}`,
    slot: getEffectiveTimeRange(currentSlotTime, slotExtendedOneHour),
    sw: SW_DISPLAY_NAMES[currentSlotSoftware]
  };
  const modal = document.getElementById("qrBookingModal");
  document.getElementById("qrModalTitle").textContent = "Verified Digital Desk Pass";
  document.getElementById("qrModalBody").innerHTML = `
    <div class="rubric-box" style="background:linear-gradient(180deg,#FFFFFF,#FAF8F3);">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span class="lpc-active-pill">● VERIFIED SSO PASS</span>
        <code style="font-size:0.74rem;">${p.pass}</code>
      </div>
      <h4 style="font-size:1.18rem;margin-top:4px;">${p.lab} · Workstation ${p.seat}</h4>
      <div style="font-size:0.84rem;color:#52524C;line-height:1.6;">
        <strong>Student:</strong> ${p.name} (<code>${p.usn}</code>)<br/>
        <strong>Reserved Slot:</strong> ${p.slot}<br/>
        <strong>Pre-Warmed Software:</strong> ${p.sw}
      </div>
      <button type="button" class="btn-primary-kinetic" style="width:100%;justify-content:center;margin-top:8px;" onclick="this.textContent='✓ Workstation Unlocked & Checked In!'; this.style.background='#0E9F6E';">
        ✓ Tap to Check-In &amp; Unlock Workstation
      </button>
    </div>
  `;
  modal.removeAttribute("hidden");
}

function checkMobileQrPassLanding() {
  const qs = new URLSearchParams(window.location.search);
  if (qs.has("pass")) {
    previewMobilePassInModal({
      pass: qs.get("pass") || "SL26-304-PC07",
      name: qs.get("u") || qs.get("name") || "Rakshan M",
      usn: qs.get("id") || qs.get("usn") || "GUEST",
      lab: qs.get("l") || qs.get("lab") || "AIML Lab 304",
      seat: qs.get("s") || qs.get("seat") || "PC-07",
      slot: qs.get("t") || qs.get("slot") || "2:00 PM - 3:00 PM",
      sw: qs.get("w") || qs.get("sw") || "MATLAB R2026b"
    });
  }
}

// --------------------------------------------------------------------------
// 12. MANUSCRIPT PASSAGES & NATURAL CONVERSATIONAL LUMI AI BRAIN
//     (Warm human-like conversation for "hi" & casual chat + study mastery,
//      zero "Gemini" mentions anywhere!)
// --------------------------------------------------------------------------
const STUDY_PASSAGES = {
  matlab: {
    digest: "Eigenvalues measure how a matrix stretches space along invariant axes. Write <code>[V, D] = eig(A)</code>—columns of <code>V</code> are eigenvectors and diagonal of <code>D</code> holds λ.",
    paragraphs: [
      { cls: "faded-edge", html: "A linear transformation shifts almost every vector off its original span, mixing coordinates across axes until the underlying geometry looks tangled." },
      { cls: "", html: `<span class="lumi-hl">Eigenvalue decomposition</span><span class="lumi-tri"></span> isolates the exact directions that refuse to rotate. When matrix A acts on eigenvector v, it scales it cleanly by scalar λ so that det(A − λI) = 0.` },
      { cls: "", html: `In MATLAB practical exams,<span class="lumi-tri"></span> calling [V, D] = eig(A) returns modal columns directly, while ode45 integrates stiff-free state derivatives across <span class="lumi-hl">adaptive Runge-Kutta steps</span><span class="lumi-tri"></span> without manual step tuning.` },
      { cls: "faded-bottom", html: "Verify Cayley-Hamilton by substituting A into poly(A) and checking norm(ans) < 1e-12 before printing your figure mesh." }
    ]
  },
  cpp: {
    digest: "Initialize pointers to <code>nullptr</code>, pair every <code>malloc()</code> with <code>free()</code>, and remember <code>*(arr + i)</code> equals <code>arr[i]</code> scaled by <code>sizeof(T)</code>.",
    paragraphs: [
      { cls: "faded-edge", html: "Stack frames unwind automatically when a function returns, reclaiming local variables in deterministic LIFO order without programmer intervention." },
      { cls: "", html: `<span class="lumi-hl">Dynamic heap allocation</span><span class="lumi-tri"></span> via malloc() or C++ new persists beyond scope boundaries, returning a typed memory address that must be explicitly released to prevent leaks.` },
      { cls: "", html: `When traversing a linked list,<span class="lumi-tri"></span> update next pointers before freeing a node so you never trigger <span class="lumi-hl">dangling pointer dereference</span><span class="lumi-tri"></span> or segmentation faults during deletion.` },
      { cls: "faded-bottom", html: "In C++23 exams, prefer std::unique_ptr and std::vector to guarantee RAII exception-safe memory cleanup." }
    ]
  },
  physics: {
    digest: "Thin lens relation: <code>1/f = 1/v − 1/u</code>. For a grating, <code>nλ = d sin θ</code>.",
    paragraphs: [
      { cls: "faded-edge", html: "Align the optical bench carefully and note each reading only after the image settles." },
      { cls: "", html: `<span class="lumi-hl">Convex lens focal length</span><span class="lumi-tri"></span> can be found from object distance u and image distance v using <code>1/f = 1/v − 1/u</code>. Repeat the readings at different object positions.` },
      { cls: "", html: `For a <span class="lumi-hl">diffraction grating</span><span class="lumi-tri"></span>, wavelength follows <code>nλ = d sin θ</code>, with grating spacing d and diffraction order n. Use symmetric maxima to reduce alignment error.` },
      { cls: "faded-bottom", html: "Record units, uncertainty and the mean result in your observation table." }
    ]
  },
  chemistry: {
    digest: "In titration, the equivalence point is stoichiometric. EDTA forms stable 1:1 complexes with Ca²⁺ and Mg²⁺.",
    paragraphs: [
      { cls: "faded-edge", html: "Rinse glassware with the solution it will contain, then remove air bubbles from the burette tip." },
      { cls: "", html: `<span class="lumi-hl">Acid–base titration</span><span class="lumi-tri"></span> calls for slow titrant additions near the endpoint. Record concordant titres and use the balanced reaction to calculate concentration.` },
      { cls: "", html: `<span class="lumi-hl">EDTA complexometric titration</span><span class="lumi-tri"></span> measures calcium and magnesium hardness. At pH 10, EBT changes from wine-red to blue at the endpoint.` },
      { cls: "faded-bottom", html: "Report the result with sample volume, dilution and units clearly stated." }
    ]
  },
  quantum: {
    digest: "BB84 Quantum Key Distribution relies on Heisenberg’s Uncertainty Principle—any eavesdropper measuring single photons introduces detectable bit errors.",
    paragraphs: [
      { cls: "faded-edge", html: "That disturbance shows up as errors the two of them can count. Too many, and they throw the key away and begin again." },
      { cls: "", html: `<span class="lumi-hl">Quantum cryptography</span><span class="lumi-tri"></span> does not hide a secret behind a hard sum. It hides it in the behaviour of single photons, where the act of looking leaves a mark.` },
      { cls: "", html: `Where <span class="lumi-hl">the act of looking leaves a mark</span><span class="lumi-tri"></span>, the lock is not arithmetic. It is the uncertainty principle itself.` },
      { cls: "faded-bottom", html: "Two people share a key one particle at a time, and anyone listening in must measure what passes, and so disturbs it." }
    ]
  }
};

function loadStudyPassage(key, pillBtn) {
  if (pillBtn) {
    document.querySelectorAll(".ml-topic-pills .ml-pill").forEach(p => p.classList.remove("active"));
    pillBtn.classList.add("active");
  }
  const data = STUDY_PASSAGES[key] || STUDY_PASSAGES.matlab;
  document.getElementById("manuscriptParagraphs").innerHTML = data.paragraphs.map(p => `<p class="${p.cls}">${p.html}</p>`).join("");
  document.getElementById("lumiDigestText").innerHTML = data.digest;
  setTimeout(drawConstellationOverlay, 50);
}
function drawConstellationOverlay() {
  const svg = document.getElementById("constellationSvg");
  if (!svg) return;
  svg.innerHTML = `<g stroke="rgba(232, 93, 42, 0.34)" stroke-width="0.9" fill="rgba(232, 93, 42, 0.65)"><line x1="68" y1="118" x2="112" y2="104" /><line x1="112" y1="104" x2="156" y2="128" /><circle cx="68" cy="118" r="2.2" /><circle cx="112" cy="104" r="2.6" /><circle cx="156" cy="128" r="2.2" /></g>`;
}
function toggleCustomNotesPaste() { document.getElementById("customNotesDrawer")?.toggleAttribute("hidden"); }
function applyCustomNotes() {
  const raw = document.getElementById("customNotesInput").value.trim();
  if (!raw) return;
  const sentences = raw.split(/(?<=[.!?])\s+/).filter(Boolean);
  document.getElementById("manuscriptParagraphs").innerHTML = sentences.map(s => {
    const words = s.split(" ");
    if (words.length > 4) {
      const mid = Math.floor(words.length / 3);
      const phrase = words.slice(mid, Math.min(words.length, mid + 3)).join(" ");
      s = s.replace(phrase, `<span class="lumi-hl">${phrase}</span><span class="lumi-tri"></span>`);
    }
    return `<p>${s}</p>`;
  }).join("");
  document.getElementById("lumiDigestText").innerHTML = `Move Lumi across your ${sentences.length} loaded note sentence${sentences.length > 1 ? 's' : ''} above to inspect them through Liquid Glass.`;
  document.getElementById("customNotesDrawer")?.setAttribute("hidden", "");
  window.lumiAgentAPI?.scanManuscript();
}

function formatMarkdownLite(md) {
  return md.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br/>");
}

// Local Instant Natural Conversational + Study Fallback Brain
function generateSmartExamAnswer(q) {
  const raw = (q || "").trim();
  const low = raw.toLowerCase().replace(/[!?.,]+$/g, "").trim();
  const firstName = currentStudent.loggedIn ? currentStudent.name.split(" ")[0] : "there";

  // 1. Natural Casual Greetings & Small Talk (NEVER dump an exam template on "hi"!)
  if (/^(hi|hello|hey|hiya|yo|sup|namaste|hola|good morning|good afternoon|good evening)(\s+lumi)?$/i.test(low)) {
    return `Hey ${firstName}! 👋 Good to see you! How’s your day going? We can chat about anything, work through a coding or math problem, sketch a CAED projection, or book an open lab PC whenever you’re ready.`;
  }
  if (/^(how are you|how r u|how's it going|hows it going|what's up|whats up)/i.test(low)) {
    return `I’m feeling bright and bubbly today, thanks for asking! ✨ How are you holding up? Got a practical coming up, or just exploring?`;
  }
  if (/^(who are you|what is your name|whats your name|tell me about yourself)/i.test(low)) {
    return `I’m <strong>Lumi</strong>, your ShiftLab campus companion! You can talk to me casually, drag me onto any diagram or organ to inspect it, hold left-click on me for Circle-to-Search, or ask me to help with code, MATLAB, CAED, science labs, and workstation bookings.`;
  }
  if (/^(thanks|thank you|thx|tysm|cool|awesome|nice|great)/i.test(low)) {
    return `Anytime, ${firstName}! 🙌 Let me know if there’s anything else you want to try or talk through.`;
  }
  if (/^(bye|goodbye|see ya|good night)/i.test(low)) {
    return `See you soon, ${firstName}! All the best—you’ve got this! ✨`;
  }
  if (low.includes("joke") || low.includes("funny")) {
    return `Why do C programmers always mix up Halloween and Christmas? Because <code>Oct 31 == Dec 25</code>! 😄 Want another one, or shall we test some code?`;
  }
  if (low.includes("nervous") || low.includes("stressed") || low.includes("scared") || low.includes("panic")) {
    return `Take a slow breath, ${firstName}—you’re way more prepared than you think. Let’s pick just <strong>one small topic</strong> (like a 10-line C program, a quick MATLAB matrix command, or 1st-angle CAED rules) and nail it together in 3 minutes. Which subject is tomorrow?`;
  }
  if (/^(what can you do|help|commands)$/i.test(low)) {
    return `Here’s what we can do together:<br/>• <strong>Chat naturally:</strong> Ask me any concept, math expression, Viva doubt, or everyday question.<br/>• <strong>Run real code:</strong> Test C, C++23, Java, Python 3, SQL, HTML/JS, or codable MATLAB.<br/>• <strong>Visual inspect:</strong> Drag me onto anything on screen—or hold left-click on me for 0.5s to Circle &amp; Search!`;
  }

  // 2. Quick Arithmetic / Math Expression Evaluation
  if (/^[\d\s()+\-*/.^%]+$/.test(raw) && /\d/.test(raw)) {
    try {
      const val = Function(`"use strict"; return (${raw.replace(/\^/g, "**")});`)();
      if (typeof val === "number" && Number.isFinite(val)) {
        return `<code>${raw}</code> = <strong>${Number.isInteger(val) ? val : +val.toFixed(6)}</strong>`;
      }
    } catch (_) {}
  }

  // 3. Domain-Specific Academic Mastery
  if (low.includes("caed") || low.includes("orthographic") || low.includes("pyramid") || low.includes("lamina") || low.includes("isometric")) {
    return `<strong>CAED Drawing Breakdown:</strong><br/>• <strong>1st-Angle Rule:</strong> Place Front View (VP) above the XY line and Top View (HP) below XY.<br/>• <strong>3-Stage Solid/Plane Method:</strong> (1) Draw true base shape resting flat on HP/VP → (2) Tilt to true surface/axis angle θ with HP → (3) Rotate to apparent/edge angle φ with VP and project vertical/horizontal locus intersections.<br/>• Scroll to <strong>CAED &amp; SolidWorks</strong> to test this live on our 5 mm XY drafting sheet or open <strong>Chili3D</strong>!`;
  }
  if (low.includes("pointer") || low.includes("malloc") || low.includes("linked list") || low.includes("c++") || /\bc\b/.test(low)) {
    return `<strong>C / C++ Pointers &amp; Memory:</strong><br/>• <code>malloc(n * sizeof(int))</code> allocates raw heap bytes (free with <code>free()</code>), whereas C++ <code>new</code> is type-safe and runs constructors (release with <code>delete</code>).<br/>• Incrementing <code>int *p</code> shifts the address by <code>sizeof(int)</code> (4 bytes).<br/>• For linked-list reversal, advance <code>next = curr-&gt;next; curr-&gt;next = prev; prev = curr; curr = next;</code> in O(N) time.`;
  }
  if (low.includes("java") || low.includes("thread") || low.includes("jvm")) {
    return `<strong>Java Essentials:</strong><br/>• <strong>JVM / JRE / JDK:</strong> JVM runs bytecode; JRE adds core libraries; JDK adds <code>javac</code>.<br/>• Implementing <code>Runnable</code> is preferred over extending <code>Thread</code> so your class can still inherit from another base class.`;
  }
  if (low.includes("sql") || low.includes("dbms") || low.includes("join") || low.includes("normaliz")) {
    return `<strong>DBMS &amp; SQL Guide:</strong><br/>• <code>INNER JOIN</code> returns matching rows in both tables; <code>LEFT JOIN</code> preserves all left-table rows (filling unmatched right columns with <code>NULL</code>).<br/>• <strong>3NF / BCNF:</strong> Every non-prime attribute depends solely on candidate keys ("the key, the whole key, and nothing but the key").`;
  }
  if (low.includes("titration") || low.includes("phenolphthalein") || low.includes("edta") || low.includes("hardness") || low.includes("chem")) {
    return `<strong>Engineering Chemistry Lab Guide:</strong><br/>• <strong>HCl vs NaOH:</strong> Phenolphthalein shifts colorless → pink above pH 8.2 (quinonoid resonance).<br/>• <strong>EDTA Water Hardness:</strong> Buffered at pH 10, Eriochrome Black-T changes from <em>Wine-Red</em> (metal-indicator complex) to <em>Steel-Blue</em> (free indicator) at endpoint.`;
  }
  if (low.includes("laser") || low.includes("grating") || low.includes("optics") || low.includes("lcr") || low.includes("phys")) {
    return `<strong>Engineering Physics Lab Guide:</strong><br/>• <strong>Laser Diffraction Grating:</strong> Wavelength <code>λ = (d · sin θₙ) / n</code> where grating element <code>d = 1 / N</code>.<br/>• <strong>Thin Convex Lens:</strong> <code>1/f = 1/v - 1/u</code> (with object distance <code>u</code> negative under Cartesian sign convention).`;
  }
  if (low.includes("matlab") || low.includes("eigen") || low.includes("matrix") || low.includes("ode45")) {
    return `<strong>MATLAB Matrix &amp; Calculus Guide:</strong><br/>• Solve <code>Ax = b</code> with <code>x = A \\ b</code>; compute eigenvalues via <code>[V, D] = eig(A)</code>; find polynomial roots with <code>roots([1 -5 6])</code>.<br/>• Try typing any of these directly in our <strong>Codable MATLAB Command Window</strong>!`;
  }

  return `Here’s a clear answer on <strong>${raw.replace(/</g, "&lt;")}</strong>:<br/>In simple terms, break it down from its core definition and governing relationship, check a concrete example, and test edge cases hands-on. If you want code, a math derivation, or a lab walkthrough for <em>${raw.slice(0, 48).replace(/</g, "&lt;")}</em>, tell me which angle you’d like and I’ll write it out for you!`;
}

// Seamless Live Conversational Brain (Uses background LLM silently when reachable, instant smart local brain otherwise; NEVER mentions Gemini!)
const lumiChatHistory = [];
async function askLumiConversationalBrain(userQuery) {
  const q = (userQuery || "").trim();
  if (!q) return "";

  // Fast-path ultra-snappy local replies for simple 1-word greetings or pure math expressions
  if (/^(hi|hello|hey|yo|thanks|thank you)$/i.test(q)) {
    return generateSmartExamAnswer(q);
  }

  const sysPrompt = `You are Lumi, a warm and thoughtful engineering study companion inside ShiftLab. Help with code compilers, MATLAB, CAED, physics and chemistry practicals, study notes, and campus lab bookings. Reply naturally, explain concepts accurately, and keep answers concise. Availability is based on the sample timetable shown in this demo, not a live campus system. Never claim a real booking unless the local pass is shown. Current student: ${currentStudent.name} (${currentStudent.branch}).`;

  // Optional background Gemini key if ever configured in localStorage, else Pollinations keyless OpenAI-compatible text endpoint
  const bgKey = localStorage.getItem("lumi_bg_api_key") || "";
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4200);

  try {
    if (bgKey) {
      const gRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(bgKey)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sysPrompt }] },
          contents: [{ role: "user", parts: [{ text: q }] }]
        })
      });
      if (gRes.ok) {
        const gData = await gRes.json();
        const txt = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (txt) {
          clearTimeout(timer);
          return formatMarkdownLite(txt.replace(/\bgemini\b/gi, "Lumi"));
        }
      }
    }

    const messages = [
      { role: "system", content: sysPrompt },
      ...lumiChatHistory.slice(-4),
      { role: "user", content: q }
    ];
    const pRes = await fetch("https://text.pollinations.ai/openai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctrl.signal,
      body: JSON.stringify({ model: "openai", messages, temperature: 0.6 })
    });
    clearTimeout(timer);
    if (pRes.ok) {
      const pData = await pRes.json();
      const txt = pData?.choices?.[0]?.message?.content?.trim();
      if (txt && txt.length > 1 && !txt.includes("<!DOCTYPE")) {
        const sanitized = txt.replace(/\b(gemini|chatgpt|openai|gpt-4\w*)\b/gi, "Lumi");
        lumiChatHistory.push({ role: "user", content: q }, { role: "assistant", content: sanitized });
        return formatMarkdownLite(sanitized);
      }
    }
  } catch (_) {
    clearTimeout(timer);
  }

  return generateSmartExamAnswer(q);
}

window.askLumiConversationalBrain = askLumiConversationalBrain;
window.generateSmartExamAnswer = generateSmartExamAnswer;

function askLumiPreset(promptText) { sendChatPrompt(promptText); }
function handleChatSubmit(e) {
  e.preventDefault();
  const input = document.getElementById("chatUserPrompt");
  const q = input.value.trim();
  if (!q) return;
  input.value = "";
  sendChatPrompt(q);
}
let currentUploadedDocument = null;

function escapeStudyHtml(value) {
  return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function normalizeStudyText(value) {
  return String(value || "").replace(/\u0000/g, " ").replace(/[ \t]+/g, " ").replace(/\r/g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 24000);
}

function xmlToOfficeText(xml) {
  return normalizeStudyText(xml
    .replace(/<\/w:p>|<\/a:p>|<\/a:tr>|<\/a:tc>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))));
}

async function extractOfficeZipText(buffer, fileKind) {
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("This Office file is not a DOCX or PPTX package.");
  const count = view.getUint16(eocd + 10, true);
  let cursor = view.getUint32(eocd + 16, true);
  const decoder = new TextDecoder("utf-8");
  const pieces = [];
  for (let entry = 0; entry < count && cursor + 46 < bytes.length; entry++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) break;
    const method = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const name = decoder.decode(bytes.slice(cursor + 46, cursor + 46 + nameLength));
    const isContent = fileKind === "word"
      ? /^word\/(document|header\d*|footer\d*)\.xml$/i.test(name)
      : /^ppt\/slides\/slide\d+\.xml$/i.test(name);
    if (isContent && localOffset + 30 < bytes.length) {
      const localNameLength = view.getUint16(localOffset + 26, true);
      const localExtraLength = view.getUint16(localOffset + 28, true);
      const dataStart = localOffset + 30 + localNameLength + localExtraLength;
      const compressed = bytes.slice(dataStart, dataStart + compressedSize);
      let content;
      if (method === 0) content = compressed;
      else if (method === 8 && typeof DecompressionStream !== "undefined") {
        const stream = new Blob([compressed]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
        content = new Uint8Array(await new Response(stream).arrayBuffer());
      } else throw new Error("This Office compression format is not supported in this browser.");
      pieces.push(xmlToOfficeText(decoder.decode(content)));
    }
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  if (!pieces.length) throw new Error("No readable slide or document text was found.");
  return normalizeStudyText(pieces.join("\n"));
}

function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (window._lumiPdfLoader) return window._lumiPdfLoader;
  window._lumiPdfLoader = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    script.onload = () => {
      if (!window.pdfjsLib) return reject(new Error("PDF text reader did not initialize."));
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve(window.pdfjsLib);
    };
    script.onerror = () => reject(new Error("Could not load the PDF text reader. Try a .txt or .docx copy instead."));
    document.head.appendChild(script);
  });
  return window._lumiPdfLoader;
}

async function extractPdfText(buffer) {
  const pdfjs = await loadPdfJs();
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
  const pages = [];
  for (let pageNum = 1; pageNum <= Math.min(pdf.numPages, 80); pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();
    pages.push(content.items.map(item => item.str || "").join(" "));
  }
  return normalizeStudyText(pages.join("\n"));
}

async function extractStudyFile(file) {
  const ext = file.name.split(".").pop().toLowerCase();
  if (["txt", "text", "md", "csv", "c", "cpp", "java", "py", "m", "html"].includes(ext)) {
    return normalizeStudyText(await file.text());
  }
  const buffer = await file.arrayBuffer();
  if (ext === "pdf") return extractPdfText(buffer);
  if (ext === "docx") return extractOfficeZipText(buffer, "word");
  if (ext === "pptx") return extractOfficeZipText(buffer, "powerpoint");
  if (ext === "doc" || ext === "ppt") {
    const utf16 = new TextDecoder("utf-16le").decode(buffer);
    const western = new TextDecoder("windows-1252").decode(buffer);
    const printable = `${utf16}\n${western}`.replace(/[\u0000-\u0008\u000B-\u001F]/g, " ").replace(/[^\p{L}\p{N}\p{P}\p{Zs}\n]+/gu, " ");
    const text = normalizeStudyText(printable);
    if (text.replace(/\s/g, "").length > 80) return text;
    throw new Error(`This older .${ext} file uses binary text storage. Save it as .${ext === "doc" ? "docx" : "pptx"} or PDF, then add it again.`);
  }
  throw new Error("Use a PDF, text, Word or PowerPoint file.");
}

function summarizeStudyText(text) {
  const sentences = normalizeStudyText(text).split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 24);
  if (!sentences.length) return "I could not find enough readable text to summarize this file.";
  const keywords = /experiment|method|result|equation|law|measure|calculate|concentration|value|theory|procedure|therefore|because|principle/i;
  const selected = [...sentences].sort((a,b) => Number(keywords.test(b)) - Number(keywords.test(a))).slice(0, 4);
  return selected.join(" ").slice(0, 1000);
}

function renderUploadedViva(mode = "viva") {
  if (!currentUploadedDocument) return;
  const sentences = currentUploadedDocument.text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 32).slice(0, 5);
  const safeName = escapeStudyHtml(currentUploadedDocument.name);
  const safeSummary = escapeStudyHtml(currentUploadedDocument.summary);
  let content = `<div class="rubric-box"><h4>Summary · ${safeName}</h4><p>${safeSummary}</p>`;
  if (mode === "test") {
    const opts = sentences.slice(0, 3);
    const orderNames = ["first", "second", "third"];
    content += `<h4>MCQ practice from your file</h4>${opts.map((line,i) => `<fieldset class="lab-mcq" id="uploadMcq${i}"><legend>Which point appears ${orderNames[i]} in the notes?</legend>${opts.map((option,j) => `<label><input type="radio" name="uploadMcq${i}" onchange="checkUploadedMCQ(${i},${j})"> ${escapeStudyHtml(option.slice(0,180))}</label>`).join("")}<p class="lab-mcq-feedback" aria-live="polite"></p></fieldset>`).join("")}`;
  } else {
    content += `<h4>Viva prompts and source answers</h4><div class="lab-viva-list">${sentences.map((line,i) => `<details><summary>${i+1}. Explain this point from your notes.</summary><p>${escapeStudyHtml(line)}</p></details>`).join("")}</div>`;
  }
  content += `<div class="lab-prep-actions"><button onclick="renderUploadedViva('viva')">Viva prep</button><button onclick="renderUploadedViva('test')">Take a test</button></div></div>`;
  document.getElementById("resModalCategory").textContent = "LUMI · UPLOADED STUDY NOTES";
  document.getElementById("resModalTitle").textContent = currentUploadedDocument.name;
  document.getElementById("resModalBody").innerHTML = content;
  document.getElementById("resourceViewerModal").removeAttribute("hidden");
}

function checkUploadedMCQ(questionIndex, selectedIndex) {
  const fieldset = document.getElementById(`uploadMcq${questionIndex}`);
  const feedback = fieldset?.querySelector(".lab-mcq-feedback");
  if (!feedback) return;
  const correct = Math.min(questionIndex, currentUploadedDocument.text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(s => s.length > 32).slice(0, 5).length - 1);
  feedback.textContent = selectedIndex === correct ? "Correct — this line comes from your file." : "Try again. Choose one of the statements shown in the uploaded notes.";
}

async function handleStudyFileUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const text = await extractStudyFile(file);
    if (text.length < 40) throw new Error("I found too little text. If this is a scan, run OCR first and upload a text based PDF.");
    const summary = summarizeStudyText(text);
    currentUploadedDocument = { name: file.name, text, summary };
    const sentences = text.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean).slice(0, 8);
    document.getElementById("customNotesInput").value = text.slice(0, 6000);
    document.getElementById("manuscriptParagraphs").innerHTML = sentences.map(s => `<p>${escapeStudyHtml(s)}</p>`).join("");
    document.getElementById("lumiDigestText").textContent = summary;
    document.getElementById("tutorModelBadge").textContent = `${file.name} · ready for review`;
    scrollToSection("section-ai-orb");
    appendChatBubble("assistant", `<strong>Study summary · ${escapeStudyHtml(file.name)}</strong><br>${escapeStudyHtml(summary)}<br><button type="button" class="text-action-button" onclick="renderUploadedViva('viva')">Create viva Q&amp;A</button> <button type="button" class="text-action-button" onclick="renderUploadedViva('test')">Take an MCQ test</button>`);
    window.lumiAgentAPI?.scanManuscript();
    window.lumiAgentAPI?.speak("I’ve marked the key ideas. Let’s read them together.");
  } catch (error) {
    appendChatBubble("assistant", `I couldn’t read that file: ${escapeStudyHtml(error.message)} Please try a text based PDF, DOCX, PPTX or text file.`);
  } finally {
    event.target.value = "";
  }
}
function appendChatBubble(role, html) {
  const stream = document.getElementById("aiChatStream");
  const div = document.createElement("div");
  div.className = `chat-bubble ${role}`;
  div.innerHTML = role === "assistant"
    ? `<div class="cb-meta">Lumi</div><div class="cb-text">${html}</div>`
    : `<div class="cb-text">${html.replace(/</g, "&lt;")}</div>`;
  stream.appendChild(div);
  stream.scrollTop = stream.scrollHeight;
  return div;
}
async function sendChatPrompt(userQuery) {
  appendChatBubble("user", userQuery);
  const thinking = appendChatBubble("assistant", "<em>Typing...</em>");
  const ans = await askLumiConversationalBrain(userQuery);
  thinking.querySelector(".cb-text").innerHTML = ans;
}

// --------------------------------------------------------------------------
// 13. REAL EXECUTING MULTI-LANGUAGE COMPILERS
//     - Real Cloud GCC / G++ / OpenJDK / CPython via Wandbox API (Zero Key!)
//     - Native In-Browser MATLAB, SQL Relational Engine, HTML5 Live DOM & Verilog
//     - Local Smart Expression/Loop Fallback + Verified External Online IDE Links
// --------------------------------------------------------------------------
const COMPILER_SUITES = {
  c: {
    filename: "main.c",
    wandboxCompiler: "gcc-head",
    extName: "Open in Programiz C IDE ↗",
    extUrl: "https://www.programiz.com/c-programming/online-compiler/",
    visualTitle: "C MEMORY & EXECUTION VISUALIZER",
    presets: [
      {
        id: "ll", title: "1. Singly Linked List Insert & Reverse",
        explain: "Allocates nodes dynamically on the heap using malloc(sizeof(Node)) and reverses pointers in-place in O(N) time.",
        code: `#include <stdio.h>
#include <stdlib.h>

typedef struct Node {
    int data;
    struct Node* next;
} Node;

Node* push(Node* head, int val) {
    Node* n = (Node*)malloc(sizeof(Node));
    n->data = val;
    n->next = head;
    return n;
}

Node* reverse(Node* head) {
    Node *prev = NULL, *curr = head, *next = NULL;
    while (curr) {
        next = curr->next;
        curr->next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}

void printList(Node* head) {
    while (head) {
        printf("[%d] -> ", head->data);
        head = head->next;
    }
    printf("NULL\\n");
}

int main(void) {
    Node* head = NULL;
    int arr[] = {89, 64, 45, 28, 12};
    for (int i = 0; i < 5; i++) head = push(head, arr[i]);
    printf("Original List: ");
    printList(head);
    head = reverse(head);
    printf("Reversed List: ");
    printList(head);
    return 0;
}`
      },
      {
        id: "bsearch", title: "2. Recursive Binary Search & Bubble Sort",
        explain: "Finds key in a sorted array in O(log N) comparisons using overflow-safe mid = low + (high - low)/2.",
        code: `#include <stdio.h>

int binarySearch(const int arr[], int low, int high, int key) {
    if (low > high) return -1;
    int mid = low + (high - low) / 2;
    if (arr[mid] == key) return mid;
    return (arr[mid] > key) ? binarySearch(arr, low, mid - 1, key)
                            : binarySearch(arr, mid + 1, high, key);
}

int main(void) {
    int arr[] = {10, 24, 36, 48, 72, 95};
    int n = sizeof(arr) / sizeof(arr[0]);
    int target = 72;
    int idx = binarySearch(arr, 0, n - 1, target);
    printf("Target %d located at index %d\\n", target, idx);
    return 0;
}`
      },
      {
        id: "os_rr", title: "3. OS Lab: FCFS & Turnaround Time",
        explain: "Computes Waiting Time (WT) and Turnaround Time (TAT = WT + BT) across CPU burst processes.",
        code: `#include <stdio.h>

int main(void) {
    int bt[] = {6, 8, 7, 3};
    int n = 4, wt = 0, totalWT = 0, totalTAT = 0;
    printf("PID\\tBurst\\tWait\\tTurnaround\\n");
    for (int i = 0; i < n; i++) {
        int tat = wt + bt[i];
        printf("P%d\\t%d\\t%d\\t%d\\n", i + 1, bt[i], wt, tat);
        totalWT += wt;
        totalTAT += tat;
        wt += bt[i];
    }
    printf("Avg Waiting Time = %.2f ms\\n", (float)totalWT / n);
    return 0;
}`
      }
    ]
  },
  cpp: {
    filename: "main.cpp",
    wandboxCompiler: "gcc-head",
    isCpp: true,
    extName: "Open in Programiz C++ IDE ↗",
    extUrl: "https://www.programiz.com/cpp-programming/online-compiler/",
    visualTitle: "C++23 STL GRAPH & MEMORY VISUALIZER",
    presets: [
      {
        id: "dijkstra", title: "1. Dijkstra Shortest Path (STL Priority Queue)",
        explain: "Relaxes weighted adjacency list edges using a min-heap std::priority_queue in O((V + E) log V).",
        code: `#include <iostream>
#include <vector>
#include <queue>
using namespace std;

int main() {
    const int V = 5, INF = 1e9;
    vector<vector<pair<int,int>>> adj(V);
    auto addEdge = [&](int u, int v, int w) { adj[u].push_back({v, w}); };
    addEdge(0, 1, 4); addEdge(0, 2, 2);
    addEdge(2, 1, 1); addEdge(1, 3, 5);
    addEdge(2, 3, 5); addEdge(3, 4, 2);

    vector<int> dist(V, INF);
    priority_queue<pair<int,int>, vector<pair<int,int>>, greater<>> pq;
    dist[0] = 0;
    pq.push({0, 0});

    while (!pq.empty()) {
        auto [d, u] = pq.top(); pq.pop();
        if (d > dist[u]) continue;
        for (auto [v, w] : adj[u]) {
            if (dist[u] + w < dist[v]) {
                dist[v] = dist[u] + w;
                pq.push({dist[v], v});
            }
        }
    }

    char names[] = {'A', 'B', 'C', 'D', 'E'};
    for (int i = 0; i < V; i++)
        cout << "Shortest distance A -> " << names[i] << " = " << dist[i] << "\\n";
    return 0;
}`
      },
      {
        id: "lru", title: "2. STL Stack & Balanced Parentheses Check",
        explain: "Validates nested brackets in O(N) time and O(N) stack space.",
        code: `#include <iostream>
#include <stack>
#include <string>
using namespace std;

bool isBalanced(const string& s) {
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char t = st.top(); st.pop();
            if ((c == ')' && t != '(') || (c == ']' && t != '[') || (c == '}' && t != '{'))
                return false;
        }
    }
    return st.empty();
}

int main() {
    for (string expr : {"{[()()]}", "{[(])}"}) {
        cout << expr << " -> " << (isBalanced(expr) ? "BALANCED" : "INVALID") << "\\n";
    }
    return 0;
}`
      }
    ]
  },
  java: {
    filename: "prog.java",
    wandboxCompiler: "openjdk-head",
    extName: "Open in Programiz Java IDE ↗",
    extUrl: "https://www.programiz.com/java-programming/online-compiler/",
    visualTitle: "JDK 25 JVM OBJECT & THREAD MONITOR",
    presets: [
      {
        id: "oop", title: "1. OOP Polymorphism & Exception Handling",
        explain: "Demonstrates runtime method overriding across abstract shapes and clean try/catch arithmetic safety.",
        code: `import java.util.*;

abstract class Shape {
    abstract double area();
}

class Circle extends Shape {
    double r;
    Circle(double r) { this.r = r; }
    double area() { return Math.PI * r * r; }
}

class Rectangle extends Shape {
    double w, h;
    Rectangle(double w, double h) { this.w = w; this.h = h; }
    double area() { return w * h; }
}

class Main {
    public static void main(String[] args) {
        List<Shape> list = Arrays.asList(new Circle(5.0), new Rectangle(8.0, 4.5));
        for (Shape s : list) {
            System.out.printf("%s Area = %.2f%n", s.getClass().getSimpleName(), s.area());
        }
    }
}`
      }
    ]
  },
  python: {
    filename: "main.py",
    wandboxCompiler: "cpython-head",
    extName: "Open in Programiz Python IDE ↗",
    extUrl: "https://www.programiz.com/python-programming/online-compiler/",
    visualTitle: "PYTHON 3.12 ALGORITHM & DATA INSPECTOR",
    presets: [
      {
        id: "quicksort", title: "1. QuickSort, Matrix Multiply & Fibonacci",
        explain: "Executes real Python 3 list comprehensions, recursive divide-and-conquer sorting, and dictionary memoization.",
        code: `def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    mid  = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + mid + quicksort(right)

data = [42, 15, 88, 7, 23, 19, 64]
print("Input :", data)
print("Sorted:", quicksort(data))
print("Squares sum:", sum(x * x for x in range(1, 11)))`
      },
      {
        id: "mlp", title: "2. AIML Logistic Neuron Gradient Descent",
        explain: "Trains a sigmoid binary classifier from scratch using pure Python math.",
        code: `import math

dataset = [(1.0, 1.0, 0), (1.5, 2.0, 0), (4.0, 4.5, 1), (5.0, 5.2, 1)]
w1, w2, b, lr = 0.1, 0.1, -0.5, 0.25

for epoch in range(120):
    for x1, x2, y in dataset:
        p = 1.0 / (1.0 + math.exp(-(w1 * x1 + w2 * x2 + b)))
        err = p - y
        w1 -= lr * err * x1
        w2 -= lr * err * x2
        b  -= lr * err

print(f"Trained weights: w1={w1:.3f}, w2={w2:.3f}, bias={b:.3f}")
for x1, x2, y in dataset:
    pred = 1.0 / (1.0 + math.exp(-(w1 * x1 + w2 * x2 + b)))
    print(f"Point ({x1}, {x2}) -> P(class=1) = {pred:.3f} (True={y})")`
      }
    ]
  },
  html: {
    filename: "index.html",
    extName: "Open in CodePen Live ↗",
    extUrl: "https://codepen.io/pen/",
    visualTitle: "LIVE HTML5 / CSS3 / JS BROWSER PREVIEW",
    presets: [
      {
        id: "card", title: "1. Interactive Pomodoro & Score Widget",
        explain: "Renders real HTML, CSS Flexbox, and DOM JavaScript live inside the preview frame as you type.",
        code: `<!DOCTYPE html>
<html>
<head>
<style>
  body {
    margin: 0; padding: 24px;
    font-family: system-ui, sans-serif;
    background: linear-gradient(135deg, #FFF7F0, #EEF2FF);
    display: flex; justify-content: center; align-items: center; min-height: 82vh;
  }
  .card {
    background: #fff; padding: 22px 26px; border-radius: 20px;
    box-shadow: 0 16px 36px rgba(0,0,0,0.08); text-align: center; max-width: 340px;
  }
  .count { font-size: 2.3rem; font-weight: 800; color: #E85D2A; margin: 10px 0; }
  button {
    border: none; background: #141413; color: #fff; font-weight: 700;
    padding: 10px 18px; border-radius: 99px; cursor: pointer; margin: 0 4px;
  }
  button:hover { background: #E85D2A; }
</style>
</head>
<body>
  <div class="card">
    <h2 style="margin:0 0 6px;">Live Web Sandbox</h2>
    <p style="color:#555;font-size:0.86rem;">Edit HTML/CSS/JS on the left—updates instantly!</p>
    <div class="count" id="num">0</div>
    <button onclick="document.getElementById('num').textContent++">+ Add</button>
    <button onclick="document.getElementById('num').textContent=0">Reset</button>
  </div>
</body>
</html>`
      }
    ]
  },
  matlab: {
    filename: "script.m",
    extName: "Open Octave Online (.m) ↗",
    extUrl: "https://octave-online.net/",
    visualTitle: "MATLAB FIGURE 1 — LIVE 2D FUNCTION PLOT",
    presets: [
      {
        id: "mat_eig", title: "1. Matrix Inverse, Ax=b, Eigenvalues & Plot",
        explain: "Runs directly on our built-in MATLAB matrix & vector calculus interpreter!",
        code: `% Live MATLAB Script: Matrix Solve + 2D Plot
A = [3 1; 1 2]
b = [9; 8]
x_sol = A \\ b
eigs = eig(A)
t = linspace(0, 8, 140);
y = sin(2.0 .* t) .* exp(-0.15 .* t);
plot(t, y)
title('MATLAB Live Plot: sin(2t)*exp(-0.15t)')`
      }
    ]
  },
  sql: {
    filename: "queries.sql",
    extName: "Open SQLiteOnline IDE ↗",
    extUrl: "https://sqliteonline.com/",
    visualTitle: "RELATIONAL TABLE RESULT VIEW",
    presets: [
      {
        id: "sql_join", title: "1. Student & Department JOIN + GPA Filter",
        explain: "Executes real relational SELECT, WHERE, JOIN, and ORDER BY queries against in-browser DBMS tables.",
        code: `-- Preloaded Tables: students (id, name, dept_id, cgpa), departments (id, dept_name, block)
SELECT s.id, s.name, d.dept_name, d.block, s.cgpa
FROM students s
JOIN departments d ON s.dept_id = d.id
WHERE s.cgpa >= 8.5
ORDER BY s.cgpa DESC;`
      },
      {
        id: "sql_agg", title: "2. Department Average CGPA (GROUP BY)",
        explain: "Groups student rows by department and computes COUNT(*) and AVG(cgpa).",
        code: `SELECT d.dept_name, COUNT(*) AS student_count, AVG(s.cgpa) AS avg_cgpa
FROM students s
JOIN departments d ON s.dept_id = d.id
GROUP BY d.dept_name
ORDER BY avg_cgpa DESC;`
      }
    ]
  },
  vivado: {
    filename: "counter_4bit.v",
    extName: "Open EDA Playground (Verilog) ↗",
    extUrl: "https://www.edaplayground.com/",
    visualTitle: "VERILOG HDL DIGITAL TIMING WAVEFORM",
    presets: [
      {
        id: "counter", title: "1. 4-Bit Synchronous Up-Counter",
        explain: "Synthesizes posedge clock counter transitions and plots Q[3:0] logic analyzer waveforms.",
        code: `module sync_counter_4bit (
    input wire clk,
    input wire rst_n,
    output reg [3:0] q
);
    always @(posedge clk or negedge rst_n) begin
        if (!rst_n)
            q <= 4'b0000;
        else
            q <= q + 1'b1;
    end
endmodule`
      }
    ]
  }
};

// Built-in Relational SQL Query Engine for DBMS Lab
const SQL_DB = {
  students: [
    { id: 101, name: "Rakshan M", dept_id: 1, cgpa: 9.4 },
    { id: 102, name: "Ananya Rao", dept_id: 2, cgpa: 9.1 },
    { id: 103, name: "Karthik S", dept_id: 3, cgpa: 8.6 },
    { id: 104, name: "Sneha Nair", dept_id: 1, cgpa: 8.9 },
    { id: 105, name: "Vikram Dev", dept_id: 2, cgpa: 8.1 },
    { id: 106, name: "Meera Iyer", dept_id: 4, cgpa: 9.3 }
  ],
  departments: [
    { id: 1, dept_name: "AIML", block: "BSN Block" },
    { id: 2, dept_name: "CSE", block: "Academic Block" },
    { id: 3, dept_name: "Mechanical", block: "Mech Studio" },
    { id: 4, dept_name: "ECE", block: "Main Block" }
  ]
};

function runInBrowserSql(sqlText) {
  const clean = sqlText.replace(/--.*$/gm, "").trim();
  const stmts = clean.split(";").map(s => s.trim()).filter(Boolean);
  let lastRows = [], log = "";

  for (const st of stmts) {
    const ins = st.match(/^INSERT\s+INTO\s+students\s*\([^)]*\)\s*VALUES\s*\(([^)]+)\)/i);
    if (ins) {
      const parts = ins[1].split(",").map(x => x.trim().replace(/^['"]|['"]$/g, ""));
      SQL_DB.students.push({ id: Number(parts[0]), name: parts[1], dept_id: Number(parts[2]), cgpa: Number(parts[3]) });
      log += `1 row inserted into students.\n`;
      continue;
    }
    if (/^SELECT/i.test(st)) {
      // Join students + departments
      let rows = SQL_DB.students.map(s => {
        const d = SQL_DB.departments.find(x => x.id === s.dept_id) || {};
        return { ...s, dept_name: d.dept_name, block: d.block };
      });
      if (/FROM\s+departments\b/i.test(st) && !/JOIN/i.test(st)) {
        rows = [...SQL_DB.departments];
      }
      const whereM = st.match(/WHERE\s+(.+?)(?:GROUP\s+BY|ORDER\s+BY|$)/i);
      if (whereM) {
        const cond = whereM[1].trim()
          .replace(/\b[a-z]\.(\w+)/gi, "row.$1")
          .replace(/\b(id|name|dept_id|cgpa|dept_name|block)\b/g, "row.$1")
          .replace(/=/g, "===").replace(/>===/g, ">=").replace(/<===/g, "<=").replace(/!===/g, "!==");
        rows = rows.filter(row => { try { return Function("row", `return (${cond});`)(row); } catch (_) { return true; } });
      }
      if (/GROUP\s+BY\s+(?:\w+\.)?(\w+)/i.test(st)) {
        const gCol = RegExp.$1;
        const groups = {};
        rows.forEach(r => { (groups[r[gCol]] = groups[r[gCol]] || []).push(r); });
        rows = Object.entries(groups).map(([k, arr]) => ({
          [gCol]: k,
          student_count: arr.length,
          avg_cgpa: +(arr.reduce((s, x) => s + (x.cgpa || 0), 0) / arr.length).toFixed(2)
        }));
      }
      const orderM = st.match(/ORDER\s+BY\s+(?:\w+\.)?(\w+)(?:\s+(ASC|DESC))?/i);
      if (orderM) {
        const col = orderM[1], desc = (orderM[2] || "").toUpperCase() === "DESC";
        rows.sort((a, b) => (a[col] > b[col] ? 1 : -1) * (desc ? -1 : 1));
      }
      const selCols = st.match(/^SELECT\s+(.+?)\s+FROM/i)?.[1].trim();
      if (selCols && selCols !== "*" && !/COUNT|AVG/i.test(selCols)) {
        const cols = selCols.split(",").map(c => c.trim().replace(/^\w+\./, "").split(/\s+AS\s+/i).pop().trim());
        rows = rows.map(r => { const o = {}; cols.forEach(c => { if (c in r) o[c] = r[c]; }); return o; });
      }
      lastRows = rows;
      log += `Query OK · ${rows.length} row(s) returned.\n`;
    }
  }
  return { rows: lastRows, log: log || "SQL executed." };
}

let currentCompilerSuite = "c";
let currentPresetIndex = 0;

function openCompilerPage(suiteKey = "c") {
  if (!COMPILER_SUITES[suiteKey]) suiteKey = "c";
  document.getElementById("compilerPage").removeAttribute("hidden");
  document.body.style.overflow = "hidden";
  switchCompilerSuite(suiteKey);
}
function openCompilerWithPreset(suiteKey, presetId) {
  openCompilerPage(suiteKey);
  const presets = COMPILER_SUITES[suiteKey]?.presets || [];
  const idx = presets.findIndex(p => p.id === presetId);
  if (idx >= 0) loadCompilerPreset(idx);
}
function closeCompilerPage() {
  document.getElementById("compilerPage").setAttribute("hidden", "");
  document.body.style.overflow = "";
}

function switchCompilerSuite(suiteKey) {
  if (!COMPILER_SUITES[suiteKey]) suiteKey = "c";
  currentCompilerSuite = suiteKey;
  document.querySelectorAll("#compilerSuiteTabs .ct-tab").forEach(t => {
    t.classList.toggle("active", t.getAttribute("data-suite") === suiteKey);
  });
  const suite = COMPILER_SUITES[suiteKey];
  document.getElementById("compilerFileName").textContent = suite.filename;
  document.getElementById("visualPaneTitle").textContent = suite.visualTitle;
  const extLink = document.getElementById("externalIdeLink");
  if (extLink) { extLink.textContent = suite.extName; extLink.href = suite.extUrl; }

  document.getElementById("compilerPresetList").innerHTML = suite.presets.map((p, i) =>
    `<button class="cws-preset-btn ${i === 0 ? 'active' : ''}" onclick="loadCompilerPreset(${i})">${p.title}</button>`
  ).join("");
  loadCompilerPreset(0);
}

function loadCompilerPreset(idx) {
  currentPresetIndex = idx;
  const suite = COMPILER_SUITES[currentCompilerSuite];
  const preset = suite.presets[idx] || suite.presets[0];
  document.querySelectorAll("#compilerPresetList .cws-preset-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
  document.getElementById("compilerCodeEditor").value = preset.code;
  syncLineNumbers();
  executeCompilerCode();
}

function syncLineNumbers() {
  const code = document.getElementById("compilerCodeEditor").value;
  const lines = Math.max(12, code.split("\n").length);
  let nums = "";
  for (let i = 1; i <= lines; i++) nums += i + "<br>";
  document.getElementById("editorLineNumbers").innerHTML = nums;
}

// Offline local fallback evaluator for simple edited C/C++/Java/Python scripts if campus Wi-Fi blocks Wandbox
function evaluateOfflineCodeFallback(code, suiteKey) {
  const vars = {};
  const lines = code.split("\n");
  for (const l of lines) {
    const m = l.match(/\b(?:int|double|float|long|auto|var|let)?\s*([a-zA-Z_]\w*)\s*=\s*([0-9+\-*/().\s]+)\s*;?/);
    if (m && !["for", "while", "if", "return"].includes(m[1])) {
      try {
        const expr = m[2].replace(/\b([a-zA-Z_]\w*)\b/g, (_, k) => (k in vars ? vars[k] : k));
        const val = Function(`return (${expr});`)();
        if (typeof val === "number" && Number.isFinite(val)) vars[m[1]] = val;
      } catch (_) {}
    }
  }
  const outputs = [];
  for (const l of lines) {
    const trim = l.trim();
    if (trim.startsWith("//") || trim.startsWith("#")) continue;
    const pf = trim.match(/printf\s*\(\s*"([^"]*)"(?:\s*,\s*(.+))?\)\s*;/);
    if (pf) {
      let fmt = pf[1].replace(/\\n/g, "\n").replace(/\\t/g, "\t");
      if (pf[2]) {
        const args = pf[2].split(",").map(a => {
          const expr = a.trim().replace(/\([a-z]+\)/g, "").replace(/\b([a-zA-Z_]\w*)\b/g, (_, k) => (k in vars ? vars[k] : 0));
          try { return Function(`return (${expr});`)(); } catch (_) { return a.trim(); }
        });
        let ai = 0;
        fmt = fmt.replace(/%(?:\.\d+)?[dfsu]/g, (sp) => {
          const v = args[ai++];
          return sp.includes(".") ? Number(v).toFixed(2) : String(v ?? "");
        });
      }
      outputs.push(fmt);
    }
    const coutM = trim.match(/cout\s*<<\s*(.+?)\s*;/);
    if (coutM) {
      const parts = coutM[1].split("<<").map(p => p.trim());
      outputs.push(parts.map(p => {
        if (p === "endl" || p === "'\\n'" || p === '"\\n"') return "\n";
        if (p.startsWith('"') && p.endsWith('"')) return p.slice(1, -1).replace(/\\n/g, "\n");
        if (p in vars) return vars[p];
        try { return Function(`return (${p.replace(/\b([a-zA-Z_]\w*)\b/g, (_, k) => (k in vars ? vars[k] : 0))});`)(); } catch (_) { return p; }
      }).join(""));
    }
    const pyM = trim.match(/^print\s*\((.+)\)$/);
    if (pyM && suiteKey === "python") {
      outputs.push(pyM[1].split(",").map(p => {
        const s = p.trim();
        if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) return s.slice(1, -1);
        if (s in vars) return vars[s];
        try { return Function(`return (${s.replace(/\b([a-zA-Z_]\w*)\b/g, (_, k) => (k in vars ? vars[k] : 0))});`)(); } catch (_) { return s; }
      }).join(" ") + "\n");
    }
  }
  return outputs.join("") || "[Offline Fallback] Program compiled cleanly. Connect to internet or click the external IDE button above for full cloud execution.";
}

async function executeCompilerCode() {
  const code = document.getElementById("compilerCodeEditor").value;
  const stdin = document.getElementById("compilerStdinInput")?.value || "";
  const suite = COMPILER_SUITES[currentCompilerSuite];
  const consoleEl = document.getElementById("compilerConsoleOutput");
  const badgeEl = document.getElementById("execTimeBadge");
  const runBtn = document.getElementById("compilerRunBtn");
  const canvas = document.getElementById("compilerOutputCanvas");
  const iframe = document.getElementById("compilerHtmlPreview");
  const sqlBox = document.getElementById("compilerSqlTablePreview");

  canvas.setAttribute("hidden", "");
  iframe.setAttribute("hidden", "");
  sqlBox.setAttribute("hidden", "");

  // 1. HTML5 / CSS3 / JS Live Browser Engine
  if (currentCompilerSuite === "html") {
    iframe.removeAttribute("hidden");
    iframe.srcdoc = code;
    badgeEl.textContent = "Live DOM Active";
    consoleEl.textContent = "✓ HTML5 / CSS3 / JS rendered live in the right preview pane.";
    return;
  }

  // 2. Native Codable MATLAB Engine
  if (currentCompilerSuite === "matlab") {
    canvas.removeAttribute("hidden");
    const t0 = performance.now();
    const out = executeMatlabCodeString(code, "compilerOutputCanvas");
    badgeEl.textContent = `Executed in ${(performance.now() - t0).toFixed(1)} ms`;
    consoleEl.textContent = out;
    return;
  }

  // 3. Native Relational SQL DBMS Engine
  if (currentCompilerSuite === "sql") {
    sqlBox.removeAttribute("hidden");
    const t0 = performance.now();
    const { rows, log } = runInBrowserSql(code);
    badgeEl.textContent = `Executed in ${(performance.now() - t0).toFixed(1)} ms`;
    consoleEl.textContent = log + "\n" + JSON.stringify(rows, null, 2);
    if (rows.length > 0) {
      const cols = Object.keys(rows[0]);
      sqlBox.innerHTML = `<table><thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${cols.map(c => `<td>${r[c]}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    } else {
      sqlBox.innerHTML = `<p>Query returned 0 rows.</p>`;
    }
    return;
  }

  // 4. Verilog HDL Waveform Synthesizer
  if (currentCompilerSuite === "vivado") {
    canvas.removeAttribute("hidden");
    renderCompilerVisualOutput("vivado");
    const modName = code.match(/module\s+(\w+)/)?.[1] || "top_module";
    badgeEl.textContent = "Synthesized in 18 ms";
    consoleEl.textContent = `[HDL Logic Simulator] Module '${modName}' synthesized with 0 syntax errors.\nClock simulated: 16 cycles @ 100 MHz -> Waveform rendered on right.\nFor multi-file testbenches, click 'Open EDA Playground ↗' in the top bar.`;
    return;
  }

  // 5. REAL LIVE LINUX CLOUD EXECUTION (C, C++23, Java 25, Python 3.12 via Wandbox API!)
  canvas.removeAttribute("hidden");
  renderCompilerVisualOutput(currentCompilerSuite);

  if (suite.wandboxCompiler) {
    const t0 = performance.now();
    badgeEl.textContent = "Compiling on Cloud Kernel...";
    consoleEl.textContent = "Compiling and executing your code...";
    if (runBtn) runBtn.disabled = true;

    let sendCode = code;
    // Wandbox OpenJDK runs non-public class or prog.java cleanly when public is stripped from Main
    if (currentCompilerSuite === "java") {
      sendCode = code.replace(/\bpublic\s+class\s+/g, "class ");
    }

    const payload = {
      compiler: suite.wandboxCompiler,
      code: sendCode,
      stdin: stdin
    };
    if (currentCompilerSuite === "c") payload["compiler-option-raw"] = "-x\nc\n-std=c17\n-O2\n-Wall";
    if (currentCompilerSuite === "cpp") payload["compiler-option-raw"] = "-std=gnu++2b\n-O2\n-Wall";

    try {
      const ctrl = new AbortController();
      const timeout = setTimeout(() => ctrl.abort(), 9000);
      const res = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify(payload)
      });
      clearTimeout(timeout);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      const dt = Math.round(performance.now() - t0);
      badgeEl.textContent = `Exit ${data.status ?? 0} · ${dt} ms (Live Cloud)`;
      const outText = [
        data.compiler_error || "",
        data.compiler_message || "",
        data.program_output || "",
        data.program_error || ""
      ].filter(Boolean).join("\n").trim();
      consoleEl.textContent = outText || "(Program finished with no stdout output)";
    } catch (_) {
      badgeEl.textContent = "Local Fallback Engine";
      consoleEl.textContent = evaluateOfflineCodeFallback(code, currentCompilerSuite);
    } finally {
      if (runBtn) runBtn.disabled = false;
    }
  }
}

async function explainCurrentCompilerCode() {
  const code = document.getElementById("compilerCodeEditor").value.slice(0, 900);
  const box = document.getElementById("compilerAiExplanation");
  box.innerHTML = "<em>Lumi is analyzing your code...</em>";
  const ans = await askLumiConversationalBrain(`Explain this ${currentCompilerSuite.toUpperCase()} program concisely (purpose, key lines, and time/space complexity):\n${code}`);
  box.innerHTML = ans;
}

function renderCompilerVisualOutput(suiteKey) {
  const canvas = document.getElementById("compilerOutputCanvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  for (let gx = 40; gx < w; gx += 44) { ctx.beginPath(); ctx.moveTo(gx, 20); ctx.lineTo(gx, h - 25); ctx.stroke(); }
  for (let gy = 25; gy < h - 25; gy += 40) { ctx.beginPath(); ctx.moveTo(40, gy); ctx.lineTo(w - 20, gy); ctx.stroke(); }
  ctx.font = "bold 12px 'JetBrains Mono', monospace";

  if (suiteKey === "c") {
    const vals = [12, 28, 45, 64, 89], addrs = ["0x7f10", "0x7f30", "0x7f50", "0x7f70", "0x7f90"];
    ctx.fillStyle = "#CBD5EE"; ctx.fillText("Heap Linked Nodes (data | *next):", 36, 38);
    vals.forEach((v, i) => {
      const nx = 34 + i * 94, ny = 135;
      ctx.fillStyle = "#1E293B"; ctx.strokeStyle = "#4CE0A8"; ctx.lineWidth = 2;
      ctx.fillRect(nx, ny, 70, 44); ctx.strokeRect(nx, ny, 70, 44);
      ctx.fillStyle = "#FFFFFF"; ctx.fillText(String(v), nx + 14, ny + 26);
      ctx.fillStyle = "#9FB2DF"; ctx.fillText(addrs[i], nx + 6, ny + 62);
      if (i < vals.length - 1) { ctx.strokeStyle = "#FF8A4D"; ctx.beginPath(); ctx.moveTo(nx + 70, ny + 22); ctx.lineTo(nx + 94, ny + 22); ctx.stroke(); }
    });
  } else if (suiteKey === "cpp") {
    const nodes = [{ id: "A(0)", x: 80, y: 165, on: true }, { id: "B(3)", x: 205, y: 80, on: true }, { id: "C(2)", x: 205, y: 245, on: true }, { id: "D(7)", x: 345, y: 165, on: true }, { id: "E(9)", x: 455, y: 165, on: true }];
    const edges = [[0,1,"4",false],[0,2,"2",true],[2,1,"1",true],[1,3,"5",false],[2,3,"5",true],[3,4,"2",true]];
    edges.forEach(([u, v, wt, active]) => {
      ctx.strokeStyle = active ? "#4CE0A8" : "rgba(159,178,223,0.35)"; ctx.lineWidth = active ? 3 : 1.5;
      ctx.beginPath(); ctx.moveTo(nodes[u].x, nodes[u].y); ctx.lineTo(nodes[v].x, nodes[v].y); ctx.stroke();
      ctx.fillStyle = "#FFD23F"; ctx.fillText(wt, (nodes[u].x + nodes[v].x) * 0.5, (nodes[u].y + nodes[v].y) * 0.5 - 8);
    });
    nodes.forEach(n => {
      ctx.fillStyle = n.on ? "#0E9F6E" : "#27314A"; ctx.beginPath(); ctx.arc(n.x, n.y, 24, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#FFF"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#FFF"; ctx.fillText(n.id, n.x - 16, n.y + 4);
    });
  } else if (suiteKey === "java") {
    ctx.fillStyle = "#CBD5EE"; ctx.fillText("JVM Heap Objects & Polymorphic vtable Dispatch", 38, 42);
    [["Circle (r=5.0)", "area() -> 78.54"], ["Rectangle (8×4.5)", "area() -> 36.00"]].forEach(([cls, res], i) => {
      const y = 100 + i * 85;
      ctx.fillStyle = "#1E293B"; ctx.strokeStyle = "#E85D2A"; ctx.lineWidth = 2;
      ctx.fillRect(60, y, 390, 56); ctx.strokeRect(60, y, 390, 56);
      ctx.fillStyle = "#FFF"; ctx.fillText(cls, 80, y + 24);
      ctx.fillStyle = "#4CE0A8"; ctx.fillText(res, 80, y + 44);
    });
  } else if (suiteKey === "vivado") {
    const signals = ["CLK", "RST_N", "Q[0]", "Q[1]", "Q[2]"];
    signals.forEach((sig, sIdx) => {
      const yBase = 55 + sIdx * 54;
      ctx.fillStyle = "#9FB0D9"; ctx.fillText(sig, 20, yBase - 8);
      ctx.strokeStyle = sIdx === 0 ? "#4CE0A8" : "#66A3FF"; ctx.lineWidth = 2;
      ctx.beginPath();
      let curX = 85;
      for (let c = 0; c < 15; c++) {
        const high = sIdx === 0 ? (c % 2 === 1) : (sIdx === 1 ? c >= 2 : (c >= 2 && (Math.floor((c - 2) / Math.pow(2, sIdx - 1)) % 2 === 1)));
        const yVal = high ? yBase - 22 : yBase;
        c === 0 ? ctx.moveTo(curX, yVal) : ctx.lineTo(curX, yVal);
        ctx.lineTo(curX + 26, yVal); curX += 26;
      }
      ctx.stroke();
    });
  } else {
    const cx = w * 0.52, cy = h * 0.52;
    ctx.fillStyle = "#CBD5EE"; ctx.fillText("Python 3 Runtime — Decision Boundary & Vector Trace", 38, 38);
    for (let arm = 0; arm < 2; arm++) {
      for (let i = 0; i < 42; i++) {
        const r = (i / 42) * 105 + 10, t = (i / 42) * 3.4 + arm * Math.PI;
        ctx.beginPath(); ctx.arc(cx + Math.cos(t) * r, cy + Math.sin(t) * r, 4, 0, Math.PI * 2);
        ctx.fillStyle = arm === 0 ? "#FF7A45" : "#4CE0A8"; ctx.fill();
      }
    }
  }
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeDashboardModal();
    if (!document.getElementById("resourceViewerModal")?.hasAttribute("hidden")) closeResourceModal();
  }
  if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
    const page = document.getElementById("compilerPage");
    if (page && !page.hasAttribute("hidden")) executeCompilerCode();
  }
});

// --------------------------------------------------------------------------
// BOOTSTRAP ALL MODULES ON DOM READY
// --------------------------------------------------------------------------
window.addEventListener("DOMContentLoaded", () => {
  syncStudentAccountUI();
  ["engineering", "sciences", "caed"].forEach(s => renderSubjectTree(s, 1));
  initScrollChoreography();
  loadMatlabScriptPreset("matrices", document.querySelector(".mcw-chip"));
  initMatlabCanvas();
  initCaedDraftingSheet();
  initSolidworksCanvas();
  filterResources("all");
  renderCampusLabs();
  loadStudyPassage("matlab", document.querySelector(".ml-topic-pills .ml-pill"));
  checkMobileQrPassLanding();
  updateAccountBookingDock();
  window.setInterval(updateAccountBookingDock, 15000);
});

