// ===============================
// Humanitales — app.js
// ===============================

// ===== DOM REFERENCES =====
const cover          = document.getElementById("cover");
const book           = document.getElementById("book");
const filterBar      = document.getElementById("filter-bar");
const tocList        = document.getElementById("toc-list");
const entryContent   = document.getElementById("entry-content");
const rightPageNum   = document.getElementById("right-page-num");
const progressWrap   = document.getElementById("progress-bar-wrap");
const progressFill   = document.getElementById("progress-fill");
const progressThumb  = document.getElementById("progress-thumb");
const progressCurrent = document.getElementById("progress-current");
const btnPrev        = document.getElementById("btn-prev");
const btnNext        = document.getElementById("btn-next");

// ===== STATE =====
let allData     = [];
let filtered    = [];
let activeIndex = -1; // index within `filtered`

// ===== DATA LOADING =====
async function loadData() {
  try {
    const res = await fetch("human_history_book.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allData = await res.json();
    allData.sort((a, b) => a.page - b.page);

    buildFilterBar();
    applyFilter("all");
  } catch (err) {
    tocList.innerHTML = `<p class="toc-empty">Could not load data: ${err.message}</p>`;
    console.error(err);
  }
}

// ===== COVER OPEN =====
function openBook() {
  cover.classList.add("opening");

  cover.addEventListener("animationend", () => {
    cover.classList.add("hidden");
    book.setAttribute("aria-hidden", "false");
    book.classList.add("visible");
    progressWrap.classList.add("visible");
  }, { once: true });
}

cover.addEventListener("click", openBook);
cover.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openBook(); }
});

// ===== FILTER BAR =====
function buildFilterBar() {
  const types = ["all", ...new Set(allData.map(e => e.type))].sort((a, b) =>
    a === "all" ? -1 : b === "all" ? 1 : a.localeCompare(b)
  );

  filterBar.innerHTML = "";
  types.forEach(type => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (type === "all" ? " active" : "");
    btn.dataset.type = type;
    btn.textContent = type === "all" ? "All" : type;
    btn.addEventListener("click", () => applyFilter(type));
    filterBar.appendChild(btn);
  });
}

function applyFilter(selectedType) {
  filterBar.querySelectorAll(".filter-btn").forEach(btn =>
    btn.classList.toggle("active", btn.dataset.type === selectedType)
  );

  filtered = selectedType === "all"
    ? [...allData]
    : allData.filter(e => e.type === selectedType);

  activeIndex = -1;
  buildToc();
  clearEntry();
  updateProgress();
}

// ===== TOC LIST =====
function buildToc() {
  tocList.innerHTML = "";

  if (filtered.length === 0) {
    tocList.innerHTML = `<p class="toc-empty">No entries for this category.</p>`;
    return;
  }

  filtered.forEach((event, idx) => {
    const row = document.createElement("div");
    row.className = "toc-entry";
    row.setAttribute("role", "option");
    row.setAttribute("tabindex", "0");
    row.setAttribute("aria-selected", "false");
    row.setAttribute("aria-label", `Page ${event.page} – ${event.title}`);

    row.innerHTML = `
      <span class="toc-emoji">${event.emoji}</span>
      <span class="toc-page-num">${String(event.page).padStart(2, '0')}</span>
      <span class="toc-title-text">${event.title}</span>
    `;

    row.addEventListener("click", () => selectEntry(idx));
    row.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectEntry(idx); }
      if (e.key === "ArrowDown") { e.preventDefault(); selectEntry(Math.min(idx + 1, filtered.length - 1)); }
      if (e.key === "ArrowUp")   { e.preventDefault(); selectEntry(Math.max(idx - 1, 0)); }
    });

    tocList.appendChild(row);
  });
}

// ===== SELECT ENTRY =====
function selectEntry(idx) {
  if (idx < 0 || idx >= filtered.length) return;
  activeIndex = idx;

  // Highlight TOC row
  const rows = tocList.querySelectorAll(".toc-entry");
  rows.forEach((row, i) => {
    const isActive = i === idx;
    row.classList.toggle("active", isActive);
    row.setAttribute("aria-selected", isActive ? "true" : "false");
  });

  // Scroll into view
  if (rows[idx]) {
    rows[idx].scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  // Render entry on right page
  renderEntry(filtered[idx]);
  updateProgress();
  updateNavButtons();
}

// ===== RENDER ENTRY =====
function renderEntry(event) {
  rightPageNum.textContent = `Page ${event.page}`;

  entryContent.innerHTML = `
    <div class="entry-detail">
      <div class="entry-type-tag">${event.type}</div>
      <div class="entry-header">
        <span class="entry-emoji-big">${event.emoji}</span>
        <h2 class="entry-title">${event.title}</h2>
        <div class="entry-year">${event.year}</div>
      </div>
      <p class="entry-description">${event.description}</p>
      <div class="entry-meta-footer">
        <span class="entry-page-ref">Page ${event.page} of ${allData.length}</span>
        <span class="entry-nav-hints">← → to navigate</span>
      </div>
    </div>
  `;
}

function clearEntry() {
  rightPageNum.textContent = "";
  entryContent.innerHTML = `
    <div class="entry-placeholder">
      <span>←</span>
      <p>Select an entry to read</p>
    </div>
  `;
}

// ===== PROGRESS BAR =====
function updateProgress() {
  if (activeIndex < 0 || filtered.length === 0) {
    progressFill.style.width  = "0%";
    progressThumb.style.left  = "0%";
    progressCurrent.textContent = "—";
    progressThumb.setAttribute("aria-valuenow", 0);
    return;
  }

  const pct = ((activeIndex + 1) / filtered.length) * 100;
  progressFill.style.width = `${pct}%`;
  progressThumb.style.left = `${pct}%`;
  progressThumb.setAttribute("aria-valuenow", activeIndex + 1);

  const ev = filtered[activeIndex];
  progressCurrent.textContent = `p. ${ev.page} — ${ev.title}`;
}

// Click on progress track to jump
progressWrap.querySelector(".progress-track").addEventListener("click", (e) => {
  const track = e.currentTarget.getBoundingClientRect();
  const pct   = Math.max(0, Math.min(1, (e.clientX - track.left) / track.width));
  const idx   = Math.round(pct * (filtered.length - 1));
  selectEntry(idx);
});

// Keyboard on thumb
progressThumb.addEventListener("keydown", (e) => {
  if (e.key === "ArrowRight") selectEntry(activeIndex + 1);
  if (e.key === "ArrowLeft")  selectEntry(activeIndex - 1);
});

// ===== PREV / NEXT BUTTONS =====
function updateNavButtons() {
  btnPrev.disabled = activeIndex <= 0;
  btnNext.disabled = activeIndex < 0 || activeIndex >= filtered.length - 1;
}

btnPrev.addEventListener("click", () => selectEntry(activeIndex - 1));
btnNext.addEventListener("click", () => selectEntry(activeIndex + 1));

// ===== KEYBOARD NAVIGATION (global) =====
window.addEventListener("keydown", (e) => {
  if (cover && !cover.classList.contains("hidden")) return; // book not open yet

  if (e.key === "ArrowRight" || e.key === "ArrowDown") {
    if (document.activeElement.closest("#toc-list")) return; // handled in TOC
    e.preventDefault();
    selectEntry(activeIndex + 1);
  }
  if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
    if (document.activeElement.closest("#toc-list")) return;
    e.preventDefault();
    selectEntry(activeIndex - 1);
  }
});

// ===== INIT =====
loadData();
