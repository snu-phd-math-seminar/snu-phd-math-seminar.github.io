
/* =========================================
   GEOMETRY GROUP SEMINARS
   ========================================= */

/*
 * Data source: geometry_data.json
 * Timezone: Asia/Kolkata
 */

// =========================================
// 1. DATE UTILITIES
// =========================================

const GEOMETRY_TIMEZONE = "Asia/Kolkata";

function getTodayIST() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: GEOMETRY_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());

  const values = {};

  parts.forEach(part => {
    values[part.type] = part.value;
  });

  return `${values.year}-${values.month}-${values.day}`;
}

function parseSeminarDate(dateString) {
  if (typeof dateString !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return null;
  }

  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return date;
}

function formatSeminarDate(dateString, options = {}) {
  const date = parseSeminarDate(dateString);

  if (!date) return "Invalid date";

  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
    ...options
  }).format(date);
}

function isUpcoming(seminar, today) {
  return seminar.date >= today;
}

// =========================================
// 2. DOM UTILITIES
// =========================================

function createElement(tag, className = "", text = null) {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  if (text !== null) {
    element.textContent = text;
  }

  return element;
}

function clearElement(element) {
  element.replaceChildren();
}

function createResourceLink(path, label) {
  if (typeof path !== "string" || !path.trim()) {
    return null;
  }

  const normalizedPath = path.trim();

  // Only allow local Geometry Group asset files.
  if (
    normalizedPath.startsWith("/") ||
    normalizedPath.includes("..") ||
    !normalizedPath.startsWith("assets/geometry/")
  ) {
    console.warn("Rejected invalid resource path:", normalizedPath);
    return null;
  }

  const link = createElement("a", "", label);
  link.href = normalizedPath;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  return link;
}

function createResourceLinks(seminar) {
  const wrapper = createElement("div", "resource-links");

  const abstractLink = createResourceLink(
    seminar.abstract_file,
    "Abstract PDF ↗"
  );

  const notesLink = createResourceLink(
    seminar.notes_file,
    "Lecture Notes ↗"
  );

  if (abstractLink) wrapper.appendChild(abstractLink);
  if (notesLink) wrapper.appendChild(notesLink);

  return wrapper;
}

// =========================================
// 3. ABSTRACT RENDERING
// =========================================

function createAbstractContent(abstractText) {
  const container = createElement("div", "abstract-content");

  if (typeof abstractText !== "string" || !abstractText.trim()) {
    return null;
  }

  // Paragraphs are separated by one or more blank lines.
  // textContent keeps the content safe while preserving LaTeX.
  const paragraphs = abstractText.trim().split(/\n\s*\n/);

  paragraphs.forEach(paragraph => {
    const p = createElement("p");
    p.textContent = paragraph.trim();
    container.appendChild(p);
  });

  return container;
}

function createAbstractDetails(seminar) {
  const abstract = createAbstractContent(seminar.abstract_text);

  if (!abstract) return null;

  const details = createElement("details", "abstract-details");
  const summary = createElement("summary", "", "Read abstract");

  details.append(summary, abstract);

  return details;
}

// =========================================
// 4. HEADER CONFIGURATION
// =========================================

function renderGeometryConfig(config) {
  const scheduleInfo = document.getElementById(
    "geometry-schedule-info"
  );

  const locationInfo = document.getElementById(
    "geometry-location-info"
  );

  const day = config.day || "";
  const start = config.start_time || "";
  const end = config.end_time || "";

  const time = [start, end].filter(Boolean).join(" – ");

  scheduleInfo.textContent = [day, time]
    .filter(Boolean)
    .join(", ");

  locationInfo.textContent = config.default_location
    ? `Venue: ${config.default_location}`
    : "";
}

// =========================================
// 5. UPCOMING SEMINAR
// =========================================

