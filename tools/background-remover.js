export async function backgroundRemoverTool({ controls, status }) {
  const make = (tag, props = {}) => {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(props)) {
      if (key === "text") node.textContent = value;
      else node[key] = value;
    }
    return node;
  };
  const css = (node, value) => { node.style.cssText = value; return node; };
  const button = (label, primary = false) => css(make("button", { type: "button", text: label }), `
    border:1px solid ${primary ? "#176b4a" : "#dfe7df"};border-radius:9px;padding:11px 16px;
    background:${primary ? "#176b4a" : "#fff"};color:${primary ? "#fff" : "#234236"};
    font:700 13px system-ui;cursor:pointer;min-height:42px
  `);
  const root = css(make("div"), "display:grid;gap:15px;width:100%;max-width:900px");
  const intro = css(make("p", { text: "AI background removal with BiRefNet. Choose a photo and Filozen creates a transparent PNG right in your browser. Your photo is not uploaded." }), "margin:0;color:#617267;font-size:12px;line-height:1.65");
  root.append(intro);

  const drop = css(make("div"), "display:grid;place-items:center;gap:9px;min-height:190px;padding:25px 16px;border:2px dashed #b9d2c3;border-radius:13px;background:#f8fbf8;text-align:center;cursor:pointer;transition:border-color .15s,background .15s");
  const icon = css(make("div", { text: "↑" }), "width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:#e7f5ec;color:#176b4a;font-size:25px;font-weight:800");
  const dropTitle = css(make("strong", { text: "Drop your image here" }), "font-size:15px;color:#1d3529");
  const dropSub = css(make("span", { text: "or tap to choose a photo · JPG, PNG, WebP, HEIC" }), "font-size:12px;color:#718078");
  const choose = button("Choose image", true);
  const file = make("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif" });
  file.hidden = true;
  drop.append(icon, dropTitle, dropSub, choose, file);
  root.append(drop);

  const privacy = css(make("div", { text: "🔒 Your photo stays on this device · Free to use" }), "padding:10px 12px;border-radius:8px;background:#eef8f2;color:#276448;font-size:11px;font-weight:700");
  root.append(privacy);

  const progressWrap = css(make("div"), "display:none;gap:8px;padding:14px;border:1px solid #dfe7df;border-radius:10px;background:#fff");
  const progressText = css(make("div", { text: "Preparing AI engine…" }), "font-size:12px;color:#43564b;font-weight:650");
  const track = css(make("div"), "height:7px;border-radius:10px;background:#edf1ed;overflow:hidden");
  const fill = css(make("div"), "height:100%;width:2%;background:#2d986a;border-radius:10px;transition:width .2s");
  track.append(fill);
  const progressMeta = css(make("small", { text: "The first use downloads the AI model. Your browser can cache it for later." }), "font-size:10px;color:#718078;line-height:1.5");
  const cancel = button("Cancel");
  progressWrap.append(progressText, track, progressMeta, cancel);
  root.append(progressWrap);

  const resultArea = css(make("section"), "display:none;gap:13px");
  const resultHead = css(make("div"), "display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap");
  const resultTitle = css(make("strong", { text: "Your background-free image" }), "font-size:15px;color:#1d3529");
  const resultMeta = css(make("span"), "font-size:11px;color:#718078");
  resultHead.append(resultTitle, resultMeta);
  const previews = css(make("div"), "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px");
  const makePreview = (title) => {
    const card = css(make("div"), "min-width:0;border:1px solid #dfe7df;border-radius:10px;padding:9px;background:#fff");
    const label = css(make("div", { text: title }), "font-size:11px;font-weight:750;color:#52655a;margin-bottom:8px");
    const imageBox = css(make("div"), "min-height:130px;display:grid;place-items:center;overflow:hidden;border-radius:6px;background-color:#f4f6f3;background-image:linear-gradient(45deg,#e2e8e2 25%,transparent 25%),linear-gradient(-45deg,#e2e8e2 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e2e8e2 75%),linear-gradient(-45deg,transparent 75%,#e2e8e2 75%);background-size:18px 18px");
    card.append(label, imageBox);
    return { card, imageBox };
  };
  const original = makePreview("Original");
  const cutout = makePreview("Transparent result");
  previews.append(original.card, cutout.card);
  const actions = css(make("div"), "display:flex;gap:8px;flex-wrap:wrap");
  const download = button("Download transparent PNG", true);
  const another = button("Remove another background");
  actions.append(download, another);
  resultArea.append(resultHead, previews, actions);
  root.append(resultArea);

  const foot = css(make("p", { text: "Best results depend on the photo and your device. Fine hair, glass, motion blur and subjects that blend into the background can still need manual touch-up." }), "margin:0;color:#7a877f;font-size:10px;line-height:1.55");
  root.append(foot);
  controls.append(root);

  let modulePromise;
  let sourceFile = null;
  let outputBlob = null;
  let originalUrl = null;
  let resultUrl = null;
  let activeController = null;
  let busy = false;
  let lastResult = null;

  const say = (message) => { status.textContent = message; };
  const revoke = () => {
    if (originalUrl) URL.revokeObjectURL(originalUrl);
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    originalUrl = null;
    resultUrl = null;
  };
  const resetResult = () => {
    outputBlob = null;
    lastResult = null;
    revoke();
    resultArea.style.display = "none";
    resultMeta.textContent = "";
    original.imageBox.replaceChildren();
    cutout.imageBox.replaceChildren();
  };
  const showImage = (box, url) => {
    const image = make("img", { src: url, alt: "Background removal preview" });
    css(image, "display:block;width:100%;height:auto;max-height:480px;object-fit:contain");
    box.replaceChildren(image);
  };
  const setBusy = (value) => {
    busy = value;
    file.disabled = value;
    choose.disabled = value;
    drop.style.opacity = value ? ".65" : "1";
    drop.style.pointerEvents = value ? "none" : "auto";
    if (value) progressWrap.style.display = "grid";
    else progressWrap.style.display = "none";
  };
  const loadEngine = () => {
    if (!modulePromise) {
      modulePromise = (async () => {
        const sources = [
          "https://esm.sh/@bg0/browser@0.1.1?bundle",
          "https://cdn.jsdelivr.net/npm/@bg0/browser@0.1.1/+esm",
          "https://unpkg.com/@bg0/browser@0.1.1?module",
        ];
        const failures = [];
        for (const source of sources) {
          try {
            const api = await import(source);
            if (typeof api.removeBackground !== "function") {
              throw new Error("The package loaded but removeBackground() was not exported.");
            }
            return api;
          } catch (error) {
            failures.push(source + " → " + (error?.message || String(error)));
          }
        }
        throw new Error("AI engine download failed from all available CDNs. " + failures.join(" | "));
      })().catch((error) => {
        modulePromise = null;
        throw error;
      });
    }
    return modulePromise;
  };
  const formatBytes = (value) => value < 1024 * 1024
    ? Math.round(value / 1024) + " KB"
    : (value / (1024 * 1024)).toFixed(1) + " MB";

  const processFile = async (picked) => {
    if (busy) return;
    if (!picked) return;
    resetResult();
    sourceFile = picked;
    file.value = "";
    if (!/^image\//i.test(picked.type) && !/\.(jpe?g|png|webp|heic|heif)$/i.test(picked.name)) {
      say("Please choose a JPG, PNG, WebP or HEIC image.");
      return;
    }
    if (picked.size > 20 * 1024 * 1024) {
      say("This photo is larger than 20 MB. Choose a smaller image for reliable processing on mobile.");
      return;
    }
    try {
      originalUrl = URL.createObjectURL(picked);
      showImage(original.imageBox, originalUrl);
    } catch {
      say("This browser could not preview the selected image.");
      return;
    }

    activeController = new AbortController();
    setBusy(true);
    fill.style.width = "3%";
    progressText.textContent = "Downloading the AI engine (first use only)…";
    progressMeta.textContent = "First use downloads the AI model (about 94 MiB / 99 MB), not your photo. It is cached on this device for later visits, so repeat runs should be much faster.";
    say("Preparing your image…");

    try {
      const api = await loadEngine();
      if (activeController.signal.aborted) throw new Error("Processing cancelled.");
      const result = await api.removeBackground(picked, {
        model: "lite",
        quality: "fast",
        signal: activeController.signal,
        onProgress: (event) => {
          const pct = Math.max(2, Math.min(96, Math.round((event.progress || 0) * 100)));
          fill.style.width = pct + "%";
          progressText.textContent = event.message || "Removing the background…";
          const details = [];
          if (event.provider) details.push(event.provider === "webgpu" ? "GPU acceleration" : "CPU / WebAssembly");
          if (event.model) details.push(event.model);
          if (event.download?.totalBytes) {
            details.push(formatBytes(event.download.loadedBytes) + " / " + formatBytes(event.download.totalBytes));
          }
          progressMeta.textContent = details.join(" · ") || "Keep this tab open while the AI works.";
          say(event.message || "AI is removing the background…");
        },
      });
      if (!(result?.blob instanceof Blob) || result.blob.size < 100) {
        throw new Error("The AI engine did not return a valid transparent image. Please try another photo.");
      }
      outputBlob = result.blob;
      if (result.sourceBlob) {
        if (originalUrl) URL.revokeObjectURL(originalUrl);
        originalUrl = URL.createObjectURL(result.sourceBlob);
        showImage(original.imageBox, originalUrl);
      }
      lastResult = result;
      resultUrl = URL.createObjectURL(outputBlob);
      showImage(cutout.imageBox, resultUrl);
      resultArea.style.display = "grid";
      fill.style.width = "100%";
      const seconds = Math.max(0.1, result.durationMs / 1000).toFixed(1);
      resultMeta.textContent = result.width + " × " + result.height + " px · " + seconds + " sec · " + (result.provider === "webgpu" ? "GPU" : "WASM");
      say("Background removed. Your transparent PNG is ready to download.");
    } catch (error) {
      outputBlob = null;
      const message = error?.message || "Background removal failed. Please try again.";
      say(message);
      progressText.textContent = "Could not finish this photo.";
      progressMeta.textContent = message;
      progressWrap.style.display = "grid";
      fill.style.width = "0%";
    } finally {
      activeController = null;
      setBusy(false);
    }
  };

  const openPicker = () => { if (!busy) file.click(); };
  choose.addEventListener("click", (event) => { event.stopPropagation(); openPicker(); });
  drop.addEventListener("click", openPicker);
  file.addEventListener("change", () => {
    const picked = file.files?.[0];
    if (picked) processFile(picked);
  });
  for (const eventName of ["dragenter", "dragover"]) {
    drop.addEventListener(eventName, (event) => {
      event.preventDefault();
      if (!busy) { drop.style.borderColor = "#176b4a"; drop.style.background = "#f0f8f2"; }
    });
  }
  for (const eventName of ["dragleave", "drop"]) {
    drop.addEventListener(eventName, (event) => {
      event.preventDefault();
      drop.style.borderColor = "#b9d2c3";
      drop.style.background = "#f8fbf8";
    });
  }
  drop.addEventListener("drop", (event) => {
    if (busy) return;
    const picked = [...(event.dataTransfer?.files || [])].find((item) =>
      /^image\//i.test(item.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(item.name)
    );
    if (picked) processFile(picked);
    else say("Drop a JPG, PNG, WebP or HEIC image here.");
  });
  cancel.addEventListener("click", () => {
    if (activeController) activeController.abort();
  });
  download.addEventListener("click", () => {
    if (!outputBlob || !sourceFile) return;
    const name = sourceFile.name.replace(/\.[^.]+$/, "") || "image";
    const url = URL.createObjectURL(outputBlob);
    const link = make("a", { href: url, download: name + "-background-removed.png" });
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    say("Transparent PNG download started.");
  });
  another.addEventListener("click", () => {
    resetResult();
    sourceFile = null;
    file.value = "";
    say("Choose another photo to remove its background.");
    openPicker();
  });

  say("Choose or drop a photo. Background removal starts automatically.");
}
