// Parses the daily results page and returns {folder, flights[]}
//
// On SoaringSpot, the IGC download link is NOT plain text in the row. Clicking a
// CN opens a Bootstrap popover containing "Open in SeeYou" and "Download IGC".
// That popover's HTML lives in a data-content / data-bs-content attribute on the
// trigger element inside the CN cell (and, once clicked, in a floating .popover
// div appended near <body>). We pull the download-contest-flight link out of
// whichever we can find, per row, so we can pair each flight with its CN + pilot.

function scrapePage() {
  const m = location.pathname.match(
    /\/results\/([^/]+)\/task-\d+-on-(\d{4}-\d{2}-\d{2})\/daily/
  );
  if (!m) return { error: "Not a daily results page." };

  const className = m[1]
    .split("-")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  const date = m[2];
  const folder = `${date} ${className}`;

  // Pull the first download-contest-flight URL out of an arbitrary HTML string.
  // Returns an absolute, dl=1 URL or null.
  function extractFlightUrl(html) {
    if (!html) return null;
    // href/content may be single- or double-quoted; & may be entity-encoded.
    const re = /(?:href|content)\s*=\s*["']?([^"'>\s]*download-contest-flight[^"'>\s]*)/i;
    let mm = html.match(re);
    let raw = mm ? mm[1] : null;
    if (!raw) {
      // last resort: bare path anywhere in the string
      mm = html.match(/((?:https?:\/\/[^"'>\s]+)?\/[^"'>\s]*download-contest-flight[^"'>\s]*)/i);
      raw = mm ? mm[1] : null;
    }
    if (!raw) return null;
    raw = raw.replace(/&amp;/g, "&");
    let abs;
    try {
      abs = new URL(raw, location.href).href;
    } catch (e) {
      return null;
    }
    // Ensure dl=1 without touching an existing query via searchParams.
    if (!/[?&]dl=/.test(abs)) abs += (abs.includes("?") ? "&" : "?") + "dl=1";
    return abs;
  }

  // Given a row, find its flight download URL from any of the popover sources.
  function urlFromRow(row) {
    // 1) An already-rendered anchor inside the row (rare, but cheap to check).
    for (const a of row.querySelectorAll("a[href]")) {
      if (/download-contest-flight/i.test(a.getAttribute("href") || "")) {
        return extractFlightUrl(a.getAttribute("href"));
      }
      if (/archive\.soaringspot\.com\/.+\.igc/i.test(a.href)) return a.href;
    }
    // 2) A popover trigger inside the row whose content holds the link.
    const triggers = row.querySelectorAll(
      "[data-content], [data-bs-content], [data-original-title], [data-toggle='popover'], [data-bs-toggle='popover'], [data-popover-content]"
    );
    for (const t of triggers) {
      const html =
        t.getAttribute("data-content") ||
        t.getAttribute("data-bs-content") ||
        t.getAttribute("data-original-title") ||
        t.getAttribute("data-popover-content") ||
        "";
      const url = extractFlightUrl(html);
      if (url) return url;
    }
    // 3) Any download-contest-flight substring lurking in the row's HTML.
    return extractFlightUrl(row.innerHTML);
  }

  // Locate the results table by its CN column.
  const tables = [...document.querySelectorAll("table")];
  let table = null, cnIdx = -1;
  for (const t of tables) {
    const heads = [...t.querySelectorAll("th")].map(th =>
      th.textContent.trim().toLowerCase()
    );
    const i = heads.findIndex(h => h === "cn");
    if (i !== -1) { table = t; cnIdx = i; break; }
  }
  if (!table) return { error: "No results table found on this page." };

  const heads = [...table.querySelectorAll("th")].map(th =>
    th.textContent.trim().toLowerCase()
  );
  const nameIdx = heads.findIndex(h =>
    h.includes("contestant") || h.includes("pilot") || h.includes("name")
  );

  const rows = [...table.querySelectorAll("tbody tr, tr")].filter(
    r => r.querySelectorAll("td").length > 0
  );

  const flights = [];
  const seen = new Set();
  const safe = s => s.replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, "_").trim();

  for (const row of rows) {
    const cells = row.querySelectorAll("td");
    if (cells.length <= cnIdx) continue;

    const url = urlFromRow(row);
    if (!url || seen.has(url)) continue;
    seen.add(url);

    const cn = (cells[cnIdx]?.textContent || "").trim() || "unknown";
    const name = nameIdx !== -1 && cells[nameIdx]
      ? cells[nameIdx].textContent.trim()
      : "";
    const filename = name
      ? `${date}_${safe(cn)}_${safe(name).slice(0, 40)}.igc`
      : `${date}_${safe(cn)}.igc`;

    flights.push({ url, filename, cn, name });
  }

  // Fallback: some layouts detach every popover to <body>. If the per-row walk
  // found nothing, scan the whole document, but then we can only key filenames
  // by the flight id (no reliable CN pairing).
  if (!flights.length) {
    const all = new Set();
    document
      .querySelectorAll("a[href*='download-contest-flight']")
      .forEach(a => {
        const u = extractFlightUrl(a.getAttribute("href"));
        if (u) all.add(u);
      });
    document
      .querySelectorAll("[data-content], [data-bs-content], [data-original-title]")
      .forEach(el => {
        const u = extractFlightUrl(
          el.getAttribute("data-content") ||
          el.getAttribute("data-bs-content") ||
          el.getAttribute("data-original-title") || ""
        );
        if (u) all.add(u);
      });
    for (const u of all) {
      const idm = u.match(/download-contest-flight\/([^?&/]+)/i);
      const id = idm ? idm[1] : String(flights.length + 1);
      flights.push({ url: u, filename: `${date}_${safe(id)}.igc`, cn: id, name: "" });
    }
  }

  return {
    folder,
    date,
    className,
    flights,
    diag: { rows: rows.length, tables: tables.length, cnCol: cnIdx, found: flights.length }
  };
}

scrapePage();
