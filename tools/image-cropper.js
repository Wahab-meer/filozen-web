export async function imageCropTool({ controls, status }) {
  const setStatus = (message) => { status.textContent = message; };
  const make = (tag, props = {}) => {
    const el = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (key === 'text') el.textContent = value;
      else if (key === 'className') el.className = value;
      else el[key] = value;
    });
    return el;
  };

  const fileInput = make('input', { type: 'file', accept: 'image/*' });
  fileInput.style.display = 'none';
  const upload = make('button', { type: 'button' });
  upload.style.cssText = 'display:grid;place-items:center;gap:8px;width:100%;min-height:150px;padding:22px;border:2px dashed #a9c7b1;border-radius:8px;background:#f7faf6;color:#24583d;cursor:pointer;text-align:center;font-weight:800';
  upload.innerHTML = '<span style="font-size:28px;line-height:1">＋</span><span>Drop your image here</span><small style="font-size:11px;font-weight:500;color:#718078">or click to browse files · JPG, PNG, WebP</small>';
  upload.addEventListener('click', () => fileInput.click());
  upload.addEventListener('dragover', event => { event.preventDefault(); upload.style.background = '#edf5ee'; });
  upload.addEventListener('dragleave', () => { upload.style.background = '#f7faf6'; });
  upload.addEventListener('drop', event => {
    event.preventDefault(); upload.style.background = '#f7faf6';
    const file = event.dataTransfer.files && event.dataTransfer.files[0];
    if (!file || !file.type.startsWith('image/')) { setStatus('Please drop a valid image file.'); return; }
    const transfer = new DataTransfer(); transfer.items.add(file); fileInput.files = transfer.files;
    fileInput.dispatchEvent(new Event('change', { bubbles: true }));
  });
  const preview = make('canvas');
  preview.setAttribute('aria-label', 'Image crop preview');
  preview.style.cssText = 'display:block;width:100%;max-width:640px;height:auto;margin:14px 0;border:1px solid #dfe7df;border-radius:6px;background:#f3f5f1';
  const fields = make('div');
  fields.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;width:100%;align-items:end';
  const field = (label, placeholder) => {
    const wrap = make('label');
    wrap.style.cssText = 'display:grid;gap:5px;font-size:11px;color:#53665c';
    const input = make('input', { type: 'number', min: '0', step: '1', placeholder });
    input.style.cssText = 'width:112px;max-width:100%;padding:10px;border:1px solid #dfe7df;border-radius:5px';
    wrap.append(make('span', { text: label }), input);
    fields.append(wrap);
    return input;
  };
  const x = field('Left (X)', '0');
  const y = field('Top (Y)', '0');
  const width = field('Crop width', 'Width');
  const height = field('Crop height', 'Height');
  const formatLabel = make('label');
  formatLabel.style.cssText = 'display:grid;gap:5px;font-size:11px;color:#53665c';
  const format = make('select');
  [['image/png','PNG'],['image/jpeg','JPG'],['image/webp','WebP']].forEach(([value,label]) => {
    const option = make('option', { value, text: label });
    format.append(option);
  });
  format.style.cssText = 'padding:10px;border:1px solid #dfe7df;border-radius:5px';
  formatLabel.append(make('span', { text: 'Output format' }), format);
  fields.append(formatLabel);
  const qualityLabel = make('label');
  qualityLabel.style.cssText = 'display:grid;gap:5px;font-size:11px;color:#53665c';
  const quality = make('input', { type: 'range', min: '0.5', max: '1', step: '0.05', value: '0.9' });
  qualityLabel.append(make('span', { text: 'Quality (JPG/WebP)' }), quality);
  fields.append(qualityLabel);
  const help = make('span', { className: 'field-help', text: 'Enter the crop area in pixels. The preview shows the selected area. Processing stays in your browser.' });
  const cropButton = make('button', { className: 'action', text: 'Crop image' });
  cropButton.type = 'button';
  cropButton.disabled = true;
  const resultPanel = make('section');
  resultPanel.style.cssText = 'display:none;gap:12px;padding:16px;border:1px solid #dfe7df;border-radius:8px;background:#fff';
  const resultTitle = make('strong', { text: 'Cropped image preview' });
  const resultPreview = make('img', { alt: 'Cropped image result' });
  resultPreview.style.cssText = 'display:block;width:auto;max-width:100%;max-height:420px;margin:auto;border:1px solid #dfe7df;border-radius:6px;background:#f3f5f1';
  const downloadButton = make('button', { type: 'button', className: 'action', text: 'Download cropped image' });
  downloadButton.style.display = 'none';
  let resultUrl = null;
  let resultName = 'cropped-image.png';
  const original = new Image();
  let objectUrl = null;
  let scale = 1;

  const uploadStep = make('section');
  uploadStep.style.cssText = 'display:grid;gap:9px';
  const uploadHeading = make('strong', { text: '1. Upload your image' });
  uploadHeading.style.cssText = 'font-size:14px;color:#173b2c';
  const processStep = make('section');
  processStep.style.cssText = 'display:none;gap:12px';
  const processHeading = make('strong', { text: '2. Set crop area and process' });
  processHeading.style.cssText = uploadHeading.style.cssText;
  const resultHeading = make('strong', { text: '3. Preview and download your cropped image' });
  resultHeading.style.cssText = uploadHeading.style.cssText;
  uploadStep.append(uploadHeading, upload, fileInput);
  processStep.append(processHeading, preview, fields, help, cropButton);
  controls.append(uploadStep, processStep, resultPanel);
  preview.style.display = 'none';
  fields.style.display = 'none';
  help.style.display = 'none';
  cropButton.style.display = 'none';
  resultPanel.append(resultHeading);

  const redraw = () => {
    if (!original.naturalWidth) return;
    const values = [x.value, y.value, width.value, height.value].map(Number);
    const [left, top, cropWidth, cropHeight] = values;
    const valid = values.every(Number.isInteger) && left >= 0 && top >= 0 && cropWidth > 0 && cropHeight > 0 &&
      left + cropWidth <= original.naturalWidth && top + cropHeight <= original.naturalHeight;
    scale = Math.min(640 / original.naturalWidth, 420 / original.naturalHeight, 1);
    preview.width = Math.max(1, Math.round(original.naturalWidth * scale));
    preview.height = Math.max(1, Math.round(original.naturalHeight * scale));
    const ctx = preview.getContext('2d');
    ctx.clearRect(0, 0, preview.width, preview.height);
    ctx.drawImage(original, 0, 0, preview.width, preview.height);
    if (valid) {
      ctx.fillStyle = 'rgba(0,0,0,.42)';
      ctx.fillRect(0, 0, preview.width, preview.height);
      ctx.clearRect(left * scale, top * scale, cropWidth * scale, cropHeight * scale);
      ctx.drawImage(original, left, top, cropWidth, cropHeight, left * scale, top * scale, cropWidth * scale, cropHeight * scale);
      ctx.strokeStyle = '#c5f36a';
      ctx.lineWidth = 2;
      ctx.strokeRect(left * scale, top * scale, cropWidth * scale, cropHeight * scale);
      setStatus('Image ready · ' + original.naturalWidth + ' × ' + original.naturalHeight + ' px · Selected crop ' + cropWidth + ' × ' + cropHeight + ' px');
      cropButton.disabled = false;
    } else {
      setStatus('Crop area is outside the image. Adjust X, Y, width and height.');
      cropButton.disabled = true;
    }
  };

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { setStatus('Please choose a valid image file.'); return; }
    if (file.size > 25 * 1024 * 1024) { setStatus('Image is larger than 25 MB. Choose a smaller file.'); return; }
    resultPanel.style.display = 'none'; resultPreview.removeAttribute('src'); downloadButton.style.display = 'none';
    if (resultUrl) { URL.revokeObjectURL(resultUrl); resultUrl = null; }
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    upload.innerHTML = '<span style="font-size:24px">✓</span><span>Image selected</span><small style="font-size:11px;font-weight:500;color:#718078">' + file.name.replace(/[&<>"]/g, '') + ' · click to change</small>';
    objectUrl = URL.createObjectURL(file);
    original.onload = () => {
      x.value = 0;
      y.value = 0;
      width.value = original.naturalWidth;
      height.value = original.naturalHeight;
      processStep.style.display = 'grid';
      preview.style.display = 'block'; fields.style.display = 'flex'; help.style.display = 'block'; cropButton.style.display = 'inline-flex';
      redraw();
    };
    original.onerror = () => setStatus('This image could not be opened by your browser. Try JPG, PNG or WebP.');
    original.src = objectUrl;
    setStatus('Loading image…');
  });

  [x, y, width, height].forEach(input => input.addEventListener('input', () => {
    resultPanel.style.display = 'none'; downloadButton.style.display = 'none';
    if (resultUrl) { URL.revokeObjectURL(resultUrl); resultUrl = null; }
    redraw();
  }));
  format.addEventListener('change', () => {
    quality.disabled = format.value === 'image/png';
    resultPanel.style.display = 'none'; downloadButton.style.display = 'none';
    if (resultUrl) { URL.revokeObjectURL(resultUrl); resultUrl = null; }
  });
  quality.disabled = false;

  cropButton.addEventListener('click', async () => {
    const left = Number(x.value), top = Number(y.value), cropWidth = Number(width.value), cropHeight = Number(height.value);
    if (!original.naturalWidth || !Number.isInteger(left) || !Number.isInteger(top) || !Number.isInteger(cropWidth) || !Number.isInteger(cropHeight) ||
      left < 0 || top < 0 || cropWidth < 1 || cropHeight < 1 || left + cropWidth > original.naturalWidth || top + cropHeight > original.naturalHeight) {
      setStatus('Please enter a valid crop area inside the image.');
      return;
    }
    if (cropWidth * cropHeight > 50000000) {
      setStatus('This crop is too large for safe browser processing. Select a smaller area.');
      return;
    }
    cropButton.disabled = true;
    setStatus('Cropping image…');
    try {
      const canvas = document.createElement('canvas');
      canvas.width = cropWidth;
      canvas.height = cropHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Your browser could not create an image canvas.');
      if (format.value === 'image/jpeg') {
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, cropWidth, cropHeight);
      }
      ctx.drawImage(original, left, top, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, format.value, Number(quality.value)));
      if (!blob) throw new Error('Your browser could not export this image format.');
      const extension = format.value === 'image/jpeg' ? 'jpg' : format.value === 'image/webp' ? 'webp' : 'png';
      const sourceName = (fileInput.files[0].name || 'image').replace(/\.[^.]+$/, '');
      if (resultUrl) URL.revokeObjectURL(resultUrl);
      resultUrl = URL.createObjectURL(blob);
      resultName = sourceName + '-cropped.' + extension;
      resultPreview.src = resultUrl;
      resultPanel.style.display = 'grid';
      downloadButton.style.display = 'inline-flex';
      setStatus('Crop complete · ' + cropWidth + ' × ' + cropHeight + ' px · ' + (blob.size / 1024).toFixed(1) + ' KB. Preview your result, then download it.');
    } catch (error) {
      setStatus(error.message || 'Could not crop this image.');
    } finally {
      cropButton.disabled = false;
    }
  });
  downloadButton.addEventListener('click', () => {
    if (!resultUrl) return;
    const anchor = make('a', { href: resultUrl, download: resultName });
    document.body.append(anchor); anchor.click(); anchor.remove();
    setStatus('Download started · ' + resultName);
  });
  resultPanel.append(resultTitle, resultPreview, downloadButton);
}
