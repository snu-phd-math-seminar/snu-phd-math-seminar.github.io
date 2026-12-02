// ==========================================
// SEMINAR CONFIG — edit ONLY here
// Changes the header, the "Upcoming" card and the default location.
// A talk's own "location" in data.json still overrides the hall.
// ==========================================
const SEMINAR_CONFIG = {
  day: "Thursday",
  startTime: "12:00 Noon",
  endTime: "01:00 PM",
  hall: "B117"
};

// ==========================================
// 0. UTILITY FUNCTIONS
// ==========================================
function getAcademicYearInfo(dateObj) {
  const month = dateObj.getMonth(); // 0 is Jan, 7 is Aug
  let startYear = dateObj.getFullYear();

  // If month is before August, we are still in the previous academic year
  if (month < 7) startYear -= 1;

  const nextYearShort = (startYear + 1).toString().slice(-2);

  return {
    string: `${startYear}–${nextYearShort}`, // e.g., "2025–26"
    startYear: startYear                     // e.g., 2025
  };
}

// Fills every [data-seminar="..."] element in index.html from SEMINAR_CONFIG
function applySeminarConfig() {
  const { day, startTime, endTime, hall } = SEMINAR_CONFIG;
  const values = {
    schedule: `Every ${day}, ${startTime} – ${endTime}`,
    hall: hall
  };

  document.querySelectorAll("[data-seminar]").forEach(el => {
    const value = values[el.dataset.seminar];
    if (value !== undefined) el.textContent = value;
  });
}

// ==========================================
// 1. NAVIGATION SCROLL LOGIC
// ==========================================
function initNavigation() {
  // The page is four rows: two of them hold two side-by-side sections, so
  // the nav tracks the rows (.split wrappers) and the full-width sections.
  const sections = document.querySelectorAll("main > section, main > .split");
  const navLinks = document.querySelectorAll("nav a");

  function updateActiveLink() {
    let currentSection = "";
    sections.forEach(section => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120 && rect.bottom >= 120) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.remove("active");
      if (link.getAttribute("href") === "#" + currentSection) {
        link.classList.add("active");
      }
    });
  }

  window.addEventListener("scroll", updateActiveLink);
  updateActiveLink();
}

// ==========================================
// 2. LIGHTBOX LOGIC
// ==========================================
function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxClose = document.getElementById("lightbox-close");

  if (!lightbox || !lightboxImg || !lightboxClose) return;

  document.addEventListener("click", (e) => {
    if (e.target.matches(".gallery-item img")) {
      lightboxImg.src = e.target.src;
      lightboxImg.alt = e.target.alt;
      lightbox.classList.add("active");
    }
  });

  lightboxClose.addEventListener("click", () => {
    lightbox.classList.remove("active");
  });

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      lightbox.classList.remove("active");
    }
  });
}

// ==========================================
// 3. ABSTRACT DROPDOWN TOGGLE (Past Lectures)
// ==========================================
function initAbstractToggles() {
  const pastContainer = document.getElementById("past-container");
  if (!pastContainer) return;

  // Delegated listener: works for entries added later via "Show more"
  pastContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".abstract-toggle");
    if (!btn) return;

    const info = btn.closest(".seminar-info");
    const dropdown = info ? info.querySelector(".abstract-dropdown") : null;
    if (!dropdown) return;

    const isOpen = dropdown.classList.toggle("open");
    btn.classList.toggle("open", isOpen);
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");

    if (isOpen && window.MathJax) {
      MathJax.typesetPromise([dropdown]);
    }
  });
}

// ==========================================
// 4. HTML TEMPLATE GENERATORS
// ==========================================
function createUpcomingHTML(lec, formattedDate) {
  const location = lec.location && lec.location.trim() !== ""
    ? lec.location
    : `Hall ${SEMINAR_CONFIG.hall}`;

  return `
    <div class="upcoming-card">
      <p class="tag">Next · ${formattedDate}</p>
      <h3>${lec.title || ""}</h3>
      <p class="speaker">Presented by ${lec.speaker || ""}</p>
      <p class="date-line">${formattedDate} · ${SEMINAR_CONFIG.startTime} · ${location}</p>
      ${lec.abstract_text ? `
        <div class="abstract-box">
          <h4>Abstract</h4>
          <p class="abstract-text">${lec.abstract_text}</p>
        </div>
      ` : ''}
    </div>
  `;
}

