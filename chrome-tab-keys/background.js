async function switchTab(step) {
  const tabs = await chrome.tabs.query({ currentWindow: true });
  if (tabs.length < 2) return;
  tabs.sort((a, b) => a.index - b.index);
  const i = tabs.findIndex((t) => t.active);
  const target = tabs[(i + step + tabs.length) % tabs.length];
  await chrome.tabs.update(target.id, { active: true });
}

// Runs inside the page: scroll one "page" (87.5% of the viewport height).
function scrollPage(dir) {
  const canScroll = (el) =>
    el && el.scrollHeight > el.clientHeight + 1 &&
    /(auto|scroll)/.test(getComputedStyle(el).overflowY || "");
  let el = document.scrollingElement;
  if (!(el && el.scrollHeight > el.clientHeight + 1)) {
    // App-style pages scroll an inner container; find it under the viewport centre.
    el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
    while (el && !canScroll(el)) el = el.parentElement;
  }
  const amount = (el === document.scrollingElement || !el ? innerHeight : el.clientHeight) * 0.875 * dir;
  (el || window).scrollBy({ top: amount, behavior: "smooth" });
}

chrome.commands.onCommand.addListener(async (command, tab) => {
  if (command === "next-tab") return switchTab(1);
  if (command === "prev-tab") return switchTab(-1);
  const dir = command === "page-down" ? 1 : command === "page-up" ? -1 : 0;
  if (!dir) return;
  if (!tab) [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  try {
    await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: scrollPage, args: [dir] });
  } catch (e) {
    // chrome:// pages, Web Store, PDF viewer etc. can't be scripted
  }
});
