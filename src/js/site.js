// Print button on recipe pages.
for (const button of document.querySelectorAll("[data-print]")) {
  button.addEventListener("click", () => window.print());
}

// Search box on the All Recipes page: hides the tiles that don't match.
const searchInput = document.querySelector("[data-search-input]");
if (searchInput) {
  const cards = [...document.querySelectorAll("[data-search-list] [data-search]")];
  const emptyMessage = document.querySelector("[data-search-empty]");
  searchInput.addEventListener("input", () => {
    const words = searchInput.value.toLowerCase().split(/\s+/).filter(Boolean);
    let visibleCount = 0;
    for (const card of cards) {
      const matches = words.every((word) => card.dataset.search.includes(word));
      card.hidden = !matches;
      if (matches) {
        visibleCount += 1;
      }
    }
    emptyMessage.hidden = visibleCount > 0;
  });
}

// Cure calculator: each row is a percentage of the meat weight.
for (const calculator of document.querySelectorAll("[data-calculator]")) {
  const weightInput = calculator.querySelector("[data-weight]");
  const rows = [...calculator.querySelectorAll("[data-percent]")];
  const totalCell = calculator.querySelector("[data-total]");
  const totalPercentCell = calculator.querySelector("[data-total-percent]");
  const formatGrams = (grams) => `${parseFloat(grams.toFixed(2))} g`;

  const totalPercent = rows.reduce((sum, row) => sum + Number(row.dataset.percent), 0);
  totalPercentCell.textContent = `${parseFloat(totalPercent.toFixed(2))}%`;

  weightInput.addEventListener("input", () => {
    const weight = parseFloat(weightInput.value);
    const hasWeight = weight > 0;
    let total = 0;
    for (const row of rows) {
      const grams = hasWeight ? parseFloat(((weight * Number(row.dataset.percent)) / 100).toFixed(2)) : 0;
      total += grams;
      row.querySelector("[data-amount]").textContent = hasWeight ? formatGrams(grams) : "–";
    }
    totalCell.textContent = hasWeight ? formatGrams(total) : "–";
  });
}
