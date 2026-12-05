const categoryFilter = document.querySelector("#news-category");
const monthFilter = document.querySelector("#news-month");
const searchInput = document.querySelector("#news-search");
const resetButton = document.querySelector("#news-reset");
const resultText = document.querySelector("#news-result");
const emptyMessage = document.querySelector("#news-empty");

const cards = Array.from(document.querySelectorAll(".news-card"));

// 安全に文字列を取得する
function getString(value) {
  return typeof value === "string" ? value : "";
}

// ニュースを絞り込む
function filterNews() {
  const category = getString(categoryFilter?.value) || "all";
  const month = getString(monthFilter?.value) || "all";

  const keyword = getString(searchInput?.value).trim().toLowerCase();

  let visibleCount = 0;

  cards.forEach((card) => {
    const cardCategory = getString(card.dataset.category);
    const cardMonth = getString(card.dataset.month);
    const cardSearch = getString(card.dataset.search).toLowerCase();

    const matchesCategory = category === "all" || cardCategory === category;

    const matchesMonth = month === "all" || cardMonth === month;

    const matchesKeyword = cardSearch.includes(keyword);

    const isVisible = matchesCategory && matchesMonth && matchesKeyword;

    card.hidden = !isVisible;

    if (isVisible) {
      visibleCount++;
    }
  });

  // 検索結果の件数
  if (resultText) {
    resultText.textContent = `${visibleCount} 件 / 全 ${cards.length} 件`;
  }

  // 該当するニュースがない場合
  if (emptyMessage) {
    emptyMessage.hidden = visibleCount !== 0;
  }
}

// イベント登録
categoryFilter?.addEventListener("change", filterNews);
monthFilter?.addEventListener("change", filterNews);
searchInput?.addEventListener("input", filterNews);

// リセット
resetButton?.addEventListener("click", () => {
  if (categoryFilter) categoryFilter.value = "all";
  if (monthFilter) monthFilter.value = "all";
  if (searchInput) searchInput.value = "";

  filterNews();
});

// 初期表示
filterNews();
