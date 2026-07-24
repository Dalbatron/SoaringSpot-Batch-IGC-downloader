const info = document.getElementById("info");
const status = document.getElementById("status");
const go = document.getElementById("go");
let payload = null;
async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https:\/\/www\.soaringspot\.com\/.+\/daily/.test(tab.url || "")) {
    info.innerHTML = '<span class="err">Open a SoaringSpot "daily" results page first.</span>';
    return;
  }
  const [res] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    files: ["content.js"]
  });
  const data = res.result;
  if (!data || data.error) {
    info.innerHTML = `<span class="err">${data?.error || "Could not read page."}</span>`;
    return;
  }
  if (!data.flights.length) {
    info.innerHTML = '<span class="err">No IGC links found on this page.</span>';
    return;
  }
  payload = data;
  info.textContent = `${data.flights.length} track(s) found.\nFolder: Downloads/${data.folder}`;
  go.disabled = false;
}
go.addEventListener("click", async () => {
  go.disabled = true;
  status.textContent = "Downloading…";
  const r = await chrome.runtime.sendMessage({
    type: "download",
    folder: payload.folder,
    flights: payload.flights
  });
  status.textContent =
    `Done.\nDownloaded: ${r.downloaded}\nSkipped (already had): ${r.skipped}` +
    (r.failed ? `\nFailed: ${r.failed}` : "");
  go.disabled = false;
});
init();
