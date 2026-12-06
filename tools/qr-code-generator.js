export function qrCodeTool({ controls, status }) {
  const el = (tag, attrs = {}) => {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === "text") node.textContent = value;
      else if (key === "className") node.className = value;
      else node[key] = value;
    });
    return node;
  };
  const style = (node, css) => { node.style.cssText = css; return node; };
  const wrap = style(el("div", {className:"filozen-qr-workspace"}), "display:grid;gap:18px;width:100%;max-width:820px");
  const polish = el("style");
  polish.textContent = `
    .filozen-qr-workspace{color:#1b3025}
    .filozen-qr-workspace>p:first-child{font-size:13px!important;line-height:1.75!important;color:#64786c!important;background:linear-gradient(135deg,#f2f8f2,#fbfdfb);border:1px solid #e2ece3;border-radius:12px;padding:14px 16px}
    .filozen-qr-workspace label{font-size:12px!important;font-weight:700!important;color:#385545!important;gap:8px!important}
    .filozen-qr-workspace select,.filozen-qr-workspace input:not([type=checkbox]):not([type=color]),.filozen-qr-workspace textarea{width:100%!important;min-height:44px!important;padding:11px 13px!important;border:1px solid #d7e3d9!important;border-radius:10px!important;background:#fff!important;color:#20392b!important;font:500 13px 'DM Sans',sans-serif!important;box-shadow:0 1px 2px rgba(25,55,40,.03);transition:border-color .18s,box-shadow .18s}
    .filozen-qr-workspace textarea{min-height:92px!important;line-height:1.6!important;resize:vertical}
    .filozen-qr-workspace select:focus,.filozen-qr-workspace input:focus,.filozen-qr-workspace textarea:focus{outline:0!important;border-color:#39865b!important;box-shadow:0 0 0 4px rgba(57,134,91,.11)!important}
    .filozen-qr-workspace>label:first-of-type{max-width:100%;margin:0 0 2px!important;padding:12px 14px!important;border:1px solid #cfe4d4!important;border-left:5px solid #176b4a!important;border-radius:11px!important;background:linear-gradient(100deg,#eaf6ed 0%,#f5fbf5 72%,#fff 100%)!important;box-shadow:0 3px 10px rgba(23,59,44,.06)!important}
    .panel.active .controls .filozen-qr-workspace>label:first-of-type{font-size:14px!important;font-weight:850!important;line-height:1.35!important;letter-spacing:-.15px!important;color:#176b4a!important;gap:8px!important}
    .panel.active .controls .filozen-qr-workspace>label:first-of-type select{min-height:44px!important;border:1px solid #d7e3d9!important;border-radius:10px!important;background:#fff!important;color:#20392b!important;font-size:13px!important;font-weight:600!important;padding:11px 13px!important;box-shadow:0 1px 2px rgba(25,55,40,.03)!important}
    .panel.active .controls .filozen-qr-workspace>label:first-of-type select:focus{outline:3px solid rgba(57,134,91,.16)!important;outline-offset:2px!important}
    .filozen-qr-workspace>div:nth-of-type(2),.filozen-qr-workspace>div:nth-of-type(3){background:#f8faf7;border:1px solid #e3ebe3;border-radius:13px;padding:15px}
    .filozen-qr-workspace input[type=color]{width:100%!important;height:44px!important;border:1px solid #dce7dd!important;border-radius:9px!important;padding:4px!important;background:#fff!important}
    .filozen-qr-workspace input[type=checkbox]{width:17px;height:17px;accent-color:#176b4a}
    .filozen-qr-workspace button{min-height:43px!important;padding:11px 17px!important;border-radius:9px!important;font:700 12px 'DM Sans',sans-serif!important;letter-spacing:.1px;transition:transform .16s,box-shadow .16s,filter .16s}
    .filozen-qr-workspace button:hover:not(:disabled){transform:translateY(-1px);filter:brightness(.98);box-shadow:0 6px 15px rgba(23,59,44,.12)}
    .filozen-qr-workspace button:active:not(:disabled){transform:translateY(0);box-shadow:none}
    .filozen-qr-workspace button:focus-visible{outline:3px solid rgba(57,134,91,.22);outline-offset:2px}
    .filozen-qr-workspace button:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}
    .filozen-qr-workspace section{padding:19px!important;border:1px solid #dce8de!important;border-radius:14px!important;background:#fff!important;box-shadow:0 8px 24px rgba(25,55,40,.055)}
    .filozen-qr-workspace section h3{font-size:17px!important;letter-spacing:-.3px}
    .filozen-qr-workspace section>div:nth-of-type(1){min-height:270px!important;border:1px dashed #c5d8c9!important;border-radius:11px!important;background:linear-gradient(145deg,#f7faf7,#fff)!important}
    .filozen-qr-workspace section>div:nth-of-type(2){border:1px solid #e3ebe3!important;border-radius:11px!important;background:#f7faf7!important;padding:15px!important}
    .filozen-qr-workspace section p{font-size:11px!important;line-height:1.65!important}
    @media(max-width:560px){.filozen-qr-workspace{gap:14px!important}.filozen-qr-workspace>div:nth-of-type(2),.filozen-qr-workspace>div:nth-of-type(3){padding:12px}.filozen-qr-workspace section{padding:13px!important}.filozen-qr-workspace section>div:nth-of-type(1){min-height:230px!important}}
  `;
  wrap.append(polish);
  const intro = style(el("p", {text:"Create a free static QR code for a link, text, Wi-Fi network, email, phone number or SMS. Your content is processed in this browser."}), "margin:0;color:#718078;font-size:12px;line-height:1.6");
  const typeLabel = style(el("label", {text:"QR code type"}), "display:grid;gap:6px;font-size:11px;font-weight:700;color:#52645a");
  const type = style(el("select"),"width:100%;border:1px solid #dfe7df;border-radius:5px;padding:10px;background:#fff;color:#17251f;font:12px DM Sans,sans-serif");
  [["url","Website URL"],["text","Plain text"],["wifi","Wi-Fi network"],["email","Email"],["phone","Phone number"],["sms","SMS message"]].forEach(([v,n])=>type.add(new Option(n,v)));
  typeLabel.append(type);
  const fields = style(el("div"), "display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:11px");
  const makeField = (label, placeholder, key, inputType="text") => {
    const box=style(el("label"),"display:grid;gap:6px;font-size:11px;font-weight:700;color:#52645a");
    const input=el(inputType==="textarea"?"textarea":"input");
    if(inputType!=="textarea")input.type=inputType;
    input.placeholder=placeholder;
    input.setAttribute("aria-label",label);
    input.style.cssText="width:100%;min-width:0;border:1px solid #dfe7df;border-radius:5px;padding:11px;background:#fff;color:#17251f;font:13px 'DM Sans',sans-serif;outline-color:#176b4a";
    if(inputType==="textarea"){input.rows=4;input.style.resize="vertical";}
    box.append(el("span",{text:label}),input);
    fields.append(box);
    return input;
  };
  const primary=makeField("Website URL or text","https://example.com","content","textarea");
  primary.value="https://example.com";
  const ssid=makeField("Wi-Fi network name (SSID)","Your Wi-Fi name","ssid");
  const password=makeField("Wi-Fi password","Password (if required)","password","password");
  const securityBox=style(el("label"),"display:grid;gap:6px;font-size:11px;font-weight:700;color:#52645a");
  const security=style(el("select"),"width:100%;border:1px solid #dfe7df;border-radius:5px;padding:10px;background:#fff;color:#17251f;font:12px DM Sans,sans-serif");[["WPA","WPA / WPA2"],["WEP","WEP"],["nopass","No password"]].forEach(([v,n])=>security.add(new Option(n,v)));
  securityBox.append(el("span",{text:"Security"}),security);fields.append(securityBox);
  const hiddenBox=style(el("label"),"display:flex;align-items:center;gap:8px;font-size:11px;color:#52645a");
  const hidden=el("input");hidden.type="checkbox";hiddenBox.append(hidden,el("span",{text:"Hidden Wi-Fi network"}));fields.append(hiddenBox);
  const email=makeField("Email address","name@example.com","email","email");
  const subject=makeField("Email subject (optional)","Subject","subject");
  const body=makeField("Email message (optional)","Message","body","textarea");
  const phone=makeField("Phone number","International format recommended","phone","tel");
  const smsNumber=makeField("SMS phone number","+1234567890","smsnumber","tel");
  const smsMessage=makeField("SMS message","Your message","smsmessage","textarea");
  const setVisible=(nodes,visible)=>nodes.forEach(n=>n.style.display=visible?"":"none");
  const primaryGroup=[primary.parentElement],wifiGroup=[ssid.parentElement,password.parentElement,securityBox,hiddenBox],emailGroup=[email.parentElement,subject.parentElement,body.parentElement],phoneGroup=[phone.parentElement],smsGroup=[smsNumber.parentElement,smsMessage.parentElement];
  const updateFields=()=>{
    setVisible(primaryGroup,type.value==="url"||type.value==="text");
    setVisible(wifiGroup,type.value==="wifi");
    setVisible(emailGroup,type.value==="email");
    setVisible(phoneGroup,type.value==="phone");
    setVisible(smsGroup,type.value==="sms");
    securityBox.style.display=type.value==="wifi"?"":"none";
    hiddenBox.style.display=type.value==="wifi"?"":"none";
    password.parentElement.style.display=type.value==="wifi"&&security.value!=="nopass"?"":"none";
  };
  type.addEventListener("change",updateFields);security.addEventListener("change",updateFields);
  const options=style(el("div"),"display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:11px");
  const optionField=(label,node)=>{const box=style(el("label"),"display:grid;gap:6px;font-size:11px;font-weight:700;color:#52645a");box.append(el("span",{text:label}),node);options.append(box);};
  const size=style(el("select"),"width:100%;border:1px solid #dfe7df;border-radius:5px;padding:10px;background:#fff;color:#17251f;font:12px DM Sans,sans-serif");[256,320,512,768,1024].forEach(n=>size.add(new Option(n+" × "+n+" px",String(n))));size.value="512";optionField("Image size",size);
  const foreground=el("input");foreground.type="color";foreground.value="#173b2c";foreground.style.cssText="width:100%;height:40px;border:1px solid #dfe7df;border-radius:5px;padding:4px;background:#fff";optionField("QR color",foreground);
  const background=el("input");background.type="color";background.value="#ffffff";background.style.cssText=foreground.style.cssText;optionField("Background color",background);
  const buttonStyle="border:0;border-radius:6px;padding:12px 18px;font-size:12px;font-weight:800;cursor:pointer";
  const generateArea=style(el("div"),"display:flex;gap:9px;flex-wrap:wrap;align-items:center");
  const generate=style(el("button",{type:"button",text:"Generate QR Code"}),buttonStyle+";background:#176b4a;color:#fff;min-height:44px");
  generateArea.append(generate);
  const resultPanel=style(el("section"),"display:grid;gap:13px;padding:16px;border:1px solid #dfe7df;border-radius:9px;background:#fff");
  resultPanel.style.display="none";
  const resultHeading=style(el("h3",{text:"Your QR code"}),"margin:0;color:#17251f;font-size:16px;font-weight:800");
  const preview=style(el("div"),"display:grid;place-items:center;min-height:250px;padding:20px;border:1px dashed #cbd8ce;border-radius:7px;background:#f8faf7");
  const placeholder=style(el("div",{text:"Your QR code preview will appear here"}),"color:#718078;font-size:12px;text-align:center");
  preview.append(placeholder);
  const downloadPanel=style(el("div"),"display:grid;gap:10px;padding:14px;border:1px solid #e3ebe3;border-radius:7px;background:#f8faf7");
  const downloadHeading=style(el("strong",{text:"Download or copy your QR code"}),"color:#173b2c;font-size:13px");
  const downloadActions=style(el("div"),"display:flex;gap:9px;flex-wrap:wrap");
  const download=style(el("button",{type:"button",text:"Download PNG"}),buttonStyle+";background:#c5f36a;color:#173b2c");download.disabled=true;
  const copy=style(el("button",{type:"button",text:"Copy QR Image"}),buttonStyle+";background:#e8efe8;color:#315b43");copy.disabled=true;
  downloadActions.append(download,copy);
  const note=style(el("p",{text:"This is a static QR code. Its information cannot be changed after printing. Keep good contrast and scan-test the downloaded image before printing."}),"margin:0;color:#718078;font-size:10px;line-height:1.6");
  downloadPanel.append(downloadHeading,downloadActions,note);
  resultPanel.append(resultHeading,preview,downloadPanel);
  wrap.append(intro,typeLabel,fields,options,generateArea,resultPanel);
  controls.append(wrap);
  let canvas=null,generatedPayload="";
  const escapeWifi=value=>String(value).replace(/[\\;,:"]/g,char=>"\\"+char);
  const required=value=>String(value||"").trim();
  const buildPayload=()=>{
    if(type.value==="url"){
      const raw=required(primary.value);if(!raw)throw Error("Enter a website URL.");
      let parsed;try{parsed=new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)?raw:"https://"+raw);}catch{throw Error("Enter a valid website URL.");}
      if(!["http:","https:"].includes(parsed.protocol))throw Error("Use a website address beginning with http:// or https://.");
      return parsed.toString();
    }
    if(type.value==="text")return required(primary.value);
    if(type.value==="wifi"){
      const name=required(ssid.value);if(!name)throw Error("Enter your Wi-Fi network name.");
      const pass=required(password.value);if(security.value!=="nopass"&&!pass)throw Error("Enter the Wi-Fi password, or choose No password.");
      return "WIFI:T:"+security.value+";S:"+escapeWifi(name)+";"+(security.value==="nopass"?"":"P:"+escapeWifi(pass)+";")+"H:"+(hidden.checked?"true":"false")+";;";
    }
    if(type.value==="email"){
      const address=required(email.value);if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))throw Error("Enter a valid email address.");
      const params=new URLSearchParams();if(required(subject.value))params.set("subject",subject.value.trim());if(required(body.value))params.set("body",body.value.trim());
      return "mailto:"+address+(params.toString()?"?"+params.toString():"");
    }
    if(type.value==="phone"){const number=required(phone.value);if(!/^\+?[0-9().\-\s]{5,25}$/.test(number))throw Error("Enter a valid phone number.");return "tel:"+number.replace(/[\s().-]/g,"");}
    if(type.value==="sms"){const number=required(smsNumber.value);if(!/^\+?[0-9().\-\s]{5,25}$/.test(number))throw Error("Enter a valid SMS phone number.");return "SMSTO:"+number.replace(/[\s().-]/g,"")+":"+(smsMessage.value||"");}
    return "";
  };
  const loadLibrary=async()=>{
    if(window.__filozenQRCode)return window.__filozenQRCode;
    let lastError;
    for(const src of ["https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm","https://esm.sh/qrcode@1.5.4"]){
      try{
        const mod=await import(src);const lib=mod.default||mod;
        if(typeof lib.toCanvas==="function"){window.__filozenQRCode=lib;return lib;}
        if(typeof mod.toCanvas==="function"){window.__filozenQRCode=mod;return mod;}
        lastError=Error("QR library loaded but its canvas generator was unavailable.");
      }catch(error){lastError=error;}
    }
    throw Error("QR generator could not load. Check your internet connection and try again.");
  };
  const setStatus=message=>{status.textContent=message;};
  generate.addEventListener("click",async()=>{
    generate.disabled=true;download.disabled=true;copy.disabled=true;resultPanel.style.display="none";canvas=null;generatedPayload="";setStatus("Preparing your QR code…");
    try{
      const payload=buildPayload();if(!payload)throw Error("Enter the information you want to put in your QR code.");
      const byteLength=new TextEncoder().encode(payload).length;if(byteLength>2500)throw Error("This content is too long for this QR generator. Shorten it to 2,500 UTF-8 bytes or less.");
      const lib=await loadLibrary(),sizeValue=Number(size.value);
      const nextCanvas=document.createElement("canvas");
      await lib.toCanvas(nextCanvas,payload,{width:sizeValue,margin:4,errorCorrectionLevel:"M",color:{dark:foreground.value,light:background.value}});
      nextCanvas.style.cssText="display:block;width:min(100%,360px);height:auto;image-rendering:pixelated;background:#fff";
      preview.replaceChildren(nextCanvas);canvas=nextCanvas;generatedPayload=payload;
      download.disabled=false;copy.disabled=false;resultPanel.style.display="grid";
      setStatus("QR code ready · "+byteLength+" bytes · "+sizeValue+" × "+sizeValue+" px · Static code");
    }catch(error){setStatus(error.message||"Could not generate this QR code. Check the information and try again.");}
    finally{generate.disabled=false;}
  });
  download.addEventListener("click",()=>{
    if(!canvas)return;canvas.toBlob(blob=>{
      if(!blob){setStatus("Your browser could not export the QR image. Try another browser.");return;}
      const url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="filozen-qr-code.png";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
      setStatus("PNG downloaded. Scan-test it before printing.");
    },"image/png");
  });
  copy.addEventListener("click",async()=>{
    if(!canvas)return;
    try{
      if(!navigator.clipboard?.write||typeof ClipboardItem==="undefined")throw Error("Image clipboard is not supported in this browser. Use Download PNG instead.");
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));if(!blob)throw Error("Could not prepare the QR image for copying.");
      await navigator.clipboard.write([new ClipboardItem({"image/png":blob})]);setStatus("QR image copied to clipboard.");
    }catch(error){setStatus(error.message||"Could not copy the QR image. Use Download PNG instead.");}
  });
  updateFields();
}
