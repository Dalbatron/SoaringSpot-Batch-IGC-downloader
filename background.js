chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "download") {
    runDownloads(msg.folder, msg.flights).then(sendResponse);
    return true; // async
  }
});
async function runDownloads(folder, flights) {
  const key = `dl:${folder}`;
  const store = await chrome.storage.local.get(key);
  const done = new Set(store[key] || []);
  let downloaded = 0, skipped = 0, failed = 0;
  for (const f of flights) {
    if (done.has(f.filename)) { skipped++; continue; }
    try {
      await new Promise((resolve, reject) => {
        chrome.downloads.download(
          {
            url: f.url,
            filename: `${folder}/${f.filename}`,
            conflictAction: "uniquify",
            saveAs: false
          },
          id => (chrome.runtime.lastError || id === undefined)
            ? reject(chrome.runtime.lastError)
            : resolve(id)
        );
      });
      done.add(f.filename);
      downloaded++;
    } catch (e) {
      failed++;
    }
    // Rate limit — SoaringSpot throttles aggressive clients
    await new Promise(r => setTimeout(r, 800 + Math.random() * 400));
  }
  await chrome.storage.local.set({ [key]: [...done] });
  return { downloaded, skipped, failed, folder };
}
