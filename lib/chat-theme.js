// Dresses Zoho's chat window in this site's colours and font. The window is a
// same-origin iframe that page CSS cannot reach, so a style sheet is added inside
// it. The launcher and its tooltip are in the page: see app/globals.css.
const STYLE_ID = "uably-chat-theme";
const TOKENS = ["--bg-elev", "--line", "--line-strong", "--ink", "--ink-dim",
  "--blue", "--blue-hi", "--blue-lo", "--glow", "--card", "--sans"];

// Zoho's colour variables, grouped by the value they take here. Many are used as
// background-color, where a gradient is invalid, so gradients are set in RULES.
const ZOHO_VARIABLES = {
  "var(--blue)": ["button-bg-color", "newchat-btn-bg", "call-only-btn-bg", "custom-bg-color", "custom-border-color", "composer-focus-border-color", "tag-active-bg-color"],
  "var(--accent)": ["custom-text-color", "custom-icon-color", "custom-dark-text-color", "custom-dark-icon-color",
    "common-link-color", "common-link-custom-color", "custom-blue-color", "primary-blue"],
  "var(--bg-elev)": ["primary-bg-color", "primary-bg1-color", "primary-bg2-color", "dialog-cont-bg-color", "drivenbysiq-bg",
    "widget-footer-bg-color", "voice-note-cont-bg", "bg-color-fc", "editor-bg-color"],
  "var(--raised)": ["agent-bubble-bg-color", "input-bg-color", "input-focus-bg-color",
    "dropdown-cont-bg-color", "more-option-menu-bg", "message-action-bg", "tag-bg-color", "widget-slot-bg-color",
    "attach-tile-bg", "inner-popup-close-bg", "cancel-button-bg", "download-icon-bg", "resource-feedback-cont-bg",
    "banner-bg", "newmessage-bg-color", "feedback-header-bg-color", "color-warm-bg", "call-head-icon-bg-color",
    "dropdown-footer-btn-bg-color", "screenshare-prompt-note", "dialog-hdr-bg-color"],
  "var(--hover)": ["listitem-hover-bg-color", "homelist-hover-bg-color", "composer-icon-hover-bg-color",
    "options-hover-bg-color", "dropdown-listdiv-bg-hover", "dropdown-listdiv-sel-bg",
    "traditional-dropdown-bg-hover", "tab-footer-focus-bg-color", "cancel-button-hover-bg-color", "grdient-hover-bg",
    "filter-bg-color", "arrow-bg-color", "arrow-hover-bg-color", "carousal-arrow-bg-color", "calendar-range-bg-color",
    "bg-color-e"],
  "var(--line)": ["border-color-e", "border-color-e1", "border-color-e2", "border-color-e3", "border-color-e8",
    "border-color-f", "border-color-f2", "divider-bg-color", "drivenbysalesiq-border-color", "disable-bg-color"],
  "var(--line-strong)": ["border-color-c", "border-color-d", "button-border-color", "tag-border-color",
    "widget-tag-border-color", "blockquote-border-color", "sendmail-border-color", "article-preview-footer-border-color",
    "popup-edit-footer-border-color", "scrollbar-bg"],
  "var(--ink)": ["common-color", "common-dark-color", "secondary-color", "typearea-text-color", "agent-msg-text-color",
    "text-color2", "text-color4", "text-color5"],
  "var(--ink-dim)": ["text-color6", "text-color7", "text-color8", "text-color9", "text-dark-color6", "text-dark-color7",
    "text-dark-color8", "text-colorA", "title-user-name", "tag-text-color", "tag-text1-color", "widget-tag-text-color",
    "info-message-text-color", "call-head-icon-color", "faqarticle-desc-color"],
  "var(--sent)": ["visitor-bubble-gradient-color"],
  "var(--panel)": ["header-bg-color"],
};

// The navy panel is the homepage's closing call to action (.home .cta). Zoho sets
// some variables on the elements themselves, so those are repeated here.
const RULES = `
:root{
  --button:linear-gradient(180deg,var(--blue-hi),var(--blue) 55%,var(--blue-lo));
  --panel:radial-gradient(70% 120% at 100% 0%,rgba(46,107,255,.5),transparent 62%),linear-gradient(160deg,#0f1940,#070a14);
  --hover:color-mix(in srgb,var(--blue) 14%,var(--bg-elev));
  --raised:color-mix(in srgb,var(--ink-dim) 12%,var(--bg-elev));
  --sent:color-mix(in srgb,var(--blue) 14%,var(--bg-elev));
  --accent:var(--blue-hi);
  ${Object.entries(ZOHO_VARIABLES).flatMap(([value, names]) => names.map((name) => `--siqcw-${name}:${value}!important`)).join(";")};
  --zsiq-home-social-bg:var(--raised)!important;
  font-family:var(--sans)!important;
}
body,button,input,textarea{font-family:inherit!important}
.siqcw-chat-cont{box-shadow:0 0 0 1px var(--line-strong)!important}
.siqcw-header{background:var(--panel)!important}
.siqcw-header:after{background:none!important}
.callhome-wrap:before{display:none}
.circle-btns{--siqcw-filter-bg-color:var(--hover)!important;--siqcw-custom-dark-icon-color:var(--accent)!important}
.home-icon-optns .font16{line-height:1.25!important}
.header-title{max-width:none!important;width:auto!important}
.siqcw-btn{background-image:var(--button)!important}
.home-icon-optns{border:1px solid var(--line-strong);background:var(--card),var(--bg-elev)!important;box-shadow:none!important}
.home-icon-optns:hover{border-color:var(--blue);background:var(--hover)!important}
.widget_online,.widget_offline{width:72px!important;height:77px!important;background:var(--mark) center/contain no-repeat!important}
.siqico-user-logo{background:var(--mark) center/52% no-repeat #fff!important}
`;

function siteStyles() {
  const site = getComputedStyle(document.documentElement);
  const tokens = TOKENS.map((name) => `${name}:${site.getPropertyValue(name)}`).join(";");
  // The site's own font files, so no other host is contacted.
  const fonts = [...document.styleSheets].flatMap((sheet) => {
    try {
      return [...sheet.cssRules].filter((rule) => rule instanceof CSSFontFaceRule && rule.cssText.includes("Space Grotesk"));
    } catch {
      return []; // Another origin's sheet, which cannot be read.
    }
  });
  return `${fonts.map((rule) => rule.cssText).join("")}:root{color-scheme:${site.colorScheme};--mark:url("${location.origin}/uably-mark.png");${tokens}}${RULES}`;
}

function paint() {
  const doc = document.getElementById("siq_chatwindow")?.contentDocument;
  if (!doc?.head) return;
  let style = doc.getElementById(STYLE_ID);
  if (!style) {
    style = doc.createElement("style");
    style.id = STYLE_ID;
    doc.head.appendChild(style);
  }
  style.textContent = siteStyles();
}

// Zoho adds the iframe when the visitor opens the chat.
let styledFrame = null;
export function themeChat() {
  const observer = new MutationObserver((changes) => {
    const frame = document.getElementById("siq_chatwindow");
    if (!frame) return;
    if (frame !== styledFrame) {
      styledFrame = frame;
      frame.addEventListener("load", paint); // Firefox swaps the document once.
      paint();
    } else if (changes.some((change) => change.type === "attributes")) {
      paint();
    }
  });
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  observer.observe(document.body, { childList: true, subtree: true });
}
