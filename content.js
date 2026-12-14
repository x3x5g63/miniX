(() => {
  const DEFAULTS = {
    enabled: true,
    columnWidthPct: 70,
    fontSize: 15,
    enhancedRead: true,
    hideFloating: true,
  };

  function applySettings(prefs) {
    const root = document.documentElement;
    if (!root) return;

    const enabled = prefs.enabled !== false;
    const widthPct = Math.min(76, Math.max(50, Number(prefs.columnWidthPct) || DEFAULTS.columnWidthPct));
    const fontSize = Number(prefs.fontSize) || DEFAULTS.fontSize;
    const enhancedRead = prefs.enhancedRead !== false;
    const hideFloating = Boolean(prefs.hideFloating);

    root.setAttribute("data-minix", enabled ? "enabled" : "disabled");
    root.setAttribute("data-minix-read", enhancedRead ? "enhanced" : "default");
    root.setAttribute("data-minix-font", fontSize === 15 ? "native" : "custom");
    root.setAttribute("data-minix-hide-floating", hideFloating ? "true" : "false");
    root.style.setProperty("--minix-width-pct", String(widthPct));
    root.style.setProperty("--minix-font-size", `${fontSize}px`);
  }

  // Apply defaults synchronously at document_start to prevent any initial layout jump
  applySettings(DEFAULTS);

  if (typeof chrome !== "undefined" && chrome.storage?.local) {
    chrome.storage.local.get(DEFAULTS, (prefs) => {
      if (chrome.runtime.lastError) return;
      applySettings(prefs);
    });

    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return;
      chrome.storage.local.get(DEFAULTS, (prefs) => {
        if (chrome.runtime.lastError) return;
        applySettings(prefs);
      });
    });
  }

  function syncTheme() {
    if (!document.body) return;
    const bg = getComputedStyle(document.body).backgroundColor;
    let theme = "light";
    if (bg === "rgb(0, 0, 0)") {
      theme = "dark";
    } else if (bg === "rgb(21, 32, 43)") {
      theme = "dim";
    }
    document.documentElement.setAttribute("data-minix-theme", theme);
  }

  function mountSearchWidget() {
    if (!document.body) return;
    document.getElementById("minix-search-widget")?.remove();

    const widget = document.createElement("div");
    widget.id = "minix-search-widget";

    const trigger = document.createElement("button");
    trigger.id = "minix-search-trigger";
    trigger.type = "button";
    trigger.title = "搜索 X (Search)";
    trigger.setAttribute("aria-label", "搜索 X");
    trigger.innerHTML =
      '<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true"><path d="M10.25 3.75c-3.59 0-6.5 2.91-6.5 6.5s2.91 6.5 6.5 6.5c1.795 0 3.419-.726 4.596-1.904 1.178-1.177 1.904-2.801 1.904-4.596 0-3.59-2.91-6.5-6.5-6.5zm-8.5 6.5c0-4.694 3.806-8.5 8.5-8.5s8.5 3.806 8.5 8.5c0 1.986-.682 3.815-1.824 5.262l4.781 4.781-1.414 1.414-4.781-4.781c-1.447 1.142-3.276 1.824-5.262 1.824-4.694 0-8.5-3.806-8.5-8.5z"></path></svg>';

    const form = document.createElement("form");
    form.id = "minix-search-form";

    const input = document.createElement("input");
    input.id = "minix-search-input";
    input.type = "search";
    input.placeholder = "Search X...";
    input.autocomplete = "off";
    input.spellcheck = false;

    form.appendChild(input);
    widget.appendChild(trigger);
    widget.appendChild(form);
    document.body.appendChild(widget);

    function alignWithFloatingButtons() {
      const hideFloating =
        document.documentElement.getAttribute("data-minix-hide-floating") === "true";
      if (hideFloating) {
        widget.style.bottom = "";
        widget.style.right = "";
        trigger.style.width = "";
        trigger.style.height = "";
        trigger.style.borderRadius = "";
        return;
      }

      const candidates = document.querySelectorAll(
        'button[aria-label="Expand Grok"], button[aria-label="Chat"], [data-testid="GrokDrawer"] button, [data-testid="DMDrawer"] button'
      );
      let topButton = null;
      let topRect = null;

      candidates.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (
          rect.width >= 36 &&
          rect.width <= 72 &&
          rect.height >= 36 &&
          rect.height <= 72 &&
          rect.right > window.innerWidth - 120 &&
          rect.bottom > window.innerHeight - 260
        ) {
          if (!topRect || rect.top < topRect.top) {
            topRect = rect;
            topButton = el;
          }
        }
      });

      if (topButton && topRect) {
        const cs = getComputedStyle(topButton);
        const rightGap = Math.max(8, Math.round(window.innerWidth - topRect.right));
        const bottomPos = Math.round(window.innerHeight - topRect.top + 12);
        widget.style.right = `${rightGap}px`;
        widget.style.bottom = `${bottomPos}px`;
        trigger.style.width = `${Math.round(topRect.width)}px`;
        trigger.style.height = `${Math.round(topRect.height)}px`;
        if (cs.borderRadius && cs.borderRadius !== "0px") {
          trigger.style.borderRadius = cs.borderRadius;
        }
        return true;
      }
      return false;
    }

    let alignRaf = 0;
    function scheduleAlign() {
      if (alignRaf) return;
      alignRaf = requestAnimationFrame(() => {
        alignRaf = 0;
        alignWithFloatingButtons();
      });
    }

    function closeSearch() {
      widget.classList.remove("open");
    }

    trigger.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const nativeInput = document.querySelector(
        '[data-testid="primaryColumn"] [data-testid="SearchBox_Search_Input"], main [data-testid="SearchBox_Search_Input"]'
      );
      const isNativeVisible =
        nativeInput &&
        nativeInput.offsetParent !== null &&
        nativeInput.getBoundingClientRect().width > 0;
      if (isNativeVisible) {
        nativeInput.focus();
        nativeInput.select();
        return;
      }

      const isOpen = widget.classList.toggle("open");
      if (isOpen) {
        syncTheme();
        input.focus();
        input.select();
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) {
        closeSearch();
        return;
      }
      closeSearch();
      window.location.href = `${window.location.origin}/search?q=${encodeURIComponent(q)}&src=typed_query`;
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeSearch();
      }
    });

    document.addEventListener("click", (e) => {
      if (widget.classList.contains("open") && !widget.contains(e.target)) {
        closeSearch();
      }
    });

    syncTheme();
    if (!alignWithFloatingButtons()) {
      [300, 1000, 2500].forEach((delay) => setTimeout(scheduleAlign, delay));
    }
    window.addEventListener("resize", scheduleAlign, { passive: true });
    const themeObserver = new MutationObserver(syncTheme);
    themeObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["style"],
    });
    const attrObserver = new MutationObserver(scheduleAlign);
    attrObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-minix-hide-floating"],
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountSearchWidget, { once: true });
  } else {
    mountSearchWidget();
  }
})();
