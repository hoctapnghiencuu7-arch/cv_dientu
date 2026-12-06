(function () {
  "use strict";

  const STORAGE_KEY = "baolam_portfolio_lang";
  const DEFAULT_LANG = "vi";

  let currentLang = DEFAULT_LANG;
  let activeProjectKey = null;
  let activeMediaIndex = 0;
  let lastTriggerButton = null;

  const elements = {
    langButtons: document.querySelectorAll(".lang-btn"),
    navLinks: document.querySelectorAll(".nav-link"),
    mobileNavLinks: document.querySelectorAll(".mobile-nav-link"),
    sections: document.querySelectorAll("main > section[id]"),
    menuToggle: document.getElementById("menu-toggle"),
    mobileMenu: document.getElementById("mobile-menu"),
    detailButtons: document.querySelectorAll(".btn-detail[data-project]"),
    modal: document.getElementById("project-modal"),
    modalDialog: document.querySelector(".modal-dialog"),
    modalCloseBtn: document.getElementById("modal-close-btn"),
    modalCategory: document.getElementById("modal-project-category"),
    modalTitle: document.getElementById("modal-project-title"),
    modalMediaViewport: document.getElementById("modal-media-viewport"),
    modalMediaTabs: document.getElementById("modal-media-tabs"),
    modalMediaCaption: document.getElementById("modal-media-caption"),
    modalTechTags: document.getElementById("modal-tech-tags"),
    modalOverview: document.getElementById("modal-overview"),
    modalMechanismHeading: document.getElementById("modal-mechanism-heading"),
    modalMechanism: document.getElementById("modal-mechanism"),
    modalProcess: document.getElementById("modal-process"),
    modalVerified: document.getElementById("modal-verified"),
    emailSlot: document.getElementById("contact-email-slot"),
    githubSlot: document.getElementById("contact-github-slot"),
    standaloneHeaderLink: document.getElementById("standalone-header-link"),
    standaloneFooterLink: document.getElementById("standalone-footer-link")
  };

  function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : null), obj);
  }

  function safeStorageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeStorageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Ignore storage errors inside restricted iframes (e.g. Google Sites)
    }
  }

  function getDict() {
    const translations = window.TRANSLATIONS || {};
    return translations[currentLang] || translations[DEFAULT_LANG];
  }

  function applyTranslations() {
    const dict = getDict();
    if (!dict) return;

    document.documentElement.lang = currentLang;
    if (dict.meta && dict.meta.title) {
      document.title = dict.meta.title;
    }

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const text = getNestedValue(dict, key);
      if (typeof text === "string") {
        el.textContent = text;
      }
    });

    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      const pairs = el.getAttribute("data-i18n-attr").split(",");
      pairs.forEach((pair) => {
        const parts = pair.split(":");
        if (parts.length !== 2) return;
        const attr = parts[0].trim();
        const key = parts[1].trim();
        const value = getNestedValue(dict, key);
        if (typeof value === "string") {
          el.setAttribute(attr, value);
        }
      });
    });

    elements.langButtons.forEach((btn) => {
      const isActive = btn.getAttribute("data-lang") === currentLang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    updateMenuAriaLabel();
    renderContactSlots();
    configureStandaloneLinks();

    if (activeProjectKey && !elements.modal.hidden) {
      renderModalContent(activeProjectKey, activeMediaIndex);
    }
  }

  function setLanguage(lang) {
    if (!window.TRANSLATIONS || !window.TRANSLATIONS[lang]) return;
    currentLang = lang;
    safeStorageSet(STORAGE_KEY, lang);
    applyTranslations();
  }

  function updateMenuAriaLabel() {
    if (!elements.menuToggle || !elements.mobileMenu) return;
    const dict = getDict();
    const isOpen = !elements.mobileMenu.hidden;
    const label = isOpen ? dict.a11y.closeMenu : dict.a11y.openMenu;
    elements.menuToggle.setAttribute("aria-label", label);
  }

  function setMobileMenuOpen(open) {
    if (!elements.menuToggle || !elements.mobileMenu) return;
    elements.mobileMenu.hidden = !open;
    elements.menuToggle.setAttribute("aria-expanded", String(open));
    updateMenuAriaLabel();
  }

  function setActiveNavSection(sectionId) {
    const updateLinks = (links) => {
      links.forEach((link) => {
        const matches = link.getAttribute("data-section") === sectionId;
        link.classList.toggle("is-active", matches);
      });
    };
    updateLinks(elements.navLinks);
    updateLinks(elements.mobileNavLinks);
  }

  function setupSectionObserver() {
    if (!("IntersectionObserver" in window) || !elements.sections.length) return;

    const visibleRatios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibleRatios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        });

        let bestId = null;
        let bestRatio = 0;
        visibleRatios.forEach((ratio, id) => {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        });

        if (bestId) {
          setActiveNavSection(bestId);
        }
      },
      {
        rootMargin: "-20% 0px -45% 0px",
        threshold: [0, 0.15, 0.35, 0.6]
      }
    );

    elements.sections.forEach((section) => observer.observe(section));
  }

  function setupRevealObserver() {
    const revealEls = document.querySelectorAll(".reveal");
    if (!revealEls.length) return;

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealEls.forEach((el) => observer.observe(el));
  }

  function renderContactSlots() {
    const config = window.PORTFOLIO_CONFIG || {};
    const dict = getDict();
    const email = (config.email || "").trim();
    const githubUrl = (config.githubUrl || "").trim();

    if (elements.emailSlot) {
      elements.emailSlot.innerHTML = "";
      if (email) {
        const valueEl = document.createElement("p");
        valueEl.className = "contact-value";
        valueEl.textContent = email;

        const actions = document.createElement("div");
        actions.className = "contact-actions";

        const mailLink = document.createElement("a");
        mailLink.className = "btn-contact";
        mailLink.href = "mailto:" + email;
        mailLink.textContent = dict.contact.sendEmail;

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "btn-contact btn-contact--ghost";
        copyBtn.textContent = dict.contact.copyEmail;
        copyBtn.addEventListener("click", () => {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(() => {
              copyBtn.textContent = dict.contact.copiedEmail;
              window.setTimeout(() => {
                copyBtn.textContent = getDict().contact.copyEmail;
              }, 1800);
            }).catch(() => {});
          }
        });

        actions.append(mailLink, copyBtn);
        elements.emailSlot.append(valueEl, actions);
      } else {
        const placeholder = document.createElement("p");
        placeholder.className = "contact-placeholder";
        placeholder.textContent = dict.contact.notConfigured;
        elements.emailSlot.append(placeholder);
      }
    }

    if (elements.githubSlot) {
      elements.githubSlot.innerHTML = "";
      if (githubUrl) {
        const valueEl = document.createElement("p");
        valueEl.className = "contact-value";
        valueEl.textContent = githubUrl.replace(/^https?:\/\//i, "");

        const actions = document.createElement("div");
        actions.className = "contact-actions";

        const ghLink = document.createElement("a");
        ghLink.className = "btn-contact";
        ghLink.href = githubUrl;
        ghLink.target = "_blank";
        ghLink.rel = "noopener noreferrer";
        ghLink.textContent = dict.contact.openGithub;

        actions.append(ghLink);
        elements.githubSlot.append(valueEl, actions);
      } else {
        const placeholder = document.createElement("p");
        placeholder.className = "contact-placeholder";
        placeholder.textContent = dict.contact.notConfigured;
        elements.githubSlot.append(placeholder);
      }
    }
  }

  function configureStandaloneLinks() {
    const config = window.PORTFOLIO_CONFIG || {};
    const configuredUrl = (config.standaloneUrl || "").trim();
    let isEmbedded = false;
    try {
      isEmbedded = window.self !== window.top;
    } catch (_) {
      isEmbedded = true;
    }

    const currentHttpUrl =
      window.location && /^https?:$/i.test(window.location.protocol) ? window.location.href : "";
    const targetUrl = configuredUrl || (isEmbedded ? currentHttpUrl : "");
    const shouldShow = Boolean(targetUrl);

    [elements.standaloneHeaderLink, elements.standaloneFooterLink].forEach((link) => {
      if (!link) return;
      if (shouldShow) {
        link.href = targetUrl;
        link.classList.remove("is-hidden");
      } else {
        link.classList.add("is-hidden");
      }
    });
  }

  function pauseModalVideos() {
    if (!elements.modalMediaViewport) return;
    elements.modalMediaViewport.querySelectorAll("video").forEach((vid) => {
      vid.pause();
    });
  }

  function renderModalMedia(project, mediaIndex) {
    pauseModalVideos();
    const mediaList = project.media || [];
    const safeIndex = mediaIndex >= 0 && mediaIndex < mediaList.length ? mediaIndex : 0;
    activeMediaIndex = safeIndex;
    const item = mediaList[safeIndex];

    elements.modalMediaViewport.innerHTML = "";
    elements.modalMediaTabs.innerHTML = "";
    elements.modalMediaCaption.textContent = item ? item.caption : "";

    if (item) {
      if (item.type === "video") {
        const video = document.createElement("video");
        video.src = item.src;
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.setAttribute("aria-label", item.caption || project.title);
        elements.modalMediaViewport.appendChild(video);
      } else {
        const img = document.createElement("img");
        img.src = item.src;
        img.alt = item.caption || project.title;
        elements.modalMediaViewport.appendChild(img);
      }
    }

    if (mediaList.length > 1) {
      elements.modalMediaTabs.hidden = false;
      mediaList.forEach((mediaItem, idx) => {
        const tabBtn = document.createElement("button");
        tabBtn.type = "button";
        tabBtn.className = "media-tab-btn" + (idx === safeIndex ? " is-active" : "");
        tabBtn.setAttribute("role", "tab");
        tabBtn.setAttribute("aria-selected", String(idx === safeIndex));
        tabBtn.textContent = mediaItem.label;
        tabBtn.addEventListener("click", () => renderModalMedia(project, idx));
        elements.modalMediaTabs.appendChild(tabBtn);
      });
    } else {
      elements.modalMediaTabs.hidden = true;
    }
  }

  function renderList(container, items) {
    container.innerHTML = "";
    (items || []).forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      container.appendChild(li);
    });
  }

  function renderModalContent(projectKey, mediaIndex) {
    const dict = getDict();
    const project = dict && dict.projects ? dict.projects[projectKey] : null;
    if (!project) return;

    elements.modalCategory.textContent = project.category;
    elements.modalTitle.textContent = project.title;
    elements.modalOverview.textContent = project.overview;
    elements.modalMechanismHeading.textContent = project.mechanismHeading;
    elements.modalMechanism.textContent = project.mechanism;

    renderList(elements.modalTechTags, project.tags);
    renderList(elements.modalProcess, project.process);
    renderList(elements.modalVerified, project.verified);
    renderModalMedia(project, mediaIndex);
  }

  function openProjectModal(projectKey, triggerBtn) {
    activeProjectKey = projectKey;
    activeMediaIndex = 0;
    lastTriggerButton = triggerBtn || document.activeElement;

    renderModalContent(projectKey, 0);

    elements.modal.hidden = false;
    document.body.classList.add("modal-open");
    elements.modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (elements.modal.hidden) return;
    pauseModalVideos();
    elements.modal.hidden = true;
    document.body.classList.remove("modal-open");
    activeProjectKey = null;

    if (lastTriggerButton && typeof lastTriggerButton.focus === "function") {
      lastTriggerButton.focus();
    }
  }

  function trapModalFocus(event) {
    if (elements.modal.hidden || event.key !== "Tab") return;
    const focusable = elements.modalDialog.querySelectorAll(
      'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function bindEvents() {
    elements.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setLanguage(btn.getAttribute("data-lang"));
      });
    });

    if (elements.menuToggle) {
      elements.menuToggle.addEventListener("click", () => {
        const isOpen = !elements.mobileMenu.hidden;
        setMobileMenuOpen(!isOpen);
      });
    }

    elements.mobileNavLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMobileMenuOpen(false);
      });
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 860 && elements.mobileMenu && !elements.mobileMenu.hidden) {
        setMobileMenuOpen(false);
      }
    });

    elements.detailButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const projectKey = btn.getAttribute("data-project");
        openProjectModal(projectKey, btn);
      });
    });

    if (elements.modalCloseBtn) {
      elements.modalCloseBtn.addEventListener("click", closeProjectModal);
    }

    if (elements.modal) {
      elements.modal.addEventListener("click", (event) => {
        if (event.target === elements.modal) {
          closeProjectModal();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (!elements.modal.hidden) {
          closeProjectModal();
        } else if (elements.mobileMenu && !elements.mobileMenu.hidden) {
          setMobileMenuOpen(false);
          elements.menuToggle.focus();
        }
      }
      trapModalFocus(event);
    });
  }

  function init() {
    const savedLang = safeStorageGet(STORAGE_KEY);
    if (savedLang && window.TRANSLATIONS && window.TRANSLATIONS[savedLang]) {
      currentLang = savedLang;
    }

    bindEvents();
    applyTranslations();
    setupSectionObserver();
    setupRevealObserver();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
