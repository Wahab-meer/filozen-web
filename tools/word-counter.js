export function wordCounterTool({ controls, status }) {
  const make = (tag, props = {}) => {
    const element = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (key === "text") element.textContent = value;
      else if (key === "className") element.className = value;
      else element[key] = value;
    });
    return element;
  };

  const wrapper = make("div", { className: "word-counter" });
  wrapper.style.cssText = "display:grid;gap:16px;width:100%";

  const intro = make("p", { text: "Type or paste your text below. Counts update instantly, and your text stays in this browser." });
  intro.style.cssText = "margin:0;color:#718078;font-size:12px;line-height:1.6";

  const editor = make("textarea", {
    className: "word-counter-input",
    placeholder: "Start typing or paste your text here…",
    spellcheck: true,
  });
  editor.setAttribute("aria-label", "Text to count");
  editor.rows = 10;
  editor.style.cssText = "display:block;width:100%;min-height:220px;resize:vertical;padding:15px;border:1px solid #dfe7df;border-radius:7px;background:#fff;color:#17251f;font:14px/1.65 'DM Sans',sans-serif;outline-color:#176b4a";

  const emptyState = make("div", { text: "Your word and character statistics will appear here as soon as you enter or paste text." });
  emptyState.style.cssText = "padding:18px;border:1px dashed #cbd8ce;border-radius:7px;background:#f8faf7;color:#718078;font-size:12px;line-height:1.6";
  const inputHeading = make("strong", { text: "1. Enter or paste your text" });
  inputHeading.style.cssText = "font-size:14px;color:#173b2c";
  const analyzeButton = make("button", { type: "button", text: "2. Analyze text" });
  analyzeButton.style.cssText = "border:0;border-radius:5px;padding:11px 15px;font-size:12px;font-weight:800;cursor:pointer;background:#176b4a;color:#fff";
  const resultHeading = make("strong", { text: "3. Your text analysis" });
  resultHeading.style.cssText = "display:none;font-size:14px;color:#173b2c";
  const stats = make("div");
  stats.style.cssText = "display:none;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:9px;width:100%";

  const statDefinitions = [
    ["Words", "0"],
    ["Characters", "0"],
    ["No spaces", "0"],
    ["Sentences", "0"],
    ["Paragraphs", "0"],
    ["Reading time", "0 min"]
  ];
  const values = {};
  statDefinitions.forEach(([label, initial]) => {
    const card = make("div");
    card.style.cssText = "padding:13px;border:1px solid #dfe7df;border-radius:6px;background:#f8faf7;display:grid;gap:5px";
    const name = make("span", { text: label });
    name.style.cssText = "font-size:10px;color:#718078;font-weight:700";
    const value = make("strong", { text: initial });
    value.style.cssText = "font-size:22px;line-height:1.2;color:#173b2c;font-variant-numeric:tabular-nums;overflow-wrap:anywhere";
    card.append(name, value);
    stats.append(card);
    values[label] = value;
  });

  const actions = make("div");
  actions.style.cssText = "display:flex;gap:9px;flex-wrap:wrap;align-items:center";
  const buttonStyle = "border:0;border-radius:5px;padding:10px 14px;font-size:12px;font-weight:800;cursor:pointer";
  const downloadButton = make("button", { type: "button", text: "Download report" });
  downloadButton.hidden = true;
  downloadButton.style.cssText = buttonStyle + ";background:#c5f36a;color:#173b2c";
  const copyButton = make("button", { type: "button", text: "Copy statistics" });
  copyButton.hidden = true;
  copyButton.style.cssText = buttonStyle + ";background:#176b4a;color:#fff";
  const clearButton = make("button", { type: "button", text: "Clear text" });
  clearButton.hidden = true;
  clearButton.style.cssText = buttonStyle + ";background:#e8efe8;color:#315b43";
  actions.append(copyButton, downloadButton, clearButton);

  const hint = make("span", { text: "Reading time is estimated at 200 words per minute." });
  hint.style.cssText = "font-size:10px;color:#718078";

  wrapper.append(intro, inputHeading, editor, analyzeButton, emptyState, resultHeading, stats, actions, hint);
  controls.append(wrapper);

  const formatNumber = value => new Intl.NumberFormat().format(value);
  const countWords = text => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    try {
      return (trimmed.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length;
    } catch {
      return (trimmed.match(/[A-Za-z0-9]+(?:['’][A-Za-z0-9]+)*/g) || []).length;
    }
  };

  const countSentences = text => {
    const trimmed = text.trim();
    if (!trimmed) return 0;
    if (typeof Intl.Segmenter === "function") {
      try {
        const segmenter = new Intl.Segmenter(undefined, { granularity: "sentence" });
        return [...segmenter.segment(trimmed)].filter(part => part.segment.trim()).length;
      } catch {}
    }
    return trimmed.split(/[.!?۔؟]+(?:["'”’)\]]*)\s*/u).filter(part => part.trim()).length;
  };

  const countParagraphs = text => text.split(/\r?\n\s*\r?\n/).filter(part => part.trim()).length;
  const countCharacters = text => {
    if (typeof Intl.Segmenter === "function") {
      try { return [...new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(text)].length; } catch {}
    }
    return Array.from(text).length;
  };

  let hasAnalyzed = false;
  const update = () => {
    const text = editor.value;
    const hasText = Boolean(text.trim());
    emptyState.style.display = hasText && hasAnalyzed ? "none" : "block";
    emptyState.textContent = hasText ? "Text added. Press Analyze text to calculate your results." : "Your word and character statistics will appear here after you enter or paste text and analyze it.";
    resultHeading.style.display = hasText && hasAnalyzed ? "block" : "none";
    stats.style.display = hasText && hasAnalyzed ? "grid" : "none";
    analyzeButton.disabled = !hasText;
    copyButton.hidden = !(hasText && hasAnalyzed);
    downloadButton.hidden = !(hasText && hasAnalyzed);
    clearButton.hidden = !hasText;
    const words = countWords(text);
    const sentences = countSentences(text);
    const paragraphs = countParagraphs(text);
    const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
    values.Words.textContent = formatNumber(words);
    values.Characters.textContent = formatNumber(countCharacters(text));
    values["No spaces"].textContent = formatNumber(countCharacters(text.replace(/\s/g, "")));
    values.Sentences.textContent = formatNumber(sentences);
    values.Paragraphs.textContent = formatNumber(paragraphs);
    values["Reading time"].textContent = words === 0 ? "0 min" : readingMinutes + (readingMinutes === 1 ? " min" : " mins");
    status.textContent = words + " words · " + countCharacters(text) + " characters";
  };

  editor.addEventListener("input", () => {
    hasAnalyzed = false;
    emptyState.style.display = "block";
    resultHeading.style.display = "none";
    stats.style.display = "none";
    copyButton.hidden = true;
    downloadButton.hidden = true;
    update();
  });
  analyzeButton.addEventListener("click", () => {
    if (!editor.value.trim()) { status.textContent = "Enter or paste text before analyzing."; return; }
    hasAnalyzed = true;
    emptyState.style.display = "none";
    resultHeading.style.display = "block";
    stats.style.display = "grid";
    copyButton.hidden = false;
    downloadButton.hidden = false;
    update();
    status.textContent = "Text analysis complete. Review your results below.";
  });
  downloadButton.addEventListener("click", () => {
    const report = statDefinitions.map(([label]) => label + ": " + values[label].textContent).join("\\n");
    const blob = new Blob([report + "\\n\\nText:\\n" + editor.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = make("a", { href: url, download: "filozen-text-analysis.txt" });
    wrapper.append(anchor); anchor.click(); anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    status.textContent = "Text analysis report downloaded.";
  });
  clearButton.addEventListener("click", () => {
    editor.value = "";
    hasAnalyzed = false;
    emptyState.style.display = "block"; resultHeading.style.display = "none"; stats.style.display = "none"; copyButton.hidden = true; downloadButton.hidden = true;
    update();
    editor.focus();
  });
  copyButton.addEventListener("click", async () => {
    const report = statDefinitions.map(([label]) => label + ": " + values[label].textContent).join("\n");
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(report);
      status.textContent = "Statistics copied to clipboard.";
    } catch {
      const temporary = make("textarea", { value: report });
      wrapper.append(temporary);
      temporary.select();
      const copied = document.execCommand("copy");
      temporary.remove();
      status.textContent = copied ? "Statistics copied to clipboard." : "Copy is not available in this browser.";
    }
  });

  update();
  editor.focus({ preventScroll: true });
}
