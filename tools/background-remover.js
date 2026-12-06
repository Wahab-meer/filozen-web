export async function backgroundRemoverTool({ controls, status }) {
  const make = (tag, props = {}) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([key, value]) => {
      if (key === "text") node.textContent = value;
      else if (key === "className") node.className = value;
      else node[key] = value;
    });
    return node;
  };
  const style = (node, css) => { node.style.cssText = css; return node; };
  let processingText=null;
  const setStatus = (message) => { status.textContent = message; if(processingText) processingText.textContent=message; };
  const wrap = style(make("div"), "display:grid;gap:14px;width:100%;max-width:820px");
  const intro = style(make("p", {text:"Remove portrait backgrounds with a lightweight AI model running on your device. Your photo is not uploaded. The model is designed for people and portraits; results on products, pets and other objects may vary. Model: MODNet · Apache-2.0 license."}), "margin:0;color:#718078;font-size:12px;line-height:1.65");
  const file = make("input", {type:"file",accept:"image/png,image/jpeg,image/webp,image/bmp,image/gif,image/tiff,image/avif"});
  file.hidden = true;
  const upload = style(make("button",{type:"button"}), "display:grid;place-items:center;gap:9px;width:100%;min-height:174px;padding:22px;border:2px dashed #a9c9b3;border-radius:14px;background:linear-gradient(145deg,#f5fbf6,#eef7f0);color:#214c35;text-align:center;cursor:pointer");
  upload.innerHTML = '<span style="font-size:30px;line-height:1">＋</span><strong style="font-size:15px">Drop your image here</strong><span style="font-size:12px;color:#718078">or click to browse files</span><span style="font-size:10px;color:#89968d">JPG, PNG, WebP, BMP, GIF, TIFF or AVIF · Max 20 MB</span>';
  upload.addEventListener("click",()=>file.click());
  upload.addEventListener("dragover",event=>{event.preventDefault();upload.style.borderColor="#176b4a";upload.style.background="#e8f5eb";});
  upload.addEventListener("dragleave",()=>{upload.style.borderColor="#a9c9b3";upload.style.background="linear-gradient(145deg,#f5fbf6,#eef7f0)";});
  upload.addEventListener("drop",event=>{event.preventDefault();upload.style.borderColor="#a9c9b3";upload.style.background="linear-gradient(145deg,#f5fbf6,#eef7f0)";const dropped=event.dataTransfer.files;if(dropped&&dropped.length){file.files=dropped;file.dispatchEvent(new Event("change",{bubbles:true}));}});
  const uploadStep=style(make("div"),"display:grid;gap:8px");
  uploadStep.append(make("strong",{text:"1. Upload your image"}),upload,file);
  const options = style(make("div"), "display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:11px");
  const field = (labelText, node) => {
    const box = style(make("label"), "display:grid;gap:6px;font-size:11px;font-weight:700;color:#52645a");
    box.append(make("span",{text:labelText}),node); options.append(box); return box;
  };
  const format = style(make("select"),"width:100%;padding:10px;border:1px solid #dfe7df;border-radius:5px;background:#fff;color:#17251f;font:12px 'DM Sans',sans-serif");
  const formats = [
    ["png","PNG · transparent"],["jpeg","JPG / JPEG"],["webp","WebP · transparent"],
    ["bmp","BMP"],["tiff","TIFF"],["gif","GIF · still image"],["avif","AVIF · transparent"],["ico","ICO · icon"]
  ];
  formats.forEach(([value,label])=>format.add(new Option(label,value)));
  field("Download format",format);
  const bgWrap = style(make("div"),"display:grid;grid-template-columns:1fr 1fr;gap:8px;align-items:end");
  const bgColor = make("input"); bgColor.type="color"; bgColor.value="#ffffff";
  bgColor.style.cssText="width:100%;height:39px;padding:3px;border:1px solid #dfe7df;border-radius:5px;background:#fff";
  const bgPreset = make("select"); bgPreset.style.cssText=format.style.cssText;
  [["#ffffff","White"],["#000000","Black"],["#f1f5f9","Light grey"],["#173b2c","Filozen green"]].forEach(([v,n])=>bgPreset.add(new Option(n,v)));
  bgPreset.add(new Option("Custom colour","custom"));
  bgWrap.append(bgPreset,bgColor); field("Background for solid formats",bgWrap);
  const quality = make("input"); quality.type="range";quality.min="0.5";quality.max="1";quality.step="0.05";quality.value="0.9";
  const qualityText=make("span",{text:"90%"});
  const qualityWrap=style(make("div"),"display:flex;align-items:center;gap:8px");
  quality.style.width="100%";qualityWrap.append(quality,qualityText);field("Quality (JPG / WebP / AVIF)",qualityWrap);
  const note = style(make("p",{text:"PNG, WebP, AVIF and ICO keep transparency. JPG/JPEG, BMP, TIFF and GIF are exported with the selected solid background. GIF is a single still image, not an animation. ICO is resized to a maximum of 256 × 256 pixels."}),"margin:0;color:#718078;font-size:10px;line-height:1.6");
  const actions=style(make("div"),"display:flex;gap:9px;flex-wrap:wrap");
  const buttonStyle="border:0;border-radius:8px;padding:12px 17px;font-size:12px;font-weight:800;cursor:pointer";
  const process=style(make("button",{type:"button",text:"2. Remove Background with AI"}),buttonStyle+";background:#176b4a;color:#fff");
  const download=style(make("button",{type:"button",text:"Download Image"}),buttonStyle+";background:#c5f36a;color:#173b2c");download.disabled=true;
  const clear=style(make("button",{type:"button",text:"Start over"}),buttonStyle+";background:#e8efe8;color:#315b43");
  actions.append(process,clear);
  const downloadPanel=style(make("div"),"display:none;gap:12px;padding:16px;border:1px solid #cfe3d3;border-radius:12px;background:#f5fbf6");
  const downloadHeading=style(make("div",{text:"3. Your image is ready"}),"font-size:14px;font-weight:800;color:#214c35");
  const downloadHelp=style(make("p",{text:"Choose your preferred format and download the background-free image."}),"margin:0;color:#718078;font-size:11px;line-height:1.5");
  const downloadActions=style(make("div"),"display:flex;gap:9px;flex-wrap:wrap;align-items:center");
  downloadActions.append(download);downloadPanel.append(downloadHeading,downloadHelp,options,note,downloadActions);
  const previews=style(make("div"),"display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;width:100%");
  const previewCard=(title)=>{const card=style(make("div"),"min-width:0;border:1px solid #dfe7df;border-radius:6px;padding:10px;background:#fff");const heading=style(make("strong",{text:title}),"display:block;font-size:11px;color:#52645a;margin-bottom:8px");const area=style(make("div"),"display:grid;place-items:center;min-height:180px;overflow:hidden;border-radius:4px;background-color:#f3f5f1;background-image:linear-gradient(45deg,#e4e9e4 25%,transparent 25%),linear-gradient(-45deg,#e4e9e4 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e4e9e4 75%),linear-gradient(-45deg,transparent 75%,#e4e9e4 75%);background-size:18px 18px;background-position:0 0,0 9px,9px -9px,-9px 0");card.append(heading,area);previews.append(card);return area};
  const beforeArea=previewCard("Original image"),afterArea=previewCard("Background removed");
  const originalStep=style(make("div"),"display:grid;gap:10px");
  const resultStep=style(make("div"),"display:grid;gap:10px");
  originalStep.append(make("strong",{text:"Your selected image"}),beforeArea);
  resultStep.append(make("strong",{text:"2. Preview your result"}),afterArea);
  const animationStyle=make("style");animationStyle.textContent="@keyframes filozenSpin{to{transform:rotate(360deg)}}@keyframes filozenShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}@keyframes filozenPulse{0%,100%{opacity:.55}50%{opacity:1}}";wrap.append(animationStyle);
  const showProcessing=()=>{processingText=make("div",{text:"Preparing your image…"});style(processingText,"font-size:12px;font-weight:650;color:#30443a;text-align:center;line-height:1.5;max-width:95%");
    const spinner=style(make("div"),"width:34px;height:34px;border:3px solid #dce8df;border-top-color:#26845a;border-radius:50%;animation:filozenSpin .85s linear infinite");
    const shimmer=style(make("div"),"width:min(220px,85%);height:5px;border-radius:99px;background:linear-gradient(90deg,#e6eee8 0%,#9ac9a9 45%,#e6eee8 90%);background-size:200% 100%;animation:filozenShimmer 1.7s linear infinite");
    const hint=style(make("div",{text:"This may take a little while on some devices. Keep this page open."}),"font-size:10px;color:#748078;text-align:center;line-height:1.5;max-width:95%");
    const panel=style(make("div"),"display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;min-height:180px;width:100%;padding:18px;box-sizing:border-box");
    panel.append(spinner,processingText,shimmer,hint);afterArea.replaceChildren(panel);
  };
  wrap.append(intro,uploadStep,originalStep,actions,resultStep,downloadPanel);controls.append(wrap);
  originalStep.hidden=true;actions.hidden=true;resultStep.hidden=true;
  let sourceFile=null,sourceBitmap=null,resultCanvas=null,downloadName="filozen-background-removed.png",avifSupported=false,timedOut=false;
  const releaseSource=()=>{if(sourceBitmap&&sourceBitmap.close)sourceBitmap.close();sourceBitmap=null};
  const reset=()=>{releaseSource();sourceFile=null;resultCanvas=null;timedOut=false;process.textContent="2. Remove Background with AI";beforeArea.replaceChildren();afterArea.replaceChildren();download.disabled=true;downloadPanel.style.display="none";originalStep.hidden=true;actions.hidden=true;resultStep.hidden=true;process.disabled=false;upload.innerHTML='<span style="font-size:30px;line-height:1">＋</span><strong style="font-size:15px">Drop your image here</strong><span style="font-size:12px;color:#718078">or click to browse files</span><span style="font-size:10px;color:#89968d">JPG, PNG, WebP, BMP, GIF, TIFF or AVIF · Max 20 MB</span>';};
  const drawPreview=(area,canvas)=>{if(area===afterArea)processingText=null;const copy=document.createElement("canvas");copy.width=canvas.width;copy.height=canvas.height;copy.style.cssText="display:block;width:100%;height:auto;max-height:360px;object-fit:contain";const ctx=copy.getContext("2d");ctx.drawImage(canvas,0,0);area.replaceChildren(copy)};
  const checkAVIF=async()=>{const c=document.createElement("canvas");c.width=c.height=1;const b=await new Promise(resolve=>c.toBlob(resolve,"image/avif"));return !!b&&b.type==="image/avif"};
  const updateFormat=()=>{const solid=["jpeg","bmp","tiff","gif"].includes(format.value);bgWrap.parentElement.style.opacity=solid?"1":".5";bgColor.disabled=!solid;bgPreset.disabled=!solid;quality.disabled=!["jpeg","webp","avif"].includes(format.value);};
  format.addEventListener("change",updateFormat);
  bgPreset.addEventListener("change",()=>{if(bgPreset.value!=="custom")bgColor.value=bgPreset.value;});
  bgColor.addEventListener("input",()=>{bgPreset.value="custom";});
  quality.addEventListener("input",()=>qualityText.textContent=Math.round(Number(quality.value)*100)+"%");
  file.addEventListener("change",async()=>{
    reset();sourceFile=file.files&&file.files[0]||null;if(!sourceFile)return;
    if(sourceFile.size>20*1024*1024){sourceFile=null;file.value="";setStatus("This image is larger than 20 MB. Choose a smaller image to keep browser memory use manageable.");return;}
    try{
      sourceBitmap=await createImageBitmap(sourceFile);
      if(sourceBitmap.width*sourceBitmap.height>24000000){reset();file.value="";throw Error("This image is larger than 24 megapixels. Resize it first, then try again.");}
      const c=document.createElement("canvas");c.width=sourceBitmap.width;c.height=sourceBitmap.height;
      const ctx=c.getContext("2d");if(!ctx)throw Error("Your browser could not preview this image.");
      ctx.drawImage(sourceBitmap,0,0);drawPreview(beforeArea,c);
      originalStep.hidden=false;actions.hidden=false;
      upload.innerHTML='<span style="font-size:24px">✓</span><strong style="font-size:14px">'+sourceFile.name.replace(/[&<>"]/g,"")+'</strong><span style="font-size:11px;color:#718078">Image selected · Click to choose a different file</span>';
      setStatus("Image ready · "+sourceBitmap.width+" × "+sourceBitmap.height+" px · "+(sourceFile.size/1024).toFixed(1)+" KB. Choose Remove Background with AI.");
    }catch(error){reset();file.value="";setStatus(error.message||"This image could not be opened. Try JPG, PNG or WebP.");}
  });
  const loadModel=async()=>{
    if(window.__filozenBgModel)return window.__filozenBgModel;
    if(window.__filozenBgModelPromise)return window.__filozenBgModelPromise;
    window.__filozenBgModelPromise=(async()=>{
      let lastError;
      for(const src of ["https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2"]) {
        try{
          const lib=await import(src);
          const {AutoModel,AutoProcessor,env}=lib;
          if(!AutoModel||!AutoProcessor)throw Error("AI model runtime did not load correctly.");
          env.allowLocalModels=false;
          env.useBrowserCache=true;
          const modelId="Xenova/modnet";
          setStatus("Downloading the portrait AI model for first use…");
          const progress_callback=(p)=>{if(p&&p.status==="progress"&&p.file)setStatus("Downloading AI model · "+p.file+" · "+Math.round(p.progress||0)+"%");};
          const model=await AutoModel.from_pretrained(modelId,{dtype:"fp32",progress_callback});
          const processor=await AutoProcessor.from_pretrained(modelId);
          window.__filozenBgModel={model,processor,RawImage:lib.RawImage};
          return window.__filozenBgModel;
        }catch(error){lastError=error;}
      }
      window.__filozenBgModelPromise=null;
      throw Error("The AI model could not be loaded. Check your internet connection and try again. "+(lastError?.message||""));
    })();
    return window.__filozenBgModelPromise;
  };
  const makeMaskCanvas=(maskData,w,h)=>{
    const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
    const ctx=canvas.getContext("2d");const imageData=ctx.createImageData(w,h);
    for(let i=0;i<w*h;i++){const a=Math.max(0,Math.min(255,maskData[i]));const j=i*4;imageData.data[j]=255;imageData.data[j+1]=255;imageData.data[j+2]=255;imageData.data[j+3]=a;}
    ctx.putImageData(imageData,0,0);return canvas;
  };
  process.addEventListener("click",async()=>{
    if(!sourceFile){setStatus("Choose an image first.");return;}
    process.disabled=true;download.disabled=true;timedOut=false;
    showProcessing();
    setStatus("Preparing your image…");
    try{
      const ai=await loadModel();setStatus("Preparing image for AI processing…");
      const raw=await ai.RawImage.read(sourceFile);
      const {pixel_values}=await ai.processor(raw);
      setStatus("AI is detecting the person and creating a portrait mask…");
      const inferenceStarted=Date.now();
      setStatus("Running lightweight AI on your device… Please keep this tab open.");
      const prediction=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error("This image is taking longer than expected on this device. Try a smaller photo (under 10 megapixels), close other browser tabs, or use a device with more memory.")),90000);ai.model({input:pixel_values}).then(value=>{clearTimeout(timer);resolve(value);},error=>{clearTimeout(timer);reject(error);});});
      const tensor=prediction.output||prediction.logits;
      if(!tensor)throw Error("The AI model finished but returned no mask. Please try another image. If this repeats, report the browser and device.");
      const mask=ai.RawImage.fromTensor(tensor[0].mul(255).to("uint8"));
      const maskCanvas=mask.toCanvas();
      if(!maskCanvas||!maskCanvas.width||!maskCanvas.height)throw Error("The AI model returned an empty mask. Please try another image.");
      const maskCanvasScaled=document.createElement("canvas");maskCanvasScaled.width=raw.width;maskCanvasScaled.height=raw.height;
      const maskCtx=maskCanvasScaled.getContext("2d",{willReadFrequently:true});if(!maskCtx)throw Error("Your browser could not read the AI mask.");
      maskCtx.drawImage(maskCanvas,0,0,raw.width,raw.height);
      const maskPixels=maskCtx.getImageData(0,0,raw.width,raw.height).data;
      const result=document.createElement("canvas");result.width=raw.width;result.height=raw.height;
      const ctx=result.getContext("2d",{willReadFrequently:true});if(!ctx)throw Error("Your browser could not create the transparent output image.");
      ctx.drawImage(sourceBitmap,0,0,raw.width,raw.height);
      const pixels=ctx.getImageData(0,0,raw.width,raw.height);
      for(let i=0;i<raw.width*raw.height;i++){const matte=maskPixels[i*4];pixels.data[i*4+3]=Math.round(pixels.data[i*4+3]*matte/255);}
      ctx.putImageData(pixels,0,0);resultCanvas=result;drawPreview(afterArea,result);resultStep.hidden=false;downloadPanel.style.display="grid";download.disabled=false;
      setStatus("Background removed · "+raw.width+" × "+raw.height+" px · Ready in "+((Date.now()-inferenceStarted)/1000).toFixed(1)+" seconds. Choose a format and download.");
    }catch(error){const message=error.message||"Background removal failed. Try a smaller image or another browser.";setStatus(message);processingText=null;const errorPanel=style(make("div"),"display:grid;place-items:center;min-height:180px;padding:18px;text-align:center;color:#9b3d35;font-size:12px;line-height:1.6;box-sizing:border-box");errorPanel.textContent=message;afterArea.replaceChildren(errorPanel);if(message.includes("longer than expected")){timedOut=false;process.textContent="Try again";}}
    finally{process.disabled=timedOut;}
  });
  const canvasBlob=(canvas,type,q)=>new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error("This browser could not export the selected format.")),type,q));
  const flattenedCanvas=(canvas,color)=>{const c=document.createElement("canvas");c.width=canvas.width;c.height=canvas.height;const ctx=c.getContext("2d");ctx.fillStyle=color;ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(canvas,0,0);return c;};
  const bmpBlob=(canvas,color)=>{
    const flat=flattenedCanvas(canvas,color),ctx=flat.getContext("2d",{willReadFrequently:true}),w=flat.width,h=flat.height,data=ctx.getImageData(0,0,w,h).data,row=Math.ceil(w*3/4)*4,pixelBytes=row*h,size=54+pixelBytes,buf=new ArrayBuffer(size),v=new DataView(buf);
    v.setUint8(0,66);v.setUint8(1,77);v.setUint32(2,size,true);v.setUint32(10,54,true);v.setUint32(14,40,true);v.setInt32(18,w,true);v.setInt32(22,h,true);v.setUint16(26,1,true);v.setUint16(28,24,true);v.setUint32(34,pixelBytes,true);
    let o=54;for(let y=h-1;y>=0;y--){for(let x=0;x<w;x++){const i=(y*w+x)*4;v.setUint8(o++,data[i+2]);v.setUint8(o++,data[i+1]);v.setUint8(o++,data[i]);}while((o-54)%row)o++;}
    return new Blob([buf],{type:"image/bmp"});
  };
  const tiffBlob=async(canvas,color)=>{
    let utif=window.UTIF;
    if(!utif){for(const src of ["https://cdn.jsdelivr.net/npm/utif@3.1.0/UTIF.min.js","https://unpkg.com/utif@3.1.0/UTIF.min.js"]){try{await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});if(window.UTIF){utif=window.UTIF;break;}}catch{}}}
    if(!utif)throw Error("TIFF encoder could not load. Check your connection and try again.");
    const flat=flattenedCanvas(canvas,color),ctx=flat.getContext("2d"),rgba=ctx.getImageData(0,0,flat.width,flat.height).data;
    return new Blob([utif.encodeImage(rgba,flat.width,flat.height)],{type:"image/tiff"});
  };
  const gifBlob=async(canvas,color)=>{
    const mod=await import("https://cdn.jsdelivr.net/npm/gifenc@1.0.3/+esm");
    const {GIFEncoder,quantize,applyPalette}=mod;
    const flat=flattenedCanvas(canvas,color),ctx=flat.getContext("2d"),rgba=ctx.getImageData(0,0,flat.width,flat.height).data;
    const palette=quantize(rgba,256),index=applyPalette(rgba,palette),gif=GIFEncoder();
    gif.writeFrame(index,flat.width,flat.height,{palette,delay:0});
    gif.finish();return new Blob([gif.bytes()],{type:"image/gif"});
  };
  const icoBlob=async(canvas)=>{
    const scale=Math.min(1,256/canvas.width,256/canvas.height),w=Math.max(1,Math.round(canvas.width*scale)),h=Math.max(1,Math.round(canvas.height*scale));
    const c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(canvas,0,0,w,h);
    const png=await canvasBlob(c,"image/png"),bytes=new Uint8Array(await png.arrayBuffer()),header=new ArrayBuffer(22),v=new DataView(header);
    v.setUint16(0,0,true);v.setUint16(2,1,true);v.setUint16(4,1,true);v.setUint8(6,w===256?0:w);v.setUint8(7,h===256?0:h);v.setUint8(8,0);v.setUint8(9,0);v.setUint16(10,1,true);v.setUint16(12,32,true);v.setUint32(14,bytes.length,true);v.setUint32(18,22,true);
    return new Blob([header,bytes],{type:"image/x-icon"});
  };
  download.addEventListener("click",async()=>{
    if(!resultCanvas)return;download.disabled=true;setStatus("Preparing "+format.options[format.selectedIndex].text+" export…");
    try{
      const f=format.value,color=bgColor.value,q=Number(quality.value);let blob,ext;
      if(f==="png"){blob=await canvasBlob(resultCanvas,"image/png");ext="png";}
      else if(f==="jpeg"){blob=await canvasBlob(flattenedCanvas(resultCanvas,color),"image/jpeg",q);ext="jpg";}
      else if(f==="webp"){blob=await canvasBlob(resultCanvas,"image/webp",q);if(blob.type!=="image/webp")throw Error("WebP export is not supported by this browser.");ext="webp";}
      else if(f==="bmp"){blob=bmpBlob(resultCanvas,color);ext="bmp";}
      else if(f==="tiff"){blob=await tiffBlob(resultCanvas,color);ext="tiff";}
      else if(f==="gif"){blob=await gifBlob(resultCanvas,color);ext="gif";}
      else if(f==="avif"){blob=await canvasBlob(resultCanvas,"image/avif",q);if(blob.type!=="image/avif")throw Error("AVIF export is not supported by this browser. Try PNG or WebP.");ext="avif";}
      else if(f==="ico"){blob=await icoBlob(resultCanvas);ext="ico";}
      if(!blob)throw Error("Could not create the selected image format.");
      const url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download=(sourceFile.name.replace(/\.[^.]+$/,"")||"image")+"-no-background."+ext;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
      setStatus("Downloaded "+ext.toUpperCase()+" · "+(blob.size/1024).toFixed(1)+" KB · "+resultCanvas.width+" × "+resultCanvas.height+" px.");
    }catch(error){setStatus(error.message||"Could not export this format.");}
    finally{download.disabled=false;}
  });
  clear.addEventListener("click",()=>{reset();file.value="";setStatus("Cleared. Choose another image to begin.");});
  updateFormat();
  checkAVIF().then(ok=>{avifSupported=ok;const option=[...format.options].find(x=>x.value==="avif");if(option&&!ok){option.disabled=true;option.textContent="AVIF · not supported in this browser";} });
  window.addEventListener("beforeunload",releaseSource,{once:true});
}
