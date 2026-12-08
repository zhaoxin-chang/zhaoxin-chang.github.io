const publicationList = document.querySelector("#publications");
const publicationBrowser = publicationList.querySelector(".publication-browser");

if (publicationBrowser) {
  const overview = publicationBrowser.querySelector(".research-overview");
  const toolbar = publicationBrowser.querySelector(".research-toolbar");
  const areaSelect = toolbar.querySelector("#research-area");
  const count = publicationList.querySelector("#publication-count");
  const results = publicationList.querySelector("#publication-results");
  const papers = Array.from(results.querySelectorAll(".paper"));
  const areaButtons = new Map(Array.from(overview.querySelectorAll("button[data-area]"),
    button => [button.dataset.area, button]));
  const prefix = "publications-";

  function showCurrentView(moveFocus) {
    const fragment = window.location.hash.slice(1);
    const paper = papers.find(entry => entry.id === fragment);
    const slug = fragment.startsWith(prefix) ? fragment.slice(prefix.length) : "";
    const area = paper ? paper.dataset.area : slug;
    const showingResults = areaButtons.has(area);
    const previousArea = areaSelect.value;
    const wasShowingResults = !toolbar.hidden;

    overview.hidden = showingResults;
    toolbar.hidden = !showingResults;
    results.hidden = !showingResults;

    if (showingResults) {
      areaSelect.value = area;
      let total = 0;
      for (const entry of papers) {
        entry.hidden = area !== "all" && entry.dataset.area !== area;
        if (!entry.hidden) total++;
      }
      count.textContent = total + (total === 1 ? " publication" : " publications");
      if (moveFocus && !paper) areaSelect.focus({ preventScroll: true });
      (paper || publicationList).scrollIntoView();
    } else {
      count.textContent = "";
      if (moveFocus && wasShowingResults && fragment === "publications") {
        areaButtons.get(previousArea)?.focus({ preventScroll: true });
      }
      // Collapsing results can move a section reached by a regular page link.
      if (wasShowingResults && fragment) document.getElementById(fragment)?.scrollIntoView();
    }
  }

  for (const [area, button] of areaButtons) {
    button.addEventListener("click", () => { window.location.hash = prefix + area; });
  }
  areaSelect.addEventListener("change", () => { window.location.hash = prefix + areaSelect.value; });
  toolbar.querySelector(".overview-back").addEventListener("click", () => {
    window.location.hash = "publications";
  });
  window.addEventListener("hashchange", () => showCurrentView(true));
  publicationBrowser.hidden = false;
  showCurrentView(false);
}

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
