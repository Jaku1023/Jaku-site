const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)",
).matches;

// Scroll reveal
const revealElements = document.querySelectorAll("[data-reveal]");

if (reduceMotion) {
  revealElements.forEach((element) => {
    element.classList.add("is-visible");
  });
} else {
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -45px 0px",
    },
  );

  revealElements.forEach((element) => {
    revealObserver.observe(element);
  });
}

// Timeline scroll animation
const timeline = document.querySelector(".timeline");
const timelineItems = document.querySelectorAll(".timeline-item");

if (timeline && timelineItems.length > 0) {
  const timelineObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        timelineItems.forEach((item) => {
          item.classList.remove("is-active");
        });

        entry.target.classList.add("is-active");
      });
    },
    {
      rootMargin: "-40% 0px -45% 0px",
      threshold: 0,
    },
  );

  timelineItems.forEach((item) => {
    timelineObserver.observe(item);
  });

  // Reduced motionの場合はラインを最初から表示
  if (reduceMotion) {
    timeline.style.setProperty("--timeline-scale", "1");
  } else {
    let ticking = false;

    const updateTimeline = () => {
      const rect = timeline.getBoundingClientRect();
      const viewportHeight = window.innerHeight;

      const start = viewportHeight * 0.65;
      const end = -rect.height + viewportHeight * 0.35;
      const progress = (start - rect.top) / (start - end);

      const normalizedProgress = Math.max(0, Math.min(1, progress));

      timeline.style.setProperty(
        "--timeline-scale",
        String(normalizedProgress),
      );

      ticking = false;
    };

    const requestUpdate = () => {
      if (ticking) return;

      window.requestAnimationFrame(updateTimeline);
      ticking = true;
    };

    window.addEventListener("scroll", requestUpdate, {
      passive: true,
    });

    window.addEventListener("resize", requestUpdate);

    updateTimeline();
  }
}
// Sidebar active section
const sidebarLinks = document.querySelectorAll(".sidebar-link");

const sidebarSections = [...sidebarLinks]
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if (sidebarSections.length > 0) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visibleSections.length === 0) return;

      const activeId = visibleSections[0].target.id;

      sidebarLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${activeId}`;

        link.classList.toggle("is-active", isActive);

        if (isActive) {
          link.setAttribute("aria-current", "location");
          link.scrollIntoView({
            behavior: reduceMotion ? "instant" : "smooth",
            block: "nearest",
            inline: "nearest",
          });
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    {
      rootMargin: "-25% 0px -60% 0px",
      threshold: [0, 0.2, 0.5, 0.8],
    },
  );

  sidebarSections.forEach((section) => {
    sectionObserver.observe(section);
  });
}

// Hide sidebar when footer appears
const aboutSidebar = document.querySelector(".about-sidebar");
const siteFooter = document.querySelector(".site-footer");

if (aboutSidebar && siteFooter) {
  const footerObserver = new IntersectionObserver(
    ([entry]) => {
      aboutSidebar.classList.toggle("is-footer-visible", entry.isIntersecting);
    },
    {
      root: null,
      threshold: 0,
    },
  );

  footerObserver.observe(siteFooter);
}
