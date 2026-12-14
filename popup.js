const DEFAULTS = {
  enabled: true,
  columnWidthPct: 70,
  fontSize: 15,
  enhancedRead: true,
  hideFloating: true,
  lang: "en",
};

const I18N = {
  en: {
    pageTitle: "MiniX Settings",
    subtitle: "Clean X Reader",
    langButton: "中文",
    langTitle: "切换到中文",
    feedWidth: "Feed Width",
    widthCompact: "Compact 60%",
    widthDefault: "Default 70%",
    widthWide: "Wide 75%",
    fontSize: "Post Font Size",
    fontNativeValue: "15px (Native)",
    fontNative: "Native 15",
    fontComfy: "Comfy 16",
    fontLarge: "Large 18",
    enhancedRead: "Reading Typography",
    enhancedReadHint: "Slightly increase line height & spacing",
    hideFloating: "Hide Floating Buttons",
    hideFloatingHint: "Hide bottom-right Search / Grok / Chat",
  },
  zh: {
    pageTitle: "MiniX 设置",
    subtitle: "X 极简阅读增强",
    langButton: "EN",
    langTitle: "Switch to English",
    feedWidth: "正文栏占比",
    widthCompact: "紧凑 60%",
    widthDefault: "默认 70%",
    widthWide: "超宽 75%",
    fontSize: "正文字号",
    fontNativeValue: "15px (原生)",
    fontNative: "原生 15",
    fontComfy: "舒适 16",
    fontLarge: "大号 18",
    enhancedRead: "优化阅读排版",
    enhancedReadHint: "适当增加正文行距与字距",
    hideFloating: "隐藏右下角悬浮按钮",
    hideFloatingHint: "隐藏 Search / Grok / Chat 悬浮按钮",
  },
};

const enabledToggle = document.getElementById("enabledToggle");
const langToggle = document.getElementById("langToggle");
const controlsSection = document.getElementById("controlsSection");
const widthSlider = document.getElementById("widthSlider");
const widthValue = document.getElementById("widthValue");
const fontSizeSlider = document.getElementById("fontSizeSlider");
const fontSizeValue = document.getElementById("fontSizeValue");
const enhancedReadToggle = document.getElementById("enhancedReadToggle");
const hideFloatingToggle = document.getElementById("hideFloatingToggle");
const widthPresetButtons = Array.from(document.querySelectorAll(".preset-btn[data-width-pct]"));
const fontPresetButtons = Array.from(document.querySelectorAll(".preset-btn[data-font-size]"));
const i18nElements = Array.from(document.querySelectorAll("[data-i18n]"));

let currentLang = DEFAULTS.lang;

function formatFontSize(fontSize) {
  const dict = I18N[currentLang] || I18N.en;
  return fontSize === 15 ? dict.fontNativeValue : `${fontSize}px`;
}

function applyLanguage(lang) {
  currentLang = lang === "zh" ? "zh" : "en";
  const dict = I18N[currentLang];

  document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
  document.title = dict.pageTitle;
  langToggle.textContent = dict.langButton;
  langToggle.title = dict.langTitle;

  i18nElements.forEach((el) => {
    const key = el.dataset.i18n;
    if (dict[key]) {
      el.textContent = dict[key];
    }
  });

  fontSizeValue.textContent = formatFontSize(Number(fontSizeSlider.value) || DEFAULTS.fontSize);
}

function render(prefs) {
  const enabled = prefs.enabled !== false;
  const widthPct = Math.min(76, Math.max(50, Number(prefs.columnWidthPct) || DEFAULTS.columnWidthPct));
  const fontSize = Number(prefs.fontSize) || DEFAULTS.fontSize;

  enabledToggle.checked = enabled;
  controlsSection.classList.toggle("disabled", !enabled);

  widthSlider.value = String(widthPct);
  widthValue.textContent = `${widthPct}%`;

  widthPresetButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.widthPct) === widthPct);
  });

  fontSizeSlider.value = String(fontSize);
  fontPresetButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.fontSize) === fontSize);
  });

  enhancedReadToggle.checked = prefs.enhancedRead !== false;
  hideFloatingToggle.checked = Boolean(prefs.hideFloating);

  applyLanguage(prefs.lang || DEFAULTS.lang);
}

function save(partial) {
  chrome.storage.local.set(partial);
}

chrome.storage.local.get(DEFAULTS, (prefs) => {
  if (chrome.runtime.lastError) return;
  render(prefs);
});

langToggle.addEventListener("click", () => {
  const nextLang = currentLang === "en" ? "zh" : "en";
  applyLanguage(nextLang);
  save({ lang: nextLang });
});

enabledToggle.addEventListener("change", () => {
  const enabled = enabledToggle.checked;
  controlsSection.classList.toggle("disabled", !enabled);
  save({ enabled });
});

widthSlider.addEventListener("input", () => {
  const columnWidthPct = Number(widthSlider.value);
  widthValue.textContent = `${columnWidthPct}%`;
  widthPresetButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.widthPct) === columnWidthPct);
  });
  save({ columnWidthPct });
});

widthPresetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const columnWidthPct = Number(btn.dataset.widthPct);
    widthSlider.value = String(columnWidthPct);
    widthValue.textContent = `${columnWidthPct}%`;
    widthPresetButtons.forEach((b) => b.classList.toggle("active", b === btn));
    save({ columnWidthPct });
  });
});

fontSizeSlider.addEventListener("input", () => {
  const fontSize = Number(fontSizeSlider.value);
  fontSizeValue.textContent = formatFontSize(fontSize);
  fontPresetButtons.forEach((btn) => {
    btn.classList.toggle("active", Number(btn.dataset.fontSize) === fontSize);
  });
  save({ fontSize });
});

fontPresetButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const fontSize = Number(btn.dataset.fontSize);
    fontSizeSlider.value = String(fontSize);
    fontSizeValue.textContent = formatFontSize(fontSize);
    fontPresetButtons.forEach((b) => b.classList.toggle("active", b === btn));
    save({ fontSize });
  });
});

enhancedReadToggle.addEventListener("change", () => {
  save({ enhancedRead: enhancedReadToggle.checked });
});

hideFloatingToggle.addEventListener("change", () => {
  save({ hideFloating: hideFloatingToggle.checked });
});