// Academic-year marker on the timeline (shown before the first talk of each year)
function createTimelineYearHTML(label) {
  return `
    <div class="timeline-year">
      <div class="timeline-rail" aria-hidden="true"><span class="timeline-node"></span></div>
      <p class="timeline-year-label">${label}</p>
    </div>
  `;
}

function createPastEntryHTML(entry) {
  const { lec, formattedDate } = entry;

  // 1. Only true if the field exists, isn't empty spaces, and isn't "N/A"
  const hasAbstractText = lec.abstract_text && lec.abstract_text.trim() !== "";
  const hasAbstractFile = lec.abstract && lec.abstract.trim() !== "" && lec.abstract.trim().toUpperCase() !== "N/A" && lec.abstract.trim() !== "#";
  const hasNotes = lec.notes && lec.notes.trim() !== "" && lec.notes.trim().toUpperCase() !== "N/A" && lec.notes.trim() !== "#";

  // 2. Clean up Speaker, Topic, Location so "N/A" doesn't show up as text/tags
  const showSpeaker = lec.speaker && lec.speaker.trim() !== "" && lec.speaker.trim().toUpperCase() !== "N/A";
  const showTopic = lec.topic && lec.topic.trim() !== "" && lec.topic.trim().toUpperCase() !== "N/A";
  const showLocation = lec.location && lec.location.trim() !== "" && lec.location.trim().toUpperCase() !== "N/A";

  // Prefer the inline text dropdown; fall back to a plain PDF link when
  // an entry has a file but no abstract_text populated yet.
  const abstractLinkHTML = hasAbstractText
    ? `<button class="abstract-toggle" type="button" aria-expanded="false">Abstract <span class="abstract-arrow">▾</span></button>`
    : (hasAbstractFile ? `<a href="${lec.abstract}" target="_blank" rel="noopener noreferrer">Abstract</a>` : '');

  return `
    ${entry.yearLabel ? createTimelineYearHTML(entry.yearLabel) : ""}
    <div class="seminar-entry${entry.isLatest ? " is-latest" : ""}">
      <div class="seminar-date">${formattedDate}</div>
      <div class="timeline-rail" aria-hidden="true"><span class="timeline-node"></span></div>
      <div class="seminar-info">
        <h3>${lec.title || ""}</h3>

        ${showSpeaker ? `<p class="speaker">${lec.speaker}</p>` : ""}
        ${showTopic ? `<span class="topic-tag">${lec.topic}</span>` : ""}
        ${showLocation ? `<p class="location-line">${lec.location}</p>` : ""}

        <div class="links">
          ${abstractLinkHTML}
          ${hasNotes ? `<a href="${lec.notes}" target="_blank" rel="noopener noreferrer">Notes</a>` : ''}
        </div>

        ${hasAbstractText ? `
          <div class="abstract-dropdown">
            <p class="abstract-dropdown-text">${lec.abstract_text}</p>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function createScheduleRowHTML(lec, formattedDate, isPast, isOlder = false) {
  return `
    <tr data-topic="${(lec.topic || '').toLowerCase()}"${isOlder ? ' data-older="true"' : ''}>
      <td class="date-cell">${formattedDate}</td>
      <td>${lec.speaker || ""}</td>
      <td>${lec.topic || ""}</td>
      <td>
        <span class="status-badge ${isPast ? 'badge-done' : 'badge-upcoming'}">
          ${isPast ? 'Completed' : 'Upcoming'}
        </span>
      </td>
    </tr>
  `;
}

function createGalleryHTML(lec) {
  return `
    <div class="gallery-item">
      <img src="${lec.image}" alt="Seminar Photo" loading="lazy">
    </div>
  `;
}

// ==========================================
// 5. GALLERY CAROUSEL
// ==========================================
let galleryTimer = null;

function initGalleryCarousel() {

  const viewport = document.getElementById("gallery-grid");
  const track = viewport ? viewport.querySelector(".gallery-track-inner") : null;
  const prev = document.getElementById("gallery-prev");
  const next = document.getElementById("gallery-next");

  if (!viewport || !track || !prev || !next) return;

  if (galleryTimer) clearInterval(galleryTimer);

  // setCount = how many UNIQUE photos there are (track holds 3 copies
  // back-to-back, see loadSeminarData). itemStep = px width of one
  // item including its gap, measured from the actual rendered layout.
  const setCount = parseInt(track.dataset.setCount, 10);
  const totalItems = track.children.length;
  if (!setCount || !totalItems) return;

  const itemStep = track.scrollWidth / totalItems;

  const wrapperEl = viewport.closest(".gallery-wrapper") || viewport;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STEP_INTERVAL = 3000;  // ms between automatic steps
  const TRANSITION_MS = 600;

  // Start in the middle copy: gives room to step forward or backward
  // before ever needing to wrap.
  let stepIndex = setCount;
  let resumeTimer = null;
  const pauseReasons = new Set();

  function setPaused(reason, isPaused) {
    if (isPaused) pauseReasons.add(reason);
    else pauseReasons.delete(reason);
  }

  function applyTransform(withTransition) {
    track.style.transition = (withTransition && !reduceMotion)
      ? `transform ${TRANSITION_MS}ms ease`
      : "none";
    track.style.transform = `translateX(${-stepIndex * itemStep}px)`;
  }

  // After reaching either edge of the 3-copy buffer, jump back by one
  // full set (instant, no transition) to an identical-looking position
  // — invisible to the viewer, since the copies are identical content.
  function recenterIfNeeded() {
    if (stepIndex <= 0) {
      stepIndex += setCount;
      applyTransform(false);
      void track.offsetWidth; // force reflow before re-enabling transitions
    } else if (stepIndex >= setCount * 2) {
      stepIndex -= setCount;
      applyTransform(false);
      void track.offsetWidth;
    }
  }

  function step(direction) {
    stepIndex += direction;
    applyTransform(true);
    if (reduceMotion) recenterIfNeeded(); // no transitionend fires when motion is off
  }

  track.addEventListener("transitionend", recenterIfNeeded);

  function tick() {
    if (pauseReasons.size === 0) step(1);
  }

  function nudge(direction) {
    step(direction);
    setPaused("manual", true);
    clearTimeout(resumeTimer);
    resumeTimer = setTimeout(() => setPaused("manual", false), STEP_INTERVAL * 2);
  }

  prev.onclick = () => nudge(-1);
  next.onclick = () => nudge(1);

  wrapperEl.addEventListener("mouseenter", () => setPaused("hover", true));
  wrapperEl.addEventListener("mouseleave", () => setPaused("hover", false));
  wrapperEl.addEventListener("focusin", () => setPaused("focus", true));
  wrapperEl.addEventListener("focusout", () => setPaused("focus", false));

  document.addEventListener("visibilitychange", () => {
    setPaused("hidden", document.hidden);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(entries => {
      setPaused("offscreen", !entries[0].isIntersecting);
    }).observe(wrapperEl);
  }

  applyTransform(false);
  galleryTimer = setInterval(tick, STEP_INTERVAL);
}

// ==========================================
// 6. SCHEDULE: FILTERING + "SHOW EARLIER"
// ==========================================
// The current-year table starts collapsed: upcoming talks plus the last few
// completed ones. Rows before that carry data-older="true" and are revealed
// by the "Show N earlier" row. Picking a topic filter always searches ALL
// rows, so a match is never hidden by the collapse.
function initSchedule(olderCount) {
  const filterBtns = document.querySelectorAll('.filter-btn');
  // Target ALL table rows, including the dynamically generated archived ones
  const scheduleRows = document.querySelectorAll('.schedule-table tbody tr[data-topic]');
  const loadRow = document.querySelector('.schedule-load-row');
  const loadBtn = loadRow ? loadRow.querySelector('button') : null;

  let activeFilter = 'all';
  let expanded = false;

  function applyScheduleView() {
    const filterTerms = activeFilter.split(',').map(t => t.trim());

    scheduleRows.forEach(row => {
      const topicMatch = filterTerms.some(term => row.dataset.topic.includes(term));
      const matches = activeFilter === 'all' || topicMatch;
      const hiddenByCollapse =
        activeFilter === 'all' && !expanded && row.dataset.older === 'true';

      row.style.display = (matches && !hiddenByCollapse) ? '' : 'none';
    });

    if (loadRow && loadBtn) {
      // No collapsed rows to reveal while a topic filter is active
      loadRow.style.display = activeFilter === 'all' ? '' : 'none';
      loadBtn.textContent = expanded ? 'Show fewer' : `Show ${olderCount} earlier`;
      loadBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      applyScheduleView();
    });
  });

  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      expanded = !expanded;
      applyScheduleView();
    });
  }

  applyScheduleView();
}

