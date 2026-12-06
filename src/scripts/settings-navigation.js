const navigationItems = document.querySelectorAll("[data-settings-target]");

const settingsPanels = document.querySelectorAll("[data-settings-panel]");

const profileForm = document.querySelector("#profile-form");

function showSettingsPanel(target) {
  // ログインが必要な画面へのアクセスを制限
  const requiresLogin = ["security", "danger"];

  if (requiresLogin.includes(target) && profileForm?.hidden) {
    target = "general";
  }

  // パネルの表示を切り替える
  settingsPanels.forEach((panel) => {
    const isActive = panel.dataset.settingsPanel === target;
    panel.hidden = !isActive;
  });

  // メニューの選択状態を更新
  navigationItems.forEach((item) => {
    const isActive = item.dataset.settingsTarget === target;

    item.classList.toggle("is-active", isActive);
    item.setAttribute("aria-selected", String(isActive));
  });
}

// メニュークリック
navigationItems.forEach((item) => {
  item.addEventListener("click", () => {
    showSettingsPanel(item.dataset.settingsTarget);
  });
});

// 初期表示
showSettingsPanel("general");

// ログアウトなどでプロフィールフォームが非表示になった場合、
// セキュリティ・危険な操作から一般画面に戻す
if (profileForm) {
  const observer = new MutationObserver(() => {
    if (profileForm.hidden) {
      const activeItem = document.querySelector(".settings-nav-item.is-active");

      const activeTarget = activeItem?.dataset.settingsTarget;

      if (activeTarget === "security" || activeTarget === "danger") {
        showSettingsPanel("general");
      }
    }
  });

  observer.observe(profileForm, {
    attributes: true,
    attributeFilter: ["hidden"],
  });
}