function renderUpcomingSeminar(seminar, config) {
  const container = document.getElementById(
    "geometry-upcoming"
  );

  clearElement(container);

  if (!seminar) {
    container.appendChild(
      createElement(
        "p",
        "empty-message",
        "No upcoming seminars have been scheduled. Please check back later."
      )
    );
    return;
  }

  const card = createElement("article", "upcoming-card");

  // Main information
  const main = createElement("div");

  main.appendChild(
    createElement("span", "upcoming-label", "UPCOMING SEMINAR")
  );

  const title = createElement("h3", "", seminar.title);
  main.appendChild(title);

  main.appendChild(
    createElement("p", "upcoming-speaker", seminar.speaker)
  );

  if (seminar.affiliation) {
    main.appendChild(
      createElement("p", "upcoming-affiliation", seminar.affiliation)
    );
  }

  if (seminar.topic) {
    main.appendChild(
      createElement("span", "upcoming-topic", seminar.topic)
    );
  }

  // Abstract
  if (seminar.abstract_text) {
    const abstractSection = createElement(
      "div",
      "upcoming-abstract"
    );

    abstractSection.appendChild(
      createElement("h4", "", "About the seminar")
    );

    const abstract = createAbstractContent(seminar.abstract_text);

    if (abstract) abstractSection.appendChild(abstract);

    main.appendChild(abstractSection);
  }

  // Resources
  const resources = createResourceLinks(seminar);

  if (resources.children.length > 0) {
    main.appendChild(resources);
  }

  // Date, time and venue
  const details = createElement("div", "upcoming-details");

  const detailItems = [
    {
      label: "Date",
      value: formatSeminarDate(seminar.date)
    },
    {
      label: "Time",
      value: seminar.start_time
        ? `${seminar.start_time}${seminar.end_time ? " – " + seminar.end_time : ""}`
        : [config.start_time, config.end_time]
            .filter(Boolean).join(" – ") || "To be announced"
    },
    {
      label: "Venue",
      value: seminar.location ||
        config.default_location ||
        "To be announced"
    }
  ];

  detailItems.forEach(item => {
    const wrapper = createElement("div");

    wrapper.appendChild(
      createElement("span", "detail-label", item.label)
    );

    wrapper.appendChild(
      createElement("span", "detail-value", item.value)
    );

    details.appendChild(wrapper);
  });

  card.append(main, details);
  container.appendChild(card);
}

// =========================================
// 6. PAST SEMINARS
// =========================================

function renderPastSeminars(seminars) {
  const container = document.getElementById("geometry-past");

  clearElement(container);

  if (seminars.length === 0) {
    container.appendChild(
      createElement(
        "p",
        "empty-message",
        "No past seminars are available yet."
      )
    );
    return;
  }

  seminars.forEach(seminar => {
    const entry = createElement(
      "article",
      "geometry-timeline-entry"
    );

    entry.appendChild(
      createElement(
        "p",
        "timeline-date",
        formatSeminarDate(seminar.date)
      )
    );

    entry.appendChild(
      createElement("h3", "", seminar.title)
    );

    entry.appendChild(
      createElement(
        "p",
        "timeline-speaker",
        seminar.affiliation
          ? `${seminar.speaker} · ${seminar.affiliation}`
          : seminar.speaker
      )
    );

    if (seminar.topic) {
      entry.appendChild(
        createElement("span", "timeline-topic", seminar.topic)
      );
    }

    const resources = createResourceLinks(seminar);

    if (resources.children.length > 0) {
      resources.classList.add("timeline-resources");
      entry.appendChild(resources);
    }

    const abstract = createAbstractDetails(seminar);

    if (abstract) {
      abstract.classList.add("timeline-abstract");
      entry.appendChild(abstract);
    }

    container.appendChild(entry);
  });
}

// =========================================
// 7. FULL SCHEDULE
// =========================================

