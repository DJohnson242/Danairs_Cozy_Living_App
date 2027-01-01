"use strict";
(() => {
 const $=s=>document.querySelector(s);
 const fields={type:$("#design-type"),title:$("#design-title"),subtitle:$("#design-subtitle"),note:$("#design-note"),size:$("#paper-size"),accent:$("#accent-colour")};
 const svg=$("#design-svg"),status=$("#save-status"),storageKey="danairs-cozy-living-creative-studio-draft-v1";
 let uploadedArtworkUrl="";
 const safeText=(v,n)=>String(v||"").trim().slice(0,n);
 const svgText=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v};
 function wrapText(node,text,maxChars,lineHeight,maxLines){
  while(node.firstChild)node.removeChild(node.firstChild);
  const words=text.split(/\s+/).filter(Boolean);const lines=[];let line="";
  for(const word of words){const candidate=line?line+" "+word:word;if(candidate.length>maxChars&&line){lines.push(line);line=word}else line=candidate}
  if(line)lines.push(line);
  lines.slice(0,maxLines).forEach((part,i)=>{const span=document.createElementNS("http://www.w3.org/2000/svg","tspan");span.setAttribute("x","397");span.setAttribute("dy",i===0?"0":String(lineHeight));span.textContent=part;node.appendChild(span)});
 }
 function render(){
  const type=fields.type.value,accent=fields.accent.value,title=safeText(fields.title.value,70)||"Your Coastal Creation",subtitle=safeText(fields.subtitle.value,100),note=safeText(fields.note.value,220);
  const square=fields.size.value==="square",height=square?794:1123;
  svg.setAttribute("viewBox",square?"0 0 794 794":"0 0 794 1123");
  const border=svg.querySelector("rect:nth-of-type(2)");if(border)border.setAttribute("stroke",accent);
  svg.querySelectorAll("path").forEach(path=>path.setAttribute("fill",accent));
  svgText("preview-brand","Danair's Cozy Living");
  const titleNode=$("#preview-title"),subtitleNode=$("#preview-subtitle"),noteNode=$("#preview-note");
  titleNode.setAttribute("y",String(Math.round(height*.48)));subtitleNode.setAttribute("y",String(Math.round(height*.535)));noteNode.setAttribute("y",String(Math.round(height*.64)));titleNode.setAttribute("fill",accent);
  wrapText(titleNode,title,type==="print"?25:23,52,2);wrapText(subtitleNode,subtitle,48,25,2);wrapText(noteNode,note,58,22,3);
  const line=svg.querySelector("line");if(line){line.setAttribute("y1",String(Math.round(height*.59)));line.setAttribute("y2",String(Math.round(height*.59)));line.setAttribute("stroke",accent)}
  $("#preview-brand").setAttribute("y",String(Math.round(height*.38)));
  const footer=svg.querySelector(".svg-footer");footer.setAttribute("y",String(Math.round(height*.91)));footer.setAttribute("fill",accent);
  $("#artboard").dataset.layout=type;$("#artboard").style.aspectRatio=square?"1 / 1":"794 / 1123";status.textContent="Unsaved changes";
 }
 function getDraft(){return{type:fields.type.value,title:safeText(fields.title.value,70),subtitle:safeText(fields.subtitle.value,100),note:safeText(fields.note.value,220),size:fields.size.value,accent:fields.accent.value,savedAt:new Date().toISOString()}}
 function loadDraft(d){if(!d||typeof d!=="object")return;fields.type.value=["planner","calendar","invitation","print"].includes(d.type)?d.type:"planner";fields.title.value=safeText(d.title,70);fields.subtitle.value=safeText(d.subtitle,100);fields.note.value=safeText(d.note,220);fields.size.value=["a4","letter","square"].includes(d.size)?d.size:"a4";fields.accent.value=["#0B4F50","#174A70","#A9C9D5","#C6A77A"].includes(d.accent)?d.accent:"#0B4F50";render();status.textContent="Draft restored"}
 Object.values(fields).forEach(field=>{field.addEventListener("input",render);field.addEventListener("change",render)});
 $("#save-draft").addEventListener("click",()=>{try{localStorage.setItem(storageKey,JSON.stringify(getDraft()));status.textContent="Draft saved on this device"}catch{status.textContent="Could not save draft";alert("This browser could not save the draft. You can still export your design.")}});
 $("#reset-design").addEventListener("click",()=>{if(!confirm("Start a fresh design? Your last saved draft will remain available."))return;fields.type.value="planner";fields.title.value="A Little More Coastal";fields.subtitle.value="A calm space to plan, dream and begin again";fields.note.value="Inspired by the colours, rhythm and simple beauty of coastal living.";fields.size.value="a4";fields.accent.value="#0B4F50";if(uploadedArtworkUrl)URL.revokeObjectURL(uploadedArtworkUrl);uploadedArtworkUrl="";const old=svg.querySelector("#uploaded-artwork");if(old)old.remove();$("#artwork-upload").value="";render()});
 $("#artwork-upload").addEventListener("change",event=>{const file=event.target.files&&event.target.files[0];if(!file)return;if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>5*1024*1024){alert("Please choose a PNG, JPG or WebP image under 5 MB.");event.target.value="";return}if(uploadedArtworkUrl)URL.revokeObjectURL(uploadedArtworkUrl);uploadedArtworkUrl=URL.createObjectURL(file);const old=svg.querySelector("#uploaded-artwork");if(old)old.remove();const image=document.createElementNS("http://www.w3.org/2000/svg","image");image.id="uploaded-artwork";image.setAttribute("href",uploadedArtworkUrl);image.setAttribute("x","247");image.setAttribute("y","115");image.setAttribute("width","300");image.setAttribute("height","190");image.setAttribute("preserveAspectRatio","xMidYMid meet");svg.insertBefore(image,svg.querySelector("#preview-brand"));status.textContent="Artwork added (not saved in draft)"});
 $("#download-svg").addEventListener("click",()=>{const clone=svg.cloneNode(true);if(uploadedArtworkUrl){const uploaded=clone.querySelector("#uploaded-artwork");if(uploaded)uploaded.remove();alert("The uploaded image is visible in the preview but is not embedded in the SVG export yet. Use Print / Save as PDF while the image is visible.")}clone.setAttribute("xmlns","http://www.w3.org/2000/svg");const blob=new Blob([new XMLSerializer().serializeToString(clone)],{type:"image/svg+xml;charset=utf-8"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="danairs-cozy-living-original-design.svg";a.click();URL.revokeObjectURL(url)});
 $("#print-design").addEventListener("click",()=>window.print());
 try{const saved=localStorage.getItem(storageKey);if(saved)loadDraft(JSON.parse(saved));else render()}catch{render()}
})();