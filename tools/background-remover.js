export async function backgroundRemoverTool({controls,status}){
 const el=(tag,attrs={})=>{const n=document.createElement(tag);for(const[k,v]of Object.entries(attrs))k==="text"?n.textContent=v:n[k]=v;return n};
 const style=(n,css)=>(n.style.cssText=css,n);
 const root=style(el("div"),"display:grid;gap:14px;width:100%;max-width:860px");
 const note=style(el("p",{text:"AI-powered subject detection for people, products and everyday objects. Processing runs in your browser; your photo is not uploaded. The first use downloads an AI model. Choose a smaller model for limited-memory phones or a larger model for better edge quality. Model files may be cached by your browser."}),"margin:0;color:#718078;font-size:12px;line-height:1.65");
 root.append(note);
 const file=el("input",{type:"file",accept:"image/jpeg,image/png,image/webp,image/bmp"});
 style(file,"width:100%;padding:12px;border:1px solid #dfe7df;border-radius:6px;background:#fff");
 root.append(file);
 const tip=style(el("p",{text:"Mobile mode is selected automatically on phones. For smoother processing on a 4 GB device, use a photo under 15 MB and close other heavy tabs first."}),"margin:0;color:#718078;font-size:11px;line-height:1.6");
 root.append(tip);
 const controlsRow=style(el("div"),"display:flex;gap:9px;flex-wrap:wrap;align-items:center");
 const quality=el("select");quality.add(new Option("Mobile · 1280 px","mobile"));quality.add(new Option("Standard · 2000 px","standard"));quality.value=(matchMedia("(max-width: 700px)").matches||((navigator.deviceMemory||4)<=4))?"mobile":"standard";
 const model=el("select");model.add(new Option("Balanced AI · recommended","isnet_fp16"));model.add(new Option("Best edge quality · larger model","isnet"));model.add(new Option("Smallest · lower memory","isnet_quint8"));model.value="isnet_fp16";
 style(model,"padding:10px;border:1px solid #dfe7df;border-radius:6px;background:#fff;max-width:100%");
 style(quality,"padding:10px;border:1px solid #dfe7df;border-radius:6px;background:#fff;max-width:100%");
 const fmt=el("select");[["image/png","PNG · transparent"],["image/webp","WebP · transparent"]].forEach(([v,t])=>fmt.add(new Option(t,v)));
 style(fmt,"padding:10px;border:1px solid #dfe7df;border-radius:6px;background:#fff;max-width:100%");
 controlsRow.append(quality,model,fmt);root.append(controlsRow);
 const cleanupRow=style(el("div"),"display:grid;gap:6px;padding:10px 12px;border:1px solid #dfe7df;border-radius:7px;background:#fbfcfa");
 const cleanupLabel=style(el("label",{text:"Edge / shadow cleanup: 22"}),"font-size:12px;font-weight:750");
 const cleanup=el("input",{type:"range",min:"0",max:"90",step:"1",value:"22"});style(cleanup,"width:100%;accent-color:#176b4a");
 const cleanupHelp=style(el("small",{text:"Raises the transparency cutoff to remove faint leftover background. Higher values can also trim fine hair or soft edges."}),"color:#718078;font-size:11px;line-height:1.5");
 cleanup.oninput=()=>cleanupLabel.textContent="Edge / shadow cleanup: "+cleanup.value;
 cleanupRow.append(cleanupLabel,cleanup,cleanupHelp);root.append(cleanupRow);
 const actions=style(el("div"),"display:flex;gap:8px;flex-wrap:wrap");
 const button=t=>style(el("button",{type:"button",text:t}),"padding:11px 16px;border:0;border-radius:6px;background:#176b4a;color:white;font-weight:800;font-size:12px;cursor:pointer");
 const run=button("Remove Background"),save=button("Download Transparent PNG"),clear=button("Clear");
 save.disabled=true;style(save,"padding:11px 16px;border:0;border-radius:6px;background:#176b4a;color:white;font-weight:800;font-size:12px;cursor:pointer;opacity:.55");actions.append(run,save,clear);root.append(actions);
 const previews=style(el("div"),"display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px");
 const areas=[];
 for(const title of ["Original image","AI background removed"]){
  const card=style(el("div"),"border:1px solid #dfe7df;border-radius:7px;padding:10px;min-width:0");
  card.append(style(el("b",{text:title}),"font-size:12px;display:block;margin-bottom:8px"));
  const area=style(el("div"),"min-height:150px;display:grid;place-items:center;overflow:hidden;border-radius:4px;background-color:#f3f5f1;background-image:linear-gradient(45deg,#e4e9e4 25%,transparent 25%),linear-gradient(-45deg,#e4e9e4 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e4e9e4 75%),linear-gradient(-45deg,transparent 75%,#e4e9e4 75%);background-size:18px 18px");
  card.append(area);previews.append(card);areas.push(area);
 }
 root.append(previews);controls.append(root);
 let source=null,outputBlob=null,originalUrl=null,resultUrl=null,busy=false;
 const say=t=>status.textContent=t;
 const show=(area,url)=>{const img=el("img",{src:url,alt:"Background removal preview"});style(img,"display:block;width:100%;height:auto;max-height:520px;object-fit:contain");area.replaceChildren(img)};
 const revoke=()=>{if(originalUrl)URL.revokeObjectURL(originalUrl);if(resultUrl)URL.revokeObjectURL(resultUrl);originalUrl=resultUrl=null};
 const setBusy=v=>{busy=v;run.disabled=v;clear.disabled=v;file.disabled=v;quality.disabled=v;model.disabled=v;fmt.disabled=v;run.style.opacity=v?".6":"1";};
 quality.onchange=()=>{if(file.files?.[0])file.onchange();};
 file.onchange=async()=>{
  outputBlob=null;save.disabled=true;save.style.opacity=".55";revoke();areas.forEach(a=>a.replaceChildren());
  source=file.files?.[0];if(!source)return;
  if(source.size>15*1024*1024){file.value="";source=null;return say("This image is over 15 MB. Please choose a smaller image for mobile safety.");}
  try{
   const bmp=await createImageBitmap(source);
   if(bmp.width*bmp.height>50000000){bmp.close();throw Error("This image is over 50 megapixels. Resize it before uploading.");}
   const max=quality.value==="mobile"?1280:2000,scale=Math.min(1,max/Math.max(bmp.width,bmp.height));
   const c=el("canvas");c.width=Math.max(1,Math.round(bmp.width*scale));c.height=Math.max(1,Math.round(bmp.height*scale));
   const cx=c.getContext("2d");cx.drawImage(bmp,0,0,c.width,c.height);bmp.close();
   const prepared=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error("Could not prepare this image.")),"image/jpeg",.92));
   source=prepared;originalUrl=URL.createObjectURL(prepared);show(areas[0],originalUrl);
   say("Image ready ("+c.width+" × "+c.height+"). Press Remove Background. The first run downloads the AI model.");
  }catch(e){source=null;file.value="";say(e.message||"Could not open this image.");}
 };
 run.onclick=async()=>{
  if(busy)return;if(!source)return say("Choose an image first.");
  setBusy(true);outputBlob=null;save.disabled=true;save.style.opacity=".55";areas[1].replaceChildren();
  say("Loading the compact AI engine. First use may take a little longer while the model downloads…");
  try{
   const mod=await import("https://esm.sh/@imgly/background-removal@1.7.0");
   const remove=mod.default||mod.imglyRemoveBackground||mod.removeBackground;
   if(typeof remove!=="function")throw Error("The AI engine could not be loaded. Please refresh and try again.");
   const config={
    model:model.value,
    device:"cpu",
    proxyToWorker:true,
    output:{format:fmt.value,quality:.92},
    progress:(key,current,total)=>{
     if(total>0){const pct=Math.max(0,Math.min(100,Math.round(current/total*100)));say((/model/i.test(key)?"Downloading AI model":"Preparing AI engine")+" · "+pct+"% — keep this tab open.");}
    }
   };
   say("AI is analysing the subject and separating it from the background…");
   const blob=await remove(source,config);
   if(!(blob instanceof Blob)||blob.size<100)throw Error("The AI engine returned an invalid result. Your original image is unchanged.");
   say("Cleaning faint background pixels and edge shadows…");
   const processed=await createImageBitmap(blob);
   const canvas=el("canvas");canvas.width=processed.width;canvas.height=processed.height;
   const context=canvas.getContext("2d",{willReadFrequently:true});context.drawImage(processed,0,0);processed.close();
   const pixels=context.getImageData(0,0,canvas.width,canvas.height),cutoff=Number(cleanup.value);
   if(cutoff>0){for(let i=3;i<pixels.data.length;i+=4){const a=pixels.data[i];pixels.data[i]=a<=cutoff?0:Math.min(255,Math.round((a-cutoff)*255/(255-cutoff)));}}
   context.putImageData(pixels,0,0);
   outputBlob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("Could not prepare the cleaned image.")),fmt.value,.98));
   resultUrl=URL.createObjectURL(outputBlob);show(areas[1],resultUrl);
   save.disabled=false;save.style.opacity="1";save.textContent="Download "+(fmt.value==="image/webp"?"WebP":"PNG");
   say("Background removal finished. Review the preview before downloading. Fine hair and very similar foreground/background colours may still need manual editing.");
  }catch(e){
   outputBlob=null;save.disabled=true;save.style.opacity=".55";
   const m=String(e?.message||e||"");
   say(/memory|allocate|out of memory/i.test(m)?"This phone/browser ran out of memory. Try Mobile mode, a smaller image, and close other tabs before retrying.":("Background removal failed: "+(m.slice(0,220)||"Please check your connection and try again.")));
  }finally{setBusy(false);}
 };
 save.onclick=()=>{
  if(!outputBlob)return;
  const ext=fmt.value==="image/webp"?"webp":"png",name=(file.files?.[0]?.name||"image").replace(/\.[^.]+$/,"");
  const a=el("a",{href:resultUrl,download:name+"-background-removed."+ext});document.body.append(a);a.click();a.remove();
  say("Download started. Your original image remains unchanged.");
 };
 clear.onclick=()=>{outputBlob=null;source=null;file.value="";revoke();areas.forEach(a=>a.replaceChildren());save.disabled=true;save.style.opacity=".55";say("Cleared. Choose another image.");};
}
