const publicationList = document.querySelector("#publications");
publicationList.addEventListener("click", async event => {
  const button = event.target.closest(".copy-bib");
  if (!button) return;
  const citation = button.closest(".detail-content").querySelector("code");
  try {
    await navigator.clipboard.writeText(citation.textContent);
    button.textContent = "Copied!";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(citation);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    let copied = false;
    try { copied = document.execCommand("copy"); } catch { /* Keep citation selected. */ }
    if (copied) selection.removeAllRanges();
    button.textContent = copied ? "Copied!" : "Citation selected · use your copy shortcut";
  }
  window.setTimeout(() => { button.textContent = "Copy BibTeX"; }, 3000);
});

const fullList = document.querySelector("#full-list");
const revealPaper = () => {
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (!target || !fullList.contains(target) || target === fullList) return;
  fullList.open = true;
  target.scrollIntoView();
};
window.addEventListener("hashchange", revealPaper);
revealPaper();
