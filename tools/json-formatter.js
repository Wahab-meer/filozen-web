export function jsonFormatterTool({ controls, status }) {
  const el = (tag, props = {}) => {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([k,v]) => { if (k === "text") node.textContent = v; else node[k] = v; });
    return node;
  };
  const wrap = el("div"); wrap.style.cssText = "display:grid;gap:13px;width:100%";
  const intro = el("p", {text:"Paste JSON below to format, minify or validate it. Processing stays in this browser."});
  intro.style.cssText = "margin:0;color:#718078;font-size:12px;line-height:1.6";
  const label = el("label", {text:"JSON input"}); label.style.cssText="font-size:12px;font-weight:800;color:#315b43";
  const input = el("textarea", {placeholder:'{\n  "name": "Filozen",\n  "tools": ["format", "validate"]\n}', spellcheck:false});
  input.setAttribute("aria-label","JSON input"); input.rows=10;
  input.style.cssText="display:block;width:100%;min-height:210px;resize:vertical;padding:14px;border:1px solid #dfe7df;border-radius:6px;background:#fff;color:#17251f;font:13px/1.6 ui-monospace,Consolas,monospace;outline-color:#176b4a";
  const options=el("div"); options.style.cssText="display:flex;gap:12px;align-items:center;flex-wrap:wrap";
  const indentLabel=el("label",{text:"Indent"}); indentLabel.style.cssText="font-size:11px;color:#52645a;display:flex;gap:7px;align-items:center";
  const indent=el("select"); [["2","2 spaces"],["4","4 spaces"],["tab","Tab"]].forEach(([v,t])=>{const o=el("option",{value:v,text:t});indent.append(o)});
  indent.style.cssText="padding:8px;border:1px solid #dfe7df;border-radius:5px;background:#fff"; indentLabel.append(indent);
  const sortLabel=el("label"); sortLabel.style.cssText="display:flex;align-items:center;gap:7px;font-size:11px;color:#52645a";
  const sort=el("input",{type:"checkbox"}); sortLabel.append(sort,document.createTextNode("Sort object keys")); options.append(indentLabel,sortLabel);
  const actions=el("div"); actions.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
  const addButton=(text,primary=false)=>{const b=el("button",{type:"button",text});b.style.cssText="border:0;border-radius:5px;padding:10px 13px;font-size:11px;font-weight:800;cursor:pointer;background:"+(primary?"#176b4a;color:#fff":"#e8efe8;color:#315b43");actions.append(b);return b};
  const format=addButton("Format JSON",true), minify=addButton("Minify"), validate=addButton("Validate");
  const outLabel=el("label",{text:"Output"});outLabel.style.cssText=label.style.cssText;
  const output=el("textarea",{readOnly:true,placeholder:"Formatted or minified JSON appears here…",spellcheck:false});output.setAttribute("aria-label","JSON output");output.rows=10;output.style.cssText=input.style.cssText+";background:#f8faf7";
  const outActions=el("div");outActions.style.cssText="display:flex;gap:8px;flex-wrap:wrap";
  const makeAction=(text)=>{const b=el("button",{type:"button",text});b.style.cssText="border:0;border-radius:5px;padding:10px 13px;font-size:11px;font-weight:800;cursor:pointer;background:#e8efe8;color:#315b43";outActions.append(b);return b};
  const copy=makeAction("Copy output"),download=makeAction("Download .json"),clear=makeAction("Clear all");
  const note=el("span",{text:"Maximum input size: 2 MB. Avoid pasting passwords or access tokens into online tools."});note.style.cssText="font-size:10px;line-height:1.5;color:#718078";
  wrap.append(intro,label,input,options,actions,outLabel,output,outActions,note);controls.append(wrap);
  const sortDeep=value=>{if(Array.isArray(value))return value.map(sortDeep);if(value&&typeof value==="object")return Object.fromEntries(Object.keys(value).sort((a,b)=>a.localeCompare(b)).map(k=>[k,sortDeep(value[k])]));return value};
  const parse=()=>{const raw=input.value;if(!raw.trim())throw Error("Paste JSON into the input box first.");if(new Blob([raw]).size>2097152)throw Error("Input is larger than 2 MB. Use a smaller JSON section.");try{return JSON.parse(raw)}catch(e){const m=e.message||"Invalid JSON syntax.";let line=null,col=null;const lc=m.match(/line\s+(\d+)\s+column\s+(\d+)/i),p=m.match(/position\s+(\d+)/i);if(lc){line=+lc[1];col=+lc[2]}else if(p){const before=raw.slice(0,+p[1]).split("\n");line=before.length;col=before[before.length-1].length+1}throw Error("Invalid JSON"+(line?" · line "+line+", column "+col:"")+". "+m)}};
  const run=mode=>{try{let value=parse();if(sort.checked)value=sortDeep(value);if(mode==="validate"){status.textContent="Valid JSON · Syntax check passed.";return}output.value=mode==="minify"?JSON.stringify(value):JSON.stringify(value,null,indent.value==="tab"?"\t":Number(indent.value));status.textContent=(mode==="minify"?"JSON minified":"JSON formatted")+" successfully · "+output.value.length.toLocaleString()+" characters."}catch(e){status.textContent=e.message||"Could not process this JSON."}};
  format.addEventListener("click",()=>run("format"));minify.addEventListener("click",()=>run("minify"));validate.addEventListener("click",()=>run("validate"));
  copy.addEventListener("click",async()=>{if(!output.value){status.textContent="Format or minify JSON first.";return}try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(output.value);status.textContent="Output copied to clipboard."}catch{output.focus();output.select();status.textContent=document.execCommand("copy")?"Output copied to clipboard.":"Copy is not available in this browser."}});
  download.addEventListener("click",()=>{if(!output.value){status.textContent="Format or minify JSON first.";return}const url=URL.createObjectURL(new Blob([output.value],{type:"application/json;charset=utf-8"}));const a=el("a",{href:url,download:"filozen-formatted.json"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);status.textContent="JSON file download started."});
  clear.addEventListener("click",()=>{input.value="";output.value="";status.textContent="Cleared. Paste JSON to start again.";input.focus()});
  input.addEventListener("input",()=>{if(!input.value)output.value="";status.textContent=input.value?input.value.length.toLocaleString()+" input characters.":"Paste JSON to get started."});
  status.textContent="Paste JSON to get started.";
}