// ==========================================
// 7. DATA FETCHING & RENDERING ENGINE
// ==========================================
async function loadSeminarData() {
  try {
    const res = await fetch('data.json');
    const data = await res.json();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const currentAcademicYear = getAcademicYearInfo(today).string;

    const upcomingContainer = document.getElementById("upcoming-container");
    const pastContainer = document.getElementById("past-container");
    const scheduleBody = document.getElementById("schedule-body");
    const archiveContainer = document.getElementById("archive-container");
    const galleryGrid = document.getElementById("gallery-grid");

    const INITIAL_SHOW = 3;                // past lectures shown before "Show more"
    const SCHEDULE_PAST_CONTEXT = 5;       // completed talks kept visible in the schedule

    // Sort ascending
    const sorted = data.lectures.sort((a, b) => new Date(a.date) - new Date(b.date));

    let upcomingShown = false;
    const pastLectures = [];
    const scheduleBuckets = {}; // Stores arrays of { lec, formattedDate, isPast } by year

    sorted.forEach(lec => {
      const lecDate = new Date(lec.date);
      const formattedDate = lecDate.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      });

      const isPast = lecDate < today;

      // Determine bucket for this lecture
      const lecAcademicYear = getAcademicYearInfo(lecDate).string;
      if (!scheduleBuckets[lecAcademicYear]) {
        scheduleBuckets[lecAcademicYear] = [];
      }

      // ── UPCOMING ──
      if (!isPast && !upcomingShown) {
        upcomingContainer.innerHTML = createUpcomingHTML(lec, formattedDate);
        if (window.MathJax) MathJax.typesetPromise([upcomingContainer]);
        upcomingShown = true;
      }

      // ── PAST GLOBAL LIST ──
      if (isPast) {
        pastLectures.push({ lec, formattedDate });
      }

      // ── SCHEDULE BUCKETING ──
      scheduleBuckets[lecAcademicYear].push({ lec, formattedDate, isPast });
    });

    // ── GALLERY ──
    if (galleryGrid) {
      const galleryLectures = [...sorted]
        .reverse()
        .filter(lec => lec.image && lec.image.trim() !== "");

      // 3 identical copies back-to-back: lets the stepper move forward
      // OR backward and always snap invisibly when it hits an edge.
      let innerHTML = "";
      for (let i = 0; i < 3; i++) {
        galleryLectures.forEach(lec => {
          innerHTML += createGalleryHTML(lec);
        });
      }

      // Decorative carousel: the same photos and info already appear,
      // accessibly, in the Past Lectures list above — so hide this
      // repeated strip (and its now-redundant nav buttons) from
      // screen readers and the tab order.
      galleryGrid.innerHTML =
        `<div class="gallery-track-inner" data-set-count="${galleryLectures.length}">${innerHTML}</div>`;
      galleryGrid.closest(".gallery-wrapper")?.setAttribute("aria-hidden", "true");
      document.querySelectorAll("#gallery-prev, #gallery-next")
        .forEach(btn => btn.setAttribute("tabindex", "-1"));

      initLightbox();
      initGalleryCarousel();
    }

    // ── RENDER MAIN SCHEDULE (Current Year Only) ──
    const rowsHTML = (rows, olderCount = 0) => rows
      .map((r, i) => createScheduleRowHTML(r.lec, r.formattedDate, r.isPast, i < olderCount))
      .join('');

    let olderCount = 0;
    if (scheduleBuckets[currentAcademicYear]) {
      const rows = scheduleBuckets[currentAcademicYear];

      // Window = every upcoming talk + the last SCHEDULE_PAST_CONTEXT completed ones
      const firstUpcoming = rows.findIndex(r => !r.isPast);
      const anchor = firstUpcoming === -1 ? rows.length : firstUpcoming;
      olderCount = Math.max(0, anchor - SCHEDULE_PAST_CONTEXT);

      const loadRowHTML = olderCount > 0 ? `
        <tr class="schedule-load-row">
          <td colspan="4">
            <button class="show-more-btn schedule-load-btn" type="button" aria-expanded="false">Show ${olderCount} earlier</button>
          </td>
        </tr>
      ` : '';

      scheduleBody.innerHTML = loadRowHTML + rowsHTML(rows, olderCount);
    } else {
      scheduleBody.innerHTML = `<tr><td colspan="4" style="text-align:center;">No lectures scheduled yet for the ${currentAcademicYear} academic year.</td></tr>`;
    }

    // ── RENDER ARCHIVES (Previous Years) ──
    if (archiveContainer) {
      const archivedYears = Object.keys(scheduleBuckets)
        .filter(year => year !== currentAcademicYear)
        .sort()
        .reverse();

      let archiveHTML = '';
      archivedYears.forEach(year => {
        archiveHTML += `
          <details class="archive-schedule">
            <summary>View ${year} Schedule</summary>
            <table class="schedule-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Speaker</th>
                  <th>Topic</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                ${rowsHTML(scheduleBuckets[year])}
              </tbody>
            </table>
          </details>
        `;
      });
      archiveContainer.innerHTML = archiveHTML;
    }

    // Initialize filters AFTER all tables are built
    initSchedule(olderCount);

    if (!upcomingShown) {
      upcomingContainer.innerHTML = `
        <div class="upcoming-card">
          <p class="tag">On Break</p>
          <h3>No upcoming seminar scheduled</h3>
        </div>
      `;
    }

    // ── RENDER PAST LECTURES (Descending with Show More) ──
    pastLectures.reverse();

    // Timeline metadata: newest talk is highlighted, and the first talk of
    // each academic year gets a year marker. Done once, before any slicing,
    // so "Show more" can't split or repeat a marker.
    pastLectures.forEach((entry, i) => {
      const year = getAcademicYearInfo(new Date(entry.lec.date)).string;
      const prevYear = i > 0
        ? getAcademicYearInfo(new Date(pastLectures[i - 1].lec.date)).string
        : null;
      entry.yearLabel = year !== prevYear ? year : "";
      entry.isLatest = i === 0;
    });

    if (pastLectures.length === 0) {
      pastContainer.innerHTML = `<p class="empty-note">No past lectures yet. Check back after the first seminar.</p>`;
    } else {
      let pastHTML = "";
      pastLectures.slice(0, INITIAL_SHOW).forEach(entry => {
        pastHTML += createPastEntryHTML(entry);
      });
      pastContainer.innerHTML = pastHTML;
      if (window.MathJax) {
        MathJax.typesetPromise([pastContainer]);
      }

      if (pastLectures.length > INITIAL_SHOW) {
        const remaining = pastLectures.length - INITIAL_SHOW;
        const showMoreBtn = document.createElement("button");
        showMoreBtn.textContent = `Show ${remaining} more`;
        showMoreBtn.className = "show-more-btn";

        showMoreBtn.addEventListener("click", () => {
          pastLectures.slice(INITIAL_SHOW).forEach(entry => {
            const temp = document.createElement("div");
            temp.innerHTML = createPastEntryHTML(entry);
            // an entry can be a year marker + the talk, so move every child
            Array.from(temp.children).forEach(el => {
              pastContainer.insertBefore(el, showMoreBtn);
            });
          });
          if (window.MathJax) {
            MathJax.typesetPromise([pastContainer]);
          }
          showMoreBtn.remove();
        });
        pastContainer.appendChild(showMoreBtn);
      }
    }

  } catch (err) {
    console.error("Failed to load data:", err);
  }
}

// ==========================================
// 8. DYNAMIC TIME & COHORT TRACKING
// ==========================================
function initDynamicYears() {
  const today = new Date();
  const currentYearInfo = getAcademicYearInfo(today);

  document.querySelectorAll('.dynamic-academic-year').forEach(el => {
    el.textContent = currentYearInfo.string;
  });

  const ordinals = ["", "st", "nd", "rd", "th", "th"];

  document.querySelectorAll('.dynamic-org-year').forEach(el => {
    const startYear = parseInt(el.dataset.startYear || "2025", 10);

    let yearInProgram = (currentYearInfo.startYear - startYear) + 1;

    if (yearInProgram > 5) yearInProgram = 5;
    if (yearInProgram < 1) yearInProgram = 1;

    el.textContent = `${yearInProgram}${ordinals[yearInProgram]} Year PhD`;
  });
}

// ==========================================
// 9. INITIALIZE APPLICATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  applySeminarConfig();
  initNavigation();
  initDynamicYears();
  initAbstractToggles();
  loadSeminarData();
});
