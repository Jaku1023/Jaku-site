const openButton = document.querySelector("#sidebar-open");
const sidebar = document.querySelector("#mobile-sidebar");
const overlay = document.querySelector("#sidebar-overlay");
const closeButton = document.querySelector("#sidebar-close");

if (openButton && sidebar && overlay && closeButton) {
  const desktopQuery = window.matchMedia("(min-width: 1101px)");

  let isOpen = false;
  let previousFocus = null;

  const openSidebar = () => {
    if (isOpen || desktopQuery.matches) return;

    isOpen = true;
    previousFocus = document.activeElement;

    sidebar.inert = false;
    sidebar.setAttribute("aria-hidden", "false");
    overlay.setAttribute("aria-hidden", "false");

    document.body.classList.add("sidebar-open");

    openButton.setAttribute("aria-expanded", "true");
    openButton.setAttribute("aria-label", "メニューを閉じる");

    requestAnimationFrame(() => closeButton.focus());
  };

  const closeSidebar = () => {
    if (!isOpen) return;

    isOpen = false;

    document.body.classList.remove("sidebar-open");

    openButton.setAttribute("aria-expanded", "false");
    openButton.setAttribute("aria-label", "メニューを開く");

    sidebar.setAttribute("aria-hidden", "true");
    overlay.setAttribute("aria-hidden", "true");
    sidebar.inert = true;

    if (previousFocus instanceof HTMLElement && previousFocus.isConnected) {
      previousFocus.focus();
    }
  };

  openButton.addEventListener("click", openSidebar);
  closeButton.addEventListener("click", closeSidebar);
  overlay.addEventListener("click", closeSidebar);

  sidebar.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeSidebar);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) {
      closeSidebar();
    }
  });

  desktopQuery.addEventListener("change", (event) => {
    if (event.matches) closeSidebar();
  });
}
