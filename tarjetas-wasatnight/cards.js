(() => {
  "use strict";
  const {regions, proposals, cardSvg, tagline} = window.cards;
  const byId = id => document.getElementById(id);
  const controls = Object.fromEntries(["region","face","bleed","proposal","resolution"].map(id => [id, byId(id)]));
  const faces = {front:"Frontal", back:"Posterior"};
  const params = new URLSearchParams(location.search);
  const isCapture = params.get("modo") === "captura";
  const activeUrls = new Set();
  let toolsPromise;

  function setup() {
    for (const key of ["region","face","proposal","resolution"]) {
      const value = params.get(key);
      if ([...controls[key].options].some(option => option.value === value)) {
        controls[key].value = value;
      }
    }
    controls.bleed.checked = params.get("sangrado") === "1";
  }

  function selection() {
    const region = controls.region.value;
    const proposal = controls.proposal.value;
    const face = controls.face.value;
    const bleed = controls.bleed.checked;
    return {
      region, proposal, face, bleed, dpi:Number(controls.resolution.value),
      sides:face === "both" ? ["front","back"] : [face],
      size:bleed ? [96,61] : [90,55]
    };
  }

  function objectUrl(content, type) {
    const url = URL.createObjectURL(new Blob([content], {type}));
    activeUrls.add(url);
    return url;
  }

  function makeArt(proposal, side, settings) {
    const image = document.createElement("img");
    image.alt = side === "front"
      ? `Frontal. Wasatnight. ${tagline}.`
      : `Posterior. Wasatnight. Desarrollo web personalizado, aplicaciones a medida, automatizaciones con IA y diseño y soluciones digitales. ${regions[settings.region].phone}. Atención comercial en ${regions[settings.region].name}. Descubre lo que podemos crear para tu negocio. Código QR de Software Solutions.`;
    image.decoding = "async";
    image.src = objectUrl(cardSvg(proposal,side,settings.region,settings.bleed), "image/svg+xml");
    return image;
  }

  function renderGallery() {
    for (const url of activeUrls) URL.revokeObjectURL(url);
    activeUrls.clear();
    const settings = selection();
    byId("measure").textContent = settings.size.join(" × ") + " mm";
    const gallery = byId("gallery");
    gallery.replaceChildren();
    for (const [key,proposal] of Object.entries(proposals)) {
      const section = document.createElement("section");
      section.className = "proposal";
      section.setAttribute("aria-labelledby", "proposal-"+key);
      section.innerHTML = `<header class="proposal-head"><h2 id="proposal-${key}"><span>${key}</span> ${proposal.name}</h2><p>${proposal.detail}</p></header><div class="cards"></div>`;
      const row = section.querySelector(".cards");
      row.classList.toggle("single",settings.sides.length === 1);
      for (const side of settings.sides) {
        const figure = document.createElement("figure");
        figure.className = "card";
        figure.dataset.side = side;
        figure.innerHTML = `<figcaption>${faces[side]}</figcaption><div class="art"></div>`;
        const art = figure.querySelector(".art");
        art.classList.toggle("bleeding",settings.bleed);
        art.append(makeArt(key,side,settings));
        row.append(figure);
      }
      gallery.append(section);
    }
  }

  function renderCapture() {
    const settings = selection();
    const stage = byId("capture-stage");
    stage.style.setProperty("--card-width", pixels(settings.size[0],settings.dpi)+"px");
    for (const side of settings.sides) stage.append(makeArt(settings.proposal,side,settings));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        const next = new URL(location.href);
        next.searchParams.delete("modo");
        location.assign(next.href);
      }
    });
  }

  function openCapture() {
    const settings = selection();
    const target = new URL(location.href);
    target.search = new URLSearchParams({
      modo:"captura", proposal:settings.proposal, face:settings.face,
      region:settings.region, resolution:settings.dpi, sangrado:settings.bleed ? "1" : "0"
    }).toString();
    window.open(target.href, "_blank", "noopener");
  }

  function pixels(mm,dpi) { return Math.round(mm*dpi/25.4); }

  async function png(svg,settings) {
    const url = URL.createObjectURL(new Blob([svg],{type:"image/svg+xml"}));
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      const canvas = document.createElement("canvas");
      [canvas.width,canvas.height] = settings.size.map(mm=>pixels(mm,settings.dpi));
      const context = canvas.getContext("2d",{alpha:false});
      context.imageSmoothingQuality = "high";
      context.drawImage(image,0,0,canvas.width,canvas.height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve,"image/png"));
      if (!blob) throw new Error("No se pudo rasterizar el diseño.");
      const original = new Uint8Array(await blob.arrayBuffer());
      return pngDensity(original,settings.dpi);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function pngDensity(original,dpi) {
    const chunk = new Uint8Array(21);
    const view = new DataView(chunk.buffer);
    view.setUint32(0,9);
    chunk.set([112,72,89,115],4); // pHYs
    const density = Math.round(dpi/0.0254);
    view.setUint32(8,density);
    view.setUint32(12,density);
    chunk[16] = 1;
    let crc = 0xffffffff;
    for (const byte of chunk.subarray(4,17)) {
      crc ^= byte;
      for (let bit=0;bit<8;bit++) crc = (crc>>>1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    view.setUint32(17,(crc^0xffffffff)>>>0);
    const input = new DataView(original.buffer,original.byteOffset,original.byteLength);
    const parts = [original.subarray(0,8)];
    for (let offset=8;offset<original.length;) {
      const end = offset+input.getUint32(offset)+12;
      const kind = String.fromCharCode(...original.subarray(offset+4,offset+8));
      if (kind !== "pHYs") parts.push(original.subarray(offset,end));
      if (kind === "IHDR") parts.push(chunk);
      offset = end;
    }
    return joinBytes(parts);
  }

  function joinBytes(parts) {
    const bytes = new Uint8Array(parts.reduce((total,part)=>total+part.length,0));
    let offset=0;
    for (const part of parts) { bytes.set(part,offset); offset+=part.length; }
    return bytes;
  }

  function loadPrintTools() {
    if (!toolsPromise) {
      toolsPromise = new Promise((resolve,reject) => {
        const script = document.createElement("script");
        script.src = "cards-assets/print-tools.js";
        script.onload = () => resolve(window.printTools);
        script.onerror = () => {script.remove(); reject(new Error("Faltan las librerías locales de exportación."));};
        document.head.append(script);
      }).catch(error => {toolsPromise = undefined; throw error;});
    }
    return toolsPromise;
  }

  async function pdf(settings) {
    const {makePdf} = await loadPrintTools();
    const [width,height] = settings.size;
    const doc = makePdf(width,height);
    doc.setProperties({title:"Wasatnight · "+proposals[settings.proposal].name, subject:"Prueba de tarjeta de presentación",creator:"Wasatnight"});
    for (const [index,side] of settings.sides.entries()) {
      if (index) doc.addPage([width,height],"landscape");
      const source = new DOMParser().parseFromString(
        cardSvg(settings.proposal,side,settings.region,settings.bleed,{print:true}),"image/svg+xml"
      );
      const svg = source.documentElement;
      svg.setAttribute("width",String(width));
      svg.setAttribute("height",String(height));
      const page = doc.internal.getCurrentPageInfo().pageContext;
      const factor = doc.internal.scaleFactor;
      const inset = settings.bleed ? 3 : 0;
      page.trimBox = {bottomLeftX:inset*factor,bottomLeftY:inset*factor,topRightX:(width-inset)*factor,topRightY:(height-inset)*factor};
      page.bleedBox = {bottomLeftX:0,bottomLeftY:0,topRightX:width*factor,topRightY:height*factor};
      await doc.svg(svg,{x:0,y:0,width,height});
    }
    return doc.output("blob");
  }

  function download(name,blob) {
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = name;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(href),30000);
  }

  async function exportArt(format) {
    const settings = selection();
    const prefix = `wasatnight-${settings.proposal.toLowerCase()}-${settings.region}${settings.bleed?"-sangrado":""}${format==="png"?"-"+settings.dpi+"dpi":""}`;
    if (format === "pdf") {
      const file = await pdf(settings);
      download(prefix + (settings.face === "both" ? "" : "-"+faces[settings.face].toLowerCase())+".pdf",file);
      return;
    }
    const files = {};
    for (const side of settings.sides) {
      const svg = cardSvg(settings.proposal,side,settings.region,settings.bleed);
      const name = `${prefix}-${faces[side].toLowerCase()}.${format}`;
      files[name] = format === "svg" ? new TextEncoder().encode(svg) : await png(svg,settings);
    }
    if (settings.sides.length === 1) {
      const [name,bytes] = Object.entries(files)[0];
      download(name,new Blob([bytes],{type:format==="svg"?"image/svg+xml":"image/png"}));
    } else {
      const {zip} = await loadPrintTools();
      download(prefix+"-"+format+".zip",new Blob([zip(files)],{type:"application/zip"}));
    }
  }

  async function startExport(format) {
    const buttons = [...document.querySelectorAll("[data-export]")];
    const status = byId("status");
    for (const button of buttons) button.disabled = true;
    status.classList.remove("error");
    status.hidden = false;
    status.textContent = "Preparando "+format.toUpperCase()+"…";
    try {
      await exportArt(format);
      status.textContent = "Descarga preparada.";
    } catch (error) {
      console.error(error);
      status.classList.add("error");
      status.textContent = "No se pudo exportar. "+error.message;
    } finally {
      for (const button of buttons) button.disabled = false;
    }
  }

  setup();
  if (isCapture) {
    renderCapture();
  } else {
    renderGallery();
    for (const control of [controls.region,controls.face,controls.bleed]) control.addEventListener("change",renderGallery);
    byId("capture").addEventListener("click",openCapture);
    for (const button of document.querySelectorAll("[data-export]")) {
      button.addEventListener("click",()=>startExport(button.dataset.export));
    }
  }
})();
