export function getAcademicYearInfo(dateObj) {
  const month = dateObj.getMonth(); // 0 is Jan, 7 is Aug
  let startYear = dateObj.getFullYear();

  // Before August we are still in the previous academic year
  if (month < 7) startYear -= 1;

  const nextYearShort = (startYear + 1).toString().slice(-2);

  return {
    string: `${startYear}–${nextYearShort}`, // e.g. "2025–26"
    startYear: startYear                     // e.g. 2025
  };
}

// Safe for use inside a double-quoted HTML attribute
export function escapeAttr(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Typeset the math inside `el`. If MathJax hasn't finished loading yet,
// the element is queued and index.html's pageReady hook typesets it later.
export function typeset(el) {
  const mj = window.MathJax;
  if (mj && mj.typesetPromise) {
    return mj.typesetPromise([el]).catch(err => console.error("MathJax error:", err));
  }
  (window.__mathQueue = window.__mathQueue || []).push(el);
}
