(() => {
  "use strict";
  const {fonts, qrPath, qrSize, texture, printTexture, url} = window.cardAssets;
  const color = {
    onyx:"#090811", light:"#f8f4ff", mint:"#88f9c0", indigo:"#6331fb",
    deep:"#251550", cobalt:"#5a2bcf", service:"#170d27", panel:"#28163e",
    lavender:"#e5dcff", quiet:"#dbceee", line:"#776a89",
    paper:"#f4f1f8", ink:"#241735", muted:"#514766", pale:"#eee7fa", paleLine:"#d8cfe6", white:"#ffffff"
  };
  const regions = {
    oaxaca:{name:"Oaxaca", phone:"951 325 1958"},
    sonora:{name:"Sonora", phone:"662 473 8186"},
    amozoc:{name:"Amozoc, Puebla", phone:"222 859 4177"},
    pachuca:{name:"Pachuca", phone:"771 207 5607"}
  };
  const proposals = {
    A:{name:"Minimalista editorial", detail:"Titular a la izquierda y textura en el margen."},
    B:{name:"Identidad visual inmersiva", detail:"La textura del hero ocupa toda la superficie."},
    C:{name:"Premium corporativa", detail:"Superficies claras y jerarquía de los casos de estudio."}
  };
  const tagline = "Desarrollo, diseño y soluciones digitales a medida";
  const cta = "Descubre lo que podemos crear para tu negocio";
  const services = [
    ["earth","Desarrollo web personalizado"],
    ["monitor","Aplicaciones a medida"],
    ["zap","Automatizaciones con IA"],
    ["pen","Diseño y soluciones digitales"]
  ];

  // Geometría del componente Brand y de los iconos Lucide de la landing.
  const monogram = "M4 15h10l9 22 9-22h8l9 22 9-22h6L49 51h-5L36 32l-8 19h-7z";
  const icons = {
    earth:'<path d="M21.54 15H17a2 2 0 0 0-2 2v4.54M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05"/><circle cx="12" cy="12" r="10"/>',
    monitor:'<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8m-4-4v4"/>',
    zap:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    pen:'<path d="M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414zM18 13l-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18M2.3 2.3l7.286 7.286"/><circle cx="11" cy="11" r="2"/>',
    arrow:'<path d="M7 7h10v10M7 17 17 7"/>'
  };
  const n = value => Number(value.toFixed(4));
  const rect = (x,y,w,h,fill,extra="") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const rule = (x,y,x2,y2,stroke, width=1.3) => `<path d="M${x} ${y}L${x2} ${y2}" fill="none" stroke="${stroke}" stroke-width="${width}"/>`;

  function layOut(value, font, spacing) {
    const placements = [];
    let cursor = 0;
    let previous = "";
    for (const char of value) {
      const glyph = font.glyphs[char];
      if (!glyph) throw new Error("Glifo sin contorno: " + char);
      if (previous) cursor += spacing + (font.kern[previous+char] || 0);
      if (glyph[1]) placements.push([cursor,glyph[1]]);
      cursor += glyph[0];
      previous = char;
    }
    return {placements, width:cursor};
  }

  function text(value,x,y,{face="m770", size, fill=color.light, align="left", track=0, max=Infinity}={}) {
    const font = fonts[face];
    const {placements,width} = layOut(value,font,track * font.units);
    const scale = Math.min(size / font.units, max / width);
    const offset = align === "center" ? width * scale / 2 : 0;
    return `<g fill="${fill}" transform="translate(${n(x-offset)} ${y}) scale(${n(scale)} ${n(-scale)})">` +
      placements.map(([position,path]) => `<path transform="translate(${n(position)} 0)" d="${path}"/>`).join("") + "</g>";
  }

  function brand(x,y,size,{center=false,dark=false}={}) {
    const main = dark ? color.deep : color.light;
    const accent = dark ? color.cobalt : color.mint;
    const font = fonts.m850;
    const tracking = -.085;
    const width = layOut("wasatnight",font,tracking*font.units).width / font.units * size;
    const dotWidth = layOut(".",font,0).width / font.units * size;
    const initial = center ? x-(1.45*size+width+dotWidth)/2 : x;
    const word = initial+1.45*size;
    return `<path d="${monogram}" fill="${main}" transform="translate(${n(initial)} ${n(y-1.02*size)}) scale(${n(1.22*size/64)})"/>` +
      text("wasatnight",word,y,{face:"m850",size,fill:main,track:tracking}) +
      text(".",word+width-.06*size,y,{face:"m850",size,fill:accent});
  }

  function icon(name,x,y,size,stroke,width=1.9) {
    return `<g transform="translate(${x} ${y}) scale(${n(size/24)})" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</g>`;
  }

  function qr(x,y,size) {
    return rect(x,y,size,size,color.white) +
      `<path fill="#090811" transform="translate(${n(x+4*size/(qrSize+8))} ${n(y+4*size/(qrSize+8))}) scale(${n(size/(qrSize+8))})" d="${qrPath}"/>`;
  }

  function textureCrop(context,id,x,y,w,h,focusX,focusY) {
    const ratio = Math.max(w/1280,h/760);
    const iw = 1280*ratio, ih = 760*ratio;
    const ix = x-(iw-w)*focusX, iy = y-(ih-h)*focusY;
    const key = context.id + "-" + id;
    context.defs.push(`<clipPath id="${key}">${rect(x,y,w,h,"#fff")}</clipPath>`);
    return `<g clip-path="url(#${key})"><image x="${n(ix)}" y="${n(iy)}" width="${n(iw)}" height="${n(ih)}" preserveAspectRatio="none" xlink:href="${context.print ? printTexture : texture}"/></g>`;
  }

  function overlay(context,id,x,y,w,h,stops,vertical=false) {
    const key = context.id + "-" + id;
    context.defs.push(`<linearGradient id="${key}" x1="0" y1="0" x2="${vertical?0:1}" y2="${vertical?1:0}">`+
      stops.map(([offset,fill,opacity]) => `<stop offset="${offset}" stop-color="${fill}" stop-opacity="${opacity}"/>`).join("")+
      "</linearGradient>");
    return rect(x,y,w,h,`url(#${key})`);
  }

  function serviceRows(x,y,width,{dark=false,gap=48}={}) {
    const label = dark ? color.ink : color.light;
    const accent = dark ? color.cobalt : color.mint;
    const stroke = dark ? color.paleLine : color.line;
    return services.map(([name,value],i) => {
      const line = y + gap*i;
      return icon(name,x,line-24,29,accent) +
        text(value,x+47,line,{size:29,fill:label,max:width-48,track:-.025}) +
        rule(x,line+13,x+width,line+13,stroke);
    }).join("");
  }

  function contact(x,y,region,{dark=false,width=470}={}) {
    return text(region.phone,x,y,{face:"m850",size:45,fill:dark?color.deep:color.mint,track:-.045,max:width}) +
      text("Atención comercial en "+region.name+".",x,y+43,{
        face:"m650",size:25,fill:dark?color.muted:color.lavender,max:width,track:-.015
      });
  }

  function qrCallout(x,y,size,{dark=false}={}) {
    const fill = dark ? color.deep : color.light;
    const lines = ["Descubre lo que","podemos crear","para tu negocio"];
    return qr(x,y,size) + lines.map((value,i) => text(value,x+size/2,y+size+40+i*33,{
      size:28,align:"center",fill:i===2&&!dark?color.mint:fill,track:-.03,max:size+32
    })).join("");
  }

  function editorialFront(context) {
    return rect(-30,-30,960,610,color.onyx) +
      textureCrop(context,"fluid",670,-30,260,610,.22,.5) +
      overlay(context,"fade",670,-30,260,610,[[0,color.onyx,.45],[1,color.onyx,.06]]) +
      rule(670,-30,670,580,color.line,2) +
      brand(62,121,41) +
      text("DESARROLLO, DISEÑO Y",62,255,{face:"anton",size:69,max:558,track:-.025}) +
      text("SOLUCIONES DIGITALES",62,346,{face:"anton",size:72,max:558,fill:color.mint,track:-.025}) +
      text("A MEDIDA",62,437,{face:"anton",size:72,fill:color.mint,track:-.025});
  }

  function editorialBack(context,region) {
    return rect(-30,-30,960,610,color.service) +
      rect(565,-30,365,610,color.onyx) +
      rule(565,-30,565,580,color.line,2) +
      brand(58,105,40) +
      rule(58,132,511,132,color.line) +
      serviceRows(58,184,453) +
      contact(58,441,region,{width:453}) +
      qrCallout(629,111,210);
  }

  function immersiveFront(context) {
    const key = context.id + "-veil";
    context.defs.push(`<radialGradient id="${key}" cx=".5" cy=".35" r=".67"><stop offset="9%" stop-color="#0d0719" stop-opacity=".85"/><stop offset="35%" stop-color="#10081c" stop-opacity=".66"/><stop offset="78%" stop-color="#090811" stop-opacity=".22"/></radialGradient>`);
    return rect(-30,-30,960,610,color.onyx) +
      textureCrop(context,"fluid",-30,-30,960,610,.5,.44) +
      rect(-30,-30,960,610,`url(#${key})`) +
      overlay(context,"fade",-30,-30,960,610,[[0,color.onyx,.14],[.56,color.onyx,.07],[1,color.onyx,.87]],true) +
      brand(450,116,43,{center:true}) +
      text("DESARROLLO, DISEÑO Y",450,230,{face:"anton",size:77,align:"center",max:780,track:-.025}) +
      text("SOLUCIONES DIGITALES",450,340,{face:"anton",size:102,align:"center",max:786,fill:color.mint,track:-.025}) +
      text("A MEDIDA",450,447,{face:"anton",size:102,align:"center",fill:color.mint,track:-.025});
  }

  function immersiveBack(context,region) {
    return rect(-30,-30,960,610,color.onyx) +
      textureCrop(context,"fluid",-30,-30,960,610,.21,.5) +
      rect(-30,-30,960,610,color.onyx,'opacity=".42"') +
      rect(50,46,800,458,"#120b21",'rx="12" fill-opacity=".97" stroke="#796499" stroke-width="2"') +
      rule(361,76,361,475,"#796499") +
      qrCallout(95,108,220) +
      brand(399,113,40) +
      serviceRows(399,178,402,{gap:44}) +
      contact(399,421,region,{width:409});
  }

  function corporateFront(context) {
    return rect(-30,-30,960,610,color.paper) +
      textureCrop(context,"fluid",-30,448,960,132,.5,.67) +
      overlay(context,"fade",-30,448,960,132,[[0,color.onyx,.22],[1,color.onyx,.10]]) +
      brand(62,160,81,{dark:true}) +
      rule(66,218,833,218,color.paleLine,2) +
      text("Desarrollo, diseño y",64,307,{face:"m770",size:64,fill:color.deep,track:-.06,max:770}) +
      text("soluciones digitales a medida",64,383,{face:"m770",size:62,fill:color.cobalt,track:-.06,max:770}) +
      icon("arrow",761,112,58,color.cobalt,1.4);
  }

  function corporateBack(context,region) {
    const compact = [
      ["earth","Desarrollo web","personalizado"],
      ["monitor","Aplicaciones","a medida"],
      ["zap","Automatizaciones","con IA"],
      ["pen","Diseño y soluciones","digitales"]
    ];
    const grid = compact.map(([name,first,second],i) => {
      const x = i%2 ? 321 : 58;
      const y = i<2 ? 155 : 274;
      return icon(name,x,y,27,color.cobalt) +
        text(first,x,y+57,{size:26,fill:color.ink,max:229,track:-.025}) +
        text(second,x,y+87,{face:"m650",size:24,fill:color.muted,max:229,track:-.025});
    }).join("");
    return rect(-30,-30,960,610,color.paper) +
      rect(585,-30,345,610,color.pale) +
      rule(585,-30,585,580,"#cfc1e2",2) +
      brand(58,101,40,{dark:true}) +
      rule(58,129,541,129,color.paleLine) +
      rule(58,251,541,251,color.paleLine) +
      rule(58,378,541,378,color.paleLine) +
      rule(295,129,295,378,color.paleLine) +
      grid+
      contact(58,448,region,{dark:true,width:453}) +
      qrCallout(634,111,216,{dark:true});
  }

  const artwork = {A:[editorialFront,editorialBack], B:[immersiveFront,immersiveBack], C:[corporateFront,corporateBack]};

  function cardSvg(proposal,side,region,bleed=false,{print=false}={}) {
    const front = side === "front";
    const area = bleed ? {w:96,h:61,box:"-30 -30 960 610"} : {w:90,h:55,box:"0 0 900 550"};
    const context = {id:`card-${proposal}-${side}`,defs:[],print};
    const art = artwork[proposal][front?0:1](context,regions[region]);
    const contents = front ? tagline : services.map(([, name])=>name).join(". ")+
      ". "+regions[region].phone+". Atención comercial en "+regions[region].name+". "+cta+". "+url;
    return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${area.w}mm" height="${area.h}mm" viewBox="${area.box}" role="img"><title>Wasatnight · ${proposals[proposal].name}</title><desc>${contents}</desc><defs>${context.defs.join("")}</defs>${art}</svg>`;
  }

  window.cards = {regions,proposals,cardSvg,tagline};
})();
