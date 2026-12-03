import { SEMINAR_CONFIG } from "./config.js";
import { getAcademicYearInfo, typeset } from "./utils.js";
import {
  createUpcomingHTML,
  createPastEntryHTML,
  createScheduleRowHTML,
  createGalleryHTML
} from "./templates.js";
import { initLightbox, initGalleryCarousel } from "./gallery.js";
import { initSchedule } from "./schedule.js";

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

// ── Navigation: highlight the current section ──
function initNavigation() {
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

// ── Abstract dropdown toggle (Past Lectures) ──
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

    if (isOpen) typeset(dropdown);
  });
}

// ── #13: hide announcements whose data-expires date has passed ──
function initAnnouncements() {
  const section = document.getElementById("announcements");
  if (!section) return;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  section.querySelectorAll(".announcement-card").forEach(card => {
    const expires = card.dataset.expires;     // YYYY-MM-DD, inclusive
    if (expires && new Date(`${expires}T00:00:00`) < today) card.remove();
  });

  if (!section.querySelector(".announcement-card")) {
    const note = document.createElement("p");
    note.className = "empty-note";
    note.textContent = "No announcements right now.";
    section.appendChild(note);
  }
}

// ── Data fetching & rendering ──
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

    const sorted = data.lectures.sort((a, b) => new Date(a.date) - new Date(b.date));

    let upcomingShown = false;
    const pastLectures = [];
    const scheduleBuckets = {};

    sorted.forEach(lec => {
      const lecDate = new Date(lec.date);
      const formattedDate = lecDate.toLocaleDateString('en-GB', {
        day: 'numeric', month: 'short', year: 'numeric'
      });

      const isPast = lecDate < today;

      const lecAcademicYear = getAcademicYearInfo(lecDate).string;
      if (!scheduleBuckets[lecAcademicYear]) {
        scheduleBuckets[lecAcademicYear] = [];
      }

      // ── UPCOMING ──
      if (!isPast && !upcomingShown) {
        upcomingContainer.innerHTML = createUpcomingHTML(lec, formattedDate);
        typeset(upcomingContainer);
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

      // 3 identical copies back-to-back so the stepper can wrap invisibly
      let innerHTML = "";
      for (let i = 0; i < 3; i++) {
        galleryLectures.forEach(lec => {
          innerHTML += createGalleryHTML(lec);
        });
      }

      // Decorative carousel: the same info is in the Past Lectures list,
      // so hide this strip and its buttons from screen readers / tab order.
      galleryGrid.innerHTML =
        `<div class="gallery-track-inner" data-set-count="${galleryLectures.length}">${innerHTML}</div>`;
      galleryGrid.closest(".gallery-wrapper")?.setAttribute("aria-hidden", "true");
      document.querySelectorAll("#gallery-prev, #gallery-next")
        .forEach(btn => btn.setAttribute("tabindex", "-1"));

      initLightbox();
      initGalleryCarousel();
    }

    // ── MAIN SCHEDULE (current year only) ──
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

    // ── ARCHIVES (previous years) ──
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

    // ── PAST LECTURES (descending, with Show more) ──
    pastLectures.reverse();

    // Newest talk is highlighted; the first talk of each academic year gets
    // a year marker. Done once, before slicing, so "Show more" can't split
    // or repeat a marker.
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
      typeset(pastContainer);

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
          typeset(pastContainer);
          showMoreBtn.remove();
        });
        pastContainer.appendChild(showMoreBtn);
      }
    }

  } catch (err) {
    console.error("Failed to load data:", err);
  }
}

// ── Academic year + organizer cohort labels ──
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

// ── Init ──
document.addEventListener('DOMContentLoaded', () => {
  applySeminarConfig();
  initNavigation();
  initDynamicYears();
  initAbstractToggles();
  initAnnouncements();
  loadSeminarData();
});