function renderFullSchedule(seminars, today) {
  const tbody = document.getElementById(
    "geometry-schedule-body"
  );

  clearElement(tbody);

  if (seminars.length === 0) {
    const row = document.createElement("tr");
    const cell = createElement(
      "td",
      "empty-message",
      "No seminars have been scheduled yet."
    );

    cell.colSpan = 5;
    row.appendChild(cell);
    tbody.appendChild(row);
    return;
  }

  seminars.forEach(seminar => {
    const row = document.createElement("tr");

    const dateCell = createElement(
      "td",
      "schedule-date",
      formatSeminarDate(seminar.date, {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    );

    const titleCell = createElement("td");
    const title = createElement(
      "span",
      "schedule-title",
      seminar.title
    );

    titleCell.appendChild(title);

    const resources = createResourceLinks(seminar);

    if (resources.children.length > 0) {
      titleCell.appendChild(resources);
    }

    const speakerCell = createElement(
      "td",
      "",
      seminar.speaker
    );

    const topicCell = createElement(
      "td",
      "",
      seminar.topic || "—"
    );

    const upcoming = isUpcoming(seminar, today);

    const statusCell = createElement(
      "td",
      `schedule-status ${
        upcoming ? "status-upcoming" : "status-past"
      }`,
      upcoming ? "Upcoming" : "Completed"
    );

    row.append(
      dateCell,
      titleCell,
      speakerCell,
      topicCell,
      statusCell
    );

    tbody.appendChild(row);
  });
}

// =========================================
// 8. DATA VALIDATION
// =========================================

function validateGeometryData(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Invalid geometry_data.json structure.");
  }

  if (!Array.isArray(data.seminars)) {
    throw new Error("'seminars' must be an array.");
  }

  const ids = new Set();

  data.seminars.forEach((seminar, index) => {
    if (!seminar || typeof seminar !== "object" ||
        Array.isArray(seminar)) {
      throw new Error(`Seminar entry ${index + 1} is invalid.`);
    }

    const requiredFields = [
      "id",
      "date",
      "title",
      "speaker"
    ];

    requiredFields.forEach(field => {
      if (
        typeof seminar[field] !== "string" ||
        !seminar[field].trim()
      ) {
        throw new Error(
          `Seminar entry ${index + 1}: missing or invalid '${field}'.`
        );
      }
    });

    if (!parseSeminarDate(seminar.date)) {
      throw new Error(
        `Seminar '${seminar.id}' has an invalid date. Use YYYY-MM-DD.`
      );
    }

    if (ids.has(seminar.id)) {
      throw new Error(`Duplicate seminar ID: ${seminar.id}`);
    }

    ids.add(seminar.id);
  });

  return true;
}

// =========================================
// 9. MATHJAX
// =========================================

async function typesetGeometryPage() {
  if (
    window.MathJax &&
    window.MathJax.typesetPromise
  ) {
    try {
      await window.MathJax.typesetPromise([
        document.getElementById("geometry-upcoming"),
        document.getElementById("geometry-past"),
        document.getElementById("geometry-schedule-body")
      ]);
    } catch (error) {
      console.error("MathJax rendering error:", error);
    }
  }
}

// =========================================
// 10. LOAD AND RENDER DATA
// =========================================

async function loadGeometrySeminars() {
  const upcomingContainer = document.getElementById(
    "geometry-upcoming"
  );

  try {
    const response = await fetch("geometry_data.json", {
      cache: "no-cache"
    });

    if (!response.ok) {
      throw new Error(
        `Could not load geometry_data.json: HTTP ${response.status}`
      );
    }

    const data = await response.json();

    validateGeometryData(data);

    const config = data.config || {};
    const seminars = data.seminars;

    renderGeometryConfig(config);

    const today = getTodayIST();

    // Upcoming: earliest seminar first.
    const upcomingSeminars = seminars
      .filter(seminar => isUpcoming(seminar, today))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Past: most recent seminar first.
    const pastSeminars = seminars
      .filter(seminar => !isUpcoming(seminar, today))
      .sort((a, b) => b.date.localeCompare(a.date));

    const allSeminars = [...seminars].sort(
      (a, b) => b.date.localeCompare(a.date)
    );

    renderUpcomingSeminar(
      upcomingSeminars[0] || null,
      config
    );

    renderPastSeminars(pastSeminars);

    renderFullSchedule(allSeminars, today);

    await typesetGeometryPage();

  } catch (error) {
    console.error("Geometry Group loading error:", error);

    clearElement(upcomingContainer);

    upcomingContainer.appendChild(
      createElement(
        "p",
        "empty-message",
        "Unable to load seminar information. Please try again later."
      )
    );

    document.getElementById("geometry-past").textContent =
      "Seminar information could not be loaded.";

    document.getElementById("geometry-schedule-body").textContent =
      "Seminar information could not be loaded.";
  }
}

// =========================================
// 11. NAVIGATION
// =========================================

function initGeometryNavigation() {
  const links = document.querySelectorAll(
    ".geometry-nav-link"
  );

  const sections = Array.from(links)
    .map(link => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      links.forEach(link => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${entry.target.id}`
        );
      });
    });
  }, {
    rootMargin: "-25% 0px -65% 0px"
  });

  sections.forEach(section => observer.observe(section));
}

// =========================================
// 12. INITIALIZATION
// =========================================

document.addEventListener("DOMContentLoaded", async () => {
  initGeometryNavigation();
  await loadGeometrySeminars();
});
