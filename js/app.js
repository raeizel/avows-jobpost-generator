// Avows Job Post Generator - app logic (vanilla JavaScript, no framework).
// Shared by the website and the Windows desktop app (Electron).
'use strict';

// Berjalan sebagai aplikasi desktop (Electron, ada window.desktop dari preload) atau sebagai website.
const IS_DESKTOP = !!(window.desktop && window.desktop.saveFile && window.desktop.saveFiles);
document.documentElement.classList.add(IS_DESKTOP ? 'is-desktop' : 'is-web');

// ---------- assets + cover config ----------
const COVERS = [
  {f:'covers/cover-01.png', g:'Role list (Open Positions)', label:'Indonesia'},
  {f:'covers/cover-02.png', g:'Role list (Open Positions)', label:'Malaysia'},
  {f:'covers/cover-07.png', g:'Role box (Chairs)', label:'We are hiring'},
  {f:'covers/cover-08.png', g:'Role box (Chairs)', label:'Saved a seat'},
  {f:'covers/cover-18.jpg', g:'Illustration: roomy (good for many roles)', label:'Bold red'},
  {f:'covers/cover-19.jpg', g:'Illustration: roomy (good for many roles)', label:'Bold black'},
  {f:'covers/cover-15.png', g:'Illustration: roomy (good for many roles)', label:'The one (3D)'},
  {f:'covers/cover-17.png', g:'Illustration: roomy (good for many roles)', label:'Desk'},
  {f:'covers/cover-13.png', g:'Illustration: medium space (1–4 roles)', label:'Magnifier red'},
  {f:'covers/cover-16.png', g:'Illustration: medium space (1–4 roles)', label:'Magnifier white'},
  {f:'covers/cover-14.png', g:'Illustration: medium space (1–4 roles)', label:'The one (red)'},
  {f:'covers/cover-20.jpg', g:'Illustration: medium space (1–4 roles)', label:'Coder'},
  {f:'covers/cover-21.jpg', g:'Illustration: medium space (1–4 roles)', label:'Team'},
  {f:'covers/cover-22.jpg', g:'Illustration: medium space (1–4 roles)', label:'Meeting'},
  {f:'covers/cover-23.jpg', g:'Illustration: medium space (1–4 roles)', label:'Office'},
  {f:'covers/cover-24.jpg', g:'Illustration: medium space (1–4 roles)', label:'Presentation'},
];
// fillable covers → where text lands. mode: list | box | center
// Semua koordinat di kanvas 1080x1080. loc/email.y = titik TENGAH ikon (diukur dari piksel gambar).
// maxH = tinggi area kosong yang boleh dipakai daftar role (teks mengecil / jadi 2 kolom agar muat).
const COVER_CFG = {
  'covers/cover-01.png':{ role:{mode:'list',x:80,y:600,w:350,lineH:44,size:29,maxH:228,color:'#1b1f25'}, loc:{x:100,y:865,size:23,color:'#23272e'}, email:{x:100,y:929,size:23,color:'#23272e'} },
  'covers/cover-02.png':{ role:{mode:'list',x:80,y:600,w:350,lineH:44,size:29,maxH:228,color:'#1b1f25'}, loc:{x:100,y:865,size:23,color:'#23272e'}, email:{x:100,y:929,size:23,color:'#23272e'} },
  'covers/cover-07.png':{ role:{mode:'box',cx:540,cy:792,w:450,h:78,maxS:34,color:'#ffffff'}, loc:{x:112,y:872,size:22,color:'#23272e'}, email:{x:112,y:911,size:22,color:'#23272e'} },
  'covers/cover-08.png':{ role:{mode:'box',cx:540,cy:847,w:450,h:78,maxS:34,color:'#ffffff'}, loc:{x:112,y:870,size:22,maxW:176,wrap2:true,color:'#23272e'}, email:{x:112,y:911,size:22,color:'#23272e'} },
  'covers/cover-18.jpg':{ role:{mode:'pills',cx:540,cy:740,maxW:700,maxH:270,size:34,bg:'#ffffff',color:'#EF1C39'}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
  'covers/cover-19.jpg':{ role:{mode:'pills',cx:540,cy:740,maxW:700,maxH:270,size:34,bg:'#ffffff',color:'#EF1C39'}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
  'covers/cover-13.png':{ role:{mode:'pills',cx:535,cy:848,maxW:600,maxH:136,size:30,cols3:true,bg:'#ffffff',color:'#EF1C39'}, loc:{x:160,y:950,size:21,color:'#ffffff'}, email:{x:160,y:1013,size:21,color:'#ffffff'} },
  'covers/cover-16.png':{ role:{mode:'pills',cx:535,cy:848,maxW:600,maxH:136,size:30,cols3:true,bg:'#EF1C39',color:'#ffffff'}, loc:{x:160,y:950,size:21,color:'#23272e'}, email:{x:160,y:1013,size:21,color:'#23272e'} },
  'covers/cover-14.png':{ role:{mode:'pills',cx:540,cy:834,maxW:600,maxH:156,size:30,cols3:true,bg:'#ffffff',color:'#EF1C39'}, loc:{x:160,y:950,size:21,color:'#ffffff'}, email:{x:160,y:1013,size:21,color:'#ffffff'} },
  'covers/cover-15.png':{ role:{mode:'stack',x:52,cy:370,maxW:420,maxH:430,size:42,bg:'#ffffff',color:'#EF1C39',heading:'OPEN POSITIONS',headLine:true,badge:true,minW:340}, loc:{x:160,y:950,size:21,color:'#ffffff'}, email:{x:160,y:1013,size:21,color:'#ffffff'} },
  'covers/cover-17.png':{ role:{mode:'stack',x:44,cy:640,maxW:470,maxH:460,size:42,bg:'#EF1C39',color:'#ffffff',heading:'OPEN POSITIONS',headColor:'#23272e',headLine:true,badge:true,minW:360}, loc:{x:160,y:950,size:21,color:'#23272e'}, email:{x:160,y:1013,size:21,color:'#23272e'} },
  'covers/cover-20.jpg':{ role:{mode:'stack',x:520,cy:760,maxW:440,maxH:290,size:34,manyAsPills:true,bg:'#ffffff',color:'#EF1C39',minW:300}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
  'covers/cover-21.jpg':{ role:{mode:'stack',x:520,cy:760,maxW:440,maxH:290,size:34,manyAsPills:true,bg:'#ffffff',color:'#EF1C39',minW:300}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
  'covers/cover-22.jpg':{ role:{mode:'stack',x:520,cy:760,maxW:440,maxH:290,size:34,manyAsPills:true,bg:'#ffffff',color:'#EF1C39',minW:300}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
  'covers/cover-23.jpg':{ role:{mode:'stack',x:520,cy:760,maxW:440,maxH:290,size:34,manyAsPills:true,bg:'#ffffff',color:'#EF1C39',minW:300}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
  'covers/cover-24.jpg':{ role:{mode:'stack',x:580,cy:760,maxW:390,maxH:290,size:34,manyAsPills:true,bg:'#ffffff',color:'#EF1C39',minW:280}, loc:{x:172,y:977,size:21,color:'#ffffff'}, email:{x:172,y:1036,size:21,color:'#ffffff'} },
};
const CLOSINGS = [
  {f:'closings/close-10.png', label:'Caution (Indonesian)'},
  {f:'closings/close-11.png', label:'Warning (English)'},
  {f:'closings/close-12.png', label:'Warning (English, red)'},
];
const TEMPLATE = 'template.png';

let state = {
  cover:null, closing:'closings/close-10.png',
  // Kontak slide info dan kontak cover terpisah.
  loc:'Jakarta - On-site (WFO)', email:'name@avowstech.com',
  coverRoles:'Java Developer\nGolang Developer\nQA Engineer\nBackend Developer',
  coverLoc:'Jakarta - On-site (WFO)', coverEmail:'name@avowstech.com', coverContact:true,
  roles:[
    {title:'Java Developer', req:'Bachelor Degree in IT / Computer Science\n3+ years (mid) / 6+ years (senior) experience\nStrong in Java & Spring Boot, RESTful APIs\nFamiliar with Spring Security\nMessaging: JMS, Kafka, RabbitMQ, Redis\nMicroservices architecture, good English', desc:'Build and maintain backend services and RESTful APIs. Banking / Financial Services experience is a plus.'},
    {title:'Golang Developer', req:'Bachelor Degree in IT / Computer Science\n3+ years experience with Go\nStrong in building microservices & REST APIs\nFamiliar with Docker & Kubernetes', desc:'Develop high-performance backend services using Go.'},
    {title:'QA Engineer', req:'Bachelor Degree in IT / related field\nExperience with test automation (Katalon / qTest)\nStrong analytical & documentation skills', desc:'Design and execute test cases, ensure product quality across releases.'},
    {title:'Backend Developer', req:'Bachelor Degree in IT / Computer Science\n3+ years backend experience\nStrong in API design & databases', desc:'Build and maintain scalable backend systems.'},
  ],
  tab:'cover', infoIndex:0, ready:false
};

const imgCache = {};
function loadImg(src){
  if(imgCache[src]) return imgCache[src].dec;
  const img=new Image(); const dec=new Promise((res,rej)=>{img.onload=()=>res(img);img.onerror=rej;});
  img.src=src; imgCache[src]={img,dec}; return dec;
}
const canvas=document.getElementById('canvas'); const ctx=canvas.getContext('2d');
function g(id){ return document.getElementById(id); }

// ---------- text helpers ----------
function wrap(c,text,maxW){ const words=String(text).split(/\s+/).filter(Boolean); const lines=[]; let cur='';
  for(const w of words){ const t=cur?cur+' '+w:w; if(c.measureText(t).width>maxW&&cur){lines.push(cur);cur=w;} else cur=t; }
  if(cur) lines.push(cur); return lines; }
function fitFont(c,text,maxW,start,min,weight){ let s=start; while(s>min){ c.font=weight+' '+s+'px Poppins'; if(c.measureText(text).width<=maxW) break; s-=2; } return s; }

// Teks kontak: disejajarkan dengan TENGAH ikon (cy), bukan tengah kotak font.
function drawContact(c,text,x,cy,size,maxW,color,wrap2){
  c.fillStyle=color; c.textAlign='left'; c.textBaseline='alphabetic';
  if(wrap2){ // ruang sempit: boleh 2 baris (tengahnya tetap sejajar ikon)
    for(let s=size;s>=13;s--){ c.font='600 '+s+'px Poppins'; const ls=wrap(c,text,maxW);
      if(ls.length<=2 && ls.every(l=>c.measureText(l).width<=maxW)){ const lh=Math.round(s*1.15);
        ls.forEach((ln,i)=>c.fillText(ln,x,Math.round(cy+(i-(ls.length-1)/2)*lh+s*0.34))); return; } } }
  const s=Math.min(size,fitFont(c,text,maxW,size,13,'600')); c.font='600 '+s+'px Poppins';
  c.fillText(text,x,Math.round(cy+s*0.34));
}
// Lokasi & email memakai ukuran huruf yang SAMA (yang terkecil dari keduanya agar muat).
function contactSize(c,size,pairs){ let s=size; pairs.forEach(([t,w])=>{ if(t) s=Math.min(s,fitFont(c,t,w,size,13,'600')); }); return s; }
// Bungkus beberapa paragraf; kecilkan huruf sampai total tinggi <= maxH.
function fitParas(c,paras,weight,size0,minS,maxW,maxH,lhK,gapK,indentK){
  let res=null;
  for(let s=size0;s>=minS;s--){
    c.font=weight+' '+s+'px Poppins'; const lh=Math.round(s*lhK), gap=Math.round(lh*gapK), ind=Math.round(s*(indentK||0));
    const blocks=paras.map(p=>wrap(c,p,maxW-ind));
    const h=blocks.reduce((a,ls)=>a+ls.length*lh+gap,0)-gap;
    res={s,lh,gap,ind,blocks}; if(h<=maxH) break;
  }
  return res;
}

// ---------- slide renderers ----------
function drawInfo(c, role){
  c.textAlign='left';
  const title=(role.title||'').toUpperCase().trim();
  // Judul di banner gelap (x 100..700, y 93..190). Terlalu panjang → 2 baris.
  if(title){ c.fillStyle='#fff'; c.textBaseline='middle';
    const s1=fitFont(c,title,600,56,28,'700'); c.font='700 '+s1+'px Poppins';
    const oneFits=c.measureText(title).width<=600;
    // Ukuran terbesar untuk 2 baris yang muat di banner (tinggi ±92px).
    let s2=0, ls2=null;
    if(s1<44 && /\s/.test(title)){ for(let s=40;s>=20;s--){ c.font='700 '+s+'px Poppins'; const ls=wrap(c,title,600);
      if(ls.length<=2 && ls.every(l=>c.measureText(l).width<=600) && Math.round(s*1.12)+s<=92){ s2=s; ls2=ls; break; } } }
    if(oneFits && !(s2 && s2>=s1*1.15)){ c.font='700 '+s1+'px Poppins'; c.fillText(title,100,142); }
    else if(ls2){ c.font='700 '+s2+'px Poppins'; const lh=Math.round(s2*1.12);
      ls2.forEach((ln,i)=>c.fillText(ln,100,142+(i-(ls2.length-1)/2)*lh)); }
    else{ c.font='700 '+s1+'px Poppins'; c.fillText(title,100,142); } }
  c.font="700 30px Poppins"; c.fillStyle='#fff'; c.textBaseline='top'; c.fillText('REQUIREMENTS',98,220);
  // Requirements: panel merah, y 278..1045
  const reqs=(role.req||'').split('\n').map(s=>s.trim()).filter(Boolean);
  if(reqs.length){ const L=fitParas(c,reqs,'500',25,14,552,1045-278,1.36,0.28,0.96);
    c.font='500 '+L.s+'px Poppins'; c.fillStyle='#fff'; let y=278;
    L.blocks.forEach(ls=>{ c.fillText('•',98,y); ls.forEach((ln,i)=>c.fillText(ln,98+L.ind,y+i*L.lh)); y+=ls.length*L.lh+L.gap; }); }
  c.font="700 27px Poppins"; c.fillStyle='#e8192c'; c.fillText('JOB DESCRIPTION',715,220);
  // Description: kolom putih, y 272..850 (di atas titik-titik dekorasi)
  const paras=(role.desc||'').split(/\n+/).map(s=>s.trim()).filter(Boolean);
  if(paras.length){ const D=fitParas(c,paras,'400',24,13,332,850-272,1.375,0.4,0);
    c.font='400 '+D.s+'px Poppins'; c.fillStyle='#23272e'; let dy=272;
    D.blocks.forEach(ls=>{ ls.forEach((ln,i)=>c.fillText(ln,715,dy+i*D.lh)); dy+=ls.length*D.lh+D.gap; }); }
  // Kontak: ikon lokasi tengah y=956, email y=1004; logo abu-abu mulai x≈1040 → teks berhenti ≤1025
  const cs=contactSize(c,24,[[state.loc,248],[state.email,248]]);
  if(state.loc) drawContact(c,state.loc,776,956,cs,248,'#23272e');
  if(state.email) drawContact(c,state.email,776,1005,cs,248,'#23272e');
}
function drawCoverOverlay(c){
  const cfg=COVER_CFG[state.cover]; if(!cfg) return;
  c.textAlign='left';
  const titles=state.coverRoles.split('\n').map(t=>t.trim()).filter(Boolean);
  let R=cfg.role;
  // Kolom tumpuk yang sempit: 5+ role → kotak 2 kolom di area yang sama agar huruf tetap terbaca.
  if(R.mode==='stack' && R.manyAsPills && titles.length>=5) R=Object.assign({},R,{mode:'pills',cx:R.x+R.maxW/2});
  if(R.mode==='list'){
    // Daftar ber-bullet; huruf & jarak baris mengecil bila melebihi maxH.
    let size=R.size, lineH=R.lineH, ind=26, lay;
    for(;;){ c.font='600 '+size+'px Poppins'; ind=Math.round(size*0.9);
      lay=titles.map(t=>wrap(c,t,R.w-ind)); const h=lay.reduce((a,ls)=>a+Math.max(1,ls.length)*lineH,0);
      if(h<=(R.maxH||9999) || size<=14) break; size--; lineH=Math.round(R.lineH*size/R.size); }
    let y=R.y; c.fillStyle=R.color; c.textBaseline='top';
    lay.forEach(ls=>{ c.fillText('•',R.x,y); ls.forEach((ln,i)=>c.fillText(ln,R.x+ind,y+i*lineH)); y+=Math.max(1,ls.length)*lineH; });
  } else if(R.mode==='box'){
    // Role di dalam kotak merah: boleh beberapa baris, dipisah " • ", semua harus muat di w x h.
    if(titles.length){ const sep='  •  '; let s=R.maxS||34, lines=[];
      for(;s>=12;s--){ c.font='700 '+s+'px Poppins'; lines=[]; let cur='', ok=true;
        for(const t of titles){ if(c.measureText(t).width>R.w){ if(cur){ lines.push(cur); cur=''; }
            const parts=wrap(c,t,R.w); if(parts.some(x=>c.measureText(x).width>R.w)){ ok=false; break; } lines.push(...parts); continue; }
          const tryL=cur?cur+sep+t:t; if(c.measureText(tryL).width<=R.w) cur=tryL; else { lines.push(cur); cur=t; } }
        if(cur) lines.push(cur);
        if(ok && lines.length*Math.round(s*1.22)<=R.h) break; }
      const lh=Math.round(s*1.22); c.fillStyle=R.color; c.textAlign='center'; c.textBaseline='middle';
      lines.forEach((ln,i)=>c.fillText(ln,R.cx,R.cy+(i-(lines.length-1)/2)*lh)); c.textAlign='left'; }
  } else if(R.mode==='pills'){
    // Tiap role di kotak putih rounded, 2 per baris (kiri-kanan); sisa ganjil / 1 role → di tengah.
    if(titles.length){
      // Biasanya 2 per baris; bila role banyak (5+) dan 3 per baris memberi huruf lebih besar → 3 per baris.
      const n=titles.length;
      const fit=cols=>{ const rows=Math.ceil(n/cols);
        const layout=(s,allowWrap)=>{ c.font='700 '+s+'px Poppins';
          const gapX=Math.max(12,Math.round(s*0.6)), gapY=Math.max(8,Math.round(s*0.45));
          const colW=(R.maxW-gapX*(cols-1))/cols;
          const padX=Math.round(s*0.7), padY=Math.round(s*0.45), lh=Math.round(s*1.15);
          const innerW=(n===1?R.maxW:colW)-2*padX;
          const wr=titles.map(t=>wrap(c,t,innerW));
          if(wr.some(ls=>ls.length>(allowWrap?2:1) || ls.some(l=>c.measureText(l).width>innerW))) return null;
          const rowH=[]; for(let r=0;r<rows;r++){ const k=Math.max(...wr.slice(r*cols,r*cols+cols).map(ls=>ls.length)); rowH.push(k*lh+2*padY); }
          const H=rowH.reduce((a,b)=>a+b,0)+gapY*(rows-1);
          return H<=R.maxH ? {s,cols,rows,gapX,gapY,colW,padX,padY,lh,wr,rowH,H} : null; };
        let L=null;
        for(let s=R.size;s>=Math.max(18,Math.round(R.size*0.6)) && !L;s--) L=layout(s,false); // utamakan 1 baris
        for(let s=R.size;s>=14 && !L;s--) L=layout(s,true);
        return L||layout(12,true); };
      let L=fit(n===1?1:2);
      if(n>=5 && R.cols3){ const L3=fit(3); if(L3 && (!L || L3.s>L.s)) L=L3; }
      if(L){
        c.font='700 '+L.s+'px Poppins'; c.textAlign='center'; c.textBaseline='middle';
        const rad=Math.round(L.s*0.45); let y=R.cy-L.H/2;
        for(let r=0;r<L.rows;r++){
          const idx=[]; for(let i=r*L.cols;i<Math.min(n,r*L.cols+L.cols);i++) idx.push(i);
          const h=L.rowH[r];
          // baris tidak penuh (mis. role ganjil terakhir) → kelompoknya ditaruh di tengah
          let w=L.colW; if(n===1) w=Math.min(R.maxW,Math.max((R.maxW-L.gapX)/2,Math.max(...L.wr[0].map(l=>c.measureText(l).width))+2*L.padX));
          let x=R.cx-(idx.length*w+(idx.length-1)*L.gapX)/2;
          idx.forEach(i=>{
            c.fillStyle=R.bg||'#ffffff'; c.beginPath(); c.roundRect(x,y,w,h,rad); c.fill();
            c.fillStyle=R.color; const ls=L.wr[i];
            ls.forEach((ln,k)=>c.fillText(ln,x+w/2,y+h/2+(k-(ls.length-1)/2)*L.lh+L.s*0.04));
            x+=w+L.gapX;
          });
          y+=h+L.gapY;
        }
        c.textAlign='left';
      }
    }
  } else if(R.mode==='stack'){
    // Satu kolom kotak putih rounded (rata kiri), opsional judul kecil di atas & nomor di kiri tiap kotak.
    if(titles.length){
      const n=titles.length, gap=14;
      const layout=(s,allowWrap)=>{
        const padX=Math.round(s*0.6), padY=Math.round(s*0.42), lh=Math.round(s*1.15);
        const bw=R.badge?Math.round(s*1.9):0;
        const hs=Math.max(18,Math.round(s*0.6)), headH=R.heading?Math.round(hs*1.3)+16:0;
        c.font='700 '+s+'px Poppins'; const innerW=R.maxW-2*padX-bw;
        const wr=titles.map(t=>wrap(c,t,innerW));
        if(wr.some(ls=>ls.length>(allowWrap?2:1) || ls.some(l=>c.measureText(l).width>innerW))) return null;
        const boxH=wr.map(ls=>ls.length*lh+2*padY);
        const H=headH+boxH.reduce((a,b)=>a+b,0)+gap*(n-1);
        const textW=Math.max(...wr.flat().map(l=>c.measureText(l).width));
        const w=Math.min(R.maxW, Math.max(textW+2*padX+bw, R.minW||0));
        return H<=R.maxH ? {s,padX,padY,lh,bw,hs,headH,wr,boxH,H,w} : null; };
      let L=null;
      for(let s=R.size;s>=Math.max(18,Math.round(R.size*0.6)) && !L;s--) L=layout(s,false);
      for(let s=R.size;s>=14 && !L;s--) L=layout(s,true);
      if(!L) L=layout(12,true);
      if(L){
        let y=R.cy-L.H/2; const x=R.x, rad=Math.round(L.s*0.4);
        if(R.heading){ c.font='700 '+L.hs+'px Poppins'; c.fillStyle=R.headColor||'#ffffff'; c.textAlign='left'; c.textBaseline='top';
          c.letterSpacing=Math.round(L.hs*0.22)+'px'; c.fillText(R.heading,x+2,y); c.letterSpacing='0px';
          if(R.headLine){ c.fillRect(x+2,y+Math.round(L.hs*1.3)+4,Math.round(L.hs*2.2),4); }
          y+=L.headH; }
        L.wr.forEach((ls,i)=>{ const h=L.boxH[i];
          c.fillStyle=R.bg||'#ffffff'; c.beginPath(); c.roundRect(x,y,L.w,h,rad); c.fill();
          if(R.badge){ c.fillStyle=R.badgeBg||'#2b3039'; c.beginPath(); c.roundRect(x,y,L.bw,h,[rad,0,0,rad]); c.fill();
            c.fillStyle='#ffffff'; c.font='700 '+Math.round(L.s*0.85)+'px Poppins'; c.textAlign='center'; c.textBaseline='middle';
            c.fillText(String(i+1).padStart(2,'0'),x+L.bw/2,y+h/2+L.s*0.04); }
          c.fillStyle=R.color; c.font='700 '+L.s+'px Poppins'; c.textAlign='left'; c.textBaseline='middle';
          ls.forEach((ln,k)=>c.fillText(ln,x+L.bw+L.padX,y+h/2+(k-(ls.length-1)/2)*L.lh+L.s*0.04));
          y+=h+gap; });
        c.textAlign='left';
      }
    }
  } else if(R.mode==='center'){
    // Blok daftar di tengah area kosong, muat dalam maxW x maxH. Judul panjang boleh 2 baris
    // (indent menggantung). Bila role banyak dan 2 kolom memberi huruf jauh lebih besar → 2 kolom.
    if(titles.length){
      const maxH=R.maxH||9999, gapCol=36;
      const fitCols=cols=>{ const perCol=Math.ceil(titles.length/cols), colW=(R.maxW-gapCol*(cols-1))/cols; let s=R.size, L=null;
        for(;s>=16;s--){ c.font='700 '+s+'px Poppins'; const ind=c.measureText('•  ').width;
          const wr=titles.map(t=>wrap(c,t,colW-ind)); if(wr.some(ls=>ls.length>2) && s>16) continue;
          const lh=Math.round(s*1.35), lh2=Math.round(s*1.12);
          const hOf=arr=>arr.reduce((a,ls)=>a+lh+(ls.length-1)*lh2,0);
          const colsArr=[]; for(let k=0;k<cols;k++) colsArr.push(wr.slice(k*perCol,(k+1)*perCol));
          const H=Math.max(...colsArr.map(hOf));
          L={s,cols,ind,lh,lh2,colsArr,H}; if(H<=maxH) break; }
        // Bila ada judul yang terpotong ke 2 baris, coba sedikit kecilkan huruf (maks 15%) agar semua 1 baris.
        if(L && L.colsArr.some(col=>col.some(ls=>ls.length>1))){
          for(let s=L.s-1;s>=Math.max(16,Math.ceil(L.s*0.85));s--){ c.font='700 '+s+'px Poppins'; const ind=c.measureText('•  ').width;
            if(titles.some(t=>c.measureText(t).width>colW-ind)) continue;
            const lh=Math.round(s*1.35), lh2=Math.round(s*1.12), colsArr=[];
            for(let k=0;k<cols;k++) colsArr.push(titles.slice(k*perCol,(k+1)*perCol).map(t=>[t]));
            const H=Math.max(...colsArr.map(col=>col.length*lh)); if(H<=maxH){ L={s,cols,ind,lh,lh2,colsArr,H}; break; } } }
        return L; };
      let L=fitCols(1); if(titles.length>=4){ const L2=fitCols(2); if(L2 && L2.s>=L.s*1.2) L=L2; }
      c.font='700 '+L.s+'px Poppins';
      const widths=L.colsArr.map(col=>L.ind+Math.max(...col.flat().map(t=>c.measureText(t).width)));
      const totalW=widths.reduce((a,b)=>a+b,0)+gapCol*(L.cols-1);
      let left=(R.cx||540)-totalW/2; const top=R.cy-L.H/2;
      c.fillStyle=R.color; c.textAlign='left'; c.textBaseline='middle';
      L.colsArr.forEach((col,k)=>{ let y=top+L.lh/2;
        col.forEach(ls=>{ c.fillText('•',left,y); ls.forEach((ln,i)=>c.fillText(ln,left+L.ind,y+i*L.lh2)); y+=L.lh+(ls.length-1)*L.lh2; });
        left+=widths[k]+gapCol; });
    }
  }
  if(state.coverContact){
    const lw=(cfg.loc&&cfg.loc.maxW)||400, ew=(cfg.email&&cfg.email.maxW)||400;
    const lwrap=!!(cfg.loc&&cfg.loc.wrap2);
    const cl=state.coverLoc.trim(), ce=state.coverEmail.trim();
    const cs=contactSize(c,(cfg.loc||cfg.email||{size:21}).size,[[cfg.loc&&!lwrap&&cl,lw],[cfg.email&&ce,ew]]);
    if(cfg.loc && cl) drawContact(c,cl,cfg.loc.x,cfg.loc.y,lwrap?Math.min(cs,cfg.loc.size-2):cs,lw,cfg.loc.color,lwrap);
    if(cfg.email && ce) drawContact(c,ce,cfg.email.x,cfg.email.y,cs,ew,cfg.email.color);
  }
}
async function renderInto(c, which, idx){
  c.clearRect(0,0,1080,1080);
  if(which==='cover'){
    if(!state.cover){ c.fillStyle='#f0f1f3'; c.fillRect(0,0,1080,1080); c.fillStyle='#9ca3af'; c.textAlign='center'; c.textBaseline='middle';
      c.font='600 40px Poppins'; c.fillText('Choose a cover design (step 1)',540,540); c.textAlign='left'; return; }
    c.drawImage(await loadImg(state.cover),0,0,1080,1080); drawCoverOverlay(c); }
  else if(which==='closing'){ c.drawImage(await loadImg(state.closing),0,0,1080,1080); }
  else { c.drawImage(await loadImg(TEMPLATE),0,0,1080,1080); drawInfo(c, state.roles[idx]||{}); }
}
async function drawPreview(){ if(!state.ready) return; await renderInto(ctx, state.tab, state.infoIndex); }

// ---------- cover picker + per-cover form ----------
// Form cover berbeda menurut jenis desain (daftar / kotak / tengah).
function coverFormText(cv){
  const mode=COVER_CFG[cv.f].role.mode, roomy=/roomy/.test(cv.g);
  if(mode==='list') return {lbl:'Open positions list', hint:'One position per line. Fits about 4–6 positions; more than that makes the text smaller.'};
  if(mode==='stack') return {lbl:'Positions on cover', hint: COVER_CFG[cv.f].role.badge ? 'One position per line. Shown as a numbered list of boxes under "OPEN POSITIONS". Best for 1–6 positions.' : 'One position per line. Each position gets its own rounded box, stacked in one column. Best for 1–4 positions.'};
  if(mode==='pills') return {lbl:'Positions on cover', hint:'One position per line. Each position gets its own rounded box, two per row (an odd last one is centred). '+(roomy?'Best for 1–6 positions.':'Best for 1–4 positions; 5 or more makes the boxes small.')};
  if(mode==='box')  return {lbl:'Text inside the red box', hint:'One position per line; they are joined inside the box. Best for 1–4 short positions.'};
  return {lbl:'Positions on cover', hint: roomy ? 'One position per line. This design has room for up to about 8 positions.'
                                            : 'One position per line. This design works best with 1–3 positions.'};
}
function showCoverForm(){
  const cv=COVERS.find(x=>x.f===state.cover);
  g('cover-empty').hidden=!!cv; g('cover-form').hidden=!cv; g('next1').disabled=!cv;
  document.querySelectorAll('.stp').forEach(b=>{ if(+b.dataset.go>1) b.disabled=!cv; });
  if(!cv) return;
  const t=coverFormText(cv);
  g('cover-mini').src=cv.f; g('cover-name').textContent=cv.label; g('cover-kind').textContent=cv.g;
  g('cover-roles-lbl').textContent=t.lbl; g('cover-roles-hint').textContent=t.hint;
}
function buildCoverPicker(){
  const host=g('cover-groups'); host.innerHTML=''; const groups=[];
  COVERS.forEach(c=>{ if(!groups.includes(c.g)) groups.push(c.g); });
  groups.forEach(gr=>{
    const lbl=document.createElement('div'); lbl.className='grouplbl'; lbl.textContent=gr; host.appendChild(lbl);
    const grid=document.createElement('div'); grid.className='grid';
    COVERS.filter(c=>c.g===gr).forEach(c=>{
      const d=document.createElement('div'); d.className='thumb'+(c.f===state.cover?' sel':''); d.title=c.label;
      const im=document.createElement('img'); im.loading='lazy'; im.src=c.f; d.appendChild(im);
      d.onclick=async()=>{ state.cover=c.f; host.querySelectorAll('.thumb').forEach(t=>t.classList.remove('sel')); d.classList.add('sel');
        showCoverForm(); await loadImg(c.f); preview('cover'); };
      grid.appendChild(d);
    });
    host.appendChild(grid);
  });
}
function buildClosingPicker(){
  const cg=g('closing-grid'); cg.innerHTML='';
  CLOSINGS.forEach(c=>{
    const d=document.createElement('div'); d.className='thumb'+(c.f===state.closing?' sel':''); d.title=c.label;
    const im=document.createElement('img'); im.src=c.f; d.appendChild(im);
    d.onclick=async()=>{ state.closing=c.f; cg.querySelectorAll('.thumb').forEach(t=>t.classList.remove('sel')); d.classList.add('sel');
      await loadImg(c.f); preview('closing'); };
    cg.appendChild(d);
  });
}

// ---------- info slides form ----------
function renderRoles(){
  const host=g('roles'); host.innerHTML='';
  state.roles.forEach((role,i)=>{
    const card=document.createElement('div'); card.className='rolecard';
    card.innerHTML =
      '<div class="rolehead"><b>Role '+(i+1)+'</b>'+(state.roles.length>1?'<button class="rm" data-rm="'+i+'">Remove</button>':'')+'</div>'+
      '<label>Job Title</label><input data-k="title" data-i="'+i+'">'+
      '<label>Job Requirements <span class="hint">one point per line</span></label><textarea data-k="req" data-i="'+i+'" rows="5"></textarea>'+
      '<label>Job Description</label><textarea data-k="desc" data-i="'+i+'" rows="3"></textarea>';
    host.appendChild(card);
    card.querySelector('[data-k="title"]').value=role.title||'';
    card.querySelector('[data-k="req"]').value=role.req||'';
    card.querySelector('[data-k="desc"]').value=role.desc||'';
    card.addEventListener('focusin',()=>{ if(state.tab!=='info'||state.infoIndex!==i) preview('info',i); });
  });
  host.querySelectorAll('input[data-k],textarea[data-k]').forEach(el=>{
    el.addEventListener('input',()=>{ const i=+el.dataset.i; state.roles[i][el.dataset.k]=el.value;
      if(el.dataset.k==='title') renderSlideNav(); preview('info',i); });
  });
  host.querySelectorAll('[data-rm]').forEach(b=> b.onclick=()=>{ state.roles.splice(+b.dataset.rm,1);
    if(state.infoIndex>=state.roles.length) state.infoIndex=state.roles.length-1; renderRoles(); preview('info',state.infoIndex); });
  renderSlideNav();
}
g('add-role').onclick=()=>{ state.roles.push({title:'',req:'',desc:''}); renderRoles(); preview('info',state.roles.length-1);
  const ins=g('roles').querySelectorAll('input[data-k="title"]'); ins[ins.length-1].focus(); };

// ---------- preview navigation (Cover | each role | Closing) ----------
function renderSlideNav(){
  const host=g('slide-nav'); host.innerHTML='';
  const add=(txt,on,fn)=>{ const p=document.createElement('div'); p.className='pill'+(on?' on':''); p.textContent=txt; p.onclick=fn; host.appendChild(p); };
  add('Cover',state.tab==='cover',()=>preview('cover'));
  state.roles.forEach((r,i)=> add((r.title||'').trim()||('Role '+(i+1)), state.tab==='info'&&state.infoIndex===i, ()=>preview('info',i)));
  add('Closing',state.tab==='closing',()=>preview('closing'));
}
function preview(tab,idx){ state.tab=tab; if(idx!=null) state.infoIndex=idx; renderSlideNav(); drawPreview(); }

// ---------- steps ----------
function goStep(n){
  if(n>1 && !state.cover) n=1;
  document.querySelectorAll('.stepbody').forEach(s=>s.classList.toggle('on',+s.dataset.step===n));
  document.querySelectorAll('.stp').forEach(b=>{ const k=+b.dataset.go; b.classList.toggle('on',k===n); b.classList.toggle('done',k<n); });
  if(n===1) preview('cover'); else if(n===2) preview('info',Math.min(state.infoIndex,state.roles.length-1)); else if(n===3) preview('closing');
  if(n===4){ renderSummary(); if(typeof liRender==='function') liRender(); }
  window.scrollTo({top:0});
}
document.querySelectorAll('.stp').forEach(b=> b.onclick=()=>goStep(+b.dataset.go));
document.querySelectorAll('[data-next]').forEach(b=> b.onclick=()=>goStep(+b.dataset.next));
function renderSummary(){
  const cv=COVERS.find(x=>x.f===state.cover), cl=CLOSINGS.find(x=>x.f===state.closing);
  const items=['Cover: '+(cv?cv.label:'-')].concat(state.roles.map((r,i)=>'Info: '+((r.title||'').trim()||('Role '+(i+1)))),['Closing: '+(cl?cl.label:'-')]);
  g('summary').innerHTML=''; items.forEach(t=>{ const li=document.createElement('li'); li.textContent=t; g('summary').appendChild(li); });
}

// ---------- form fields ----------
const bind=(id,key,tab)=>{ const el=g(id); el.value=state[key]; el.addEventListener('input',()=>{ state[key]=el.value; if(state.tab===tab) drawPreview(); else preview(tab); }); };
bind('f-coverroles','coverRoles','cover'); bind('f-cloc','coverLoc','cover'); bind('f-cemail','coverEmail','cover');
bind('f-loc','loc','info'); bind('f-email','email','info');
g('f-covercontact').addEventListener('change',e=>{ state.coverContact=e.target.checked; g('cover-contact').style.display=state.coverContact?'':'none'; preview('cover'); });

// ---------- export (zip + pdf) ----------
const crcTable=(()=>{let t=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0;}return t;})();
function crc32(u8){let c=0xFFFFFFFF;for(let i=0;i<u8.length;i++)c=crcTable[(c^u8[i])&0xFF]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function concat(arrs){let len=arrs.reduce((a,b)=>a+b.length,0);let o=new Uint8Array(len),p=0;for(const a of arrs){o.set(a,p);p+=a.length;}return o;}
function makeZip(files){ const enc=new TextEncoder(); const u16=n=>Uint8Array.of(n&255,(n>>8)&255); const u32=n=>Uint8Array.of(n&255,(n>>8)&255,(n>>16)&255,(n>>24)&255);
  const parts=[],central=[]; let off=0;
  const now=new Date(), dtime=(now.getHours()<<11)|(now.getMinutes()<<5)|(now.getSeconds()>>1),
        ddate=((now.getFullYear()-1980)<<9)|((now.getMonth()+1)<<5)|now.getDate();
  for(const f of files){ const name=enc.encode(f.name),data=f.data,crc=crc32(data);
    const local=concat([Uint8Array.of(0x50,0x4b,3,4),u16(20),u16(0),u16(0),u16(dtime),u16(ddate),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name,data]); parts.push(local);
    central.push(concat([Uint8Array.of(0x50,0x4b,1,2),u16(20),u16(20),u16(0),u16(0),u16(dtime),u16(ddate),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(off),name])); off+=local.length; }
  const cd=concat(central); const end=concat([Uint8Array.of(0x50,0x4b,5,6),u16(0),u16(0),u16(files.length),u16(files.length),u32(cd.length),u32(off),u16(0)]);
  return new Blob([concat(parts),cd,end],{type:'application/zip'}); }
function buildPDF(pages){ const enc=new TextEncoder(); const chunks=[]; let len=0; const off={};
  const push=x=>{const b=typeof x==='string'?enc.encode(x):x; chunks.push(b); len+=b.length;};
  push('%PDF-1.4\n'); push(Uint8Array.of(0x25,0xC3,0xBF,0xC3,0xBF,0x0A));
  const N=pages.length; const imgId=i=>3+i,contId=i=>3+N+i,pageId=i=>3+2*N+i,maxId=2+3*N;
  const obj=(id,body)=>{ off[id]=len; push(id+' 0 obj\n'); push(body); push('\nendobj\n'); };
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids ['+pages.map((_,i)=>pageId(i)+' 0 R').join(' ')+'] /Count '+N+' >>');
  pages.forEach((pg,i)=>{ off[imgId(i)]=len;
    push(imgId(i)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+pg.w+' /Height '+pg.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+pg.jpeg.length+' >>\nstream\n');
    push(pg.jpeg); push('\nendstream\nendobj\n');
    const content='q '+pg.w+' 0 0 '+pg.h+' 0 0 cm /Im0 Do Q';
    obj(contId(i),'<< /Length '+content.length+' >>\nstream\n'+content+'\nendstream');
    obj(pageId(i),'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pg.w+' '+pg.h+'] /Resources << /XObject << /Im0 '+imgId(i)+' 0 R >> >> /Contents '+contId(i)+' 0 R >>'); });
  const xrefPos=len; let xref='xref\n0 '+(maxId+1)+'\n0000000000 65535 f \n';
  for(let id=1;id<=maxId;id++){ xref+=String(off[id]).padStart(10,'0')+' 00000 n \n'; }
  push(xref); push('trailer\n<< /Size '+(maxId+1)+' /Root 1 0 R >>\nstartxref\n'+xrefPos+'\n%%EOF');
  return new Blob([concat(chunks.map(c=>typeof c==='string'?enc.encode(c):c))],{type:'application/pdf'}); }

function slug(s){ return (s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
function fileBase(){ const ts=state.roles.map(r=>slug(r.title)).filter(Boolean); return 'avows-hiring-'+(ts[0]||'job-post')+(ts.length>1?'-and-more':''); }
async function renderAll(type){
  const oc=document.createElement('canvas'); oc.width=1080; oc.height=1080; const octx=oc.getContext('2d');
  const seq=[['cover',null,'cover']];
  state.roles.forEach((r,i)=> seq.push(['info',i,(slug(r.title)||('role'+(i+1)))]));
  seq.push(['closing',null,'closing']);
  const out=[];
  for(let k=0;k<seq.length;k++){ const [which,idx,name]=seq[k]; await renderInto(octx,which,idx);
    if(type==='jpg'){ const b=await new Promise(r=>oc.toBlob(r,'image/jpeg',0.95)); out.push({name:String(k+1).padStart(2,'0')+'-'+name+'.jpg', data:new Uint8Array(await b.arrayBuffer())}); }
    else{ const b=await new Promise(r=>oc.toBlob(r,'image/jpeg',0.92)); out.push({jpeg:new Uint8Array(await b.arrayBuffer()),w:1080,h:1080}); } }
  return out;
}
// Website: unduhan biasa lewat browser (masuk ke folder Downloads).
function blobDownload(blob,filename){ const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),10000); }
async function save(blob,filename){
  if(IS_DESKTOP){ // aplikasi desktop (Electron): dialog Save As
    try{ await window.desktop.saveFile(filename, new Uint8Array(await blob.arrayBuffer())); }
    catch(e){ alert('Could not save the file: '+(e&&e.message||e)); }
    return; }
  blobDownload(blob,filename); }
// JPG: 1 gambar per slide. Desktop → pilih folder, file masuk ke subfolder baru.
// Website → browser tidak bisa membuat folder, jadi semua JPG dibungkus 1 file ZIP.
async function saveImages(files,folderName){
  if(IS_DESKTOP){
    try{ await window.desktop.saveFiles(folderName, files.map(f=>({name:f.name,data:f.data}))); }
    catch(e){ alert('Could not save the images: '+(e&&e.message||e)); }
    return; }
  blobDownload(makeZip(files),folderName+'-jpg.zip'); }
async function busy(btn,fn){ if(!state.cover){ alert('Please choose a cover design first.'); goStep(1); return; }
  const html=btn.innerHTML; btn.innerHTML='Preparing…'; btn.disabled=true;
  try{ await fn(); } finally{ btn.innerHTML=html; btn.disabled=false; } }
g('dl-pdf').onclick=()=>busy(g('dl-pdf'),async()=>{ const pages=await renderAll('pdf'); await save(buildPDF(pages),fileBase()+'.pdf'); });
g('dl-jpg').onclick=()=>busy(g('dl-jpg'),async()=>{ const files=await renderAll('jpg'); await saveImages(files,fileBase()); });
function buildCaption(){
  let cap='We are hiring at Avows!\n\n';
  state.roles.forEach(r=>{ if(!(r.title||'').trim()) return;
    const req=(r.req||'').split('\n').map(s=>s.trim()).filter(Boolean).map(s=>'• '+s).join('\n');
    cap+='📌 '+r.title+'\n'+req+'\n\n'; });
  cap+='📍 '+state.loc+'\n📩 Send your CV to '+state.email+'\n\n#Avows #Hiring #WeAreHiring';
  return cap;
}
g('copycap').onclick=()=>{
  const cap=(g('li-caption')&&g('li-caption').value.trim())||buildCaption();
  navigator.clipboard.writeText(cap).then(()=>{ const b=g('copycap'),t=b.textContent; b.textContent='Caption copied ✓'; setTimeout(()=>b.textContent=t,1500); });
};

// ---------- LinkedIn: login & posting ke profil pribadi ----------
// Desktop: lewat main process Electron. Website: lewat server perantara (Cloudflare Worker) di config.js.
const LI_BRIDGE = (!IS_DESKTOP && window.AVOWS_CONFIG && window.AVOWS_CONFIG.linkedinBridge || '').replace(/\/+$/,'');
const LI = IS_DESKTOP ? window.desktop.linkedin : (LI_BRIDGE ? webLinkedIn(LI_BRIDGE) : null);
function webLinkedIn(base){
  const KEY='li_session';
  const getS=()=>{ try{ return localStorage.getItem(KEY)||''; }catch(e){ return ''; } };
  const setS=v=>{ try{ v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY); }catch(e){} };
  const call=async(path,opts={})=>{
    const res=await fetch(base+path,{...opts,headers:{...(opts.headers||{}),Authorization:'Bearer '+getS()}});
    const j=await res.json().catch(()=>({}));
    if(res.status===401) setS('');
    if(!res.ok) throw new Error(j.error||('HTTP '+res.status));
    return j; };
  const b64=s=>{ const b=new TextEncoder().encode(s); let t=''; b.forEach(x=>t+=String.fromCharCode(x)); return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''); };
  return {
    async status(){ if(!getS()) return {ok:true,available:true,loggedIn:false};
      try{ const m=await call('/me'); return {ok:true,available:true,loggedIn:true,...m}; }
      catch(e){ return {ok:true,available:true,loggedIn:false}; } },
    login(){ return new Promise(resolve=>{
      const ret=new URL('li-done.html',location.href).href;
      const w=window.open(base+'/login?return='+encodeURIComponent(ret),'li-login','width=620,height=760');
      if(!w){ resolve({ok:false,error:'Please allow pop-ups for this site, then click Sign in again.'}); return; }
      let done=false;
      const finish=r=>{ if(done) return; done=true; window.removeEventListener('message',onMsg); clearInterval(t); resolve(r); };
      const onMsg=e=>{ if(e.origin!==location.origin||!e.data||e.data.type!=='li-auth') return;
        if(e.data.session){ setS(e.data.session); finish({ok:true}); }
        else finish({ok:false,error:e.data.error==='cancelled'?'Sign-in was cancelled.':('LinkedIn sign-in failed: '+e.data.error)}); };
      window.addEventListener('message',onMsg);
      const t=setInterval(()=>{ if(w.closed) setTimeout(()=>finish(getS()?{ok:true}:{ok:false,error:'Sign-in window was closed.'}),400); },700);
    }); },
    async logout(){ setS(''); return {ok:true}; },
    async post(p){
      const where=p.visibility==='CONNECTIONS'?'your connections only':'anyone on LinkedIn';
      if(!confirm('Publish this carousel on your LinkedIn profile?\n\nVisible to '+where+'. You can delete the post on LinkedIn afterwards if needed.')) return {ok:true,cancelled:true};
      try{ const r=await call('/post',{method:'POST',headers:{'Content-Type':'application/pdf','X-Post-Meta':b64(JSON.stringify({title:p.title,commentary:p.commentary,visibility:p.visibility}))},body:p.pdf});
        return {ok:true,...r}; }
      catch(e){ return {ok:false,error:e.message}; } },
    onProgress(){ return ()=>{}; },
  };
}
let liCaptionTouched=false;
function liRolesTitle(){ const t=state.roles.map(r=>(r.title||'').trim()).filter(Boolean); return 'We are hiring: '+(t.length?t.join(', '):'Open positions'); }
function liRefreshFields(){ if(!LI) return; if(!liCaptionTouched) g('li-caption').value=buildCaption(); if(!g('li-title').dataset.touched) g('li-title').value=liRolesTitle().slice(0,200); }
async function liRender(){
  if(!LI){ return; }
  const st=await LI.status();
  if(!st.ok||!st.available){ g('li-box').hidden=true; return; }
  g('li-box').hidden=false;
  g('li-out').hidden=st.loggedIn; g('li-in').hidden=!st.loggedIn;
  if(st.loggedIn){ g('li-name').textContent=st.name||'LinkedIn member';
    const pic=g('li-pic'); if(st.picture){ pic.src=st.picture; pic.hidden=false; } else pic.hidden=true;
    liRefreshFields(); }
}
function liMsg(t,kind){ const m=g('li-msg'); m.className='li-msg '+(kind||''); m.innerHTML=''; if(t) m.append(t); m.hidden=!t; }
if(LI){
  g('li-login').onclick=async()=>{ const b=g('li-login'); b.disabled=true; liMsg('A LinkedIn sign-in page opened in your web browser. Finish signing in there, then come back here.');
    const r=await LI.login(); b.disabled=false;
    if(r.ok){ liMsg(''); } else liMsg(r.error,'err'); liRender(); };
  g('li-logout').onclick=async()=>{ await LI.logout(); liMsg(''); liRender(); };
  g('li-caption').addEventListener('input',()=>{ liCaptionTouched=true; });
  g('li-title').addEventListener('input',()=>{ g('li-title').dataset.touched='1'; });
  g('li-reset').onclick=()=>{ liCaptionTouched=false; delete g('li-title').dataset.touched; liRefreshFields(); };
  LI.onProgress(m=>liMsg(m));
  // Kembali dari browser setelah login → perbarui panel (nama, kolom caption, tombol posting).
  window.addEventListener('focus',()=>{ if(document.querySelector('.stepbody.on')?.dataset.step==='4') liRender(); });
  g('li-post').onclick=()=>busy(g('li-post'),async()=>{
    liMsg('Preparing the PDF…');
    if(!IS_DESKTOP) setTimeout(()=>{ if(g('li-msg').textContent==='Preparing the PDF…') liMsg('Posting to LinkedIn… this can take up to a minute.'); },1500);
    const pages=await renderAll('pdf'); const pdf=new Uint8Array(await buildPDF(pages).arrayBuffer());
    const r=await LI.post({ pdf, title:g('li-title').value.trim()||liRolesTitle(), commentary:g('li-caption').value, visibility:g('li-vis').value });
    if(!r.ok){ liMsg(r.error,'err'); liRender(); return; }
    if(r.cancelled){ liMsg(''); return; }
    const a=document.createElement('a'); a.href=r.url; a.textContent='View the post on LinkedIn'; a.target='_blank'; a.rel='noopener';
    const span=document.createElement('span'); span.append('Posted ✓ ', a); liMsg(span,'ok');
  });
}

// ---------- init ----------
buildCoverPicker(); buildClosingPicker(); renderRoles(); showCoverForm();
function start(){
  Promise.all([loadImg(TEMPLATE),loadImg(state.closing)]).then(()=>{
    state.ready=true; g('dl-pdf').disabled=false; g('dl-jpg').disabled=false; drawPreview();
  });
}
if(document.fonts&&document.fonts.ready){
  Promise.all([document.fonts.load('700 56px Poppins'),document.fonts.load('600 29px Poppins'),document.fonts.load('500 25px Poppins'),document.fonts.load('400 24px Poppins')]).then(start).catch(start);
  document.fonts.ready.then(()=>{ if(state.ready) drawPreview(); });
} else start();

// ---------- handbook ----------
function openHandbook(){ const f=g('hb-frame'); if(!f.getAttribute('src')) f.setAttribute('src','handbook.html'); g('hb').hidden=false; }
function closeHandbook(){ g('hb').hidden=true; try{ localStorage.setItem('hb-seen','1'); }catch(e){} }
g('open-hb').onclick=openHandbook;
if(window.desktop&&window.desktop.getVersion) window.desktop.getVersion().then(v=>{ g('app-ver').textContent='Version '+v; }).catch(()=>{}); g('close-hb').onclick=closeHandbook;
document.addEventListener('keydown',e=>{ if(e.key==='Escape' && !g('hb').hidden) closeHandbook(); });
// Buka otomatis saat aplikasi pertama kali dipakai.
(()=>{ let seen=false; try{ seen=localStorage.getItem('hb-seen')==='1'; }catch(e){} if(!seen) openHandbook(); })();
