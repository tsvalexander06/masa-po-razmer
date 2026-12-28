  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = n => String(Math.round(n*10)/10);

  /* ---------- workshop settings ---------- */
  const SENDER_KEYS = ["senderName","senderPhone","senderCity","senderAddr","econtMode"];   // изпращач за Еконт (текст) + откъде е цената
  const DEFAULTS = { senderName:"", senderPhone:"", senderCity:"", senderAddr:"", econtMode:"demo", bd90:3, bd180:2, weldPerCm:0.6, topEdge:30, topReturn:20, topHem:10, topFrontRet:20, topFrontHem:10, shelfEdge:30, shelfReturn:20, shelfHem:10, topCut:8, shelfCut:16, stretch:2, splashHem:20, legInset:30, shelfGap:23, shelfGapW:46, omegaW:190, feet:0, tubeWall:1.5, frameGap:2, backMin:50,
                     tubeStock:6000, kerf:3, offMin:100, sheetW:2000, sheetH:1000, sheetPrice:90, sheet2W:2500, sheet2H:1250, sheet2Price:140, tubePrice:40 };
  const SETTINGS = [
    ["topEdge","Работен плот — челна дъска","мм, огъната надолу"],
    ["topReturn","Работен плот — обратно огъване","мм, навътре под плота (отстрани и отзад)"],
    ["topHem","Работен плот — подгъвка отстрани и отзад","мм, нагоре след сгъвката навътре; 0 = без"],
    ["topFrontRet","Работен плот — сгъвка отпред","мм, навътре под плота (предният борд)"],
    ["topFrontHem","Работен плот — подгъвка отпред","мм, втора сгъвка след предната (нагоре към плота); 0 = без"],
    ["shelfEdge","Долни плотове — челна дъска","мм, огъната надолу"],
    ["shelfReturn","Долни плотове — обратно огъване","мм, навътре"],
    ["shelfHem","Долни плотове — подгъвка","мм, нагоре след сгъвката навътре; 0 = без"],
    ["omegaW","Омега под плотовете — развивка","мм ширина на заготовката (огъва се 20 · 30 · 90 · 30 · 20); дълга е колкото светлото между сгъвките; по 1 под всеки плот"],
    ["legInset","Отстъп на краката","мм от страничния и предния ръб на плота"],
    ["shelfGap","Предни крака — от предния ръб","мм, външната им страна (при сгъвка отпред = обратното огъване); долният плот започва оттам"],
    ["shelfGapW","Краката отстрани — от ръбовете (общо)","мм, за двете страни заедно (46 = по 23 мм от левия и десния ръб)"],
    ["frameGap","Рамка — краката от ръба на тавата","мм (рамката влиза в тавата; при „рамка от профил“)"],
    ["backMin","Задни крака — минимум от задния ръб","мм (с и без борд)"],
    ["feet","Регулируеми крачета","мм височина; 0 = без"],
    ["stretch","Удължение на перото при огъване","мм — перото излиза с толкова по-дълго (в заготовката: перо − това)"],
    ["splashHem","Борд — подгъвка горе","мм, назад към стената; 0 = без"],
    ["bd90","Конструктор — корекция на огъване 90°","мм на огъване (по подразбиране за детайлите)"],
    ["bd180","Конструктор — корекция на подгъвка 180°","мм на подгъвка"],
    ["weldPerCm","Конструктор — заварка","€ на см (сглобки)"],
    ["topCut","Работен плот — намаление на заготовката","мм от външния габарит (дължина и ширина)"],
    ["shelfCut","Долни плотове — намаление на заготовката","мм от външния габарит (дължина и ширина)"],
    ["tubeWall","Стена на тръбата","мм, за теглото"],
    ["tubeStock","Дължина на прът тръба","мм"],
    ["kerf","Загуба при рязане","мм на рез"],
    ["offMin","Най-тясна фира","мм — по-тясна ивица не се пази"],
    ["sheetW","Лист 1 — дължина","мм"],
    ["sheetH","Лист 1 — ширина","мм"],
    ["sheetPrice","Лист 1 — цена","€ за брой; 0 = сравнение по площ"],
    ["sheet2W","Лист 2 — дължина","мм; 0 = не се ползва"],
    ["sheet2H","Лист 2 — ширина","мм"],
    ["sheet2Price","Лист 2 — цена","€ за брой"],
    ["tubePrice","Тръба — цена","€ за прът (6 м)"],
  ];
  const KEY = "mpr-admin-settings-v1";
  let S = loadSettings();
  function loadSettings(){
    let s;
    try{ s = Object.assign({}, DEFAULTS, JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch(e){ s = Object.assign({}, DEFAULTS); }
    // a 0 material price means it was never set on this device — use the real defaults
    ["sheetPrice","sheet2Price","tubePrice"].forEach(k => { if(!(+s[k] > 0)) s[k] = DEFAULTS[k]; });
    // v2: returns 10 → 12 мм, blanks smaller by 8 (top) / 16 (shelves) — replaces the old per-bend correction
    if(!(+s.v >= 2)){
      if(+s.topReturn === 10) s.topReturn = DEFAULTS.topReturn;
      if(+s.shelfReturn === 10) s.shelfReturn = DEFAULTS.shelfReturn;
      delete s.bendDed; s.v = 2;
      try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){}
    }
    // v3: shelves 5 мм smaller in length and depth (10 → 15, 20 → 25)
    if(!(+s.v >= 3)){
      if(+s.shelfGap === 10) s.shelfGap = DEFAULTS.shelfGap;
      if(+s.shelfGapW === 20) s.shelfGapW = DEFAULTS.shelfGapW;
      s.v = 3;
      try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){}
    }
    if(migrateSettings(s)) try{ localStorage.setItem(KEY, JSON.stringify(s)); }catch(e){}
    return s;
  }
  // v4: welds half the price (1 → 0.5 €/см for the designer's assemblies; the tables' weld is in PRICE); v5: +20% (0.5 → 0.6)
  // v6 (12.2026): масите без рамка — 30 / 20 / 10 от всички страни + омеги; долните плотове също (кант 30, сгъвка 20, подгъвка 10);
  //   краката — на 23 мм от ръбовете (зад сгъвката 20)
  function migrateSettings(s){
    if(+s.v >= 6) return false;
    if(!(+s.v >= 5)){
      if(!(+s.v >= 4) && +s.weldPerCm === 1) s.weldPerCm = 0.5;
      if(+s.weldPerCm === 0.5) s.weldPerCm = 0.6;
    }
    [["topReturn", 12], ["shelfEdge", 20], ["shelfReturn", 12], ["shelfGap", 15], ["shelfGapW", 25]].forEach(([k, old]) => { if(+s[k] === old) s[k] = DEFAULTS[k]; });
    ["topHem", "shelfHem", "omegaW"].forEach(k => { if(s[k] === undefined || s[k] === "") s[k] = DEFAULTS[k]; });
    s.v = 6; return true;
  }
  function saveSettings(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} cloudDirty(); }
  function buildSettings(){
    buildSender();
    $("settings").innerHTML = SETTINGS.map(([k,l,h]) =>
      '<label>'+esc(l)+'<input type="number" step="any" min="0" data-k="'+k+'" value="'+esc(S[k])+'"><span class="hint">'+esc(h)+'</span></label>').join("");
    $("settings").querySelectorAll("input").forEach(inp => inp.addEventListener("input", () => {
      const v = parseFloat(inp.value);
      if(!isNaN(v) && v >= 0){ S[inp.dataset.k] = v; saveSettings(); recompute(); }
    }));
  }
  $("resetSettings").addEventListener("click", () => {
    const keep = {}; SENDER_KEYS.forEach(k => keep[k] = S[k]);           // the sender is not a workshop setting
    S = Object.assign({}, DEFAULTS, keep); saveSettings(); buildSettings(); recompute(); });
  // sender for Econt: typed once, kept with the settings (and in the cloud)
  function buildSender(){
    [["snd-name","senderName"],["snd-phone","senderPhone"],["snd-city","senderCity"],["snd-addr","senderAddr"],["snd-mode","econtMode"]].forEach(([id, k]) => {
      const inp = $(id); if(!inp) return;
      if(document.activeElement !== inp) inp.value = S[k] || "";
      if(!inp.dataset.bound){ inp.dataset.bound = "1"; inp.addEventListener("input", () => { S[k] = inp.value; saveSettings(); }); }
    });
  }

  /* ---------- order data ---------- */
  const TABLE_DEFAULT = { qty:1, L:1200, D:600, H:850, thickness:1.5, legProfile:30, splashOn:true, splashH:100,
                          legBack:70, splashBack:0, splashSide:"", baseOn:true, baseH:150, midOn:false, midH:0, notes:"",   // midH: втори междинен плот от пода (0 = по средата)
                          // допълнителни (0 = стандартно, от „Настройки“); shelfEdge — от по-стари поръчки (основа и междинен)
                          advOn:false, topEdge:0, shelfEdge:0, baseEdge:0, midEdge:0, topRet:0, baseRet:0, midRet:0,
                          legSpan:0, legFL:0, legFR:0, legBL:0, legBR:0,
                          legs6:false, noShelfFrame:false, shelfSide:"left", bayL:0, rails:false, railAll:false, railH:0, sideL:0, sideR:0, frame:false, gn:false, gnLevels:0, gnPitch:0, gnSide:"left",   // gn: стелаж за GN 1/1 в празната част   // frame: рамка от профил + тави отгоре   // rails: профили в празната част, railH от пода   // 6 крака: долните плотове в лявата/дясната част, bayL = до средните крака (външно)
                          sink:"", sinkExt:0, sinkExtSide:"right", sinkD:0,   // мивка: "left"/"right" = коритото; sinkExt — удължение (мм), sinkExtSide — от коя страна
                          hemDir:"", hem:0 };   // подгъвка на борда: wall/front/none; "" = стара поръчка (към стената, извън дълбочината)
  // мивка: модулът е готов (1200 × 650 с борд 100) — дължината = модул + удължение; без междинен плот, 6 крака и GN
  const SINK_EXT_MAX = 2000, SINK_LEGS6_MIN = 600;
  function sinkFix(t){
    if(t.sink !== "left" && t.sink !== "right"){ t.sink = ""; return t; }
    // в админа удължението е до SINK_EXT_MAX (2000; клиентската форма — до 1200); от SINK_LEGS6_MIN нагоре може и 6 крака (средните — при мивката)
    t.sinkExt = Math.max(0, Math.min(SINK_EXT_MAX, Math.round(+t.sinkExt || 0))); if(t.sinkExtSide !== "left") t.sinkExtSide = "right";
    const l6 = !!t.legs6 && t.sinkExt >= SINK_LEGS6_MIN;   // с 6 крака долните плотове са само под удължението — там може и среден
    // sinkD — дълбочина на удължението (и на рамката; 0 = като модула)
    // бордът на модула е с подгъвка назад PRICE.sinkHem (20) — и на удължението; при удължение подгъвката може да се смени (напр. 30), „напред“ — по избор
    const ext = t.sinkExt > 0, D = ext && +t.sinkD > 0 ? Math.max(450, Math.min(900, Math.round(+t.sinkD))) : PRICE.sinkD, hd = ext && t.hemDir === "front" ? "front" : "wall", hmm = ext && +t.hem > 0 ? +t.hem : PRICE.sinkHem;
    if(!ext) t.sinkD = 0;
    return Object.assign(t, { L:PRICE.sinkL + t.sinkExt, D, splashOn:true, splashH:PRICE.sinkSplash, hemDir:hd, hem:hmm, splashSide:"", midOn:l6 && !!t.midOn, legs6:l6, gn:false, rails:l6 && !!t.rails });
  }
  function normTable(t){
    const n = Object.assign({}, TABLE_DEFAULT);
    for(const k in TABLE_DEFAULT){
      if(!t || t[k] === undefined || t[k] === null) continue;
      const d = TABLE_DEFAULT[k];
      n[k] = typeof d === "number" ? (+t[k] || 0) : typeof d === "boolean" ? !!t[k] : String(t[k]);
    }
    n.qty = Math.max(1, Math.round(n.qty || 1));
    sinkFix(n);
    return n;
  }
  // same formula as the customer form: halfway between the base and the underside of the top
  const mid2Auto = t => Math.round((t.baseH + Math.max(0, t.H - 40)) / 2);
  const mid2H = t => +t.midH > 0 ? Math.round(+t.midH) : mid2Auto(t);

  /* ===== ЦЕНА ЗА КЛИЕНТА — ДРЪЖ ИДЕНТИЧНО с site/app.js =====
     Цена = (лист + тръба + винкели + тапички) × (1 + надценка%) + трудът без надценка (заварки 0,60 €/см, огъвания 0,60 €).
     Лист: всяка маса — цели НОВИ листове (pSheets), без приспадане на фирата; разкроят ползва фирата отделно. */
  const PRICE = {
    sheetM2: 45,        // € за м² — само за детайлите от Конструктора и за заготовка, по-голяма от всеки лист
    sheets: [[2000, 1000, 90], [2500, 1250, 140]],   // нови листове: дължина, ширина (мм), цена (€)
    fullSheetAt: 2/3,   // над тази част от листа се плаща целият лист; под нея — само използваната ламарина
    weldPerCm: 0.6,     // € на см заварка — фиксирано, БЕЗ надценка (за всички маси); +20% от 0,50
    weldTubeCm: 6,      // шев на тръба 30×30 (крак, царга, профил) — 6 см
    weldAngleCm: 4,     // шев на края на винкел 20×20 за GN (2 + 2 см)
    kerf: 3,            // мм между заготовките при рязане
    angleM: 25/6,       // € за метър винкел 20×20 (прът 6 м ≈ 25€) — за стелажа за GN
    tubeM: 40/6,        // € за метър тръба 30×30 (прът 6 м = 40€)
    bend: 0.6,          // € за огъване (90°) — без надценка; +20% от 0,50
    capEach: 3,         // € за тапичка на крак (4 на маса)
    sinkTop: 450,       // € — мивка: готов горен модул (купува се; в цената за клиента — без надценка)
    sinkL: 1200, sinkD: 650, sinkSplash: 100, sinkHem: 20,   // мм — модулът на мивката (с борд); sinkHem — подгъвката назад (към стената) на задния борд, в дълбочината
    sinkBowl: [450, 610, 290], sinkBowlEdge: 100,   // коритото: по дължината × отпред назад × дълбочина; от края на модула
    tube40M: 54/6,      // € за метър профил 40×40 (прът 6 м ≈ 54 € — приета, докато нямаме реалната цена) — стойката за конвектомат с пера
    rack10M: 24/6, rack2010M: 32/6,   // € за метър профил 10×10 и 20×10 (прът 6 м = 24 € / 32 €) — стойката за тави
    markupPct: 120,     // надценка % върху целия труд и материалите (клиентска цена = себестойност × 2.2)
    topEdge:30, topReturn:20, topHem:10, topFrontRet:20, topFrontHem:10, shelfEdge:30, shelfReturn:20, shelfHem:10, topCut:8, shelfCut:16, stretch:2, splashHem:20, legInset:30, shelfGap:23, shelfGapW:46, thickness:1.5, frameGap:2,
    omegaW:190, omegaBends:4, weldOmegaCm:2, omegaLabourPct:50,   // омега: развивка 190 мм (20 · 30 · 90 · 30 · 20); в цената — само трудът: 4 огъвания + 2 см заварка, на 50% (ламарината не се смята)
    cstand2Prices:{ 550:420, 650:480, 750:540 }, cstand1Price:370,   // стойка за конвектомат — нива GN от двете страни (2 отделения, 840 × 700 с плот): цена по височината; 1 отделение (само в admin) — 370 при всяка височина
    sgPrices:{ 550:350, 650:380, 750:410 }, sgPlate:50,   // стойка с нива GN от едната страна (900 × 700, спънки отдолу): цена по височината без плот; + sgPlate за всеки плот в празното (долен, втори)
    rackTriPrice:125   // стойка за тави за миялна — стандартната триъгълна: фиксирана цена за клиента
  };
  // заварки в см: всеки шев на тръба 30×30 (крак, царга, профил) × 12 см + краищата на винкелите за GN × 4 см
  const pWeldCm = t => { const g=tableGeo(t,PRICE);
    const joints=(isFrame(t) ? g.frameJoints + (g.shelfFrame ? 0 : 4*((t.baseOn?1:0) + (t.midOn?1:0))) : 4*((has6(t)?1.5:1) + (t.baseOn?1:0) + (t.midOn?1:0))) + g.railJoints;   // рамка само горе: долните плотове — по 4 шева за краката   // без рамка: 4 шева на плот (6 крака — 6)
    return joints*PRICE.weldTubeCm + (g.gnAngle ? g.gnLevels*4*PRICE.weldAngleCm : 0)   // GN: 2 винкела × 2 края на ниво
      + g.omegas.reduce((a,o)=>a+o.qty,0)*PRICE.weldOmegaCm*PRICE.omegaLabourPct/100   // омегите: по 2 см заварка на брой, трудът — на 50%
      + (sinkExtOf(t) ? (+t.D||0)/10 + 2*(+t.splashH||0)/10 : 0)   // удължение към мивката
      + (spSide(t) && t.splashOn ? spN(t)*(+t.splashH||0)/10 : 0); };   // страничен борд: ъгълът със задния борд се заварява   // удължение към мивката: по плота (дълбочината) + борда отпред и отзад
  const pBends  = t => { const fr=isFrame(t), g=tableGeo(t,PRICE), hs=g.hS>0?1:0, sp=t.splashOn?(g.hem>0?2:1):(fr?1:2+hs);   // тави: по 1 огъване на страна
    const top=(fr?3:6+2*hs)+(g.hF>0?1:0)+sp - (spSide(t) ? spN(t)*((fr?1:2+hs)-(g.sHem>0?2:1)) : 0);   // страничен борд: вместо канта от тази страна — като задния борд   // отпред: + подгъвката; отстрани (и отзад без борд): + подгъвката   // мивка без удължение: плотът е готов — без огъвания
    const shelf=(on,h)=>on?(g.shelfFrame?4:8+(h>0?4:0)):0;
    return (isSink(t) && !sinkExtOf(t) ? 0 : top) + shelf(t.baseOn,g.hB) + shelf(t.midOn,g.hM) + g.omegas.reduce((a,o)=>a+o.qty,0)*PRICE.omegaBends*PRICE.omegaLabourPct/100; };   // омегите — трудът на 50%
  // заготовките на една маса (мм): плот и долните плотове
  function pBlanks(t){
    const P=PRICE, g=tableGeo(t,P), cT=P.topCut/(g.frame?4:2), cS=P.shelfCut/(g.shelfFrame?4:2);
    const fl=(e,r,c,h)=>e+(r>0?r-P.stretch:0)+(h>0?h-P.stretch:0)-c, ft=fl(g.eT,g.rT,cT,g.hS), ff=fl(g.eT,g.rF,cT,g.hF);   // + подгъвката (отпред — hF)
    const back = t.splashOn ? (+t.splashH||0)+g.hem-cT : ft;
    const topL=isSink(t) ? sinkExtOf(t) : t.L - spN(t)*g.sHem;   // мивка: от нас е само удължението; страничен борд: подгъвката му е в дължината
    const out=topL>0 ? [[topL+(2-spN(t))*ft+spN(t)*((+t.splashH||0)+g.sHem-cT), g.Dp+ff+back]] : [];   // страничен борд — същата развивка като задния
    const shelf=(e,r,h)=>{ const f=fl(e,r,cS,h)+g.shPad; if(g.shL>0&&g.shD>0) out.push([g.shL+2*f, g.shD+2*f]); };
    if(t.baseOn) shelf(g.eB,g.rB,g.hB);
    if(t.midOn) shelf(g.eM,g.rM,g.hM);
    // омегите: ламарината им не се смята в цената (само трудът — огъвания и заварка); в разкроя на админа ги има
    return out.filter(([w,h])=>w>0&&h>0);
  }
  const pBlankM2 = t => pBlanks(t).reduce((a,[w,h])=>a+w*h,0)/1e6;
  // one rectangle into a sheet (MaxRects, best short side, may turn); false if it does not fit
  function pPut(s,w,h){
    let b=null;
    s.free.forEach(r=>[[w,h],[h,w]].forEach(([pw,ph])=>{ if(pw>r.w||ph>r.h) return;
      const sc=Math.min(r.w-pw,r.h-ph); if(!b||sc<b.sc) b={x:r.x,y:r.y,w:pw,h:ph,sc}; }));
    if(!b) return false;
    const out=[];
    s.free.forEach(f=>{
      if(b.x>=f.x+f.w||b.x+b.w<=f.x||b.y>=f.y+f.h||b.y+b.h<=f.y){ out.push(f); return; }
      if(b.x>f.x) out.push({x:f.x,y:f.y,w:b.x-f.x,h:f.h});
      if(b.x+b.w<f.x+f.w) out.push({x:b.x+b.w,y:f.y,w:f.x+f.w-b.x-b.w,h:f.h});
      if(b.y>f.y) out.push({x:f.x,y:f.y,w:f.w,h:b.y-f.y});
      if(b.y+b.h<f.y+f.h) out.push({x:f.x,y:b.y+b.h,w:f.w,h:f.y+f.h-b.y-b.h});
    });
    s.free=out.filter((a,i)=>!out.some((c,j)=>j!==i&&a.x>=c.x&&a.y>=c.y&&a.x+a.w<=c.x+c.w&&a.y+a.h<=c.y+c.h&&(j<i||a.w!==c.w||a.h!==c.h||a.x!==c.x||a.y!==c.y)));
    return true;
  }
  // the sheet of one table, as if it were cut from new sheets: whole sheets, the cheapest choice
  function pSheets(t){
    const K=PRICE.kerf, th=(+t.thickness||1.5)/1.5;
    const types=PRICE.sheets.map(([W,H,p])=>({W:Math.max(W,H),H:Math.min(W,H),p})).filter(x=>x.W>0&&x.H>0);
    const fitsAny=([w,h])=>types.some(x=>(w<=x.W&&h<=x.H)||(h<=x.W&&w<=x.H));
    const pcs=pBlanks(t).filter(fitsAny).sort((a,b)=>b[0]*b[1]-a[0]*a[1]);
    const big=pBlanks(t).filter(b=>!fitsAny(b));   // по-голяма от всеки лист — по площ
    let best=null;
    const n=pcs.length, combos=Math.pow(types.length, n);
    for(let c=0;c<combos;c++){
      const seq=[]; let v=c; for(let i=0;i<n;i++){ seq.push(types[v%types.length]); v=Math.floor(v/types.length); }
      const sheets=[]; let ok=true;
      for(const [w,h] of pcs){
        const s0=sheets.find(s=>pPut(s,w+K,h+K));
        if(s0){ s0.used+=w*h; continue; }
        const ty=seq[sheets.length], s={ty,free:[{x:0,y:0,w:ty.W+K,h:ty.H+K}],used:w*h};
        if(!pPut(s,w+K,h+K)){ ok=false; break; }
        sheets.push(s);
      }
      if(!ok) continue;
      // повече от 2/3 от листа → цял лист; по-малко → само използваната ламарина (по цената на м² от този лист)
      const sheetCost=s=>{ const f=s.used/(s.ty.W*s.ty.H); return f>PRICE.fullSheetAt ? s.ty.p : f*s.ty.p; };
      const cost=sheets.reduce((a,s)=>a+sheetCost(s),0);
      if(!best||cost<best.cost) best={cost,list:sheets.map(s=>s.ty.W+"×"+s.ty.H+(s.used/(s.ty.W*s.ty.H)>PRICE.fullSheetAt?"":" ("+Math.round(s.used/(s.ty.W*s.ty.H)*100)+"%)"))};
    }
    const bigCost=big.reduce((a,[w,h])=>a+w*h/1e6*PRICE.sheetM2,0);
    return { cost:((best?best.cost:0)+bigCost)*th, sheets:best?best.list:[], count:best?best.list.length:0 };
  }
  const pTubeM = t => { const g=tableGeo(t,PRICE); return (g.legs.reduce((a,l)=>a+Math.max(0,l),0) + (g.legs6?2*Math.max(0,g.legAuto):0) + 2*g.gnPosts.length*Math.max(0,g.legAuto) + g.railLen + g.railXs.length*(g.rails?g.railD:0) + g.frameLen)/1000; };
  const pAngleM = t => { const g=tableGeo(t,PRICE); return g.gnAngle ? 2*g.gnLevels*g.gnAngle/1000 : 0; };   // винкели 20×20 за GN
  function priceParts(t){
    const mat=pSheets(t).cost, tube=pTubeM(t)*PRICE.tubeM + pAngleM(t)*PRICE.angleM,
          weld=pWeldCm(t)*PRICE.weldPerCm, bend=pBends(t)*PRICE.bend;   // заварките — извън надценката
    const caps=((has6(t)?6:4)+(tableGeo(t,PRICE).gnPosts.length?2:0))*PRICE.capEach;   // тапички на краката (и на стойките за GN)
    const buy=isSink(t) ? PRICE.sinkTop : 0;   // готовата мивка — без надценка
    return { mat, tube, weld, bend, caps, buy, base:mat+tube, labour:weld+bend };   // base (материали) — с надценка; трудът — без
  }
  // стойката за конвектомат с GN (railAll + GN, 900 × 700) — фиксирана цена; иначе null (по формулата). ДРЪЖ ИДЕНТИЧНО в app.js и admin/admin.js
  // цена по височината от таблица { височина: € } — между точките и извън тях по права линия (закръглено до 1 €)
  const priceByH = (tab, H) => { const k = Object.keys(tab || {}).map(Number).sort((a, b) => a - b); H = +H; if(!k.length || !(H > 0)) return null; if(tab[H] != null) return +tab[H]; if(k.length === 1) return +tab[k[0]];
    let i = 0; while(i < k.length - 2 && H > k[i + 1]) i++; return Math.round(tab[k[i]] + (tab[k[i + 1]] - tab[k[i]]) * (H - k[i]) / (k[i + 1] - k[i])); };
  const sgFixed = t => { if(!(t && t.railAll && t.gn && +t.L === 900 && +t.D === 700)) return null; const b = priceByH(PRICE.sgPrices, t.H); return b > 0 ? b + PRICE.sgPlate * ((t.baseOn || t.midOn ? 1 : 0) + (t.midOn ? 1 : 0)) : null; };
  function priceFor(order){
    if(!order||!((order.tables||[]).length||(order.racks||[]).length||(order.cstands||[]).length||(order.shelvs||[]).length||(order.cabs||[]).length)) return null;
    const m=1+PRICE.markupPct/100; let total=0; const lines=[];
    (order.tables||[]).forEach((t,i)=>{ const q=t.qty||1, pp=priceParts(t), fx=sgFixed(t), per=fx!==null ? fx : (pp.base+pp.caps)*m + pp.labour + pp.buy;   // заварките и готовата мивка — без надценка
      total+=per*q; lines.push({label:"Маса "+(i+1)+(q>1?" × "+q:""), amount:per*q}); });
    (order.racks||[]).forEach(r=>{ const q=Math.max(1,Math.round(+r.qty||1)), rp=rackParts(r), fx=rackFixed(r), per=fx!==null ? fx : rp.base*m + rp.labour;   // стойка за тави (триъгълната — фиксирана цена)
      total+=per*q; lines.push({label:"Стойка за тави"+(q>1?" × "+q:""), amount:per*q}); });
    (order.cstands||[]).forEach(r=>{ const q=Math.max(1,Math.round(+r.qty||1)), per=cstandClient(r).client;   // стойка за конвектомат
      total+=per*q; lines.push({label:"Стойка за конвектомат"+(q>1?" × "+q:""), amount:per*q}); });
    (order.shelvs||[]).forEach(r=>{ const q=Math.max(1,Math.round(+r.qty||1)), per=shelvClient(r).client;   // стелаж
      total+=per*q; lines.push({label:(r.kind === "over" ? "Надстройка" : r.kind === "wall" ? "Стенен рафт" : "Стелаж")+(q>1?" × "+q:""), amount:per*q}); });
    (order.cabs||[]).forEach(r=>{ const q=Math.max(1,Math.round(+r.qty||1)), per=cabClient(r).client;   // шкаф
      total+=per*q; lines.push({label:"Шкаф"+(q>1?" × "+q:""), amount:per*q}); });
    const pc=promoOf(order.promo);
    if(pc){ const d=total*pc.pct/100; lines.push({label:"Отстъпка "+pc.pct+"% (промокод "+pc.code+")", amount:-d}); total-=d;
      return { total, currency:"€", lines, promo:pc.code, discountPct:pc.pct, discount:d }; }
    return { total, currency:"€", lines };
  }
  // промокодове (без значение главни/малки букви) → отстъпка % върху цялата поръчка
  const PROMOS = { INOX15:15 };
  function promoOf(code){ const c=String(code||"").trim().toUpperCase(); return PROMOS[c] ? { code:c, pct:PROMOS[c] } : null; }
  /* ===== СТОЙКА ЗА ТАВИ ЗА МИЯЛНА — ДРЪЖ ИДЕНТИЧНО в app.js и admin/admin.js =====
     Основа — рамка от профил 20×10 (легнал) със среден напречен профил; прагове от профил 10×10 (триъгълник 45° —
     всички срезове по 45°; или квадрат „П“ / трапец). Цена = профилите (€/м) × (1 + надценка%) + заварките (без надценка):
     шев = половин обиколка на профила (както 30×30 = 6 см) → 20×10: 3 см, 10×10: 2 см. */
  const RACK_STD = { shape:"tri", W:500, D:500, H:200, ang:45, top:300, n:6, bw:20, bh:10, t:10 };
  const rf = n => String(Math.round(n * 10) / 10);
  function rackGeo(p){
    let H = Math.max(20, +p.H || 0);
    const W = Math.max(100, +p.W || 0), D = Math.max(100, +p.D || 0), t = Math.max(4, +p.t || 0), bw = Math.max(5, +p.bw || 0), bh = Math.max(5, +p.bh || 0);
    const n = Math.max(2, Math.round(+p.n || 2)), shape = ["rect", "trap", "tri"].includes(p.shape) ? p.shape : "tri";
    if(shape === "tri"){ const ta = Math.min(75, Math.max(15, +p.ang || 45)); H = Math.round(D / 2 * Math.tan(ta * Math.PI / 180) * 10) / 10; }   // триъгълник: височината — от наклона
    const top = shape === "trap" ? Math.min(D - 2 * t, Math.max(0, +p.top || 0)) : 0, a = shape === "trap" ? (D - top) / 2 : shape === "tri" ? D / 2 : 0;   // a — хоризонталното отместване на наклона
    const ang = a > 0 ? Math.atan2(H, a) * 180 / Math.PI : 90;                            // наклон спрямо основата
    const pitch = (W - t) / (n - 1), xs = Array.from({ length:n }, (_, i) => i * pitch);  // крайните прагове — на ръба на рамката
    const len = (u, v) => Math.hypot(v[0] - u[0], v[1] - u[1]), mm = v => Math.round(v);   // дължините — на цял мм
    // парчетата на един праг: многоъгълници в (дълбочина, височина над рамката)
    let pieces, joints, hz;
    if(shape === "rect"){ const hp = H - t;
      pieces = [{ name:"Праг — стойка", per:2, polys:[[[0, 0], [t, 0], [t, hp], [0, hp]], [[D - t, 0], [D, 0], [D, hp], [D - t, hp]]], out:mm(hp), inn:mm(hp),
                  note:"По 2 на праг. Двата края — прав срез 90°. Стои отвесно на ръба на рамката (отпред и отзад); горната част ляга върху стойките." },
                { name:"Праг — горна част", per:1, polys:[[[0, hp], [D, hp], [D, H], [0, H]]], out:mm(D), inn:mm(D),
                  note:"По 1 на праг. Двата края — прав срез 90°. Ляга върху двете стойки (челно)." }];
      joints = 2; hz = D - t / 2;
    } else {
      const o = shape === "tri" ? [[0, 0], [a, H], [D, 0]] : [[0, 0], [a, H], [D - a, H], [D, 0]], c = rackContour(o, t);
      const seg = k => [o[k], o[k + 1], c.i[k + 1], c.i[k]], foot = 90 - ang, mit = shape === "tri" ? ang : ang / 2;   // срезовете — от правия (90°)
      const same = Math.abs(foot - mit) < 0.05;   // напр. 45° — и двата среза еднакви (едно нагласяне на циркуляра)
      const leg = { name:"Праг — наклонена част (крак)", per:2, polys:[seg(0), seg(o.length - 2)], out:mm(len(o[0], o[1])), inn:mm(len(c.i[0], c.i[1])),
        note:"По 2 на праг. " + (same && shape === "tri" ? "Двата края — срез " + rf(foot) + "° (едно нагласяне на циркуляра за всички парчета). " : "") +
             "Размер: външна / вътрешна страна. Долу — срез " + rf(foot) + "° от правия (стъпва равно на рамката, наклон " + rf(ang) + "°); горе — " +
             (shape === "tri" ? "срез " + rf(mit) + "° от правия (двата крака се срещат отгоре, отвесно)" : "фаска " + rf(mit) + "° от правия към горната част") + ". Парчето е трапец — външната страна е по-дългата и в двата края." };
      pieces = [leg];
      if(shape === "trap") pieces.push({ name:"Праг — горна част", per:1, polys:[seg(1)], out:mm(len(o[1], o[2])), inn:mm(len(c.i[1], c.i[2])),
        note:"По 1 на праг. Размер: горна (външна) / долна (вътрешна) страна. Двата края — фаска " + rf(mit) + "° от правия." });
      joints = shape === "tri" ? 1 : 2; hz = shape === "tri" ? D / 2 : D - a;
    }
    return { W, D, H, t, bw, bh, n, shape, top, a, ang, pitch, gap:pitch - t, xs, sideLen:Math.max(0, D - 2 * bw), midLen:Math.max(0, W - 2 * bw), pieces, joints, hz,
             perPrag:pieces.reduce((s, q) => s + q.per * q.out, 0), nPieces:pieces.reduce((s, q) => s + q.per, 0) };
  }
  // външният контур на прага (от горния ръб на рамката) → вътрешният (профилът t е навътре); съединенията са по ъглополовящите
  function rackContour(o, t){
    const cx = o.reduce((s, q) => s + q[0], 0) / o.length, cy = o.reduce((s, q) => s + q[1], 0) / o.length;
    const lines = o.slice(0, -1).map((_, k) => { const [x1, y1] = o[k], [x2, y2] = o[k + 1], l = Math.hypot(x2 - x1, y2 - y1); let nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
      if(nx * (cx - (x1 + x2) / 2) + ny * (cy - (y1 + y2) / 2) < 0){ nx = -nx; ny = -ny; } return { p:[x1 + nx * t, y1 + ny * t], d:[(x2 - x1) / l, (y2 - y1) / l] }; });
    const cross = (A, B) => { const det = A.d[0] * B.d[1] - A.d[1] * B.d[0]; if(Math.abs(det) < 1e-9) return A.p;
      const u = ((B.p[0] - A.p[0]) * B.d[1] - (B.p[1] - A.p[1]) * B.d[0]) / det; return [A.p[0] + A.d[0] * u, A.p[1] + A.d[1] * u]; };
    const base = { p:[0, o[0][1]], d:[1, 0] };
    return { o, i:[cross(lines[0], base)].concat(lines.slice(1).map((L, k) => cross(lines[k], L)), [cross(lines[lines.length - 1], base)]) };
  }
  // 3D (изометрия) — същият стил като чертежите на масите
  function rackSvg(p, opt){
    opt = opt || {}; const uid = opt.uid || ("rk" + (rackSvg.n = (rackSvg.n || 0) + 1));   // свои id за всеки чертеж (иначе скритите картинки го правят прозрачен)
    // гледа се почти отстрани на праговете (ширината — скъсена, надолу; дълбочината — почти хоризонтално): при изометрия
    // наклон 45° на праговете ляга точно по оста на чертежа и краката им се сливат в една линия
    const AX = [0.35, 0.6], AZ = [0.97, 0.25];
    const g = rackGeo(p), P = (x, y, z) => ({ x:x * AX[0] - z * AZ[0], y:x * AX[1] + z * AZ[1] - y }), quads = [], dims = [];
    const V = [1, AX[1] + AX[0] * AZ[1] / AZ[0], AX[0] / AZ[0]];
    let layer = 0;   // посоката към зрителя (там проекцията се слива в точка)
    const face = (pts, nrm, fill) => { if(nrm[0] * V[0] + nrm[1] * V[1] + nrm[2] * V[2] <= 0) return;
      const c = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length, s[2] + q[2] / pts.length], [0, 0, 0]);
      quads.push({ layer, d:c[0] * V[0] + c[1] * V[1] + c[2] * V[2], pts:pts.map(q => P(q[0], q[1], q[2])), fill }); };
    const TOP = "url(#" + uid + "rT)", FR = "url(#" + uid + "rF)", RI = "url(#" + uid + "rR)";
    const box = (x, y, z, w, h, d) => { const X = x + w, Y = y + h, Z = z + d;
      face([[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]], [0,1,0], TOP); face([[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]], [0,0,1], FR); face([[X,y,z],[X,Y,z],[X,Y,Z],[X,y,Z]], [1,0,0], RI);
      face([[x,y,z],[x,Y,z],[x,Y,Z],[x,y,Z]], [-1,0,0], RI); face([[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]], [0,0,-1], FR); };
    // рамката: отпред и отзад по цялата ширина, отстрани — между тях
    box(0, 0, g.D - g.bw, g.W, g.bh, g.bw); box(0, 0, 0, g.W, g.bh, g.bw);
    box(0, 0, g.bw, g.bw, g.bh, g.sideLen); box(g.W - g.bw, 0, g.bw, g.bw, g.bh, g.sideLen);
    box(g.bw, 0, g.D / 2 - g.bw / 2, g.midLen, g.bh, g.bw);   // среден профил — напречно, за здравина
    // праговете: трапец (отпред нагоре, отгоре, отзад надолу); профилът t×t е навътре от външния контур
    const y0 = g.bh;   // всяко парче — призма: многоъгълникът (дълбочина, височина) × дебелината t
    const prism = (x0, x1, poly) => { const cz = poly.reduce((a, q) => a + q[0], 0) / poly.length, cy = poly.reduce((a, q) => a + q[1], 0) / poly.length, P3 = (x, q) => [x, y0 + q[1], q[0]];
      face(poly.map(q => P3(x1, q)), [1, 0, 0], RI); face(poly.map(q => P3(x0, q)), [-1, 0, 0], RI);
      poly.forEach((q, k) => { const r = poly[(k + 1) % poly.length], L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; let nz = (r[1] - q[1]) / L, ny = -(r[0] - q[0]) / L;
        if(nz * ((q[0] + r[0]) / 2 - cz) + ny * ((q[1] + r[1]) / 2 - cy) < 0){ nz = -nz; ny = -ny; }
        face([P3(x0, q), P3(x1, q), P3(x1, r), P3(x0, r)], [0, ny, nz], ny > 0.7 ? TOP : nz > 0 ? FR : RI); }); };
    layer = 1;   // праговете — над основата (основата е отдолу и не ги закрива, затова се рисува първа)
    g.xs.forEach(x0 => g.pieces.forEach(pc => pc.polys.forEach(poly => prism(x0, x0 + g.t, poly))));
    quads.sort((a, b) => a.layer - b.layer || a.d - b.d);
    // размери
    const off = Math.max(g.W, g.D) * 0.16;
    const dim = (a, b, txt, dx, dy, anchor) => dims.push({ a:P(...a), b:P(...b), txt, dx, dy, anchor });
    dim([0, 0, g.D + off], [g.W, 0, g.D + off], String(g.W), 0, 18, "middle");
    dim([g.W + off, 0, 0], [g.W + off, 0, g.D], String(g.D), 8, 4, "start");
    dim([g.W + off * 0.6, y0, g.hz], [g.W + off * 0.6, y0 + g.H, g.hz], rf(g.H), 8, 0, "start");
    const ext = [[[0, 0, g.D], [0, 0, g.D + off]], [[g.W, 0, g.D], [g.W, 0, g.D + off]], [[g.W, 0, 0], [g.W + off, 0, 0]], [[g.W, 0, g.D], [g.W + off, 0, g.D]],
                 [[g.W, y0 + g.H, g.hz], [g.W + off * 0.6, y0 + g.H, g.hz]], [[g.W, y0, g.hz], [g.W + off * 0.6, y0, g.hz]]].map(e => e.map(q => P(...q)));
    if(opt.noDims){ dims.length = 0; ext.length = 0; }
    let mi = [1e9, 1e9], ma = [-1e9, -1e9];
    quads.forEach(q => q.pts.forEach(v => { mi = [Math.min(mi[0], v.x), Math.min(mi[1], v.y)]; ma = [Math.max(ma[0], v.x), Math.max(ma[1], v.y)]; }));
    dims.forEach(d => [d.a, d.b].forEach(v => { mi = [Math.min(mi[0], v.x), Math.min(mi[1], v.y)]; ma = [Math.max(ma[0], v.x), Math.max(ma[1], v.y)]; }));
    const VW = 900, VH = 620, pad = 60, sc = Math.min((VW - 2 * pad) / (ma[0] - mi[0]), (VH - 2 * pad) / (ma[1] - mi[1]));
    const ox = (VW - (ma[0] - mi[0]) * sc) / 2, oy = (VH - (ma[1] - mi[1]) * sc) / 2, X = v => (ox + (v - mi[0]) * sc).toFixed(1), Y = v => (oy + (v - mi[1]) * sc).toFixed(1);
    const grad = (id, a, b) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
    let s = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"><defs>' +
      '<marker id="' + uid + 'rAr" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M1 1L8 4.5L1 8" fill="none" stroke="#1E6FF4" stroke-width="1.4"/></marker>' +
      grad(uid + "rT", "#f3f8fc", "#dae6f0") + grad(uid + "rF", "#d2dde9", "#b1c3d6") + grad(uid + "rR", "#b7c7d9", "#94a9be") + '</defs>';
    s += '<polygon points="' + [P(-20, 0, -20), P(g.W + 20, 0, -20), P(g.W + 20, 0, g.D + 20), P(-20, 0, g.D + 20)].map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="#334155" opacity="0.07"/>';
    quads.forEach(q => s += '<polygon points="' + q.pts.map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="' + q.fill + '" stroke="#5f7d9e" stroke-width="0.8" stroke-linejoin="round"/>');
    ext.forEach(([a, b]) => s += '<line x1="' + X(a.x) + '" y1="' + Y(a.y) + '" x2="' + X(b.x) + '" y2="' + Y(b.y) + '" stroke="#9fb3c8" stroke-width="0.8"/>');
    dims.forEach(d => { s += '<line x1="' + X(d.a.x) + '" y1="' + Y(d.a.y) + '" x2="' + X(d.b.x) + '" y2="' + Y(d.b.y) + '" stroke="#1E6FF4" stroke-width="1.2" marker-start="url(#' + uid + 'rAr)" marker-end="url(#' + uid + 'rAr)"/>' +
      '<text x="' + (+X((d.a.x + d.b.x) / 2) + d.dx) + '" y="' + (+Y((d.a.y + d.b.y) / 2) + d.dy) + '" text-anchor="' + d.anchor + '" font-size="18" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(d.txt) + '</text>'; });
    return s + '</svg>';
  }
  function rackParts(r){
    const g = rackGeo(Object.assign({}, RACK_STD, r || {}));
    const m20 = (2 * g.W + 2 * g.sideLen + g.midLen) / 1000, m10 = g.n * g.perPrag / 1000;   // метри профил
    const cm = 6 * (g.bw + g.bh) / 10 + g.n * (g.joints + 2) * (2 * g.t) / 10;               // 4 ъгъла + 2 на средния; на праг — съединенията + 2 крака
    const mat = m20 * PRICE.rack2010M + m10 * PRICE.rack10M, weld = cm * PRICE.weldPerCm;
    return { g, m20, m10, cm, mat, weld, base:mat, labour:weld };
  }
  // фиксирана цена: стандартната триъгълна стойка (500 × 500, 6 прага) — PRICE.rackTriPrice; иначе — null (по формулата)
  const rackFixed = r => { const g = rackGeo(Object.assign({}, RACK_STD, r || {})); return g.shape === "tri" && g.W === RACK_STD.W && g.D === RACK_STD.D && g.n === RACK_STD.n && PRICE.rackTriPrice > 0 ? PRICE.rackTriPrice : null; };
  /* ===== СТОЙКА ЗА КОНВЕКТОМАТ — ДРЪЖ ИДЕНТИЧНО в app.js и admin/admin.js =====
     Рамка от профил, отгоре плот (тава с кант 30 надолу + сгъвка 10 навътре, захлупва се върху рамката — рамката влиза в канта) или отворена рамка с пера;
     1 или 2 отделения за GN 1/1; нивата и долната спънка — колкото се събират. Долната спънка е по цялата основа (при 1 отделение празната половина е отворена).
     Стандартните (840 × 700, с плот) са с фиксирана цена за клиента — 2 отделения: PRICE.cstand2Prices по височината; 1 отделение: cstand1Price.
     Цена = материалите × (1 + надценка%) + трудът (заварки, огъвания) без надценка. */
  const CSTAND_STD = { top:"tray", sections:2, side:"left", L:840, D:700, H:550 };
  // най-евтиният нов лист за една заготовка: над 2/3 от листа — цял лист, иначе само използваната ламарина
  function blankCost(w, h){
    const opts = PRICE.sheets.map(([W, H, pr]) => ({ W:Math.max(W, H), H:Math.min(W, H), pr })).filter(t => Math.max(w, h) <= t.W && Math.min(w, h) <= t.H)
      .map(t => { const f = w * h / (t.W * t.H); return { t, f, c:f > PRICE.fullSheetAt ? t.pr : f * t.pr }; }).sort((a, b) => a.c - b.c);
    return opts.length ? opts[0] : { t:null, f:0, c:w * h / 1e6 * PRICE.sheetM2 };
  }
  // цена на метър профил по размера (30×30 — от настройките; 40×40 — PRICE.tube40M)
  const tubeMOf = pr => pr >= 40 ? PRICE.tube40M : PRICE.tubeM;
  function cstandGeo(p){
    const n = (k, d) => { const v = +p[k]; return isFinite(v) && v > 0 ? v : d; };
    const open = p.top === "frame";                                        // отворена рамка с пера (без плот)
    const L = n("L", 840), D = n("D", 700), H = n("H", 560), pr = n("prof", open ? 40 : 30), sec = n("sec", 345),
          pitch = n("pitch", 110), first = n("first", 30), trayD = n("tray", 65), an = n("angle", 20),
          e = open ? 0 : n("edge", 30), r = open ? 0 : (p.ret === 0 || p.ret === "0" ? 0 : n("ret", 10)), fg = open ? 0 : n("gap", r ? r + 3 : 2), th = open ? 0 : 1.5, peroH = n("peroH", 20), peroW = n("peroW", 60);
    // рамката влиза в канта на плота: при сгъвка r навътре — поне на r + лист от ръба (по подразбиране r + 3 мм, като краката на масите)
    const top = H - th, under = top - pr;                                   // горе на рамката / долу на горната рамка
    const minRail = 60;
    const railFor = low => Math.floor((low - trayD - pr - 3) / 10) * 10;   // спънката — под дъното на най-долната тава
    const lvAt = k => under - first - k * pitch;
    let auto = 0; while(railFor(lvAt(auto)) >= minRail) auto++;             // колкото нива се събират
    const lv = Math.max(1, Math.round(+p.levels || 0) || auto || 1);
    const lvY = Array.from({ length:lv }, (_, i) => lvAt(i));
    const railH = +p.railH > 0 ? +p.railH : Math.max(0, railFor(lvY[lv - 1]));
    // горната рамка — по целия периметър (с плот — в тавата, на fg от ръба; без плот — по габарита), ъглите на 45°
    const fx0 = fg, fx1 = L - fg, fz0 = fg, fz1 = D - fg, frameX = fx1 - fx0, frameZ = fz1 - fz0;
    // краката — навътре по дължината, така че между тях да има 2 секции и една обща средна стойка (винкелите на двете секции са на нея)
    const inset = (frameX - 3 * pr - 2 * sec) / 2;
    const xL0 = fx0 + Math.max(0, inset), xL1 = xL0 + pr, xR1 = fx1 - Math.max(0, inset), xR0 = xR1 - pr;
    const pA0 = (xL1 + xR0) / 2 - pr / 2, pA1 = pA0 + pr, secReal = pA0 - xL1;   // средната стойка (отпред и отзад)
    const nSec = +p.sections === 1 ? 1 : 2, sideR = p.side === "right";
    const posts = [pA0];
    const angles = nSec === 2 ? [[xL1, 1], [pA0, -1], [pA1, 1], [xR0, -1]] : sideR ? [[pA1, 1], [xR0, -1]] : [[xL1, 1], [pA0, -1]];
    const zB0 = fz0, zB1 = fz0 + pr, zF1 = fz1, zF0 = fz1 - pr, lenZ = zF0 - zB1;   // задни / предни крака — под рамката
    // долна спънка — по цялата основа: отпред и отзад между краката; по дълбочината — при краката (при 1 отделение — и под средната стойка)
    const botX = [xL1, xR0];
    const botZx = nSec === 2 ? [xL0, xR0] : [xL0, pA0, xR0];
    const legLen = under, postLen = under - (railH + pr);
    const lowOk = lvY[lv - 1] - trayD >= railH + pr - 0.5;
    const fS = r > 0 ? e + r - PRICE.stretch - PRICE.topCut / 2 : e - 2;   // кант + сгъвка (2 огъвания на страна — намаление като на плота) / само кант
    const blankW = L + 2 * fS, blankD = D + 2 * fS, bends = open ? 4 : r > 0 ? 8 : 4;
    return { open, nSec, sideR, posts, angles, L, D, H, pr, sec, secReal, inset, lv, auto, pitch, first, trayD, railH, e, fg, an, th, peroH, peroW, top, under,
             fx0, fx1, fz0, fz1, frameX, frameZ, xL0, xL1, xR0, xR1, pA0, pA1, zB0, zB1, zF0, zF1, lenZ, botX, botLenX:botX[1] - botX[0], botZx,
             legLen, postLen, lvY, lowOk, blankW, blankD, r, fS, bends, frameIn:open || !r || fg >= r + th + 0.5, minRail, mid:0, single:true,
             ok:inset >= -0.5 && postLen > 0 && lvY[lv - 1] > 0 && railH >= 0 };
  }
  function cstandSvg(p, opt){
    opt = opt || {}; const g = cstandGeo(p), boxes = [];
    const B = (x, y, z, w, h, d, kind) => { if(w > 0.1 && h > 0.1 && d > 0.1) boxes.push({ x0:x, y0:y, z0:z, x1:x + w, y1:y + h, z1:z + d, kind }); };
    const pr = g.pr, yb = g.railH, yt = g.under;
    [g.xL0, g.xR0].forEach(x => [g.zB0, g.zF0].forEach(z => B(x, 0, z, pr, g.legLen, pr, "leg")));
    g.posts.forEach(x => [g.zB0, g.zF0].forEach(z => B(x, yb + pr, z, pr, g.postLen, pr, "leg")));
    [g.zB0, g.zF0].forEach(z => B(g.botX[0], yb, z, g.botLenX, pr, pr, "rail")); g.botZx.forEach(x => B(x, yb, g.zB1, pr, pr, g.lenZ, "rail"));   // долна спънка
    [g.fz0, g.fz1 - pr].forEach(z => B(g.fx0, yt, z, g.frameX, pr, pr, "rail")); [g.fx0, g.fx1 - pr].forEach(x => B(x, yt, g.fz0 + pr, pr, pr, g.frameZ - 2 * pr, "rail"));   // горна рамка
    if(g.open){
      const t = 1.5, hP = pr + g.peroH, w = g.peroW;
      [[0, 0, 1, 1], [g.L, 0, -1, 1], [0, g.D, 1, -1], [g.L, g.D, -1, -1]].forEach(([cx, cz, sx, sz]) => {   // ъглово перо: 2 крила отвън на ъгъла
        B(sx > 0 ? cx - t : cx - w, yt, sz > 0 ? cz - t : cz, w + t, hP, t, "pero");
        B(sx > 0 ? cx - t : cx, yt, sz > 0 ? cz : cz - w, t, hP, w, "pero"); });
    } else {
      const yE = g.top + g.th - g.e;   // плотът — тава: плоча + 4 канта надолу
      B(0, g.top, 0, g.L, g.th, g.D, "top");
      B(0, yE, 0, g.th, g.e - g.th, g.D, "top"); B(g.L - g.th, yE, 0, g.th, g.e - g.th, g.D, "top");
      B(g.th, yE, 0, g.L - 2 * g.th, g.e - g.th, g.th, "top"); B(g.th, yE, g.D - g.th, g.L - 2 * g.th, g.e - g.th, g.th, "top");
    }
    const t2 = 2, A = (x, inward) => g.lvY.forEach(y => { B(inward > 0 ? x : x - g.an, y - t2, g.zB1, g.an, t2, g.lenZ, "ang"); B(inward > 0 ? x : x - t2, y - g.an, g.zB1, t2, g.an, g.lenZ, "ang"); });
    g.angles.forEach(([x, d]) => A(x, d));
    const P = (x, y, z) => ({ x:(x - z) * 0.866, y:(x + z) * 0.5 - y });
    boxes.forEach(b => { const v = [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x0, b.y1, b.z0], [b.x0, b.y0, b.z1], [b.x1, b.y1, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1]].map(q => P(...q));
      b.bb = [Math.min(...v.map(q => q.x)), Math.min(...v.map(q => q.y)), Math.max(...v.map(q => q.x)), Math.max(...v.map(q => q.y))]; });
    const behind = (a, b) => a.x1 <= b.x0 + 0.01 || a.y1 <= b.y0 + 0.01 || a.z1 <= b.z0 + 0.01;
    const ov = (a, b) => a.bb[0] < b.bb[2] - 0.5 && b.bb[0] < a.bb[2] - 0.5 && a.bb[1] < b.bb[3] - 0.5 && b.bb[1] < a.bb[3] - 0.5;
    const before = boxes.map(() => []);
    boxes.forEach((a, i) => boxes.forEach((b, j) => { if(i !== j && ov(a, b) && behind(a, b) && !behind(b, a)) before[j].push(i); }));
    const order = [], state = boxes.map(() => 0);
    const visit = i => { if(state[i]) return; state[i] = 1; before[i].forEach(visit); state[i] = 2; order.push(i); };
    boxes.map((b, i) => [b.x0 + b.y0 + b.z0, i]).sort((a, b) => a[0] - b[0]).forEach(([, i]) => visit(i));
    const FILL = { leg:["url(#cT)", "url(#cF)", "url(#cR)"], rail:["url(#cT)", "url(#cF)", "url(#cR)"], ang:["#e2e8f0", "#cbd5e1", "#b6c2d1"], top:["url(#cT)", "url(#cF)", "url(#cR)"], pero:["#fde68a", "#fcd34d", "#f59e0b"] };
    const polys = [];
    order.forEach(i => { const b = boxes[i], f = FILL[b.kind], c = (x, y, z) => P(x, y, z);
      polys.push({ f:f[2], pts:[c(b.x1, b.y0, b.z0), c(b.x1, b.y1, b.z0), c(b.x1, b.y1, b.z1), c(b.x1, b.y0, b.z1)] });
      polys.push({ f:f[1], pts:[c(b.x0, b.y0, b.z1), c(b.x1, b.y0, b.z1), c(b.x1, b.y1, b.z1), c(b.x0, b.y1, b.z1)] });
      polys.push({ f:f[0], pts:[c(b.x0, b.y1, b.z0), c(b.x1, b.y1, b.z0), c(b.x1, b.y1, b.z1), c(b.x0, b.y1, b.z1)] }); });
    const off = Math.max(g.L, g.D) * 0.14, dims = [], ext = [];
    const dim = (a, b, txt, dx, dy, anchor) => dims.push({ a:P(...a), b:P(...b), txt, dx, dy, anchor });
    const ex = (a, b) => ext.push([P(...a), P(...b)]);
    dim([0, 0, g.D + off], [g.L, 0, g.D + off], String(g.L), 0, 18, "middle"); ex([0, 0, g.D], [0, 0, g.D + off]); ex([g.L, 0, g.D], [g.L, 0, g.D + off]);
    dim([g.L + off, 0, 0], [g.L + off, 0, g.D], String(g.D), 8, 4, "start"); ex([g.L, 0, 0], [g.L + off, 0, 0]); ex([g.L, 0, g.D], [g.L + off, 0, g.D]);
    dim([g.L + off * 0.5, 0, g.D], [g.L + off * 0.5, g.H, g.D], String(g.H), 8, 0, "start"); ex([g.L, g.H, g.D], [g.L + off * 0.5, g.H, g.D]);
    if(opt.noDims){ dims.length = 0; ext.length = 0; }
    let mi = [1e9, 1e9], ma = [-1e9, -1e9]; const acc = v => { mi = [Math.min(mi[0], v.x), Math.min(mi[1], v.y)]; ma = [Math.max(ma[0], v.x), Math.max(ma[1], v.y)]; };
    polys.forEach(q => q.pts.forEach(acc)); dims.forEach(d => { acc(d.a); acc(d.b); });
    const VW = 900, VH = 640, pad = 60, sc = Math.min((VW - 2 * pad) / (ma[0] - mi[0]), (VH - 2 * pad) / (ma[1] - mi[1]));
    const ox = (VW - (ma[0] - mi[0]) * sc) / 2, oy = (VH - (ma[1] - mi[1]) * sc) / 2, X = v => (ox + (v - mi[0]) * sc).toFixed(1), Y = v => (oy + (v - mi[1]) * sc).toFixed(1);
    const uid = opt.uid || ("cs" + (cstandSvg.n = (cstandSvg.n || 0) + 1)), grad = (id, a, b) => '<linearGradient id="' + uid + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
    let s = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"><defs>' +
      '<marker id="' + uid + 'ar" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M1 1L8 4.5L1 8" fill="none" stroke="#1E6FF4" stroke-width="1.4"/></marker>' +
      grad("cT", "#f3f8fc", "#dae6f0") + grad("cF", "#d2dde9", "#b1c3d6") + grad("cR", "#b7c7d9", "#94a9be") + '</defs>';
    s += '<polygon points="' + [P(-20, 0, -20), P(g.L + 20, 0, -20), P(g.L + 20, 0, g.D + 20), P(-20, 0, g.D + 20)].map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="#334155" opacity="0.07"/>';
    polys.forEach(q => s += '<polygon points="' + q.pts.map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="' + q.f.replace(/url\(#(c[TFR])\)/, 'url(#' + uid + '$1)') + '" stroke="#5f7d9e" stroke-width="0.7" stroke-linejoin="round"/>');
    ext.forEach(([a, b]) => s += '<line x1="' + X(a.x) + '" y1="' + Y(a.y) + '" x2="' + X(b.x) + '" y2="' + Y(b.y) + '" stroke="#9fb3c8" stroke-width="0.8"/>');
    dims.forEach(d => { s += '<line x1="' + X(d.a.x) + '" y1="' + Y(d.a.y) + '" x2="' + X(d.b.x) + '" y2="' + Y(d.b.y) + '" stroke="#1E6FF4" stroke-width="1.2" marker-start="url(#' + uid + 'ar)" marker-end="url(#' + uid + 'ar)"/>' +
      '<text x="' + (+X((d.a.x + d.b.x) / 2) + d.dx) + '" y="' + (+Y((d.a.y + d.b.y) / 2) + d.dy) + '" text-anchor="' + d.anchor + '" font-size="18" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(d.txt) + '</text>'; });
    return s + '</svg>';
  }
  function cstandPrice(p){
    const g = cstandGeo(p), wcm = 2 * g.pr / 10;   // шев = половин обиколка на профила (30×30 → 6 см, 40×40 → 8 см)
    const m = (2 * g.frameX + 2 * g.frameZ + 4 * g.legLen + 2 * g.posts.length * g.postLen + 2 * g.botLenX + g.botZx.length * g.lenZ) / 1000;
    const mA = g.angles.length * g.lv * g.lenZ / 1000, tubeJ = 4 + 4 + 4 * g.posts.length + 4 + 2 * g.botZx.length, angJ = g.angles.length * g.lv * 2;   // рамка (ъгли), крака, стойки (2 края × 2), спънки
    const lines = [];
    if(g.open){ const a = 4 * 2 * g.peroW * (g.pr + g.peroH) / 1e6; lines.push(["Лист 1.5 мм — 4 пера", rf(a * 1e4) + " дм² × " + PRICE.sheetM2 + " €/м²", a * PRICE.sheetM2]); }
    else { const sh = blankCost(g.blankW, g.blankD); lines.push(["Лист 1.5 мм — плот", rf(g.blankW) + " × " + rf(g.blankD) + (sh.t ? " от лист " + sh.t.W + "×" + sh.t.H + (sh.f > PRICE.fullSheetAt ? " (цял)" : " (" + Math.round(sh.f * 100) + "%)") : ""), sh.c]); }
    lines.push(["Профил " + g.pr + "×" + g.pr, rf(m) + " м × " + tubeMOf(g.pr).toFixed(2) + " €/м", m * tubeMOf(g.pr)],
               ["Винкел " + g.an + "×" + g.an, rf(mA) + " м × " + PRICE.angleM.toFixed(2) + " €/м", mA * PRICE.angleM],
               ["Регулируеми крачета", "4 × " + PRICE.capEach.toFixed(2) + " €", 4 * PRICE.capEach]);
    const labour = [["Заварки — профил", tubeJ + " шева × " + rf(wcm) + " см × " + PRICE.weldPerCm.toFixed(2) + " €", tubeJ * wcm * PRICE.weldPerCm],
                    ["Заварки — винкели", angJ + " края × " + PRICE.weldAngleCm + " см × " + PRICE.weldPerCm.toFixed(2) + " €", angJ * PRICE.weldAngleCm * PRICE.weldPerCm]];
    if(g.open) labour.push(["Заварки — пера", "4 × 2 шева × 4 см × " + PRICE.weldPerCm.toFixed(2) + " €", 4 * 2 * 4 * PRICE.weldPerCm], ["Огъвания — пера", "4 × " + PRICE.bend.toFixed(2) + " €", 4 * PRICE.bend]);
    else labour.push(["Огъвания — плот", g.bends + " × " + PRICE.bend.toFixed(2) + " €", g.bends * PRICE.bend]);
    const mat = lines.reduce((a, l) => a + l[2], 0), lab = labour.reduce((a, l) => a + l[2], 0);
    return { lines, labour, client:mat * (1 + PRICE.markupPct / 100) + lab, cost:mat + lab };
  }
  // фиксираната цена: стандартната (840 × 700, с плот) — 2 отделения по височината (PRICE.cstand2Prices), 1 отделение — cstand1Price; иначе — null (по формулата)
  const cstandFixed = p => { const g = cstandGeo(p), v = g.nSec === 2 ? priceByH(PRICE.cstand2Prices, g.H) : PRICE.cstand1Price; return !g.open && g.L === CSTAND_STD.L && g.D === CSTAND_STD.D && v > 0 ? v : null; };
  function cstandClient(r){ const p = Object.assign({}, CSTAND_STD, r || {}), q = cstandPrice(p), m = 1 + PRICE.markupPct / 100, fix = cstandFixed(p);
    const mat = q.lines.reduce((a, l) => a + l[2], 0), lab = q.labour.reduce((a, l) => a + l[2], 0);
    return { mat, lab, base:mat, labour:lab, client:fix !== null ? fix : mat * m + lab, fixed:fix !== null }; }
  /* ===== СТЕЛАЖ — ДРЪЖ ИДЕНТИЧНО в app.js и admin/admin.js =====
     6 крака от профил 30×30 (по чифт в краищата и по средата); всеки рафт е от 2 половинки — тави от лист с кант надолу и сгъвка навътре,
     заварени между краката (изрези в ъглите около краката). Най-долният рафт — на bottom мм, най-горният — на височината (краката не стърчат),
     другите — по равно между тях, с поне clear мм светло. Размерът е такъв, че заготовките да се режат от листа без фира (2360 × 550 → по 4 половинки на лист 2500 × 1250). */
  const SHELV_STD = { L:2360, D:550, H:1800, bottom:450, clear:350, prof:30, edge:30, ret:12, legs:6 };
  // legs: 2 → надстройка: само 2 крака отзад (до стената, стъпват на пода), рафтовете са цели (не половинки) и се закрепват за стената
  // n: брой рафтове по избор (0/празно = колкото се събират с поне clear мм светло), по равно от bottom до височината
  // kind "over" — надстройка за маса: стъпва на работния плот; 4 крака на inset (20) мм от ръбовете; n нива — по равно до височината
  //   или по gaps (мм между рафтовете отдолу нагоре, първото — от масата; сборът им е височината); горният рафт е цял, върху краката,
  //   долните — между краката (очертанието им е по външните страни на краката, като долния плот на маса)
  // kind "wall" — стенен рафт: тава (кант отпред edge ≥ 32 мм + сгъвка ret навътре, борд отзад splash — права ламарина нагоре, краищата отворени)
  //   върху конзоли „Г“ от профил 30×30, монтирани на стената: хоризонтална част под рафта до канта (D − 3), вертикална надолу — общо D;
  //   конзолите: 2 до 1200 мм дължина, после още по 1 на всеки 800 мм; крайните — на 100 мм от краищата (външно), другите — по равно
  const shelvGaps = p => String(p.gaps || "").split(/[,;\s]+/).map(Number).filter(x => isFinite(x) && x > 0);
  function shelvGeo(p){
    const n = (k, d) => { const v = +p[k]; return isFinite(v) && v > 0 ? v : d; };
    const over = p.kind === "over", wall = p.kind === "wall", r1 = v => Math.round(v * 10) / 10;
    const L = n("L", 2360), D = n("D", 550), pr = n("prof", 30), e = wall ? Math.max(32, n("edge", 40)) : n("edge", 30), r = n("ret", 12), bottom = over || wall ? 0 : n("bottom", 450), clear = n("clear", 350);
    const splash = wall ? Math.max(20, n("splash", 40)) : 0;
    let H = wall ? r1(D + 1.5 + splash) : n("H", 1800);
    const f = e + Math.max(0, r - PRICE.stretch) - PRICE.shelfCut / 2;     // широчина на кант+сгъвка в заготовката (минус намалението)
    const tops = [];
    if(wall) tops.push(r1(D + 1.5));   // плотът — върху конзолите (вертикалната им част е D)
    else if(over){
      const lv = Math.max(1, Math.min(6, Math.round(+p.n || 2))), gs = shelvGaps(p);
      if(gs.length === lv){ let y = 0; gs.forEach(v => { y += v; tops.push(r1(y)); }); H = r1(y); }
      else for(let i = 1; i <= lv; i++) tops.push(r1(H * i / lv));
    }else{
      // най-горният рафт е на височината (краката свършват с него); между долния и горния — по равно, с поне clear мм светло (или колкото са поискани)
      const auto = Math.min(30, H - bottom >= clear + e ? Math.floor((H - bottom) / (clear + e)) + 1 : 1);
      const nn = +p.n > 0 ? Math.max(1, Math.min(30, Math.round(+p.n))) : auto, pt = nn > 1 ? (H - bottom) / (nn - 1) : 0;
      for(let i = 0; i < nn; i++) tops.push(nn > 1 ? r1(bottom + i * pt) : H);
    }
    const steps = tops.map((y, i) => y - (i ? tops[i - 1] : over ? 0 : -1e9)).filter(v => v < 1e8);
    const pitch = tops.length > 1 ? Math.min(...steps.slice(over ? 1 : 0)) : 0, gap = over ? Math.min(...steps) - e : tops.length > 1 ? pitch - e : 0;   // светло между рафтовете (най-малкото)
    const nBr = L <= 1200 ? 2 : 2 + Math.ceil((L - 1200) / 800), wIn = Math.min(100, L / 6);   // стенен рафт: конзоли и отстоянието на крайните
    const nLegs = wall ? nBr : over ? 4 : +p.legs === 2 || +p.legs === 4 ? +p.legs : 6, legs2 = nLegs === 2 && !wall, whole = wall || nLegs < 6;   // 4 крака — в ъглите, рафтовете цели
    const inset = over ? (+p.inset >= 0 && p.inset !== "" && p.inset != null ? +p.inset : 20) : 0;
    const half = whole ? L : L / 2, bw = wall ? L : half + 2 * f, bh = wall ? r1(D + f + splash - PRICE.stretch) : D + 2 * f, n2 = (whole ? 1 : 2) * tops.length;   // заготовка на половинка (при 2 и 4 крака — на цял рафт); стенен: L × (D + кант + борд)
    const legsX = wall ? Array.from({ length:nBr }, (_, i) => r1(wIn + i * (L - 2 * wIn - pr) / (nBr - 1))) : over ? [inset, L - inset - pr] : whole ? [0, L - pr] : [0, (L - pr) / 2, L - pr], legsZ = wall ? [0] : over ? [inset, D - inset - pr] : legs2 ? [D - pr] : [0, D - pr];
    const armH = r1(D - 3), armV = r1(D - pr);   // стенен: конзолата — хоризонтална част (до канта) и вертикална под нея (общо D)
    // заготовките по групи (еднакви): при надстройка — горният рафт (цял) и долните (между краката)
    const Ll = L - 2 * inset, Dl = D - 2 * inset;
    const groups = wall ? [{ name:"Рафт — тава с кант отпред и борд отзад", bw, bh, n:1, plateL:L, plateD:D, leg:0 }] : over ? [{ name:"Горен рафт", bw, bh, n:1, plateL:L, plateD:D, leg:0 }].concat(tops.length > 1 ? [{ name:"Долен рафт (между краката)", bw:Ll + 2 * f, bh:Dl + 2 * f, n:tops.length - 1, plateL:Ll, plateD:Dl, leg:pr }] : [])
      : [{ name:whole ? "Рафт" : "Рафт — половинка", bw, bh, n:n2, plateL:half, plateD:D, leg:pr }];
    const ok = wall ? L >= 300 && L <= 2400 && D >= 150 && D <= 600 && splash <= 300 && e <= 100 && Math.min(bw, bh) <= 1250 && Math.max(bw, bh) <= 2500 : over ? tops.length > 0 && Ll > 2 * pr + 100 && Dl > 2 * pr + 50 && gap >= 60
      : tops.length > 0 && D > (legs2 ? pr : 2 * pr) + 50 && half > (whole ? 2 * pr + 100 : 1.5 * pr + 50) && (tops.length < 2 || gap >= 60);
    return { L, D, H, pr, e, r, f, bottom, clear, gap, pitch, tops, n:tops.length, half, bw, bh, nBlanks:groups.reduce((a, q) => a + q.n, 0), groups, legsX, legsZ, legLen:wall ? armH + armV : over ? H - 1.5 : H, legs2, whole, nLegs, over, inset, wall, splash, armH, armV,
             notchEnd:f + pr, notchMid:f + pr / 2, notchFront:f, ok };
  }
  // кг ламарина за всички рафтове (1.5 мм)
  const shelvSheetKg = g => g.groups.reduce((a, q) => a + q.n * q.bw * q.bh, 0) / 1e6 * 1.5 * 7.93;
  // еднакви заготовки → най-изгодният нов лист: колко се събират на лист (в мрежа), колко листа, цена (над 2/3 от лист — цял, иначе по площ), използване
  function shelvSheets(bw, bh, count){
    const K = PRICE.kerf, opts = [];
    PRICE.sheets.forEach(([W0, H0, pr]) => { const W = Math.max(W0, H0), Hs = Math.min(W0, H0);
      const fit = (a, b) => Math.floor((W + K) / (a + K)) * Math.floor((Hs + K) / (b + K)), per = Math.max(fit(bw, bh), fit(bh, bw));
      if(!per) return;
      const sheets = Math.ceil(count / per), area = W * Hs; let cost = 0;
      for(let i = 0; i < sheets; i++){ const k = Math.min(per, count - i * per), fr = k * bw * bh / area; cost += fr > PRICE.fullSheetAt ? pr : fr * pr; }
      opts.push({ W, H:Hs, price:pr, per, sheets, cost, util:count * bw * bh / (sheets * area) }); });
    // най-евтиният, но ако друг лист излиза почти толкова (до 10%) с по-малко отпадък — него (остатъците не са безплатни)
    opts.sort((a, b) => a.cost - b.cost || b.util - a.util);
    const lim = opts.length ? opts[0].cost * 1.1 : 0, best = opts.filter(o => o.cost <= lim).sort((a, b) => b.util - a.util || a.cost - b.cost)[0];
    return best || { W:0, H:0, price:0, per:0, sheets:0, cost:count * bw * bh / 1e6 * PRICE.sheetM2, util:0 };
  }
  // размер на стелажа без фира: половинката е цяла част от листа (по 2, 3… в мрежа), най-близо до искания
  function shelvBestSize(p){
    const g = shelvGeo(p), K = PRICE.kerf, out = [];
    if(g.whole) return null;   // надстройка: рафтовете са цели — размерът е по мястото
    PRICE.sheets.forEach(([W0, H0]) => { const W = Math.max(W0, H0), Hs = Math.min(W0, H0);
      for(let a = 1; a <= 4; a++) for(let b = 1; b <= 4; b++){ const pw = Math.floor((W - (a - 1) * K) / a), ph = Math.floor((Hs - (b - 1) * K) / b);
        [[pw, ph], [ph, pw]].forEach(([x, y]) => { const L = Math.floor(2 * (x - 2 * g.f - 3) / 10) * 10, D = Math.floor((y - 2 * g.f - 3) / 10) * 10;   // 3 мм резерв
          if(L >= 800 && D >= 300 && D <= 1000) out.push({ L, D, sheet:W + "×" + Hs, per:a * b }); }); } });
    out.sort((u, v) => (Math.abs(u.L - g.L) / g.L + Math.abs(u.D - g.D) / g.D) - (Math.abs(v.L - g.L) / g.L + Math.abs(v.D - g.D) / g.D));
    return out[0] || null;
  }
  // стенен рафт — леко под ъгъл (като скицата): предният ръб хоризонтален, дълбочината — нагоре надясно; рафтът е полупрозрачен, конзолите прозират отдолу
  function wallFrontSvg(g, opt){
    const noD = !!opt.noDims, uid = opt.uid || ("wf" + (wallFrontSvg.n = (wallFrontSvg.n || 0) + 1)), c = 0.42, yT = g.tops[0], t2 = 1.5;
    const Q = (x, y, z) => ({ u:x + (g.D - z) * c, v:y + (g.D - z) * c }), polys = [], dims = [];
    const box = (x, y, z, w, h, d, k, op) => { const x1 = x + w, y1 = y + h, z1 = z + d;
      polys.push({ f:k + "R", op, pts:[Q(x1, y, z), Q(x1, y1, z), Q(x1, y1, z1), Q(x1, y, z1)] }, { f:k + "T", op, pts:[Q(x, y1, z), Q(x1, y1, z), Q(x1, y1, z1), Q(x, y1, z1)] }, { f:k + "F", op:op && 1, pts:[Q(x, y, z1), Q(x1, y, z1), Q(x1, y1, z1), Q(x, y1, z1)] }); };
    box(0, yT, 0, g.L, g.splash, t2, "s");   // бордът отзад
    g.legsX.forEach(x => { box(x, 0, 0, g.pr, g.armV, g.pr, "l"); box(x, g.armV, 0, g.pr, g.pr, g.armH, "l"); });   // конзолите „Г“
    box(0, yT - t2, 0, g.L, t2, g.D, "s", 0.74);   // тавата — полупрозрачна
    box(0, yT - g.e, g.D - t2, g.L, g.e - t2, t2, "s");   // кантът отпред
    const S = Math.max(g.L, g.D + g.H), off = S * 0.07, low = Math.min(yT - g.e, g.D * c);
    const dim = (a, b, t, dx, dy, an) => dims.push({ a, b, t, dx, dy, an });
    if(!noD){ dim(Q(0, low - off, g.D), Q(g.L, low - off, g.D), g.L + " мм", 0, 24, "middle");
      dim(Q(-off, yT, g.D), Q(-off, yT, 0), String(g.D), -10, 0, "end");
      dim(Q(g.L + off * 0.7, yT, 0), Q(g.L + off * 0.7, g.H, 0), "борд " + g.splash, 10, 6, "start");
      dim(Q(-off * 0.6, yT - g.e, g.D), Q(-off * 0.6, yT, g.D), "кант " + g.e, -10, 6, "end"); }
    let mi = [1e9, 1e9], ma = [-1e9, -1e9]; const acc = p => { mi = [Math.min(mi[0], p.u), Math.min(mi[1], p.v)]; ma = [Math.max(ma[0], p.u), Math.max(ma[1], p.v)]; };
    polys.forEach(q => q.pts.forEach(acc)); dims.forEach(d => { acc(d.a); acc(d.b); });
    const VW = 900, pad = noD ? 40 : 90, sc = Math.min((VW - 2 * pad) / (ma[0] - mi[0]), 420 / (ma[1] - mi[1])), VH = Math.max(noD ? 560 : 0, Math.round((ma[1] - mi[1]) * sc + 2 * (noD ? 40 : 50)));
    const ox = (VW - (ma[0] - mi[0]) * sc) / 2, oy = (VH - (ma[1] - mi[1]) * sc) / 2, X = p => +(ox + (p.u - mi[0]) * sc).toFixed(1), Y = p => +(oy + (ma[1] - p.v) * sc).toFixed(1);
    const grad = (id, a, b) => '<linearGradient id="' + uid + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
    let s = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"><defs>' +
      '<marker id="' + uid + 'ar" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto-start-reverse"><path d="M1 1L8 4.5L1 8" fill="none" stroke="#1E6FF4" stroke-width="1.4"/></marker>' +
      grad("sT", "#f3f8fc", "#dae6f0") + grad("sF", "#d2dde9", "#b1c3d6") + grad("sR", "#b7c7d9", "#94a9be") + grad("lT", "#cbd5e1", "#b8c4d3") + grad("lF", "#aab8c8", "#94a5b8") + grad("lR", "#8fa2b6", "#7a8fa5") + '</defs>';
    polys.forEach(q => s += '<polygon points="' + q.pts.map(p => X(p) + ',' + Y(p)).join(' ') + '" fill="url(#' + uid + q.f + ')"' + (q.op ? ' fill-opacity="' + q.op + '"' : '') + ' stroke="#5f7d9e" stroke-width="0.8" stroke-linejoin="round"/>');
    dims.forEach(d => { s += '<line x1="' + X(d.a) + '" y1="' + Y(d.a) + '" x2="' + X(d.b) + '" y2="' + Y(d.b) + '" stroke="#1E6FF4" stroke-width="1.2" marker-start="url(#' + uid + 'ar)" marker-end="url(#' + uid + 'ar)"/>' +
      '<text x="' + ((X(d.a) + X(d.b)) / 2 + d.dx) + '" y="' + ((Y(d.a) + Y(d.b)) / 2 + d.dy) + '" text-anchor="' + d.an + '" font-size="18" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(d.t) + '</text>'; });
    return s + '</svg>';
  }
  function shelvSvg(p, opt){
    opt = opt || {}; const g = shelvGeo(p), boxes = [];
    if(g.wall) return wallFrontSvg(g, opt);   // стенен рафт — леко под ъгъл, без стената
    const B = (x, y, z, w, h, d, kind) => { if(w > 0.1 && h > 0.1 && d > 0.1) boxes.push({ x0:x, y0:y, z0:z, x1:x + w, y1:y + h, z1:z + d, kind }); };
    // половинките стигат до края и се срещат по средата (без празнина); краката минават през изрезите в ъглите → краката — на парчета между рафтовете
    g.tops.forEach((y, i) => g.over && i < g.n - 1 ? B(g.inset, y - g.e, g.inset, g.L - 2 * g.inset, g.e, g.D - 2 * g.inset, "sh") : B(0, y - g.e, 0, g.L, g.e, g.D, "sh"));   // на чертежа — без цепката между половинките; надстройка: долните — между краката
    const cuts = [0]; g.tops.forEach(y => cuts.push(y - g.e, y)); cuts.push(g.H);
    g.legsX.forEach(x => g.legsZ.forEach(z => { for(let i = 0; i < cuts.length; i += 2) B(x, cuts[i], z, g.pr, Math.min(g.H, cuts[i + 1]) - cuts[i], g.pr, "leg"); }));
    const P = (x, y, z) => ({ x:(x - z) * 0.866, y:(x + z) * 0.5 - y });
    boxes.forEach(b => { const v = [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x0, b.y1, b.z0], [b.x0, b.y0, b.z1], [b.x1, b.y1, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1]].map(q => P(...q));
      b.bb = [Math.min(...v.map(q => q.x)), Math.min(...v.map(q => q.y)), Math.max(...v.map(q => q.x)), Math.max(...v.map(q => q.y))]; });
    const behind = (a, b) => a.x1 <= b.x0 + 0.01 || a.y1 <= b.y0 + 0.01 || a.z1 <= b.z0 + 0.01;
    const ov = (a, b) => a.bb[0] < b.bb[2] - 0.5 && b.bb[0] < a.bb[2] - 0.5 && a.bb[1] < b.bb[3] - 0.5 && b.bb[1] < a.bb[3] - 0.5;
    const before = boxes.map(() => []);
    boxes.forEach((a, i) => boxes.forEach((b, j) => { if(i !== j && ov(a, b) && behind(a, b) && !behind(b, a)) before[j].push(i); }));
    const order = [], state = boxes.map(() => 0);
    const visit = i => { if(state[i]) return; state[i] = 1; before[i].forEach(visit); state[i] = 2; order.push(i); };
    boxes.map((b, i) => [b.x0 + b.y0 + b.z0, i]).sort((a, b) => a[0] - b[0]).forEach(([, i]) => visit(i));
    const polys = [];
    order.forEach(i => { const b = boxes[i], f = b.kind === "sh" ? ["url(#sT)", "url(#sF)", "url(#sR)"] : ["url(#lT)", "url(#lF)", "url(#lR)"], c = (x, y, z) => P(x, y, z);
      polys.push({ f:f[2], pts:[c(b.x1, b.y0, b.z0), c(b.x1, b.y1, b.z0), c(b.x1, b.y1, b.z1), c(b.x1, b.y0, b.z1)] });
      polys.push({ f:f[1], pts:[c(b.x0, b.y0, b.z1), c(b.x1, b.y0, b.z1), c(b.x1, b.y1, b.z1), c(b.x0, b.y1, b.z1)] });
      polys.push({ f:f[0], pts:[c(b.x0, b.y1, b.z0), c(b.x1, b.y1, b.z0), c(b.x1, b.y1, b.z1), c(b.x0, b.y1, b.z1)] }); });
    const off = Math.max(g.L, g.D) * 0.1, dims = [], ext = [], yb = 0, zh = g.D;
    const dim = (a, b, txt, dx, dy, anchor) => dims.push({ a:P(...a), b:P(...b), txt, dx, dy, anchor });
    dim([0, yb, g.D + off], [g.L, yb, g.D + off], String(g.L), 0, 18, "middle"); ext.push([P(0, yb, g.D), P(0, yb, g.D + off)], [P(g.L, yb, g.D), P(g.L, yb, g.D + off)]);
    dim([g.L + off, yb, 0], [g.L + off, yb, g.D], String(g.D), 8, 4, "start"); ext.push([P(g.L, yb, 0), P(g.L + off, yb, 0)], [P(g.L, yb, g.D), P(g.L + off, yb, g.D)]);
    dim([g.L + off * 0.6, 0, zh], [g.L + off * 0.6, g.H, zh], String(g.H), 8, 0, "start"); ext.push([P(g.L, g.H, zh), P(g.L + off * 0.6, g.H, zh)]);
    if(opt.noDims){ dims.length = 0; ext.length = 0; }
    let mi = [1e9, 1e9], ma = [-1e9, -1e9]; const acc = v => { mi = [Math.min(mi[0], v.x), Math.min(mi[1], v.y)]; ma = [Math.max(ma[0], v.x), Math.max(ma[1], v.y)]; };
    polys.forEach(q => q.pts.forEach(acc)); dims.forEach(d => { acc(d.a); acc(d.b); });
    const VW = 900, VH = 640, pad = 50, sc = Math.min((VW - 2 * pad) / (ma[0] - mi[0]), (VH - 2 * pad) / (ma[1] - mi[1]));
    const ox = (VW - (ma[0] - mi[0]) * sc) / 2, oy = (VH - (ma[1] - mi[1]) * sc) / 2, X = v => (ox + (v - mi[0]) * sc).toFixed(1), Y = v => (oy + (v - mi[1]) * sc).toFixed(1);
    const uid = opt.uid || ("sv" + (shelvSvg.n = (shelvSvg.n || 0) + 1)), grad = (id, a, b) => '<linearGradient id="' + uid + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
    let s = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"><defs>' +
      '<marker id="' + uid + 'ar" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M1 1L8 4.5L1 8" fill="none" stroke="#1E6FF4" stroke-width="1.4"/></marker>' +
      grad("sT", "#f3f8fc", "#dae6f0") + grad("sF", "#d2dde9", "#b1c3d6") + grad("sR", "#b7c7d9", "#94a9be") + grad("lT", "#e2e8f0", "#cbd5e1") + grad("lF", "#c3cfdc", "#a7b7c9") + grad("lR", "#a9bacd", "#8aa1b7") + '</defs>';
    s += '<polygon points="' + [P(-20, 0, -20), P(g.L + 20, 0, -20), P(g.L + 20, 0, g.D + 20), P(-20, 0, g.D + 20)].map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="#334155" opacity="0.07"/>';
    polys.forEach(q => s += '<polygon points="' + q.pts.map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="' + q.f.replace(/url\(#([sl][TFR])\)/, 'url(#' + uid + '$1)') + '" stroke="#5f7d9e" stroke-width="0.7" stroke-linejoin="round"/>');
    ext.forEach(([a, b]) => s += '<line x1="' + X(a.x) + '" y1="' + Y(a.y) + '" x2="' + X(b.x) + '" y2="' + Y(b.y) + '" stroke="#9fb3c8" stroke-width="0.8"/>');
    dims.forEach(d => { s += '<line x1="' + X(d.a.x) + '" y1="' + Y(d.a.y) + '" x2="' + X(d.b.x) + '" y2="' + Y(d.b.y) + '" stroke="#1E6FF4" stroke-width="1.2" marker-start="url(#' + uid + 'ar)" marker-end="url(#' + uid + 'ar)"/>' +
      '<text x="' + (+X((d.a.x + d.b.x) / 2) + d.dx) + '" y="' + (+Y((d.a.y + d.b.y) / 2) + d.dy) + '" text-anchor="' + d.anchor + '" font-size="18" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(d.txt) + '</text>'; });
    return s + '</svg>';
  }
  // цена на един стелаж: ламарината (нови листове), крака, капачки × (1 + надценка%) + заварки и огъвания
  function shelvParts(p){
    const g = shelvGeo(Object.assign({}, SHELV_STD, p || {})), sh = shelvSheets(g.bw, g.bh, g.nBlanks), tubeM = g.nLegs * g.legLen / 1000;
    if(g.wall){   // стенен рафт: тавата, конзолите (по 3 шева: ъгълът и 2 към рафта), капачка долу на всяка, 3 огъвания (кант, сгъвка, борд)
      const wcm = 3 * PRICE.weldTubeCm, lines = [["Лист 1.5 мм — рафт " + rf(g.bw) + "×" + rf(g.bh), sh.sheets + " × лист " + sh.W + "×" + sh.H + " (използване " + Math.round(sh.util * 100) + "%)", sh.cost],
        ["Профил " + g.pr + "×" + g.pr + " — конзоли", g.nLegs + " × (" + rf(g.armH) + " + " + rf(g.armV) + ") = " + rf(tubeM) + " м × " + PRICE.tubeM.toFixed(2) + " €/м", tubeM * PRICE.tubeM],
        ["Капачки на конзолите", g.nLegs + " × " + PRICE.capEach.toFixed(2) + " € (отдолу)", g.nLegs * PRICE.capEach]];
      const labour = [["Заварки", g.nLegs + " конзоли × 3 шева × " + PRICE.weldTubeCm + " см × " + PRICE.weldPerCm.toFixed(2) + " €", g.nLegs * wcm * PRICE.weldPerCm], ["Огъвания", "3 × " + PRICE.bend.toFixed(2) + " €", 3 * PRICE.bend]];
      const mat = lines.reduce((a, l) => a + l[2], 0), lab = labour.reduce((a, l) => a + l[2], 0);
      return { g, sh, lines, labour, mat, lab, client:mat * (1 + PRICE.markupPct / 100) + lab, cost:mat + lab };
    }
    const joints = (g.legs2 ? 2 : 4) * g.nBlanks, wcm = 2 * g.pr / 10, bends = 8 * g.nBlanks;   // половинка — заварена на 4 крака (цял рафт при 2 крака — на 2); 4 канта + 4 сгъвки
    const lines = g.groups.map(q => { const s2 = shelvSheets(q.bw, q.bh, q.n);   // по група еднакви заготовки
      return ["Лист 1.5 мм — " + q.n + (g.over ? " × " + q.name.toLowerCase() + " " : g.whole ? " рафта " : " половинки ") + rf(q.bw) + "×" + rf(q.bh), s2.sheets + " × лист " + s2.W + "×" + s2.H + " (по " + s2.per + " на лист, използване " + Math.round(s2.util * 100) + "%)", s2.cost]; }).concat([
                   ["Профил " + g.pr + "×" + g.pr, g.nLegs + " крака × " + rf(g.legLen) + " = " + rf(tubeM) + " м × " + PRICE.tubeM.toFixed(2) + " €/м", tubeM * PRICE.tubeM],
                   g.over ? ["Капачки на краката", g.nLegs + " × " + PRICE.capEach.toFixed(2) + " € (отдолу)", g.nLegs * PRICE.capEach]
                          : ["Капачки на краката", 2 * g.nLegs + " × " + PRICE.capEach.toFixed(2) + " € (отдолу и отгоре)", 2 * g.nLegs * PRICE.capEach]]);
    // двете половинки на рафт се заваряват една за друга между средните крака: челата отпред и отзад (по канта) + прихватки 2 см през 10 см по фугата
    const jCm = g.whole ? 0 : 2 * g.e / 10 + 2 * Math.ceil(Math.max(0, g.D - 2 * g.pr) / 100), nSh = g.tops.length;
    const labour = [["Заварки", joints + " шева × " + rf(wcm) + " см × " + PRICE.weldPerCm.toFixed(2) + " €", joints * wcm * PRICE.weldPerCm],
                    ...(jCm ? [["Заварки — половинките една за друга", nSh + " рафта × " + rf(jCm) + " см × " + PRICE.weldPerCm.toFixed(2) + " €", nSh * jCm * PRICE.weldPerCm]] : []),
                    ["Огъвания", bends + " × " + PRICE.bend.toFixed(2) + " €", bends * PRICE.bend]];
    const mat = lines.reduce((a, l) => a + l[2], 0), lab = labour.reduce((a, l) => a + l[2], 0);
    return { g, sh, lines, labour, mat, lab, client:mat * (1 + PRICE.markupPct / 100) + lab, cost:mat + lab };
  }
  function shelvClient(r){ const q = shelvParts(r); return { mat:q.mat, lab:q.lab, client:q.client }; }
  /* ===== ШКАФ (отворен) — ДРЪЖ ИДЕНТИЧНО в app.js и admin/admin.js =====
     Като нормална маса: 4 крака от профил 30×30 (с регулируеми крачета), заварени в ъглите на плота (тава с кант 30 + 12).
     Долният плот и рафтът(овете) — тави с кант надолу + сгъвка, врязани в краката и заварени (като долния рафт на маса).
     Плотът е цял и стъпва отгоре на краката. Капаците (по избор: w_back / w_left / w_right / w_front) — между краката, със сгънки 10 мм навътре отстрани и отдолу. Без рамки и винкели. */
  const CAB_FACES = ["back", "right", "front", "left"];   // по реда около шкафа
  const CAB_OPEN = { front:["front"], front2:["front", "back"], side:["right"], sides:["left", "right"] };   // по-стари записи (p.open)
  function cabGeo(p){
    const n = (k, d) => { const v = +p[k]; return isFinite(v) && v > 0 ? v : d; };
    const L = n("L", 930), D = n("D", 700), H = n("H", 880), pr = n("prof", 30), e = n("edge", 30), r = n("ret", 12), sE = n("sEdge", 20), sR = n("sRet", 12);
    const baseH = n("baseH", 150), feet = +p.feet > 0 ? +p.feet : 0, th = 1.5;
    const fg = 15 + Math.max(0, r - 12);                       // плотът е цял и стъпва отгоре: краката — под него, вътре в сгъвката (както при масите)
    const ns = Math.max(0, Math.min(5, Math.round(p.shelves === undefined || p.shelves === "" ? 1 : +p.shelves || 0)));
    const openKey = CAB_OPEN[p.open] ? p.open : "front";
    const has = f => p["w_" + f] !== undefined && p["w_" + f] !== "" ? p["w_" + f] !== "no" : CAB_OPEN[openKey].indexOf(f) < 0;
    const closed = CAB_FACES.filter(has), open = CAB_FACES.filter(f => !has(f));
    const x0 = fg, x1 = L - fg, z0 = fg, z1 = D - fg, fX = x1 - x0, fZ = z1 - z0;          // краката — в ъглите, под плота
    const topY = H - th, legLen = topY - feet;                                            // кракът: от крачето до плота
    const inTop = topY, base = baseH;                                                     // долният плот — горната му страна на baseH от пода
    let tops = [];
    if(+p.shelfH > 0 && ns === 1) tops = [+p.shelfH];
    if(!tops.length) tops = Array.from({ length:ns }, (_, i) => Math.round((base + (inTop - base) * (i + 1) / (ns + 1)) / 10) * 10);   // по равно (1 рафт — по средата)
    // капаци: всеки — между краката, отвън наравно с тях; сгънка wf навътре отстрани (заварява се отвътре на краката) и отдолу (заварява се за долния рафт)
    const wf = 10, wc = 0, wallY0 = base, wallH = topY - base;                           // от горната страна на долния рафт до плота (отвътре на сгъвката му); средните рафтове — като долния (цехът: 2 бр. еднакви)
    const faceW = f => (f === "back" || f === "front") ? fX : fZ;
    const walls = closed.map(f => { const inner = faceW(f) - 2 * pr; return { faces:[f], face:f, inner, w:inner + 2 * wf, h:wallH + wf, bends:3 }; });
    const fT = e + Math.max(0, r - PRICE.stretch) - PRICE.topCut / 2, sCut = PRICE.topCut, fS = sE + Math.max(0, sR - PRICE.stretch) - sCut / 2;   // рафтовете на шкафа: намаление като на плота (цехът: рафт 903 × 675 → заготовка 955 × 727)
    const top = { w:L + 2 * fT, h:D + 2 * fT };                                           // плот — тава, кант e + сгъвка r; изрези в ъглите само за огъването
    const sOx = th, sOz = 2.5;                                                            // рафтовете излизат пред краката: 1.5 мм отстрани, 2.5 мм отпред и отзад (цехът: шкаф 930 × 700 → рафт 903 × 675)
    const shL = fX + 2 * sOx, shD = fZ + 2 * sOz, shelf = { w:shL + 2 * fS, h:shD + 2 * fS };   // долен и средни рафтове — кантът отвън на краката, изрези в ъглите
    const cl = f => closed.indexOf(f) >= 0 ? wc : 0;                                     // рафтът по средата — с wc по-малък откъм капаците (кантът му е отвътре на капака)
    const midL = shL - cl("left") - cl("right"), midD = shD - cl("back") - cl("front"), mid = { w:midL + 2 * fS, h:midD + 2 * fS }, midSame = midL === shL && midD === shD;
    const ok = tops.every(y => y - sE > base + 60 && y < inTop - 60) && fX > 2 * pr + 100 && fZ > 2 * pr + 100 && wallH > 0 && legLen > 0 && base - sE > 30 &&
               walls.every(w => Math.max(w.w, w.h) <= 2500 && Math.min(w.w, w.h) <= 1250);
    return { L, D, H, pr, e, r, sE, sR, baseH:base, feet, fg, th, ns:tops.length, tops, open, closed, x0, x1, z0, z1, fX, fZ, topY,
             legLen, wallY0, wallH, walls, wf, wc, top, shL, shD, shelf, midL, midD, mid, midSame, fT, fS, sCut, sOx, sOz, ok, notchT:fT, notchS:fS + pr + Math.max(sOx, sOz) };
  }
  const CAB_FACE_TXT = { back:"задна", right:"дясна", front:"предна", left:"лява" };
  const CAB_SIDE_TXT = { back:"отзад", right:"отдясно", front:"отпред", left:"отляво" };
  // рафтовете — долният (винаги) и средните: „2 рафта — долен на 150 мм и среден на 510 мм от пода“
  const cabShelvesTxt = g => { const n = 1 + g.ns;
    return n + (n === 1 ? " рафт" : " рафта") + " — долен на " + rf(g.baseH) + " мм" + (g.ns ? " и " + (g.ns > 1 ? "средни на " : "среден на ") + g.tops.map(y => rf(y)).join(", ") + " мм" : "") + " от пода"; };
  const cabOpenTxt = g => !g.open.length ? "затворен от 4-те страни" : !g.closed.length ? "без капаци (като маса)" : g.closed.length === 1 ? "с капак " + CAB_SIDE_TXT[g.closed[0]] : "с капаци " + g.closed.map(f => CAB_SIDE_TXT[f]).join(", ");
  function cabSvg(p, opt){
    opt = opt || {}; const g = cabGeo(p), boxes = [], t = g.th, pr = g.pr;
    const B = (x, y, z, w, h, d, kind, sk) => { if(w > 0.1 && h > 0.1 && d > 0.1) boxes.push({ x0:x, y0:y, z0:z, x1:x + w, y1:y + h, z1:z + d, kind, sk }); };
    // крака — цели, от крачето до плота (долният плот и рафтът са с изрези около тях)
    [g.x0, g.x1 - pr].forEach(x => [g.z0, g.z1 - pr].forEach(z => B(x, g.feet, z, pr, g.legLen, pr, "leg")));
    // плот — тава: плоча + 4 канта надолу
    const yE = g.H - g.e; B(0, g.topY, 0, g.L, t, g.D, "top");
    B(0, yE, 0, t, g.e - t, g.D, "top"); B(g.L - t, yE, 0, t, g.e - t, g.D, "top"); B(t, yE, 0, g.L - 2 * t, g.e - t, t, "top"); B(t, yE, g.D - t, g.L - 2 * t, g.e - t, t, "top");
    // долен рафт и рафтове — плоча (по външното на краката, с изрези за тях) + кант надолу между краката; рафтът по средата — отвътре на капаците
    [g.baseH].concat(g.tops).forEach((y, i) => { const c = f => i && g.closed.indexOf(f) >= 0 ? g.wc : 0, yE2 = y - g.sE;
      const sx0 = g.x0 - g.sOx + c("left"), sx1 = g.x1 + g.sOx - c("right"), sz0 = g.z0 - g.sOz + c("back"), sz1 = g.z1 + g.sOz - c("front"), xi0 = g.x0 + pr, xi1 = g.x1 - pr, zi0 = g.z0 + pr, zi1 = g.z1 - pr;
      B(xi0, yE2, sz0, xi1 - xi0, g.sE, sz1 - sz0, "sh", [1, 3]); B(sx0, yE2, zi0, xi0 - sx0, g.sE, zi1 - zi0, "sh", [1]); B(xi1, yE2, zi0, sx1 - xi1, g.sE, zi1 - zi0, "sh", [3]); });   // без шевове по плочата
    // капаци — между краката, отвън наравно с тях (сгънките — отвътре на краката и върху долния рафт)
    const wy = g.wallY0, wh = g.wallH, xi = g.x0 + pr, zi = g.z0 + pr, wX = g.fX - 2 * pr, wZ = g.fZ - 2 * pr;
    g.closed.forEach(f => {
      if(f === "back") B(xi, wy, g.z0, wX, wh, t, "wall");
      if(f === "front") B(xi, wy, g.z1 - t, wX, wh, t, "wall");
      if(f === "left") B(g.x0, wy, zi, t, wh, wZ, "wall");
      if(f === "right") B(g.x1 - t, wy, zi, t, wh, wZ, "wall"); });
    const real = boxes;
    const P = (x, y, z) => { const d = g.D - z; return { x:x + d * 0.42, y:-y - d * 0.3 }; };   // като на скицата: предната страна изправена, дълбочината — назад нагоре вдясно
    real.forEach(b => { const v = [[b.x0, b.y0, b.z0], [b.x1, b.y0, b.z0], [b.x0, b.y1, b.z0], [b.x0, b.y0, b.z1], [b.x1, b.y1, b.z0], [b.x1, b.y0, b.z1], [b.x0, b.y1, b.z1], [b.x1, b.y1, b.z1]].map(q => P(...q));
      b.bb = [Math.min(...v.map(q => q.x)), Math.min(...v.map(q => q.y)), Math.max(...v.map(q => q.x)), Math.max(...v.map(q => q.y))]; });
    const behind = (a, b) => a.x1 <= b.x0 + 0.01 || a.y1 <= b.y0 + 0.01 || a.z1 <= b.z0 + 0.01;
    const ov = (a, b) => a.bb[0] < b.bb[2] - 0.5 && b.bb[0] < a.bb[2] - 0.5 && a.bb[1] < b.bb[3] - 0.5 && b.bb[1] < a.bb[3] - 0.5;
    const before = real.map(() => []);
    real.forEach((a, i) => real.forEach((b, j) => { if(i !== j && ov(a, b) && behind(a, b) && !behind(b, a)) before[j].push(i); }));
    const order = [], state = real.map(() => 0);
    const visit = i => { if(state[i]) return; state[i] = 1; before[i].forEach(visit); state[i] = 2; order.push(i); };
    real.map((b, i) => [b.x0 + b.y0 + b.z0, i]).sort((a, b) => a[0] - b[0]).forEach(([, i]) => visit(i));
    const FILL = { leg:["url(#kT)", "url(#kF)", "url(#kR)"], top:["url(#kT)", "url(#kF)", "url(#kR)"], wall:["#e6edf5", "#d4dee9", "#bccadb"], sh:["#f1f6fb", "#d2dde9", "#b7c7d9"] };
    const polys = [];
    order.forEach(i => { const b = real[i], f = FILL[b.kind], c = (x, y, z) => P(x, y, z);
      polys.push({ f:f[2], pts:[c(b.x1, b.y0, b.z0), c(b.x1, b.y1, b.z0), c(b.x1, b.y1, b.z1), c(b.x1, b.y0, b.z1)] });
      polys.push({ f:f[1], pts:[c(b.x0, b.y0, b.z1), c(b.x1, b.y0, b.z1), c(b.x1, b.y1, b.z1), c(b.x0, b.y1, b.z1)] });
      polys.push({ f:f[0], sk:b.sk, pts:[c(b.x0, b.y1, b.z0), c(b.x1, b.y1, b.z0), c(b.x1, b.y1, b.z1), c(b.x0, b.y1, b.z1)] }); });   // sk — ръбове без линия (вътрешни)
    const off = Math.max(g.L, g.D) * 0.14, dims = [], ext = [];
    const dim = (a, b, txt, dx, dy, anchor) => dims.push({ a:P(...a), b:P(...b), txt, dx, dy, anchor });
    const ex = (a, b) => ext.push([P(...a), P(...b)]);
    dim([0, 0, g.D + off], [g.L, 0, g.D + off], String(g.L), 0, 18, "middle"); ex([0, 0, g.D], [0, 0, g.D + off]); ex([g.L, 0, g.D], [g.L, 0, g.D + off]);
    dim([g.L + off, 0, 0], [g.L + off, 0, g.D], String(g.D), 8, 4, "start"); ex([g.L, 0, 0], [g.L + off, 0, 0]); ex([g.L, 0, g.D], [g.L + off, 0, g.D]);
    dim([g.L + off * 0.35, 0, 0], [g.L + off * 0.35, g.H, 0], String(g.H), 8, 0, "start"); ex([g.L, g.H, 0], [g.L + off * 0.35, g.H, 0]); ex([g.L, 0, 0], [g.L + off * 0.35, 0, 0]);   // височината — отзад вдясно
    if(opt.noDims){ dims.length = 0; ext.length = 0; }
    let mi = [1e9, 1e9], ma = [-1e9, -1e9]; const acc = v => { mi = [Math.min(mi[0], v.x), Math.min(mi[1], v.y)]; ma = [Math.max(ma[0], v.x), Math.max(ma[1], v.y)]; };
    polys.forEach(q => q.pts.forEach(acc)); dims.forEach(d => { acc(d.a); acc(d.b); });
    const VW = 900, VH = 640, pad = 60, sc = Math.min((VW - 2 * pad) / (ma[0] - mi[0]), (VH - 2 * pad) / (ma[1] - mi[1]));
    const ox = (VW - (ma[0] - mi[0]) * sc) / 2, oy = (VH - (ma[1] - mi[1]) * sc) / 2, X = v => (ox + (v - mi[0]) * sc).toFixed(1), Y = v => (oy + (v - mi[1]) * sc).toFixed(1);
    const uid = opt.uid || ("kb" + (cabSvg.n = (cabSvg.n || 0) + 1)), grad = (id, a, b) => '<linearGradient id="' + uid + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>';
    let s = '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"><defs>' +
      '<marker id="' + uid + 'ar" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M1 1L8 4.5L1 8" fill="none" stroke="#1E6FF4" stroke-width="1.4"/></marker>' +
      grad("kT", "#f3f8fc", "#dae6f0") + grad("kF", "#d2dde9", "#b1c3d6") + grad("kR", "#b7c7d9", "#94a9be") + '</defs>';
    s += '<polygon points="' + [P(-20, 0, -20), P(g.L + 20, 0, -20), P(g.L + 20, 0, g.D + 20), P(-20, 0, g.D + 20)].map(v => X(v.x) + ',' + Y(v.y)).join(' ') + '" fill="#334155" opacity="0.07"/>';
    polys.forEach(q => { const fill = q.f.replace(/url\(#(k[TFR])\)/, 'url(#' + uid + '$1)'), pts = q.pts.map(v => X(v.x) + ',' + Y(v.y));
      if(!q.sk){ s += '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="#5f7d9e" stroke-width="0.7" stroke-linejoin="round"/>'; return; }
      s += '<polygon points="' + pts.join(' ') + '" fill="' + fill + '" stroke="' + fill + '" stroke-width="0.7"/>' +
        '<path d="' + pts.map((p, i) => q.sk.indexOf(i) >= 0 ? '' : 'M' + p + 'L' + pts[(i + 1) % 4]).join('') + '" fill="none" stroke="#5f7d9e" stroke-width="0.7" stroke-linecap="round"/>'; });
    ext.forEach(([a, b]) => s += '<line x1="' + X(a.x) + '" y1="' + Y(a.y) + '" x2="' + X(b.x) + '" y2="' + Y(b.y) + '" stroke="#9fb3c8" stroke-width="0.8"/>');
    dims.forEach(d => { s += '<line x1="' + X(d.a.x) + '" y1="' + Y(d.a.y) + '" x2="' + X(d.b.x) + '" y2="' + Y(d.b.y) + '" stroke="#1E6FF4" stroke-width="1.2" marker-start="url(#' + uid + 'ar)" marker-end="url(#' + uid + 'ar)"/>' +
      '<text x="' + (+X((d.a.x + d.b.x) / 2) + d.dx) + '" y="' + (+Y((d.a.y + d.b.y) / 2) + d.dy) + '" text-anchor="' + d.anchor + '" font-size="18" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(d.txt) + '</text>'; });
    return s + '</svg>';
  }
  function cabPrice(p){
    const g = cabGeo(p), wcm = 2 * g.pr / 10, lines = [], labour = [], nsh = 1 + g.ns;
    const sheet = (label, w, h, qty) => { const sh = blankCost(w, h);
      lines.push(["Лист 1.5 мм — " + label, (qty > 1 ? qty + " × " : "") + rf(w) + " × " + rf(h) + (sh.t ? " от лист " + sh.t.W + "×" + sh.t.H + (sh.f > PRICE.fullSheetAt ? " (цял)" : " (" + Math.round(sh.f * 100) + "%)") : ""), qty * sh.c]); };
    sheet("плот", g.top.w, g.top.h, 1);
    sheet(g.ns && g.midSame ? "долен и средни рафтове" : "долен рафт", g.shelf.w, g.shelf.h, g.midSame ? nsh : 1);
    if(g.ns && !g.midSame) sheet(g.ns > 1 ? "средни рафтове" : "среден рафт", g.mid.w, g.mid.h, g.ns);
    g.walls.forEach(w => sheet("капак (" + CAB_FACE_TXT[w.face] + ")", w.w, w.h, 1));
    const m = 4 * g.legLen / 1000;
    lines.push(["Профил " + g.pr + "×" + g.pr, "4 крака × " + rf(g.legLen) + " = " + rf(m) + " м × " + tubeMOf(g.pr).toFixed(2) + " €/м", m * tubeMOf(g.pr)]);
    lines.push(["Регулируеми крачета", "4 × " + PRICE.capEach.toFixed(2) + " €", 4 * PRICE.capEach]);
    const joints = 4 * (1 + nsh);   // всеки крак — към плота и към всеки долен рафт / рафт
    const wallPts = g.walls.reduce((a, w) => a + 2 * Math.ceil(g.wallH / 200) + Math.ceil(w.inner / 200), 0);   // капаците: шев 2 см през 20 см — страничните сгънки към краката, долната към долния рафт
    const wb = g.walls.reduce((a, w) => a + w.bends, 0), bends = 8 + 8 * nsh + wb;
    labour.push(["Заварки — крака", joints + " шева × " + rf(wcm) + " см × " + PRICE.weldPerCm.toFixed(2) + " €", joints * wcm * PRICE.weldPerCm]);
    if(wallPts) labour.push(["Заварки — капаци (към краката и долния рафт)", wallPts + " × 2 см × " + PRICE.weldPerCm.toFixed(2) + " €", wallPts * 2 * PRICE.weldPerCm]);
    labour.push(["Огъвания", bends + " × " + PRICE.bend.toFixed(2) + " € (плот 8, рафтове по 8" + (wb ? ", капаци " + wb : "") + ")", bends * PRICE.bend]);
    const mat = lines.reduce((a, l) => a + l[2], 0), lab = labour.reduce((a, l) => a + l[2], 0);
    return { g, lines, labour, mat, lab, client:mat * (1 + PRICE.markupPct / 100) + lab, cost:mat + lab };
  }
  const CAB_STD = { L:930, D:700, H:880, baseH:150, shelves:1, w_back:"yes", w_left:"no", w_right:"no", w_front:"no" };
  function cabClient(r){ const q = cabPrice(Object.assign({}, CAB_STD, r || {})); return { mat:q.mat, lab:q.lab, client:q.client }; }
  const eur2 = v => (v==null?"—":(Math.round(v*100)/100).toFixed(2)+" €");
  let PRICING = null; // latest computed pricing for the loaded order (set in recompute)

  /* ---------- orders: Разкрой (new) → В обработка (processing) → Архив (archived) ----------
     Every order is one record in localStorage; its PDF lives in IndexedDB under the same id.
     The old archive (mpr-admin-orders-v1) is copied in once as archived orders and left as it was, as a backup. */
  const ORD_KEY = "mpr-admin-orders-v2", OLD_ARCH_KEY = "mpr-admin-orders-v1";
  const STAGES = { new:"Разкрой", processing:"В обработка", archived:"Архив" };
  let ORD = loadOrders();
  function loadOrders(){
    try{
      const d = JSON.parse(localStorage.getItem(ORD_KEY) || "null");
      if(d && Array.isArray(d.orders)) return { orders:d.orders, next:Math.max(1, +d.next || 1) };
    }catch(e){}
    const o = { orders:[], next:1 };
    try{
      const old = JSON.parse(localStorage.getItem(OLD_ARCH_KEY) || "null");
      if(old && Array.isArray(old.orders)){
        o.orders = old.orders.filter(r => r && r.id).map(r => Object.assign({}, r, { stage:"archived", archivedAt:r.archivedAt || r.savedAt || "" }));
        o.next = Math.max(1, +old.next || 1, 1 + Math.max(0, ...o.orders.map(r => +r.serial || 0)));
        localStorage.setItem(ORD_KEY, JSON.stringify(o));
      }
    }catch(e){}
    return o;
  }
  let saveTimer = null;
  function saveOrders(){
    clearTimeout(saveTimer); saveTimer = null;
    try{ localStorage.setItem(ORD_KEY, JSON.stringify(ORD)); cloudDirty(); return true; }
    catch(e){ setStatus("⚠ Браузърът не позволява запазване — свалете резервно копие от „Архив“.", "bad"); return false; }
  }
  const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(saveOrders, 400); };
  window.addEventListener("pagehide", () => { if(saveTimer) saveOrders(); });

  const byStage = st => ORD.orders.filter(o => o.stage === st);
  const findOrder = id => ORD.orders.find(o => o.id === id) || null;
  const newId = () => "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const orderSerial = n => "№ " + String(n).padStart(4, "0");
  const serTxt = o => o && o.serial ? orderSerial(o.serial) : "без №";
  const nTablesOf = o => (o.tables || []).reduce((a, t) => a + (+t.qty || 1), 0);
  // what an order holds, for the lists: "2", "2 + 3 дет.", "3 дет."
  const itemsTxt = o => { const t = nTablesOf(o), d = (o.parts || []).reduce((a, p) => a + (+p.qty || 1), 0), e = (o.assemblies || []).reduce((a, x) => a + (+x.qty || 1), 0),
      r = (o.racks || []).reduce((a, x) => a + (+x.qty || 1), 0), c = (o.cstands || []).reduce((a, x) => a + (+x.qty || 1), 0), sv = (o.shelvs || []).reduce((a, x) => a + (+x.qty || 1), 0), cb = (o.cabs || []).reduce((a, x) => a + (+x.qty || 1), 0);
    const bits = [t ? String(t) : "", d ? d + " дет." : "", e ? e + " ел." : "", r ? r + " ст." : "", c ? c + " конв." : "", sv ? sv + " стел." : "", cb ? cb + " шк." : ""].filter(Boolean); return bits.length ? bits.join(" + ") : "0"; };
  // тегло за списъците: „≈ 94 кг“ (за товарителницата)
  const kgCell = o => { const k = orderKg(o); return k ? '<div class="muted kgc">≈ ' + k + ' кг</div>' : ''; };
  const fmtDate = s => { const d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleDateString("bg-BG") : ""; };
  const fmtDT = s => { const d = s ? new Date(s) : null; return d && !isNaN(d) ? d.toLocaleString("bg-BG", { dateStyle:"short", timeStyle:"short" }) : ""; };
  const idsTxt = list => list.length ? list.join(", ") : "—";
  const clientPriceOf = o => orderClientPrice(o);

  // the same order loaded twice is recognised by its client number, or by its content
  function fingerprint(o){
    const s = JSON.stringify([o.name || "", o.phone || "", o.created || "", (o.tables || []).map(t =>
      [+t.qty || 1, +t.L || 0, +t.D || 0, +t.H || 0, !!t.splashOn, +t.splashH || 0, +t.legBack || 0, !!t.baseOn, +t.baseH || 0, !!t.midOn]
        .concat(["topEdge","shelfEdge","baseEdge","midEdge","topRet","baseRet","midRet","legSpan","legFL","legFR","legBL","legBR","hem"].map(k => +t[k] || 0), [t.hemDir || ""], spSide(t) ? ["ss", spSide(t)] : [],
          +t.sideL || +t.sideR ? [+t.sideL || 0, +t.sideR || 0] : [], t.splashOn && +t.splashBack ? ["sb", +t.splashBack] : [], isFrame(t) ? ["frame"] : [], t.noShelfFrame ? ["nsf"] : [],
          t.legs6 ? [true, t.shelfSide || "left", +t.bayL || 0, !!t.rails, +t.railH || 0, +t.gnLevels || 0, +t.gnPitch || 0] : [], t.gn ? ["gn", t.gnSide || "left", +t.gnLevels || 0, +t.gnPitch || 0] : [])), (o.racks || []).map(r => [r.shape, +r.qty || 1]), (o.cstands || []).map(r => [r.sections, r.side, +r.L || 0, +r.D || 0, +r.H || 0, +r.qty || 1]), (o.shelvs || []).map(r => ["sv", +r.L || 0, +r.D || 0, +r.H || 0, +r.qty || 1].concat(r.kind || +r.n || r.gaps ? [r.kind || "", +r.n || 0, r.gaps || ""] : [], r.kind === "wall" ? [+r.splash || 0, +r.edge || 0] : [])), (o.cabs || []).map(r => ["cb", +r.L || 0, +r.D || 0, +r.H || 0, r.w_back, r.w_left, r.w_right, r.w_front, +r.shelves || 0, +r.qty || 1])]);
    let h = 5381; for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
    return h.toString(36) + s.length.toString(36);
  }
  const findDuplicate = rec => ORD.orders.find(o => o !== rec && ((rec.orderNo && o.orderNo === rec.orderNo) || fingerprint(o) === fingerprint(rec)));

  // the customer form stores "MPR1:<base64 JSON>" in the PDF
  function decodeOrderFromPdf(buf){
    const raw = new TextDecoder("latin1").decode(new Uint8Array(buf));
    if(!raw.startsWith("%PDF")) throw new Error("not_pdf");
    const m = raw.match(/MPR1:([A-Za-z0-9+\/=]+)/);
    if(!m) return null;
    const bin = atob(m[1]);
    const data = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    if(!hasItems(data)) throw new Error("bad_data");
    return data;
  }

  const SEL = { work:null, processing:null };   // the open order on each page
  let PAGE = "work", TAB = "print";
  let order = null;                             // the open order record (on the current page)

  function setStatus(msg, kind){ $("status").className = "status " + (kind || ""); $("status").textContent = msg; }
  function procMsg(msg, kind){ $("procStatus").className = "status " + (kind || ""); $("procStatus").textContent = msg; }

  // доставка от клиентската форма: { type:"address"|"office"|"pickup", city, address }
  const DLV = { address:"до адрес", office:"до офис на Еконт", pickup:"взимане от нас" };
  function normDelivery(x){
    const t = x && DLV[x.type] ? x.type : "address";
    return { type:t, city:String((x && x.city) || "").trim(), address:String((x && x.address) || "").trim() };
  }
  function deliveryText(x){
    if(!x) return "";
    if(x.type === "pickup") return "взимане от нас";
    const where = [x.city, x.address].filter(Boolean).join(", ");
    return where ? DLV[x.type] + " — " + where : "";
  }
  // стойка за тави от клиентската форма: стандартните размери + брой
  function normRack(r){ const n = Object.assign({}, RACK_STD);
    Object.keys(RACK_STD).forEach(k => { if(r && r[k] !== undefined && r[k] !== null) n[k] = typeof RACK_STD[k] === "number" ? (+r[k] || RACK_STD[k]) : String(r[k]); });
    n.qty = Math.max(1, Math.round(+(r && r.qty) || 1)); return n; }
  // стойка за конвектомат от клиентската форма (или с настройките от „Готови чертежи“)
  const CS_KEYS = ["top","sections","side","L","D","H","prof","sec","levels","pitch","first","tray","railH","edge","gap","angle","peroH","peroW"];
  function normCstand(r){ const n = Object.assign({}, CSTAND_STD);
    CS_KEYS.forEach(k => { if(r && r[k] !== undefined && r[k] !== null && r[k] !== "") n[k] = (k === "top" || k === "side") ? String(r[k]) : (+r[k] || 0); });
    n.sections = +n.sections === 1 ? 1 : 2; n.qty = Math.max(1, Math.round(+(r && r.qty) || 1)); return n; }
  const SV_KEYS = ["L","D","H","bottom","clear","prof","edge","ret","legs","n","inset","splash"];
  function normShelv(r){ const n = Object.assign({}, SHELV_STD);
    SV_KEYS.forEach(k => { if(r && r[k] !== undefined && r[k] !== null && r[k] !== "") n[k] = +r[k] || 0; });
    n.kind = r && (r.kind === "over" || r.kind === "wall") ? r.kind : "";   // надстройка за маса / стенен рафт
    if(n.kind === "wall" && !(r && +r.edge > 0)) n.edge = 40; n.gaps = r && r.gaps ? shelvGaps(r).join(",") : "";   // надстройка за маса; височини между нивата
    n.qty = Math.max(1, Math.round(+(r && r.qty) || 1)); return n; }
  const CB_KEYS = ["L","D","H","baseH","shelves","shelfH","prof","edge","ret","sEdge","sRet","feet","w_back","w_left","w_right","w_front"];
  function normCab(r){ const n = Object.assign({}, CAB_STD);
    CB_KEYS.forEach(k => { if(r && r[k] !== undefined && r[k] !== null && r[k] !== "") n[k] = /^w_/.test(k) ? (r[k] === "no" ? "no" : "yes") : (+r[k] || 0); });
    if(r && r.shelves === 0) n.shelves = 0;
    n.qty = Math.max(1, Math.round(+(r && r.qty) || 1)); return n; }
  const hasItems = d => !!d && ["tables","racks","cstands","shelvs","cabs","parts"].some(k => Array.isArray(d[k]) && d[k].length);
  function makeRecord(data, source){
    const d = data || {};
    const delivery = d.delivery ? normDelivery(d.delivery) : null;
    return { id:newId(), stage:"new", serial:null, addedAt:new Date().toISOString(),
      name:d.name || "", phone:d.phone || "", created:d.created || "", source:source || "", orderNo:d.orderNo || "",
      promo:(promoOf(d.promo) || {}).code || "", priceFromPdf:d.price || null, tables:(d.tables && d.tables.length ? d.tables : (d.racks && d.racks.length) || (d.cstands && d.cstands.length) || (d.shelvs && d.shelvs.length) || (d.cabs && d.cabs.length) || (d.parts && d.parts.length) ? [] : [{ hemDir:"wall" }]).map(normTable), racks:(d.racks || []).map(normRack), cstands:(d.cstands || []).map(normCstand), shelvs:(d.shelvs || []).map(normShelv), cabs:(d.cabs || []).map(normCab), parts:(d.parts || []).map(normPart),
      hasDoc:false, docName:"", cut:null, clientPrice:null, cost:null, costMaterials:null, price:null, place:"", deliveryDate:"", delivery };
  }
  async function readOrderFile(file){
    if(/\.json$/i.test(file.name)){
      const data = JSON.parse(await file.text());
      if(!hasItems(data)) throw new Error("bad_json");
      return { data, doc:null };
    }
    const buf = await file.arrayBuffer();
    return { data:decodeOrderFromPdf(buf), doc:new Blob([buf], { type:"application/pdf" }) };
  }
  // one or more files → new orders in Разкрой; the first new one is opened
  async function loadFiles(fileList, opt){
    opt = opt || {};   // opt.quiet: от сайта (облак) — без да сменя страницата; opt.source: откъде е дошла
    const files = Array.from(fileList || []).filter(Boolean);
    if(!files.length) return;
    const msgs = [], rank = { ok:0, warn:1, bad:2 };
    let kind = "ok", first = null, dupSeen = false;
    const flag = k => { if(rank[k] > rank[kind]) kind = k; };
    for(const file of files){
      try{
        const { data, doc } = await readOrderFile(file);
        const rec = makeRecord(data, opt.source || file.name);
        const dup = data ? findDuplicate(rec) : null;
        if(dup && dup.stage !== "archived"){
          dupSeen = true;
          msgs.push("„" + file.name + "“ вече е заредена (" + STAGES[dup.stage] + (dup.serial ? ", " + orderSerial(dup.serial) : "") + ").");
          flag("warn");
          if(dup.stage === "new" && !first) first = dup;
          continue;
        }
        if(doc){ try{ await docPut(rec.id, doc, file.name); rec.hasDoc = true; rec.docName = file.name; }catch(e){} }
        if(!data) rec.noData = true;
        ORD.orders.push(rec);
        if(!first) first = rec;
        if(!data){ msgs.push("⚠ В „" + file.name + "“ няма данни за поръчката — въведете размерите в „Маси — редакция“."); flag("warn"); }
        else msgs.push("✓ „" + file.name + "“: " + rec.tables.length + (rec.tables.length === 1 ? " маса" : " маси") +
          (dup ? " — внимание: същата поръчка вече е в архива (" + serTxt(dup) + ")" : "") + ".");
        if(dup) flag("warn");
      }catch(e){
        msgs.push(e && e.message === "not_pdf" ? "✕ „" + file.name + "“ не е PDF файл." :
                  /\.json$/i.test(file.name) ? "✕ „" + file.name + "“ не е файл с поръчка." : "✕ „" + file.name + "“ не може да бъде прочетен.");
        flag("bad");
      }
    }
    saveOrders();
    if(opt.quiet){ renderLists(); setStatus("Поръчки от сайта: " + msgs.join(" "), kind); return first || dupSeen; }
    if(first){ SEL.work = first.id; TAB = first.noData ? "edit" : "print"; }
    showPage("work");
    setStatus(msgs.join(" "), kind);
    if(first) $("viewer").scrollIntoView({ behavior:"smooth", block:"start" });
  }

  const drop = $("drop");
  drop.addEventListener("click", () => $("file").click());
  drop.addEventListener("keydown", e => { if(e.key === "Enter" || e.key === " "){ e.preventDefault(); $("file").click(); } });
  $("file").addEventListener("change", () => { const f = Array.from($("file").files); $("file").value = ""; loadFiles(f); });
  ["dragenter","dragover"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave","drop"].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", e => loadFiles(e.dataTransfer.files));
  $("manual").addEventListener("click", () => {
    const rec = makeRecord(null, ""); ORD.orders.push(rec); saveOrders();
    SEL.work = rec.id; TAB = "edit"; showPage("work");
    setStatus("Ръчна поръчка — въведете данните в „Маси — редакция“.", "");
    $("viewer").scrollIntoView({ behavior:"smooth", block:"start" });
  });

  // поръчка, поставена като текст (отговорът от проекта в Claude): взима се JSON-ът между първата „{“ и последната „}“ и се зарежда като .json файл
  $("pasteBtn").addEventListener("click", () => { $("pasteBox").hidden = !$("pasteBox").hidden; if(!$("pasteBox").hidden) $("pasteTxt").focus(); });
  $("pasteClose").addEventListener("click", () => { $("pasteBox").hidden = true; });
  $("pasteLoad").addEventListener("click", async () => {
    const txt = $("pasteTxt").value, a = txt.indexOf("{"), b = txt.lastIndexOf("}");
    let data = null; try{ if(a >= 0 && b > a) data = JSON.parse(txt.slice(a, b + 1)); }catch(e){}
    if(!hasItems(data)){ setStatus("✕ В поставения текст няма поръчка (JSON с tables / shelvs / cstands / racks …).", "bad"); return; }
    await loadFiles([new File([JSON.stringify(data)], "claude-poruchka.json", { type:"application/json" })], { source:"Claude" });
    $("pasteTxt").value = ""; $("pasteBox").hidden = true;
  });

  /* ---------- viewer: one open order, two views (print / edit) and the bottom bar ---------- */
  function openViewer(){
    const host = PAGE === "work" ? $("workHost") : PAGE === "processing" ? $("procHost") : null;
    const want = PAGE === "work" ? "new" : "processing";
    const rec = host && SEL[PAGE] ? findOrder(SEL[PAGE]) : null;
    order = rec && rec.stage === want ? rec : null;
    if(host && !order) SEL[PAGE] = null;
    const v = $("viewer");
    if(!order){ v.hidden = true; CURRENT = null; PRICING = null; return; }
    order.tables = order.tables.map(normTable);
    order.parts = (order.parts || []).map(normPart);
    order.assemblies = (order.assemblies || []).map(x => normAsm(x));
    order.racks = (order.racks || []).map(normRack);
    order.cstands = (order.cstands || []).map(normCstand);
    order.shelvs = (order.shelvs || []).map(normShelv);
    order.cabs = (order.cabs || []).map(normCab);
    host.appendChild(v); v.hidden = false;
    setTab(TAB);
    renderHead(); renderEdit(); recompute();
  }
  function setTab(tab){
    TAB = tab === "edit" || tab === "offer" ? tab : "print";
    $("viewer").dataset.tab = TAB; document.body.dataset.vtab = TAB;
    document.querySelectorAll("#viewer .tab").forEach(b => b.classList.toggle("active", b.dataset.tab === TAB));
  }
  document.querySelectorAll("#viewer .tab").forEach(b => b.addEventListener("click", () => setTab(b.dataset.tab)));
  $("vClose").addEventListener("click", () => { SEL[PAGE] = null; openViewer(); renderLists(); });
  $("vDoc").addEventListener("click", () => { if(order) openDoc(order.id, m => (PAGE === "work" ? setStatus : procMsg)(m, "warn")); });

  function renderHead(){
    const o = order;
    $("vTitle").innerHTML = '<div class="vt"><b>' + esc(o.serial ? "Поръчка " + orderSerial(o.serial) : "Нова поръчка") + '</b> · ' + esc(o.name || "без име") +
      (o.phone ? ' · ' + esc(o.phone) : '') + ' <span class="stage st-' + o.stage + '">' + esc(STAGES[o.stage]) + '</span></div>' +
      '<div class="muted">' + esc(o.source ? "Файл: " + o.source : "Ръчно въведена") + (o.addedAt ? " · заредена " + esc(fmtDT(o.addedAt)) : "") +
      (o.confirmedAt ? " · потвърдена " + esc(fmtDT(o.confirmedAt)) : "") + '</div>' +
      (deliveryText(o.delivery) ? '<div class="muted"><b>Доставка:</b> ' + esc(deliveryText(o.delivery)) + '</div>' : '') +
      (promoOf(o.promo) ? '<div class="muted"><b>Промокод:</b> ' + esc(promoOf(o.promo).code) + ' — отстъпка ' + promoOf(o.promo).pct + '%</div>' : '');
    $("vDoc").hidden = !o.hasDoc;
  }
  // after any change to the open order: keep it, refresh the lists and the title
  function edited(){ saveSoon(); renderLists(); renderHead(); }

  /* ---------- edit view: the tables like on the customer's document (3D drawing + fields) ---------- */
  const FIELDS = [
    ["qty","Брой еднакви маси","бр."], ["L","Дължина","мм"], ["D","Дълбочина","мм"], ["H","Височина","мм"],
    ["legBack","Задни крака от ръба","мм"], ["splashBack","Задни крака от ръба (с борд)","мм"], ["splashH","Височина на борда","мм"], ["baseH","Долна основа от пода","мм"],
  ];
  // допълнителни настройки: празно = стандартно (стандартът се вижда в полето)
  const ADV_FIELDS = [
    ["topEdge","Челно лице — работен плот"], ["baseEdge","Челно лице — долна основа"], ["midEdge","Челно лице — междинен плот"],
    ["topRet","Сгъвка навътре — работен плот"], ["baseRet","Сгъвка навътре — долна основа"], ["midRet","Сгъвка навътре — междинен плот"],
    ["legSpan","Предни–задни крака (външно)"], ["sideL","Крака от левия ръб (външно)"], ["sideR","Крака от десния ръб (външно)"],
    ["legFL","Крак преден ляв"], ["legFR","Крак преден десен"], ["legBL","Крак заден ляв"], ["legBR","Крак заден десен"],
  ];
  // the standard value of an advanced field (shown as the placeholder)
  function advAuto(t, k){
    const g = tableGeo(Object.assign({}, t, { [k]:0 }, k === "baseEdge" || k === "midEdge" ? { shelfEdge:0 } : {}), S);
    return { topEdge:g.eT, baseEdge:g.eB, midEdge:g.eM, topRet:g.rT, baseRet:g.rB, midRet:g.rM, legSpan:Math.round(g.span * 10) / 10,
             legFL:g.legAuto, legFR:g.legAuto, legBL:g.legAuto, legBR:g.legAuto, sideL:g.sideStd, sideR:g.sideStd }[k];
  }
  function renderEdit(){
    const o = order, ro = o.stage !== "new", dis = ro ? " disabled" : "";
    let h = '<div class="card"><h2>Клиент</h2>' +
      (ro ? '<div class="note" style="margin:0 0 12px">Разкроят е потвърден, затова полетата са заключени. За промяна на размерите натиснете „Върни в Разкрой“ най-долу.</div>' : '') +
      '<div class="grid"><label>Име<input type="text" id="o-name" value="' + esc(o.name) + '"' + dis + '></label>' +
      '<label>Телефон<input type="text" id="o-phone" value="' + esc(o.phone) + '"' + dis + '></label>' +
      '<label>Промокод <span class="u" id="o-promoMsg">' + esc(promoOf(o.promo) ? "−" + promoOf(o.promo).pct + "%" : "") + '</span><input type="text" id="o-promo" value="' + esc(o.promo || "") + '"' + dis + '></label>' +
      '<label>Доставка<select id="o-dlvType"' + dis + '>' + Object.keys(DLV).map(k => '<option value="' + k + '"' + ((o.delivery ? o.delivery.type : "address") === k ? " selected" : "") + '>' + DLV[k] + '</option>').join("") + '</select></label>' +
      '<label>Населено място<input type="text" id="o-dlvCity" value="' + esc(o.delivery ? o.delivery.city : "") + '"' + dis + '></label>' +
      '<label>Адрес / офис на Еконт<input type="text" id="o-dlvAddr" value="' + esc(o.delivery ? o.delivery.address : "") + '"' + dis + '></label>' +
      '</div></div>';
    o.tables.forEach((t, i) => {
      h += '<div class="card tbl" data-i="' + i + '"><h2 class="tablehead"><span class="name">Маса ' + (i + 1) + ' <span class="kgInfo u"></span></span>' +
        ((o.tables.length > 1 || o.parts.length || o.assemblies.length || o.racks.length || o.cstands.length || o.shelvs.length || o.cabs.length) && !ro ? '<button class="btn danger" data-act="del" type="button">✕ Премахни</button>' : '') + '</h2>' +
        '<div class="tgrid"><div class="drawbox"><svg class="draw" viewBox="0 0 560 420" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"></svg></div>' +
        '<div><div class="grid">' +
        FIELDS.map(([k,l,u]) => '<label>' + esc(l) + ' <span class="u">(' + u + ')</span><input type="number" min="0" step="1" data-k="' + k + '" value="' + esc(t[k]) + '"' + dis + '></label>').join("") +
        '</div><div class="chks">' +
        '<label class="chk"><input type="checkbox" data-k="splashOn"' + (t.splashOn ? " checked" : "") + dis + '> Заден борд</label>' +
        '<span class="hemctl"><label>Подгъвка на борда<select data-k="hemDir"' + dis + '>' +
          [["wall","към стената (в дълбочината)"],["front","напред"],["none","без"]].filter(o => !(isSink(t) && o[0] === "none")).concat(!t.hemDir ? [["","към стената, извън дълбочината (стара поръчка)"]] : [])
            .map(([v,l]) => '<option value="' + v + '"' + ((t.hemDir || "") === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label>' +
        '<label>Подгъвка <span class="u">(мм)</span><input type="number" min="0" step="1" data-k="hem" value="' + esc(+t.hem > 0 ? t.hem : "") + '"' + dis + '></label></span>' +
        '<span class="hemctl ssctl"><label>Страничен борд <span class="u">(сгъвка от плота)</span><select data-k="splashSide"' + dis + '>' + [["","няма"],["left","отляво"],["right","отдясно"],["both","от двете страни"]]
            .map(([v,l]) => '<option value="' + v + '"' + ((t.splashSide || "") === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label></span>' +
        '<span class="sinkctl"><label>Мивка (готов модул ' + PRICE.sinkL + ' × ' + PRICE.sinkD + ')<select data-k="sink"' + dis + '>' + [["","няма — обикновена маса"],["left","корито вляво"],["right","корито вдясно"]]
            .map(([v,l]) => '<option value="' + v + '"' + ((t.sink || "") === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label>' +
          '<span class="sinkmore"><label>Удължение <span class="u">(мм; 0 = без)</span><input type="number" min="0" max="' + SINK_EXT_MAX + '" step="1" data-k="sinkExt" value="' + esc(+t.sinkExt || 0) + '"' + dis + '></label>' +
          '<label>Дълбочина на удължението <span class="u">(мм; празно = ' + PRICE.sinkD + ' като модула)</span><input type="number" min="0" step="1" data-k="sinkD" value="' + esc(+t.sinkD > 0 ? t.sinkD : "") + '"' + dis + '></label>' +
          '<label>Удължението е<select data-k="sinkExtSide"' + dis + '>' + [["right","отдясно"],["left","отляво"]]
            .map(([v,l]) => '<option value="' + v + '"' + ((t.sinkExtSide || "right") === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label>' +
          '<label class="sinkrail">Рамка 30×30 долу от пода <span class="u">(мм; без долен плот)</span><input type="number" min="0" step="1" data-k="railH" value="' + esc(+t.railH > 0 ? t.railH : "") + '" placeholder="150"' + dis + '></label></span></span>' +
        '<label class="chk"><input type="checkbox" data-k="frame"' + (isFrame(t) ? " checked" : "") + dis + '> Рамка от профил, плотовете — тави отгоре (старият начин; стандартът е без рамка — сгъвки 30 / 20 / 10 и омеги)</label>' +
        '<label class="chk nsfctl"><input type="checkbox" data-k="noShelfFrame"' + (t.noShelfFrame ? " checked" : "") + dis + '> Рамка само под работния плот — долните плотове без профили (сгъвка навътре, заварени за краката)</label>' +
        '<label class="chk"><input type="checkbox" data-k="legs6"' + (has6(t) ? " checked" : "") + (dis || (has6(t) && !t.legs6 ? " disabled" : "")) + '> 6 крака</label>' +
        '<span class="legs6ctl"><label>Долните плотове<select data-k="shelfSide"' + dis + '>' + [["left","в лявата част"],["right","в дясната част"]]
            .map(([v,l]) => '<option value="' + v + '"' + ((t.shelfSide || "left") === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label>' +
          '<label>До средните крака <span class="u">(мм, външно)</span><input type="number" min="0" step="any" data-k="bayL" value="' + esc(+t.bayL > 0 ? t.bayL : "") + '"' + dis + '></label>' +
          '<label class="chk"><input type="checkbox" data-k="rails"' + (t.rails ? " checked" : "") + dis + '> Профили в празната част (отзад и отстрани)</label>' +
          '<label>Профили от пода <span class="u">(мм, долен ръб)</span><input type="number" min="0" step="any" data-k="railH" value="' + esc(+t.railH > 0 ? t.railH : "") + '"' + dis + '></label></span>' +
        '<label class="chk"><input type="checkbox" data-k="gn"' + (t.gn ? " checked" : "") + dis + '> Стелаж за GN 1/1</label>' +
        '<span class="legs6ctl gnctl"><label class="gnSideL">Стелажът е<select data-k="gnSide"' + dis + '>' + [["left","вляво"],["right","вдясно"]]
            .map(([v,l]) => '<option value="' + v + '"' + ((t.gnSide || "left") === v ? " selected" : "") + '>' + l + '</option>').join("") + '</select></label>' +
          '<label>GN — брой нива <span class="u">(празно = колкото се събират)</span><input type="number" min="0" step="1" data-k="gnLevels" value="' + esc(+t.gnLevels > 0 ? t.gnLevels : "") + '"' + dis + '></label>' +
          '<label>GN — стъпка между нивата <span class="u">(мм)</span><input type="number" min="0" step="1" data-k="gnPitch" value="' + esc(+t.gnPitch > 0 ? t.gnPitch : "") + '"' + dis + '></label></span>' +
        '<label class="chk"><input type="checkbox" data-k="baseOn"' + (t.baseOn ? " checked" : "") + dis + '> Долна основа (плот)</label>' +
        '<label class="chk"><input type="checkbox" data-k="midOn"' + (t.midOn ? " checked" : "") + dis + '> Втори междинен плот <span class="u mid2info"></span></label>' +
        '<label class="mid2ctl">Втори междинен плот — от пода <span class="u">(мм, горна повърхност; празно = по средата)</span><input type="number" min="0" step="1" data-k="midH" value="' + esc(+t.midH > 0 ? t.midH : "") + '"' + dis + '></label>' +
        '</div><div class="muted" style="margin-top:6px">Ламарина 1.5 мм · профил на краката 30×30 мм</div>' +
        '<h3>Допълнителни настройки <span class="u">(мм; празно = стандартно — вижда се в полето)</span></h3><div class="grid advgrid">' +
        ADV_FIELDS.map(([k,l]) => '<label data-adv="' + k + '">' + esc(l) + '<input type="number" min="0" step="any" data-k="' + k + '" value="' + esc(+t[k] > 0 ? t[k] : (k === "baseEdge" || k === "midEdge") && +t.shelfEdge > 0 ? t.shelfEdge : "") + '"' + dis + '></label>').join("") +
        '</div>' +
        '<label style="margin-top:10px">Бележки на клиента<textarea rows="2" data-k="notes"' + dis + '>' + esc(t.notes) + '</textarea></label></div></div>' +
        '<h3>Размери — изглед отпред и отстрани</h3><div class="viewsHost"></div></div>';
    });
    o.parts.forEach((p, j) => {
      const g = partGeo(p);
      h += '<div class="card partcard" data-j="' + j + '"><h2 class="tablehead"><span class="name">' + esc("Д" + (j + 1) + " · " + p.name) + '</span>' +
        '<button class="btn small" data-pact="edit" type="button">' + (ro ? 'Виж в конструктора' : 'Редактирай в конструктора') + '</button>' +
        '<button class="btn small" data-pact="lib" type="button">Запази в библиотеката</button>' +
        (ro ? '' : '<button class="btn danger" data-pact="del" type="button">✕ Премахни</button>') + '</h2>' +
        '<div class="muted">дъно ' + fmt(p.L) + ' × ' + fmt(p.W) + ' мм · лист ' + p.th + ' мм · ' + p.qty + ' бр. · заготовка ' + fmt(g.BW) + ' × ' + fmt(g.BH) + ' мм · огъвания ' + g.bends + '</div>' +
        '<div class="schemes" style="margin-top:8px">' + partSvg(p, g) + '</div></div>';
    });
    o.assemblies.forEach((a, j) => {
      const r = asmSvg(a, { yaw:-0.55, pitch:0.62 }, { tags:a.items.map((x, k) => asmTag(j, k)), VW:640, VH:300 });
      h += '<div class="card asmcard" data-aj="' + j + '"><h2 class="tablehead"><span class="name">' + esc("Е" + (j + 1) + " · " + a.name) + (a.qty > 1 ? ' × ' + a.qty : '') + '</span>' +
        '<button class="btn small" data-aact2="edit" type="button">' + (ro ? 'Виж в конструктора' : 'Редактирай в конструктора') + '</button>' +
        '<button class="btn small" data-aact2="lib" type="button">Запази в библиотеката</button>' +
        (ro ? '' : '<button class="btn danger" data-aact2="del" type="button">✕ Премахни</button>') + '</h2>' +
        '<div class="muted">' + a.items.length + ' детайла · габарит ' + (r.size || [0, 0, 0]).map(v => fmt(v)).join(" × ") + ' мм · заварки ' + asmJoints(a).filter(x => x.on).length + '</div>' +
        (r.svg ? '<figure class="scheme"><svg viewBox="0 0 ' + r.VW + ' ' + r.VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif" style="background:#f8fafc">' + r.svg + '</svg></figure>' : '') + '</div>';
    });
    o.cabs.forEach((r, j) => {
      const g = cabGeo(r);
      h += '<div class="card cbcard" data-cb="' + j + '"><h2 class="tablehead"><span class="name">Шкаф — ' + esc(cabOpenTxt(g)) + '</span>' + (ro ? '' : '<button class="btn danger" data-cbact="del" type="button">✕ Премахни</button>') + '</h2>' +
        '<div class="tgrid"><div class="drawbox">' + cabSvg(r) + '</div><div><div class="grid">' +
          [["L","Дължина","мм"],["D","Дълбочина","мм"],["H","Височина","мм"],["shelves","Рафтове по средата","бр."],["qty","Брой","бр."]].map(([k, l, u]) => '<label>' + l + ' <span class="u">(' + u + ')</span><input type="number" min="' + (k === "shelves" ? 0 : 1) + '" step="1" data-cbk="' + k + '" value="' + r[k] + '"' + dis + '></label>').join("") +
          ["back","left","right","front"].map(f => '<label>Капак — ' + CAB_FACE_TXT[f] + '<select data-cbw="' + f + '"' + dis + '><option value="yes"' + (r["w_" + f] !== "no" ? " selected" : "") + '>има</option><option value="no"' + (r["w_" + f] === "no" ? " selected" : "") + '>няма</option></select></label>').join("") +
        '</div><div class="muted" style="margin-top:6px">Чертежът и разкроят са в печата.</div></div></div></div>';
    });
    o.shelvs.forEach((r, j) => {
      const g = shelvGeo(r);
      h += '<div class="card svcard" data-sv="' + j + '"><h2 class="tablehead"><span class="name">' + svName(g) + '</span>' + (ro ? '' : '<button class="btn danger" data-svact="del" type="button">✕ Премахни</button>') + '</h2>' +
        '<div class="tgrid"><div class="drawbox">' + shelvSvg(r) + '</div><div><div class="grid">' +
          '<label>Вид<select data-svs="kind"' + dis + '><option value=""' + (g.over ? "" : " selected") + '>стелаж (стъпва на пода)</option><option value="over"' + (g.over ? " selected" : "") + '>надстройка за маса (4 крака, стъпва на плота)</option><option value="wall"' + (g.wall ? " selected" : "") + '>стенен рафт (конзоли на стената)</option></select></label>' +
          (g.wall ? [["L","Дължина"],["D","Дълбочина (= конзолите надолу)"],["splash","Борд отзад — височина"],["edge","Кант отпред (поне 32)"],["qty","Брой"]] : g.over ? [["L","Дължина"],["D","Дълбочина"],["H","Височина"],["inset","Краката от ръбовете"],["qty","Брой"]] : [["L","Дължина"],["D","Дълбочина"],["H","Височина"],["bottom","Най-долният рафт от пода"],["clear","Светло между рафтовете (поне)"],["qty","Брой"]])
            .map(([k, l]) => '<label>' + l + ' <span class="u">(' + (k === "qty" ? "бр." : "мм") + ')</span><input type="number" min="' + (k === "inset" ? 0 : 1) + '" step="1" data-svk="' + k + '" value="' + (k === "inset" ? g.inset : k === "splash" ? g.splash : k === "edge" ? g.e : r[k]) + '"' + dis + '></label>').join("") +
          (g.wall ? '' : '<label>' + (g.over ? 'Нива' : 'Брой рафтове') + ' <span class="u">(' + (g.over ? '1–6' : 'празно = колкото се събират') + ')</span><input type="number" min="0" step="1" data-svk="n" value="' + (+r.n > 0 ? r.n : g.over ? g.n : "") + '"' + dis + '></label>') +
          (g.over ? '<label>Височини между рафтовете <span class="u">(мм отдолу нагоре, първата — от масата; празно = по равно)</span><input type="text" data-svs="gaps" placeholder="' + g.tops.map((y, i) => fmt(y - (i ? g.tops[i - 1] : 0))).join(", ") + '" value="' + esc(r.gaps || "") + '"' + dis + '></label>' : '') +
          (g.over || g.wall ? '' : '<label>Крака<select data-svk="legs"' + dis + '><option value="6"' + (+r.legs !== 2 && +r.legs !== 4 ? " selected" : "") + '>6 — стелаж (рафтове от 2 половинки)</option><option value="4"' + (+r.legs === 4 ? " selected" : "") + '>4 в ъглите — надстройка (цели рафтове)</option><option value="2"' + (+r.legs === 2 ? " selected" : "") + '>2 отзад — надстройка (цели рафтове, за стената)</option></select></label>') +
        '</div><div class="muted" style="margin-top:6px">' + (g.wall ? 'Тава: кант ' + g.e + ' мм отпред, борд ' + g.splash + ' мм отзад, краищата отворени · ' + g.nLegs + ' конзоли „Г“ от профил 30×30 (' + fmt(g.armH) + ' + ' + fmt(g.armV) + ' мм)' + (g.ok ? '' : ' · <b style="color:#b91c1c">размерите не стават</b>') + '. Чертежът и разкроят са в печата.</div></div></div></div>' :
          g.n + ' рафта (на ' + g.tops.map(y => fmt(y)).join(", ") + ' мм' + (g.over ? ' от масата' : '') + ') · ' + (g.over ? '4 крака на ' + fmt(g.inset) + ' мм от ръбовете, горният рафт — цял върху краката, долните — между краката' : g.legs2 ? '2 крака отзад, цели рафтове' : g.whole ? '4 крака в ъглите, цели рафтове' : '6 крака') + (g.ok ? '' : ' · <b style="color:#b91c1c">размерите не стават</b>') + '. Чертежът и разкроят са в печата.</div></div></div></div>');
    });
    o.cstands.forEach((r, j) => {
      const g = cstandGeo(r);
      h += '<div class="card cstcard" data-cs="' + j + '"><h2 class="tablehead"><span class="name">Стойка за конвектомат</span>' +
        (ro ? '' : '<button class="btn danger" data-csact="del" type="button">✕ Премахни</button>') + '</h2>' +
        '<div class="tgrid"><div class="drawbox">' + cstandSvg(r) + '</div><div><div class="grid">' +
          [["L","Дължина"],["D","Дълбочина"],["H","Височина"]].map(([k, l]) => '<label>' + l + ' <span class="u">(мм)</span><input type="number" min="1" step="1" data-csk="' + k + '" value="' + r[k] + '"' + dis + '></label>').join("") +
          '<label>Отделения<select data-csk="sections"' + dis + '><option value="2"' + (r.sections === 2 ? ' selected' : '') + '>2</option><option value="1"' + (r.sections === 1 ? ' selected' : '') + '>1</option></select></label>' +
          '<label>Отделението (при 1)<select data-csk="side"' + dis + '><option value="left"' + (r.side !== "right" ? ' selected' : '') + '>отляво</option><option value="right"' + (r.side === "right" ? ' selected' : '') + '>отдясно</option></select></label>' +
          '<label>Брой <span class="u">(бр.)</span><input type="number" min="1" step="1" data-csk="qty" value="' + r.qty + '"' + dis + '></label></div>' +
        '<div class="muted" style="margin-top:6px">' + g.lv + ' нива (колкото тави се събират) · долна спънка на ' + fmt(g.railH) + ' мм · ' + (g.open ? 'отворена рамка с пера' : 'плот — тава 1.5 мм (кант ' + g.e + (g.r ? ' + ' + g.r : '') + ' мм) върху рамката') + ', профил ' + g.pr + '×' + g.pr + '. Чертежът и разкроят са в печата.</div></div></div></div>';
    });
    o.racks.forEach((r, j) => {
      h += '<div class="card rackcard" data-rk="' + j + '"><h2 class="tablehead"><span class="name">Стойка за тави за миялна машина</span>' +
        (ro ? '' : '<button class="btn danger" data-rkact="del" type="button">✕ Премахни</button>') + '</h2>' +
        '<div class="tgrid"><div class="drawbox">' + rackSvg(r) + '</div><div><div class="grid"><label>Брой <span class="u">(бр.)</span><input type="number" min="1" step="1" data-rkq value="' + r.qty + '"' + dis + '></label></div>' +
        '<div class="muted" style="margin-top:6px">Стандартна (от клиентската форма): основа ' + r.W + ' × ' + r.D + ' мм, ' + r.n + ' прага — ' + RACK_SHAPE[r.shape] + '. Чертежът и разкроят са в печата; размерите се сменят в „Готови чертежи“.</div></div></div></div>';
    });
    if(!ro) h += '<div class="row" style="margin:-4px 0 16px"><button class="btn" id="addT" type="button">➕ Добави маса</button>' +
      '<button class="btn" id="addP" type="button">➕ Добави детайл (конструктор)</button>' +
      '<button class="btn" id="addA" type="button">➕ Добави елемент (сглобка)</button></div>';
    $("order").innerHTML = h;
    o.tables.forEach((t, i) => drawTable(i));
    document.querySelectorAll("#order .partcard").forEach(card => {
      const j = +card.dataset.j, p = o.parts[j];
      card.querySelector('[data-pact="edit"]').addEventListener("click", () => openDesigner({ orderId:o.id, pid:p.pid }));
      const lb = card.querySelector('[data-pact="lib"]');
      lb.addEventListener("click", () => {
        const copy = normPart(JSON.parse(JSON.stringify(p))); copy.pid = newPid(); LIB.items.push(copy); saveLib();
        lb.textContent = "✓ В библиотеката"; lb.disabled = true;
      });
      const del = card.querySelector('[data-pact="del"]');
      if(del) del.addEventListener("click", () => {
        if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.parts.splice(j, 1); renderEdit(); recompute(); edited();
      });
    });
    document.querySelectorAll("#order .cbcard").forEach(card => {
      const j = +card.dataset.cb, r = o.cabs[j], del = card.querySelector('[data-cbact="del"]');
      card.querySelectorAll("[data-cbk]").forEach(f => f.addEventListener("change", () => { const k = f.dataset.cbk; r[k] = k === "shelves" ? Math.max(0, Math.min(5, Math.round(+f.value || 0))) : Math.max(1, Math.round(+f.value || 1)); renderEdit(); recompute(); edited(); }));
      card.querySelectorAll("[data-cbw]").forEach(f => f.addEventListener("change", () => { r["w_" + f.dataset.cbw] = f.value; renderEdit(); recompute(); edited(); }));
      if(del) del.addEventListener("click", () => { if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.cabs.splice(j, 1); renderEdit(); recompute(); edited(); });
    });
    document.querySelectorAll("#order .svcard").forEach(card => {
      const j = +card.dataset.sv, r = o.shelvs[j], del = card.querySelector('[data-svact="del"]');
      card.querySelectorAll("[data-svk]").forEach(f => f.addEventListener("change", () => { const k = f.dataset.svk; r[k] = k === "n" || k === "inset" ? Math.max(0, Math.round(+f.value || 0)) : Math.max(1, Math.round(+f.value || 1)); renderEdit(); recompute(); edited(); }));
      card.querySelectorAll("[data-svs]").forEach(f => f.addEventListener("change", () => { const k = f.dataset.svs; r[k] = k === "gaps" ? shelvGaps({ gaps:f.value }).join(",") : f.value;
        if(k === "kind" && f.value === "over"){ r.legs = 4; if(!(+r.n > 0)) r.n = 2; if(r.H > 1000){ r.L = 1200; r.D = 200; r.H = 300; } }
        if(k === "kind" && f.value === "wall"){ if(!(+r.splash > 0)) r.splash = 40; if(!(+r.edge >= 32)) r.edge = 40; if(r.L > 2400) r.L = 1000; if(r.D > 600) r.D = 300; }   // стенен рафт — примерно 1000 × 300, борд 40, кант 40
        renderEdit(); recompute(); edited(); }));
      if(del) del.addEventListener("click", () => { if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.shelvs.splice(j, 1); renderEdit(); recompute(); edited(); });
    });
    document.querySelectorAll("#order .cstcard").forEach(card => {
      const j = +card.dataset.cs, r = o.cstands[j], del = card.querySelector('[data-csact="del"]');
      card.querySelectorAll("[data-csk]").forEach(f => f.addEventListener("change", () => { const k = f.dataset.csk;
        r[k] = k === "side" ? f.value : k === "sections" ? (+f.value === 1 ? 1 : 2) : Math.max(1, Math.round(+f.value || 1)); renderEdit(); recompute(); edited(); }));
      if(del) del.addEventListener("click", () => { if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.cstands.splice(j, 1); renderEdit(); recompute(); edited(); });
    });
    document.querySelectorAll("#order .rackcard").forEach(card => {
      const j = +card.dataset.rk, r = o.racks[j], qi = card.querySelector("[data-rkq]"), del = card.querySelector('[data-rkact="del"]');
      if(qi) qi.addEventListener("input", () => { r.qty = Math.max(1, Math.round(+qi.value || 1)); recompute(); edited(); });
      if(del) del.addEventListener("click", () => { if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.racks.splice(j, 1); renderEdit(); recompute(); edited(); });
    });
    document.querySelectorAll("#order .asmcard").forEach(card => {
      const j = +card.dataset.aj, a = o.assemblies[j];
      card.querySelector('[data-aact2="edit"]').addEventListener("click", () => openAsm({ orderId:o.id, aid:a.aid }));
      const lb = card.querySelector('[data-aact2="lib"]');
      lb.addEventListener("click", () => { const c = normAsm(JSON.parse(JSON.stringify(a))); c.aid = newAid(); LIB.assemblies.push(c); saveLib(); lb.textContent = "✓ В библиотеката"; lb.disabled = true; });
      const del = card.querySelector('[data-aact2="del"]');
      if(del) del.addEventListener("click", () => {
        if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.assemblies.splice(j, 1); renderEdit(); recompute(); edited();
      });
    });
    if(ro) return;
    $("addA").addEventListener("click", () => {
      const na = normAsm({ name:"Елемент" }); o.assemblies.push(na); edited();
      openAsm({ orderId:o.id, aid:na.aid });
    });
    $("addP").addEventListener("click", () => {
      const np = normPart(JSON.parse(JSON.stringify(PART_TEMPLATES[0][1]))); o.parts.push(np); edited();
      openDesigner({ orderId:o.id, pid:np.pid });
    });

    $("o-name").addEventListener("input", e => { o.name = e.target.value; recompute(); edited(); });
    $("o-phone").addEventListener("input", e => { o.phone = e.target.value; recompute(); edited(); });
    $("o-promo").addEventListener("input", e => { const pc = promoOf(e.target.value); o.promo = pc ? pc.code : e.target.value.trim();
      $("o-promoMsg").textContent = pc ? "−" + pc.pct + "%" : e.target.value.trim() ? "невалиден" : ""; recompute(); edited(); });
    [["o-dlvType","type"],["o-dlvCity","city"],["o-dlvAddr","address"]].forEach(([id, k]) => $(id).addEventListener("input", e => {
      o.delivery = normDelivery(Object.assign({}, o.delivery, { [k]:e.target.value })); recompute(); edited(); }));
    $("addT").addEventListener("click", () => { o.tables.push(normTable({ hemDir:"wall" })); renderEdit(); recompute(); edited(); });
    document.querySelectorAll("#order .tbl").forEach(card => {
      const i = +card.dataset.i, t = o.tables[i];
      card.querySelectorAll("[data-k]").forEach(inp => {
        inp.addEventListener("input", () => {
          const k = inp.dataset.k;
          if(inp.type === "checkbox"){
            t[k] = inp.checked;
            // same rule as the customer form: the second shelf needs the base
            if(k === "midOn" && t.midOn){ t.baseOn = true; card.querySelector('[data-k="baseOn"]').checked = true; }
            if(k === "baseOn" && !t.baseOn){ t.midOn = false; card.querySelector('[data-k="midOn"]').checked = false; }
          }else if(inp.tagName === "TEXTAREA" || inp.tagName === "SELECT"){ t[k] = inp.value; }
          else{ t[k] = k === "qty" ? Math.max(1, Math.round(+inp.value || 1)) : (+inp.value || 0); }
          if((k === "baseEdge" || k === "midEdge") && +t.shelfEdge > 0){
            ["baseEdge","midEdge"].forEach(x => { if(x !== k && !(+t[x] > 0)) t[x] = +t.shelfEdge; }); t.shelfEdge = 0; }
          if(ADV_FIELDS.some(([x]) => x === k)) t.advOn = ADV_FIELDS.some(([x]) => +t[x] > 0);
          if(isSink(t) || k === "sink"){ sinkFix(t);   // мивка: размерите и бордът — на модула
            ["L","D","splashH"].forEach(x => { const f = card.querySelector('[data-k="' + x + '"]'); if(f && f !== inp) f.value = t[x]; });
            ["splashOn","midOn","legs6","gn"].forEach(x => { const f = card.querySelector('[data-k="' + x + '"]'); if(f) f.checked = !!t[x]; });
            const hd = card.querySelector('[data-k="hemDir"]'); if(hd) hd.value = t.hemDir; }
          drawTable(i); recompute(); edited();
        });
      });
      const del = card.querySelector('[data-act="del"]');
      if(del) del.addEventListener("click", () => {
        if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно? Натисни пак"; return; }
        o.tables.splice(i, 1); renderEdit(); recompute(); edited();
      });
    });
  }
  /* ---------- изгледи с всички размери: отпред и отстрани (за цеха) ----------
     Отпред: дължината, отстоянието на краката от ръба, между краката (и до средните), височини на
     плотовете, светло между долния и работния плот, профилите. Отстрани: дълбочината, предни/задни крака,
     борд и подгъвка, профилите. Всичко в мм. */
  function tableViews(t, split){
    const g = tableGeo(t, S), th = +t.thickness || 1.5, prof = g.prof, H = +t.H || 0, L = +t.L || 0;
    const base = t.baseOn ? +t.baseH || 0 : 0, mid = t.midOn ? mid2H(t) : 0, spl = t.splashOn || spSide(t) ? +t.splashH || 0 : 0;
    const topU = H - g.eT;                          // долният ръб на челната дъска
    const r1 = n => String(Math.round(n * 10) / 10);
    function view(W, Hh, draw, title){
      const padL = 290, padR = 70, padT = 40, padB = 140;
      const k = Math.min((1200 - padL - padR) / Math.max(1, W), 600 / Math.max(1, Hh + spl)), VW = Math.round(W * k + padL + padR);
      const VH = Math.round((Hh + spl) * k + padT + padB);
      const X = x => (padL + x * k).toFixed(1), Y = y => (padT + (Hh + spl - y) * k).toFixed(1);
      const out = [];
      const rect = (x, y, w, h, st) => out.push('<rect x="' + X(x) + '" y="' + Y(y + h) + '" width="' + Math.max(0.5, w * k).toFixed(1) + '" height="' + Math.max(0.5, h * k).toFixed(1) + '" ' + st + '/>');
      const S1 = 'fill="#dbe4ee" stroke="#334155" stroke-width="1.2"', S2 = 'fill="#eef2f7" stroke="#64748b" stroke-width="1" stroke-dasharray="5 3"', S3 = 'fill="#c7d2fe" stroke="#3730a3" stroke-width="1.3"';
      // horizontal dimension at height-level `y` (px offset `off` below the floor when y === null)
      const hdim = (a, b, py, txt, small) => { if(Math.abs(b - a) < 0.5) return;
        const x1 = +X(a), x2 = +X(b);
        out.push('<line x1="' + x1 + '" y1="' + py + '" x2="' + x2 + '" y2="' + py + '" stroke="#1552c7" stroke-width="1.2" marker-start="url(#ar)" marker-end="url(#ar)"/>' +
          '<line x1="' + x1 + '" y1="' + (py - 8) + '" x2="' + x1 + '" y2="' + (py + 8) + '" stroke="#1552c7"/><line x1="' + x2 + '" y1="' + (py - 8) + '" x2="' + x2 + '" y2="' + (py + 8) + '" stroke="#1552c7"/>' +
          '<text x="' + ((x1 + x2) / 2).toFixed(1) + '" y="' + (py - 5) + '" text-anchor="middle" font-size="' + (small ? 14 : 17) + '" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>'); };
      const vdim = (a, b, px, txt, side) => { if(Math.abs(b - a) < 0.5) return;
        const y1 = +Y(a), y2 = +Y(b);
        out.push('<line x1="' + px + '" y1="' + y1 + '" x2="' + px + '" y2="' + y2 + '" stroke="#1552c7" stroke-width="1.2" marker-start="url(#ar)" marker-end="url(#ar)"/>' +
          '<line x1="' + (px - 8) + '" y1="' + y1 + '" x2="' + (px + 8) + '" y2="' + y1 + '" stroke="#1552c7"/><line x1="' + (px - 8) + '" y1="' + y2 + '" x2="' + (px + 8) + '" y2="' + y2 + '" stroke="#1552c7"/>' +
          '<text x="' + (px + (side < 0 ? -6 : 6)) + '" y="' + ((y1 + y2) / 2 + 4).toFixed(1) + '" text-anchor="' + (side < 0 ? "end" : "start") + '" font-size="16" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>'); };
      const note = (x, y, txt) => out.push('<text x="' + X(x) + '" y="' + Y(y) + '" font-size="14" fill="#7c3aed" font-weight="600" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>');
      draw({ rect, hdim, vdim, note, X, Y, S1, S2, S3, floor:+Y(0), k, VW, padL, padR });
      out.unshift('<line x1="' + (padL - 30) + '" y1="' + Y(0) + '" x2="' + (VW - padR + 30) + '" y2="' + Y(0) + '" stroke="#94a3b8" stroke-width="2"/>');
      return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif" style="width:100%;max-width:' + Math.round(Math.min(VW * 0.8, VW * 360 / VH)) + 'px;height:auto;background:#fff">' +
        '<defs><marker id="ar" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="#1552c7" stroke-width="1.5"/></marker></defs>' +
        out.join("") + '</svg><figcaption>' + esc(title) + '</figcaption></figure>';
    }
    // ---- отпред ----
    const front = view(L, H, d => {
      if(spl) d.rect(0, H, L, spl, d.S2);                                        // бордът (отзад)
      if(spHas(t, "left")) d.rect(0, H, 3, +t.splashH || 0, d.S1); if(spHas(t, "right")) d.rect(L - 3, H, 3, +t.splashH || 0, d.S1);   // страничният борд — в профил
      if(g.rails) d.rect(g.railX0, g.railH, g.railX1 - g.railX0, prof, d.S3);   // профилът отзад (и отпред при GN)
      const legX = [g.sideL, L - g.sideR - prof].concat(g.legs6 ? [g.midX] : [], g.gnPosts);
      if(g.gnAngle){ const a = g.gnA, b = g.gnB, n = g.gnZ.length;   // GN: винкелите
        g.gnZ.forEach(z => { d.rect(a, z - 20, 20, 20, d.S3); d.rect(b - 20, z - 20, 20, 20, d.S3); });
        if(n > 1) d.vdim(g.gnZ[n - 1], g.gnZ[n - 2], +d.X(a + (b - a) * 0.3), g.gnPitch + " стъпка", 1);
        d.vdim(0, g.gnZ[n - 1], +d.X(a + (b - a) * 0.72), r1(g.gnZ[n - 1]) + " долу", 1);
        d.vdim(g.gnZ[0], g.gnZ[0] + 40, +d.X(a + (b - a) * 0.7), "40", 1); }
      legX.forEach(x => d.rect(x, 0, prof, H - th, d.S1));
      const shelf = (at, e) => d.rect(g.shX, at - e, g.shL, e, d.S1);
      if(t.baseOn) shelf(base, g.eB);
      if(t.midOn) shelf(mid, g.eM);
      d.rect(0, topU, L, g.eT, d.S1);                                           // плотът (челната дъска)
      { const omLv = { top:H - th, base:base - th, mid:mid - th };                // омегите: по дълбочината — в сечение, по дължината — цели
        g.omegas.forEach(o => { if(!(o.len > 0)) return; if(o.dir === "y") d.rect(o.at - 65, omLv[o.lvl] - 30, 130, 30, d.S3);
          else d.rect(o.lvl === "top" ? (isSink(t) ? (t.sinkExtSide === "left" ? 0 : PRICE.sinkL) : 0) + g.rT : g.shX + g.rB, omLv[o.lvl] - 30, o.len, 30, d.S3); }); }
      // по дължина: ръб → крака → (средни) → крака → ръб
      const pts = [0, g.sideL].concat(g.legs6 ? (g.right ? [g.shX] : [g.shX + g.shL]) : [], g.gnPosts.map(x => g.right ? x + prof : x), [L - g.sideR, L]).sort((p1, p2) => p1 - p2);
      for(let i = 0; i + 1 < pts.length; i++) d.hdim(pts[i], pts[i + 1], d.floor + 34, r1(pts[i + 1] - pts[i]), pts[i + 1] - pts[i] < 120);
      if(g.legs6){ if(g.right) d.hdim(0, g.midX, d.floor + 70, r1(g.midX) + " от левия ръб до средните крака");
        else d.hdim(g.midX + prof, L, d.floor + 70, r1(L - g.midX - prof) + " от средните крака до десния ръб"); }
      d.hdim(0, L, d.floor + 108, L + " — дължина");
      // празната част: при стелаж за GN — стелажът (345) и останалото светло; иначе цялото светло
      const gl6 = g.legs6 && g.gnPosts.length;
      const restA = gl6 ? (g.right ? g.gnX + prof : g.railX0) : g.railX0, restB = gl6 ? (g.right ? g.railX1 : g.gnX) : g.railX1;
      if(g.legs6) d.hdim(restA, restB, +d.Y(topU) + 40, "светло " + r1(restB - restA), false);
      if(g.gnAngle) d.hdim(g.gnA, g.gnB, +d.Y(topU) + 40, r1(g.gnB - g.gnA) + " GN 1/1", false);
      // височини (вляво): работен плот, бордът, долният и междинният плот
      const xl = d.padL - 24;
      d.vdim(0, H, xl - 110, H + " височина", -1);
      if(spl) d.vdim(H, H + spl, xl - 110, spl + " борд", -1);
      if(t.baseOn) d.vdim(0, base, xl, base + " долен плот", -1);
      if(t.midOn) d.vdim(base, mid, xl, r1(mid - base), -1);
      // вдясно: от долния (междинния) плот до работния плот и светлото под челната дъска
      // над долния (междинния) плот: до работния плот и светлото под челната дъска — в средата на долния плот
      const xr = +d.X(g.shX + g.shL * 0.35), upper = t.midOn ? mid : base;
      if(t.baseOn){ d.vdim(upper, H, xr, r1(H - upper) + " до плота", 1); d.vdim(upper, topU, xr + 120, r1(topU - upper) + " светло", 1); }
      else if(!(g.gnAngle && !g.legs6)) d.vdim(0, topU, xr, r1(topU) + " под плота", 1);   // тясна маса с GN: нивата казват всичко
      if(g.rails){ const cx = (restA + restB) / 2 - 60;
        d.vdim(0, g.railH, +d.X(cx), r1(g.railH) + " профили", 1);
        if(g.legs6) d.vdim(g.railH + prof, topU, +d.X(cx) + 70, r1(topU - g.railH - prof) + " над профилите", 1); }
      d.note(0, H + spl + 8, "челна дъска " + g.eT + " мм" + (t.baseOn ? " · долен плот: кант " + g.eB + " мм" : "") + " · крака " + prof + "×" + prof);
    }, "Изглед отпред — размерите са в мм (външни страни на краката)");
    // ---- отстрани (отляво: отпред е вляво, стената — вдясно) ----
    const Dtot = g.Dp + g.hemIn;
    const side = view(Dtot, H, d => {
      const fx = g.front, bx = g.front + g.span - prof;
      d.rect(fx, 0, prof, H - th, d.S1); d.rect(bx, 0, prof, H - th, d.S1);
      if(g.rails) d.rect(fx + prof, g.railH, g.railD, prof, d.S3);
      const shelf = (at, e) => d.rect(g.front, at - e, g.span, e, d.S1);
      if(t.baseOn) shelf(base, g.eB);
      if(t.midOn) shelf(mid, g.eM);
      d.rect(0, topU, g.Dp, g.eT, d.S1);
      // омегите (П-профил 130 × 30) — под работния плот и под долните плотове, в сечение
      const omLv = { top:H - th, base:base - th, mid:mid - th };
      g.omegas.forEach(o => { if(!(o.len > 0)) return; if(o.dir === "y") d.rect(o.from, omLv[o.lvl] - 30, o.len, 30, d.S3); else d.rect(o.at - 65, omLv[o.lvl] - 30, 130, 30, d.S3); });
      if(spSide(t)) d.rect(0, H, g.Dp, +t.splashH || 0, d.S2);   // страничният борд — по цялата дълбочина
      if(spl){ d.rect(g.Dp - 3, H, 3, spl, d.S1);
        if(g.hem) d.rect(g.hemDir === "front" ? g.Dp - g.hem : g.Dp, H + spl - 3, g.hem, 3, d.S1); }
      const pts = [0, g.front, g.front + g.span, g.Dp].concat(g.hemIn ? [Dtot] : []);
      for(let i = 0; i + 1 < pts.length; i++) d.hdim(pts[i], pts[i + 1], d.floor + 34, r1(pts[i + 1] - pts[i]), pts[i + 1] - pts[i] < 120);
      d.hdim(0, Dtot, d.floor + 78, t.D + " — дълбочина" + (g.hemIn ? " (с подгъвката)" : ""));
      d.vdim(0, H, d.padL - 110, H + " височина", -1);
      if(spl) d.vdim(H, H + spl, d.padL - 110, spl + " борд", -1);
      if(t.baseOn) d.vdim(0, base, d.padL - 24, base + " долен плот", -1);
      if(g.rails) d.vdim(0, g.railH, +d.X(g.front + g.span / 2), r1(g.railH) + " профил", 1);
      d.note(0, H + spl + 8, "крака: " + r1(g.front) + " мм отпред, " + r1(g.backOut) + " мм отзад");
    }, "Изглед отстрани — отпред е вляво, стената вдясно");
    return split ? { front, side } : '<div class="views2">' + front + side + '</div>';
  }
  function drawTable(i){
    const card = document.querySelector('#order .tbl[data-i="' + i + '"]'); if(!card) return;
    const t = order.tables[i];
    drawBlueprint(Object.assign({}, t, { mid2H:mid2H(t) }), card.querySelector(".draw"), S);
    const ki = card.querySelector(".kgInfo"); if(ki){ try { ki.textContent = "≈ " + kgR(tableKgOf(t, computeTable(t, i))) + " кг/бр."; } catch(e){ ki.textContent = ""; } }
    const vh = card.querySelector(".viewsHost"); if(vh) vh.innerHTML = tableViews(t);
    ADV_FIELDS.forEach(([k]) => { const inp = card.querySelector('[data-k="' + k + '"]'); if(inp) inp.placeholder = advAuto(t, k); });
    card.querySelectorAll('[data-adv="baseEdge"],[data-adv="baseRet"]').forEach(e => e.hidden = !t.baseOn);
    const hc = card.querySelector(".hemctl"); if(hc) hc.hidden = (!t.splashOn && !spSide(t)) || (isSink(t) && !sinkExtOf(t));   // мивка: подгъвката — само на борда на удължението
    { const sk = isSink(t), sm = card.querySelector(".sinkmore"); if(sm) sm.hidden = !sk;
      const sr = card.querySelector(".sinkrail"); if(sr) sr.style.display = sk && !t.baseOn ? "" : "none";   // мивка без долен плот — рамка долу   // мивка: дължина, дълбочина, борд — от модула
      ["L","D","splashH","splashOn","midOn","legs6","gn"].forEach(k => { const f = card.querySelector('[data-k="' + k + '"]'); if(f){ if(sk && !((k === "legs6" && sinkExtOf(t) >= SINK_LEGS6_MIN || k === "midOn" && t.legs6) && order.stage === "new")) f.disabled = true; else if(order.stage === "new" && !(k === "legs6" && !!t.gn && !isGnNarrow(t))) f.disabled = false; f.title = sk ? "При мивка се определя от модула и удължението" : f.title; } }); }
    const g6 = tableGeo(t, S);
    const rc = card.querySelector('[data-k="rails"]'); if(rc){ rc.checked = !!t.rails || !!t.gn; rc.disabled = order.stage !== "new" || !!t.gn; rc.title = t.gn ? "При GN рамката долу е задължителна" : ""; }
    const rh = card.querySelector('.legs6ctl [data-k="railH"]'); if(rh) rh.placeholder = t.gn ? "150" : "100";
    const l6 = card.querySelector('[data-k="legs6"]'), forced6 = !!t.gn && !isGnNarrow(t);   // GN на по-широка маса → 6 крака
    if(l6){ l6.checked = has6(t); l6.disabled = order.stage !== "new" || forced6; l6.title = forced6 ? "При стелаж за GN масата е с 6 крака" : ""; }
    const lc = card.querySelector(".legs6ctl:not(.gnctl)"); if(lc){ lc.hidden = !has6(t); const bi = lc.querySelector('[data-k="bayL"]');
      if(bi){ bi.placeholder = t.gn ? "за GN: " + g6.shL : "по средата " + g6.bayAuto; bi.disabled = order.stage !== "new" || !!t.gn; } }
    const gc = card.querySelector(".gnctl"); if(gc){ gc.hidden = !t.gn;   // GN: страната се избира само при широка маса с 4 крака (със стойки)
      gc.querySelector(".gnSideL").hidden = true;
      gc.querySelector('[data-k="gnLevels"]').placeholder = String(g6.gnLevels); gc.querySelector('[data-k="gnPitch"]').placeholder = "120"; }
    const hi = card.querySelector('[data-k="hem"]'); if(hi){ hi.placeholder = S.splashHem; hi.disabled = order.stage !== "new" || t.hemDir === "none"; }
    card.querySelectorAll('[data-adv="midEdge"],[data-adv="midRet"]').forEach(e => e.hidden = !t.midOn);
    const fc = card.querySelector('[data-k="frame"]');   // рамка — само по избор (стандартът е с омеги)
    if(fc){ fc.checked = isFrame(t); fc.disabled = order.stage !== "new"; fc.title = ""; }
    if(isFrame(t)) card.querySelectorAll('[data-adv="topRet"]' + (t.noShelfFrame ? '' : ',[data-adv="baseRet"],[data-adv="midRet"]')).forEach(e => e.hidden = true);
    const nsf = card.querySelector('.nsfctl'); if(nsf) nsf.style.display = isFrame(t) && (t.baseOn || t.midOn) ? "" : "none";   // тави: без сгъвка навътре
    card.querySelector(".mid2info").textContent = t.midOn ? "(" + (+t.midH > 0 ? "" : "≈ ") + mid2H(t) + " мм от пода)" : "";
    const m2 = card.querySelector('.mid2ctl'); if(m2){ m2.style.display = t.midOn ? "" : "none"; m2.querySelector("input").placeholder = mid2Auto(t); }
    // задни крака: без борд — legBack; с борд — splashBack (и двете — поне „Задни крака — минимум“ от Настройки)
    const lb = card.querySelector('[data-k="legBack"]'), sb = card.querySelector('[data-k="splashBack"]');
    if(lb){ lb.disabled = order.stage !== "new" || +t.legSpan > 0; lb.closest('label').style.display = t.splashOn ? "none" : "";
      lb.title = +t.legSpan > 0 ? "Задава се от разстоянието между краката" : ""; }
    if(sb){ sb.disabled = order.stage !== "new" || +t.legSpan > 0; sb.closest('label').style.display = t.splashOn ? "" : "none";
      sb.title = +t.legSpan > 0 ? "Задава се от разстоянието между краката" : ""; }
  }

  /* ===== ГЕОМЕТРИЯ НА МАСАТА — ДРЪЖ ИДЕНТИЧНО в site/app.js и site/admin/admin.js =====
     D = стандартните стойности (PRICE в клиента, „Настройки“ в админа).
     Полетата на масата със стойност 0 / празно = стандартно.
     - челни лица (височина на канта) и сгъвки навътре: отделно за работния плот, долната основа и междинния плот;
     - краката стоят зад сгъвката на работния плот: по-дълга сгъвка ги мести навътре (отпред и отстрани);
     - долните плотове са между краката: очертанието им = външните страни на краката;
     - разстояние предни–задни крака = външно = дълбочината на долните плотове; задава мястото на задните крака;
     - всеки крак може да е по-къс (стъпва на подложка) — плотът остава хоризонтален;
     - борд: подгъвка горе към стената / напред / без; към стената тя е част от общата дълбочина D,
       т.е. плотът е D − подгъвката (стари поръчки без посока: към стената, но извън D);
     - 6 крака (legs6): още един чифт крака между крайните; долните плотове са само в лявата или дясната част
       (shelfSide), дълги bayL = външно от крайните до средните крака (0 = средните крака са по средата);
       профили (rails) в празната част: отзад между средния и крайния заден крак + отстрани между предния и задния
       крак (при средните и при крайните) — отпред е отворено; railH = от пода до долния ръб на профилите;
     - СТАНДАРТ (от 12.2026, при всяка дължина): без рамка — плотът е огънат от всички страни: челна дъска 30 надолу,
       20 навътре и подгъвка 10 нагоре (отзад — същото, или бордът); под него — омеги (П-профил: развивка D.omegaW = 190,
       огъната 20 · 30 · 90 · 30 · 20) по дължината, колкото е светлото между сгъвките (дължина − 2 × сгъвката);
       по 1 омега под всеки плот, каквато и да е масата — винаги по дългата страна на плота: по дължината (в средата
       между предните и задните крака) или, ако плотът е по-дълбок, отколкото дълъг — по дълбочината (в средата между краката).
       Долните плотове — същият профил (кант, сгъвка, подгъвка).
     - рамка (frame, само по избор в админа — стари поръчки): цялата конструкция е рамка от профил (царги между краката под работния плот и под всеки
       долен плот), а плотовете се захлупват отгоре като тави — само челна дъска надолу, БЕЗ сгъвка навътре;
       краката са на D.frameGap от ръба (рамката влиза в тавата), огъването е едно на страна → половината от
       намалението на заготовката (topCut/shelfCut). */
  const LEG_KEYS = ["legFL","legFR","legBL","legBR"];
  // рамка от профил: само ако е избрана в админа (стандартът вече е без рамка — с омеги, при всяка дължина и при 6 крака)
  // GN 1/1: направо между два крака само при тясна маса (до ≈ 585 мм); иначе масата е с 6 крака — стелажът е в празната част
  const isGnNarrow = t => !!(t && t.gn) && ((+t.L || 0) - 2 * (+t.legProfile || 30) - 345) < 180;
  const has6 = t => !!(t && (t.legs6 || (t.gn && !isGnNarrow(t))));
  // страничен борд: сгъвка нагоре от същия плот отляво или отдясно (със или без задния борд) — височина splashH и подгъвка назад (навън, в дължината L като задната в дълбочината), без челна дъска от тази страна
  const spSide = t => t && (t.splashSide === "left" || t.splashSide === "right" || t.splashSide === "both") ? t.splashSide : "";   // страничен борд: left/right/both (от двете страни)
  const spHas = (t, s) => { const x = spSide(t); return x === s || x === "both"; }, spN = t => spSide(t) === "both" ? 2 : spSide(t) ? 1 : 0;
  const spTxt = t => ({ left:"отляво", right:"отдясно", both:"от двете страни" })[spSide(t)] || "";
  const isFrame = t => !!(t && t.frame);   // рамка: само избрана в админа
  const omegaCount = t => 1;   // омеги: по 1 под всеки плот, каквато и да е масата
  // мивка: готов горен модул (купува се) + удължение (масичка), заварено отстрани; краката и долният плот — наши, общи за двете
  const isSink = t => !!t && (t.sink === "left" || t.sink === "right");
  const sinkExtOf = t => isSink(t) ? Math.max(0, Math.round(+t.sinkExt || 0)) : 0;
  const LEG_NAMES = ["преден ляв","преден десен","заден ляв","заден десен"];
  function tableGeo(t, D){
    const num = v => (+v > 0 ? +v : 0);
    const eT = num(t.topEdge) || D.topEdge;
    const eB = num(t.baseEdge) || num(t.shelfEdge) || D.shelfEdge;
    const eM = num(t.midEdge) || num(t.shelfEdge) || D.shelfEdge;
    const frame = isFrame(t), fg = +D.frameGap || 2;
    const sf = frame && !t.noShelfFrame;   // noShelfFrame (админ): рамка само под работния плот — долните плотове са със сгъвка навътре, заварени за краката
    const rT = frame ? 0 : num(t.topRet) || D.topReturn, rB = sf ? 0 : num(t.baseRet) || D.shelfReturn, rM = sf ? 0 : num(t.midRet) || D.shelfReturn;
    // подгъвка нагоре след сгъвката: работният плот отстрани и отзад (отпред — hF), долните плотове от 4-те страни
    const hS = rT ? num(D.topHem) : 0, hB = rB ? num(D.shelfHem) : 0, hM = rM ? num(D.shelfHem) : 0;
    const hemDir = t.splashOn ? (t.hemDir === "wall" || t.hemDir === "front" || t.hemDir === "none" ? t.hemDir : "legacy") : "none";
    const hem = hemDir === "none" ? 0 : (num(t.hem) || +D.splashHem || 0);
    const hemIn = hemDir === "wall" ? hem : 0;           // влиза в общата дълбочина
    const sHem = !spSide(t) ? 0 : t.splashOn ? hem : t.hemDir === "none" ? 0 : (num(t.hem) || +D.splashHem || 0);   // подгъвка на страничния борд
    const Dp = (+t.D || 0) - hemIn;                      // дълбочина на самия плот
    const dR = frame ? 0 : rT - D.topReturn;           // по-дълга сгъвка на плота → краката навътре
    // отпред (стандарт): челна дъска eT надолу + rF навътре + подгъвка hF нагоре (към плота); при рамка — само челна дъска
    const rF = frame ? 0 : Math.max(rT, num(D.topFrontRet)), hF = frame || !rF ? 0 : num(D.topFrontHem);
    const front = frame ? fg : D.shelfGap + rF - D.topReturn;   // предна страна на предните крака от предния ръб (зад предната сгъвка)
    const sideStd = frame ? fg : (D.shelfGapW + 2 * dR) / 2;   // външна страна на краката от страничния ръб (стандартно)
    let sideL = num(t.sideL) || sideStd, sideR = num(t.sideR) || sideStd;   // отстояние отляво / отдясно
    // GN 1/1 направо между краката (тясна маса с 4 крака): краката се нагласят на 345 мм светло, ако не са зададени
    const gnGap = 345, gnProf = +t.legProfile || 30;
    const gnDirect = !!t.gn && !has6(t);
    if(gnDirect && !num(t.sideL) && !num(t.sideR)){ const sd = ((+t.L || 0) - 2 * gnProf - gnGap) / 2; if(sd >= 1){ sideL = sideR = Math.round(sd * 10) / 10; } }
    const side = sideL;
    // задните крака: поне D.backMin (50 мм) от задния ръб; без борд и зад сгъвката, при рамка — в тавата
    const minBack = Math.max(frame ? fg : t.splashOn ? 0 : rT, num(gnDirect ? 0 : D.backMin));   // тясна с GN (количката): отзад колкото отпред — зад сгъвката, без 50-те мм
    // отстоянието на краката се мери от външния ръб на борда (с подгъвката към стената); back е от задния ръб на самия плот
    const bIn = t.splashOn ? hemIn : 0, minBackP = minBack - bIn;
    let back = t.splashOn ? Math.max(minBack, num(t.splashBack)) - bIn : Math.max(minBack, +t.legBack || 0);   // с борд: splashBack, без борд: legBack
    let span = Dp - front - back;
    if(num(t.legSpan)){ span = num(t.legSpan); back = Dp - front - span; }
    const backOut = back + bIn;                          // от ръба на борда
    // страничен борд: подгъвката му е в дължината L (x = 0 е ръбът на подгъвката); зададеното отстояние е от него, стандартното — от самия плот
    const sdS = spSide(t);
    if(sdS && spHas(t, "left") && !num(t.sideL)) sideL += sHem;
    if(sdS && spHas(t, "right") && !num(t.sideR)) sideR += sHem;
    const sideLOut = sideL, sideROut = sideR;
    const legAuto = (+t.H || 0) - 1.5 - (+D.feet || 0);
    const legs = LEG_KEYS.map(k => num(t[k]) || legAuto);
    // долните плотове: между крайните крака, или — при 6 крака — от крайните до средните (лява/дясна част)
    const L = +t.L || 0, prof = +t.legProfile || 30, full = L - sideL - sideR, legs6 = has6(t), right = t.shelfSide === "right";
    let shL = full, shX = sideL, midX = null, bayAuto = 0;
    if(legs6){
      bayAuto = Math.round((L / 2 + prof / 2 - (right ? sideR : sideL)) * 10) / 10;
      shL = Math.min(full - prof - 50, Math.max(2 * prof + 100, num(t.bayL) || bayAuto));
      if(t.gn) shL = full - prof - 345;               // GN: средните крака — на 345 мм светло от крайните (стелажът е между тях)
      shX = right ? L - sideR - shL : sideL;
      midX = right ? shX : sideL + shL - prof;         // лявата страна на средните крака
    }
    // профилите в празната част (само при 6 крака): x0..x1 = светлото между средния и крайния крак
    // при GN — задължителна рамка от профил долу (на 150 мм): около стелажа при 6 крака, между краката при тясна маса
    // (ако тясната маса има долен плот, рамката му е тази рамка); при GN рамката е затворена — и отпред
    const gnFrame = !!t.gn && (legs6 || !t.baseOn);
    const sinkFrame = isSink(t) && !t.baseOn;      // мивка без долен плот: затворена рамка 30×30 долу (и отпред), на railH от пода
    // railAll: спънки от всяка страна отдолу — затворена рамка по цялата основа (отпред, отзад, отстрани и при средните крака), на 100 мм
    const railAll = !!t.railAll;
    const rails = railAll || (legs6 && !!t.rails) || gnFrame || sinkFrame, railH = Math.min(Math.max(10, (+t.H || 0) - 200), Math.max(10, num(t.railH) || (t.gn && !railAll || sinkFrame ? 150 : 100)));
    const railFront = sinkFrame || railAll;        // GN: отпред няма профил — там се вадят тавите (освен при railAll — тавите са над него)
    const railX0 = railAll ? sideL + prof : legs6 ? (right ? sideL + prof : sideL + shL) : rails ? sideL + prof : 0, railX1 = railAll ? L - sideR - prof : legs6 ? (right ? shX : L - sideR - prof) : rails ? L - sideR - prof : 0;
    // railAll с долен плот: без спънката при средните крака — плотът минава там и височината му се регулира
    let railXs = railAll ? [sideL].concat(legs6 && !t.baseOn ? [midX] : [], [L - sideR - prof]) : legs6 ? (right ? [sideL, midX] : [midX, L - sideR - prof]) : rails ? [sideL, L - sideR - prof] : [];
    // стелаж за GN 1/1: винкели 20×20 от двете страни на всяко ниво, на gnGap (345) светло — тавата 530×325 влиза отпред.
    //  - 6 крака: между крайните и средните крака (средните са на 345 мм светло от крайните);
    //  - 4 крака, тясна маса (gnDirect): направо между краката (краката — на 345 мм светло);
    //  - 4 крака, по-широка маса: стойки на 345 мм от крайните крака отляво/отдясно (gnSide); долните плотове — в другата част.
    const gn = !!t.gn, gnPitch = Math.max(40, num(t.gnPitch) || 120), gnLeft = t.gnSide !== "right";
    let gnX = null, gnA = 0, gnB = 0, gnLevels = 0, gnZ = [], gnOk = true;
    if(gn){
      if(legs6){   // между крайните и средните крака (без отделни стойки); долният плот — от другата страна
        gnA = right ? sideL + prof : midX + prof; gnB = right ? midX : L - sideR - prof;
        gnOk = shL >= 2 * prof + 100;                                                  // да остане място за долния плот
      } else {   // тясна маса: направо между двата крака
        gnA = sideL + prof; gnB = L - sideR - prof; gnOk = Math.abs(gnB - gnA - gnGap) <= 20;
      }
      const topZ = (+t.H || 0) - 1.5 - (frame ? prof : eT) - 40;                       // първият винкел: 40 мм под плота (рамката му) — да се бръкне за тавата …
      let lowZ = rails ? railH + prof + 30 : 80;                                       // … над профилите
      if(gnDirect) lowZ = Math.max(lowZ, (t.midOn ? Math.round(((+t.baseH || 0) + Math.max(0, (+t.H || 0) - 40)) / 2) : t.baseOn ? +t.baseH || 0 : 0) + 60);   // … над долния плот
      const max = Math.max(0, Math.floor((topZ - lowZ) / gnPitch) + 1);
      gnLevels = Math.min(max, Math.max(1, Math.round(num(t.gnLevels) || max)));
      for(let k = 0; k < gnLevels; k++) gnZ.push(Math.round((topZ - k * gnPitch) * 10) / 10);   // горната страна на винкела
    }
    const gnPosts = gn && gnOk && gnX != null ? [gnX] : [];
    // профилът отзад — на парчета между краката/стойките
    const railSegs = [];
    if(rails){ const cut = [railX0].concat([].concat(gnPosts.length ? [gnX, gnX + prof] : [], railAll && legs6 ? [midX, midX + prof] : []).sort((a, b) => a - b), [railX1]);
      for(let i = 0; i + 1 < cut.length; i += 2) railSegs.push(Math.max(0, cut[i + 1] - cut[i])); }
    // рамката: царги между краката — под работния плот (отпред, отзад и при всеки чифт крака) и под всеки долен плот
    const frameRails = [];
    if(frame){
      const xs = [sideL].concat(legs6 ? [midX] : [], gnPosts, [L - sideR - prof]).sort((a, b) => a - b), dd = Math.max(0, span - 2 * prof);
      for(let i = 0; i + 1 < xs.length; i++) frameRails.push({ lvl:"top", dir:"x", x:xs[i] + prof, len:Math.max(0, xs[i + 1] - xs[i] - prof), qty:2 });
      xs.forEach(x => frameRails.push({ lvl:"top", dir:"y", x, len:dd, qty:1 }));
      [["base", t.baseOn], ["mid", t.midOn]].forEach(([lvl, on]) => { if(!on || !sf) return;
        frameRails.push({ lvl, dir:"x", x:shX + prof, len:Math.max(0, shL - 2 * prof), qty:2 });
        [shX, shX + shL - prof].forEach(x => frameRails.push({ lvl, dir:"y", x, len:dd, qty:1 })); });
    }
    // омеги (П-профил) под работния плот и под долните плотове — по дължината, между сгъвките; не при рамка (там са царгите)
    //   dir "x" — по дължината, at = средата ѝ от предния ръб; dir "y" — по дълбочината, at = средата ѝ от левия ръб, from = началото ѝ от предния ръб
    const omN = omegaCount(t), omegas = [], topLen = isSink(t) ? sinkExtOf(t) : L, r1 = v => Math.round(v * 10) / 10;
    const omAt = n => Array.from({ length:n }, (_, k) => r1(front + span * (k + 1) / (n + 1)));   // средите на омегите по дължината, от предния ръб
    const omZ = omAt(omN);
    // по дълбочината: в средата на най-широкото светло между краката (да не опира в средните крака / стойките)
    const legXs = [sideL, L - sideR - prof].concat(legs6 ? [midX] : [], gnPosts).sort((a, b) => a - b);
    let omX = L / 2, gapW = -1;
    for(let i = 0; i + 1 < legXs.length; i++){ const a = legXs[i] + prof, b = legXs[i + 1]; if(b - a > gapW){ gapW = b - a; omX = r1((a + b) / 2); } }
    if(!frame && topLen > 0){
      if(topLen >= Dp) omegas.push({ lvl:"top", dir:"x", len:Math.max(0, topLen - 2 * rT), qty:omN, z:omZ, at:omZ[0] });
      else { const x0 = isSink(t) ? (t.sinkExtSide === "left" ? 0 : PRICE.sinkL) : 0, x = isSink(t) ? r1(x0 + topLen / 2) : omX;
        omegas.push({ lvl:"top", dir:"y", len:Math.max(0, Dp - rF - (t.splashOn ? 0 : rT)), qty:omN, z:omZ, at:x, from:rF }); } }
    [["base", t.baseOn, rB], ["mid", t.midOn, rM]].forEach(([lvl, on, r]) => { if(!on || sf || !(shL > 0)) return;
      if(shL >= span) omegas.push({ lvl, dir:"x", len:Math.max(0, shL - 2 * r), qty:1, z:omAt(1), at:omAt(1)[0] });
      else omegas.push({ lvl, dir:"y", len:Math.max(0, span - 2 * r), qty:1, z:omAt(1), at:r1(shX + shL / 2), from:front + r }); });
    return { frame, shelfFrame:sf, frameRails, shPad:sf ? fg : 0, hS, hB, hM, omN, omZ, omegas, omW:+D.omegaW || 190, frameLen:frameRails.reduce((a, r) => a + r.len * r.qty, 0), frameJoints:frameRails.reduce((a, r) => a + 2 * r.qty, 0),
             eT, eB, eM, rT, rB, rM, rF, hF, hemDir, hem, hemIn, sHem, Dp, front, side, sideL, sideR, sideStd, back, minBack, minBackP, backOut, sideLOut, sideROut, span, shL, shD:span, shX, full, legAuto, legs,
             legs6, right, midX, bayAuto, nLegs:legs6 ? 6 : 4, prof,
             rails, railAll, railH, railFront, railX0, railX1, railLen:railSegs.reduce((a, v) => a + v, 0) * (railFront ? 2 : 1), railSegs, railD:rails ? Math.max(0, span - 2 * prof) : 0, railXs,
             railJoints:rails ? 2 * (railSegs.length * (railFront ? 2 : 1) + railXs.length) : 0,
             gn, gnOk, gnX, gnA, gnB, gnGap, gnDirect, gnLeft, gnPitch, gnLevels, gnZ, gnPosts, gnAngle:gn && gnOk && gnLevels ? Math.max(0, span - 2 * prof) : 0,
             gnRoom:front + span - prof };   // място за тавата: от предния ръб на плота до задните крака (тавата влиза между предните крака)
  }

  /* ---------- isometric 3D drawing (same in the customer form and the admin) ---------- */
  function drawBlueprint(v, svgEl, D){
    const realL=v.L, realD=v.D, realH=v.H;
    if(!realL||!realD||!realH){ svgEl.innerHTML=''; return; }
    const g=tableGeo(v, D);
    const splashOn=v.splashOn, splashH=v.splashH, baseOn=v.baseOn, baseH=v.baseH, midOn=v.midOn;
    const legProfile=v.legProfile||30;

    const w=realL/1000, d=g.Dp/1000, h=realH/1000, zD=-g.hemIn/1000;   // zD: задният край на общата дълбочина
    const tt=Math.max(0.015,(g.eT+10)/1000), lg=legProfile/1000;
    const thB=Math.max(0.012,(g.eB+10)/1000), thM=Math.max(0.012,(g.eM+10)/1000);
    const legH=h-tt;

    const P=(x,y,z)=>({x:(x-z)*0.866, y:(x+z)*0.5 - y});
    const shapes=[];
    function box(x,y,z,bw,bh,bd,ct,cf,cr){
      const c=(X,Y,Z)=>P(x+X,y+Y,z+Z);
      shapes.push({t:'poly',fill:cr,pts:[c(bw,0,0),c(bw,bh,0),c(bw,bh,bd),c(bw,0,bd)]});
      shapes.push({t:'poly',fill:cf,pts:[c(0,0,bd),c(bw,0,bd),c(bw,bh,bd),c(0,bh,bd)]});
      shapes.push({t:'poly',fill:ct,pts:[c(0,bh,0),c(bw,bh,0),c(bw,bh,bd),c(0,bh,bd)]});
    }
    const TOP='url(#gT)',FRONT='url(#gF)',RIGHT='url(#gR)';
    const B2='url(#gT2)',B2F='url(#gF2)',B2R='url(#gR2)';

    // legs sit at the outline of the lower shelves
    const x0=g.sideL/1000, x1=w-g.sideR/1000, z0=Math.max(0,g.back/1000), z1=d-g.front/1000;
    const lxL=x0, lxR=Math.max(x0,x1-lg), backZ=z0, frontZ=Math.max(z0,z1-lg);
    const shelf=(yy,th)=>box(g.shX/1000,yy,z0, Math.max(0.01,g.shL/1000), th, Math.max(0.01,z1-z0), B2,B2F,B2R);
    const midLeg=z=>{ if(g.legs6) box(g.midX/1000,0,z,lg,Math.max(0.01,legH),lg,TOP,FRONT,RIGHT); };   // средният чифт крака
    // one leg; a shorter leg stands on a block (подложка)
    function leg(i,x,z){
      const raise=Math.max(0,(g.legAuto-g.legs[i])/1000);
      if(raise>0.0005){
        box(x-0.012,0,z-0.012,lg+0.024,raise,lg+0.024,'#e7dcc4','#cdbd98','#b8a67d');
        shapes.push({t:'cap',p:P(x+lg+0.02,raise/2,z+lg),txt:'подложка '+Math.round((g.legAuto-g.legs[i])*10)/10,dx:4,dy:4});
      }
      box(x,raise,z,lg,Math.max(0.01,legH-raise),lg,TOP,FRONT,RIGHT);
    }

    shapes.push({t:'shadow',pts:[P(-0.03,0,-0.03),P(w+0.03,0,-0.03),P(w+0.03,0,d+0.03),P(-0.03,0,d+0.03)]});
    leg(2,lxL,backZ); leg(3,lxR,backZ); midLeg(backZ);
    if(g.rails){ const ry=g.railH/1000;   // профили в празната част: отзад + отстрани
      box(g.railX0/1000,ry,backZ,Math.max(0.01,(g.railX1-g.railX0)/1000),lg,lg,TOP,FRONT,RIGHT);
      g.railXs.forEach(x=>box(x/1000,ry,backZ+lg,lg,lg,Math.max(0.01,frontZ-backZ-lg),TOP,FRONT,RIGHT));
      if(g.railFront) box(g.railX0/1000,ry,frontZ,Math.max(0.01,(g.railX1-g.railX0)/1000),lg,lg,TOP,FRONT,RIGHT); }   // при GN — и отпред

    if(g.frame){   // царгите на рамката — под тавите (рисуват се преди плотовете, за да ги покрият челните дъски)
      const b0=Math.min(legH-0.05, Math.max(0.03, baseH/1000)), lv={top:h-0.0015, base:b0, mid:(b0+legH)/2};
      g.frameRails.forEach(r=>{ const y=lv[r.lvl]-lg;
        if(r.dir==="x"){ box(r.x/1000,y,backZ,r.len/1000,lg,lg,TOP,FRONT,RIGHT); box(r.x/1000,y,frontZ,r.len/1000,lg,lg,TOP,FRONT,RIGHT); }
        else box(r.x/1000,y,backZ+lg,lg,lg,Math.max(0.01,frontZ-backZ-lg),TOP,FRONT,RIGHT); }); }
    let by=0, midY=0;
    if(baseOn||midOn){ by=Math.min(legH-0.05, Math.max(0.03, baseH/1000)); shelf(by,thB); }
    if(midOn){ midY=Math.min(legH-0.05, (by+legH)/2); shelf(midY,thM); }

    if(g.gnAngle){ const an=0.02;   // GN: стойките (ако има) + винкелите от двете страни на всяко ниво
      if(g.gnPosts.length) box(g.gnX/1000,0,backZ,lg,Math.max(0.01,legH),lg,TOP,FRONT,RIGHT);
      g.gnZ.forEach(z=>{ const y=z/1000-an; [g.gnA/1000, g.gnB/1000-an].forEach(ax=>box(ax,y,backZ+lg,an,an,Math.max(0.01,frontZ-backZ-lg),TOP,FRONT,RIGHT)); }); }
    // мивка: модулът (sx0–sx1) и удължението; коритото отвън — под плота
    const sk=isSink(v), ext=sinkExtOf(v)/1000, sx0=sk&&v.sinkExtSide==="left"?ext:0, sx1=sx0+PRICE.sinkL/1000;
    let bw0=0,bw1=0,bz0=0,bz1=0,bby=0;
    if(sk){ const [bl,bd,bh]=PRICE.sinkBowl, e=PRICE.sinkBowlEdge/1000;
      bw0=v.sink==="right"?sx1-e-bl/1000:sx0+e; bw1=bw0+bl/1000; bz0=Math.max(0.03,(d-bd/1000)/2); bz1=Math.min(d-0.03,bz0+bd/1000); bby=Math.max(0.05,h-bh/1000);
      // отвътре (дъното, задната и лявата стена) и след това отвън (предната и дясната стена) — външните покриват вътрешните под ръба
      shapes.push({t:'poly',fill:B2,pts:[P(bw0,bby,bz0),P(bw1,bby,bz0),P(bw1,bby,bz1),P(bw0,bby,bz1)]});
      shapes.push({t:'poly',fill:B2R,pts:[P(bw0,bby,bz0),P(bw1,bby,bz0),P(bw1,h,bz0),P(bw0,h,bz0)]});
      shapes.push({t:'poly',fill:FRONT,pts:[P(bw0,bby,bz0),P(bw0,bby,bz1),P(bw0,h,bz1),P(bw0,h,bz0)]});
      const ht=h-tt;
      shapes.push({t:'poly',fill:RIGHT,pts:[P(bw1,bby,bz0),P(bw1,ht,bz0),P(bw1,ht,bz1),P(bw1,bby,bz1)]});
      shapes.push({t:'poly',fill:FRONT,pts:[P(bw0,bby,bz1),P(bw1,bby,bz1),P(bw1,ht,bz1),P(bw0,ht,bz1)]});
      if(g.frame) g.frameRails.forEach(r=>{ if(r.lvl==="top"&&r.dir==="x") box(r.x/1000,h-0.0015-lg,frontZ,r.len/1000,lg,lg,TOP,FRONT,RIGHT); }); }   // предната царга — пред коритото
    leg(0,lxL,frontZ); leg(1,lxR,frontZ); midLeg(frontZ);
    if(g.gnPosts.length) box(g.gnX/1000,0,frontZ,lg,Math.max(0.01,legH),lg,TOP,FRONT,RIGHT);
    if(sk){   // плотът около отвора на коритото (коритото е нарисувано по-горе); удължението — отстрани
      if(ext>0&&sx0) box(0,h-tt,0,ext,tt,d,TOP,FRONT,RIGHT);
      box(sx0,h-tt,0,sx1-sx0,tt,bz0,TOP,FRONT,RIGHT); box(sx0,h-tt,bz0,bw0-sx0,tt,bz1-bz0,TOP,FRONT,RIGHT);
      box(bw1,h-tt,bz0,sx1-bw1,tt,bz1-bz0,TOP,FRONT,RIGHT); box(sx0,h-tt,bz1,sx1-sx0,tt,d-bz1,TOP,FRONT,RIGHT);
      if(ext>0&&!sx0) box(sx1,h-tt,0,ext,tt,d,TOP,FRONT,RIGHT); }
    else { const s0=spHas(v,"left")?g.sHem/1000:0, s1=spHas(v,"right")?g.sHem/1000:0; box(s0,h-tt,0,w-s0-s1,tt,d,TOP,FRONT,RIGHT); }
    if(splashOn){ const bs=Math.max(0.03, splashH/1000), hm=g.hem/1000, sh=0.006;
      if(hm>0) box(0,h,g.hemDir==="front"?0:-hm,w,bs,hm+sh,TOP,FRONT,RIGHT);   // борд с подгъвка горе (към стената; „напред“ — само при стари поръчки)
      else (sk&&ext>0 ? (sx0?[[0,ext],[sx0,sx1]]:[[0,sx1],[sx1,w]]) : [[0,w]]).forEach(([a,b])=>box(a,h,0,b-a,bs,sh,TOP,FRONT,RIGHT));   // без подгъвка: само ламарината нагоре (мивка: модул + удължение)
    }
    { const ss=spSide(v), bs=Math.max(0.03,(+v.splashH||0)/1000), hm=g.sHem/1000, sh=0.006;   // страничен борд — по цялата дълбочина, подгъвката назад (в дължината)
      if(ss&&spHas(v,"left")) box(0,h,0,hm+sh,bs,d,TOP,FRONT,RIGHT); if(ss&&spHas(v,"right")) box(w-hm-sh,h,0,sh+hm,bs,d,TOP,FRONT,RIGHT); }

    const off=Math.max(w,d,h)*0.16+0.05;
    function dim(a,b,lp,txt,anchor,dx,dy,ext){
      shapes.push({t:'dim',pts:[a,b]});
      shapes.push({t:'text',p:lp,txt,anchor,dx:dx||0,dy:dy||0});
      if(ext) ext.forEach(e=>shapes.push({t:'ext',pts:e}));
    }
    dim(P(0,0,d+off),P(w,0,d+off),P(w/2,0,d+off),realL+'','middle',0,16,
        [[P(0,0,d),P(0,0,d+off)],[P(w,0,d),P(w,0,d+off)]]);
    dim(P(w+off,0,zD),P(w+off,0,d),P(w+off,0,(zD+d)/2),realD+'','start',8,4,
        [[P(w,0,zD),P(w+off,0,zD)],[P(w,0,d),P(w+off,0,d)]]);
    dim(P(w+off,0,d),P(w+off,h,d),P(w+off,h/2,d),realH+'','start',8,0,
        [[P(w,h,d),P(w+off,h,d)]]);
    if(sk&&ext>0){ const zz=d+off*0.45, n=sinkExtOf(v);   // мивка и удължение по дължината
      (sx0?[[0,ext,'удължение '+n],[sx0,sx1,'мивка '+PRICE.sinkL]]:[[0,sx1,'мивка '+PRICE.sinkL],[sx1,w,'удължение '+n]])
        .forEach(([a,b,txt])=>dim(P(a,0,zz),P(b,0,zz),P((a+b)/2,0,zz),txt,'middle',0,-6,[[P(a,0,d),P(a,0,zz)],[P(b,0,d),P(b,0,zz)]])); }
    if(g.backOut>0.5){ const sx=w+off*1.9, bz=-(g.backOut-g.back)/1000;   // от ръба на борда
      dim(P(sx,0,bz),P(sx,0,backZ),P(sx,0,(bz+backZ)/2),Math.round(g.backOut*10)/10+'','start',10,-2,
        [[P(w,0,bz),P(sx,0,bz)],[P(x1,0,backZ),P(sx,0,backZ)]]);
      shapes.push({t:'cap',p:P(sx,0,backZ/2),txt:'заден крак',dx:10,dy:14});
    }
    if(+v.legSpan>0){ const sx=w+off*2.8;   // зададено разстояние предни–задни крака (външно)
      dim(P(sx,0,backZ),P(sx,0,z1),P(sx,0,(backZ+z1)/2),Math.round(g.span*10)/10+'','start',10,-2,
        [[P(x1,0,backZ),P(sx,0,backZ)],[P(x1,0,z1),P(sx,0,z1)]]);
      shapes.push({t:'cap',p:P(sx,0,(backZ+z1)/2),txt:'между краката',dx:10,dy:14});
    }
    if(g.sideL!==g.sideStd||g.sideR!==g.sideStd){ const zz=d+off*0.45;   // зададено отстояние на краката отляво / отдясно
      [[-(g.sideLOut-g.sideL)/1000,x0,Math.round(g.sideLOut*10)/10],[x1,w+(g.sideROut-g.sideR)/1000,Math.round(g.sideROut*10)/10]].forEach(([a,b,v])=>{
        dim(P(a,0,zz),P(b,0,zz),P((a+b)/2,0,zz),v+'','middle',0,16,[[P(a,0,d),P(a,0,zz)],[P(b,0,z1+lg),P(b,0,zz)]]); }); }
    if(g.legs6){ const a=g.shX/1000, b=(g.shX+g.shL)/1000, zz=d+off*0.45;   // 6 крака: от крайните до средните крака (външно)
      dim(P(a,0,zz),P(b,0,zz),P((a+b)/2,0,zz),Math.round(g.shL*10)/10+'','middle',0,16,[[P(a,0,z1+lg),P(a,0,zz)],[P(b,0,z1+lg),P(b,0,zz)]]);
      shapes.push({t:'cap',p:P((a+b)/2,0,zz),txt:'до средните крака',dx:-40,dy:30});
    }
    if(baseOn) dim(P(-off,0,d),P(-off,by,d),P(-off,by/2,d),baseH+'','end',-8,0,
        [[P(0,0,d),P(-off,0,d)],[P(0,by,d),P(-off,by,d)]]);
    else if(g.railFront){ const ry=g.railH/1000;   // мивка без долен плот: височината на рамката долу
      dim(P(-off,0,d),P(-off,ry,d),P(-off,ry/2,d),Math.round(g.railH)+'','end',-8,0,[[P(0,0,d),P(-off,0,d)],[P(0,ry,d),P(-off,ry,d)]]);
      shapes.push({t:'cap',p:P(-off,ry,d),txt:'рамка',dx:-52,dy:-8}); }
    if(midOn){ const mx2=-off*2.0;
      dim(P(mx2,0,d),P(mx2,midY,d),P(mx2,midY/2,d),v.mid2H+'','end',-8,0,
        [[P(0,midY,d),P(mx2,midY,d)]]);
      shapes.push({t:'cap',p:P(mx2,midY,d),txt:'втори плот',dx:-72,dy:-6});
    }

    let miX=1e9,maX=-1e9,miY=1e9,maY=-1e9;
    if(v.noDims) for(let i=shapes.length-1;i>=0;i--) if(['dim','text','ext','cap'].includes(shapes[i].t)) shapes.splice(i,1);   // само масата (за картите на шаблоните)
    shapes.forEach(s=>{(s.pts?s.pts:[s.p]).forEach(p=>{miX=Math.min(miX,p.x);maX=Math.max(maX,p.x);miY=Math.min(miY,p.y);maY=Math.max(maY,p.y);});});
    const VW=560,VH=420,pad=46;
    const sc=Math.min((VW-2*pad)/(maX-miX),(VH-2*pad)/(maY-miY));
    const offx=(VW-(maX-miX)*sc)/2, offy=(VH-(maY-miY)*sc)/2;
    const mx=x=>offx+(x-miX)*sc, my=y=>offy+(y-miY)*sc;

    let svg='<defs><marker id="ar" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M1 1L8 4.5L1 8" fill="none" stroke="#1E6FF4" stroke-width="1.4"/></marker>'+
      '<linearGradient id="gT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f8fc"/><stop offset="1" stop-color="#dae6f0"/></linearGradient>'+
      '<linearGradient id="gF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d2dde9"/><stop offset="1" stop-color="#b1c3d6"/></linearGradient>'+
      '<linearGradient id="gR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b7c7d9"/><stop offset="1" stop-color="#94a9be"/></linearGradient>'+
      '<linearGradient id="gT2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9f0f6"/><stop offset="1" stop-color="#d0dbe6"/></linearGradient>'+
      '<linearGradient id="gF2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c5d2df"/><stop offset="1" stop-color="#a9bbcd"/></linearGradient>'+
      '<linearGradient id="gR2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9bacd"/><stop offset="1" stop-color="#8aa1b7"/></linearGradient></defs>';
    shapes.forEach(s=>{ if(s.t==='shadow') svg+='<polygon points="'+s.pts.map(p=>mx(p.x).toFixed(1)+','+my(p.y).toFixed(1)).join(' ')+'" fill="#334155" opacity="0.07"/>'; });
    shapes.forEach(s=>{ if(s.t==='poly') svg+='<polygon points="'+s.pts.map(p=>mx(p.x).toFixed(1)+','+my(p.y).toFixed(1)).join(' ')+'" fill="'+s.fill+'" stroke="#5f7d9e" stroke-width="1" stroke-linejoin="round"/>'; });
    shapes.forEach(s=>{ if(s.t==='ext'){const a=s.pts[0],b=s.pts[1];svg+='<line x1="'+mx(a.x).toFixed(1)+'" y1="'+my(a.y).toFixed(1)+'" x2="'+mx(b.x).toFixed(1)+'" y2="'+my(b.y).toFixed(1)+'" stroke="#9fb3c8" stroke-width="0.8"/>';} });
    shapes.forEach(s=>{ if(s.t==='dim'){const a=s.pts[0],b=s.pts[1];svg+='<line x1="'+mx(a.x).toFixed(1)+'" y1="'+my(a.y).toFixed(1)+'" x2="'+mx(b.x).toFixed(1)+'" y2="'+my(b.y).toFixed(1)+'" stroke="#1E6FF4" stroke-width="1.1" marker-start="url(#ar)" marker-end="url(#ar)"/>';} });
    shapes.forEach(s=>{ if(s.t==='text') svg+='<text x="'+(mx(s.p.x)+s.dx).toFixed(1)+'" y="'+(my(s.p.y)+s.dy).toFixed(1)+'" font-size="14" font-weight="700" fill="#1552c7" text-anchor="'+s.anchor+'" style="paint-order:stroke;stroke:#f8fafc;stroke-width:3.5px">'+s.txt+'</text>'; });
    shapes.forEach(s=>{ if(s.t==='cap') svg+='<text x="'+(mx(s.p.x)+s.dx).toFixed(1)+'" y="'+(my(s.p.y)+s.dy).toFixed(1)+'" font-size="10" font-weight="600" fill="#a21caf" text-anchor="start" style="paint-order:stroke;stroke:#f8fafc;stroke-width:3px">'+s.txt+'</text>'; });
    // своите id за всеки чертеж: еднакви id в няколко svg (напр. скрити картинки на шаблоните) правят чертежа прозрачен
    const uid = svgEl.dataset.uid || (svgEl.dataset.uid = "b" + (drawBlueprint.n = (drawBlueprint.n || 0) + 1));
    svg = svg.replace(/id="(ar|g[TFR]2?)"/g, 'id="' + uid + '$1"').replace(/url\(#(ar|g[TFR]2?)\)/g, 'url(#' + uid + '$1)');
    svgEl.innerHTML=svg;
  }

  /* ---------- construction: one table ----------
     Top: one sheet. All sides: front board 30 folded down, a return 20 inward under the plate and a hem 10 up.
          Back: борд folded up, or the same profile when there is no борд.
     Under the top: omegas (hat profile, blank 190 = 20 · 30 · 90 · 30 · 20) along the length, between the returns —
          2 when the table is deeper than 500 мм, else 1.
     Shelves (долна основа, втори междинен плот): the same profile on all 4 sides, between the legs, with the same omegas.
     Legs: 30×30 tube, welded straight to the folded edges of the top and shelves — no frame rails (царги). */
  function computeTable(t, idx){
    const s = t.legProfile || 30, th = t.thickness || 1.5;
    const g = tableGeo(t, S);
    const E = g.eT, R = g.rT, cT = S.topCut / (g.frame ? 4 : 2), cS = S.shelfCut / (g.shelfFrame ? 4 : 2), st = S.stretch;   // рамка: 1 огъване на страна → половината намаление
    const tag = "М" + (idx + 1);
    const rows = [], sheets = [], tubes = [], warns = [], schemes = [];
    const sheetMat = "Лист инокс " + th + " мм", tubeMat = "Тръба " + s + "×" + s;
    // flat width of a folded edge in the blank: board + return (the return comes out longer by `st` when bent),
    // minus half the blank reduction (the reduction is split over both sides)
    const flange = (e, r, c, h) => e + (r > 0 ? r - st : 0) + (r > 0 && h > 0 ? h - st : 0) - c;
    const profTxt = (e, r, h) => "челна дъска " + e + " мм надолу" + (r > 0 ? " + " + r + " мм навътре" + (h > 0 ? " + подгъвка " + h + " мм нагоре" : "") : "");

    const fTop = flange(E, R, cT, g.hS), fFront = flange(E, g.rF, cT, g.hF);   // + подгъвката (отпред — hF)
    const frontTxt = g.hF !== g.hS || g.rF !== R ? "челна дъска " + E + " мм надолу + " + g.rF + " мм навътре" + (g.hF ? " + подгъвка " + g.hF + " мм нагоре (към плота)" : "") : "";
    const hem = t.splashOn ? g.hem : 0, back = t.splashOn ? t.splashH + hem - cT : fTop;
    const hemWhere = g.hemDir === "front" ? "напред (над плота)" : "назад към стената";
    const sk = isSink(t), ext = sinkExtOf(t), topL = sk ? ext : t.L - spN(t) * g.sHem;   // мивка: плотът от нас е само удължението; страничен борд: подгъвката му е в дължината
    const ss = sk ? "" : spSide(t), ssTxt = spTxt(t);   // страничен борд — сгъвка от същата заготовка
    const sHem = ss ? g.sHem : 0, sBack = ss ? t.splashH + sHem - cT : 0;
    const ssNote = ss ? " (освен " + ssTxt + " — там е борд " + t.splashH + " мм нагоре" + (sHem ? " + подгъвка " + sHem + " мм назад (навън; в дължината " + t.L + " мм)" : "") + ": огъване нагоре на " + fmt(sBack) + " мм от " + (ss === "both" ? "левия и десния" : ss === "left" ? "левия" : "десния") + " ръб на заготовката" + (t.splashOn ? (ss === "both" ? "; ъглите между бордовете се заваряват" : "; ъгълът между двата борда се заварява") : "") + ")" : "";
    const bTitle = t.splashOn || ss ? " с борд" + (ss ? (t.splashOn ? " отзад и " : " ") + ssTxt : "") : "";
    const topW = topL + (ss === "both" ? 2*sBack : ss ? fTop + sBack : 2*fTop), topD = g.Dp + fFront + back;
    if(topL > 0) rows.push({ kind:"sheet", part:sk ? "Удължение (плот с борд) — заварява се " + (t.sinkExtSide === "left" ? "отляво" : "отдясно") + " към мивката" : "Работен плот" + bTitle, mat:sheetMat, size:fmt(topW)+" × "+fmt(topD), qty:1,
      note:"Готов: "+topL+" × "+fmt(g.Dp)+" мм"+(g.hemIn ? " (обща дълбочина "+t.D+" мм с подгъвката към стената)" : "")+". "+(frontTxt ? "Отпред: "+frontTxt+"; отстрани: "+profTxt(E, R, g.hS) : "Отпред и отстрани: "+profTxt(E, R, g.hS))+ssNote+"; отзад: "+(t.splashOn ? "борд "+t.splashH+" мм нагоре"+(hem ? " + подгъвка "+hem+" мм "+hemWhere+" (огъване нагоре на "+fmt(back)+" мм и подгъвка на "+hem+" мм от задния ръб на заготовката)" : " (огъване нагоре на "+fmt(back)+" мм от задния ръб на заготовката)") : "същото")+
           ". Изрези в ъглите: отпред "+(ss === "both" ? fmt(sBack)+"×"+fmt(fFront)+" (от двете страни)" : ss ? fmt(fTop)+"×"+fmt(fFront)+" и "+fmt(sBack)+"×"+fmt(fFront)+" ("+ssTxt+")" : fmt(fTop)+"×"+fmt(fFront))+", отзад "+(ss === "both" ? fmt(sBack)+"×"+fmt(back)+" (от двете страни)" : ss ? fmt(fTop)+"×"+fmt(back)+" и "+fmt(sBack)+"×"+fmt(back)+" ("+ssTxt+")" : fmt(fTop)+"×"+fmt(back))+" мм. Виж схемата." });
    if(topL > 0){ sheets.push({ label:tag+(sk ? " удължение" : " плот"), w:topW, h:topD });
      schemes.push({ title:sk ? "Удължение към мивката (плот с борд)" : "Работен плот" + bTitle, qty:1, plateL:topL, plateD:g.Dp, E, R,
        H:g.hS, backUp:!!t.splashOn, splashH:t.splashH, hem, hemFront:g.hemDir === "front", backFlat:back, sideUp:ss, sideSegs:sHem ? [sHem, t.splashH] : [t.splashH], sideFlat:sBack, sideHem:sHem, leg:0, blankW:topW, blankD:topD, cut:cT * 2,
        front:frontTxt ? (g.hF ? [g.hF, g.rF, E] : [g.rF, E]) : null }); }

    // долните плотове са между краката: очертанието им = външните страни на краката (виж tableGeo)
    const shL = g.shL + 2 * g.shPad, shD = g.shD + 2 * g.shPad;   // рамка: тавата е по-голяма от рамката
    const shelves = [];
    const part6 = g.legs6 ? " (в " + (g.right ? "дясната" : "лявата") + " част — от крайните до средните крака)" : "";
    if(t.baseOn) shelves.push({ name:"Долна основа (плот)" + part6, short:"основа", who:"долната основа", at:t.baseH, E:g.eB, R:g.rB, H:g.hB });
    if(t.midOn) shelves.push({ name:"Втори междинен плот" + part6, short:"междинен", who:"втория междинен плот", at:mid2H(t), E:g.eM, R:g.rM, H:g.hM });
    if(t.midOn && !t.baseOn) warns.push("Втори междинен плот без долна основа — височината му е сметната спрямо полето за основата.");
    shelves.forEach(sh => {
      sh.f = flange(sh.E, sh.R, cS, sh.H); sh.W = shL + 2*sh.f; sh.Dd = shD + 2*sh.f;
      rows.push({ kind:"sheet", part:sh.name, mat:sheetMat, size:fmt(sh.W)+" × "+fmt(sh.Dd), qty:1,
        note:"Готов: "+fmt(shL)+" × "+fmt(shD)+" мм. От 4-те страни: "+profTxt(sh.E, sh.R, sh.H)+". Изрези в ъглите "+fmt(sh.f+s+g.shPad)+"×"+fmt(sh.f+s+g.shPad)+
             " мм (кант + крак "+s+"×"+s+"). Горна повърхност на "+sh.at+" мм от пода. Виж схемата." });
      sheets.push({ label:tag+" "+sh.short, w:sh.W, h:sh.Dd });
    });
    // one fold scheme per different shelf profile
    const groups = [];
    shelves.forEach(sh => { const gr = groups.find(x => x.E === sh.E && x.R === sh.R && x.H === sh.H); if(gr) gr.list.push(sh); else groups.push({ E:sh.E, R:sh.R, H:sh.H, W:sh.W, Dd:sh.Dd, list:[sh] }); });
    groups.forEach(gr => schemes.push({ title:gr.list.map(x => x.name).join(" и "), qty:gr.list.length, plateL:shL, plateD:shD,
      E:gr.E, R:gr.R, H:gr.H, backUp:false, leg:s, blankW:gr.W, blankD:gr.Dd, cut:cS * 2 }));
    // омегите (П-профил) под плотовете: заготовка дължина × развивка, огъната 20 · 30 · 90 · 30 · 20
    const omWho = { top:sk ? "удължението" : "работния плот", base:"долната основа", mid:"втория междинен плот" };
    const omAt = { top:t.H - th, base:t.baseH - th, mid:mid2H(t) - th };
    g.omegas.forEach(o => { if(!(o.len > 0) || !o.qty) return;
      rows.push({ kind:"sheet", part:"Омега под " + omWho[o.lvl], mat:sheetMat, size:fmt(o.len) + " × " + fmt(g.omW), qty:o.qty,
        note:"П-профил: огъва се 20 · 30 · 90 · 30 · 20 мм (перо 20 — стена 30 — дъно 90 — стена 30 — перо 20), т.е. 130 мм широка и 30 мм висока; " +
          "дълга " + fmt(o.len) + " мм — колкото светлото между сгъвките, влиза вътре. Перата се заваряват (точково) под плота" + (o.lvl === "top" ? "" : " (долната му страна на " + fmt(omAt[o.lvl]) + " мм от пода)") +
          (o.dir === "y" ? ", по дълбочината (дългата страна на плота); средата ѝ на " + fmt(o.at) + " мм от левия ръб" + (sk ? " на масата (с мивката)" : "") + ", започва на " + fmt(o.from) + " мм от предния ръб"
                         : ", по дължината (дългата страна на плота); средата ѝ на " + fmt(o.at) + " мм от предния ръб") + " (по 1 омега на плот)." });
      for(let q = 0; q < o.qty; q++) sheets.push({ label:tag + " омега", w:o.len, h:g.omW });
    });

    // legs: grouped by length; a shorter leg stands on a block, so the shelves are welded lower on it
    const welded = g.frame ? "царгите на рамката (под работния плот" + (shelves.length && g.shelfFrame ? " и под " + shelves.map(sh => sh.who).join(", ") : "") + ")" +
                             (shelves.length && !g.shelfFrame ? " и директно към кантовете на " + shelves.map(sh => sh.who).join(", ") + " (без рамка под тях)" : "")
                           : ["работния плот"].concat(shelves.map(sh => sh.who)).join(", ");
    const pos = "Разположение (външни страни): отпред " + fmt(g.front) + " мм от ръба, отляво " + fmt(g.sideLOut) + " мм, отдясно " + fmt(g.sideROut) + " мм, отзад " + fmt(g.backOut) + " мм" +
      (g.backOut !== g.back || g.sHem ? " (от ръба на борда с подгъвката; от ръба на самия плот: отляво " + fmt(g.sideL - (spHas(t, "left") ? g.sHem : 0)) + ", отдясно " + fmt(g.sideR - (spHas(t, "right") ? g.sHem : 0)) + ", отзад " + fmt(g.back) + " мм)" : "") +
      "; между предните и задните крака " + fmt(g.span) + " мм, между левите и десните " + fmt(g.full) + " мм" +
      (g.legs6 ? "; средният чифт: на " + fmt(shL) + " мм от " + (g.right ? "десните" : "левите") + " крака (външно), т.е. лявата му страна е на " + fmt(g.midX) + " мм от левия ръб" : "") + ". ";
    const byLen = [];
    g.legs.forEach((len, i) => { const gr = byLen.find(x => Math.abs(x.len - len) < 0.05); if(gr) gr.names.push(LEG_NAMES[i]); else byLen.push({ len, names:[LEG_NAMES[i]] }); });
    byLen.forEach((gr, j) => {
      const d = g.legAuto - gr.len;
      let note = (j === 0 ? pos : "") + "Височина " + t.H + " − лист " + th + (S.feet ? " − крачета " + S.feet : "") + " мм" +
        (d > 0.05 ? " − " + fmt(d) + " мм (стъпва на подложка " + fmt(d) + " мм)" : "") + ".";
      if(d > 0.05 && shelves.length)
        note += " Горна повърхност на " + shelves.map(sh => sh.who + " на " + fmt(sh.at - d) + " мм").join(", ") + " от долния край на крака.";
      note += g.frame ? " Заварява се към " + welded + "; " + (g.shelfFrame || !shelves.length ? "плотовете се захлупват" : "работният плот се захлупва") + " отгоре като тава." : " Заварява се директно към кантовете на: " + welded + ".";
      rows.push({ kind:"tube", part:"Крак" + (byLen.length > 1 ? " — " + gr.names.join(", ") : ""), mat:tubeMat, size:fmt(gr.len), qty:gr.names.length, note });
      if(d < -0.05) warns.push("Крак " + gr.names.join(", ") + " е по-дълъг от стандартния (" + fmt(g.legAuto) + " мм) — плотът няма да е хоризонтален.");
      if(gr.len <= 0) warns.push("Крак " + gr.names.join(", ") + " е с нулева или отрицателна дължина.");
      shelves.forEach(sh => { if(d > 0.05 && sh.at - d <= 0) warns.push("Крак " + gr.names.join(", ") + " е твърде къс — " + sh.who + " (на " + sh.at + " мм) е под долния му край."); });
    });
    if(g.legs6) rows.push({ kind:"tube", part:"Крак — среден преден и среден заден", mat:tubeMat, size:fmt(g.legAuto), qty:2,
      note:"Височина " + t.H + " − лист " + th + (S.feet ? " − крачета " + S.feet : "") + " мм. Заварява се към кантовете на работния плот" +
        (shelves.length ? " и на " + shelves.map(sh => sh.who).join(", ") + " (те свършват при средните крака)" : "") + "." });
    rows.push({ kind:"hw", part:S.feet ? "Регулируеми крачета" : "Тапи за краката", mat:"Окомплектовка", size:"—", qty:g.nLegs + 2 * g.gnPosts.length,
      note:S.feet ? "Височина "+S.feet+" мм." : "За тръба "+s+"×"+s+"." });
    g.legs.forEach(len => tubes.push({ label:tag+" крак", len }));
    if(g.legs6) [0, 1].forEach(() => tubes.push({ label:tag+" среден крак", len:g.legAuto }));
    if(g.frame){
      const lvTxt = { top:"под работния плот", base:"под долната основа", mid:"под втория междинен плот" };
      const lvTop = { top:t.H - th, base:t.baseH - th, mid:mid2H(t) - th };
      const grp = [];
      g.frameRails.forEach(r => { const name = (r.dir === "x" ? "Царга по дължината (отпред и отзад)" : "Царга по дълбочината (между предния и задния крак)") + " — " + lvTxt[r.lvl];
        const gr = grp.find(x => x.name === name && Math.abs(x.len - r.len) < 0.05); if(gr) gr.qty += r.qty; else grp.push({ name, len:r.len, qty:r.qty, lvl:r.lvl }); });
      rows.splice(rows.findIndex(r => r.kind === "hw"), 0, ...grp.map(gr => ({ kind:"tube", part:gr.name, mat:tubeMat, size:fmt(gr.len), qty:gr.qty,
        note:"Рамка: заварява се между краката, горната страна на " + fmt(lvTop[gr.lvl]) + " мм от пода (под листа), външно на нивото на краката. Тавата се захлупва отгоре." })));
      g.frameRails.forEach(r => { for(let q = 0; q < r.qty; q++) tubes.push({ label:tag + " царга", len:r.len }); });
    }
    if(g.rails){
      const at = "Долният ръб на " + fmt(g.railH) + " мм от пода (горният на " + fmt(g.railH + s) + " мм); " + (g.railAll ? "спънки от всяка страна — затворена рамка по цялата основа (отпред, отзад, отстрани" + (g.legs6 ? " и при средните крака" : "") + ")." : g.railFront ? "рамка около стелажа за GN — затворена (отпред, отзад и отстрани)." : "заварява се между краката, в празната част — отпред остава отворено.");
      const segs = []; g.railSegs.forEach(v => { const x = segs.find(z => Math.abs(z.len - v) < 0.05); if(x) x.qty++; else segs.push({ len:v, qty:1 }); });
      rows.splice(rows.findIndex(r => r.kind === "hw"), 0,
        ...segs.map(sg => ({ kind:"tube", part:(g.railFront ? "Профил отпред и отзад" : "Профил отзад") + " (между " + (g.gnPosts.length ? "краката и стойките за GN" : g.railAll && g.legs6 ? "крайните и средните крака" : g.legs6 ? "средния и крайния крак" : "краката") + ")", mat:tubeMat, size:fmt(sg.len), qty:sg.qty * (g.railFront ? 2 : 1), note:at })),
        { kind:"tube", part:"Профил отстрани (между предния и задния крак — " + (g.legs6 ? "при средните и крайните крака" : "при левите и десните крака") + (g.gnPosts.length ? " и стойките за GN" : "") + ")", mat:tubeMat, size:fmt(g.railD), qty:g.railXs.length, note:at });
      g.railSegs.forEach(v => { tubes.push({ label:tag+" профил отзад", len:v }); if(g.railFront) tubes.push({ label:tag+" профил отпред", len:v }); }); g.railXs.forEach(() => tubes.push({ label:tag+" профил отстрани", len:g.railD }));
    }
    if(g.gnAngle && g.gnRoom < 530) warns.push("Масата е плитка за GN 1/1 (530 мм): от предния ръб до задните крака има само " + fmt(g.gnRoom) + " мм — тавата ще стърчи пред плота.");
    if(g.gn && !g.gnOk) warns.push(g.legs6 ? "Масата е твърде къса за стелаж за GN (345 мм светло) и долен плот до него — удължете масата."
      : g.gnDirect ? "За GN 1/1 светлото между краката трябва да е 345 мм, а е " + fmt(g.gnB - g.gnA) + " мм — махнете зададеното отстояние на краката отстрани или сменете дължината."
      : "Масата е твърде къса за стелаж за GN със стойки и долен плот до него.");
    if(g.gnAngle){
      const nGap = g.gnGap + " мм светло (GN 1/1 = 530 × 325 мм)";
      rows.splice(rows.findIndex(r => r.kind === "hw"), 0,
        ...(g.gnPosts.length ? [{ kind:"tube", part:"Стойка за GN (предна и задна)", mat:tubeMat, size:fmt(g.legAuto), qty:2,
          note:"Лявата страна на " + fmt(g.gnX) + " мм от левия ръб — " + nGap + " до крайните крака; заварява се към плота" + (g.rails ? " и профилите" : "") + "." }] : []),
        { kind:"tube", part:"Винкел 20×20 за GN — " + g.gnLevels + " нива × 2 страни", mat:"Винкел 20×20", size:fmt(g.gnAngle), qty:2 * g.gnLevels,
          note:"Горната страна на винкелите на " + g.gnZ.map(z => fmt(z)).join(", ") + " мм от пода (стъпка " + g.gnPitch + " мм); заваряват се от вътрешната страна на " +
            (g.gnPosts.length ? "крайните крака и стойките" : "краката") + ", по дълбочината; " + nGap + "." });
      if(g.gnPosts.length) [0, 1].forEach(() => tubes.push({ label:tag + " стойка GN", len:g.legAuto }));
    }

    // checks: nothing that cannot be built goes to the workshop silently
    if(t.L <= 0 || t.D <= 0 || t.H <= 0 || shL <= 0 || shD <= 0 || g.legAuto <= 0)
      warns.push("Размерите са твърде малки за тази конструкция — проверете дължина, дълбочина, височина и отстояния.");
    if(g.backOut < g.minBack - 0.05)
      warns.push("Задните крака излизат на " + fmt(g.backOut) + " мм от задния ръб — по-малко от минимума (" + fmt(g.minBack) + " мм)" +
        ". Намалете разстоянието между предните и задните крака (най-много " + fmt(g.Dp - g.front - g.minBackP) + " мм).");
    { const want = t.splashOn ? +t.splashBack || 0 : +t.legBack || 0;
      if(!(+t.legSpan > 0) && want < g.minBack - 0.05 && (want > 0 || !t.splashOn))
        warns.push("Задните крака са преместени на " + fmt(g.minBack) + " мм от задния ръб (минимумът), вместо на " + want + " мм."); }
    if((isSink(t) ? sinkExtOf(t) : t.L) > 2400) warns.push("Масата е по-дълга от 2,4 м (" + t.L + " мм) — такива маси не правим.");   // мивка: плотът от нас е само удължението
    if(g.span < 100) warns.push("Разстоянието между предните и задните крака е само " + fmt(g.span) + " мм.");
    [["работния плот", g.rT], ["долната основа", t.baseOn ? g.rB : 0], ["междинния плот", t.midOn ? g.rM : 0]].forEach(([n, r]) => {
      if(r && (r < 12 || r > 30)) warns.push("Сгъвката навътре на " + n + " е " + r + " мм — извън 12–30 мм."); });
    if(t.baseOn && t.baseH - g.eB < 0) warns.push("Кантът на долната основа (" + g.eB + " мм) стига под пода — основата е на " + t.baseH + " мм.");
    if(t.midOn && mid2H(t) - g.eM <= t.baseH) warns.push("Кантът на междинния плот (" + g.eM + " мм) стига до долната основа — проверете височините.");
    const highest = t.midOn ? mid2H(t) : t.baseOn ? t.baseH : 0;
    if(highest && highest >= t.H - th - g.eT) warns.push("Най-горният долен плот (на " + highest + " мм) стига до канта на работния плот (" + g.eT + " мм).");
    if(t.midOn && mid2H(t) <= t.baseH) warns.push("Вторият междинен плот не е над основата — проверете височините.");
    if(sk) rows.push({ kind:"hw", part:"Мивка — готов модул " + PRICE.sinkL + " × " + PRICE.sinkD + " мм с борд, корито " + (t.sink === "right" ? "вдясно" : "вляво"), mat:"Купува се", size:"—", qty:1,
      note:"Краката и долният плот се заваряват към мивката" + (ext ? " и удължението; удължението се заварява към мивката по плота (" + fmt(t.D / 10) + " см) и по борда отпред и отзад (2 × " + fmt(t.splashH / 10) + " см)" : "") + "." +
        (t.D !== PRICE.sinkD ? " Модулът е " + PRICE.sinkD + " мм дълбок, удължението и краката — " + t.D + " мм: подравнени отзад (към стената), модулът излиза " + fmt(PRICE.sinkD - t.D) + " мм напред." : "") });
    return { rows, sheets, tubes, warns, schemes, geo:g };
  }


  /* ---------- fold diagram: flat blank with bend lines + edge cross-section (schematic, not to scale) ---------- */
  function foldSvg(sc){
    // fold segments in proportion to each other (2 px per mm: 10 → 20, 30 → 60); the plate itself is not to scale
    const segPx = v => Math.max(18, Math.min(90, v * 2));
    const side = sc.R > 0 ? (sc.H > 0 ? [sc.H, sc.R, sc.E] : [sc.R, sc.E]) : [sc.E];   // outer edge → plate (подгъвка, сгъвка, челна дъска)
    const backSegs = sc.backUp ? (sc.hem ? [sc.hem, sc.splashH] : [sc.splashH]) : side;
    const frontSegs = sc.front || side;                            // отпред може да е различно: [подгъвка, сгъвка, челна дъска]
    const upL = sc.sideUp === "left" || sc.sideUp === "both", upR = sc.sideUp === "right" || sc.sideUp === "both";
    const lSegs = upL ? sc.sideSegs : side, rSegs = upR ? sc.sideSegs : side;   // страничен борд — като задния
    const lp = lSegs.map(segPx), rp = rSegs.map(segPx), bp = backSegs.map(segPx), fp = frontSegs.map(segPx);
    const fxL = lp.reduce((a, b) => a + b, 0), fxR = rp.reduce((a, b) => a + b, 0), fyB = bp.reduce((a, b) => a + b, 0), fyF = fp.reduce((a, b) => a + b, 0);
    const k = Math.min(300 / sc.plateL, 190 / sc.plateD);
    const PW = Math.max(140, sc.plateL * k), PD = Math.max(90, sc.plateD * k);
    const nl = sc.leg ? 12 : 0;
    const X0 = 92, Y0 = 70, BW = fxL + PW + fxR, BH = fyB + PD + fyF;
    const t = (x, y, s, o) => '<text x="' + x + '" y="' + y + '" ' + (o || '') + '>' + s + '</text>';
    const ln = (x1, y1, x2, y2, st) => '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" ' + st + '/>';
    const RED = 'stroke="#dc2626" stroke-width="2" stroke-dasharray="7 4"', ORG = 'stroke="#ea580c" stroke-width="2" stroke-dasharray="3 3"',
          GRN = 'stroke="#16a34a" stroke-width="2" stroke-dasharray="7 4"', PUR = 'stroke="#9333ea" stroke-width="2" stroke-dasharray="3 3"', DIM = 'stroke="#475569" stroke-width="1"';
    let g = '';
    // blank outline with corner notches (flange, plus leg for shelves)
    const xa = X0 + fxL + nl, xb = X0 + fxL + PW - nl, ya = Y0 + fyB + nl, yb = Y0 + fyB + PD - nl;
    const pts = [[xa, Y0], [xb, Y0], [xb, ya], [X0 + BW, ya], [X0 + BW, yb], [xb, yb], [xb, Y0 + BH], [xa, Y0 + BH], [xa, yb], [X0, yb], [X0, ya], [xa, ya]];
    g += '<polygon points="' + pts.map(p => p.join(",")).join(" ") + '" fill="#eef5ff" stroke="#1e3a5f" stroke-width="2"/>';
    // bend lines: last one on each side is plate→board (red), earlier ones are returns (orange); борд bends up (green)
    const sideSt = (up, arr, i) => up ? (i === arr.length - 1 ? GRN : PUR) : i === arr.length - 1 ? RED : i === 0 && arr.length > 2 ? PUR : ORG;
    let c = 0;
    lp.forEach((w, i) => { c += w; g += ln(X0 + c, ya, X0 + c, yb, sideSt(upL, lp, i)); });
    c = 0;
    rp.forEach((w, i) => { c += w; g += ln(X0 + BW - c, ya, X0 + BW - c, yb, sideSt(upR, rp, i)); });
    [["left", upL], ["right", upR]].forEach(([sd, up]) => { if(!up) return; const bx = sd === "left" ? X0 + fxL - 7 : X0 + BW - fxR + 15, by = (ya + yb) / 2;
      g += t(bx, by, "↑ борд " + (sd === "left" ? "отляво" : "отдясно") + " — огъване на " + fmt(sc.sideFlat) + " мм", 'text-anchor="middle" font-size="11" font-weight="700" fill="#16a34a" transform="rotate(-90 ' + bx + ' ' + by + ')"'); });
    fp.forEach((w, i) => { c += w; const st = i === fp.length - 1 ? RED : i === 0 && fp.length > 2 ? PUR : ORG; g += ln(xa, Y0 + BH - c, xb, Y0 + BH - c, st); });
    c = 0;
    bp.forEach((w, i) => { c += w; const last = i === bp.length - 1, st = sc.backUp ? (last ? GRN : PUR) : (last ? RED : i === 0 && bp.length > 2 ? PUR : ORG); g += ln(xa, Y0 + c, xb, Y0 + c, st); });
    if(sc.backUp){   // where to bend, measured from the back edge of the blank
      g += t(X0 + BW / 2, Y0 + fyB - 7, "↑ огъване нагоре на " + fmt(sc.backFlat) + " мм от задния ръб", 'text-anchor="middle" font-size="12" font-weight="700" fill="#16a34a"');
      if(sc.hem) g += t(X0 + BW / 2, Y0 + bp[0] - 6, "подгъвка на " + fmt(sc.hem) + " мм от ръба", 'text-anchor="middle" font-size="11" font-weight="700" fill="#9333ea"');
    }
    g += t(X0 + BW / 2, Y0 + fyB + PD / 2 - 6, sc.leg ? "плот" : "работен плот", 'text-anchor="middle" font-size="13" fill="#15223a"');
    g += t(X0 + BW / 2, Y0 + fyB + PD / 2 + 12, fmt(sc.plateL) + " × " + fmt(sc.plateD), 'text-anchor="middle" font-size="15" font-weight="700" fill="#15223a"');
    g += t(X0 + BW / 2, Y0 + fyB + 18 + nl, sc.backUp ? "ОТЗАД (борд)" : "ОТЗАД", 'text-anchor="middle" font-size="11" fill="#64748b"');
    g += t(X0 + BW / 2, Y0 + fyB + PD - 8 - nl, "ОТПРЕД", 'text-anchor="middle" font-size="11" fill="#64748b"');
    // horizontal dimension chain (above) and total
    const hv = lSegs.concat([sc.plateL], rSegs.slice().reverse());
    const hpos = [0]; lp.concat([PW], rp.slice().reverse()).forEach(w => hpos.push(hpos[hpos.length - 1] + w));
    const yd = Y0 - 16;
    g += ln(X0, yd, X0 + BW, yd, DIM);
    hpos.forEach(x => g += ln(X0 + x, yd - 5, X0 + x, yd + 5, DIM));
    hv.forEach((v, i) => g += t(X0 + (hpos[i] + hpos[i + 1]) / 2, yd - 6, fmt(v), 'text-anchor="middle" font-size="12" font-weight="600" fill="#1552c7"'));
    g += ln(X0, Y0 - 40, X0 + BW, Y0 - 40, DIM) + ln(X0, Y0 - 45, X0, Y0 - 35, DIM) + ln(X0 + BW, Y0 - 45, X0 + BW, Y0 - 35, DIM);
    g += t(X0 + BW / 2, Y0 - 46, "заготовка " + fmt(sc.blankW) + " мм", 'text-anchor="middle" font-size="13" font-weight="700" fill="#15223a"');
    // vertical dimension chain (left): back flange (top), plate, front flange (bottom)
    const vv = backSegs.concat([sc.plateD], frontSegs.slice().reverse());
    const vpx = bp.concat([PD], fp.slice().reverse());
    const xd = X0 - 16;
    g += ln(xd, Y0, xd, Y0 + BH, DIM);
    let yy = Y0; g += ln(xd - 5, yy, xd + 5, yy, DIM);
    vv.forEach((v, i) => { const h = vpx[i]; g += t(xd - 6, yy + h / 2 + 4, fmt(v), 'text-anchor="end" font-size="12" font-weight="600" fill="#1552c7"'); yy += h; g += ln(xd - 5, yy, xd + 5, yy, DIM); });
    g += ln(X0 - 74, Y0, X0 - 74, Y0 + BH, DIM);
    g += t(X0 - 80, Y0 + BH / 2, "заготовка " + fmt(sc.blankD) + " мм", 'text-anchor="middle" font-size="13" font-weight="700" fill="#15223a" transform="rotate(-90 ' + (X0 - 80) + ' ' + (Y0 + BH / 2) + ')"');
    if(sc.leg){ const n = fmt((sc.blankW - sc.plateL) / 2 + sc.leg + (sc.legOff || 0));   // legOff: плочата излиза толкова пред краката
      g += t(X0 + 4, Y0 + BH + 18, "изрез в ъглите " + n + " × " + n + " мм (кант + крак " + sc.leg + "×" + sc.leg + (sc.legOff ? " + " + fmt(sc.legOff) + " мм" : "") + ")", 'font-size="12" fill="#475569"'); }
    // cross-section of the edge
    const PX = X0 + BW + 70, PY = Y0 + 40, kp = Math.min(2.4, 80 / Math.max(sc.E, 1));
    const ex = PX + 150, eyB = PY + sc.E * kp, rx = ex - sc.R * kp;
    g += t(PX, Y0 - 16, sc.front ? "Сечение на ръба — отстрани" + (sc.backUp ? "" : " и отзад") : "Сечение на ръба", 'font-size="14" font-weight="700" fill="#15223a"');
    const sH = sc.R > 0 && sc.H > 0 ? sc.H : 0, yHs = eyB - sH * kp;
    g += '<path d="M' + PX + ',' + PY + ' L' + ex + ',' + PY + ' L' + ex + ',' + eyB + (sc.R > 0 ? ' L' + rx + ',' + eyB : '') + (sH ? ' L' + rx + ',' + yHs : '') + '" fill="none" stroke="#15223a" stroke-width="4" stroke-linejoin="miter"/>';
    if(sH) g += t(rx - 6, yHs + sH * kp / 2 + 5, sH + " мм нагоре", 'text-anchor="end" font-size="14" font-weight="700" fill="#9333ea"');
    g += t(PX + 4, PY - 8, sc.leg ? "плот" : "работен плот", 'font-size="12" fill="#475569"');
    g += ln(ex + 16, PY, ex + 16, eyB, DIM) + ln(ex + 11, PY, ex + 21, PY, DIM) + ln(ex + 11, eyB, ex + 21, eyB, DIM);
    g += t(ex + 24, (PY + eyB) / 2 + 5, sc.E + " мм", 'font-size="14" font-weight="700" fill="#dc2626"');
    g += t(ex + 24, (PY + eyB) / 2 + 21, "челна дъска", 'font-size="11" fill="#475569"');
    if(sc.R > 0){
      g += ln(rx, eyB + 14, ex, eyB + 14, DIM) + ln(rx, eyB + 9, rx, eyB + 19, DIM) + ln(ex, eyB + 9, ex, eyB + 19, DIM);
      g += t((rx + ex) / 2, eyB + 32, sc.R + " мм навътре", 'text-anchor="middle" font-size="14" font-weight="700" fill="#ea580c"');
    }
    let ly = eyB + 62 + (sc.backUp && sc.hem && !sc.front ? 26 : 0);
    if(sc.front){   // отпред: челна дъска надолу, сгъвка навътре, подгъвка нагоре (към плота)
      const [fH, fR, fE] = sc.front.length > 2 ? sc.front : [0, sc.front[0], sc.front[1]], y0 = ly + 14, yE = y0 + fE * kp, fxr = ex - fR * kp, yH = yE - fH * kp;
      g += t(PX, ly, "Отпред — предният борд", 'font-size="12" font-weight="700" fill="#15223a"');
      g += '<path d="M' + PX + ',' + y0 + ' L' + ex + ',' + y0 + ' L' + ex + ',' + yE + ' L' + fxr + ',' + yE + (fH ? ' L' + fxr + ',' + yH : '') + '" fill="none" stroke="#15223a" stroke-width="4" stroke-linejoin="miter"/>';
      g += t(ex + 24, (y0 + yE) / 2 + 5, fE + " мм", 'font-size="14" font-weight="700" fill="#dc2626"');
      g += ln(fxr, yE + 14, ex, yE + 14, DIM) + t((fxr + ex) / 2, yE + 32, fR + " мм навътре", 'text-anchor="middle" font-size="14" font-weight="700" fill="#ea580c"');
      if(fH) g += t(fxr - 6, yH + fH * kp / 2 + 5, fH + " мм нагоре", 'text-anchor="end" font-size="14" font-weight="700" fill="#9333ea"');
      ly = yE + 66 + (sc.backUp && sc.hem ? 26 : 0);
    }
    if(sc.backUp || sc.sideUp){
      const shm = sc.backUp ? sc.hem : sc.sideHem, sSide = sc.sideUp === "both" ? "от двете страни" : sc.sideUp === "left" ? "отляво" : "отдясно";
      if(!sc.backUp && shm && !sc.front) ly += 26;
      const kb = Math.min(1.2, 70 / Math.max(sc.splashH, 1)), bx = PX + 20, by = ly + sc.splashH * kb;
      g += t(PX, ly - (shm ? 30 : 6), (sc.backUp ? "Отзад" + (sc.sideUp ? " и " + sSide : "") : "Отстрани (" + sSide + ")") + " — борд", 'font-size="12" font-weight="700" fill="#15223a"');
      g += '<path d="M' + (bx + 130) + ',' + by + ' L' + bx + ',' + by + ' L' + bx + ',' + ly + '" fill="none" stroke="#15223a" stroke-width="4"/>';
      g += t(bx + 10, (ly + by) / 2 + 5, sc.splashH + " мм нагоре", 'font-size="14" font-weight="700" fill="#16a34a"');
      if(shm){ const hf = sc.backUp && sc.hemFront, hx = hf ? bx + shm * 1.6 : bx - shm * 1.6;
        g += '<path d="M' + bx + ',' + ly + ' L' + hx + ',' + ly + '" fill="none" stroke="#15223a" stroke-width="4"/>';
        g += t(hf ? bx + 4 : hx - 6, ly - 9, shm + (hf ? " мм напред" : " мм назад"), 'text-anchor="start" font-size="13" font-weight="700" fill="#9333ea"'); }
      ly = by + 26;
      if(!sc.backUp){ g += t(PX, ly, sc.front ? "Отзад — като отстрани." : "Отзад — същото като отпред.", 'font-size="12" fill="#475569"'); ly += 16; }
    }else{
      g += t(PX, ly, sc.leg ? "Еднакво от 4-те страни." : sc.front ? "Отзад — като отстрани." : "Отзад — същото като отпред.", 'font-size="12" fill="#475569"');
      ly += 16;
    }
    // legend
    const LY = Math.max(Y0 + BH + (sc.leg ? 40 : 26), ly + 10);
    const leg = [[RED, "огъване 90° надолу (челна дъска)"]].concat(sc.R > 0 ? [[ORG, "обратно огъване 90° навътре"]] : []).concat(side.length > 2 ? [[PUR, "подгъвка — 90° нагоре"]] : sc.front && sc.front.length > 2 ? [[PUR, "подгъвка отпред — 90° нагоре"]] : []).concat(sc.backUp || sc.sideUp ? [[GRN, "борд — огъване нагоре"]] : []).concat(sc.backUp && sc.hem ? [[PUR, "подгъвка на борда (" + (sc.hemFront ? "напред" : "назад") + ")"]] : !sc.backUp && sc.sideHem ? [[PUR, "подгъвка на борда (назад)"]] : []);
    leg.forEach((l, i) => { const lx = 20 + i * 250; g += ln(lx, LY, lx + 34, LY, l[0]) + t(lx + 42, LY + 4, l[1], 'font-size="12" fill="#334155"'); });
    const VW = Math.max(PX + 260, 20 + leg.length * 250), VH = LY + 16;
    // колко е по-малка заготовката от сбора по веригата — смята се от самите числата на схемата, за да излиза винаги
    const sumW = hv.reduce((a, v) => a + v, 0), sumD = vv.reduce((a, v) => a + v, 0), dW = Math.round((sumW - sc.blankW) * 10) / 10, dD = Math.round((sumD - sc.blankD) * 10) / 10;
    const st = sc.R > 0 ? +PRICE.stretch || 0 : 0, why = [sc.cut ? fmt(sc.cut) + ' мм намаление на заготовката' : '', st ? (side.length > 2 || (sc.front && sc.front.length > 2) ? 'всяка сгъвка навътре и подгъвката — по ' + fmt(st) + ' мм по-къси (удължават се при огъване)' : 'перото ' + fmt(st) + ' мм по-късо от всяка страна (удължава се при огъване)') : ''].filter(Boolean).join(' + ');
    const dTxt = dW || dD ? ' (размерите по веригата са външни, след огъване: ' + fmt(sumW) + ' × ' + fmt(sumD) + ' мм; заготовката е по-малка с ' + (dW === dD ? fmt(dW) + ' мм' : fmt(dW) + ' мм по дължина и ' + fmt(dD) + ' мм по дълбочина') +
      (why ? ' — ' + why : '') + ')' : '';
    return '<figure class="scheme fold" data-chain-w="' + hv.join(",") + '" data-chain-d="' + vv.join(",") + '" data-blank="' + sc.blankW + ',' + sc.blankD + '" data-ded="' + dW + ',' + dD + '">' +
      '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' + g + '</svg>' +
      '<figcaption>' + esc(sc.title) + (sc.qty > 1 ? ' — ' + sc.qty + ' бр. еднакви' : '') + ' · заготовка ' + fmt(sc.blankW) + ' × ' + fmt(sc.blankD) + ' мм' + dTxt +
      ' · огъванията са в пропорция, плотът не е в мащаб</figcaption></figure>';
  }

  /* ---------- nesting rectangles on sheets (MaxRects, best short side fit, rotation allowed) ---------- */
  function newSheet(type, kerf){ return { type, W:type.W, H:type.H, free:[{ x:0, y:0, w:type.W + kerf, h:type.H + kerf }], placed:[] }; }
  // mode "ss": best short side fit (tight packing); "bl": keep parts toward the start of the sheet's length,
  // which leaves a clean full-width strip at the end that can be kept as an offcut
  function bestFit(sh, w, h, mode){
    let b = null;
    sh.free.forEach(r => [[w, h, false], [h, w, true]].forEach(([pw, ph, rot]) => {
      if(pw > r.w || ph > r.h) return;
      const sc = mode === "bl" ? r.x + pw : Math.min(r.w - pw, r.h - ph);
      const sc2 = mode === "bl" ? r.y + ph : Math.max(r.w - pw, r.h - ph);
      if(!b || sc < b.sc || (sc === b.sc && sc2 < b.sc2)) b = { x:r.x, y:r.y, w:pw, h:ph, rot, sc, sc2 };
    }));
    return b;
  }
  function placeRect(sh, n){
    const out = [];
    sh.free.forEach(f => {
      if(n.x >= f.x + f.w || n.x + n.w <= f.x || n.y >= f.y + f.h || n.y + n.h <= f.y){ out.push(f); return; }
      if(n.x > f.x) out.push({ x:f.x, y:f.y, w:n.x - f.x, h:f.h });
      if(n.x + n.w < f.x + f.w) out.push({ x:n.x + n.w, y:f.y, w:f.x + f.w - n.x - n.w, h:f.h });
      if(n.y > f.y) out.push({ x:f.x, y:f.y, w:f.w, h:n.y - f.y });
      if(n.y + n.h < f.y + f.h) out.push({ x:f.x, y:n.y + n.h, w:f.w, h:f.y + f.h - n.y - n.h });
    });
    sh.free = out.filter((a, i) => !out.some((b, j) => j !== i &&
      a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h && (j < i || a.w !== b.w || a.h !== b.h || a.x !== b.x || a.y !== b.y)));
  }
  function addPiece(sh, p, pos, kerf){
    placeRect(sh, pos);
    sh.placed.push({ label:p.label, x:pos.x, y:pos.y, w:pos.w - kerf, h:pos.h - kerf, rot:!!p.rot !== pos.rot });
  }

  // stock sheet sizes from the settings (size 0 = not used)
  function sheetTypes(){
    return [[S.sheetW, S.sheetH, S.sheetPrice], [S.sheet2W, S.sheet2H, S.sheet2Price]]
      .filter(([w, h]) => w > 0 && h > 0)
      .map(([w, h, p]) => ({ W:Math.max(w, h), H:Math.min(w, h), price:p || 0, name:Math.max(w, h) + "×" + Math.min(w, h) }))
      .filter((t, i, a) => a.findIndex(x => x.name === t.name) === i);
  }

  /* Offcuts kept after cutting: only a strip with the full width or the full length of the sheet (or offcut)
     it comes from. The full-width strip at the end has priority; a narrower strip than S.offMin is not kept. */
  function leftovers(sh, kerf, min){
    if(!sh.placed.length) return [];
    const maxX = Math.max(...sh.placed.map(p => p.x + p.w)), maxY = Math.max(...sh.placed.map(p => p.y + p.h));
    const rw = Math.floor(sh.W - maxX - kerf), bh = Math.floor(sh.H - maxY - kerf);
    if(rw >= min) return [{ x:sh.W - rw, y:0, w:rw, h:sh.H, full:"width" }];
    if(bh >= min) return [{ x:0, y:sh.H - bh, w:sh.W, h:bh, full:"length" }];
    return [];
  }
  const leftArea = sheets => sheets.reduce((a, sh) => a + leftovers(sh, S.kerf, S.offMin).reduce((b, l) => b + l.w * l.h, 0), 0);

  // parts go onto offcuts from the store first; the smallest offcut that fits is used, so big ones stay for big parts
  function useOffcuts(pieces, offcuts, kerf){
    const pool = offcuts.slice().sort((a, b) => a.w * a.h - b.w * b.h)
      .map(o => newSheet({ W:Math.max(o.w, o.h), H:Math.min(o.w, o.h), price:0, name:o.id, offcut:o }, kerf));
    const rest = [];
    pieces.slice().sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w*b.h - a.w*a.h).forEach(p => {
      const w = p.w + kerf, h = p.h + kerf;
      let target = null, pos = null;
      pool.filter(sh => sh.placed.length).forEach(sh => { const b = bestFit(sh, w, h, "bl"); if(b && (!pos || b.sc < pos.sc)){ pos = b; target = sh; } });
      if(!pos) for(const sh of pool){ if(sh.placed.length) continue; const b = bestFit(sh, w, h, "bl"); if(b){ pos = b; target = sh; break; } }
      if(pos) addPiece(target, p, pos, kerf); else rest.push(p);
    });
    return { used:pool.filter(sh => sh.placed.length), rest };
  }

  /* New sheets: tries every sheet size on its own and a mixed fill, with several piece orders and both placement
     modes, then moves each sheet's pieces onto a cheaper size where they fit, and keeps the cheapest plan
     (ties: fewer sheets, then the larger usable offcut). Cost is the price per sheet when every size has one,
     otherwise the sheet area. */
  function packMulti(pieces, types, kerf){
    const priced = types.length > 0 && types.every(t => t.price > 0);
    const cost = t => priced ? t.price : t.W * t.H / 1e6;
    const fitsT = (p, t) => (p.w <= t.W && p.h <= t.H) || (p.h <= t.W && p.w <= t.H);
    const valid = pieces.filter(p => p.w > 0 && p.h > 0);
    const over = valid.filter(p => !types.some(t => fitsT(p, t)));
    const ok = valid.filter(p => types.some(t => fitsT(p, t)));
    const orders = [
      (a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w*b.h - a.w*a.h,
      (a, b) => b.w*b.h - a.w*a.h,
      (a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h) || b.w*b.h - a.w*a.h,
      (a, b) => (b.w + b.h) - (a.w + a.h),
    ];
    const plans = [];
    ["ss", "bl"].forEach(mode => {
      function run(list, choose){
        const sheets = [];
        for(let i = 0; i < list.length; i++){
          const p = list[i], w = p.w + kerf, h = p.h + kerf;
          let target = null, pos = null;
          sheets.forEach(sh => { const b = bestFit(sh, w, h, mode); if(b && (!pos || b.sc < pos.sc)){ pos = b; target = sh; } });
          if(!pos){
            const t = choose(list.slice(i));
            if(!t) return null;
            target = newSheet(t, kerf); sheets.push(target); pos = bestFit(target, w, h, mode);
            if(!pos) return null;
          }
          addPiece(target, p, pos, kerf);
        }
        return sheets;
      }
      const only = t => rest => fitsT(rest[0], t) ? t : (types.find(x => fitsT(rest[0], x)) || null);
      // mixed: open the size whose fresh sheet, greedily filled with what is left, costs least per m² of blanks
      const mixed = rest => {
        let best = null;
        types.filter(t => fitsT(rest[0], t)).forEach(t => {
          const sh = newSheet(t, kerf); let area = 0;
          rest.forEach(p => { const b = bestFit(sh, p.w + kerf, p.h + kerf, mode); if(b){ placeRect(sh, b); area += p.w * p.h; } });
          const score = cost(t) / Math.max(area, 1);
          if(!best || score < best.score) best = { t, score };
        });
        return best && best.t;
      };
      function downgrade(sheets){
        sheets.forEach((sh, i) => {
          types.filter(t => cost(t) < cost(sh.type)).sort((a, b) => cost(a) - cost(b)).some(t => {
            const ns = newSheet(t, kerf);
            const ps = sh.placed.slice().sort((a, b) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w*b.h - a.w*a.h);
            for(const p of ps){ const b = bestFit(ns, p.w + kerf, p.h + kerf, mode); if(!b) return false; addPiece(ns, p, b, kerf); }
            sheets[i] = ns; return true;
          });
        });
        return sheets;
      }
      orders.forEach(o => {
        const list = ok.slice().sort(o);
        types.forEach(t => { const r = run(list, only(t)); if(r) plans.push({ sheets:r, only:t.name }); });
        if(types.length > 1){ const r = run(list, mixed); if(r) plans.push({ sheets:downgrade(r), only:null }); }
      });
    });
    plans.forEach(pl => { pl.cost = pl.sheets.reduce((a, sh) => a + cost(sh.type), 0); pl.left = leftArea(pl.sheets); });
    const better = (a, b) => a.cost < b.cost - 1e-9 ||
      (Math.abs(a.cost - b.cost) < 1e-9 && (a.sheets.length < b.sheets.length || (a.sheets.length === b.sheets.length && a.left > b.left)));
    let best = null;
    plans.forEach(pl => { if(!best || better(pl, best)) best = pl; });
    // the best plan using one size only, for the comparison line
    const singles = types.map(t => {
      let b = null;
      plans.filter(pl => pl.only === t.name && pl.sheets.every(sh => sh.type.name === t.name)).forEach(pl => { if(!b || better(pl, b)) b = pl; });
      return b && { name:t.name, n:b.sheets.length, cost:b.cost };
    }).filter(Boolean);
    const sheets = best ? best.sheets.slice().sort((a, b) => b.W * b.H - a.W * a.H) : [];
    return { sheets, over, priced, cost:best ? best.cost : 0, singles };
  }

  /* ---------- cutting tube bars (first fit decreasing) ---------- */
  function packBars(pieces, stock, kerf){
    const bars = [], over = [];
    pieces.slice().sort((a, b) => b.len - a.len).forEach(p => {
      if(p.len <= 0) return;
      if(p.len > stock){ over.push(p); return; }
      let bar = bars.find(b => b.left >= p.len + (b.cuts.length ? kerf : 0));
      if(!bar){ bar = { cuts:[], left:stock }; bars.push(bar); }
      bar.left -= p.len + (bar.cuts.length ? kerf : 0);
      bar.cuts.push(p);
    });
    return { bars, over };
  }

  /* ---------- print view: the workshop document (materials, per-table cut lists and folds, sheets, tubes) ---------- */
  function recompute(){
    if(!order){ CURRENT = null; PRICING = null; return; }
    const o = order;
    const per = o.tables.map((t, i) => computeTable(t, i));
    const parts = (o.parts || []).map((p, i) => Object.assign({ p }, computePart(p, i)));
    (o.assemblies || []).forEach((a, ai) => asmCutParts(a, ai).forEach((p, j) => parts.push(Object.assign({ p, asm:a, ai, first:j === 0 }, computePart(p, 0)))));
    const sheetPieces = [], tubePieces = [], extraBars = {};   // extraBars: други профили и винкели (не тръбата на краката) — по материал
    let feet = 0;
    per.forEach((r, i) => {
      const q = o.tables[i].qty, tth = o.tables[i].thickness || 1.5;
      feet += q * r.rows.filter(x => x.mat === "Окомплектовка").reduce((a, x) => a + x.qty, 0);   // по колкото крака има (4, 6, + стойките за GN)
      for(let k = 0; k < q; k++){
        r.sheets.forEach(p => sheetPieces.push(Object.assign({ th:tth }, p, { label: q > 1 ? p.label.replace(/^М(\d+)/, "М$1." + (k + 1)) : p.label })));
        r.tubes.forEach(p => tubePieces.push(Object.assign({}, p)));
        r.rows.filter(x => /^Винкел/.test(x.mat)).forEach(x => { for(let j = 0; j < x.qty; j++) (extraBars[x.mat] = extraBars[x.mat] || []).push({ label:"М" + (i + 1) + " " + x.part, len:parseFloat(x.size) }); });   // GN винкели
      }
    });
    (o.cabs || []).forEach((r, i) => {   // шкафове: плот, рафтове и капаци — в общия разкрой; краката — в прътите
      const g = cabGeo(r), q = r.qty, tag = "Ш" + (i + 1);
      feet += 4 * q;
      for(let k = 0; k < q; k++){ const tk = q > 1 ? tag + "." + (k + 1) : tag;
        cabBlanks(g).forEach(b => { for(let j = 0; j < b.qty; j++) sheetPieces.push({ th:1.5, label:tk + " " + b.label, w:b.w, h:b.h }); });
        for(let j = 0; j < 4; j++) tubePieces.push({ label:tk + " крак", len:g.legLen }); }
    });
    parts.forEach(r => {
      const q = r.p.qty;
      for(let k = 0; k < q; k++) r.sheets.forEach(p => sheetPieces.push(Object.assign({}, p, { label: q > 1 ? p.label + "." + (k + 1) : p.label })));
    });

    const s = 30, types = sheetTypes();
    // стелажи, стойки за конвектомат и стойки за тави — от редовете им за рязане: листът — в общия разкрой, профил 30×30 — в прътите на краката,
    // другите профили и винкели — в свои пръти, окомплектовката — към крачетата
    [].concat((o.shelvs || []).map((r, i) => ({ r, tag:"С" + (i + 1), rows:shelvRows(r) })), (o.cstands || []).map((r, i) => ({ r, tag:"К" + (i + 1), rows:cstandRows(r) })),
      (o.racks || []).map((r, i) => ({ r, tag:"Т" + (i + 1), rows:rackRows(r) }))).forEach(({ r, tag, rows }) => {
      const q = Math.max(1, +r.qty || 1);
      for(let k = 0; k < q; k++){ const tk = q > 1 ? tag + "." + (k + 1) : tag;
        rows.forEach(x => { const n = Math.max(0, +x.qty || 0);
          if(/^Лист инокс/.test(x.mat)){ const m = String(x.size).match(/([\d.]+)\s*×\s*([\d.]+)/);
            if(m) for(let j = 0; j < n; j++) sheetPieces.push({ th:1.5, label:tk + " " + x.part, w:+m[1], h:+m[2] }); }
          else if(/^(Профил|Винкел)/.test(x.mat)){ const len = parseFloat(String(x.size));
            if(len > 0) for(let j = 0; j < n; j++){ const pc = { label:tk + " " + x.part, len };
              if(x.mat === "Профил " + s + "×" + s) tubePieces.push(pc); else (extraBars[x.mat] = extraBars[x.mat] || []).push(pc); } }
          else if(x.mat === "Окомплектовка") feet += n; }); }
    });
    const extraPacks = Object.keys(extraBars).map(mat => ({ mat, pieces:extraBars[mat], pack:packBars(extraBars[mat], S.tubeStock, S.kerf) }));
    // offcuts from the store go first; a confirmed order is shown against the store as it was before confirming
    const done = o.cut;
    const stockAll = done ? INV.items.filter(x => !done.added.includes(x.id)).concat(done.used) : INV.items;
    // one nesting per sheet thickness (offcuts of the same thickness; the sheet price is scaled from the 1.5 mm price)
    const ths = [...new Set(sheetPieces.map(p => +p.th || 1.5))].sort((a, b) => a - b);
    if(!ths.length) ths.push(1.5);
    let next = INV.next, k = 0;
    const created = [], allUsed = [], allSheets = [], over = [], groups = [];
    ths.forEach(th => {
      const tt = types.map(t => Object.assign({}, t, { price:(+t.price || 0) * th / 1.5 }));
      const oc = useOffcuts(sheetPieces.filter(p => (+p.th || 1.5) === th), stockAll.filter(x => (+x.th || 1.5) === th), S.kerf);
      const nest = packMulti(oc.rest, tt, S.kerf);
      // usable leftovers of every sheet and offcut, with the serial numbers they get when the cut is confirmed
      oc.used.concat(nest.sheets).forEach(sh => {
        sh.th = th;
        sh.left = leftovers(sh, S.kerf, S.offMin).map(l => {
          const id = done ? (done.added[k++] || "?") : serial(next++);
          const src = sh.type.offcut ? "от фира " + sh.type.offcut.id : "от лист " + sh.W + "×" + sh.H;
          const x = Object.assign({ id, src, th }, l); created.push(x); return x;
        });
      });
      allUsed.push(...oc.used); allSheets.push(...nest.sheets); over.push(...nest.over);
      groups.push({ th, oc, nest, types:tt });
    });
    CURRENT = { used:allUsed.map(sh => sh.type.offcut), created };

    const bars = packBars(tubePieces, S.tubeStock, S.kerf);
    const blankArea = sheetPieces.reduce((a, p) => a + Math.max(0, p.w) * Math.max(0, p.h), 0) / 1e6;
    const tubeM = tubePieces.reduce((a, p) => a + Math.max(0, p.len), 0) / 1000;
    const kgPerM = (s*s - Math.pow(Math.max(0, s - 2*S.tubeWall), 2)) * 0.00793;
    const profKg = mat => { const m = mat.match(/(\d+)×(\d+)/); if(!m) return 0; const a = +m[1], b = +m[2], w = /^Винкел/.test(mat) ? 3 : S.tubeWall;
      return (/^Винкел/.test(mat) ? (a + b - w) * w : a * b - Math.max(0, a - 2 * w) * Math.max(0, b - 2 * w)) * 0.00793; };   // кг/м
    const sheetKg = sheetPieces.reduce((a, p) => a + Math.max(0, p.w) * Math.max(0, p.h) * (+p.th || 1.5), 0) / 1e6 * 7.93,
      tubeKg = tubeM * kgPerM + extraPacks.reduce((a, x) => a + x.pieces.reduce((b, p) => b + p.len, 0) / 1000 * profKg(x.mat), 0);
    const nTables = o.tables.reduce((a, t) => a + t.qty, 0), nParts = parts.reduce((a, r) => a + r.p.qty, 0);

    /* ---- price of the order ----
       Cost (себестойност) = materials + labour, from the same formula as the client price:
         materials: each table as if cut from NEW whole sheets (pSheets — the offcut is not taken off), a designer part by
         its area (€/м²), tube by length, leg caps; labour: welds + bends. The cutting plan itself still uses the offcuts.
       Client price = materials × (1 + markupPct) + labour (welds + bends, not marked up).
       The whole sheets to buy are shown apart: what is left of them goes to the offcut store. */
    let matOurs = 0, tubeOurs = 0, weldOurs = 0, bendOurs = 0, capsOurs = 0;
    o.tables.forEach(t => { const pp = priceParts(t), q = t.qty;
      matOurs += (pp.mat + pp.buy) * q; tubeOurs += pp.tube * q; weldOurs += pp.weld * q; bendOurs += pp.bend * q; capsOurs += pp.caps * q; });
    parts.forEach(r => { matOurs += Math.max(0, r.g.area) / 1e6 * PRICE.sheetM2 * (r.p.th / 1.5) * r.p.qty; bendOurs += r.g.bends * PRICE.bend * r.p.qty; });
    (o.racks || []).forEach(r => { const rp = rackParts(r); tubeOurs += rp.mat * r.qty; weldOurs += rp.weld * r.qty; });   // стойки за тави: профилите + заварките
    (o.cstands || []).forEach(r => { const cp = cstandClient(r); tubeOurs += cp.mat * r.qty; weldOurs += cp.lab * r.qty; });   // стойки за конвектомат: материали + труд
    (o.shelvs || []).forEach(r => { const cp = shelvClient(r); tubeOurs += cp.mat * r.qty; weldOurs += cp.lab * r.qty; });   // стелажи
    (o.cabs || []).forEach(r => { const cp = cabClient(r); tubeOurs += cp.mat * r.qty; weldOurs += cp.lab * r.qty; });   // шкафове
    (o.assemblies || []).forEach(a => { weldOurs += asmJoints(a).filter(j => j.on).reduce((s2, j) => s2 + j.cm * (+S.weldPerCm || 0), 0) * a.qty; });
    const costMaterials = matOurs + tubeOurs;
    const costTotal = costMaterials + weldOurs + bendOurs + capsOurs;
    const buySheets = allSheets.reduce((a, sh) => a + (+sh.type.price || 0), 0), buyTube = bars.bars.length * (+S.tubePrice || 0);
    PRICING = { client:orderClientPrice(o), costMaterials, weld:weldOurs, bend:bendOurs, caps:capsOurs, costTotal,
                buy:buySheets + buyTube, buySheets:allSheets.length, buyBars:bars.bars.length };

    // head: who and what
    const cr = fmtDT(o.created);
    let h = '<div class="card"><h2>' + esc(o.serial ? "Поръчка " + orderSerial(o.serial) : "Поръчка — чака потвърждение на разкроя") + '</h2>' +
      '<div class="printsum">Клиент: <b>' + esc(o.name || "—") + '</b> · Телефон: <b>' + esc(o.phone || "—") + '</b>' +
        (promoOf(o.promo) ? ' · Промокод: <b>' + esc(promoOf(o.promo).code) + ' (−' + promoOf(o.promo).pct + '%)</b>' : '') +
        (nTables ? ' · Маси: <b>' + nTables + '</b>' : '') + (nParts ? ' · Детайли: <b>' + nParts + '</b>' : '') + ((o.racks || []).length ? ' · Стойки за тави: <b>' + o.racks.reduce((a, r) => a + r.qty, 0) + '</b>' : '') +
        ((o.cstands || []).length ? ' · Стойки за конвектомат: <b>' + o.cstands.reduce((a, r) => a + r.qty, 0) + '</b>' : '') +
        ((o.shelvs || []).length ? ' · Стелажи: <b>' + o.shelvs.reduce((a, r) => a + r.qty, 0) + '</b>' : '') +
        ((o.cabs || []).length ? ' · Шкафове: <b>' + o.cabs.reduce((a, r) => a + r.qty, 0) + '</b>' : '') +
        (deliveryText(o.delivery) ? '<br>Доставка: <b>' + esc(deliveryText(o.delivery)) + '</b>' : '') +
        (orderKg(o) ? '<br>Тегло (за товарителницата): <b>≈ ' + orderKg(o) + ' кг</b> — ' + orderItemsKg(o).map(x => esc(x.label.toLowerCase()) + ' ' + x.kg + ' кг' + (x.qty > 1 ? ' × ' + x.qty : '')).join(', ') : '') + '</div>' +
      '<div class="muted" style="margin-top:4px">' + esc(o.source ? "Файл: " + o.source : "Ръчно въведена поръчка") + (cr ? " · създадена от клиента " + esc(cr) : "") + '</div></div>';

    // the document has two parts for two people: 1) drawings with the sizes (assembly), 2) cutting and bending
    const hHead = h; let hDraw = ''; h = '';
    // materials for the whole order
    const cnt = k => (o[k] || []).reduce((a, r) => a + (+r.qty || 1), 0), nCabs = cnt("cabs"), nShelvs = cnt("shelvs"), nRacks = cnt("racks"), nCst = cnt("cstands");
    const what = [nTables ? nTables + (nTables === 1 ? ' маса' : ' маси') : '', nCabs ? nCabs + (nCabs === 1 ? ' шкаф' : ' шкафа') : '', nShelvs ? nShelvs + (nShelvs === 1 ? ' стелаж' : ' стелажа') : '',
      nRacks ? nRacks + (nRacks === 1 ? ' стойка за тави' : ' стойки за тави') : '', nCst ? nCst + (nCst === 1 ? ' стойка за конвектомат' : ' стойки за конвектомат') : '',
      nParts ? nParts + (nParts === 1 ? ' детайл' : ' детайла') : ''].filter(Boolean).join(', ') || 'празна';
    h += '<div class="card summary"><h2>Материали за цялата поръчка (' + what + ')</h2><div class="totals">';
    if(allUsed.length) h += tot("Фира от склада", allUsed.length + " бр.", allUsed.map(sh => sh.type.offcut.id + " (" + lw(sh.type.offcut) + (sh.th !== 1.5 ? ", " + sh.th + " мм" : "") + ")").join(", "));
    groups.forEach(gr => {
      gr.types.forEach(t => {
        const used = gr.nest.sheets.filter(sh => sh.type.name === t.name);
        if(!used.length) return;
        const util = used.reduce((a, sh) => a + sh.placed.reduce((b, p) => b + p.w * p.h, 0), 0) / (used.length * t.W * t.H);
        h += tot("Нови листове " + t.name + " мм, " + gr.th + " мм", used.length + " бр.", "използване " + Math.round(util * 100) + "%" + (gr.th !== 1.5 ? " · цена ≈ " + eur2(t.price) + "/бр. (от цената за 1.5 мм)" : ""));
      });
    });
    if(!allSheets.length) h += tot("Нови листове", "0 бр.", allUsed.length ? "всичко е от фира" : "няма детайли от лист");
    h += tot("Нова фира за склада", created.length + " бр.", created.length ? created.map(c => c.id + " (" + lw(c) + ")").join(", ") : "няма годни остатъци") +
      (tubePieces.length ? tot("Тръба " + s + "×" + s + " (пръти по " + fmt(S.tubeStock / 1000) + " м)", bars.bars.length + " бр.", "общо " + tubeM.toFixed(2) + " м" + (nTables + nCabs && !(nShelvs + nCst + nRacks) ? " — само крака" : "")) +
        '' : '') + extraPacks.map(x => tot(x.mat + " (пръти по " + fmt(S.tubeStock / 1000) + " м)", x.pack.bars.length + " бр.", "общо " + (x.pieces.reduce((a, p) => a + p.len, 0) / 1000).toFixed(2) + " м")).join("") +
      (feet ? tot(S.feet || nCabs || nCst ? "Регулируеми крачета / тапи" : "Тапи за краката", feet + " бр.", nShelvs + nCst + nRacks + nCabs ? "по изделията" : "по 4 на маса") : '') +
      tot("Тегло на изделията", "≈ " + orderKg(o) + " кг", "за товарителницата — лист " + Math.round(sheetKg) + " кг" + (tubeKg ? " + профили " + Math.round(tubeKg) + " кг" : "")) +
      '</div>';
    groups.forEach(gr => {
      const nest = gr.nest, money = v => nest.priced ? "€ " + v.toFixed(2) : v.toFixed(2) + " м²";
      if(nest.sheets.length && gr.types.length > 1){
        h += '<div class="compare"><b>Нови листове' + (groups.length > 1 ? ' ' + gr.th + ' мм' : '') + ' — ' + (nest.priced ? 'цена' : 'площ') + ':</b> избрано ' + nest.sheets.length + ' бр., ' + money(nest.cost) +
          nest.singles.map(x => ' · само ' + x.name + ': ' + x.n + ' бр., ' + money(x.cost)).join("") +
          (nest.priced ? '' : '<br><span class="muted">Въведете цените на листовете в настройките, за да се сравнява по цена вместо по площ.</span>') + '</div>';
      }
    });
    if(over.length) h += '<div class="warnbox">⚠ Не се събират на нито един лист (нужна е снадка или по-голям лист): ' +
      over.map(p => esc(p.label) + ' ' + fmt(p.w) + '×' + fmt(p.h)).join(", ") + '</div>';
    if(bars.over.length) h += '<div class="warnbox">⚠ По-дълги от прът ' + S.tubeStock + ' мм: ' +
      bars.over.map(p => esc(p.label) + ' ' + fmt(p.len)).join(", ") + '</div>';
    h += '</div>';

    // one card per table: what it is, what to cut, how to fold
    per.forEach((r, i) => {
      const t = o.tables[i], q = t.qty;
      const tv = tableViews(t, true);
      // като офертата: заглавие с размерите, 3D вляво и кратък списък вдясно (само ключовите размери:
      // от ръба на плота до външната страна на краката; височините — от пода), отдолу изгледите отпред и отстрани
      const g0 = r.geo, mm = v => fmt(v) + ' мм', li = v => '<li>' + v + '</li>';
      const sides = Math.abs(g0.sideL - g0.sideR) < 0.05 ? mm(g0.sideL) : 'отляво ' + fmt(g0.sideL) + ' / отдясно ' + mm(g0.sideR);
      hDraw += '<div class="card tdraw"><h2>' + (i + 1) + '. ' + (g0.gnAngle ? 'Маса със стелаж за GN 1/1' : isSink(t) ? 'Маса с мивка' : 'Маса') + ' — ' + t.L + ' × ' + t.D + ' × ' + t.H + ' мм' + (q > 1 ? ' · ' + q + ' бр.' : '') + '</h2>' +
        '<div class="drawgrid"><div class="draw3d">' + table3dSvg(t) + '</div><ul class="tspec">' +
          li('Задни крака от ръба: <b>' + mm(g0.back) + '</b>') +
          li('Предни крака от ръба: <b>' + mm(g0.front) + '</b>') +
          li('Крака отстрани от ръба: <b>' + sides + '</b>') +
          li(t.baseOn ? 'Долен плот на <b>' + mm(t.baseH) + '</b> от пода' : 'Без долен плот') +
          (t.midOn ? li('Втори плот на <b>' + (+t.midH > 0 ? '' : '≈ ') + mm(mid2H(t)) + '</b> от пода') : '') +
          li(t.splashOn ? 'Борд <b>' + mm(t.splashH) + '</b>' + (g0.hem ? ' + подгъвка ' + g0.hem + ' мм' : '') : 'Без борд') +
          (g0.legs6 ? li('6 крака: средните на <b>' + mm(g0.shL) + '</b> от ' + (g0.right ? 'десните' : 'левите')) : '') +
          (g0.rails ? li('Профили долу на <b>' + mm(g0.railH) + '</b> от пода') : '') +
          (g0.gnAngle ? li('Стелаж за GN 1/1: <b>' + g0.gnLevels + ' нива</b> през ' + g0.gnPitch + ' мм') : '') +
          LEG_KEYS.map((k, j) => +t[k] > 0 ? li('Крак ' + LEG_NAMES[j] + ': <b>' + mm(g0.legs[j]) + '</b>') : '').join('') +
          (g0.frame ? li('<b>Рамка от профил</b>, плотовете — тави отгоре') : '') +
          li('Тегло ≈ <b>' + kgR(tableKgOf(t, r)) + ' кг</b>' + (q > 1 ? '/бр.' : '')) +
          (t.notes.trim() ? '<li class="tnote"><b>Бележка:</b> ' + esc(t.notes) + '</li>' : '') +
        '</ul></div>' +
        r.warns.map(w => '<div class="warnbox">⚠ ' + esc(w) + '</div>').join("") +
        '<div class="drawgrid tviews"><div class="dfront">' + tv.front + '</div><div class="dside">' + tv.side + '</div></div></div>';
      h += '<div class="card tcut"><h2>Маса ' + (i + 1) + ' — разкрой и сгъвки' + (q > 1 ? ' (' + q + ' бр. еднакви)' : '') + '</h2>' +
        '<div class="printsum"><b>' + t.L + ' × ' + t.D + ' × ' + t.H + ' мм</b> · брой: <b>' + q + '</b>' + (r.geo.frame ? ' · рамка от профил, плотовете — тави отгоре' : '') + '</div>' +
        '<h3>Детайли за рязане' + (q > 1 ? ' — за ' + q + ' маси' : '') + '</h3><div class="tw"><table class="cut"><thead><tr>' +
        '<th>Детайл</th><th>Материал</th><th>Размер за рязане (мм)</th><th>Бр.</th></tr></thead><tbody>' +
        r.rows.map(x => '<tr class="' + x.kind + '"><td>' + esc(x.part) + '</td><td>' + esc(x.mat) + '</td><td class="size">' + esc(x.size) +
          '</td><td class="q">' + (x.qty * q) + '</td></tr>').join("") +
        '</tbody></table></div>' +
        '<h3>Схема на огъванията</h3><div class="schemes">' + r.schemes.map(foldSvg).join("") + '</div></div>';
    });

    // one card per designed part: blank, bends from the edge, scheme
    parts.forEach((r, i) => {
      const p = r.p, q = p.qty;
      if(r.first) hDraw += asmCard(r.asm, r.ai);
      if(!r.asm) hDraw += '<div class="card tdraw"><h2>' + esc(r.tag + " · " + p.name) + (q > 1 ? ' — ' + q + ' бр. еднакви' : '') + '</h2><div class="printsum">' +
        '<b>' + fmt(p.L) + ' × ' + fmt(p.W) + ' мм</b> · лист ' + p.th + ' мм · ' + (PART_EDGES.filter(([e]) => r.g.ch[e].segs.length).map(([e, name]) => name + ': ' + profileTxt(r.g.ch[e])).join(" · ") || "плосък") +
        ' · брой: <b>' + q + '</b>' + kgSum(r.g.kg, q) + (p.notes.trim() ? '<br><b>Бележка:</b> ' + esc(p.notes) : '') + '</div><div class="rdy3d">' + partPrintSvg(p, r.g) + '</div></div>';
      h += '<div class="card"><h2>' + esc(r.tag + " · " + p.name) + (q > 1 ? ' — ' + q + ' бр.' : '') + '</h2><div class="printsum">' +
        '<b>дъно ' + fmt(p.L) + ' × ' + fmt(p.W) + ' мм</b> · лист ' + p.th + ' мм · брой: <b>' + q + '</b> · огъвания: ' + r.g.bends + ' · тегло ≈ ' + r.g.kg.toFixed(1) + ' кг/бр.' +
        (p.notes.trim() ? '<br><b>Бележка:</b> ' + esc(p.notes) : '') + '</div>' +
        r.warns.map(w => '<div class="warnbox">⚠ ' + esc(w) + '</div>').join("") +
        '<h3>Детайл за рязане' + (q > 1 ? ' — ' + q + ' бр.' : '') + '</h3><div class="tw"><table class="cut"><thead><tr>' +
        '<th>Детайл</th><th>Материал</th><th>Размер за рязане (мм)</th><th>Бр.</th></tr></thead><tbody>' +
        r.rows.map(x => '<tr class="' + x.kind + '"><td>' + esc(x.part) + '</td><td>' + esc(x.mat) + '</td><td class="size">' + esc(x.size) +
          '</td><td class="q">' + (x.qty * q) + '</td></tr>').join("") + '</tbody></table></div>' +
        (r.bendRows.length ? '<h3>Огъвания — линии от ръба на заготовката (мм)</h3><div class="tw"><table class="cut bends"><thead><tr><th>Страна</th><th>Профил (външни размери)</th><th>Линии на огъване от ръба</th></tr></thead><tbody>' +
          r.bendRows.map(b => '<tr><td>' + esc(b.side) + '</td><td>' + esc(b.profile) + '</td><td class="size">' + esc(b.lines) + '</td></tr>').join("") + '</tbody></table></div>' : '') +
        '<h3>Схема</h3><div class="schemes">' + partSvg(p, r.g) + '</div></div>';
    });

    // стойки за тави: чертеж (част 1) и разкрой на профилите (част 2)
    (o.racks || []).forEach((r, i) => {
      const g = rackGeo(r), v = rackViews(r), rows = rackRows(r), tag = "Стойка за тави" + ((o.racks.length > 1) ? " " + (i + 1) : "");
      hDraw += '<div class="card tdraw"><h2>' + tag + (r.qty > 1 ? ' — ' + r.qty + ' бр. еднакви' : '') + '</h2><div class="printsum">Основа <b>' + g.W + ' × ' + g.D + ' мм</b> от профил ' + g.bw + '×' + g.bh +
        ' (със среден профил) · ' + g.n + ' прага от профил ' + g.t + '×' + g.t + ' — ' + RACK_SHAPE[g.shape] + ', височина ' + fmt(g.H) + ' мм · между праговете ' + fmt(g.pitch) + ' мм по осите (светло ' + fmt(g.gap) + ' мм) · брой: <b>' + r.qty + '</b>' + kgSum(rackKgOf(rackParts(r)), r.qty) + '</div>' +
        '<div class="rdy3d">' + rackSvg(r) + '</div><div class="rdyviews">' + v.front + v.side + '</div></div>';
      h += '<div class="card tcut"><h2>' + tag + ' — разкрой' + (r.qty > 1 ? ' (' + r.qty + ' бр. еднакви)' : '') + '</h2>' +
        '<h3>Детайли за рязане' + (r.qty > 1 ? ' — за ' + r.qty + ' бр.' : '') + '</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
        rows.map(x => '<tr><td>' + esc(x.part) + '</td><td>' + esc(x.mat) + '</td><td class="size">' + esc(x.size) + '</td><td class="q">' + (x.qty * r.qty) + '</td><td>' + esc(x.note) + '</td></tr>').join("") +
        '</tbody></table></div></div>';
    });

    // стелажи: чертеж (част 1) и разкрой (част 2) — листовете за всички бройки
    (o.shelvs || []).forEach((r, i) => {
      const g = shelvGeo(r), v = shelvViews(r), rows = shelvRows(r), tag = svName(g) + (o.shelvs.length > 1 ? " " + (i + 1) : "");
      hDraw += '<div class="card tdraw"><h2>' + tag + (r.qty > 1 ? ' — ' + r.qty + ' бр. еднакви' : '') + '</h2><div class="printsum"><b>' + g.L + ' × ' + g.D + (g.wall ? '' : ' × ' + g.H) + ' мм</b> · ' + shelvLegsTxt(g) + ' ' + g.pr + '×' + g.pr + ' · ' +
        (g.wall ? 'тава с кант ' + g.e + ' мм отпред и борд ' + g.splash + ' мм отзад (права ламарина), краищата отворени' : g.n + (g.whole ? ' цели рафта — на ' : ' рафта от по 2 половинки — на ') + g.tops.map(y => fmt(y)).join(", ") + ' мм' + (g.over ? ' от масата' : '')) + ' · брой: <b>' + r.qty + '</b>' + kgSum(shelvKgOf(g), r.qty) + '</div><div class="rdy3d">' + shelvSvg(r) + '</div>' + (g.wall ? '' : '<div class="rdyviews">' + v.front + v.side + '</div>') + '</div>';
      h += '<div class="card tcut"><h2>' + tag + ' — разкрой' + (r.qty > 1 ? ' (' + r.qty + ' бр. еднакви)' : '') + '</h2>' +
        g.groups.map(q => { const sh = shelvSheets(q.bw, q.bh, q.n * r.qty);
          return '<div class="printsum">' + (g.over ? q.name + ' — л' : 'Л') + 'истове ' + sh.W + ' × ' + sh.H + ' мм: <b>' + sh.sheets + '</b> (по ' + sh.per + (g.over ? ' бр.' : g.whole ? ' рафта' : ' половинки') + ' на лист, използване ' + Math.round(sh.util * 100) + '%) — за ' + r.qty + ' бр.</div>'; }).join("") +
        '<h3>Детайли за рязане' + (r.qty > 1 ? ' — за ' + r.qty + ' бр.' : '') + '</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
        rows.map(x => '<tr><td>' + esc(x.part) + '</td><td>' + esc(x.mat) + '</td><td class="size">' + esc(x.size) + '</td><td class="q">' + (x.qty * r.qty) + '</td><td>' + esc(x.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        (g.wall ? '' : '<h3>Схема на огъванията</h3><div class="schemes">' + g.groups.map(q => foldSvg({ title:q.name, qty:q.n * r.qty, plateL:q.plateL, plateD:q.plateD, E:g.e, R:g.r, backUp:false, splashH:0, hem:0, hemFront:false,
          backFlat:g.f, leg:q.leg, blankW:q.bw, blankD:q.bh, cut:PRICE.shelfCut })).join("") + '</div>') + '</div>';
    });
    // шкафове: чертеж (част 1) и разкрой (част 2)
    (o.cabs || []).forEach((r, i) => {
      const g = cabGeo(r), v = cabViews(r), rows = cabRows(r), tag = "Шкаф" + (o.cabs.length > 1 ? " " + (i + 1) : "");
      hDraw += '<div class="card tdraw"><h2>' + tag + ' — ' + esc(cabOpenTxt(g)) + (r.qty > 1 ? ' — ' + r.qty + ' бр. еднакви' : '') + '</h2><div class="printsum"><b>' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм</b> · като маса, 4 крака 30×30 · ' + cabShelvesTxt(g) + ' · ' + (g.closed.length ? 'капаци: ' + g.closed.map(f => CAB_FACE_TXT[f]).join(", ") : 'без капаци') + ' · брой: <b>' + r.qty + '</b>' + kgSum(cabKgOf(g), r.qty) + '</div>' +
        '<div class="rdy3d">' + cabSvg(r) + '</div><div class="rdyviews">' + v.front + v.side + '</div></div>';
      h += '<div class="card tcut"><h2>' + tag + ' — разкрой' + (r.qty > 1 ? ' (' + r.qty + ' бр. еднакви)' : '') + '</h2>' +
        '<h3>Детайли за рязане' + (r.qty > 1 ? ' — за ' + r.qty + ' бр.' : '') + '</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
        rows.map(x => '<tr><td>' + esc(x.part) + '</td><td>' + esc(x.mat) + '</td><td class="size">' + esc(x.size) + '</td><td class="q">' + (x.qty * r.qty) + '</td><td>' + esc(x.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        '<h3>Схеми на огъванията</h3><div class="schemes">' + cabFolds(g, r.qty) + '</div></div>';
    });
    // стойки за конвектомат: чертеж (част 1) и разкрой (част 2)
    (o.cstands || []).forEach((r, i) => {
      const g = cstandGeo(r), v = cstandViews(r), rows = cstandRows(r), tag = "Стойка за конвектомат" + (o.cstands.length > 1 ? " " + (i + 1) : "");
      hDraw += '<div class="card tdraw"><h2>' + tag + (r.qty > 1 ? ' — ' + r.qty + ' бр. еднакви' : '') + '</h2><div class="printsum"><b>' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм</b> · ' +
        (g.open ? 'отворена рамка с пера' : 'плот — тава 1.5 мм (кант ' + g.e + (g.r ? ' + ' + g.r : '') + ' мм) върху рамката') + ', профил ' + g.pr + '×' + g.pr + ' · ' + (g.nSec === 2 ? '2 отделения' : '1 отделение (' + (g.sideR ? 'отдясно' : 'отляво') + ')') +
        ' за GN 1/1 по ' + fmt(g.secReal) + ' мм · ' + g.lv + ' нива през ' + fmt(g.pitch) + ' мм · долна спънка на ' + fmt(g.railH) + ' мм · брой: <b>' + r.qty + '</b>' + kgSum(cstandKgOf(g), r.qty) + '</div>' +
        '<div class="rdy3d">' + cstandSvg(r) + '</div><div class="rdyviews">' + v.front + v.side + '</div></div>';
      h += '<div class="card tcut"><h2>' + tag + ' — разкрой' + (r.qty > 1 ? ' (' + r.qty + ' бр. еднакви)' : '') + '</h2>' +
        '<h3>Детайли за рязане' + (r.qty > 1 ? ' — за ' + r.qty + ' бр.' : '') + '</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
        rows.map(x => '<tr><td>' + esc(x.part) + '</td><td>' + esc(x.mat) + '</td><td class="size">' + esc(x.size) + '</td><td class="q">' + (x.qty * r.qty) + '</td><td>' + esc(x.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        (g.open ? '' : '<h3>Схема на огъванията — плот (тава)</h3><div class="schemes">' + foldSvg(cstandFold(g, r.qty)) + '</div>') + '</div>';
    });

    if(allUsed.length || allSheets.length){
      const thTxt = sh => sh.th !== 1.5 ? " · " + sh.th + " мм" : "";
      h += '<div class="card sheetscard"><h2>Разкрой на листовете</h2><div class="muted">Ориентировъчно разположение на заготовките (с ' + S.kerf +
        ' мм за рязане между тях). ↻ = завъртяна. Зелено = нова фира за склада.</div><div class="sheets" style="margin-top:10px">' +
        allUsed.map(sh => sheetSvg(sh, "Фира " + sh.type.offcut.id + thTxt(sh))).join("") +
        allSheets.map((sh, i) => sheetSvg(sh, "Лист " + (i + 1) + thTxt(sh))).join("") + '</div></div>';
    }
    const barsHtml = list => list.map((b, i) => '<div class="bar"><div class="lbl">Прът ' + (i + 1) + ': ' +
          b.cuts.map(c => fmt(c.len)).join(" + ") + ' · остатък ' + fmt(b.left) + ' мм</div><div class="track">' +
          b.cuts.map(c => '<div class="seg" style="flex:0 0 ' + (c.len / S.tubeStock * 100) + '%" title="' + esc(c.label + ' ' + fmt(c.len)) + '">' + fmt(c.len) + '</div>').join("") +
          '</div></div>').join("");
    if(bars.bars.length || extraPacks.length){
      h += '<div class="card"><h2>Рязане на тръбите' + (extraPacks.length ? ' и профилите' : '') + '</h2><div class="muted">Пръти по ' + S.tubeStock + ' мм, ' + S.kerf + ' мм загуба на рез.</div>' +
        (bars.bars.length ? (extraPacks.length ? '<h3>Тръба ' + s + '×' + s + '</h3>' : '') + barsHtml(bars.bars) : '') +
        extraPacks.map(x => '<h3>' + esc(x.mat) + '</h3>' + barsHtml(x.pack.bars) + (x.pack.over.length ? '<div class="warnbox">⚠ По-дълги от прът: ' + x.pack.over.map(c => esc(c.label) + ' ' + fmt(c.len)).join(", ") + '</div>' : '')).join("") + '</div>';
    }
    $("printView").innerHTML = hHead +
      (hDraw ? '<div class="docpart"><h2 class="parthead">1. Чертежи с размерите — за сглобяване</h2>' + hDraw + '</div>' : '') +
      '<div class="docpart docpart2"><h2 class="parthead">' + (hDraw ? '2. ' : '') + 'Разкрой и сгъвки — за рязане и огъване</h2>' + h + '</div>';
    renderOffer(o, per);
    renderBar();
  }
  /* ---------- оферта за клиента: артикулите, чертеж и цена на всеки, общо; с промокод — и отстъпката (по избор) ---------- */
  function offerItems(o, per){
    const items = [], kgs = orderItemsKg(o), one = (k, r) => (priceFor({ [k]:[r] }) || { total:0 }).total;
    (o.tables || []).forEach((t, i) => { const g = (per[i] || computeTable(t, i)).geo, q = t.qty, ext = sinkExtOf(t);
      const spec = [];
      if(isSink(t)) spec.push("Мивка: готов модул " + PRICE.sinkL + " × " + PRICE.sinkD + " мм, коритото " + (t.sink === "left" ? "вляво" : "вдясно") + (ext ? " + удължение " + ext + (t.D !== PRICE.sinkD ? " × " + t.D : "") + " мм " + (t.sinkExtSide === "left" ? "отляво" : "отдясно") : ""));
      spec.push("Инокс " + (t.thickness || 1.5) + " мм, крака от профил " + t.legProfile + "×" + t.legProfile + " мм" + (g.legs6 ? " — 6 крака" : ""));
      const ssT = spTxt(t);
      spec.push(t.splashOn ? "Борд отзад " + t.splashH + " мм" + (g.hem ? " с подгъвка " + g.hem + " мм " + (g.hemDir === "front" ? "напред" : "назад (към стената)") : " (ламарина нагоре)") + (spSide(t) ? " + борд " + ssT + " (сгънат от плота" + (g.sHem ? ", същата подгъвка" : "") + ")" : "")
        : spSide(t) ? "Борд " + ssT + " " + t.splashH + " мм (сгънат от плота)" + (g.sHem ? " с подгъвка " + g.sHem + " мм назад" : " — ламарина нагоре") + ", без заден борд" : "Без борд");
      if(t.baseOn) spec.push("Долен плот на " + t.baseH + " мм от пода" + (g.legs6 ? " (в " + (g.right ? "дясната" : "лявата") + " част)" : ""));
      if(t.midOn) spec.push("Втори плот на " + mid2H(t) + " мм от пода");
      if(g.gnAngle) spec.push("Стелаж за тави GN 1/1: " + g.gnLevels + " нива през " + g.gnPitch + " мм");
      if(g.rails && !t.baseOn) spec.push("Рамка от профил долу");
      if(!isSink(t)) spec.push("Разстояние между краката (външно): " + fmt(g.full) + " × " + fmt(g.span) + " мм");
      if(+t.legBack >= 90 || (t.splashOn && +t.splashBack > 0) || +t.sideL > 0 || +t.sideR > 0) spec.push("Краката са навътре от края на масата (с подгъвката на борда)" + [["отзад", g.backOut], ["отляво", +t.sideL > 0 ? g.sideLOut : 0], ["отдясно", +t.sideR > 0 ? g.sideROut : 0]].filter(x => x[1] >= 50).map(x => " " + x[0] + " " + fmt(x[1]) + " мм").join(","));
      const sum = one("tables", t), sinkPart = isSink(t) ? (+PRICE.sinkTop || 0) * q : 0;
      if(sinkPart) spec.push("\u0001В цената: мивка (готов модул) " + eur2(sinkPart / q) + " + маса без мивката " + eur2((sum - sinkPart) / q) + (q > 1 ? " (на брой)" : ""));
      items.push({ name:isSink(t) ? "Маса с мивка" : g.gnAngle ? "Маса със стелаж за GN 1/1" : "Маса", size:t.L + " × " + t.D + " × " + t.H, qty:q, sum, sinkPart, spec, svg:table3dSvg(t) }); });
    (o.cabs || []).forEach((r, i, l) => { const g = cabGeo(r);
      items.push({ name:"Шкаф", size:g.L + " × " + g.D + " × " + g.H, qty:r.qty, sum:one("cabs", r), spec:["Инокс, долен рафт на " + r.baseH + " мм" + (+r.shelves ? ", средни рафтове: " + r.shelves : "")], svg:cabSvg(r) }); });
    (o.shelvs || []).forEach((r, i, l) => { const g = shelvGeo(r);
      if(g.wall){ items.push({ name:"Стенен рафт", size:g.L + " × " + g.D, qty:r.qty, sum:one("shelvs", r), spec:["Инокс 1.5 мм, кант " + g.e + " мм отпред, борд " + g.splash + " мм отзад", g.nLegs + " конзоли „Г“ от профил " + g.pr + "×" + g.pr + " мм — монтират се на стената"], svg:shelvSvg(r) }); return; }
      items.push({ name:svName(g), size:g.L + " × " + g.D + " × " + g.H, qty:r.qty, sum:one("shelvs", r),
        spec:["Инокс 1.5 мм, " + g.nLegs + " крака от профил " + g.pr + "×" + g.pr + " мм" + (g.over ? " (на " + fmt(g.inset) + " мм от ръбовете)" : g.legs2 ? " (отзад, до стената)" : g.whole ? " (в ъглите)" : ""),
              g.over ? g.n + (g.n === 1 ? " ниво" : " нива") + " на " + g.tops.map(y => fmt(y)).join(" / ") + " мм от масата" : g.n + (g.whole ? " цели рафта" : " рафта") + " на " + g.tops.map(y => fmt(y)).join(" / ") + " мм от пода"], svg:shelvSvg(r) }); });
    (o.cstands || []).forEach((r, i, l) => { const g = cstandGeo(r);
      items.push({ name:"Стойка за конвектомат", size:g.L + " × " + g.D + " × " + g.H, qty:r.qty, sum:one("cstands", r), spec:["Инокс, " + (+r.sections === 1 ? "1 отделение" : "2 отделения") + " за тави GN 1/1"], svg:cstandSvg(r) }); });
    (o.racks || []).forEach((r, i, l) => { const g = rackGeo(r);
      items.push({ name:"Стойка за тави", size:g.W + " × " + g.D, qty:r.qty, sum:one("racks", r), spec:["Инокс, " + g.n + " прага"], svg:rackSvg(r) }); });
    (o.parts || []).forEach(p => { const g = partGeo(p), prof = PART_EDGES.filter(([e]) => g.ch[e].segs.length).map(([e, n]) => n + ": " + profileTxt(g.ch[e]));
      items.push({ name:p.name || "Детайл", size:fmt(p.L) + " × " + fmt(p.W), qty:p.qty, sum:partPrice(p), spec:["Инокс " + p.th + " мм" + (prof.length ? "; кантове — " + prof.join("; ") : "")], svg:partPrintSvg(p, g) }); });
    (o.assemblies || []).forEach(a => { if(!a.items.length) return; const r = asmSvg(a, { yaw:-0.55, pitch:0.62 }, { VW:720, VH:380 });
      items.push({ name:a.name || "Елемент", size:r.size.map(v => fmt(v)).join(" × "), qty:a.qty, sum:asmPrice(a), spec:["Заварен елемент от " + a.items.length + " детайла"], svg:'<svg viewBox="0 0 ' + r.VW + ' ' + r.VH + '" xmlns="http://www.w3.org/2000/svg">' + r.svg + '</svg>' }); });
    items.forEach((it, i) => { it.kg = kgs[i] ? kgs[i].kg : 0; });
    return items;
  }
  let OFFER_NP = false;   // офертата само като скици — без цените
  let OFFER_DISC = true;  // при промокод — отстъпката и крайната цена под „Общо“
  function renderOffer(o, per){
    const host = $("offerView"); if(!host) return;
    let items; try{ items = offerItems(o, per); }catch(e){ host.innerHTML = '<div class="card warnbox">Офертата не може да се направи: ' + esc(e.message) + '</div>'; return; }
    const total = items.reduce((a, x) => a + x.sum, 0), kg = items.reduce((a, x) => a + x.kg * x.qty, 0), pc = promoOf(o.promo), disc = pc ? total * pc.pct / 100 : 0;
    const d = new Date(), date = String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
    const who = [o.name ? "Клиент: <b>" + esc(o.name) + "</b>" : "", o.phone ? "Телефон: " + esc(o.phone) : ""].filter(Boolean).join(" · ");
    host.innerHTML = '<div class="card noprint"><button class="btn primary" type="button" id="offerPrint">🖨 Печат / запази като PDF</button> <label class="chk" style="display:inline-flex;margin-left:12px"><input type="checkbox" id="offerNP"' + (OFFER_NP ? ' checked' : '') + '> Само скици — без цените</label> ' + (pc ? '<label class="chk" style="display:inline-flex;margin-left:12px"><input type="checkbox" id="offerDisc"' + (OFFER_DISC ? ' checked' : '') + '> С отстъпката ' + pc.pct + '% (промокод ' + esc(pc.code) + ')</label>' : '<span class="muted">Без промокод — цените са без отстъпка.</span>') + '</div>' +
      '<div class="offer' + (OFFER_NP ? ' noprice' : '') + (pc && !OFFER_DISC ? ' nodisc' : '') + '"><div class="card ofhead"><div class="ofbrand">KONVEKTOMAT.STORE</div><div class="ofsub">Цветих 7 ООД · konvektomat.store · WhatsApp +359 896 874 701</div>' +
      '<h2>Поръчка — изделия от инокс по размер<span class="ofnp"> · скици</span></h2><div class="muted">Дата: ' + date + (who ? ' · ' + who : '') + '</div>' +
      '<div class="tw"><table class="cut oftab"><thead><tr><th>№</th><th>Артикул</th><th>Размер (мм)</th><th>Бр.</th><th class="ofp">Ед. цена</th><th class="ofp">Сума</th></tr></thead><tbody>' +
      items.map((it, i) => '<tr><td class="q">' + (i + 1) + '</td><td>' + esc(it.name) + (it.sinkPart ? '<br><span class="muted ofp">маса ' + eur2((it.sum - it.sinkPart) / it.qty) + ' + мивка ' + eur2(it.sinkPart / it.qty) + '</span>' : '') + '</td><td class="size">' + esc(it.size) + '</td><td class="q">' + it.qty + '</td><td class="size ofp">' + eur2(it.sum / it.qty) + '</td><td class="size ofp"><b>' + eur2(it.sum) + '</b></td></tr>').join("") +
      '</tbody><tfoot class="ofp"><tr><td colspan="5" style="text-align:right"><b>Общо</b></td><td class="size"><b>' + eur2(total) + '</b></td></tr>' +
        (pc ? '<tr class="ofdisc"><td colspan="5" style="text-align:right">Отстъпка ' + pc.pct + '% (промокод ' + esc(pc.code) + ')</td><td class="size">−' + eur2(disc) + '</td></tr>' +
              '<tr class="ofdisc"><td colspan="5" style="text-align:right"><b>Крайна цена</b></td><td class="size"><b>' + eur2(total - disc) + '</b></td></tr>' : '') + '</tfoot></table></div>' +
      '<div class="muted" style="margin-top:6px">Тегло ≈ ' + kgR(kg) + ' кг<span class="ofp"> · доставката се смята отделно</span> · размерите са в мм (дължина × дълбочина × височина)</div></div>' +
      items.map((it, i) => '<div class="card ofitem"><h2>' + (i + 1) + '. ' + esc(it.name) + ' — ' + esc(it.size) + ' мм' + (it.qty > 1 ? ' · ' + it.qty + ' бр.' : '') + '</h2>' +
        '<div class="ofgrid"><div class="ofdraw">' + it.svg + '</div><div><ul class="ofspec">' + it.spec.map(x => x[0] === "\u0001" ? '<li class="ofp">' + esc(x.slice(1)) + '</li>' : '<li>' + esc(x) + '</li>').join("") + '<li>Тегло ≈ ' + kgR(it.kg) + ' кг' + (it.qty > 1 ? '/бр.' : '') + '</li></ul>' +
        '<div class="ofprice ofp">' + (it.qty > 1 ? it.qty + ' × ' + eur2(it.sum / it.qty) + ' = ' : '') + '<b>' + eur2(it.sum) + '</b>' +
          (it.sinkPart ? '<div class="muted" style="font-size:14px">маса без мивката: <b>' + eur2(it.sum - it.sinkPart) + '</b> · мивка: ' + eur2(it.sinkPart) + '</div>' : '') + '</div></div></div></div>').join("") + '</div>';
    $("offerPrint").addEventListener("click", () => window.print());
    $("offerNP").addEventListener("change", e => { OFFER_NP = e.target.checked; host.querySelector(".offer").classList.toggle("noprice", OFFER_NP); });
    if($("offerDisc")) $("offerDisc").addEventListener("change", e => { OFFER_DISC = e.target.checked; host.querySelector(".offer").classList.toggle("nodisc", !OFFER_DISC); });
  }
  // the 3D drawing of a table as SVG text (the print view has no live <svg> per table)
  function table3dSvg(t){
    const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    el.setAttribute("viewBox", "0 0 560 420"); el.setAttribute("class", "draw"); el.setAttribute("font-family", "-apple-system,Segoe UI,Roboto,Arial,sans-serif");
    drawBlueprint(Object.assign({}, t, { mid2H:mid2H(t) }), el, S);
    return el.outerHTML;
  }
  function tot(k, v, d){ return '<div class="tot"><div class="k">' + esc(k) + '</div><div class="v">' + esc(v) + '</div><div class="d">' + esc(d) + '</div></div>'; }
  function sheetSvg(sh, title){
    const W = sh.W, H = sh.H;
    const used = sh.placed.reduce((a, p) => a + p.w * p.h, 0) / (W * H) * 100;
    const box = (x, y, w, h, name, sub, fill, stroke, dash, color) => {
      const turn = h > w * 1.6, bw = turn ? h : w, bh = turn ? w : h;
      // as large as the piece allows, but the label must stay inside it
      const fs = Math.min(Math.max(45, Math.min(bw, bh) / 4), 100, bw * 0.85 / (0.68 * Math.max(name.length, 6)), bh / 2.6);
      const cx = x + w / 2, cy = y + h / 2, rot = turn ? ' transform="rotate(-90 ' + cx + ' ' + cy + ')"' : '';
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="5"' + (dash ? ' stroke-dasharray="24 12"' : '') + '/>' +
        '<g' + rot + '><text x="' + cx + '" y="' + (cy - fs * 0.15) + '" font-size="' + fs + '" font-weight="700" fill="' + color + '" text-anchor="middle">' + esc(name) + '</text>' +
        '<text x="' + cx + '" y="' + (cy + fs * 1.05) + '" font-size="' + (fs * 0.8) + '" fill="' + color + '" text-anchor="middle">' + esc(sub) + '</text></g>';
    };
    const g = sh.placed.map(p => box(p.x, p.y, p.w, p.h, p.label + (p.rot ? " ↻" : ""), fmt(p.w) + "×" + fmt(p.h), "#dbeafe", "#1E6FF4", false, "#15223a")).join("") +
      (sh.left || []).map(l => box(l.x, l.y, l.w, l.h, l.id, lw(l), "url(#offc)", "#16a34a", true, "#14532d")).join("");
    const left = (sh.left || []).map(l => l.id + " " + lw(l)).join(", ");
    return '<div class="sheet"><svg viewBox="-10 -10 ' + (W + 20) + ' ' + (H + 20) + '" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><pattern id="offc" patternUnits="userSpaceOnUse" width="48" height="48" patternTransform="rotate(45)"><rect width="48" height="48" fill="#ecfdf5"/><rect width="16" height="48" fill="#bbf7d0"/></pattern></defs>' +
      '<rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#fff" stroke="#64748b" stroke-width="6"/>' + g + '</svg>' +
      '<div class="cap"><b>' + esc(title) + ' · ' + W + '×' + H + ' мм</b> · ' + sh.placed.length + (sh.placed.length === 1 ? ' заготовка' : ' заготовки') +
      ' · използване ' + Math.round(used) + '%' + (left ? ' · <span class="offtxt">нова фира: ' + esc(left) + '</span>' : '') + '</div></div>';
  }

  /* ---------- offcut store: kept in this browser, with export / import as backup ---------- */
  const INV_KEY = "mpr-admin-offcuts-v1";
  const serial = n => "Ф-" + String(n).padStart(4, "0");
  const lw = o => Math.max(o.w, o.h) + "×" + Math.min(o.w, o.h);   // offcut size as length × width
  let INV = loadInv(), CURRENT = null;
  function loadInv(){
    try{
      const d = JSON.parse(localStorage.getItem(INV_KEY) || "null");
      if(d && Array.isArray(d.items)) return { next:Math.max(1, +d.next || 1), items:d.items, done:d.done || {} };
    }catch(e){}
    return { next:1, items:[], done:{} };
  }
  function saveInv(){
    try{ localStorage.setItem(INV_KEY, JSON.stringify(INV)); cloudDirty(); return true; }
    catch(e){ stockMsg("⚠ Браузърът не позволява запазване — складът ще се загуби при затваряне. Свалете резервно копие.", "bad"); return false; }
  }
  function stockMsg(m, kind){ $("stockStatus").className = "status " + (kind || ""); $("stockStatus").textContent = m; }
  function renderStock(){
    const items = INV.items.slice().sort((a, b) => String(a.id).localeCompare(String(b.id)));
    $("stockList").innerHTML = items.length
      ? '<div class="tw"><table class="cut stock"><thead><tr><th>№</th><th>Размер (мм)</th><th>Лист</th><th>Произход</th><th>Добавена</th><th></th></tr></thead><tbody>' +
        items.map(o => '<tr><td class="size">' + esc(o.id) + '</td><td class="size">' + esc(lw(o)).replace('×', ' × ') + '</td><td>' + esc(o.th || 1.5) + ' мм</td><td>' +
          esc(o.from || "") + '</td><td>' + esc(o.added ? new Date(o.added).toLocaleDateString("bg-BG") : "") +
          '</td><td><button class="btn danger" data-del="' + esc(o.id) + '" type="button">Премахни</button></td></tr>').join("") +
        '</tbody></table></div><div class="muted" style="margin-top:6px">' + items.length + (items.length === 1 ? ' парче' : ' парчета') +
        ' · ' + (items.reduce((a, o) => a + o.w * o.h, 0) / 1e6).toFixed(2) + ' м² · следващ номер ' + serial(INV.next) + '</div>'
      : '<div class="empty">Складът е празен. Фирата се добавя, когато потвърдите разкроя на поръчка, или ръчно отдолу.</div>';
    $("stockList").querySelectorAll("[data-del]").forEach(btn => btn.addEventListener("click", () => {
      if(btn.dataset.armed !== "1"){ btn.dataset.armed = "1"; btn.textContent = "Сигурно? Натисни пак"; return; }
      INV.items = INV.items.filter(o => o.id !== btn.dataset.del);
      saveInv(); renderStock(); recompute(); stockMsg("Премахната: " + btn.dataset.del + ".", "");
    }));
  }
  $("addOff").addEventListener("click", async () => {
    const a = Math.round(+$("addW").value || 0), b = Math.round(+$("addH").value || 0);
    if(a <= 0 || b <= 0){ stockMsg("Въведете дължина и ширина на парчето.", "warn"); return; }
    let n;
    try{ n = await takeSerials("offcut", 1); }
    catch(e){ stockMsg((e.offline ? "Няма връзка с облака" : "Грешка") + " — парчето не е добавено. Опитайте пак.", "bad"); return; }
    const id = serial(n), w = Math.max(a, b), h = Math.min(a, b);
    INV.items.push({ id, w, h, th:1.5, from:$("addNote").value.trim() || "добавена ръчно", added:new Date().toISOString() });
    saveInv(); renderStock(); recompute();
    $("addW").value = ""; $("addH").value = ""; $("addNote").value = "";
    stockMsg("✓ Добавена " + id + " (" + w + " × " + h + " мм). Напишете номера върху парчето.", "ok");
  });
  $("exportOff").addEventListener("click", () => {
    const data = { kind:"mpr-offcuts", v:1, saved:new Date().toISOString(), next:INV.next, items:INV.items, done:INV.done };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type:"application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "fira-sklad-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1500);
    stockMsg("⬇ Резервното копие е свалено.", "ok");
  });
  $("importOff").addEventListener("click", () => $("importFile").click());
  $("importFile").addEventListener("change", async () => {
    const f = $("importFile").files[0]; $("importFile").value = "";
    if(!f) return;
    try{
      const d = JSON.parse(await f.text());
      if(!d || !Array.isArray(d.items)) throw new Error("bad");
      let n = 0;
      d.items.forEach(o => { if(o && o.id && +o.w > 0 && +o.h > 0 && !INV.items.some(x => x.id === o.id)){ INV.items.push(o); n++; } });
      Object.assign(INV.done, d.done || {});
      // pieces either copy says were cut stay out of the store
      const cut = new Set(Object.values(INV.done).flatMap(x => (x.used || []).map(u => u.id))
        .concat(ORD.orders.flatMap(o => o.cut ? o.cut.used.map(u => u.id) : [])));
      INV.items = INV.items.filter(o => !cut.has(o.id));
      const top = Math.max(0, ...INV.items.map(o => +String(o.id).replace(/\D/g, "") || 0));
      INV.next = Math.max(INV.next, +d.next || 1, top + 1);
      saveInv(); renderStock(); recompute();
      stockMsg("✓ Заредено копие: " + n + " нови парчета (общо " + INV.items.length + ").", "ok");
    }catch(e){ stockMsg("✕ Файлът не е резервно копие на склада.", "bad"); }
  });

  // IndexedDB document store (one PDF per order id)
  const DB_NAME="mpr-admin", DB_STORE="docs";
  function idb(){ return new Promise((res,rej)=>{ let r; try{ r=indexedDB.open(DB_NAME,1); }catch(e){ return rej(e); }
    r.onupgradeneeded=()=>{ if(!r.result.objectStoreNames.contains(DB_STORE)) r.result.createObjectStore(DB_STORE); };
    r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
  async function docPut(id,blob,name){ const db=await idb(); return new Promise((res,rej)=>{ const tx=db.transaction(DB_STORE,"readwrite"); tx.objectStore(DB_STORE).put({blob,name},id); tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error); }); }
  async function docGet(id){ const db=await idb(); return new Promise((res,rej)=>{ const tx=db.transaction(DB_STORE,"readonly"); const rq=tx.objectStore(DB_STORE).get(id); rq.onsuccess=()=>res(rq.result||null); rq.onerror=()=>rej(rq.error); }); }
  async function docDel(id){ const db=await idb(); return new Promise((res,rej)=>{ const tx=db.transaction(DB_STORE,"readwrite"); tx.objectStore(DB_STORE).delete(id); tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error); }); }
  function blobToB64(blob){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(String(r.result).split(",")[1]); r.onerror=rej; r.readAsDataURL(blob); }); }
  function b64ToBlob(b64,type){ const bin=atob(b64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return new Blob([u],{type:type||"application/pdf"}); }

  async function openDoc(id, onMsg){
    const msg = onMsg || archMsg;
    try{ const d = await getDoc(id); if(!d){ msg(CLOUD ? "Документът не е намерен — може още да не е качен от устройството, на което е зареден." : "Документът липсва на това устройство."); return; }
      const url = URL.createObjectURL(d.blob); const a = document.createElement("a"); a.href = url; a.download = d.name || ("poruchka-" + id + ".pdf");
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    }catch(e){ msg("Грешка при отваряне на документа."); }
  }

  /* ---------- bottom bar: prices + the buttons that move the order on ---------- */
  function renderBar(){
    const el = $("bottomBar");
    if(!order){ el.innerHTML = ""; return; }
    const o = order, P = PRICING || {}, proc = o.stage === "processing";
    const diff = P.client != null && P.costTotal != null ? P.client - P.costTotal : null;
    let h = '<h2>' + (proc ? 'Цена, доставка и архивиране' : 'Цена и потвърждение') + '</h2>' +
      '<div class="pricebox procbox">' +
        '<div class="big"><span>Цена за клиента</span><b>' + esc(eur2(P.client)) + '</b></div>' +
        (promoOf(o.promo) ? '<div><span>Отстъпка ' + promoOf(o.promo).pct + '% (промокод ' + esc(promoOf(o.promo).code) + ') — включена</span><b>' + esc(eur2(P.client - orderGross(o))) + '</b></div>' : '') +
        '<div><span>Материали (маси: цели нови листове · детайли: по площ · тръба)</span><b>' + esc(eur2(P.costMaterials)) + '</b></div>' +
        '<div><span>Тапички на краката</span><b>' + esc(eur2(P.caps)) + '</b></div>' +
        '<div><span>Труд: заварки</span><b>' + esc(eur2(P.weld)) + '</b></div>' +
        '<div><span>Труд: огъвания</span><b>' + esc(eur2(P.bend)) + '</b></div>' +
        '<div><span>Себестойност общо</span><b>' + esc(eur2(P.costTotal)) + '</b></div>' +
        '<div><span>Печалба (' + PRICE.markupPct + '% надценка върху материалите)</span><b class="' + (diff != null && diff < 0 ? 'neg' : 'pos') + '">' + esc(eur2(diff)) + '</b></div>' +
      '</div>' +
      (P.buy != null ? '<div class="muted" style="margin-top:6px">За купуване: ' + P.buySheets + (P.buySheets === 1 ? ' нов лист' : ' нови листа') +
        (P.buyBars ? ' + ' + P.buyBars + (P.buyBars === 1 ? ' прът' : ' пръта') + ' тръба' : '') + ' = <b>' + esc(eur2(P.buy)) + '</b> (цели листове — остатъкът им отива във фирата; не е себестойност на поръчката).</div>' : '');
    if(!proc){
      const c = CURRENT || { used:[], created:[] };
      h += '<div class="muted" style="margin-top:10px">При потвърждение поръчката получава <b>' + esc(orderSerial(o.serial || ORD.next)) + '</b> и отива в „В обработка“. ' +
        'От склада се взема фира: <b>' + esc(idsTxt(c.used.map(x => x.id))) + '</b> · добавя се нова фира: <b>' + esc(idsTxt(c.created.map(x => x.id))) +
        '</b>. Номерата на новата фира са тези от чертежа — напишете ги върху парчетата.</div>' +
        (o.delivery && o.delivery.type === "pickup" ? '' : econtBlock(o)) +
        '<div class="actions">' +
          '<button class="btn" id="bPrint" type="button">Печат</button>' +
          '<button class="btn cancel" id="bCancel" type="button">✕ Откажи поръчката</button>' +
          '<button class="btn primary big" id="bConfirm" type="button">✓ Потвърди разкроя</button>' +
        '</div>';
    }else{
      const d = o.cut;
      h += (d ? '<div class="donebox" style="margin-top:10px">✓ Разкроят е потвърден на ' + esc(fmtDT(d.at)) + '. Взета от склада: ' +
          esc(idsTxt(d.used.map(u => u.id))) + ' · добавена: ' + esc(idsTxt(d.added)) + '.</div>' : '') +
        '<div class="grid" style="margin-top:12px">' +
          '<label>Продажна цена <span class="u">(€)</span><input type="number" min="0" step="0.01" id="b-price" value="' + esc(o.price != null ? o.price : "") + '" placeholder="колко е продадена"></label>' +
          '<label>Място на доставка<input type="text" id="b-place" value="' + esc(o.place || "") + '" placeholder="адрес или обект"></label>' +
          '<label>Дата на доставка<input type="date" id="b-ddate" value="' + esc(o.deliveryDate || "") + '"></label>' +
        '</div>' + econtPanel(o) +
        '<div class="actions">' +
          '<button class="btn" id="bPrint" type="button">Печат</button>' +
          '<button class="btn" id="bBack" type="button">↶ Върни в Разкрой</button>' +
          '<button class="btn primary big" id="bArchive" type="button">Архивирай</button>' +
        '</div>';
    }
    h += '<div class="status" id="barStatus"></div>';
    el.innerHTML = h;
    if(!(o.delivery && o.delivery.type === "pickup")) autoQuote(o);
    $("bPrint").addEventListener("click", () => window.print());
    if(!proc){
      $("bConfirm").addEventListener("click", confirmOrder);
      const bc = $("bCancel");
      bc.addEventListener("click", () => {
        if(bc.dataset.armed !== "1"){ bc.dataset.armed = "1"; bc.textContent = "Сигурно? Поръчката ще бъде изтрита — натисни пак"; return; }
        cancelOrder();
      });
    }else{
      $("b-price").addEventListener("input", e => { const v = e.target.value.trim(); o.price = v === "" ? null : +v; saveSoon(); renderLists(); });
      $("b-place").addEventListener("input", e => { o.place = e.target.value; saveSoon(); renderLists(); });
      $("b-ddate").addEventListener("input", e => { o.deliveryDate = e.target.value; saveSoon(); renderLists(); });
      // delivery fields in the Econt panel: saved while typing, the panel is redrawn when a field is left
      const dl = document.querySelector(".dlvEdit");
      if(dl) dl.addEventListener("focusout", e => { if(e.relatedTarget && dl.contains(e.relatedTarget)) return;
        setTimeout(() => { const f = document.activeElement; if(f && f.closest && f.closest(".dlvEdit")) return; const y = window.scrollY; renderBar(); window.scrollTo(0, y); }, 0); });
      [["b-dlvType","type"],["b-dlvCity","city"],["b-dlvAddr","address"]].forEach(([id, k]) => {
        const el = $(id); if(!el) return;
        el.addEventListener("input", e => {
          o.delivery = normDelivery(Object.assign({ type:"address" }, o.delivery, { [k]:e.target.value }));
          if(!o.place || o.place === o._autoPlace){ o.place = o._autoPlace = deliveryText(o.delivery); const pl = $("b-place"); if(pl) pl.value = o.place; }
          saveSoon(); renderLists(); renderHead();
        });
        // redraw (labels, copy rows) only once the delivery fields are left — not while moving between them
        el.addEventListener("change", () => setTimeout(() => {
          const f = document.activeElement;
          if(f && f.closest && f.closest(".dlvEdit")) return;
          const y = window.scrollY; renderBar(); window.scrollTo(0, y);
        }, 0));
      });
      const wb = $("b-waybill");
      if(wb) wb.addEventListener("input", e => { o.waybill = e.target.value.replace(/\s+/g, ""); saveSoon(); renderLists();
        const tr = $("b-track"); if(tr){ tr.hidden = !o.waybill; tr.href = trackUrl(o.waybill); } });
      $("bBack").addEventListener("click", backToWork);
      $("bArchive").addEventListener("click", archiveOrder);
    }
  }
  /* ---------- доставка с Еконт (без договор): готови данни за формата на econt.com ----------
     Без договор Еконт не дава API, затова админът подготвя всичко за формата „Изпрати пратка“
     на сайта им (копиране с един клик), а номерът на товарителницата се пази към поръчката. */
  const ECONT_URL = "https://www.econt.com/services/shipment-create";
  const trackUrl = n => "https://www.econt.com/services/track-shipment/" + encodeURIComponent(n || "");
  /* ---------- тегло (кг) на готовите изделия — едно и също навсякъде: списъците, печата, товарителницата, палетите ----------
     По разкроя: листовете (заготовките) × дебелина × 7.93 кг/дм³ + тръбите/профилите по дължина. Ориентировъчно. */
  const tubeKgPerM = () => (30 * 30 - Math.pow(Math.max(0, 30 - 2 * S.tubeWall), 2)) * 0.00793;
  const tableKgOf = (t, r) => r.sheets.reduce((a, p) => a + Math.max(0, p.w) * Math.max(0, p.h), 0) / 1e6 * (t.thickness || 1.5) * 7.93 +
                             r.tubes.reduce((a, p) => a + Math.max(0, p.len), 0) / 1000 * tubeKgPerM();
  const cabKgOf = g => (g.top.w * g.top.h + cabBlanks(g).slice(1).reduce((a, x) => a + x.qty * x.w * x.h, 0)) / 1e6 * 1.5 * 7.93 + 4 * g.legLen / 1000 * 1.35;
  const shelvKgOf = g => shelvSheetKg(g) + g.nLegs * g.legLen / 1000 * 1.35;
  function svName(g){ return g.wall ? "Стенен рафт" : g.over ? "Надстройка за маса" : g.whole ? "Надстройка" : "Стелаж"; }
  const shelvLegsTxt = g => g.wall ? g.nLegs + ' конзоли „Г“ на стената, профил' : g.over ? '4 крака на ' + fmt(g.inset) + ' мм от ръбовете (стъпват на масата)' : g.legs2 ? '2 крака отзад (до стената)' : g.whole ? '4 крака в ъглите' : '6 крака';            // лист 1.5 мм + 6 крака ≈ 1.35 кг/м
  const cstandKgOf = g => (2 * g.frameX + 2 * g.frameZ + 4 * g.legLen + 2 * g.posts.length * g.postLen + 2 * g.botLenX + g.botZx.length * g.lenZ) / 1000 * 1.35 +
                          g.angles.length * g.lv * g.lenZ / 1000 * 0.6 + (g.open ? 0 : g.blankW * g.blankD / 1e6 * 1.5 * 7.93);   // профил 30×30, винкел ≈ 0.6 кг/м, плот
  const rackKgOf = rp => rp.m20 * 0.444 + rp.m10 * 0.285;                                                     // профил 20×10 и 10×10 при стена 1 мм
  const kgR = v => Math.max(1, Math.ceil(v));                                                                 // закръглено нагоре — като в товарителницата
  // всички изделия на поръчката: [{ label, name, qty, kg (за 1 бр., закръглено), L, D, H (см, нагоре) }]
  const KG_MEMO = new Map();
  function orderItemsKg(o){
    const key = JSON.stringify([S.tubeWall, o.tables, o.cabs, o.shelvs, o.cstands, o.racks, o.parts, o.assemblies]);
    if(KG_MEMO.has(key)) return KG_MEMO.get(key);
    const out = [], cm = v => Math.ceil(Math.max(0, +v || 0) / 10), tagOf = (list, name, i) => name + (list.length > 1 ? " " + (i + 1) : "");
    const add = (label, name, qty, kg, L, D, H) => out.push({ label, name, qty:Math.max(1, +qty || 1), kg:kgR(kg), L:cm(L), D:cm(D), H:cm(H) });
    try {
      (o.tables || []).map(normTable).forEach((t, i) => add("Маса " + (i + 1), "маса " + t.L + "×" + t.D + "×" + t.H, t.qty, tableKgOf(t, computeTable(t, i)), t.L, t.D, t.H + (t.splashOn ? (+t.splashH || 0) : 0)));
      (o.cabs || []).map(normCab).forEach((r, i, l) => { const g = cabGeo(r); add(tagOf(l, "Шкаф", i), "шкаф " + g.L + "×" + g.D + "×" + g.H, r.qty, cabKgOf(g), g.L, g.D, g.H); });
      (o.shelvs || []).map(normShelv).forEach((r, i, l) => { const g = shelvGeo(r); add(tagOf(l, svName(g), i), svName(g).toLowerCase() + " " + g.L + "×" + g.D + "×" + g.H, r.qty, shelvKgOf(g), g.L, g.D, g.H); });
      (o.cstands || []).map(normCstand).forEach((r, i, l) => { const g = cstandGeo(r); add(tagOf(l, "Стойка за конвектомат", i), "стойка за конвектомат " + g.L + "×" + g.D + "×" + g.H, r.qty, cstandKgOf(g), g.L, g.D, g.H); });
      (o.racks || []).map(normRack).forEach((r, i, l) => { const rp = rackParts(r), g = rp.g; add(tagOf(l, "Стойка за тави", i), "стойка за тави", r.qty, rackKgOf(rp), g.W, g.D, g.bh + g.H); });
      (o.parts || []).map(normPart).forEach(p => { const g = partGeo(p), B = boxOf(partFaces(p, g).faces.flatMap(f => f.pts));
        add(p.name || "Детайл", p.name || "детайл", p.qty, g.kg, B.max[0] - B.min[0], B.max[1] - B.min[1], Math.max(2, B.max[2] - B.min[2])); });
      (o.assemblies || []).map(a => normAsm(a)).forEach(a => { if(!a.items.length) return;
        const bx = a.items.map(it => itemBox(it)), mn = [0, 1, 2].map(k => Math.min(...bx.map(b => b.min[k]))), mx = [0, 1, 2].map(k => Math.max(...bx.map(b => b.max[k])));
        add(a.name || "Елемент", a.name || "елемент", a.qty, a.items.reduce((s2, it) => s2 + partGeo(it.part).kg * it.part.qty, 0), mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]); });
    } catch(e){ console.warn("тегло:", e); }
    if(KG_MEMO.size > 300) KG_MEMO.clear();
    KG_MEMO.set(key, out); return out;
  }
  const kgSum = (kg, q) => ' · тегло: <b>≈ ' + kgR(kg) + ' кг</b>' + (q > 1 ? '/бр.' : '');
  const orderKg = o => orderItemsKg(o).reduce((a, x) => a + x.kg * x.qty, 0);
  // one package per item: outside size (cm, rounded up) and weight of the finished item (kg)
  const shipInfo = o => orderItemsKg(o);
  const shipWhat = o => (o.tables || []).length && !["cabs", "shelvs", "cstands", "racks", "parts", "assemblies"].some(k => (o[k] || []).length) ? "Маса от неръждаема стомана (инокс)" : "Изделия от неръждаема стомана (инокс)";
  function econtPanel(o){
    const d = o.delivery || null;
    if(d && d.type === "pickup") return '<div class="econt"><h3>Доставка</h3><div class="muted">Клиентът ще вземе поръчката от вас — не е нужна товарителница.</div></div>';
    const pk = shipInfo(o), n = pk.reduce((a, p) => a + p.qty, 0), kg = pk.reduce((a, p) => a + p.kg * p.qty, 0);
    const sender = [S.senderName, S.senderPhone, S.senderCity, S.senderAddr];
    const rows = [
      ["Изпращач", S.senderName], ["Телефон на изпращача", S.senderPhone], ["Населено място (изпращач)", S.senderCity], ["Адрес на изпращача", S.senderAddr],
      ["Получател", o.name], ["Телефон на получателя", o.phone],
      ["Доставка", d ? (d.type === "office" ? "до офис на Еконт" : "до адрес") : ""],
      ["Населено място (получател)", d ? d.city : ""], [d && d.type === "office" ? "Офис на Еконт" : "Адрес на получателя", d ? d.address : (o.place || "")],
      ["Брой пакети", String(n)], ["Общо тегло (кг)", String(kg)],
      ["Съдържание", shipWhat(o) + (n > 1 ? " — " + n + " бр." : "")],
      ["Плаща доставката", "Получателят"],
    ];
    const all = rows.filter(r => r[1]).map(r => r[0] + ": " + r[1]).concat(
      pk.map(p => "Пакет — " + p.label.toLowerCase() + (p.qty > 1 ? " (" + p.qty + " бр.)" : "") + ": " + p.L + " × " + p.D + " × " + p.H + " см, ≈ " + p.kg + " кг" + (p.qty > 1 ? " всеки" : ""))).join("\n");
    const cp = (v) => v ? '<button class="btn small" type="button" data-copy="' + esc(v) + '">Копирай</button>' : '<span class="muted">—</span>';
    return '<div class="econt"><h3>Доставка с Еконт</h3>' +
      (sender.some(x => !String(x || "").trim()) ? '<div class="warnbox">Попълнете данните на изпращача веднъж в Настройки → „Изпращач за Еконт“.</div>' : '') +
      // the recipient's delivery: editable here too (old orders have none; it does not change the cut)
      '<div class="grid dlvEdit">' +
        '<label>Доставка<select id="b-dlvType">' + ["address","office"].map(k => '<option value="' + k + '"' + ((d ? d.type : "address") === k ? " selected" : "") + '>' + DLV[k] + '</option>').join("") + '</select></label>' +
        '<label>Населено място (получател)<input type="text" id="b-dlvCity" value="' + esc(d ? d.city : "") + '" placeholder="напр. Пловдив"></label>' +
        '<label>' + (d && d.type === "office" ? "Офис на Еконт" : "Адрес на получателя") + '<input type="text" id="b-dlvAddr" value="' + esc(d ? d.address : "") + '" placeholder="' + (d && d.type === "office" ? "кой офис" : "улица, №") + '"></label>' +
      '</div>' +
      (!(d && d.city) ? '<div class="note">' + (d ? 'Попълнете населеното място на получателя.' : 'Поръчката е от стара форма без адрес за доставка — попълнете населеното място и адреса тук.') +
        (o.place ? ' Записано място на доставка: „' + esc(o.place) + '“.' : '') + '</div>' : '') +
      '<div class="tw"><table class="cut econtTbl"><tbody>' +
        rows.map(r => '<tr><td>' + esc(r[0]) + '</td><td><b>' + esc(r[1] || "") + '</b></td><td>' + cp(r[1]) + '</td></tr>').join("") +
        pk.map(p => { const v = p.L + " × " + p.D + " × " + p.H + " см, ≈ " + p.kg + " кг";
          return '<tr><td>Пакет — ' + esc(p.label.toLowerCase()) + (p.qty > 1 ? ' (' + p.qty + ' бр.)' : '') + '</td><td><b>' + esc(v) + '</b>' + (p.qty > 1 ? ' <span class="muted">всеки</span>' : '') +
            '<div class="muted">Д × Ш × В: ' + p.L + ' / ' + p.D + ' / ' + p.H + ' см · тегло ' + p.kg + ' кг</div></td><td>' + cp(v) + '</td></tr>'; }).join("") +
      '</tbody></table></div>' +
      '<div class="muted" style="margin-top:6px">Размерът е на сглобеното изделие (масата — с борда); теглото е ориентировъчно — по разкроя.</div>' +
      '<div class="row">' +
        '<button class="btn" type="button" data-copy="' + esc(all) + '">Копирай всичко</button>' +
        '<a class="btn primary" href="' + ECONT_URL + '" target="_blank" rel="noopener noreferrer">Отвори Еконт → нова пратка</a>' +
      '</div>' +
      econtBlock(o) +
      '<div class="grid" style="margin-top:10px"><label>Номер на товарителницата<input type="text" id="b-waybill" value="' + esc(o.waybill || "") + '" placeholder="след като я създадете в Еконт"></label>' +
        '<div style="align-self:end"><a class="btn" id="b-track" href="' + trackUrl(o.waybill) + '" target="_blank" rel="noopener noreferrer"' + (o.waybill ? '' : ' hidden') + '>Проследи пратката</a></div></div>' +
      '</div>';
  }
  // the shipment as Econt's API wants it (for the price only)
  function econtLabel(o){
    const d = o.delivery || {}, pk = shipInfo(o);
    const n = pk.reduce((a, p) => a + p.qty, 0), kg = pk.reduce((a, p) => a + p.kg * p.qty, 0);
    const big = pk.reduce((m, p) => p.L * p.D * p.H > m.L * m.D * m.H ? p : m, pk[0] || { L:0, D:0, H:0 });
    const where = (city, street) => ({ city:{ country:{ code3:"BGR" }, name:String(city || "").trim() }, street:String(street || "").trim() });
    return {
      senderClient:{ name:S.senderName || "", phones:[S.senderPhone || ""] },
      senderAddress:where(S.senderCity, S.senderAddr),
      // the price does not depend on the phone; Econt wants one, so the sender's is used if the customer gave none
      receiverClient:{ name:o.name || "Клиент", phones:[o.phone || S.senderPhone || ""] },
      receiverAddress:where(d.city || "", d.type === "office" ? "" : (d.address || "")),
      packCount:n, shipmentType:"PACK", weight:kg,
      shipmentDimensionsL:big.L, shipmentDimensionsW:big.D, shipmentDimensionsH:big.H,
      shipmentDescription:shipWhat(o),
      paymentReceiverMethod:"cash",
    };
  }
  /* the delivery price: Econt's tariff from the test account (until the own e-Econt login works) or the own login
     (Настройки → Изпращач за Еконт). It is asked once per address/size and kept with the order. */
  // Econt price calculator: switched off for now (set to true to bring it back — the function in Supabase stays)
  const ECONT_API = false;
  const econtDemo = () => S.econtMode !== "own";
  // what the price depends on (not the names): when this changes, the price is asked again
  function quoteKey(o){ const L = econtLabel(o); return hsh([L.senderAddress, L.receiverAddress, L.packCount, L.weight, L.shipmentDimensionsL, L.shipmentDimensionsW, L.shipmentDimensionsH, econtDemo()]); }
  function quoteTxt(o){
    const q = o.shipQuote;
    if(!q) return '<span class="muted">още не е изчислена</span>';
    const stale = q.key !== quoteKey(o);
    return '<b>≈ ' + esc(eur2(+q.price)) + '</b> <span class="muted">· плаща получателят · ' + (q.demo ? 'тарифа на Еконт (тестов профил)' : 'моят профил в Еконт') + ' · ' + esc(fmtDT(q.at)) +
      (stale ? ' · <b>адресът или размерите са променени — изчислете наново</b>' : '') + '</span>';
  }
  function econtBlock(o){
    if(!CLOUD || !ECONT_API) return '';
    return '<div class="econtCalc"><div><b>Доставка (Еконт):</b> <span id="econtQuote">' + quoteTxt(o) + '</span> ' +
      '<button class="btn small" type="button" id="b-econtCalc">' + (o.shipQuote ? 'Изчисли наново' : 'Изчисли') + '</button></div><div id="econtOut"></div></div>';
  }
  // ask by itself when the order has a town and there is no (current) price — once the user stops typing
  var QUOTING = new Set(), quoteTimer = null;
  function autoQuote(o){
    if(!ECONT_API || !CLOUD || !cloudReady || !o || !(o.delivery && o.delivery.city) || o.delivery.type === "pickup" || !S.senderCity) return;
    if(o.shipQuote && o.shipQuote.key === quoteKey(o)) return;
    clearTimeout(quoteTimer);
    quoteTimer = setTimeout(() => { if(order === o && !QUOTING.has(o.id) && $("econtOut")) econtCalc(o); }, 1500);
  }
  async function econtCalc(o, demo){
    if(demo === undefined) demo = econtDemo();
    const out = $("econtOut"), btn = $("b-econtCalc"); if(!out || !btn) return;
    const missing = [!S.senderCity && "населено място на изпращача (Настройки)", !(o.delivery && o.delivery.city) && "населено място на получателя"].filter(Boolean);
    if(missing.length){ out.innerHTML = '<div class="warnbox">Липсва: ' + esc(missing.join(", ")) + '.</div>'; return; }
    QUOTING.add(o.id);
    btn.disabled = true; btn.textContent = "Пита Еконт...";
    const label = econtLabel(o), key = quoteKey(o);
    try{
      const res = await CLOUD.fn("econt", { action:"calculate", label, demo:!!demo });
      const L = res && res.econt && res.econt.label;
      if(res && res.ok && L && L.totalPrice != null){
        o.shipQuote = { price:+L.totalPrice, currency:L.currency || "EUR", receiver:L.receiverDueAmount != null ? +L.receiverDueAmount : null, at:new Date().toISOString(), demo:!!demo, key };
        saveSoon(); renderLists();
        const qe = $("econtQuote"); if(qe) qe.innerHTML = quoteTxt(o);
        out.innerHTML = (demo ? '<div class="muted">Ориентировъчно — по тарифата на Еконт от тестовия им профил (без вашите отстъпки). Точната цена се вижда при създаване на пратката.</div>' : '') +
          ((o.delivery && o.delivery.type === "office") ? '<div class="muted">Сметнато до адрес в ' + esc(o.delivery.city) + ' — до офис обикновено е по-евтино.</div>' : '');
      }else{
        // Econt nests its errors (message + innerErrors[] + fields): collect every non-empty text
        const texts = [], walk = x => { if(!x || typeof x !== "object") return; if(typeof x.message === "string" && x.message.trim()) texts.push(x.message.trim());
          (x.innerErrors || []).forEach(walk); (x.fields || []).forEach(f => { if(typeof f === "string" && f.trim()) texts.push("поле: " + f); }); };
        const e = res && res.econt; walk(e);
        const msg = [...new Set(texts)].join("; ") || (res && res.error) || (e && e.raw ? String(e.raw).slice(0, 200) : "") || ("HTTP " + (res && res.status));
        const lg = res && res.login, badLogin = /потребителско|парола|password|user/i.test(msg);
        out.innerHTML = '<div class="warnbox">' + (demo ? 'Тестовият профил на Еконт' : 'Еконт') + ' не върна цена: ' + esc(msg) + '</div>' +
          (lg ? '<div class="muted" style="margin-top:6px">Пробвано с потребител <b>' + esc(lg.user) + '</b> (' + lg.userLength + ' знака) и парола от <b>' + lg.passLength + '</b> знака · ' + esc(lg.server) + '</div>' : '') +
          (badLogin && !demo ? '<div class="note" style="margin-top:6px">Проверете в Supabase → Edge Functions → Secrets: ECONT_USER е потребителското име за e-Econt (вижте го в профила си в e-Econt — може да не е имейлът), ECONT_PASS е паролата (ако влизате с Google, задайте си парола в e-Econt). ' +
            '<button class="btn small" type="button" id="b-econtDemo">Пробвай с тестовия профил на Еконт</button> — ако там излезе цена, заявката е наред и остава само входът.</div>' : '');
      }
      out.innerHTML += '<details class="muted"' + (o.shipQuote && o.shipQuote.key === key ? '' : ' open') + '><summary>Подробности (за проверка)</summary><pre class="econtRaw">' + esc(JSON.stringify({ sent:label, answer:res }, null, 1).slice(0, 6000)) + '</pre></details>';
    }catch(e){
      // the browser cannot tell "no internet" from "the function is missing" (Supabase's 404 fails the browser's pre-check)
      out.innerHTML = '<div class="warnbox">' + esc(e.offline
        ? (navigator.onLine === false ? "Няма интернет." : "Функцията „econt“ в Supabase не отговаря — най-често още не е пусната или името ѝ не е точно econt (Supabase → Edge Functions).")
        : (e.message || "Грешка")) + '</div>';
    }finally{ QUOTING.delete(o.id); const b = $("b-econtCalc"); if(b){ b.disabled = false; b.textContent = o.shipQuote ? "Изчисли наново" : "Изчисли"; } }
  }
  $("bottomBar").addEventListener("click", e => {
    if(e.target.closest("#b-econtCalc") && order) econtCalc(order);
    if(e.target.closest("#b-econtDemo") && order) econtCalc(order, true);
  });

  // copy buttons (anywhere in the bottom bar)
  async function copyText(txt){
    try{ await navigator.clipboard.writeText(txt); return true; }
    catch(e){
      const ta = document.createElement("textarea"); ta.value = txt; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select(); let ok = false; try{ ok = document.execCommand("copy"); }catch(e2){} ta.remove(); return ok;
    }
  }
  $("bottomBar").addEventListener("click", async e => {
    const b = e.target.closest("[data-copy]"); if(!b) return;
    const was = b.textContent, ok = await copyText(b.dataset.copy);
    b.textContent = ok ? "✓ Копирано" : "Не можа"; setTimeout(() => { b.textContent = was; }, 1400);
  });

  // цената и себестойността на поръчка по ТЕКУЩАТА формула — същите суми като в долната лента, без разкроя
  const PRICE_V = "2026-11-24e";   // мивка (готов модул + удължение)   // задните крака — мин. 50 мм от задния ръб   // труд без надценка; шев на крак 6 см; заварка 0,60 €/см, огъване 0,60 € (+20%)   // сменя се при всяка промяна на формулата → запазените цени се смятат наново
  function orderPriceSnap(o){
    let mat = 0, tube = 0, weld = 0, bend = 0, caps = 0;
    (o.tables || []).map(normTable).forEach(t => { const pp = priceParts(t), q = t.qty;
      mat += (pp.mat + pp.buy) * q; tube += pp.tube * q; weld += pp.weld * q; bend += pp.bend * q; caps += pp.caps * q; });
    const part = (p, q) => { const g = partGeo(p); mat += Math.max(0, g.area) / 1e6 * PRICE.sheetM2 * (p.th / 1.5) * q; bend += g.bends * PRICE.bend * q; };
    (o.parts || []).map(normPart).forEach(p => part(p, p.qty));
    (o.racks || []).map(normRack).forEach(r => { const rp = rackParts(r); tube += rp.mat * r.qty; weld += rp.weld * r.qty; });
    (o.cstands || []).map(normCstand).forEach(r => { const cp = cstandClient(r); tube += cp.mat * r.qty; weld += cp.lab * r.qty; });
    (o.shelvs || []).map(normShelv).forEach(r => { const cp = shelvClient(r); tube += cp.mat * r.qty; weld += cp.lab * r.qty; });
    (o.cabs || []).map(normCab).forEach(r => { const cp = cabClient(r); tube += cp.mat * r.qty; weld += cp.lab * r.qty; });
    (o.assemblies || []).map(x => normAsm(x)).forEach(a => { a.items.forEach(it => part(it.part, it.part.qty * a.qty));
      weld += asmJoints(a).filter(j => j.on).reduce((s2, j) => s2 + j.cm * (+S.weldPerCm || 0), 0) * a.qty; });
    return { clientPrice:orderClientPrice(o), cost:mat + tube + weld + bend + caps, costMaterials:mat + tube, weld, bend };
  }
  // запазените цени на поръчките в „Разкрой“ и „В обработка“ (и по желание в архива) — по текущата формула
  function refreshPrices(withArchive){
    let n = 0;
    ORD.orders.forEach(o => {
      if(o.stage === "archived" && !withArchive) return;
      if(o.priceV === PRICE_V && !withArchive) return;
      if(o.clientPrice != null || o.stage !== "new") Object.assign(o, orderPriceSnap(o));
      o.priceV = PRICE_V; n++;
    });
    if(n) saveOrders();
    return n;
  }
  function snapPrices(o){
    const P = PRICING;
    if(P){ o.clientPrice = P.client; o.cost = P.costTotal; o.costMaterials = P.costMaterials; o.weld = P.weld; o.bend = P.bend; o.priceV = PRICE_V; }
  }

  // Разкрой → В обработка: takes the offcuts from the store, adds the new ones, gives the order its number
  async function confirmOrder(){
    const o = order;
    if(!o || o.stage !== "new" || !CURRENT) return;
    const cur = CURRENT, btn = $("bConfirm");
    let ser, firstOff;
    try{
      if(btn){ btn.disabled = true; btn.textContent = "Потвърждаване..."; }
      ser = o.serial || await takeSerials("order", 1);
      firstOff = cur.created.length ? await takeSerials("offcut", cur.created.length) : 0;
    }catch(e){
      if(btn){ btn.disabled = false; btn.textContent = "✓ Потвърди разкроя"; }
      barMsg((e.offline ? "Няма връзка с облака" : "Грешка") + " — разкроят НЕ е потвърден (номерата се раздават от облака, за да не се повтарят). Опитайте пак.", "bad");
      return;
    }
    if(order !== o || o.stage !== "new") return;
    const now = new Date().toISOString(), usedIds = cur.used.map(x => x.id);
    o.serial = ser;
    const label = orderSerial(o.serial) + (o.name ? " · " + o.name : "");
    INV.items = INV.items.filter(x => !usedIds.includes(x.id));
    const added = cur.created.map((c, i) => {
      const id = serial(firstOff + i);
      INV.items.push({ id, w:Math.max(c.w, c.h), h:Math.min(c.w, c.h), th:+c.th || 1.5, from:c.src + " · " + label, added:now });
      return id;
    });
    o.cut = { at:now, used:cur.used.map(x => Object.assign({}, x)), added };
    snapPrices(o);
    o.stage = "processing"; o.confirmedAt = now; delete o.noData;
    if(!o.place && deliveryText(o.delivery)) o.place = deliveryText(o.delivery);
    saveInv(); saveOrders(); renderStock();
    SEL.work = null; TAB = "print";
    showPage("work");
    setStatus("✓ " + label + " — разкроят е потвърден и поръчката е преместена в „В обработка“. Взета фира: " + idsTxt(usedIds) + " · добавена: " + idsTxt(added) + ".", "ok");
  }
  // Разкрой: the order is dropped together with its document
  async function cancelOrder(){
    const o = order;
    if(!o || o.stage !== "new") return;
    ORD.orders = ORD.orders.filter(x => x.id !== o.id);
    saveOrders();
    if(o.hasDoc) await dropDoc(o.id);
    SEL.work = null;
    showPage("work");
    setStatus("Поръчката" + (o.name ? " на " + o.name : "") + " е отказана и премахната.", "");
  }
  // В обработка → Разкрой: undoes the cut, the store goes back to how it was before confirming
  function backToWork(){
    const o = order;
    if(!o || o.stage !== "processing") return;
    let gone = [];
    if(o.cut){
      gone = o.cut.added.filter(id => !INV.items.some(x => x.id === id));
      INV.items = INV.items.filter(x => !o.cut.added.includes(x.id));
      o.cut.used.forEach(u => { if(!INV.items.some(x => x.id === u.id)) INV.items.push(u); });
      o.cut = null;
    }
    o.stage = "new"; o.confirmedAt = null;
    saveInv(); saveOrders(); renderStock();
    SEL.processing = null; SEL.work = o.id; TAB = "edit";
    showPage("work");
    setStatus(gone.length ? "⚠ " + serTxt(o) + " е върната в Разкрой, но " + gone.join(", ") + " вече не е в склада (използвана в друга поръчка или премахната)."
                          : "↶ " + serTxt(o) + " е върната в Разкрой — складът е както преди потвърждението. Редактирайте и потвърдете отново.", gone.length ? "warn" : "ok");
  }
  // В обработка → Архив
  function archiveOrder(){
    const o = order;
    if(!o || o.stage !== "processing") return;
    snapPrices(o);
    const now = new Date().toISOString();
    o.stage = "archived"; o.archivedAt = now; o.savedAt = now;
    saveOrders();
    SEL.processing = null;
    showPage("processing");
    procMsg("✓ " + serTxt(o) + (o.name ? " (" + o.name + ")" : "") + " е архивирана.", "ok");
  }

  /* ---------- обединяване на чакащи поръчки: масите и детайлите отиват в най-старата, разкроят става общ ---------- */
  var WSEL = new Set();
  function mergeOrders(ids){
    const list = byStage("new").filter(o => ids.includes(o.id)).sort((a, b) => (a.addedAt || "").localeCompare(b.addedAt || ""));
    if(list.length < 2) return;
    if(list.filter(o => o.hasDoc).length > 1){ setStatus("⚠ Повече от една от избраните поръчки има PDF на клиент — те не се обединяват (всяка поръчка пази един документ).", "warn"); return; }
    const target = list.find(o => o.hasDoc) || list[0], rest = list.filter(o => o !== target);
    rest.forEach(o => {
      target.tables = (target.tables || []).concat(o.tables || []);
      ["racks","cstands","shelvs","cabs"].forEach(k => { if((o[k] || []).length) target[k] = (target[k] || []).concat(o[k]); });   // стелажи, колички, шкафове — не се губят
      target.parts = (target.parts || []).concat((o.parts || []).map(p => Object.assign({}, p, { pid:newPid() })));
      target.assemblies = (target.assemblies || []).concat((o.assemblies || []).map(a => Object.assign({}, a, { aid:newAid() })));
      if(!target.name && o.name) target.name = o.name;
      if(!target.phone && o.phone) target.phone = o.phone;
      if(!target.delivery && o.delivery) target.delivery = o.delivery;
      if(o.serial && !target.serial) target.serial = o.serial;
    });
    ORD.orders = ORD.orders.filter(o => !rest.includes(o));
    WSEL = new Set(); saveOrders();
    SEL.work = target.id; TAB = "print"; showPage("work");
    setStatus("✓ Обединени " + list.length + " поръчки в една — общ разкрой. Проверете името на клиента в „Маси — редакция“.", "ok");
  }

  /* ---------- lists: Разкрой (waiting) and В обработка (being made) ---------- */
  function renderLists(){
    const w = byStage("new").sort((a, b) => (a.addedAt || "").localeCompare(b.addedAt || ""));
    const p = byStage("processing").sort((a, b) => (+a.serial || 0) - (+b.serial || 0));
    $("cntWork").textContent = w.length ? w.length : "";
    $("cntProc").textContent = p.length ? p.length : "";
    $("workCount").textContent = w.length ? "(" + w.length + ")" : "";
    $("procCount").textContent = p.length ? "(" + p.length + ")" : "";
    const openBtn = (id, sel) => '<button class="btn small" data-open="' + esc(id) + '" type="button">' + (sel ? "Затвори" : "Отвори") + '</button>';
    [...WSEL].forEach(id => { if(!w.some(o => o.id === id)) WSEL.delete(id); });
    $("workList").innerHTML = w.length
      ? '<div class="tw"><table class="cut list"><thead><tr><th style="width:1%"></th><th>Клиент</th><th>Телефон</th><th>Маси</th><th>Цена за клиента</th><th>Заредена</th><th>Файл</th><th></th></tr></thead><tbody>' +
        w.map(o => '<tr class="' + (SEL.work === o.id ? "sel" : "") + '" data-row="' + esc(o.id) + '">' +
          '<td><input type="checkbox" data-wsel="' + esc(o.id) + '"' + (WSEL.has(o.id) ? " checked" : "") + ' title="за обединяване"></td>' +
          '<td><b>' + esc(o.name || "без име") + '</b>' + (o.serial ? ' <span class="muted">' + esc(orderSerial(o.serial)) + '</span>' : '') + '</td>' +
          '<td>' + esc(o.phone || "—") + '</td><td class="q">' + itemsTxt(o) + kgCell(o) + '</td>' +
          '<td class="size">' + esc(eur2(clientPriceOf(o))) + (ECONT_API && o.shipQuote ? '<br><span class="muted">+ доставка ≈ ' + esc(eur2(+o.shipQuote.price)) + '</span>' : '') + '</td><td>' + esc(fmtDT(o.addedAt)) + '</td>' +
          '<td class="muted">' + esc(o.source || "ръчно") + '</td><td>' + openBtn(o.id, SEL.work === o.id) + '</td></tr>').join("") +
        '</tbody></table></div>' +
        (w.length > 1 ? '<div class="row mergeBar"><span class="muted">' + (WSEL.size > 1 ? 'Избрани: <b>' + WSEL.size + '</b>' :
          'Отметнете две или повече поръчки, за да ги обедините в една — разкроят им става общ (по-малко листове).') + '</span>' +
          (WSEL.size > 1 ? '<button class="btn primary" id="mergeBtn" type="button">Обедини избраните в една поръчка</button>' : '') + '</div>' : '')
      : '<div class="empty">Няма чакащи поръчки. Заредете PDF отгоре — може няколко наведнъж.</div>';
    $("procList").innerHTML = p.length
      ? '<div class="tw"><table class="cut list"><thead><tr><th>№</th><th>Клиент</th><th>Телефон</th><th>Маси</th><th>Цена за клиента</th><th>Продажна</th><th>Доставка</th><th>Потвърдена</th><th></th></tr></thead><tbody>' +
        p.map(o => '<tr class="' + (SEL.processing === o.id ? "sel" : "") + '" data-row="' + esc(o.id) + '">' +
          '<td class="size">' + esc(serTxt(o)) + '</td><td><b>' + esc(o.name || "без име") + '</b></td><td>' + esc(o.phone || "—") + '</td>' +
          '<td class="q">' + itemsTxt(o) + kgCell(o) + '</td><td class="size">' + esc(eur2(o.clientPrice != null ? o.clientPrice : clientPriceOf(o))) + '</td>' +
          '<td class="size">' + esc(eur2(o.price)) + '</td>' +
          '<td>' + esc(o.place || "—") + (o.deliveryDate ? ' · ' + esc(o.deliveryDate) : '') + (ECONT_API && o.shipQuote ? '<br><span class="muted">Еконт ≈ ' + esc(eur2(+o.shipQuote.price)) + '</span>' : '') + (o.waybill ? '<br><span class="muted">Еконт ' + esc(o.waybill) + '</span>' : '') + '</td>' +
          '<td>' + esc(fmtDate(o.confirmedAt)) + '</td><td>' + openBtn(o.id, SEL.processing === o.id) + '</td></tr>').join("") +
        '</tbody></table></div>'
      : '<div class="empty">Няма поръчки в обработка. Поръчка идва тук, когато потвърдите разкроя ѝ в „Разкрой“.</div>';
    $("workList").querySelectorAll("[data-wsel]").forEach(c => c.addEventListener("change", () => { if(c.checked) WSEL.add(c.dataset.wsel); else WSEL.delete(c.dataset.wsel); renderLists(); }));
    const mb = $("mergeBtn"); if(mb) mb.addEventListener("click", () => mergeOrders([...WSEL]));
    [["workList", "work"], ["procList", "processing"]].forEach(([el, page]) => {
      $(el).querySelectorAll("[data-row]").forEach(tr => tr.addEventListener("click", e => {
        if(e.target.closest("input,a")) return;
        const id = tr.dataset.row, close = SEL[page] === id;
        SEL[page] = close ? null : id;
        if(!close){ const rec = findOrder(id); TAB = rec && rec.noData ? "edit" : "print"; }
        openViewer(); renderLists();
        if(!close) $("viewer").scrollIntoView({ behavior:"smooth", block:"start" });
      }));
    });
  }

  /* ---------- archive: finished orders ---------- */
  function archMsg(m, k){ const e = $("archStatus"); if(e){ e.className = "status " + (k || ""); e.textContent = m; } }
  function renderArchive(){
    const q = ($("archSearch").value || "").toLowerCase().trim();
    const all = byStage("archived");
    let list = all.slice().sort((a, b) => (b.archivedAt || b.savedAt || "").localeCompare(a.archivedAt || a.savedAt || ""));
    if(q) list = list.filter(o => ((o.serial ? orderSerial(o.serial) : "") + " " + (o.orderNo || "") + " " + (o.name || "") + " " + (o.phone || "") + " " + (o.place || "")).toLowerCase().includes(q));
    $("archiveList").innerHTML = list.length
      ? '<div class="tw"><table class="cut arch"><thead><tr><th>№</th><th>Клиент</th><th>Телефон</th><th>Архивирана</th><th>Маси</th><th>Клиентска цена</th><th>Себестойност</th><th>Продажна</th><th>Доставка</th><th>Документ</th><th></th></tr></thead><tbody>' +
        list.map(o => '<tr>' +
          '<td class="size">' + esc(serTxt(o)) + '</td>' +
          '<td>' + esc(o.name || "—") + '</td>' +
          '<td>' + esc(o.phone || "—") + '</td>' +
          '<td>' + esc(fmtDate(o.archivedAt || o.savedAt)) + '</td>' +
          '<td class="q">' + itemsTxt(o) + kgCell(o) + '</td>' +
          '<td class="size">' + esc(eur2(o.clientPrice)) + '</td>' +
          '<td class="size">' + esc(eur2(o.cost)) + '</td>' +
          '<td class="size">' + esc(eur2(o.price)) + '</td>' +
          '<td>' + esc(o.place || "—") + (o.deliveryDate ? ' · ' + esc(o.deliveryDate) : "") + (o.waybill ? '<br><span class="muted">Еконт ' + esc(o.waybill) + '</span>' : '') + '</td>' +
          '<td>' + (o.hasDoc ? '<button class="btn small" data-doc="' + esc(o.id) + '" type="button">Отвори</button>' : '—') + '</td>' +
          '<td class="acts"><button class="btn small" data-back="' + esc(o.id) + '" type="button" title="Връща поръчката в „В обработка“">↶ В обработка</button> ' +
          '<button class="btn small" data-copy="' + esc(o.id) + '" type="button" title="Нова поръчка в „Разкрой“ със същите маси">Копие в Разкрой</button> ' +
          '<button class="btn danger" data-rm="' + esc(o.id) + '" type="button">Премахни</button></td>' +
        '</tr>').join("") + '</tbody></table></div>' +
        '<div class="muted" style="margin-top:6px">' + list.length + (q ? ' от ' + all.length : '') + (all.length === 1 ? ' поръчка' : ' поръчки') + '</div>'
      : '<div class="empty">' + (all.length ? "Няма съвпадения." : "Архивът е празен. Поръчка идва тук, когато натиснете „Архивирай“ в „В обработка“.") + '</div>';
    $("archiveList").querySelectorAll("[data-doc]").forEach(b => b.addEventListener("click", () => openDoc(b.dataset.doc)));
    $("archiveList").querySelectorAll("[data-back]").forEach(b => b.addEventListener("click", () => {
      const o = findOrder(b.dataset.back); if(!o) return;
      o.stage = "processing"; o.archivedAt = null; saveOrders(); renderArchive(); renderLists();
      archMsg("↶ " + serTxt(o) + " е върната в „В обработка“.", "ok");
    }));
    $("archiveList").querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => {
      const o = findOrder(b.dataset.copy); if(!o) return;
      const rec = makeRecord({ name:o.name, phone:o.phone, tables:o.tables }, "копие на " + serTxt(o));
      ORD.orders.push(rec); saveOrders();
      SEL.work = rec.id; TAB = "edit"; showPage("work");
      setStatus("Копие на " + serTxt(o) + " е добавено в Разкрой — проверете размерите и потвърдете разкроя.", "ok");
    }));
    $("archiveList").querySelectorAll("[data-rm]").forEach(b => b.addEventListener("click", async () => {
      if(b.dataset.armed !== "1"){ b.dataset.armed = "1"; b.textContent = "Сигурно? Натисни пак"; return; }
      const o = findOrder(b.dataset.rm);
      ORD.orders = ORD.orders.filter(x => x.id !== b.dataset.rm); saveOrders();
      if(o && o.hasDoc) await dropDoc(o.id);
      renderArchive(); archMsg("Премахната от архива.", "");
    }));
  }
  $("archSearch").addEventListener("input", renderArchive);

  // backup of every order (Разкрой, В обработка, Архив) with the documents
  $("archExport").addEventListener("click", async () => {
    saveOrders();
    archMsg("Подготвям копие с документите...", "");
    const out = { kind:"mpr-orders", v:2, saved:new Date().toISOString(), next:ORD.next, orders:[] };
    for(const o of ORD.orders){
      const rec = Object.assign({}, o);
      if(o.hasDoc){ try{ const d = await getDoc(o.id); if(d){ rec.doc = await blobToB64(d.blob); rec.docName = d.name; } }catch(e){} }
      out.orders.push(rec);
    }
    const url = URL.createObjectURL(new Blob([JSON.stringify(out)], { type:"application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "arhiv-poruchki-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    archMsg("⬇ Резервното копие е свалено (" + ORD.orders.length + " поръчки).", "ok");
  });
  $("archImport").addEventListener("click", () => $("archImportFile").click());
  $("archImportFile").addEventListener("change", async () => {
    const f = $("archImportFile").files[0]; $("archImportFile").value = ""; if(!f) return;
    try{
      const d = JSON.parse(await f.text());
      if(!d || !Array.isArray(d.orders)) throw new Error("bad");
      let n = 0;
      for(const o of d.orders){
        if(!o || !o.id || !Array.isArray(o.tables)) continue;
        if(!STAGES[o.stage]){ o.stage = "archived"; o.archivedAt = o.archivedAt || o.savedAt || ""; }   // copies made before the stages
        if(o.doc){ try{ await docPut(o.id, b64ToBlob(o.doc, "application/pdf"), o.docName || o.id + ".pdf"); o.hasDoc = true; o.docCloud = false; }catch(e){} delete o.doc; }
        const i = ORD.orders.findIndex(x => x.id === o.id);
        if(i >= 0) ORD.orders[i] = o; else ORD.orders.push(o);
        n++;
      }
      const top = Math.max(0, ...ORD.orders.map(o => +o.serial || 0));
      ORD.next = Math.max(ORD.next, +d.next || 1, top + 1);
      saveOrders(); renderArchive(); renderLists();
      archMsg("✓ Заредени " + n + " поръчки от копието (общо " + ORD.orders.length + ").", "ok");
    }catch(e){ archMsg("✕ Файлът не е резервно копие на поръчките.", "bad"); }
  });

  /* ---------- облак: синхронизиране между устройствата ----------
     Облакът (Supabase) пази всичко: поръчки, PDF-и, фира, настройки и поредните номера. Всяко устройство
     държи копие в браузъра — за бърза работа и без интернет — и праща/взема промените:
       • запис на ред: промяна на това устройство печели; промяна от друго устройство се взема; изтрито
         на едното се трие и на другото (сравнява се с последното синхронизирано състояние на всеки ред);
       • №/Ф- номерата се раздават от базата (take_serial), затова не се повтарят между устройствата;
       • PDF-ите се качват във фонов режим и се свалят при нужда на другите устройства. */
  var CLOUD = (window.Cloud && Cloud.configured) ? Cloud : null;
  var cloudReady = false, syncing = null, syncAgain = false, syncTimer = null;
  var SYNC_KEY = "mpr-sync-v1", BACKUP_KEY = "mpr-last-backup";
  var SY = (function(){ try{ return JSON.parse(localStorage.getItem(SYNC_KEY) || "null") || {}; }catch(e){ return {}; } })();
  ["orders","offcuts","kv"].forEach(k => { if(!SY[k] || typeof SY[k] !== "object") SY[k] = {}; });
  if(!Array.isArray(SY.docDel)) SY.docDel = [];
  function saveSyncMeta(){ try{ localStorage.setItem(SYNC_KEY, JSON.stringify(SY)); }catch(e){} }

  // key order does not matter (the database reorders JSON keys)
  function stable(v){
    if(Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
    if(v && typeof v === "object") return "{" + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ":" + stable(v[k])).join(",") + "}";
    return JSON.stringify(v === undefined ? null : v);
  }
  function hsh(v){ const s = stable(v); let h = 5381; for(let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36) + s.length.toString(36); }

  const saveOrdersLocal = () => { try{ localStorage.setItem(ORD_KEY, JSON.stringify(ORD)); }catch(e){} };
  const saveInvLocal = () => { try{ localStorage.setItem(INV_KEY, JSON.stringify(INV)); }catch(e){} };
  const saveSettingsLocal = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
  // поръчките от сайта, които вече са взети (виж pullInbox)
  const INBOX_KEY = "mpr-inbox-done";
  let INBOX_DONE = (() => { try{ const d = JSON.parse(localStorage.getItem(INBOX_KEY) || "null"); return d && Array.isArray(d.names) ? d : { names:[] }; }catch(e){ return { names:[] }; } })();
  const saveInboxDone = () => { try{ localStorage.setItem(INBOX_KEY, JSON.stringify(INBOX_DONE)); }catch(e){} };
  const COLS = {
    orders:{ table:"orders", rows:() => ORD.orders.map(o => ({ id:o.id, data:o })),
      apply:(takes, drops) => {
        takes.forEach(r => { const d = Object.assign({}, r.data, { id:r.id }), ex = ORD.orders.find(o => o.id === r.id);
          if(ex){ Object.keys(ex).forEach(k => delete ex[k]); Object.assign(ex, d); } else ORD.orders.push(d); });
        if(drops.length) ORD.orders = ORD.orders.filter(o => !drops.includes(o.id));
        saveOrdersLocal(); setTimeout(() => { if(refreshPrices(false)) renderLists(); }, 0); } },
    offcuts:{ table:"offcuts", rows:() => INV.items.map(o => ({ id:o.id, data:o })),
      apply:(takes, drops) => {
        takes.forEach(r => { const d = Object.assign({}, r.data, { id:r.id }), i = INV.items.findIndex(o => o.id === r.id);
          if(i >= 0) INV.items[i] = d; else INV.items.push(d); });
        if(drops.length) INV.items = INV.items.filter(o => !drops.includes(o.id));
        saveInvLocal(); } },
    kv:{ table:"kv", rows:() => [{ id:"settings", data:S }, { id:"invDone", data:INV.done }, { id:"partsLib", data:LIB }, { id:"inboxDone", data:INBOX_DONE }],
      apply:(takes) => {
        takes.forEach(r => {
          if(r.id === "settings"){ S = Object.assign({}, DEFAULTS, r.data || {}); if(migrateSettings(S)) setTimeout(saveSettings, 0); else saveSettingsLocal(); }
          if(r.id === "invDone"){ INV.done = r.data || {}; saveInvLocal(); }
          if(r.id === "inboxDone"){ INBOX_DONE = r.data && Array.isArray(r.data.names) ? r.data : { names:[] }; saveInboxDone(); }
          if(r.id === "partsLib"){ LIB = { items:((r.data && r.data.items) || []).map(normPart), assemblies:((r.data && r.data.assemblies) || []).map(x => normAsm(x)) }; try{ localStorage.setItem(LIB_KEY, JSON.stringify(LIB)); }catch(e){} } }); } },
  };
  const rowData = (name, id) => { const r = COLS[name].rows().find(x => x.id === id); return r ? r.data : undefined; };
  function dirtyCount(){
    let n = 0;
    Object.keys(COLS).forEach(name => {
      const snap = SY[name], ids = new Set();
      COLS[name].rows().forEach(r => { ids.add(r.id); if(!snap[r.id] || snap[r.id].h !== hsh(r.data)) n++; });
      Object.keys(snap).forEach(id => { if(!ids.has(id)) n++; });
    });
    return n + SY.docDel.length + ORD.orders.filter(o => o.hasDoc && !o.docCloud).length;
  }

  // one collection: three-way merge against the last synced state of every row
  async function syncCol(name){
    const C = COLS[name], snap = SY[name];
    const local = new Map(C.rows().map(r => [r.id, r]));
    const remote = new Map((await CLOUD.list(C.table)).map(r => [r.id, r.updated_at]));
    const need = [...remote.keys()].filter(id => !snap[id] || snap[id].u !== remote.get(id));
    const fetched = new Map((need.length ? await CLOUD.fetchRows(C.table, need) : []).map(r => [r.id, r]));
    const ups = [], dels = [], takes = [], drops = [];
    new Set([...local.keys(), ...remote.keys(), ...Object.keys(snap)]).forEach(id => {
      const l = local.get(id), s = snap[id], ru = remote.get(id);
      if(l){
        const h = hsh(l.data);
        if(!s && ru !== undefined){ if(fetched.has(id)) takes.push(fetched.get(id)); }        // first sync of this device: the cloud's copy wins
        else if(!s || s.h !== h) ups.push({ id, h, body:JSON.parse(JSON.stringify(l.data)) }); // changed here
        else if(ru === undefined) drops.push(id);                                              // deleted elsewhere
        else if(s.u !== ru && fetched.has(id)) takes.push(fetched.get(id));                    // changed elsewhere
      }else if(s){
        if(ru === undefined) delete snap[id];
        else if(s.u !== ru){ if(fetched.has(id)) takes.push(fetched.get(id)); }                // changed elsewhere after we deleted
        else dels.push(id);                                                                    // deleted here
      }else if(ru !== undefined && fetched.has(id)) takes.push(fetched.get(id));               // new elsewhere
    });
    if(takes.length || drops.length){
      C.apply(takes, drops);
      takes.forEach(r => { snap[r.id] = { h:hsh(rowData(name, r.id)), u:r.updated_at }; });
      drops.forEach(id => delete snap[id]);
    }
    if(ups.length){
      const res = await CLOUD.upsert(C.table, ups.map(u => ({ id:u.id, data:u.body })));
      const at = new Map(res.map(x => [x.id, x.updated_at]));
      ups.forEach(u => { if(at.has(u.id)) snap[u.id] = { h:u.h, u:at.get(u.id) }; });
    }
    if(dels.length){ await CLOUD.remove(C.table, dels); dels.forEach(id => delete snap[id]); }
    return { ids:takes.map(r => r.id).concat(drops), any:takes.length + drops.length > 0 };
  }
  async function syncCounters(){
    const c = await CLOUD.counters();
    let changed = false;
    for(const [name, box] of [["order", ORD], ["offcut", INV]]){
      const cv = +c[name] || 0;
      if(box.next > cv) await CLOUD.rpc("take_serial", { p_name:name, p_count:0, p_min:box.next });   // the cloud must not hand out numbers we already used
      else if(cv > box.next){ box.next = cv; changed = true; }
    }
    if(changed){ saveOrdersLocal(); saveInvLocal(); }
  }
  async function uploadDocs(){
    let n = 0;
    for(const o of ORD.orders.slice()){
      if(!o.hasDoc || o.docCloud) continue;
      let d = null; try{ d = await docGet(o.id); }catch(e){}
      if(!d) continue;                                  // the PDF is on another device that has not uploaded it yet
      await CLOUD.docUp(o.id, d.blob);
      o.docCloud = true; n++;
    }
    if(n) saveOrdersLocal();
  }
  async function processDocDeletes(){
    if(!SY.docDel.length) return;
    const list = SY.docDel.slice();
    await CLOUD.docRemove(list);
    SY.docDel = SY.docDel.filter(id => !list.includes(id));
  }

  async function syncNow(){
    if(!CLOUD || !cloudReady) return;
    if(syncing){ syncAgain = true; return syncing; }
    syncing = (async () => {
      const changed = { orders:[], offcuts:false, kv:false };
      try{
        syncState("busy");
        await uploadDocs();
        await processDocDeletes();
        const o = await syncCol("orders"); changed.orders = o.ids;
        changed.offcuts = (await syncCol("offcuts")).any;
        changed.kv = (await syncCol("kv")).any;
        await syncCounters();
        // след поръчките и kv — за да се знае кои вече са взети (и от друго устройство); новите се качват при следващия кръг
        if(await pullInbox()) syncAgain = true;
        showInboxWant();
        saveSyncMeta();
        syncState(dirtyCount() ? "pending" : "ok");
      }catch(e){
        saveSyncMeta();
        if(e && e.status === 401){ syncState("error", { message:"Входът е изтекъл — влезте отново." }); }
        else syncState(e && e.offline ? "offline" : "error", e);
      }finally{ syncing = null; }
      afterRemoteChange(changed);
      if(syncAgain){ syncAgain = false; syncNow(); }
    })();
    return syncing;
  }
  // поръчките, пратени от сайта по WhatsApp: PDF-ът е в кофа "inbox" → в „Разкрой“. Файлът остава в кофата
  // (линкът от съобщението — poruchka.html — го показва); взетите се помнят в INBOX_DONE (синхронизира се, kv "inboxDone")
  const INBOX_WANT = (() => { try{ return new URLSearchParams(location.search).get("inbox") || ""; }catch(e){ return ""; } })();
  let inboxBad = new Set(), inboxOff = false;
  async function pullInbox(){
    if(inboxOff || !CLOUD.inboxList) return false;
    let names;
    try{ names = await CLOUD.inboxList(); }
    catch(e){ if(e && e.status && e.status !== 401){ inboxOff = true; console.warn("inbox:", e.message); return false; } throw e; }   // кофата още не е създадена — не пречи на останалото
    const done = new Set(INBOX_DONE.names); let got = 0;
    for(const name of names.slice().reverse().filter(n => !done.has(n) && !inboxBad.has(n))){   // по-старите първо
      if(!ORD.orders.some(o => o.docName === name)){
        const blob = await CLOUD.inboxDown(name); if(!blob){ inboxBad.add(name); continue; }
        const rec = await loadFiles([new File([blob], name, { type:"application/pdf" })], { quiet:true, source:"сайт · WhatsApp" });
        if(!rec){ inboxBad.add(name); continue; }   // не се прочете — не се маркира (за проверка на ръка)
        got++;
      }
      done.add(name);
    }
    // помнят се само файловете, които още са в списъка (последните 100) — списъкът не расте безкрай
    const keep = names.filter(n => done.has(n));
    if(keep.join() !== INBOX_DONE.names.join()){ INBOX_DONE = { names:keep }; saveInboxDone(); got++; }
    return got > 0;
  }
  // линкът от съобщението (admin/?inbox=<файл>) — отваря тази поръчка, щом е в списъка
  function showInboxWant(){
    if(INBOX_WANT && !inboxShown){
      const o = ORD.orders.find(x => x.docName === INBOX_WANT);
      if(o){ inboxShown = true; try{ history.replaceState(null, "", location.pathname); }catch(e){}
        if(o.stage === "new"){ SEL.work = o.id; TAB = "print"; showPage("work"); } }
    }
  }
  let inboxShown = false;
  function cloudDirty(){
    if(!CLOUD || !cloudReady) return;
    syncState("pending");
    clearTimeout(syncTimer); syncTimer = setTimeout(syncNow, 800);
  }
  // redraw what another device changed (only what is affected)
  function afterRemoteChange(ch){
    if(!ch.orders.length && !ch.offcuts && !ch.kv) return;
    if(ch.kv){ buildSettings(); if(PAGE === "designer") renderDzLib(); }
    if(ch.offcuts) renderStock();
    renderLists();
    if(PAGE === "archive") renderArchive();
    if(order && ch.orders.includes(order.id)) openViewer();
    else if(order && (ch.offcuts || ch.kv)) recompute();
    else if(!order && (PAGE === "work" || PAGE === "processing") && SEL[PAGE]) openViewer();
    renderDataInfo();
  }

  // serial numbers: from the cloud when there is one (unique across devices), otherwise locally
  async function takeSerials(name, count){
    const box = name === "order" ? ORD : INV;
    if(!CLOUD){ const f = box.next; box.next += count; return f; }
    if(!cloudReady) throw Object.assign(new Error("not ready"), { offline:true });
    const f = +(await CLOUD.rpc("take_serial", { p_name:name, p_count:count, p_min:box.next }));
    if(!(f > 0)) throw new Error("Облакът не върна номер.");
    box.next = Math.max(box.next, f + count);
    return f;
  }
  // the PDF of an order: this device first, then the cloud (and keep a copy here)
  async function getDoc(id){
    let d = null; try{ d = await docGet(id); }catch(e){}
    if(d || !CLOUD || !cloudReady) return d;
    const blob = await CLOUD.docDown(id);
    if(!blob) return null;
    const rec = findOrder(id), name = (rec && rec.docName) || ("poruchka-" + id + ".pdf");
    try{ await docPut(id, blob, name); }catch(e){}
    return { blob, name };
  }
  async function dropDoc(id){
    try{ await docDel(id); }catch(e){}
    if(CLOUD){ SY.docDel.push(id); saveSyncMeta(); cloudDirty(); }
  }
  function barMsg(m, k){ const e = $("barStatus"); if(e){ e.className = "status " + (k || ""); e.textContent = m; } }

  function syncState(st, e){
    const el = $("syncState"); if(!el) return;
    const T = { ok:"☁ Записано в облака", busy:"☁ Синхронизиране…", pending:"☁ Записва…", offline:"⚠ Без връзка — пази се тук",
                error:"⚠ Облакът не записа", local:"Само на това устройство" };
    el.hidden = false; el.className = "sync noprint " + st; el.textContent = T[st] || st;
    el.title = st === "offline" ? "Няма връзка с облака. Промените се пазят на това устройство и ще се качат, когато връзката се върне."
             : st === "error" ? ((e && e.message) || "Грешка") : st === "local" ? "Облакът не е настроен — данните са само в този браузър." : "";
    renderDataInfo();
  }
  function renderDataInfo(){
    const el = $("dataInfo"); if(!el) return;
    const last = (() => { try{ return localStorage.getItem(BACKUP_KEY) || ""; }catch(e){ return ""; } })();
    el.innerHTML = (CLOUD
      ? 'Данните се пазят <b>в облака</b>' + (CLOUD.email() ? ' (вход: ' + esc(CLOUD.email()) + ')' : '') + ' и са достъпни от всяко устройство след вход. ' +
        'Това устройство държи копие за работа без интернет' + (cloudReady && dirtyCount() ? ' — <b>' + dirtyCount() + ' промени чакат качване</b>.' : '.')
      : '<b>Облакът не е настроен</b> — данните са само в този браузър. Изтриване на „бисквитки и данни на сайтове“ ги изтрива.') +
      '<br>Последно пълно резервно копие от това устройство: <b>' + (last ? esc(fmtDT(last)) : 'никога') + '</b>.';
    const nag = $("backupNag");
    if(nag){
      const days = last ? (Date.now() - new Date(last)) / 864e5 : Infinity, has = ORD.orders.length > 0;
      const lim = CLOUD ? 30 : 7;
      nag.hidden = !(has && days > lim);
      nag.textContent = "⚠ " + (last ? "Последното пълно резервно копие е отпреди " + Math.floor(days) + " дни." : "Още няма пълно резервно копие.") +
        " Свалете ново от Настройки → „Свали пълно резервно копие“" + (CLOUD ? " (облакът на безплатния план няма автоматични копия)." : ".");
    }
  }

  // full backup: orders with their PDFs, offcut store, settings, serial counters — one file
  $("repriceArch").addEventListener("click", () => {
    const b = $("repriceArch");
    if(b.dataset.armed !== "1"){ b.dataset.armed = "1"; b.textContent = "Сигурно? Натиснете пак"; setTimeout(() => { b.dataset.armed = ""; b.textContent = "Преизчисли и архива по текущата формула"; }, 4000); return; }
    b.dataset.armed = ""; b.textContent = "Преизчисли и архива по текущата формула";
    const n = refreshPrices(true); renderLists(); if(PAGE === "archive") renderArchive();
    $("dataStatus").textContent = "✓ Преизчислени " + n + " поръчки (клиентска цена и себестойност; продажната цена не е пипана).";
  });
  $("fullExport").addEventListener("click", async () => {
    const st = $("dataStatus"); st.className = "status"; st.textContent = "Подготвям копието с документите...";
    const orders = [];
    for(const o of ORD.orders){
      const rec = Object.assign({}, o);
      if(o.hasDoc){ try{ const d = await getDoc(o.id); if(d){ rec.doc = await blobToB64(d.blob); rec.docName = d.name; } }catch(e){} }
      orders.push(rec);
    }
    const out = { kind:"mpr-full", v:1, saved:new Date().toISOString(), settings:S,
                  orders:{ next:ORD.next, orders }, offcuts:{ next:INV.next, items:INV.items, done:INV.done } };
    const url = URL.createObjectURL(new Blob([JSON.stringify(out)], { type:"application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "admin-pylno-kopie-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
    try{ localStorage.setItem(BACKUP_KEY, new Date().toISOString()); }catch(e){}
    st.className = "status ok"; st.textContent = "⬇ Свалено: " + ORD.orders.length + " поръчки, " + INV.items.length + " парчета фира и настройките. Пазете файла на сигурно място (напр. Google Drive).";
    renderDataInfo();
  });
  $("fullImport").addEventListener("click", () => $("fullImportFile").click());
  $("fullImportFile").addEventListener("change", async () => {
    const f = $("fullImportFile").files[0]; $("fullImportFile").value = ""; if(!f) return;
    const st = $("dataStatus");
    try{
      const d = JSON.parse(await f.text());
      if(!d || d.kind !== "mpr-full") throw new Error("bad");
      let no = 0, nf = 0;
      for(const o of (d.orders && d.orders.orders) || []){
        if(!o || !o.id || !Array.isArray(o.tables)) continue;
        if(!STAGES[o.stage]){ o.stage = "archived"; o.archivedAt = o.archivedAt || o.savedAt || ""; }
        if(o.doc){ try{ await docPut(o.id, b64ToBlob(o.doc, "application/pdf"), o.docName || o.id + ".pdf"); o.hasDoc = true; o.docCloud = false; }catch(e){} delete o.doc; }
        const i = ORD.orders.findIndex(x => x.id === o.id);
        if(i >= 0) ORD.orders[i] = o; else ORD.orders.push(o);
        no++;
      }
      ORD.next = Math.max(ORD.next, +(d.orders && d.orders.next) || 1, 1 + Math.max(0, ...ORD.orders.map(o => +o.serial || 0)));
      const off = d.offcuts || {};
      (off.items || []).forEach(o => { if(o && o.id && +o.w > 0 && +o.h > 0 && !INV.items.some(x => x.id === o.id)){ INV.items.push(o); nf++; } });
      Object.assign(INV.done, off.done || {});
      INV.next = Math.max(INV.next, +off.next || 1, 1 + Math.max(0, ...INV.items.map(o => +String(o.id).replace(/\D/g, "") || 0)));
      if(d.settings) S = Object.assign({}, DEFAULTS, d.settings);
      saveSettings(); saveInv(); saveOrders();
      buildSettings(); renderStock(); renderLists(); renderArchive(); openViewer();
      st.className = "status ok"; st.textContent = "✓ Заредено: " + no + " поръчки, " + nf + " нови парчета фира и настройките." + (CLOUD ? " Качват се в облака..." : "");
    }catch(e){ st.className = "status bad"; st.textContent = "✕ Файлът не е пълно резервно копие на админа."; }
  });

  // logout: the data stays in the cloud; the copy on this device is removed
  $("logoutBtn").addEventListener("click", async () => {
    const b = $("logoutBtn");
    if(CLOUD && cloudReady){ await syncNow(); }
    const pending = CLOUD && cloudReady ? dirtyCount() : 0;
    if(b.dataset.armed !== "1"){
      b.dataset.armed = "1";
      b.textContent = pending ? "⚠ " + pending + " промени не са качени — натисни пак, за да излезеш все пак" : "Изход — натисни пак (данните остават в облака)";
      return;
    }
    await (CLOUD ? CLOUD.logout() : Promise.resolve());
    [ORD_KEY, OLD_ARCH_KEY, INV_KEY, KEY, SYNC_KEY].forEach(k => { try{ localStorage.removeItem(k); }catch(e){} });
    try{ indexedDB.deleteDatabase(DB_NAME); }catch(e){}
    location.reload();
  });

  function startCloud(){
    if(!CLOUD || cloudReady) return;
    cloudReady = true;
    $("menuAccount").hidden = false; $("menuEmail").textContent = CLOUD.email();
    syncNow();
    setInterval(() => { if(document.visibilityState === "visible") syncNow(); }, 60000);
    window.addEventListener("focus", () => syncNow());
    window.addEventListener("online", () => syncNow());
    document.addEventListener("visibilitychange", () => { if(document.visibilityState === "visible") syncNow(); });
  }

  /* ---------- Конструктор: детайли от лист (тави, кутии, плотове, Z-профили...) ----------
     Детайл = дъно L × W (външни размери) + верига огъвания по всяка от 4-те страни.
     Всеки сегмент от веригата: дължина (външен размер, както на чертеж) и посока в сечението:
     ↑ нагоре, ↓ надолу, → навън, ← навътре. Перпендикулярна посока = огъване 90°, обратна = подгъвка 180°.
     Заготовка = дъно + сегментите − корекция за всяко огъване (Настройки: 90° и 180°; или за детайла).
     В ъглите, където и двете съседни страни имат огъвания, се изрязва квадрат (широчина × широчина на перата). */
  const PART_DIRS = { up:"↑ нагоре", down:"↓ надолу", out:"→ навън", in:"← навътре" };
  const PART_EDGES = [["front","Отпред"],["back","Отзад"],["left","Ляво"],["right","Дясно"]];
  const isVertDir = d => d === "up" || d === "down";
  const bendAngle = (a, b) => isVertDir(a) !== isVertDir(b) ? 90 : (a === b ? 0 : 180);
  const newPid = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function normPart(x){
    const p = x || {};
    const seg = s => ({ len:Math.max(0, +s.len || 0), dir:PART_DIRS[s.dir] ? s.dir : "up" });
    const edges = {};
    PART_EDGES.forEach(([e]) => { edges[e] = ((p.edges && p.edges[e]) || []).map(seg); });
    return { pid:p.pid || newPid(), name:String(p.name || "Детайл"), qty:Math.max(1, Math.round(+p.qty || 1)), th:+p.th > 0 ? +p.th : 1.5,
      L:Math.max(0, +p.L || 0), W:Math.max(0, +p.W || 0), bd90:Math.max(0, +p.bd90 || 0), bd180:Math.max(0, +p.bd180 || 0),
      edges, holes:(p.holes || []).map(h => ({ w:Math.max(0, +h.w || 0), h:Math.max(0, +h.h || 0), x:h.x === "" || h.x == null ? null : +h.x, y:h.y === "" || h.y == null ? null : +h.y })),
      notes:String(p.notes || "") };
  }
  function partGeo(p){
    const b90 = +p.bd90 > 0 ? +p.bd90 : (+S.bd90 || 0), b180 = +p.bd180 > 0 ? +p.bd180 : (+S.bd180 || 0);
    const ded = a => a === 180 ? b180 : a === 90 ? b90 : 0;
    const warns = [], ch = {};
    PART_EDGES.forEach(([e, name]) => {
      const segs = (p.edges[e] || []).filter(s => +s.len > 0);
      let prev = "out";
      const angles = segs.map(s => { const a = bendAngle(prev, s.dir); prev = s.dir; return a; });
      angles.forEach((a, i) => { if(a === 0) warns.push(name + ": сегмент " + (i + 1) + " е в същата посока като " + (i ? "предишния" : "дъното") + " — няма огъване (слейте ги)."); });
      const flats = segs.map((s, i) => +s.len - ded(angles[i]) / 2 - (i < segs.length - 1 ? ded(angles[i + 1]) / 2 : 0));
      flats.forEach((f, i) => { if(f <= 0) warns.push(name + ": сегмент " + (i + 1) + " (" + segs[i].len + " мм) е по-къс от корекцията за огъване."); });
      const flat = flats.reduce((a, b) => a + b, 0);
      const lines = []; let c = 0;
      segs.forEach((s, i) => { lines.push({ at:c, fromEdge:0, angle:angles[i], dir:s.dir }); c += flats[i]; });
      lines.forEach(l => { l.fromEdge = flat - l.at; });
      ch[e] = { name, segs, angles, flats, flat, lines, baseLoss:segs.length ? ded(angles[0]) / 2 : 0, bends:segs.length };
    });
    const Lf = p.L - ch.left.baseLoss - ch.right.baseLoss, Wf = p.W - ch.front.baseLoss - ch.back.baseLoss;
    const BW = Lf + ch.left.flat + ch.right.flat, BH = Wf + ch.front.flat + ch.back.flat;
    const corner = (a, b) => (ch[a].flat > 0 && ch[b].flat > 0) ? [ch[a].flat, ch[b].flat] : null;   // [x, y] size of the cut
    const notches = { bl:corner("left", "front"), br:corner("right", "front"), tl:corner("left", "back"), tr:corner("right", "back") };
    const holes = p.holes.filter(h => h.w > 0 && h.h > 0).map(h => {
      const x = h.x == null ? (Lf - h.w) / 2 : h.x, y = h.y == null ? (Wf - h.h) / 2 : h.y;
      if(x < 0 || y < 0 || x + h.w > Lf || y + h.h > Wf) warns.push("Отвор " + h.w + " × " + h.h + " мм излиза извън дъното.");
      return { w:h.w, h:h.h, x, y };
    });
    const area = BW * BH - Object.values(notches).filter(Boolean).reduce((a, n) => a + n[0] * n[1], 0) - holes.reduce((a, h) => a + h.w * h.h, 0);
    if(p.L <= 0 || p.W <= 0) warns.push("Въведете размерите на дъното.");
    const bends = PART_EDGES.reduce((a, [e]) => a + ch[e].bends, 0);
    return { ch, Lf, Wf, BW, BH, notches, holes, area, kg:Math.max(0, area) / 1e6 * p.th * 7.93, bends, warns, b90, b180 };
  }
  const profileTxt = c => c.segs.map((s, i) => s.len + " " + PART_DIRS[s.dir].split(" ")[0] + (c.angles[i] === 180 ? " (подгъвка 180°)" : "")).join(" · ");

  // flat blank (top view) with bend lines, corner cuts and openings + a cross-section of every bent edge
  function partSvg(p, g){
    const W = g.BW, H = g.BH; if(!(W > 0 && H > 0)) return "";
    const k = Math.min(560 / W, 300 / H), X0 = 70, Y0 = 46;
    const x = v => (X0 + v * k).toFixed(1), y = v => (Y0 + v * k).toFixed(1);
    const L = g.ch.left.flat, R = g.ch.right.flat, T = g.ch.back.flat, B = g.ch.front.flat;
    const xa = L, xb = L + g.Lf, ya = T, yb = T + g.Wf, n = g.notches;
    const pts = [];
    if(n.tl) pts.push([xa, 0]); else pts.push([0, 0]);
    if(n.tr) pts.push([xb, 0], [xb, ya], [W, ya]); else pts.push([W, 0]);
    if(n.br) pts.push([W, yb], [xb, yb], [xb, H]); else pts.push([W, H]);
    if(n.bl) pts.push([xa, H], [xa, yb], [0, yb]); else pts.push([0, H]);
    if(n.tl) pts.push([0, ya], [xa, ya]);
    let s = '<polygon points="' + pts.map(q => x(q[0]) + "," + y(q[1])).join(" ") + '" fill="#eef5ff" stroke="#1e3a5f" stroke-width="2"/>';
    const st = a => a === 180 ? 'stroke="#ea580c" stroke-width="2" stroke-dasharray="3 3"' : 'stroke="#dc2626" stroke-width="2" stroke-dasharray="7 4"';
    const ln = (x1, y1, x2, y2, a) => '<line x1="' + x(x1) + '" y1="' + y(y1) + '" x2="' + x(x2) + '" y2="' + y(y2) + '" ' + st(a) + '/>';
    g.ch.front.lines.forEach(l => s += ln(xa, yb + l.at, xb, yb + l.at, l.angle));
    g.ch.back.lines.forEach(l => s += ln(xa, ya - l.at, xb, ya - l.at, l.angle));
    g.ch.left.lines.forEach(l => s += ln(xa - l.at, ya, xa - l.at, yb, l.angle));
    g.ch.right.lines.forEach(l => s += ln(xb + l.at, ya, xb + l.at, yb, l.angle));
    g.holes.forEach(h => s += '<rect x="' + x(xa + h.x) + '" y="' + y(yb - h.y - h.h) + '" width="' + (h.w * k).toFixed(1) + '" height="' + (h.h * k).toFixed(1) +
      '" fill="#fff" stroke="#7c3aed" stroke-width="1.5" stroke-dasharray="5 3"/><text x="' + x(xa + h.x + h.w / 2) + '" y="' + y(yb - h.y - h.h / 2) +
      '" text-anchor="middle" font-size="11" fill="#6d28d9">отвор ' + fmt(h.w) + '×' + fmt(h.h) + '</text>');
    const t = (tx, ty, str, o) => '<text x="' + tx + '" y="' + ty + '" ' + (o || '') + '>' + str + '</text>';
    s += t(x(xa + g.Lf / 2), (+y(ya) + 16).toFixed(1), "дъно " + fmt(p.L) + " × " + fmt(p.W), 'text-anchor="middle" font-size="12" font-weight="700" fill="#15223a"');
    s += t(x(W / 2), Y0 - 22, "заготовка " + fmt(W) + " мм", 'text-anchor="middle" font-size="13" font-weight="700" fill="#15223a"');
    s += '<line x1="' + x(0) + '" y1="' + (Y0 - 14) + '" x2="' + x(W) + '" y2="' + (Y0 - 14) + '" stroke="#475569"/>';
    s += t(X0 - 18, y(H / 2), "заготовка " + fmt(H) + " мм", 'text-anchor="middle" font-size="13" font-weight="700" fill="#15223a" transform="rotate(-90 ' + (X0 - 18) + ' ' + y(H / 2) + ')"');
    s += t(x(W / 2), (+y(H) + 15).toFixed(1), "ОТПРЕД", 'text-anchor="middle" font-size="11" fill="#64748b"');
    const topH = Y0 + H * k + 30;
    // cross-sections, side by side under the blank
    const edgesBent = PART_EDGES.filter(([e]) => g.ch[e].segs.length);
    const maxSeg = Math.max(10, ...edgesBent.flatMap(([e]) => g.ch[e].segs.map(q => q.len)));
    // segments in proportion, but never too short to read (like the table fold schemes)
    const kp = Math.min(2.4, 100 / maxSeg), segPx = v => Math.max(24, v * kp), boxW = 200, boxH = 290;
    let cs = "";
    edgesBent.forEach(([e, name], i) => {
      const c = g.ch[e], ox = 20 + i * boxW, oy = topH + 20, cx0 = ox + 70, cy0 = oy + 145;
      let px = cx0, py = cy0, path = 'M' + (cx0 - 55) + ',' + cy0 + ' L' + cx0 + ',' + cy0, labels = "";
      let prev = "out";
      c.segs.forEach((sg, j) => {
        const v = { out:[1, 0], in:[-1, 0], up:[0, -1], down:[0, 1] }[sg.dir];
        if(bendAngle(prev, sg.dir) === 180){ const off = isVertDir(sg.dir) ? [6, 0] : [0, -6]; px += off[0]; py += off[1]; path += ' L' + px + ',' + py; }
        const nx = px + v[0] * segPx(sg.len), ny = py + v[1] * segPx(sg.len);
        path += ' L' + nx.toFixed(1) + ',' + ny.toFixed(1);
        // vertical: number beside the segment (on the side away from the base); horizontal: above or below it
        const side = sg.dir === "in" ? 1 : -1;
        const mx = (px + nx) / 2 + (isVertDir(sg.dir) ? 9 : 0), my = (py + ny) / 2 + (isVertDir(sg.dir) ? 4 : (side > 0 ? 15 : -8));
        labels += '<text x="' + mx.toFixed(1) + '" y="' + my.toFixed(1) + '" font-size="12" font-weight="700" fill="#1552c7"' + (isVertDir(sg.dir) ? '' : ' text-anchor="middle"') + '>' + fmt(sg.len) + '</text>';
        px = nx; py = ny; prev = sg.dir;
      });
      cs += '<text x="' + ox + '" y="' + (oy + 4) + '" font-size="12" font-weight="700" fill="#15223a">' + esc(name) + ' — сечение</text>' +
        '<path d="' + path + '" fill="none" stroke="#15223a" stroke-width="3.5" stroke-linejoin="miter"/>' + labels +
        '<text x="' + (cx0 - 55) + '" y="' + (cy0 + 16) + '" font-size="10" fill="#64748b">дъно</text>';
    });
    const VW = Math.max(X0 + W * k + 30, 20 + edgesBent.length * boxW), VH = topH + (edgesBent.length ? boxH : 0) + 24;
    const legend = '<line x1="20" y1="' + (VH - 10) + '" x2="54" y2="' + (VH - 10) + '" ' + st(90) + '/><text x="60" y="' + (VH - 6) + '" font-size="11" fill="#334155">огъване 90°</text>' +
      '<line x1="160" y1="' + (VH - 10) + '" x2="194" y2="' + (VH - 10) + '" ' + st(180) + '/><text x="200" y="' + (VH - 6) + '" font-size="11" fill="#334155">подгъвка 180°</text>';
    return '<figure class="scheme"><svg viewBox="0 0 ' + VW.toFixed(0) + ' ' + VH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
      s + cs + legend + '</svg><figcaption>' + esc(p.name) + ' · заготовка ' + fmt(W) + ' × ' + fmt(H) + ' мм · горе = отзад · сеченията: размерите са външни; дъното е вляво от всяко сечение · огъванията в пропорция, дъното не е в мащаб</figcaption></figure>';
  }
  // the cut-list entry of one part (like computeTable for a table)
  function computePart(p, idx){
    const g = partGeo(p), tag = p.tag || ("Д" + (idx + 1));
    const n = g.notches, cuts = [["отпред ляво", n.bl], ["отпред дясно", n.br], ["отзад ляво", n.tl], ["отзад дясно", n.tr]].filter(c => c[1]);
    const note = "Готов: дъно " + fmt(p.L) + " × " + fmt(p.W) + " мм. " +
      PART_EDGES.filter(([e]) => g.ch[e].segs.length).map(([e, name]) => name + ": " + profileTxt(g.ch[e])).join("; ") + ". " +
      (cuts.length ? "Изрези в ъглите: " + cuts.map(c => c[0] + " " + fmt(c[1][0]) + "×" + fmt(c[1][1])).join(", ") + " мм. " : "") +
      (g.holes.length ? "Отвори: " + g.holes.map(h => fmt(h.w) + "×" + fmt(h.h) + " (на " + fmt(h.x) + " от ляво, " + fmt(h.y) + " от предната линия)").join(", ") + ". " : "") +
      "Корекция: " + fmt(g.b90) + " мм/90°" + (g.ch && Object.values(g.ch).some(c => c.angles.includes(180)) ? ", " + fmt(g.b180) + " мм/180°" : "") + ". Виж схемата.";
    const rows = [{ kind:"sheet", part:p.name, mat:"Лист инокс " + p.th + " мм", size:fmt(g.BW) + " × " + fmt(g.BH), qty:1, note }];
    const bendRows = PART_EDGES.filter(([e]) => g.ch[e].segs.length).map(([e, name]) => {
      const c = g.ch[e];
      return { side:name, profile:profileTxt(c), lines:c.lines.slice().reverse().map(l => fmt(l.fromEdge) + (l.angle === 180 ? " (180°)" : "")).join(" → ") };
    });
    return { g, tag, rows, bendRows, sheets:[{ label:tag, w:g.BW, h:g.BH, th:p.th }], warns:g.warns };
  }
  // client price of a part: like the tables — blank area + bends, with the markup (no welds)
  function partPrice(p){
    const g = partGeo(p);
    return (Math.max(0, g.area) / 1e6 * PRICE.sheetM2 * (p.th / 1.5) * (1 + PRICE.markupPct / 100) + g.bends * PRICE.bend) * p.qty;   // огъванията — без надценка
  }
  // цената преди отстъпката (маси + детайли + елементи)
  function orderGross(o){
    const t = priceFor({ tables:(o.tables || []).map(normTable), racks:(o.racks || []).map(normRack), cstands:(o.cstands || []).map(normCstand), shelvs:(o.shelvs || []).map(normShelv), cabs:(o.cabs || []).map(normCab) });
    const parts = (o.parts || []).map(normPart).reduce((a, p) => a + partPrice(p), 0);
    const asms = (o.assemblies || []).map(x => normAsm(x)).reduce((a, x) => a + asmPrice(x), 0);
    return (t ? t.total : 0) + parts + asms;
  }
  // промокодът намалява цялата поръчка (същите кодове като в клиентската форма)
  function orderClientPrice(o){ const g = orderGross(o), pc = promoOf(o.promo); return pc ? g * (1 - pc.pct / 100) : g; }
  // print card of an element: the assembled 3D view, its parts and the welds
  function asmCard(a, ai){
    const r = asmSvg(a, { yaw:-0.55, pitch:0.62 }, { tags:a.items.map((x, j) => asmTag(ai, j)), VW:720, VH:380 }), J = asmJoints(a);
    return '<div class="card asmcard"><h2>Елемент Е' + (ai + 1) + ' · ' + esc(a.name) + (a.qty > 1 ? ' — ' + a.qty + ' бр.' : '') + '</h2>' +
      '<div class="printsum">Габарит: <b>' + r.size.map(v => fmt(v)).join(" × ") + ' мм</b> · детайли: <b>' + a.items.length + '</b> · заварки: <b>' + J.filter(j => j.on).length + '</b>' +
        (a.notes.trim() ? '<br><b>Бележка:</b> ' + esc(a.notes) : '') + '</div>' +
      '<figure class="scheme"><svg viewBox="0 0 ' + r.VW + ' ' + r.VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif" style="background:#f8fafc">' + r.svg + '</svg>' +
        '<figcaption>Сглобен вид · оранжево = заварка · детайлите са описани поотделно по-долу</figcaption></figure>' +
      '<div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Име</th><th>Бр. в елемента</th><th>Позиция X / Y / Z (мм)</th><th>Завъртане</th></tr></thead><tbody>' +
        a.items.map((it, j) => '<tr><td class="size">' + asmTag(ai, j) + '</td><td>' + esc(it.part.name) + '</td><td class="q">' + it.part.qty + '</td><td class="size">' + it.pos.map(v => fmt(v)).join(" / ") +
          '</td><td>' + (it.rot.some(Boolean) ? it.rot.map((v, k) => v ? ["X","Y","Z"][k] + " " + v * 90 + "°" : "").filter(Boolean).join(", ") : "—") + '</td></tr>').join("") + '</tbody></table></div>' +
      (J.length ? '<h3>Заварки</h3><div class="tw"><table class="cut"><thead><tr><th>Свързани</th><th>Допир (мм)</th><th>Заварка</th></tr></thead><tbody>' +
        J.map(j => '<tr><td>' + asmTag(ai, j.a) + ' ↔ ' + asmTag(ai, j.b) + '</td><td class="size">' + fmt(j.len) + '</td><td>' + (j.on ? j.cm + ' см' : 'НЕ') + '</td></tr>').join("") + '</tbody></table></div>' : '') +
      '</div>';
  }

  /* ---------- Конструктор: страница ----------
     Библиотека от детайли (пази се и в облака) + редактор. Детайл от библиотеката се добавя като копие в поръчка;
     детайл от поръчка се редактира тук направо (докато разкроят не е потвърден). */
  var LIB_KEY = "mpr-admin-parts-v1";
  var LIB = (function(){ try{ const d = JSON.parse(localStorage.getItem(LIB_KEY) || "null"); if(d && Array.isArray(d.items)) return { items:d.items.map(normPart), assemblies:(d.assemblies || []).map(x => normAsm(x)) }; }catch(e){} return { items:[], assemblies:[] }; })();
  function saveLib(){ try{ localStorage.setItem(LIB_KEY, JSON.stringify(LIB)); }catch(e){} cloudDirty(); }
  const sideAll = segs => ({ front:segs, back:segs, left:segs, right:segs });
  const PART_TEMPLATES = [
    ["Тава", { name:"Тава", L:1400, W:300, edges:sideAll([{ len:50, dir:"up" }]) }],
    ["Плот с канти", { name:"Плот", L:1400, W:600, edges:{ front:[{ len:30, dir:"down" }, { len:12, dir:"in" }], back:[{ len:100, dir:"up" }, { len:20, dir:"out" }],
      left:[{ len:30, dir:"down" }, { len:12, dir:"in" }], right:[{ len:30, dir:"down" }, { len:12, dir:"in" }] } }],
    ["Рамка с отвор", { name:"Рамка", L:1580, W:550, edges:sideAll([{ len:30, dir:"down" }, { len:10, dir:"in" }]), holes:[{ w:1470, h:350 }] }],
    ["Z-профил", { name:"Z-профил", L:1400, W:20, edges:{ front:[{ len:30, dir:"down" }], back:[{ len:30, dir:"up" }] } }],
    ["Празен детайл", { name:"Детайл", L:1000, W:500 }],
  ];
  var DZ = { mode:"part", p:null, bind:null, libId:null };   // bind = { orderId, pid } when the part belongs to an order; ref = a part inside an assembly
  function dzPart(){
    if(DZ.ref) return DZ.ref();
    if(!DZ.bind) return DZ.p;
    const o = findOrder(DZ.bind.orderId), i = o && o.parts ? o.parts.findIndex(p => p.pid === DZ.bind.pid) : -1;
    if(i < 0) return null;
    if(!o.parts[i].edges || !o.parts[i].edges.front) o.parts[i] = normPart(o.parts[i]);
    return o.parts[i];
  }
  function openDesigner(bind){ DZ = { mode:"part", p:null, bind:bind || null, libId:null }; showPage("designer"); }
  // read-only when the part (or its assembly) belongs to an order whose cut is confirmed
  function dzRO(){
    const o = DZ.bind ? findOrder(DZ.bind.orderId) : (DZ.ref && DZ.asmBind ? findOrder(DZ.asmBind.orderId) : null);
    return !!(o && o.stage !== "new");
  }
  function dzChanged(structural){
    if(DZ.bind || (DZ.ref && DZ.asmBind)){ saveSoon(); renderLists(); }
    if(structural) renderDesigner(); else renderDzPreview();
  }

  var DZSEL = new Set();   // parts ticked in the library
  function renderDzLib(){
    const el = $("dzLib"); if(!el) return;
    [...DZSEL].forEach(id => { if(!LIB.items.some(p => p.pid === id)) DZSEL.delete(id); });
    const nSel = DZSEL.size, targets = byStage("new");
    el.innerHTML = LIB.items.length
      ? '<div class="tw"><table class="cut list dzlib"><thead><tr><th style="width:1%"><input type="checkbox" id="dzSelAll"' + (nSel && nSel === LIB.items.length ? " checked" : "") + ' title="Избери всички"></th><th>Библиотека</th><th>Дъно (мм)</th><th>Заготовка (мм)</th><th>Лист</th><th></th></tr></thead><tbody>' +
        LIB.items.map(p => { const g = partGeo(p);
          return '<tr class="' + (DZ.libId === p.pid && !DZ.bind ? "sel" : "") + '"><td><input type="checkbox" data-libsel="' + esc(p.pid) + '"' + (DZSEL.has(p.pid) ? " checked" : "") + '></td><td><b>' + esc(p.name) + '</b>' + (p.qty > 1 ? ' <span class="muted">× ' + p.qty + '</span>' : '') + '</td><td class="size">' + fmt(p.L) + ' × ' + fmt(p.W) + '</td><td class="size">' + fmt(g.BW) + ' × ' + fmt(g.BH) +
            '</td><td>' + p.th + ' мм</td><td class="acts"><button class="btn small" data-libopen="' + esc(p.pid) + '" type="button">Отвори</button> <button class="btn danger" data-libdel="' + esc(p.pid) + '" type="button">Изтрий</button></td></tr>'; }).join("") +
        '</tbody></table></div>' +
        '<div class="row dzBulk"><span class="muted">' + (nSel ? 'Избрани: <b>' + nSel + '</b>' : 'Отметнете няколко детайла, за да ги разкроите заедно в една поръчка (най-евтино подреждане на листовете).') + '</span>' +
          (nSel ? '<label class="dzTarget">в<select id="dzBulkTarget"><option value="">нова поръчка</option>' +
            targets.map(o => '<option value="' + esc(o.id) + '">' + esc((o.name || "без име") + (o.serial ? " · " + orderSerial(o.serial) : "") + " (Разкрой)") + '</option>').join("") + '</select></label>' +
            '<button class="btn primary" id="dzBulkAdd" type="button">Добави избраните в поръчка</button>' : '') + '</div>'
      : '<div class="muted"><b>Библиотеката е празна.</b> Детайл влиза тук с „Запази в библиотеката“ — най-долу в редактора или от картата на детайла в поръчка (Разкрой → Маси — редакция). Вижда се от всички устройства.</div>';
    el.querySelectorAll("[data-libsel]").forEach(c => c.addEventListener("change", () => { if(c.checked) DZSEL.add(c.dataset.libsel); else DZSEL.delete(c.dataset.libsel); renderDzLib(); }));
    const all = $("dzSelAll"); if(all) all.addEventListener("change", () => { DZSEL = new Set(all.checked ? LIB.items.map(p => p.pid) : []); renderDzLib(); });
    const bulk = $("dzBulkAdd");
    if(bulk) bulk.addEventListener("click", () => {
      const pick = LIB.items.filter(p => DZSEL.has(p.pid)).map(p => { const c = normPart(JSON.parse(JSON.stringify(p))); c.pid = newPid(); return c; });
      const tid = $("dzBulkTarget").value;
      let o = tid ? findOrder(tid) : null;
      if(!o){ o = makeRecord(null, ""); o.tables = []; o.parts = []; ORD.orders.push(o); }
      o.parts = (o.parts || []).concat(pick);
      saveOrders(); DZSEL = new Set();
      SEL.work = o.id; TAB = "print"; showPage("work");
      setStatus("✓ " + pick.length + (pick.length === 1 ? " детайл е добавен" : " детайла са добавени") + " в " + (tid ? "поръчката на " + (o.name || "без име") : "нова поръчка") + " — разкроени заедно. Попълнете клиента в „Маси — редакция“.", "ok");
    });
    el.querySelectorAll("[data-libopen]").forEach(b => b.addEventListener("click", () => {
      const it = LIB.items.find(p => p.pid === b.dataset.libopen); if(!it) return;
      DZ = { p:normPart(JSON.parse(JSON.stringify(it))), bind:null, libId:it.pid }; renderDesigner();
    }));
    el.querySelectorAll("[data-libdel]").forEach(b => b.addEventListener("click", () => {
      if(b.dataset.armed !== "1"){ b.dataset.armed = "1"; b.textContent = "Сигурно? Натисни пак"; return; }
      LIB.items = LIB.items.filter(p => p.pid !== b.dataset.libdel); if(DZ.libId === b.dataset.libdel) DZ.libId = null;
      saveLib(); renderDesigner();
    }));
  }

  function renderDesigner(){
    if(!$("dzEditor")) return;
    $("dzModes").innerHTML = [["part","Детайл"],["asm","Сглобка (елемент)"]].map(m => '<button class="tab' + ((DZ.mode || "part") === m[0] ? ' active' : '') + '" data-dzmode="' + m[0] + '" type="button">' + m[1] + '</button>').join("");
    $("dzModes").querySelectorAll("[data-dzmode]").forEach(b => b.addEventListener("click", () => {
      if((DZ.mode || "part") === b.dataset.dzmode && !DZ.ref) return;
      DZ = b.dataset.dzmode === "asm" ? { mode:"asm", asm:null, asmBind:null, asmLibId:null, asmSel:null, p:null, bind:null } : { mode:"part", p:null, bind:null, libId:null };
      renderDesigner();
    }));
    if(DZ.mode === "asm" && !DZ.ref){ renderAsmEditor(); return; }
    const p = dzPart(), bound = DZ.bind ? findOrder(DZ.bind.orderId) : null, ro = dzRO();
    if(DZ.bind && !p){ DZ = { mode:"part", p:null, bind:null, libId:null }; }
    $("dzBind").innerHTML = DZ.ref ? '<div class="note">Детайл от сглобка' + (DZ.asmBind ? ' в поръчка' : '') + (ro ? ' — само за преглед.' : ' — промените влизат в сглобката.') +
      ' <button class="btn small" id="dzBackAsm" type="button">← Към сглобката</button></div>' : bound && p ? '<div class="note">Детайл от поръчка <b>' + esc(serTxt(bound) + (bound.name ? " · " + bound.name : "")) + '</b>' +
      (ro ? ' — разкроят е потвърден, затова е само за преглед.' : ' — промените се записват направо в поръчката.') +
      ' <button class="btn small" id="dzBack" type="button">← Към поръчката</button></div>' : '';
    $("dzTop").innerHTML = (bound || DZ.ref) ? '' : '<span class="muted">Нов детайл от шаблон:</span> ' + PART_TEMPLATES.map((t, i) => '<button class="btn small" data-tpl="' + i + '" type="button">+ ' + esc(t[0]) + '</button>').join(" ");
    renderDzLib();
    $("dzTop").querySelectorAll("[data-tpl]").forEach(b => b.addEventListener("click", () => {
      DZ = { p:normPart(JSON.parse(JSON.stringify(PART_TEMPLATES[+b.dataset.tpl][1]))), bind:null, libId:null }; renderDesigner();
    }));
    const backA = $("dzBackAsm"); if(backA) backA.addEventListener("click", () => { DZ.mode = "asm"; DZ.ref = null; renderDesigner(); });
    const back = $("dzBack"); if(back) back.addEventListener("click", () => { SEL.work = bound.stage === "new" ? bound.id : SEL.work; if(bound.stage === "processing") SEL.processing = bound.id; showPage(bound.stage === "processing" ? "processing" : "work"); });
    if(!p){ $("dzEditor").innerHTML = '<div class="card"><div class="empty">Изберете шаблон или детайл от библиотеката, за да започнете.</div></div>'; return; }

    DZ.pop = null; DZ.pick = null;
    const dis = ro ? " disabled" : "";
    const num = (f, label, extra) => '<label>' + label + '<input type="number" data-f="' + f + '" value="' + esc(p[f] || (f === "bd90" || f === "bd180" ? "" : p[f])) + '"' + (extra || "") + dis + '></label>';
    let h = '<div class="card"><h2>3D модел</h2>' +
      '<div class="dz3dWrap" id="dz3dWrap"><svg id="dz3d" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"></svg><div class="dzPop" id="dzPop" hidden></div></div>' +
      '<div class="row dzViews"><span class="muted">' + (ro ? 'Влачете, за да завъртите.' : 'Влачете, за да завъртите · <b>⊕</b> в края на страна добавя перо · клик върху перо = промяна или изтриване') + '</span>' +
      '<span class="dzViewBtns">' + [["iso","3D"],["front","отпред"],["side","отстрани"],["top","отгоре"],["under","отдолу"]].map(v => '<button class="btn small" type="button" data-view="' + v[0] + '">' + v[1] + '</button>').join("") + '</span></div></div>' +
      '<div class="card"><h2>Детайл</h2><div class="grid">' +
      '<label>Име<input type="text" data-f="name" value="' + esc(p.name) + '"' + dis + '></label>' +
      num("qty", "Брой", ' min="1" step="1"') + num("th", 'Дебелина на листа <span class="u">(мм)</span>', ' min="0.5" step="0.1"') +
      num("L", 'Дъно — дължина <span class="u">(мм, външно)</span>', ' min="0" step="1"') + num("W", 'Дъно — ширина <span class="u">(мм, външно)</span>', ' min="0" step="1"') +
      num("bd90", 'Корекция 90° <span class="u">(мм/огъване)</span>', ' min="0" step="0.1" placeholder="' + esc(S.bd90) + '"') +
      num("bd180", 'Корекция 180° <span class="u">(мм/подгъвка)</span>', ' min="0" step="0.1" placeholder="' + esc(S.bd180) + '"') +
      '</div><label style="margin-top:10px">Бележка<textarea rows="2" data-f="notes"' + dis + '>' + esc(p.notes) + '</textarea></label>' +
      '<h3>Огъвания по страните <span class="u">— от дъното навън; размерите са външни, като на чертеж</span></h3><div class="edges">';
    PART_EDGES.forEach(([e, name]) => {
      const along = e === "front" || e === "back" ? "по дължината" : "по ширината";
      h += '<div class="edge" data-e="' + e + '"><div class="edgeh"><b>' + name + '</b> <span class="muted">(' + along + ')</span></div>' +
        (p.edges[e].length ? p.edges[e].map((s, i) => '<div class="segrow" data-i="' + i + '"><span class="segn">' + (i + 1) + '.</span>' +
          '<input type="number" min="0" step="1" data-s="len" value="' + esc(s.len) + '"' + dis + '> мм ' +
          '<select data-s="dir"' + dis + '>' + Object.keys(PART_DIRS).map(d => '<option value="' + d + '"' + (s.dir === d ? " selected" : "") + '>' + PART_DIRS[d] + '</option>').join("") + '</select>' +
          (ro ? '' : '<button class="btn danger" data-segdel type="button">✕</button>') + '</div>').join("") : '<div class="muted">без огъване</div>') +
        (ro ? '' : '<button class="btn small" data-segadd type="button">+ огъване</button>') + '</div>';
    });
    h += '</div><h3>Отвори в дъното <span class="u">— празна позиция = в средата; позицията е от лявата и от предната линия на огъване</span></h3>' +
      p.holes.map((o, i) => '<div class="segrow hole" data-hi="' + i + '">' +
        ['w','h','x','y'].map(k => '<label>' + ({ w:"ширина", h:"височина", x:"от ляво", y:"отпред" })[k] + '<input type="number" min="0" step="1" data-h="' + k + '" value="' + esc(o[k] == null ? "" : o[k]) + '"' + (k === "x" || k === "y" ? ' placeholder="среда"' : '') + dis + '></label>').join("") +
        (ro ? '' : '<button class="btn danger" data-holedel type="button">✕</button>') + '</div>').join("") +
      (ro ? '' : '<button class="btn small" id="dzHoleAdd" type="button">+ отвор</button>') + '</div>' +
      '<div class="card"><h2>Заготовка и схема</h2><div id="dzPrev"></div></div>';
    // actions
    h += '<div class="card noprint"><div class="actions" style="justify-content:flex-start;margin-top:0">';
    if(DZ.ref){
      h += '<button class="btn" id="dzToLib" type="button">Запази копие в библиотеката</button>' +
        '<button class="btn primary" id="dzDoneAsm" type="button">Готово — към сглобката</button>';
    }else if(bound){
      h += '<button class="btn" id="dzToLib" type="button">Запази копие в библиотеката</button>' +
        '<button class="btn primary" id="dzDone" type="button">Готово — към поръчката</button>';
    }else{
      const targets = byStage("new");
      h += '<button class="btn" id="dzSave" type="button">' + (DZ.libId ? 'Запази промените в библиотеката' : 'Запази в библиотеката') + '</button>' +
        '<label class="dzTarget">Добави в<select id="dzTarget"><option value="">нова поръчка</option>' +
          targets.map(o => '<option value="' + esc(o.id) + '">' + esc((o.name || "без име") + (o.serial ? " · " + orderSerial(o.serial) : "") + " (Разкрой)") + '</option>').join("") + '</select></label>' +
        '<button class="btn primary" id="dzAdd" type="button">Добави в поръчка</button>';
    }
    h += '</div><div class="status" id="dzStatus"></div></div>';
    $("dzEditor").innerHTML = h;
    bindDz3D();
    renderDzPreview();
    const ed = $("dzEditor");
    // fields
    ed.querySelectorAll("[data-f]").forEach(inp => inp.addEventListener("input", () => {
      const f = inp.dataset.f;
      if(f === "name" || f === "notes") p[f] = inp.value;
      else if(f === "qty") p.qty = Math.max(1, Math.round(+inp.value || 1));
      else if(f === "th") p.th = +inp.value > 0 ? +inp.value : 1.5;
      else p[f] = Math.max(0, +inp.value || 0);
      dzChanged(false);
    }));
    ed.querySelectorAll(".edge").forEach(box => {
      const e = box.dataset.e;
      box.querySelectorAll(".segrow").forEach(row => {
        const i = +row.dataset.i;
        row.querySelectorAll("[data-s]").forEach(inp => inp.addEventListener("input", () => {
          const s = p.edges[e][i]; if(!s) return;
          if(inp.dataset.s === "len") s.len = Math.max(0, +inp.value || 0); else s.dir = inp.value;
          dzChanged(false);
        }));
        const del = row.querySelector("[data-segdel]"); if(del) del.addEventListener("click", () => { p.edges[e].splice(i, 1); dzChanged(true); });
      });
      const add = box.querySelector("[data-segadd]");
      if(add) add.addEventListener("click", () => {
        const last = p.edges[e][p.edges[e].length - 1];
        // a sensible next direction: after up/down go inward, after a horizontal segment go down
        p.edges[e].push({ len:last ? 10 : 30, dir:!last ? "up" : (isVertDir(last.dir) ? "in" : "down") });
        dzChanged(true);
      });
    });
    ed.querySelectorAll(".hole").forEach(row => {
      const i = +row.dataset.hi;
      row.querySelectorAll("[data-h]").forEach(inp => inp.addEventListener("input", () => {
        const k = inp.dataset.h, v = inp.value.trim();
        p.holes[i][k] = (k === "x" || k === "y") && v === "" ? null : Math.max(0, +v || 0);
        dzChanged(false);
      }));
      const del = row.querySelector("[data-holedel]"); if(del) del.addEventListener("click", () => { p.holes.splice(i, 1); dzChanged(true); });
    });
    const ha = $("dzHoleAdd"); if(ha) ha.addEventListener("click", () => { p.holes.push({ w:Math.round(p.L / 2), h:Math.round(p.W / 2), x:null, y:null }); dzChanged(true); });
    const msg = (m, k) => { const el = $("dzStatus"); el.className = "status " + (k || ""); el.textContent = m; };
    const saveToLib = asCopy => {
      const copy = normPart(JSON.parse(JSON.stringify(p)));
      if(!asCopy && DZ.libId && LIB.items.some(x => x.pid === DZ.libId)){ copy.pid = DZ.libId; LIB.items = LIB.items.map(x => x.pid === DZ.libId ? copy : x); }
      else{ copy.pid = newPid(); LIB.items.push(copy); if(!asCopy) DZ.libId = copy.pid; }
      saveLib(); renderDzLib(); msg("✓ Запазено в библиотеката: „" + copy.name + "“.", "ok");
    };
    if($("dzSave")) $("dzSave").addEventListener("click", () => { saveToLib(false); const b = $("dzSave"); if(b) b.textContent = "Запази промените в библиотеката"; });
    if($("dzToLib")) $("dzToLib").addEventListener("click", () => saveToLib(true));
    if($("dzDone")) $("dzDone").addEventListener("click", () => { $("dzBack") && $("dzBack").click(); });
    if($("dzDoneAsm")) $("dzDoneAsm").addEventListener("click", () => { $("dzBackAsm").click(); });
    if($("dzAdd")) $("dzAdd").addEventListener("click", () => {
      const copy = normPart(JSON.parse(JSON.stringify(p))); copy.pid = newPid();
      const tid = $("dzTarget").value;
      let o = tid ? findOrder(tid) : null;
      if(!o){ o = makeRecord(null, ""); o.tables = []; o.parts = []; o.name = ""; ORD.orders.push(o); }
      o.parts = (o.parts || []).concat([copy]);
      saveOrders();
      SEL.work = o.id; TAB = "print"; showPage("work");
      setStatus("✓ „" + copy.name + "“ е добавен в " + (tid ? "поръчката на " + (o.name || "без име") : "нова поръчка — попълнете клиента в „Маси — редакция“") + ".", "ok");
    });
  }
  function renderDzPreview(){
    renderDz3D();
    const el = $("dzPrev"), p = dzPart(); if(!el || !p) return;
    const g = partGeo(p), n = g.notches;
    const cuts = [["отпред ляво", n.bl], ["отпред дясно", n.br], ["отзад ляво", n.tl], ["отзад дясно", n.tr]].filter(c => c[1]);
    el.innerHTML = '<div class="totals">' +
      tot("Заготовка", fmt(g.BW) + " × " + fmt(g.BH) + " мм", "лист " + p.th + " мм · " + p.qty + " бр.") +
      tot("Огъвания", g.bends + " бр.", "корекция " + fmt(g.b90) + " мм/90°" + (g.b180 ? ", " + fmt(g.b180) + " мм/180°" : "")) +
      tot("Тегло", g.kg.toFixed(1) + " кг/бр.", "по заготовката, без изрезите") +
      tot("Цена за клиента", eur2(partPrice(p)), "площ + огъвания, с надценката" + (p.qty > 1 ? " · за " + p.qty + " бр." : "")) +
      '</div>' +
      g.warns.map(w => '<div class="warnbox">⚠ ' + esc(w) + '</div>').join("") +
      (cuts.length ? '<div class="muted" style="margin-top:8px">Изрези в ъглите: ' + esc(cuts.map(c => c[0] + " " + fmt(c[1][0]) + "×" + fmt(c[1][1]) + " мм").join(", ")) + '</div>' : '') +
      (PART_EDGES.some(([e]) => g.ch[e].segs.length) ? '<div class="tw"><table class="cut bends" style="margin-top:8px"><thead><tr><th>Страна</th><th>Профил</th><th>Линии на огъване от ръба на заготовката (мм)</th></tr></thead><tbody>' +
        PART_EDGES.filter(([e]) => g.ch[e].segs.length).map(([e, name]) => '<tr><td>' + name + '</td><td>' + esc(profileTxt(g.ch[e])) + '</td><td class="size">' +
          esc(g.ch[e].lines.slice().reverse().map(l => fmt(l.fromEdge) + (l.angle === 180 ? " (180°)" : "")).join(" → ")) + '</td></tr>').join("") + '</tbody></table></div>' : '') +
      '<div class="schemes" style="margin-top:10px">' + partSvg(p, g) + '</div>';
  }

  /* ---------- Конструктор: 3D модел (въртене с влачене, ⊕ за ново перо, клик върху перо = промяна) ----------
     Детайлът се сгъва в 3D от същите данни: дъно в равнината z=0 (x по дължината, y по ширината, отпред y=0),
     всяко перо е правоъгълник по ръба на предишния. Рисува се като SVG (без библиотеки) — по-далечните стени първи. */
  const EDGE_FRAMES = {
    front:{ a:p => [0, 0, 0], b:p => [p.L, 0, 0], out:[0, -1, 0] },
    back: { a:p => [0, p.W, 0], b:p => [p.L, p.W, 0], out:[0, 1, 0] },
    left: { a:p => [0, 0, 0], b:p => [0, p.W, 0], out:[-1, 0, 0] },
    right:{ a:p => [p.L, 0, 0], b:p => [p.L, p.W, 0], out:[1, 0, 0] },
  };
  const v3 = { add:(a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul:(a, k) => [a[0] * k, a[1] * k, a[2] * k],
    sub:(a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross:(a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]] };
  // 3D на детайл за печата (част 1 — за сглобяване): без бутоните на Конструктора, с размерите на дъното и на всеки сегмент
  function partPrintSvg(p, g){
    const { faces } = partFaces(p, g), yaw = -0.55, pitch = 0.62;
    const cx = p.L / 2, cy = p.W / 2, cyw = Math.cos(yaw), syw = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const pr = q => { const x = q[0] - cx, y = q[1] - cy, z = q[2], x1 = x * cyw - y * syw, y1 = x * syw + y * cyw; return [x1, -(z * cp + y1 * sp), y1 * cp - z * sp]; };
    const proj = faces.map(f => ({ f, P:f.pts.map(pr), H:(f.holes || []).map(h => h.map(pr)) }));
    const all = proj.flatMap(q => q.P); if(!all.length) return "";
    const minX = Math.min(...all.map(q => q[0])), maxX = Math.max(...all.map(q => q[0])), minY = Math.min(...all.map(q => q[1])), maxY = Math.max(...all.map(q => q[1]));
    const VW = 720, VH = 380, pad = 60, k = Math.min((VW - 2 * pad) / Math.max(1, maxX - minX), (VH - 2 * pad) / Math.max(1, maxY - minY));
    const ox = (VW - (maxX - minX) * k) / 2, oy = (VH - (maxY - minY) * k) / 2;
    const sx = q => +(ox + (q[0] - minX) * k).toFixed(1), sy = q => +(oy + (q[1] - minY) * k).toFixed(1);
    const Ld = [-0.35, -0.5, 0.8], ln = Math.hypot(...Ld);
    const shade = pts => { const n = v3.cross(v3.sub(pts[1], pts[0]), v3.sub(pts[3], pts[0])), nl = Math.hypot(...n) || 1;
      return "hsl(210,22%," + Math.round(64 + Math.abs((n[0] * Ld[0] + n[1] * Ld[1] + n[2] * Ld[2]) / nl / ln) * 26) + "%)"; };
    proj.forEach(q => { q.depth = q.P.reduce((a, r) => a + r[2], 0) / q.P.length + (q.f.kind === "base" ? 0.01 : 0); });
    proj.sort((a, b) => b.depth - a.depth);
    let svg = proj.map(q => '<path d="M' + q.P.map(r => sx(r) + ',' + sy(r)).join(' L') + ' Z' + q.H.map(h => ' M' + h.map(r => sx(r) + ',' + sy(r)).join(' L') + ' Z').join('') +
      '" fill-rule="evenodd" fill="' + shade(q.f.pts) + '" stroke="#334155" stroke-width="1.1" stroke-linejoin="round"/>').join("");
    const lab = (pt, t, c) => { const q = pr(pt); return '<text x="' + sx(q) + '" y="' + sy(q) + '" text-anchor="middle" font-size="14" font-weight="700" fill="' + (c || "#1552c7") + '" style="paint-order:stroke;stroke:#fff;stroke-width:4px">' + esc(t) + '</text>'; };
    svg += lab([p.L / 2, -0.4 * p.W, 0], "дължина " + fmt(p.L) + " мм") + lab([-0.17 * p.L, p.W / 2, 0], "дълбочина " + fmt(p.W) + " мм");
    faces.filter(f => f.kind === "seg").forEach(f => { const c = v3.add(f.pts.reduce((a, q) => v3.add(a, q), [0, 0, 0]).map(v => v / 4), v3.mul(EDGE_FRAMES[f.edge].out, 0.05 * Math.max(p.L, p.W))), s = p.edges[f.edge][f.i];
      svg += lab(c, fmt(s.len) + " " + PART_DIRS[s.dir].split(" ")[0], "#7c3aed"); });
    return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' + svg +
      '</svg><figcaption>' + esc(p.name) + ' — готов ' + fmt(p.L) + ' × ' + fmt(p.W) + ' мм (дъното), лист ' + p.th + ' мм; лилавите числа — бордовете (↑ нагоре, ↓ надолу)</figcaption></figure>';
  }
  function partFaces(p, g){
    const faces = [], ends = {};
    faces.push({ kind:"base", pts:[[0, 0, 0], [p.L, 0, 0], [p.L, p.W, 0], [0, p.W, 0]],
      holes:g.holes.map(h => { const x0 = h.x + (p.L - g.Lf) / 2, y0 = h.y + (p.W - g.Wf) / 2;
        return [[x0, y0, 0], [x0 + h.w, y0, 0], [x0 + h.w, y0 + h.h, 0], [x0, y0 + h.h, 0]]; }) });
    PART_EDGES.forEach(([e]) => {
      const F = EDGE_FRAMES[e], out = F.out;
      const dirv = { out, in:v3.mul(out, -1), up:[0, 0, 1], down:[0, 0, -1] };
      let A = F.a(p), B = F.b(p), prev = "out";
      (p.edges[e] || []).forEach((s, i) => {
        if(!(+s.len > 0)) return;
        if(bendAngle(prev, s.dir) === 180){   // a hem lies against the previous wall: show it a little apart
          const off = isVertDir(s.dir) ? v3.mul(out, -3 * p.th) : [0, 0, 3 * p.th];
          A = v3.add(A, off); B = v3.add(B, off);
        }
        const d = v3.mul(dirv[s.dir], +s.len), A2 = v3.add(A, d), B2 = v3.add(B, d);
        faces.push({ kind:"seg", edge:e, i, pts:[A, B, B2, A2] });
        A = A2; B = B2; prev = s.dir;
      });
      const lastDir = (p.edges[e] || []).filter(s => +s.len > 0).slice(-1)[0];
      ends[e] = { mid:v3.mul(v3.add(A, B), 0.5), push:lastDir ? dirv[lastDir.dir] : out };
    });
    return { faces, ends };
  }
  function renderDz3D(){
    const wrap = $("dz3dWrap"), p = dzPart(); if(!wrap || !p) return;
    const g = partGeo(p), ro = dzRO();
    const V = DZ.view || (DZ.view = { yaw:-0.55, pitch:0.62 });
    const { faces, ends } = partFaces(p, g);
    const cx = p.L / 2, cy = p.W / 2, cyw = Math.cos(V.yaw), syw = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
    const pr = q => { const x = q[0] - cx, y = q[1] - cy, z = q[2];
      const x1 = x * cyw - y * syw, y1 = x * syw + y * cyw;
      return [x1, -(z * cp + y1 * sp), y1 * cp - z * sp]; };
    const proj = faces.map(f => ({ f, P:f.pts.map(pr), H:(f.holes || []).map(h => h.map(pr)) }));
    const all = proj.flatMap(q => q.P);
    PART_EDGES.forEach(([e]) => all.push(pr(ends[e].mid)));
    if(!all.length) return;
    const minX = Math.min(...all.map(q => q[0])), maxX = Math.max(...all.map(q => q[0])), minY = Math.min(...all.map(q => q[1])), maxY = Math.max(...all.map(q => q[1]));
    const VW = 640, VH = 400, pad = 46, k = Math.min((VW - 2 * pad) / Math.max(1, maxX - minX), (VH - 2 * pad) / Math.max(1, maxY - minY));
    const ox = (VW - (maxX - minX) * k) / 2, oy = (VH - (maxY - minY) * k) / 2;
    const sx = q => (ox + (q[0] - minX) * k).toFixed(1), sy = q => (oy + (q[1] - minY) * k).toFixed(1);
    // light from the upper front-left; both sides of a sheet are drawn
    const L = [-0.35, -0.5, 0.8], ln = Math.hypot(...L);
    const shade = (pts, sel) => {
      const n = v3.cross(v3.sub(pts[1], pts[0]), v3.sub(pts[3], pts[0])), nl = Math.hypot(...n) || 1;
      const lit = Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / nl / ln);
      const l = Math.round(64 + lit * 26);
      return sel ? "hsl(214,85%," + Math.min(80, l - 6) + "%)" : "hsl(210,22%," + l + "%)";
    };
    proj.forEach(q => { q.depth = q.P.reduce((a, r) => a + r[2], 0) / q.P.length + (q.f.kind === "base" ? 0.01 : 0); });
    proj.sort((a, b) => b.depth - a.depth);
    const selKey = DZ.pick ? DZ.pick.edge + ":" + DZ.pick.i : "";
    let svg = '<rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="transparent" data-bg="1"/>';
    proj.forEach(q => {
      const d = 'M' + q.P.map(r => sx(r) + ',' + sy(r)).join(' L') + ' Z' + q.H.map(h => ' M' + h.map(r => sx(r) + ',' + sy(r)).join(' L') + ' Z').join('');
      const sel = q.f.kind === "seg" && selKey === q.f.edge + ":" + q.f.i;
      svg += '<path d="' + d + '" fill-rule="evenodd" fill="' + shade(q.f.pts, sel) + '" stroke="' + (sel ? "#1552c7" : "#4a6785") + '" stroke-width="' + (sel ? 2.2 : 1) + '" stroke-linejoin="round"' +
        (q.f.kind === "seg" ? ' class="dzseg" data-edge="' + q.f.edge + '" data-i="' + q.f.i + '"' : '') + '/>';
    });
    // side names and the ⊕ handles at the free end of every side
    PART_EDGES.forEach(([e, name]) => {
      const E = ends[e], tip = pr(v3.add(E.mid, v3.mul(E.push, 22 / k)));
      if(!ro) svg += '<g class="dzplus" data-edge="' + e + '"><circle cx="' + sx(tip) + '" cy="' + sy(tip) + '" r="12" fill="#1E6FF4" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + sx(tip) + '" y="' + (+sy(tip) + 5).toFixed(1) + '" text-anchor="middle" font-size="17" font-weight="700" fill="#fff">+</text></g>';
      const lab = pr(v3.add(E.mid, v3.mul(EDGE_FRAMES[e].out, 60 / k)));
      svg += '<text x="' + sx(lab) + '" y="' + sy(lab) + '" text-anchor="middle" font-size="11" font-weight="700" fill="#64748b" style="paint-order:stroke;stroke:#f8fafc;stroke-width:3px" pointer-events="none">' + name.toUpperCase() + '</text>';
    });
    wrap.querySelector("svg").setAttribute("viewBox", "0 0 " + VW + " " + VH);
    wrap.querySelector("svg").innerHTML = svg;
    wrap.dataset.vw = VW;
    if(DZ.pop) placeDzPop();
  }
  // the little menu next to a ⊕ or a selected wall
  function openDzPop(kind, edge, i, at){
    DZ.pop = { kind, edge, i, at }; DZ.pick = kind === "seg" ? { edge, i } : null;
    const p = dzPart(), pop = $("dzPop"), name = (PART_EDGES.find(x => x[0] === edge) || [, ""])[1];
    const segs = p.edges[edge], last = kind === "add" ? segs.filter(s => +s.len > 0).slice(-1)[0] : (i > 0 ? segs[i - 1] : null);
    const cur = kind === "seg" ? segs[i] : null, prevDir = last ? last.dir : "out";
    const len = cur ? cur.len : (last ? (isVertDir(last.dir) ? 12 : 30) : 30);
    pop.innerHTML = '<div class="dzPopH">' + esc(name) + (kind === "add" ? ' — ново перо' : ' — перо ' + (i + 1)) + '<button type="button" class="dzPopX" data-pop="close">✕</button></div>' +
      '<label>Дължина <span class="u">(мм, външно)</span><input type="number" min="1" step="1" id="dzPopLen" value="' + esc(len) + '"></label>' +
      '<div class="dzPopDirs">' + Object.keys(PART_DIRS).map(d => {
        const a = bendAngle(prevDir, d), same = a === 0;
        return '<button type="button" class="btn small' + (cur && cur.dir === d ? ' primary' : '') + '" data-dir="' + d + '"' + (same ? ' disabled title="същата посока като предишното"' : '') + '>' +
          PART_DIRS[d] + (a === 180 ? '<span class="u"> 180°</span>' : '') + '</button>'; }).join("") + '</div>' +
      (kind === "seg" ? '<button type="button" class="btn danger" data-pop="del">Изтрий перото' + (i < segs.length - 1 ? ' (и следващите)' : '') + '</button>' : '<div class="muted">Изберете посока — перото се добавя в края на страната.</div>');
    pop.hidden = false; placeDzPop();
    pop.querySelectorAll("[data-dir]").forEach(b => b.addEventListener("click", () => {
      const L = Math.max(1, Math.round(+$("dzPopLen").value || len));
      if(kind === "add") segs.push({ len:L, dir:b.dataset.dir });
      else{ cur.len = L; cur.dir = b.dataset.dir; }
      closeDzPop(); dzChanged(true);
    }));
    $("dzPopLen").addEventListener("keydown", e => { if(e.key === "Enter" && cur){ cur.len = Math.max(1, Math.round(+e.target.value || cur.len)); closeDzPop(); dzChanged(true); } });
    $("dzPopLen").addEventListener("change", e => { if(cur){ cur.len = Math.max(1, Math.round(+e.target.value || cur.len)); dzChanged(false); } });
    const del = pop.querySelector('[data-pop="del"]'); if(del) del.addEventListener("click", () => { segs.splice(i); closeDzPop(); dzChanged(true); });
    pop.querySelector('[data-pop="close"]').addEventListener("click", () => { closeDzPop(); renderDz3D(); });
    if(kind === "seg") renderDz3D();
  }
  function closeDzPop(){ DZ.pop = null; DZ.pick = null; const pop = $("dzPop"); if(pop) pop.hidden = true; }
  function placeDzPop(){
    const pop = $("dzPop"), wrap = $("dz3dWrap"); if(!pop || !wrap || !DZ.pop) return;
    const svg = wrap.querySelector("svg"), r = svg.getBoundingClientRect(), wr = wrap.getBoundingClientRect(), s = r.width / (+wrap.dataset.vw || 640);
    let x = r.left - wr.left + DZ.pop.at[0] * s + 14, y = r.top - wr.top + DZ.pop.at[1] * s - 20;
    x = Math.max(4, Math.min(x, wr.width - 250)); y = Math.max(4, Math.min(y, wr.height - 60));
    pop.style.left = x + "px"; pop.style.top = y + "px";
  }
  // drag = rotate; a click on ⊕ / a wall opens the menu (the 3D container is created once per editor render)
  function bindDz3D(){
    const wrap = $("dz3dWrap"); if(!wrap) return;
    const svg = wrap.querySelector("svg"), ro = dzRO();
    let drag = null;
    const vb = e => { const r = svg.getBoundingClientRect(), s = (+wrap.dataset.vw || 640) / r.width; return [(e.clientX - r.left) * s, (e.clientY - r.top) * s]; };
    svg.addEventListener("pointerdown", e => { drag = { x:e.clientX, y:e.clientY, yaw:DZ.view.yaw, pitch:DZ.view.pitch, moved:false, target:e.target, at:vb(e) }; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", e => {
      if(!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(!drag.moved && Math.hypot(dx, dy) < 5) return;
      drag.moved = true;
      DZ.view.yaw = drag.yaw + dx * 0.01;
      DZ.view.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch + dy * 0.01));
      renderDz3D();
    });
    svg.addEventListener("pointerup", () => {
      const d = drag; drag = null;
      if(!d || d.moved || ro) return;
      const plus = d.target.closest && d.target.closest(".dzplus"), seg = d.target.closest && d.target.closest(".dzseg");
      if(plus) openDzPop("add", plus.dataset.edge, -1, d.at);
      else if(seg) openDzPop("seg", seg.dataset.edge, +seg.dataset.i, d.at);
      else if(DZ.pop){ closeDzPop(); renderDz3D(); }
    });
    wrap.parentElement.querySelectorAll("[data-view]").forEach(b => b.addEventListener("click", () => {
      DZ.view = ({ iso:{ yaw:-0.55, pitch:0.62 }, front:{ yaw:0, pitch:0.12 }, side:{ yaw:-1.5708, pitch:0.12 }, top:{ yaw:0, pitch:1.5 }, under:{ yaw:-0.55, pitch:-0.5 } })[b.dataset.view];
      closeDzPop(); renderDz3D();
    }));
  }

  /* ---------- Сглобка (елемент): детайли, наредени един до друг в 3D ----------
     Всеки детайл в сглобката има позиция (мм) и завъртане (стъпки по 90° около X, Y, Z). „Постави до“ слага
     детайла плътно до друг (от избрана страна, подравнен в центъра / началото / края). Детайли, чиито габарити
     се допират, се заваряват по подразбиране — всяка заварка може да се изключи или да ѝ се смени дължината. */
  const ASM_SIDES = { left:["ляво", 0, -1], right:["дясно", 0, 1], front:["отпред", 1, -1], back:["отзад", 1, 1], below:["отдолу", 2, -1], above:["отгоре", 2, 1] };
  const ASM_ALIGN = { center:"в центъра", start:"от началото", end:"от края" };
  const ASM_HUES = [210, 28, 145, 280, 0, 185, 50, 320];
  const newAid = () => "a" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const newIid = () => "i" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  function normAsm(x){
    const a = x || {};
    return { aid:a.aid || newAid(), name:String(a.name || "Елемент"), qty:Math.max(1, Math.round(+a.qty || 1)),
      items:(a.items || []).map(it => ({ iid:it.iid || newIid(), part:normPart(it.part), pos:[0, 1, 2].map(k => +((it.pos || [])[k]) || 0),
        rot:[0, 1, 2].map(k => ((Math.round(+((it.rot || [])[k]) || 0) % 4) + 4) % 4) })),
      welds:Object.assign({}, a.welds || {}), notes:String(a.notes || "") };
  }
  // quarter turns around X, then Y, then Z
  function rotQ(q, r){
    let x = q[0], y = q[1], z = q[2], t;
    for(let k = 0; k < r[0]; k++){ t = y; y = -z; z = t; }
    for(let k = 0; k < r[1]; k++){ t = x; x = z; z = -t; }
    for(let k = 0; k < r[2]; k++){ t = x; x = -y; y = t; }
    return [x, y, z];
  }
  function itemFaces(it){
    const g = partGeo(it.part), { faces } = partFaces(it.part, g), T = q => v3.add(rotQ(q, it.rot), it.pos);
    return faces.map(f => Object.assign({}, f, { pts:f.pts.map(T), holes:(f.holes || []).map(h => h.map(T)) }));
  }
  function boxOf(pts){
    const mn = [0, 1, 2].map(k => Math.min(...pts.map(q => q[k]))), mx = [0, 1, 2].map(k => Math.max(...pts.map(q => q[k])));
    return { min:mn, max:mx };
  }
  const itemBox = it => boxOf(itemFaces(it).flatMap(f => f.pts));
  // put `it` right next to `target`, on `side`, aligned on the other two axes
  function placeNext(it, target, side, align){
    const T = itemBox(target); it.pos = [0, 0, 0]; const M = itemBox(it);
    const [, ax, sg] = ASM_SIDES[side];
    const pos = [0, 0, 0];
    pos[ax] = sg > 0 ? T.max[ax] - M.min[ax] : T.min[ax] - M.max[ax];
    [0, 1, 2].filter(k => k !== ax).forEach(k => {
      pos[k] = align === "start" ? T.min[k] - M.min[k] : align === "end" ? T.max[k] - M.max[k] : (T.min[k] + T.max[k]) / 2 - (M.min[k] + M.max[k]) / 2;
    });
    it.pos = pos.map(v => Math.round(v * 10) / 10);
  }
  const pairKey = (a, b) => a < b ? a + "|" + b : b + "|" + a;
  // parts whose outlines touch (gap ≤ 1 mm on one axis, overlapping on the other two) = a joint, welded unless switched off
  function asmJoints(asm){
    const boxes = asm.items.map(it => ({ it, b:itemBox(it) })), out = [];
    for(let i = 0; i < boxes.length; i++) for(let j = i + 1; j < boxes.length; j++){
      const A = boxes[i].b, B = boxes[j].b;
      for(let ax = 0; ax < 3; ax++){
        const gap = Math.max(A.min[ax] - B.max[ax], B.min[ax] - A.max[ax]);
        const ov = [0, 1, 2].filter(k => k !== ax).map(k => Math.min(A.max[k], B.max[k]) - Math.max(A.min[k], B.min[k]));
        if(Math.abs(gap) <= 1 && ov.every(v => v > 0)){
          const key = pairKey(boxes[i].it.iid, boxes[j].it.iid), w = asm.welds[key] || {};
          // the joint marker: on the touching faces, in the middle of the overlap
          const mid = [0, 1, 2].map(k => k === ax ? (A.max[k] <= B.min[k] + 1 ? (A.max[k] + B.min[k]) / 2 : (B.max[k] + A.min[k]) / 2)
            : (Math.max(A.min[k], B.min[k]) + Math.min(A.max[k], B.max[k])) / 2);
          out.push({ key, a:i, b:j, ax, len:Math.max(...ov), on:w.on !== false, cm:+w.cm > 0 ? +w.cm : 12, mid });
          break;
        }
      }
    }
    return out;
  }
  const asmTag = (ai, j) => "Е" + (ai + 1) + "." + (j + 1);
  // the parts of an element as cut-list parts (quantity × number of elements)
  function asmCutParts(asm, ai){
    return asm.items.map((it, j) => Object.assign(normPart(JSON.parse(JSON.stringify(it.part))), { qty:it.part.qty * asm.qty, tag:asmTag(ai, j) }));
  }
  function asmPrice(asm){
    const parts = asm.items.reduce((a, it) => a + partPrice(Object.assign({}, it.part, { qty:it.part.qty })), 0);
    const welds = asmJoints(asm).filter(j => j.on).reduce((a, j) => a + j.cm * (+S.weldPerCm || 0), 0);   // заварките — без надценка, както при масите
    return (parts + welds) * asm.qty;
  }
  // the whole element in 3D (one colour per part, joints marked); `opts.sel` = selected item id
  function asmSvg(asm, V, opts){
    opts = opts || {};
    const all = [];
    asm.items.forEach((it, idx) => itemFaces(it).forEach(f => all.push({ f, idx })));
    if(!all.length) return { svg:'', VW:640, VH:400 };
    const pts = all.flatMap(q => q.f.pts), B = boxOf(pts), c = [0, 1, 2].map(k => (B.min[k] + B.max[k]) / 2);
    const cyw = Math.cos(V.yaw), syw = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
    const pr = q => { const x = q[0] - c[0], y = q[1] - c[1], z = q[2] - c[2];
      const x1 = x * cyw - y * syw, y1 = x * syw + y * cyw; return [x1, -(z * cp + y1 * sp), y1 * cp - z * sp]; };
    const P = all.map(q => ({ q, P:q.f.pts.map(pr), H:(q.f.holes || []).map(h => h.map(pr)) }));
    const flat = P.flatMap(r => r.P);
    const minX = Math.min(...flat.map(r => r[0])), maxX = Math.max(...flat.map(r => r[0])), minY = Math.min(...flat.map(r => r[1])), maxY = Math.max(...flat.map(r => r[1]));
    const VW = opts.VW || 640, VH = opts.VH || 400, pad = 40, k = Math.min((VW - 2 * pad) / Math.max(1, maxX - minX), (VH - 2 * pad) / Math.max(1, maxY - minY));
    const ox = (VW - (maxX - minX) * k) / 2, oy = (VH - (maxY - minY) * k) / 2;
    const sx = r => (ox + (r[0] - minX) * k).toFixed(1), sy = r => (oy + (r[1] - minY) * k).toFixed(1);
    const L = [-0.35, -0.5, 0.8], ln = Math.hypot(...L);
    P.forEach(r => { r.depth = r.P.reduce((a, p) => a + p[2], 0) / r.P.length; });
    P.sort((a, b) => b.depth - a.depth);
    let svg = '<rect x="0" y="0" width="' + VW + '" height="' + VH + '" fill="transparent"/>';
    P.forEach(r => {
      const f = r.q.f, n = v3.cross(v3.sub(f.pts[1], f.pts[0]), v3.sub(f.pts[3], f.pts[0])), nl = Math.hypot(...n) || 1;
      const lit = Math.abs((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / nl / ln), l = Math.round(60 + lit * 28);
      const it = asm.items[r.q.idx], sel = opts.sel === it.iid, hue = ASM_HUES[r.q.idx % ASM_HUES.length];
      const d = 'M' + r.P.map(p => sx(p) + ',' + sy(p)).join(' L') + ' Z' + r.H.map(h => ' M' + h.map(p => sx(p) + ',' + sy(p)).join(' L') + ' Z').join('');
      svg += '<path d="' + d + '" fill-rule="evenodd" fill="hsl(' + hue + ',' + (sel ? 70 : 30) + '%,' + l + '%)" stroke="' + (sel ? '#1e293b' : 'hsl(' + hue + ',35%,32%)') + '" stroke-width="' + (sel ? 1.8 : 0.9) + '"' +
        (opts.interactive ? ' class="asmface" data-iid="' + it.iid + '"' : '') + '/>';
    });
    asmJoints(asm).filter(j => j.on).forEach(j => { const m = pr(j.mid);
      svg += '<circle cx="' + sx(m) + '" cy="' + sy(m) + '" r="6" fill="#f97316" stroke="#fff" stroke-width="1.5" pointer-events="none"/>'; });
    asm.items.forEach((it, idx) => { const b = itemBox(it), top = pr([(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2, b.max[2]]);
      svg += '<text x="' + sx(top) + '" y="' + (+sy(top) - 8).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="800" fill="hsl(' + ASM_HUES[idx % ASM_HUES.length] + ',60%,30%)" style="paint-order:stroke;stroke:#fff;stroke-width:3px" pointer-events="none">' +
        esc((opts.tags ? opts.tags[idx] : "Д" + (idx + 1))) + '</text>'; });
    return { svg, VW, VH, size:[0, 1, 2].map(k => B.max[k] - B.min[k]) };
  }

  /* ---------- Конструктор: режим „Сглобка“ ---------- */
  function dzAsm(){ if(DZ.asmBind){ const o = findOrder(DZ.asmBind.orderId); return o && (o.assemblies || []).find(a => a.aid === DZ.asmBind.aid) || null; } return DZ.asm; }
  function openAsm(bind){ DZ = { mode:"asm", p:null, bind:null, libId:null, asm:null, asmBind:bind || null, asmLibId:null, asmSel:null }; showPage("designer"); }
  function asmChanged(full){
    if(DZ.asmBind){ saveSoon(); renderLists(); }
    if(full) renderAsmEditor(); else { renderAsm3D(); renderAsmJoints(); }
  }
  function renderAsmLib(){
    const el = $("dzLib"); if(!el) return;
    el.innerHTML = LIB.assemblies.length
      ? '<div class="tw"><table class="cut list dzlib"><thead><tr><th>Сглобки в библиотеката</th><th>Детайли</th><th>Габарит (мм)</th><th></th></tr></thead><tbody>' +
        LIB.assemblies.map(a => { const r = a.items.length ? asmSvg(a, { yaw:-0.55, pitch:0.62 }) : { size:[0, 0, 0] };
          return '<tr class="' + (DZ.asmLibId === a.aid && !DZ.asmBind ? "sel" : "") + '"><td><b>' + esc(a.name) + '</b>' + (a.qty > 1 ? ' <span class="muted">× ' + a.qty + '</span>' : '') + '</td><td class="q">' + a.items.length +
            '</td><td class="size">' + r.size.map(v => fmt(v)).join(" × ") + '</td><td class="acts"><button class="btn small" data-aopen="' + esc(a.aid) + '" type="button">Отвори</button> <button class="btn danger" data-adel="' + esc(a.aid) + '" type="button">Изтрий</button></td></tr>'; }).join("") +
        '</tbody></table></div>'
      : '<div class="muted"><b>Няма запазени сглобки.</b> Направете нова отгоре и натиснете „Запази в библиотеката“.</div>';
    el.querySelectorAll("[data-aopen]").forEach(b => b.addEventListener("click", () => {
      const a = LIB.assemblies.find(x => x.aid === b.dataset.aopen); if(!a) return;
      DZ = { mode:"asm", p:null, bind:null, libId:null, asm:normAsm(JSON.parse(JSON.stringify(a))), asmBind:null, asmLibId:a.aid, asmSel:null }; renderDesigner();
    }));
    el.querySelectorAll("[data-adel]").forEach(b => b.addEventListener("click", () => {
      if(b.dataset.armed !== "1"){ b.dataset.armed = "1"; b.textContent = "Сигурно? Натисни пак"; return; }
      LIB.assemblies = LIB.assemblies.filter(a => a.aid !== b.dataset.adel); if(DZ.asmLibId === b.dataset.adel) DZ.asmLibId = null; saveLib(); renderDesigner();
    }));
  }
  function renderAsmEditor(){
    const a = dzAsm(), bound = DZ.asmBind ? findOrder(DZ.asmBind.orderId) : null, ro = !!(bound && bound.stage !== "new");
    $("dzBind").innerHTML = bound && a ? '<div class="note">Сглобка от поръчка <b>' + esc(serTxt(bound) + (bound.name ? " · " + bound.name : "")) + '</b>' +
      (ro ? ' — разкроят е потвърден, само за преглед.' : ' — промените се записват в поръчката.') + ' <button class="btn small" id="dzBack" type="button">← Към поръчката</button></div>' : '';
    $("dzTop").innerHTML = bound ? '' : '<button class="btn small" id="asmNew" type="button">+ Нова сглобка</button>';
    renderAsmLib();
    if($("asmNew")) $("asmNew").addEventListener("click", () => { DZ.asm = normAsm({ name:"Елемент" }); DZ.asmLibId = null; DZ.asmSel = null; renderAsmEditor(); });
    const back = $("dzBack"); if(back) back.addEventListener("click", () => { if(bound.stage === "processing"){ SEL.processing = bound.id; showPage("processing"); } else { SEL.work = bound.id; showPage("work"); } });
    if(!a){ $("dzEditor").innerHTML = '<div class="card"><div class="empty">Натиснете „+ Нова сглобка“ или отворете сглобка от библиотеката.</div></div>'; return; }
    const dis = ro ? " disabled" : "";
    const partOpts = '<optgroup label="Библиотека">' + LIB.items.map(p => '<option value="lib:' + esc(p.pid) + '">' + esc(p.name) + '</option>').join("") + '</optgroup>' +
      '<optgroup label="Шаблони">' + PART_TEMPLATES.map((t, i) => '<option value="tpl:' + i + '">' + esc(t[0]) + '</option>').join("") + '</optgroup>';
    let h = '<div class="card"><h2>Сглобка — 3D</h2>' +
      '<div class="dz3dWrap" id="asm3dWrap"><svg id="asm3d" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif"></svg></div>' +
      '<div class="row dzViews"><span class="muted" id="asmSize"></span><span class="dzViewBtns">' +
        [["iso","3D"],["front","отпред"],["side","отстрани"],["top","отгоре"],["under","отдолу"]].map(v => '<button class="btn small" type="button" data-aview="' + v[0] + '">' + v[1] + '</button>').join("") +
      '</span></div><div class="muted">Влачете, за да завъртите · клик върху детайл го избира · оранжевите точки са заварките.</div></div>' +
      '<div class="card"><h2>Елемент</h2><div class="grid">' +
        '<label>Име<input type="text" id="asmName" value="' + esc(a.name) + '"' + dis + '></label>' +
        '<label>Брой елементи<input type="number" min="1" step="1" id="asmQty" value="' + a.qty + '"' + dis + '></label></div>' +
      '<h3>Детайли</h3><div id="asmItems">';
    a.items.forEach((it, j) => {
      const g = partGeo(it.part), others = a.items.filter(x => x !== it), hue = ASM_HUES[j % ASM_HUES.length];
      h += '<div class="asmItem' + (DZ.asmSel === it.iid ? ' sel' : '') + '" data-iid="' + it.iid + '" style="border-left-color:hsl(' + hue + ',55%,50%)">' +
        '<div class="asmHead"><b>Д' + (j + 1) + '</b> ' + esc(it.part.name) + ' <span class="muted">· дъно ' + fmt(it.part.L) + ' × ' + fmt(it.part.W) + ' · заготовка ' + fmt(g.BW) + ' × ' + fmt(g.BH) + (it.part.qty > 1 ? ' · ' + it.part.qty + ' бр. в елемента' : '') + '</span>' +
          '<span class="asmBtns"><button class="btn small" data-aact="edit" type="button">' + (ro ? 'Виж детайла' : 'Редактирай детайла') + '</button>' + (ro ? '' : '<button class="btn danger" data-aact="del" type="button">✕</button>') + '</span></div>' +
        '<div class="asmCtl">' +
          '<span class="asmGrp">Позиция (мм): ' + ['X','Y','Z'].map((n, k) => '<label>' + n + '<input type="number" step="1" data-pos="' + k + '" value="' + esc(it.pos[k]) + '"' + dis + '></label>').join("") + '</span>' +
          '<span class="asmGrp">Завърти 90°: ' + ['X','Y','Z'].map((n, k) => '<button class="btn small" type="button" data-rot="' + k + '"' + dis + '>↻ ' + n + '</button>').join("") + '</span>' +
          (others.length ? '<span class="asmGrp">Постави до <select data-nt' + dis + '>' + others.map(o => '<option value="' + o.iid + '">Д' + (a.items.indexOf(o) + 1) + ' · ' + esc(o.part.name) + '</option>').join("") + '</select>' +
            '<select data-ns' + dis + '>' + Object.keys(ASM_SIDES).map(s => '<option value="' + s + '">' + ASM_SIDES[s][0] + '</option>').join("") + '</select>' +
            '<select data-na' + dis + '>' + Object.keys(ASM_ALIGN).map(s => '<option value="' + s + '">' + ASM_ALIGN[s] + '</option>').join("") + '</select>' +
            '<button class="btn small primary" type="button" data-aact="place"' + dis + '>Постави</button></span>' : '') +
        '</div></div>';
    });
    h += '</div>' + (ro ? '' : '<div class="row"><select id="asmAddSel">' + partOpts + '</select><button class="btn" id="asmAdd" type="button">+ Добави детайл</button>' +
      '<span class="muted">новият детайл се поставя вдясно от последния — после „Постави до“ го мести, където трябва</span></div>') +
      '<h3>Заварки</h3><div id="asmJoints"></div>' +
      '<label style="margin-top:10px">Бележка<textarea rows="2" id="asmNotes"' + dis + '>' + esc(a.notes) + '</textarea></label></div>';
    h += '<div class="card noprint"><div class="actions" style="justify-content:flex-start;margin-top:0">';
    if(bound) h += '<button class="btn" id="asmToLib" type="button">Запази копие в библиотеката</button><button class="btn primary" id="asmDone" type="button">Готово — към поръчката</button>';
    else{
      h += '<button class="btn" id="asmSave" type="button">' + (DZ.asmLibId ? 'Запази промените в библиотеката' : 'Запази в библиотеката') + '</button>' +
        '<label class="dzTarget">Добави в<select id="asmTarget"><option value="">нова поръчка</option>' +
          byStage("new").map(o => '<option value="' + esc(o.id) + '">' + esc((o.name || "без име") + (o.serial ? " · " + orderSerial(o.serial) : "") + " (Разкрой)") + '</option>').join("") + '</select></label>' +
        '<button class="btn primary" id="asmAddOrder" type="button">Добави в поръчка</button>';
    }
    h += '</div><div class="status" id="asmStatus"></div></div>';
    $("dzEditor").innerHTML = h;
    renderAsm3D(); renderAsmJoints(); bindAsm3D();
    const ed = $("dzEditor");
    $("asmName").addEventListener("input", e => { a.name = e.target.value; asmChanged(false); });
    $("asmQty").addEventListener("input", e => { a.qty = Math.max(1, Math.round(+e.target.value || 1)); asmChanged(false); });
    $("asmNotes").addEventListener("input", e => { a.notes = e.target.value; asmChanged(false); });
    ed.querySelectorAll(".asmItem").forEach(row => {
      const it = a.items.find(x => x.iid === row.dataset.iid);
      row.querySelectorAll("[data-pos]").forEach(inp => inp.addEventListener("input", () => { it.pos[+inp.dataset.pos] = +inp.value || 0; asmChanged(false); }));
      row.querySelectorAll("[data-rot]").forEach(b => b.addEventListener("click", () => { const k = +b.dataset.rot; it.rot[k] = (it.rot[k] + 1) % 4; DZ.asmSel = it.iid; asmChanged(true); }));
      const pl = row.querySelector('[data-aact="place"]');
      if(pl) pl.addEventListener("click", () => {
        const t = a.items.find(x => x.iid === row.querySelector("[data-nt]").value);
        placeNext(it, t, row.querySelector("[data-ns]").value, row.querySelector("[data-na]").value); DZ.asmSel = it.iid; asmChanged(true);
      });
      row.querySelector('[data-aact="edit"]').addEventListener("click", () => {
        const aid = a.aid, iid = it.iid, ab = DZ.asmBind, lib = DZ.asmLibId, asmObj = DZ.asm;
        DZ = { mode:"part", p:null, bind:null, libId:null, asm:asmObj, asmBind:ab, asmLibId:lib, asmSel:iid,
          ref:() => { const A = ab ? dzAsmFor(ab) : asmObj; const x = A && A.items.find(y => y.iid === iid); return x ? x.part : null; }, refAsm:true };
        renderDesigner();
      });
      const del = row.querySelector('[data-aact="del"]');
      if(del) del.addEventListener("click", () => {
        if(del.dataset.armed !== "1"){ del.dataset.armed = "1"; del.textContent = "Сигурно?"; return; }
        a.items = a.items.filter(x => x !== it); asmChanged(true);
      });
    });
    const add = $("asmAdd");
    if(add) add.addEventListener("click", () => {
      const v = $("asmAddSel").value; let part;
      if(v.startsWith("lib:")){ const src = LIB.items.find(p => p.pid === v.slice(4)); part = src ? normPart(JSON.parse(JSON.stringify(src))) : null; }
      else part = normPart(JSON.parse(JSON.stringify(PART_TEMPLATES[+v.slice(4)][1])));
      if(!part) return;
      part.pid = newPid();
      const it = { iid:newIid(), part, pos:[0, 0, 0], rot:[0, 0, 0] };
      const last = a.items[a.items.length - 1];
      a.items.push(it); if(last) placeNext(it, last, "right", "start");
      DZ.asmSel = it.iid; asmChanged(true);
    });
    const msg = (m, k) => { const el = $("asmStatus"); el.className = "status " + (k || ""); el.textContent = m; };
    const toLib = asCopy => {
      const copy = normAsm(JSON.parse(JSON.stringify(a)));
      if(!asCopy && DZ.asmLibId && LIB.assemblies.some(x => x.aid === DZ.asmLibId)){ copy.aid = DZ.asmLibId; LIB.assemblies = LIB.assemblies.map(x => x.aid === DZ.asmLibId ? copy : x); }
      else{ copy.aid = newAid(); LIB.assemblies.push(copy); if(!asCopy) DZ.asmLibId = copy.aid; }
      saveLib(); renderAsmLib(); msg("✓ Запазено в библиотеката: „" + copy.name + "“.", "ok");
    };
    if($("asmSave")) $("asmSave").addEventListener("click", () => toLib(false));
    if($("asmToLib")) $("asmToLib").addEventListener("click", () => toLib(true));
    if($("asmDone")) $("asmDone").addEventListener("click", () => $("dzBack").click());
    if($("asmAddOrder")) $("asmAddOrder").addEventListener("click", () => {
      if(!a.items.length){ msg("Добавете поне един детайл.", "warn"); return; }
      const copy = normAsm(JSON.parse(JSON.stringify(a))); copy.aid = newAid();
      const tid = $("asmTarget").value; let o = tid ? findOrder(tid) : null;
      if(!o){ o = makeRecord(null, ""); o.tables = []; o.parts = []; ORD.orders.push(o); }
      o.assemblies = (o.assemblies || []).concat([copy]);
      saveOrders(); SEL.work = o.id; TAB = "print"; showPage("work");
      setStatus("✓ Елементът „" + copy.name + "“ е добавен в " + (tid ? "поръчката на " + (o.name || "без име") : "нова поръчка — попълнете клиента в „Маси — редакция“") + ".", "ok");
    });
  }
  function dzAsmFor(bind){ const o = findOrder(bind.orderId); return o && (o.assemblies || []).find(a => a.aid === bind.aid) || null; }
  function renderAsm3D(){
    const wrap = $("asm3dWrap"), a = dzAsm(); if(!wrap || !a) return;
    const V = DZ.view || (DZ.view = { yaw:-0.55, pitch:0.62 });
    const r = asmSvg(a, V, { interactive:true, sel:DZ.asmSel });
    const svg = wrap.querySelector("svg"); svg.setAttribute("viewBox", "0 0 " + r.VW + " " + r.VH); svg.innerHTML = r.svg || '<text x="320" y="200" text-anchor="middle" fill="#64748b" font-size="14">Добавете детайли отдолу</text>';
    wrap.dataset.vw = r.VW;
    const sz = $("asmSize"); if(sz) sz.textContent = a.items.length ? "Габарит на елемента: " + r.size.map(v => fmt(v)).join(" × ") + " мм (Д × Ш × В)" : "";
  }
  function renderAsmJoints(){
    const el = $("asmJoints"), a = dzAsm(); if(!el || !a) return;
    const bound = DZ.asmBind ? findOrder(DZ.asmBind.orderId) : null, ro = !!(bound && bound.stage !== "new");
    const J = asmJoints(a);
    el.innerHTML = J.length ? '<div class="tw"><table class="cut joints"><thead><tr><th>Свързани</th><th>Допир (мм)</th><th>Заварка</th><th>Дължина (см)</th></tr></thead><tbody>' +
      J.map(j => '<tr><td>Д' + (j.a + 1) + ' ↔ Д' + (j.b + 1) + ' <span class="muted">' + esc(a.items[j.a].part.name + " / " + a.items[j.b].part.name) + '</span></td><td class="size">' + fmt(j.len) + '</td>' +
        '<td><input type="checkbox" data-wk="' + j.key + '"' + (j.on ? " checked" : "") + (ro ? " disabled" : "") + '></td>' +
        '<td><input type="number" min="1" step="1" data-wl="' + j.key + '" value="' + j.cm + '"' + (ro || !j.on ? " disabled" : "") + ' style="width:80px;margin-top:0"></td></tr>').join("") + '</tbody></table></div>' +
      '<div class="muted" style="margin-top:4px">Детайлите, които се допират, се заваряват по подразбиране. Цена: ' + fmt(S.weldPerCm) + ' €/см (Настройки), без надценка.</div>'
      : '<div class="muted">Няма допиращи се детайли — поставете ги един до друг („Постави до“), за да се заварят.</div>';
    el.querySelectorAll("[data-wk]").forEach(c => c.addEventListener("change", () => {
      a.welds[c.dataset.wk] = Object.assign({}, a.welds[c.dataset.wk], { on:c.checked }); asmChanged(false);
    }));
    el.querySelectorAll("[data-wl]").forEach(c => c.addEventListener("input", () => {
      a.welds[c.dataset.wl] = Object.assign({}, a.welds[c.dataset.wl], { cm:Math.max(1, +c.value || 12) }); if(DZ.asmBind){ saveSoon(); renderLists(); } renderAsm3D();
    }));
  }
  function bindAsm3D(){
    const wrap = $("asm3dWrap"); if(!wrap) return;
    const svg = wrap.querySelector("svg"); let drag = null;
    svg.addEventListener("pointerdown", e => { drag = { x:e.clientX, y:e.clientY, yaw:DZ.view.yaw, pitch:DZ.view.pitch, moved:false, target:e.target }; svg.setPointerCapture(e.pointerId); });
    svg.addEventListener("pointermove", e => {
      if(!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if(!drag.moved && Math.hypot(dx, dy) < 5) return; drag.moved = true;
      DZ.view.yaw = drag.yaw + dx * 0.01; DZ.view.pitch = Math.max(-1.5, Math.min(1.5, drag.pitch + dy * 0.01)); renderAsm3D();
    });
    svg.addEventListener("pointerup", () => {
      const d = drag; drag = null; if(!d || d.moved) return;
      const f = d.target.closest && d.target.closest(".asmface");
      DZ.asmSel = f ? f.dataset.iid : null;
      renderAsm3D();
      document.querySelectorAll("#asmItems .asmItem").forEach(r => r.classList.toggle("sel", r.dataset.iid === DZ.asmSel));
      const row = f && document.querySelector('#asmItems .asmItem[data-iid="' + f.dataset.iid + '"]'); if(row) row.scrollIntoView({ block:"nearest", behavior:"smooth" });
    });
    wrap.parentElement.querySelectorAll("[data-aview]").forEach(b => b.addEventListener("click", () => {
      DZ.view = ({ iso:{ yaw:-0.55, pitch:0.62 }, front:{ yaw:0, pitch:0.12 }, side:{ yaw:-1.5708, pitch:0.12 }, top:{ yaw:0, pitch:1.5 }, under:{ yaw:-0.55, pitch:-0.5 } })[b.dataset.aview];
      renderAsm3D();
    }));
  }


  /* ---------- Палети: тегло, габарит и подреждане на поръчките за транспорт ----------
     Всяка маса е описана с истинските си части (плот с челните дъски, крака, долни плотове, борд), а
     детайлите и елементите — с габарита си. Програмата пробва всяка маса изправена, с краката нагоре и
     легнала на страна, на всяко място на палета: до другите, вътре в тях (между краката, над долния плот)
     или само отчасти вътре (напр. два крака в друга маса), или отгоре — докато нищо не се застъпва,
     стои стабилно и се събира във височината и теглото. Целта е възможно най-малко палети. */
  const PAL_DEFAULTS = { palAL:1200, palAW:800, palBL:1200, palBW:1000, palH:144, palKg:25, palMaxH:1800, palMaxKg:1000, palOver:0, palCustW:1200, palGap:10 };
  const palS = k => (S[k] != null && S[k] !== "" ? +S[k] : PAL_DEFAULTS[k]);
  const ordTag = o => o.serial ? "№" + String(o.serial).padStart(4, "0") : ((o.name || "без име").split(" ")[0]);
  // a table as its parts, in its own frame (x along the length, y from the front, z up from the floor)
  function tableComp(t, g){
    const prof = t.legProfile || 30, out = [], topZ = t.H, eT = Math.max(g.eT, 8);
    out.push({ x:0, y:0, z:topZ - eT, dx:t.L, dy:g.Dp, dz:eT, role:"top" });
    if(t.splashOn) out.push({ x:0, y:Math.max(0, g.Dp - 3), z:topZ, dx:t.L, dy:3 + g.hemIn, dz:+t.splashH || 0, role:"top" });
    if(isSink(t)){ const [bl, bd, bh] = PRICE.sinkBowl, ext = sinkExtOf(t), x0 = t.sinkExtSide === "left" ? ext : 0;   // коритото виси под плота
      out.push({ x:t.sink === "right" ? x0 + PRICE.sinkL - PRICE.sinkBowlEdge - bl : x0 + PRICE.sinkBowlEdge, y:Math.max(0, (g.Dp - bd) / 2), z:topZ - bh, dx:bl, dy:Math.min(bd, g.Dp), dz:bh - eT, role:"top" }); }
    const xs = [g.sideL, t.L - g.sideR - prof].concat(g.legs6 ? [g.midX] : [], g.gnPosts), ys = [g.front, g.front + g.span - prof];
    xs.forEach(x => ys.forEach(y => out.push({ x, y, z:0, dx:prof, dy:prof, dz:topZ - eT, role:"leg" })));
    const shelf = (at, e) => out.push({ x:g.shX, y:g.front, z:at - Math.max(e, 6), dx:g.shL, dy:g.shD, dz:Math.max(e, 6), role:"shelf" });
    if(g.rails){ out.push({ x:g.railX0, y:g.front + g.span - prof, z:g.railH, dx:g.railX1 - g.railX0, dy:prof, dz:prof, role:"leg" });
      if(g.railFront) out.push({ x:g.railX0, y:g.front, z:g.railH, dx:g.railX1 - g.railX0, dy:prof, dz:prof, role:"leg" });
      g.railXs.forEach(x => out.push({ x, y:g.front + prof, z:g.railH, dx:prof, dy:g.railD, dz:prof, role:"leg" })); }
    if(t.baseOn) shelf(t.baseH, g.eB);
    if(t.midOn) shelf(mid2H(t), g.eM);
    return out;
  }
  // the ways a piece may lie: quarter turns around X, Y, Z (see rotQ)
  const TABLE_POSES = [[[0,0,0],"изправена"],[[0,0,1],"изправена"],[[2,0,0],"с краката нагоре"],[[2,0,1],"с краката нагоре"],
    [[1,0,0],"легната на страна"],[[3,0,0],"легната на страна"],[[1,0,1],"легната на страна"],[[3,0,1],"легната на страна"]];
  const PIECE_POSES = [[[0,0,0],"легнал"],[[0,0,1],"легнал"],[[1,0,0],"на ръб"],[[1,0,1],"на ръб"],[[0,1,0],"на ръб"],[[0,1,1],"на ръб"]];
  function posed(comps, r){
    const out = comps.map(c => { const a = rotQ([c.x, c.y, c.z], r), b = rotQ([c.x + c.dx, c.y + c.dy, c.z + c.dz], r);
      return { x:Math.min(a[0], b[0]), y:Math.min(a[1], b[1]), z:Math.min(a[2], b[2]), dx:Math.abs(a[0] - b[0]), dy:Math.abs(a[1] - b[1]), dz:Math.abs(a[2] - b[2]), role:c.role }; });
    const mn = ["x", "y", "z"].map(k => Math.min(...out.map(c => c[k])));
    out.forEach(c => { c.x = Math.round((c.x - mn[0]) * 10) / 10; c.y = Math.round((c.y - mn[1]) * 10) / 10; c.z = Math.round((c.z - mn[2]) * 10) / 10; });
    return { comps:out, dx:Math.max(...out.map(c => c.x + c.dx)), dy:Math.max(...out.map(c => c.y + c.dy)), dz:Math.max(...out.map(c => c.z + c.dz)) };
  }
  function makeUnit(base, comps, table){
    const seen = new Set(), poses = [];
    (table ? TABLE_POSES : PIECE_POSES).forEach(([r, how], idx) => {
      const p = posed(comps, r), key = JSON.stringify(p.comps.map(c => [c.x, c.y, c.z, c.dx, c.dy, c.dz]).sort());
      if(seen.has(key)) return; seen.add(key);
      // nothing tall and thin standing up (a table standing on its legs is fine)
      if(idx > 1 && p.dz > 2 * Math.min(p.dx, p.dy) + 1) return;
      poses.push(Object.assign(p, { how, idx }));
    });
    const p0 = poses[0];
    return Object.assign(base, { comps, poses, L:p0.dx, D:p0.dy, H:p0.dz });
  }
  function palletUnits(orders){
    const units = [], kgPerM = (30 * 30 - Math.pow(Math.max(0, 30 - 2 * S.tubeWall), 2)) * 0.00793, room = Math.min(300, palS("palMaxH") - palS("palH"));
    orders.forEach(o => {
      const tag = ordTag(o);
      (o.tables || []).map(normTable).forEach((t, i) => {
        const r = computeTable(t, i), g = r.geo;
        const kg = tableKgOf(t, r);
        for(let k = 0; k < t.qty; k++) units.push(makeUnit({ label:tag + " М" + (i + 1) + (t.qty > 1 ? "." + (k + 1) : ""), name:"маса " + t.L + "×" + t.D + "×" + t.H, kind:"table", kg }, tableComp(t, g), true));
      });
      (o.parts || []).map(normPart).forEach((p, i) => {
        // the same parts lie one on another, in piles up to 30 cm
        const g = partGeo(p), B = boxOf(partFaces(p, g).faces.flatMap(f => f.pts));
        const L = B.max[0] - B.min[0], D = B.max[1] - B.min[1], H = Math.max(2, B.max[2] - B.min[2]), per = Math.max(1, Math.floor(room / H));
        for(let k = 0; k < p.qty; k += per){
          const n = Math.min(per, p.qty - k);
          units.push(makeUnit({ label:tag + " Д" + (i + 1) + (p.qty > 1 ? " ×" + n : ""), name:p.name + (n > 1 ? " — купчина от " + n : ""), kind:"part", kg:g.kg * n },
            [{ x:0, y:0, z:0, dx:L, dy:D, dz:H * n, role:"part" }], false));
        }
      });
      (o.cabs || []).map(normCab).forEach((r, i) => {   // шкаф — кутия с габарита му
        const g = cabGeo(r), kg = cabKgOf(g);
        for(let k = 0; k < r.qty; k++) units.push(makeUnit({ label:tag + " Шк" + (i + 1) + (r.qty > 1 ? "." + (k + 1) : ""), name:"шкаф " + g.L + "×" + g.D + "×" + g.H, kind:"part", kg },
          [{ x:0, y:0, z:0, dx:g.L, dy:g.D, dz:g.H, role:"part" }], false));
      });
      (o.shelvs || []).map(normShelv).forEach((r, i) => {   // стелаж — кутия с габарита му (лист 1.5 мм + 6 крака ≈ 1.35 кг/м)
        const g = shelvGeo(r), kg = shelvKgOf(g);
        for(let k = 0; k < r.qty; k++) units.push(makeUnit({ label:tag + " Ст" + (i + 1) + (r.qty > 1 ? "." + (k + 1) : ""), name:"стелаж " + g.L + "×" + g.D + "×" + g.H, kind:"part", kg },
          [{ x:0, y:0, z:0, dx:g.L, dy:g.D, dz:g.H, role:"part" }], false));
      });
      (o.cstands || []).map(normCstand).forEach((r, i) => {   // стойка за конвектомат — кутия с габарита ѝ (≈ 1.4 кг/м профил 30×30, 0.6 кг/м винкел, плот)
        const g = cstandGeo(r), kg = cstandKgOf(g);
        for(let k = 0; k < r.qty; k++) units.push(makeUnit({ label:tag + " К" + (i + 1) + (r.qty > 1 ? "." + (k + 1) : ""), name:"стойка за конвектомат " + g.L + "×" + g.D + "×" + g.H, kind:"part", kg },
          [{ x:0, y:0, z:0, dx:g.L, dy:g.D, dz:g.H, role:"part" }], false));
      });
      (o.racks || []).map(normRack).forEach((r, i) => {   // стойка за тави — кутия с габарита ѝ; ≈ 0.44 кг/м (20×10) и 0.29 кг/м (10×10) при стена 1 мм
        const rp = rackParts(r), g = rp.g, kg = rackKgOf(rp);
        for(let k = 0; k < r.qty; k++) units.push(makeUnit({ label:tag + " С" + (i + 1) + (r.qty > 1 ? "." + (k + 1) : ""), name:"стойка за тави", kind:"part", kg },
          [{ x:0, y:0, z:0, dx:g.W, dy:g.D, dz:g.bh + g.H, role:"part" }], false));
      });
      (o.assemblies || []).map(a => normAsm(a)).forEach((a, i) => {
        if(!a.items.length) return;
        const boxes = a.items.map(it => itemBox(it)), mn = [0, 1, 2].map(k => Math.min(...boxes.map(b => b.min[k])));
        const comps = boxes.map(b => ({ x:b.min[0] - mn[0], y:b.min[1] - mn[1], z:b.min[2] - mn[2], dx:Math.max(1, b.max[0] - b.min[0]), dy:Math.max(1, b.max[1] - b.min[1]), dz:Math.max(1, b.max[2] - b.min[2]), role:"part" }));
        const kg = a.items.reduce((s2, it) => s2 + partGeo(it.part).kg * it.part.qty, 0);
        for(let k = 0; k < a.qty; k++) units.push(makeUnit({ label:tag + " Е" + (i + 1) + (a.qty > 1 ? "." + (k + 1) : ""), name:a.name, kind:"elem", kg }, comps, false));
      });
    });
    return units;
  }

  const EPS = 0.5, GAP = 50;   // a part of a piece may be up to 5 cm above what carries it (a table on its side rests on the board edge and the legs)
  const boxHit = (a, b) => a.x < b.x + b.dx - EPS && b.x < a.x + a.dx - EPS && a.y < b.y + b.dy - EPS && b.y < a.y + a.dy - EPS && a.z < b.z + b.dz - EPS && b.z < a.z + a.dz - EPS;
  // does the piece stand: something right under it, and its middle over what carries it
  function palStable(P, o, x, y, z, surf){
    let area = 0, touch = false, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    o.comps.forEach(k => {
      if(k.z > GAP + EPS) return;
      const kz = z + k.z;
      surf.forEach(s => {
        const gap = kz - s.top; if(gap < -EPS || gap > GAP + EPS) return;
        const ax = Math.max(x + k.x, s.x), bx = Math.min(x + k.x + k.dx, s.x + s.dx), ay = Math.max(y + k.y, s.y), by = Math.min(y + k.y + k.dy, s.y + s.dy);
        if(bx - ax <= 1 || by - ay <= 1) return;
        area += (bx - ax) * (by - ay); if(gap <= EPS) touch = true;
        x0 = Math.min(x0, ax); y0 = Math.min(y0, ay); x1 = Math.max(x1, bx); y1 = Math.max(y1, by);
      });
    });
    if(!touch || area <= 0) return false;
    const cx = x + o.dx / 2, cy = y + o.dy / 2;
    return cx >= x0 - EPS && cx <= x1 + EPS && cy >= y0 - EPS && cy <= y1 + EPS;
  }
  // push a piece toward the start of the pallet along one axis until one of its parts touches something —
  // that is how a table on its side goes with its legs into another table
  function palSlide(o, pos, near, a){
    const b = a === "x" ? "y" : "x", da = a === "x" ? "dx" : "dy", db = a === "x" ? "dy" : "dx";
    let lim = 0;
    for(const k of o.comps){
      const kz0 = pos.z + k.z, kz1 = kz0 + k.dz, kb0 = pos[b] + k[b], kb1 = kb0 + k[db], ka0 = pos[a] + k[a];
      for(const c of near){
        const g = palS("palGap");
        if(c.z >= kz1 - EPS || c.z + c.dz <= kz0 + EPS || c[b] - g >= kb1 - EPS || c[b] + c[db] + g <= kb0 + EPS) continue;
        const ce = c[a] + c[da] + palS("palGap");
        if(ce <= ka0 + EPS) lim = Math.max(lim, pos[a] - (ka0 - ce));
      }
    }
    return Math.round(lim * 10) / 10;
  }
  // best place for a piece on pallet P (or null): touching what is there, using the least floor and height
  function palPlace(P, u){
    const palH = palS("palH"), maxH = palS("palMaxH");
    const uniq = a => [...new Set(a.map(v => Math.round(v * 10) / 10))].sort((p, q) => p - q);
    const G = palS("palGap");   // room left between pieces (sideways; standing on something needs none)
    const xs = uniq([0].concat(P.comps.map(c => c.x + c.dx + G))), ys = uniq([0].concat(P.comps.map(c => c.y + c.dy + G)));
    const zs = uniq([palH].concat(P.comps.map(c => c.z + c.dz)));
    const surfAll = [{ x:P.ov, y:P.ov, dx:P.L, dy:P.Wd, top:palH }].concat(P.comps.map(c => ({ x:c.x, y:c.y, dx:c.dx, dy:c.dy, top:c.z + c.dz })));
    const E0 = P.ext || { x1:0, y1:0, h:0 };
    const scoreOf = (o, x, y, z) => {
      const ext = { x1:Math.max(E0.x1, x + o.dx), y1:Math.max(E0.y1, y + o.dy), h:Math.max(E0.h, z + o.dz) };
      return { ext, score:ext.x1 * ext.y1 / (P.maxW * P.maxD) + 0.6 * ext.h / maxH + 0.3 * (z - palH) / maxH + o.idx * 1e-4 + (x + y) * 1e-8 };
    };
    const hits = (o, x, y, z, near) => {
      for(const c of near){
        if(c.x - G >= x + o.dx - EPS || c.x + c.dx + G <= x + EPS || c.y - G >= y + o.dy - EPS || c.y + c.dy + G <= y + EPS) continue;
        const cg = { x:c.x - G, y:c.y - G, z:c.z, dx:c.dx + 2 * G, dy:c.dy + 2 * G, dz:c.dz };
        for(const k of o.comps) if(boxHit({ x:x + k.x, y:y + k.y, z:z + k.z, dx:k.dx, dy:k.dy, dz:k.dz }, cg)) return true;
      }
      return false;
    };
    let best = null;
    u.poses.forEach(o => {
      zs.forEach(z => {
        if(z + o.dz > maxH + EPS) return;
        const surf = surfAll.filter(s => s.top <= z + GAP + EPS && s.top >= z - EPS);
        if(!surf.length) return;
        const near = P.comps.filter(c => c.z < z + o.dz - EPS && c.z + c.dz > z + EPS);
        const lb = scoreOf(o, 0, 0, z).score;
        if(best && lb >= best.score) return;
        ys.forEach(y => {
          if(y + o.dy > P.maxD + EPS) return;
          xs.forEach(x => {
            if(x + o.dx > P.maxW + EPS) return;
            if(hits(o, x, y, z, near)) return;
            const cand = [{ x, y }];
            const s = { x, y, z };
            for(let r = 0; r < 2; r++){ s.y = palSlide(o, s, near, "y"); s.x = palSlide(o, s, near, "x"); }
            if(s.x !== x || s.y !== y) cand.unshift({ x:s.x, y:s.y });
            for(const q of cand){
              const sc = scoreOf(o, q.x, q.y, z);
              if(best && sc.score >= best.score) continue;
              if(!palStable(P, o, q.x, q.y, z, surf)) continue;
              best = { o, x:q.x, y:q.y, z, score:sc.score, ext:sc.ext };
            }
          });
        });
      });
    });
    return best;
  }
  // several orders of loading are tried; the plan with the fewest pallets (then the least floor, then the lowest) is kept
  const PAL_ORDERS = [(a, b) => b.L * b.D * b.H - a.L * a.D * a.H, (a, b) => b.L * b.D - a.L * a.D || b.H - a.H,
    (a, b) => Math.max(b.L, b.D) - Math.max(a.L, a.D) || b.L * b.D - a.L * a.D, (a, b) => b.kg - a.kg];
  function planPallets(orders){
    const units = palletUnits(orders);
    let win = null;
    PAL_ORDERS.forEach(order => [false, true].forEach(best => {
      const r = packPallets(units, order, best);
      const key = [r.length, r.filter(P => P.custom).length, r.reduce((a, P) => a + P.type.L * P.type.W, 0), r.reduce((a, P) => a + P.height, 0)];
      const i = win ? key.findIndex((v, j) => Math.abs(v - win.key[j]) > 0.5) : -1;
      if(!win || (i >= 0 && key[i] < win.key[i])) win = { key, pallets:r };
    }));
    return { pallets:win.pallets, units };
  }
  function packPallets(units, order, best){
    const palH = palS("palH"), maxH = palS("palMaxH"), maxKg = palS("palMaxKg"), ov = palS("palOver");
    const types = [{ name:"EUR", L:palS("palAL"), W:palS("palAW") }, { name:"Индустриален", L:palS("palBL"), W:palS("palBW") }]
      .filter(t => t.L > 0 && t.W > 0).map(t => ({ name:t.name, L:Math.max(t.L, t.W), W:Math.min(t.L, t.W) }));
    const pallets = [];
    const newPallet = (t, custom) => ({ type:t, custom, ov:custom ? 0 : ov, L:t.L, Wd:t.W, maxW:t.L + (custom ? 0 : 2 * ov), maxD:custom ? Math.max(t.W, palS("palCustW")) : t.W + 2 * ov,
      comps:[], items:[], kg:palS("palKg"), ext:null });
    const put = (P, u, b) => {
      const comps = b.o.comps.map(k => ({ x:b.x + k.x, y:b.y + k.y, z:b.z + k.z, dx:k.dx, dy:k.dy, dz:k.dz, role:k.role, owner:P.items.length }));
      P.comps.push(...comps); P.items.push({ u, o:b.o, x:b.x, y:b.y, z:b.z, comps }); P.kg += u.kg; P.ext = b.ext;
    };
    // the big ones first; each goes onto a pallet that already has room (the first one, or the one where it sits best), else onto a new one
    units.slice().sort(order).forEach(u => {
      if(best){
        let bb = null;
        pallets.forEach(P => { if(P.kg + u.kg > maxKg) return; const b = palPlace(P, u); if(b && (!bb || b.score < bb.b.score)) bb = { P, b }; });
        if(bb){ put(bb.P, u, bb.b); return; }
      }
      else for(const P of pallets){ if(P.kg + u.kg > maxKg) continue; const b = palPlace(P, u); if(b){ put(P, u, b); return; } }
      // new pallet: the biggest standard one it fits on (it is made smaller at the end if the load allows), else one made to size
      const big = types.slice().sort((a, b) => b.L * b.W - a.L * a.W);
      for(const t of big){ const P = newPallet(t, false), b = palPlace(P, u); if(b){ put(P, u, b); pallets.push(P); return; } }
      const o = u.poses.filter(p => p.dz + palH <= maxH + EPS).sort((a, b) => a.dx * a.dy - b.dx * b.dy)[0] || u.poses[0];
      const t = { name:"по размер", L:Math.ceil(Math.max(o.dx, o.dy) / 50) * 50, W:Math.ceil(Math.min(o.dx, o.dy) / 50) * 50 };
      const P = newPallet(t, true); let b = palPlace(P, u);
      if(!b){ const oo = o.dx >= o.dy ? o : posed(o.comps, [0, 0, 1]); b = { o:Object.assign(oo, { how:o.how, idx:o.idx }), x:0, y:0, z:palH, ext:{ x1:oo.dx, y1:oo.dy, h:palH + oo.dz } }; }
      put(P, u, b); pallets.push(P);
    });
    pallets.forEach(P => {
      // the smallest pallet that takes the load
      const need = { x:P.ext.x1, y:P.ext.y1 };
      if(P.custom){ P.type = { name:"по размер", L:Math.ceil(need.x / 50) * 50, W:Math.ceil(need.y / 50) * 50 }; P.L = P.type.L; P.Wd = P.type.W; }
      else{ const t = types.slice().sort((a, b) => a.L * a.W - b.L * b.W).find(t => need.x <= t.L + 2 * ov + EPS && need.y <= t.W + 2 * ov + EPS); if(t){ P.type = t; P.L = t.L; P.Wd = t.W; } }
      P.height = P.ext.h;
      P.warn = [];
      if(P.height > maxH + EPS) P.warn.push("По-висок от " + maxH + " мм (" + Math.round(P.height) + " мм).");
      if(P.kg > maxKg) P.warn.push("По-тежък от " + maxKg + " кг.");
      if(P.custom) P.warn.push("Нужен е палет по размер " + P.type.L + " × " + P.type.W + " мм (не се събира на стандартен палет).");
      // what is in / partly in / on what
      P.items.forEach((it, i) => {
        const bb = { x:it.x, y:it.y, z:it.z, dx:it.o.dx, dy:it.o.dy, dz:it.o.dz };
        it.rel = []; it.step = i + 1;
        P.items.forEach((h, j) => {
          if(j === i) return;
          const hb = { x:h.x, y:h.y, z:h.z, dx:h.o.dx, dy:h.o.dy, dz:h.o.dz };
          if(boxHit(bb, hb)){
            const inside = bb.x >= hb.x - EPS && bb.y >= hb.y - EPS && bb.z >= hb.z - EPS && bb.x + bb.dx <= hb.x + hb.dx + EPS && bb.y + bb.dy <= hb.y + hb.dy + EPS && bb.z + bb.dz <= hb.z + hb.dz + EPS;
            if(inside || j < i) it.rel.push({ j, t:inside ? "вътре в" : "отчасти вкарана в" });
          } else if(j < i && Math.abs(bb.z - (hb.z + hb.dz)) < GAP && bb.x < hb.x + hb.dx && hb.x < bb.x + bb.dx && bb.y < hb.y + hb.dy && hb.y < bb.y + bb.dy && bb.z > palH + EPS)
            it.rel.push({ j, t:"върху" });
        });
      });
    });
    return pallets;
  }
  // 3D: the pallet and every part of every piece; the tops are see-through so what is inside shows
  function pallet3D(P, V){
    const HUE = { table:210, part:28, elem:145 }, faces = [];
    const boxes = [{ x:P.ov, y:P.ov, z:0, dx:P.L, dy:P.Wd, dz:palS("palH"), pal:true }].concat(P.items.flatMap(it => it.comps.map(c => Object.assign({}, c, { kind:it.u.kind, inner:it.rel.some(r => r.t !== "върху") }))));
    boxes.forEach(b => {
      const X = [b.x, b.x + b.dx], Y = [b.y, b.y + b.dy], Z = [b.z, b.z + b.dz];
      const P8 = (i, j, k) => [X[i], Y[j], Z[k]];
      [[P8(0,0,0),P8(1,0,0),P8(1,1,0),P8(0,1,0)], [P8(0,0,1),P8(1,0,1),P8(1,1,1),P8(0,1,1)], [P8(0,0,0),P8(1,0,0),P8(1,0,1),P8(0,0,1)],
       [P8(0,1,0),P8(1,1,0),P8(1,1,1),P8(0,1,1)], [P8(0,0,0),P8(0,1,0),P8(0,1,1),P8(0,0,1)], [P8(1,0,0),P8(1,1,0),P8(1,1,1),P8(1,0,1)]].forEach(pts => faces.push({ pts, b }));
    });
    const B = boxOf(faces.flatMap(f => f.pts)), c = [0, 1, 2].map(k => (B.min[k] + B.max[k]) / 2);
    const cyw = Math.cos(V.yaw), syw = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
    const pr = q => { const x = q[0] - c[0], y = q[1] - c[1], z = q[2] - c[2]; const x1 = x * cyw - y * syw, y1 = x * syw + y * cyw; return [x1, -(z * cp + y1 * sp), y1 * cp - z * sp]; };
    const PF = faces.map(f => ({ f, P:f.pts.map(pr) }));
    const flat = PF.flatMap(r => r.P), VW = 620, VH = 400, pad = 30;
    const minX = Math.min(...flat.map(r => r[0])), maxX = Math.max(...flat.map(r => r[0])), minY = Math.min(...flat.map(r => r[1])), maxY = Math.max(...flat.map(r => r[1]));
    const k = Math.min((VW - 2 * pad) / Math.max(1, maxX - minX), (VH - 2 * pad) / Math.max(1, maxY - minY)), ox = (VW - (maxX - minX) * k) / 2, oy = (VH - (maxY - minY) * k) / 2;
    const sx = r => (ox + (r[0] - minX) * k).toFixed(1), sy = r => (oy + (r[1] - minY) * k).toFixed(1);
    PF.forEach(r => { r.depth = r.P.reduce((a, p) => a + p[2], 0) / 4; });
    PF.sort((a, b) => b.depth - a.depth);
    let svg = '';
    PF.forEach(r => {
      const b = r.f.b, n = v3.cross(v3.sub(r.f.pts[1], r.f.pts[0]), v3.sub(r.f.pts[3], r.f.pts[0])), lit = Math.abs(n[2]) / (Math.hypot(...n) || 1);
      const hue = HUE[b.kind] || 210, fill = b.pal ? 'hsl(30,40%,' + (52 + lit * 14) + '%)' : 'hsl(' + (b.inner ? 12 : hue) + ',' + (b.inner ? 70 : 32) + '%,' + (56 + lit * 22) + '%)';
      const op = b.pal ? 1 : (b.role === "top" ? 0.55 : 0.92);
      svg += '<path d="M' + r.P.map(p => sx(p) + ',' + sy(p)).join(' L') + ' Z" fill="' + fill + '" fill-opacity="' + op + '" stroke="' + (b.pal ? '#7c5a32' : 'hsl(' + (b.inner ? 12 : hue) + ',45%,28%)') + '" stroke-width="0.9"/>';
    });
    P.items.forEach(it => { const t = pr([it.x + it.o.dx / 2, it.y + it.o.dy / 2, it.z + it.o.dz]);
      svg += palBadge(+sx(t), +sy(t) - 10, it.step); });
    return '<svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif" style="background:#f8fafc;width:100%;height:auto;display:block">' + svg + '</svg>';
  }
  const palBadge = (x, y, n) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="10" fill="#15223a" stroke="#fff" stroke-width="2"/><text x="' + x.toFixed(1) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="800" fill="#fff">' + n + '</text>';
  // top view: the pallet and the outline of each piece (dashed = in or partly in another)
  function palletTop(P){
    const W = Math.max(P.L + 2 * P.ov, P.ext.x1), H = Math.max(P.Wd + 2 * P.ov, P.ext.y1), k = Math.min(560 / W, 300 / H), pad = 20;
    const R = (x, y, w, h, st) => '<rect x="' + (pad + x * k).toFixed(1) + '" y="' + (pad + y * k).toFixed(1) + '" width="' + (w * k).toFixed(1) + '" height="' + (h * k).toFixed(1) + '" ' + st + '/>';
    let s = R(P.ov, P.ov, P.L, P.Wd, 'fill="#f3e8d8" stroke="#7c5a32" stroke-width="2"');
    P.items.forEach(it => {
      const inner = it.rel.length > 0;
      s += R(it.x, it.y, it.o.dx, it.o.dy, inner ? 'fill="#fee2e2" fill-opacity=".55" stroke="#c2410c" stroke-width="1.4" stroke-dasharray="5 3"' : 'fill="#dbeafe" fill-opacity=".8" stroke="#1E6FF4" stroke-width="2"');
    });
    // the numbers last, each a little apart from those already drawn
    const used = [];
    P.items.forEach(it => {
      let cx = pad + (it.x + it.o.dx / 2) * k, cy = pad + (it.y + it.o.dy / 2) * k;
      while(used.some(q => Math.hypot(q[0] - cx, q[1] - cy) < 22)) cx += 24;
      used.push([cx, cy]); s += palBadge(cx, cy, it.step);
    });
    return '<svg viewBox="0 0 ' + (W * k + 2 * pad).toFixed(0) + ' ' + (H * k + 2 * pad).toFixed(0) + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif" style="width:100%;max-width:640px;height:auto;display:block;background:#fff">' + s + '</svg>';
  }

  /* ---------- страница „Палети“ ---------- */
  var PSEL = null;   // orders ticked for the plan (null = the ones in В обработка)
  const PAL_FIELDS = [["palAL","Палет 1 (EUR) — дължина"],["palAW","Палет 1 — ширина"],["palBL","Палет 2 — дължина"],["palBW","Палет 2 — ширина"],
    ["palH","Височина на палета"],["palKg","Тегло на палета (кг)"],["palMaxH","Макс. височина с товара"],["palMaxKg","Макс. тегло на палет (кг)"],
    ["palOver","Позволено надвисване (мм от всяка страна)"],["palCustW","Палет по размер — макс. ширина"],["palGap","Луфт между нещата (мм)"]];
  function renderPallets(){
    const host = $("palSettings"); if(!host) return;
    host.innerHTML = PAL_FIELDS.map(([k, l]) => '<label>' + esc(l) + '<input type="number" min="0" step="1" data-pal="' + k + '" value="' + esc(palS(k)) + '"></label>').join("");
    host.querySelectorAll("[data-pal]").forEach(inp => inp.addEventListener("input", () => { S[inp.dataset.pal] = Math.max(0, +inp.value || 0); saveSettings(); }));
    const list = byStage("processing").concat(byStage("new"));
    if(PSEL === null) PSEL = new Set(byStage("processing").map(o => o.id));
    $("palOrders").innerHTML = list.length ? '<div class="tw"><table class="cut list"><thead><tr><th style="width:1%"></th><th>Поръчка</th><th>Етап</th><th>Съдържа</th></tr></thead><tbody>' +
      list.map(o => '<tr><td><input type="checkbox" data-psel="' + esc(o.id) + '"' + (PSEL.has(o.id) ? " checked" : "") + '></td><td><b>' + esc(ordTag(o)) + '</b> ' + esc(o.name || "") + '</td><td>' + esc(STAGES[o.stage]) + '</td><td>' + esc(itemsTxt(o)) + (orderKg(o) ? ' · ≈ ' + orderKg(o) + ' кг' : '') + '</td></tr>').join("") +
      '</tbody></table></div>' : '<div class="empty">Няма поръчки в „Разкрой“ или „В обработка“.</div>';
    $("palOrders").querySelectorAll("[data-psel]").forEach(c => c.addEventListener("change", () => { if(c.checked) PSEL.add(c.dataset.psel); else PSEL.delete(c.dataset.psel); }));
  }
  function runPallets(){
    const orders = ORD.orders.filter(o => PSEL && PSEL.has(o.id) && o.stage !== "archived");
    const out = $("palResult");
    if(!orders.length){ out.innerHTML = '<div class="card"><div class="empty">Отметнете поне една поръчка.</div></div>'; return; }
    const { pallets, units } = planPallets(orders);
    const totalKg = pallets.reduce((a, P) => a + P.kg, 0), all = pallets.flatMap(P => P.items.map(it => ({ P, it })));
    const relTxt = (P, it) => it.rel.map(r => r.t + " " + P.items[r.j].u.label).join(", ");
    const linked = all.filter(x => x.it.rel.length);
    let h = '<div class="card summary"><h2>Палети — ' + orders.map(ordTag).join(", ") + '</h2><div class="totals">' +
      tot("Палети", pallets.length + " бр.", pallets.map(P => P.type.name + " " + P.type.L + "×" + P.type.W).join(", ")) +
      tot("Общо тегло", Math.round(totalKg) + " кг", "с палетите") +
      tot("Една в/върху друга", linked.length + " бр.", linked.length ? linked.map(x => x.it.u.label + " " + relTxt(x.P, x.it)).join("; ") : "всичко стои отделно") +
      tot("Бройки", units.length + " бр.", "маси, детайли и елементи") + '</div></div>';
    pallets.forEach((P, i) => {
      h += '<div class="card palcard"><h2>Палет ' + (i + 1) + ' · ' + esc(P.type.name) + ' — ' + P.type.L + ' × ' + P.type.W + ' × ' + Math.round(P.height) + ' мм · ' + Math.round(P.kg) + ' кг</h2>' +
        P.warn.map(w => '<div class="warnbox">⚠ ' + esc(w) + '</div>').join("") +
        '<div class="palviews"><div>' + pallet3D(P, { yaw:-0.6, pitch:0.55 }) + '<div class="muted">3D · номерата са редът на товарене; в оранжево е вкараното в друга маса</div></div><div>' + palletTop(P) +
        '<div class="muted">Отгоре · кафяво = палетът, пунктир = вътре / отчасти в друга маса или върху нея</div></div></div>' +
        '<div class="tw"><table class="cut"><thead><tr><th>Ред</th><th>Какво</th><th>Как стои</th><th>Габарит Д × Ш × В (мм)</th><th>Тегло (кг)</th><th>Къде</th></tr></thead><tbody>' +
        P.items.map(it => '<tr><td class="q">' + it.step + '</td><td><b>' + esc(it.u.label) + '</b> ' + esc(it.u.name) + '</td><td>' + esc(it.o.how) + '</td><td class="size">' + fmt(it.o.dx) + ' × ' + fmt(it.o.dy) + ' × ' + fmt(it.o.dz) +
          '</td><td class="q">' + it.u.kg.toFixed(1) + '</td><td>' + esc(relTxt(P, it) || (it.z > palS("palH") + EPS ? "повдигната" : "на палета")) + '</td></tr>').join("") + '</tbody></table></div>' +
        '<div class="muted">Товари се по реда в първата колона.</div></div>';
    });
    out.innerHTML = h;
  }

  /* ---------- burger menu / pages ---------- */
  /* ---------- Аспиратор (стенен, кутия) — готов чертеж ----------
     Кутия L × D × H, отдолу отворена. Отзад (до стената) — наклонена редица лабиринтни филтри: долният им ръб стъпва в
     коритото за мазнина (сгънато от долния ръб на задния панел), горният влиза в наклонен U-държач. Зад филтрите — камера
     (между стената, филтрите, затварящата планка и тавана); отгоре на камерата — шийка за кръгла тръба.
     По долния ръб на предния и страничните панели — улей за кондензата. Координати: z — от стената, y — от долния ръб. */
  const HOOD_KG_FILTER = 3;   // кг на филтър 500 × 500 (за товарителницата — приблизително)
  function hoodGeo(p){
    const n = (k, d) => { const v = +p[k]; return isFinite(v) && v > 0 ? v : d; };
    const L = n("L", 1600), D = n("D", 1000), H = n("H", 500), th = n("th", 1), fW = n("fW", 500), fH = n("fH", 500), fT = n("fT", 50),
          duct = n("duct", 250), ductH = n("ductH", 100), gw = n("gw", 75), gl = n("gl", 25), trW = n("trW", 60), trD = n("trD", 40), fl = n("fl", 25);
    const angWant = Math.min(75, Math.max(30, n("ang", 50))), warns = [];
    const uW = fT + 4;                                         // U-държачът — по дебелината на филтъра + 4 мм хлабина
    const at = a => {
      const r = a * Math.PI / 180, sa = Math.sin(r), ca = Math.cos(r);
      const zA = th + trW / 2, yA = th + 2 + fT / 2 * ca;      // долният ръб на филтъра (оста) — в коритото
      const zB = zA + fH * ca, yB = yA + fH * sa;              // горният ръб
      const clr = Math.ceil(trD / sa) + 5, hu = clr + 20;      // ход нагоре, за да излезе от коритото; 20 мм остават в държача
      const zC = zB + clr * ca, yC = yB + clr * sa;            // дъното на U-държача (по оста)
      const zP = zC + uW / 2 * sa, yP = yC - uW / 2 * ca;      // предният ъгъл на държача — тук стъпва затварящата планка
      return { a, sa, ca, zA, yA, zB, yB, clr, hu, zC, yC, zP:Math.round(zP), yP, Hc:Math.round(H - th - yP) };
    };
    let s = at(angWant);
    while(s.Hc < 30 && s.a > 30) s = at(s.a - 1);
    if(s.a < angWant) warns.push("Наклонът на филтрите е намален на " + s.a + "° (кутията е ниска за " + angWant + "°)" + (s.a < 45 ? " — под 45° мазнината се стича трудно; увеличете височината." : "."));
    if(s.Hc < 30) warns.push("Кутията е твърде ниска за филтри " + fH + " мм — увеличете височината.");
    const inner = L - 2 * th, nF = Math.max(0, Math.floor(inner / fW)), rest = inner - nF * fW, pw = rest / 2;
    const plates = pw >= 20, zP = s.zP, zDuct = Math.round((th + zP) / 2);
    if(!nF) warns.push("Не се събира нито един филтър — увеличете дължината.");
    if(duct + 40 > zP - th) warns.push("Тръбата Ø" + duct + " не се събира над камерата (" + fmt(zP - th) + " мм) — по-малка тръба, по-голям наклон или по-високи филтри.");
    if(D < zP + gw + 150) warns.push("Дълбочината е малка: от камерата до улея отпред остават " + fmt(D - zP - gw) + " мм (поне 150).");
    if(L > 2500) warns.push("Над 2500 мм — по-добре на 2 модула (листът е 2500 мм).");
    if(L > 1800) warns.push("Над 1800 мм — помислете за 2 шийки (по една на всеки ~1.2 м).");
    if(rest > 0 && !plates) warns.push("Между филтрите и стените остават по " + fmt(pw) + " мм — затварят се със сгъвката на страничния панел или с ъгълче.");
    const part = (tag, name, L0, W0, qty, edges, holes, notes) => Object.assign(normPart({ pid:"hood-" + tag, name, qty, th, L:L0, W:W0, edges, holes, notes }), { tag });
    const seg = (len, dir) => ({ len, dir });
    const parts = [
      part("front", "Преден панел", L, H, 1, { front:[seg(gw, "up"), seg(gl, "in")], back:[seg(fl, "up")] }, [],
        "Отдолу — улей за кондензата: " + gw + " навътре (хоризонтално) + " + gl + " нагоре; отгоре — сгъвка " + fl + " навътре за тавана. В ъглите улеят се реже на 45° и се заварява със страничния."),
      part("side", "Страничен панел", D - 2 * th, H, 2, { front:[seg(gw, "up"), seg(gl, "in")], back:[seg(fl, "up")], left:[seg(20, "up")], right:[seg(20, "up")] }, [],
        "Между предния и задния панел. Отдолу — същият улей " + gw + " + " + gl + "; отгоре — сгъвка " + fl + "; отпред и отзад — пера по 20 мм навътре (заваряват се към панелите). Отзад улеят опира в коритото — срязва се по него."),
      part("back", "Заден панел (до стената)", L, H, 1, { front:[seg(trW, "up"), seg(trD, "in")], back:[seg(fl, "up")] },
        [[100, H - 70], [L - 110, H - 70], [100, 150], [L - 110, 150]].map(([x, y]) => ({ w:10, h:10, x, y })),
        "Отдолу — корито за мазнината: " + trW + " навътре + " + trD + " нагоре (в него стъпват филтрите). В средата на коритото — отвор Ø20 за нипела на чашката. 4 отвора Ø10 за дюбелите (квадратите в схемата — само за място)."),
      part("top", "Таван", L, D, 1, {}, [{ w:duct, h:duct, x:(L - duct) / 2, y:D - zDuct - duct / 2 }],
        "Лежи върху горните сгъвки на панелите. Отвор — КРЪГ Ø" + duct + " (квадратът в схемата е само за мястото), центърът му на " + fmt(zDuct) + " мм от стената, по средата на дължината."),
      ...(s.Hc >= 40 ? [part("close", "Затваряща планка (пред камерата)", inner, s.Hc, 1, { back:[seg(15, "up")] }, [],
        "Вертикално, на " + fmt(zP) + " мм от стената: отгоре — сгъвка 15 към тавана, отдолу — заварява се за предния ръб на U-държача. Краищата — към страничните панели (непрекъснат шев).")] : []),
      part("holder", "Горен държач на филтрите (U)", inner, uW, 1, { front:[seg(s.hu, "up")], back:[seg(s.hu, "up")] }, [],
        "U " + uW + " (светло " + fT + " + 4) с пера " + s.hu + " мм, наклонен под " + s.a + "° — по оста на филтрите, отворът надолу. Филтърът се вдига " + s.clr + " мм нагоре по наклона, излиза от коритото и се вади."),
      ...(plates ? [part("plate", "Сляпа планка (край на редицата)", pw, fH, 2, {}, [], "Стои като филтър — в коритото и в държача; по една отляво и отдясно на филтрите.")] : []),
      part("collar", "Шийка за тръбата", Math.round(Math.PI * duct), ductH, 1, {}, [], "Навива се на Ø" + duct + ", шевът се заварява; заварява се върху тавана над отвора (непрекъснат шев).")
    ];
    const pg = parts.map(q => ({ p:q, g:partGeo(q), r:computePart(q, 0) }));
    pg.forEach(x => x.g.warns.forEach(w => warns.push(x.p.name + ": " + w)));
    // заварки (см): непрекъснати — където минава мазнина/кондензат или камерата трябва да е плътна; прихватки 2 см през 10 см — тавана
    const cm = v => v / 10, sideW = D - 2 * th;
    const welds = [
      ["Вертикалните ъгли на кутията (отвън)", 4, cm(H), "непрекъснат"],
      ["Улеят в предните ъгли (на 45°)", 2, cm(gw + gl), "непрекъснат, без пропуски"],
      ["Улеят на страните към коритото (отзад)", 2, cm(gw + gl), "непрекъснат, без пропуски"],
      ["Краищата на коритото към страните", 2, cm(trW + trD), "непрекъснат, без пропуски"],
      ["Таванът към горните сгъвки", 1, cm(2 * (L + D)) * 0.2, "прихватки 2 см през 10 см (" + fmt(cm(2 * (L + D))) + " см периметър)"],
      ...(s.Hc >= 40 ? [["Затваряща планка — краищата към страните", 2, cm(s.Hc), "непрекъснат (камерата — плътна)"], ["Затваряща планка — към тавана и към държача", 2, cm(inner) * 0.2, "прихватки 2 см през 10 см"]]
        : [["Държачът — към тавана", 1, cm(inner) * 0.2, "прихватки 2 см през 10 см"]]),
      ["U-държачът — краищата към страните", 2, cm(uW + 2 * s.hu), "непрекъснат"],
      ["Шийката — шевът и към тавана", 1, cm(ductH + Math.PI * duct), "непрекъснат"],
      ["Нипелът за чашката (Ø20) — към коритото", 1, cm(Math.PI * 20), "непрекъснат"]
    ];
    const weldCm = welds.reduce((a, w) => a + w[1] * w[2], 0);
    const bends = pg.reduce((a, x) => a + x.g.bends * x.p.qty, 0);
    const kg = pg.reduce((a, x) => a + x.g.kg * x.p.qty, 0) + nF * HOOD_KG_FILTER;
    return { L, D, H, th, fW, fH, fT, duct, ductH, gw, gl, trW, trD, fl, uW, s, ang:s.a, nF, rest, pw, plates, zP, zDuct, sideW, inner, parts, pg, welds, weldCm, bends, kg, warns };
  }
  function hoodPrice(p){
    const g = hoodGeo(p), lines = [], labour = [], fE = +p.filterEach > 0 ? +p.filterEach : 25, cE = +p.cupEach > 0 ? +p.cupEach : 8;
    g.pg.forEach(({ p:q, g:pg }) => { const sh = blankCost(pg.BW, pg.BH), k = q.th / 1.5;
      lines.push(["Лист " + q.th + " мм — " + q.name[0].toLowerCase() + q.name.slice(1), (q.qty > 1 ? q.qty + " × " : "") + rf(pg.BW) + " × " + rf(pg.BH) + (sh.t ? " от лист " + sh.t.W + "×" + sh.t.H + (sh.f > PRICE.fullSheetAt ? " (цял)" : " (" + Math.round(sh.f * 100) + "%)") : "") + (k !== 1 ? " × " + q.th + "/1.5" : ""), q.qty * sh.c * k]); });
    if(g.nF) lines.push(["Лабиринтни филтри " + g.fW + "×" + g.fH + "×" + g.fT, g.nF + " × " + fE.toFixed(2) + " €", g.nF * fE]);
    lines.push(["Чашка за мазнина + нипел", "1 × " + cE.toFixed(2) + " €", cE]);
    labour.push(["Заварки", rf(g.weldCm) + " см × " + PRICE.weldPerCm.toFixed(2) + " €", g.weldCm * PRICE.weldPerCm]);
    labour.push(["Огъвания", g.bends + " × " + PRICE.bend.toFixed(2) + " €", g.bends * PRICE.bend]);
    const mat = lines.reduce((a, l) => a + l[2], 0), lab = labour.reduce((a, l) => a + l[2], 0);
    return { g, lines, labour, mat, lab, client:mat * (1 + PRICE.markupPct / 100) + lab, cost:mat + lab };
  }
  // 3D: отпред-отляво, отдолу (както се вижда в кухнята); предният панел — прозрачен, за да се виждат филтрите
  function hoodSvg(p){
    const g = hoodGeo(p), s = g.s, th0 = 32 * Math.PI / 180, ph = -20 * Math.PI / 180;
    const ct = Math.cos(th0), st = Math.sin(th0), cp = Math.cos(ph), sp = Math.sin(ph);
    const c = [-st * cp, sp, ct * cp], r = [ct, 0, st], u = [sp * st, cp, -sp * ct];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const P = q => [dot(q, r), -dot(q, u)], faces = [];
    // редът на рисуване е зададен ръчно (отзад напред за този ъгъл) — големите стени не се сортират добре по център
    const face = (pts, fill, op, lines) => faces.push({ pts, fill, op:op == null ? 1 : op, lines });
    const { L, D, H } = g;
    const quadX = (x0, x1, a, b, fill, op) => face([[x0, a[1], a[0]], [x1, a[1], a[0]], [x1, b[1], b[0]], [x0, b[1], b[0]]], fill, op);   // a, b — [z, y]
    face([[0, 0, 0], [L, 0, 0], [L, H, 0], [0, H, 0]], "#cbd5e1");                         // заден панел
    face([[0, H, 0], [L, H, 0], [L, H, D], [0, H, D]], "#e2e8f0");                         // таван (отвътре)
    face([[L, 0, 0], [L, 0, D], [L, H, D], [L, H, 0]], "#c3cddb");                         // десен страничен (отвътре)
    if(s.Hc >= 40) quadX(0, L, [s.zP, s.yP], [s.zP, H], "#dbe3ee");                       // затваряща планка
    const perp = [-s.sa, s.ca];                                                            // наклоненият U-държач (дъното му)
    quadX(0, L, [s.zC - perp[0] * g.uW / 2, s.yC - perp[1] * g.uW / 2], [s.zC + perp[0] * g.uW / 2, s.yC + perp[1] * g.uW / 2], "#94a3b8");
    quadX(0, L, [0, 0], [g.trW, 0], "#94a3b8"); quadX(0, L, [g.trW, 0], [g.trW, g.trD], "#a8b3c3");   // корито
    // филтрите и сляпите планки — в равнината на оста
    const A = [s.zA, s.yA], B = [s.zB, s.yB], x0 = g.th + (g.plates ? g.pw : g.rest / 2);
    const band = (xa, xb, fill, stripes) => {
      const lines = [];
      if(stripes) for(let x = xa + 25; x < xb - 5; x += 25) lines.push([[x, A[1] + 6 * s.sa, A[0] + 6 * s.ca], [x, B[1] - 6 * s.sa, B[0] - 6 * s.ca]]);
      face([[xa, A[1], A[0]], [xb, A[1], A[0]], [xb, B[1], B[0]], [xa, B[1], B[0]]], fill, 1, lines);
    };
    if(g.plates){ band(g.th, x0, "#9ca3af"); band(x0 + g.nF * g.fW, L - g.th, "#9ca3af"); }
    for(let i = 0; i < g.nF; i++) band(x0 + i * g.fW + 3, x0 + (i + 1) * g.fW - 3, "#e5e7eb", true);
    face([[0, 0, 0], [0, 0, D], [0, H, D], [0, H, 0]], "#d5dde8");                         // ляв страничен (отвън)
    [[L, L - g.gw], [0, g.gw]].forEach(([a, b]) => { face([[a, 0, 0], [b, 0, 0], [b, 0, D], [a, 0, D]], "#b8c3d2"); face([[b, 0, 0], [b, g.gl, 0], [b, g.gl, D], [b, 0, D]], "#a8b3c3"); });   // улеите отстрани
    quadX(0, L, [D - g.gw, 0], [D - g.gw, g.gl], "#a8b3c3"); quadX(0, L, [D, 0], [D - g.gw, 0], "#b8c3d2");   // улей отпред
    face([[0, 0, D], [L, 0, D], [L, H, D], [0, H, D]], "#e8eef6", 0.22);                  // преден панел (прозрачен)
    const all = faces.flatMap(f => f.pts.map(P)), mnX = Math.min(...all.map(q => q[0])), mxX = Math.max(...all.map(q => q[0])), mnY = Math.min(...all.map(q => q[1])), mxY = Math.max(...all.map(q => q[1]));
    const VW = 760, pad = 30, k = Math.min((VW - 2 * pad) / (mxX - mnX), 380 / (mxY - mnY)), VH = Math.round((mxY - mnY) * k + 2 * pad + 20);
    const X = v => (pad + (v - mnX) * k).toFixed(1), Y = v => (pad + (v - mnY) * k).toFixed(1);
    const out = faces.map(f => '<polygon points="' + f.pts.map(P).map(q => X(q[0]) + ',' + Y(q[1])).join(' ') + '" fill="' + f.fill + '" fill-opacity="' + f.op + '" stroke="#334155" stroke-width="' + (f.op < 1 ? 1.4 : 0.8) + '" stroke-linejoin="round"/>' +
      (f.lines && f.lines.length ? '<g stroke="#94a3b8" stroke-width="1">' + f.lines.map(([a, b]) => { const p1 = P(a), p2 = P(b); return '<line x1="' + X(p1[0]) + '" y1="' + Y(p1[1]) + '" x2="' + X(p2[0]) + '" y2="' + Y(p2[1]) + '"/>'; }).join("") + '</g>' : '')).join("");
    return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' + out +
      '<text x="' + VW / 2 + '" y="' + (VH - 8) + '" text-anchor="middle" font-size="12" fill="#64748b">предният панел — прозрачен · ' + g.nF + ' филтъра под ' + g.ang + '° до стената · шийката — отгоре (виж разреза)</text></svg>' +
      '<figcaption>Аспиратор ' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм — изглед отпред-отляво, отдолу</figcaption></figure>';
  }
  // 2D: разрез отстрани (с размерите) и изглед отпред без предния панел
  function hoodViews(p){
    const g = hoodGeo(p), s = g.s;
    const mk = (W, Hh, draw, title, VW0) => {
      const padL = 90, padR = 130, padT = 58, padB = 70, VW = VW0 || 760, k = Math.min((VW - padL - padR) / W, 340 / Hh), VH = Math.round(Hh * k + padT + padB);
      const X = x => +(padL + x * k).toFixed(1), Y = y => +(padT + (Hh - y) * k).toFixed(1), out = [];
      const pl = (pts, sw, col, fill, dash) => out.push('<polyline points="' + pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ') + '" fill="' + (fill || 'none') + '" stroke="' + (col || '#15223a') + '" stroke-width="' + (sw || 2.5) + '" stroke-linejoin="miter"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>');
      const tx = (x, y, t, o) => out.push('<text x="' + X(x) + '" y="' + Y(y) + '" ' + (o || 'font-size="12" fill="#334155"') + ' style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(t) + '</text>');
      const hd = (a, b, y, t, off) => { const py = Y(y) + (off || 0); out.push('<line x1="' + X(a) + '" y1="' + py + '" x2="' + X(b) + '" y2="' + py + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#hAr)" marker-end="url(#hAr)"/>' +
        '<text x="' + ((X(a) + X(b)) / 2) + '" y="' + (py - 5) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(t) + '</text>'); };
      const vd = (a, b, x, t, off, side) => { const px = X(x) + (off || 0); out.push('<line x1="' + px + '" y1="' + Y(a) + '" x2="' + px + '" y2="' + Y(b) + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#hAr)" marker-end="url(#hAr)"/>' +
        '<text x="' + (px + (side < 0 ? -6 : 6)) + '" y="' + ((Y(a) + Y(b)) / 2 + 5) + '" text-anchor="' + (side < 0 ? 'end' : 'start') + '" font-size="13" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(t) + '</text>'); };
      draw({ pl, tx, hd, vd, X, Y, k, out });
      return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
        '<defs><marker id="hAr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="#1552c7" stroke-width="1.5"/></marker></defs>' +
        out.join("") + '</svg><figcaption>' + esc(title) + '</figcaption></figure>';
    };
    const { D, H } = g, Ht = H + g.ductH;
    const side = mk(D, Ht, d => {
      // стената
      d.out.push('<rect x="' + (d.X(0) - 16) + '" y="' + d.Y(Ht + 20) + '" width="16" height="' + (d.Y(-20) - d.Y(Ht + 20)) + '" fill="url(#hHatch)" stroke="#64748b"/>');
      d.out.unshift('<defs><pattern id="hHatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#94a3b8" stroke-width="2"/></pattern></defs>');
      d.tx(-2, Ht + 26, "стена", 'font-size="11" fill="#64748b" text-anchor="end"');
      // заден панел с коритото, таван, преден панел с улея
      d.pl([[g.trW, g.trD], [g.trW, 0], [0, 0], [0, H - g.fl * 0], [g.fl, H]], 2.5);
      d.pl([[0, H], [D, H]], 2.5);
      d.pl([[D - g.fl, H], [D, H], [D, 0], [D - g.gw, 0], [D - g.gw, g.gl]], 2.5);
      // страничният панел — в далечината (пунктир), улеят му
      d.pl([[0, 0], [D, 0]], 1, '#94a3b8', null, '4 3');
      // филтърът: правоъгълник по оста
      const ax = [s.ca, s.sa], pp = [-s.sa, s.ca], h2 = g.fT / 2;
      const A = [s.zA, s.yA], B = [s.zB, s.yB], cor = (q, sg) => [q[0] + pp[0] * h2 * sg, q[1] + pp[1] * h2 * sg];
      d.pl([cor(A, 1), cor(B, 1), cor(B, -1), cor(A, -1), cor(A, 1)], 1.5, '#475569', '#e5e7eb');
      for(let t = 0.1; t < 0.95; t += 0.1){ const q = [A[0] + ax[0] * g.fH * t, A[1] + ax[1] * g.fH * t]; d.pl([cor(q, 1), cor(q, -1)], 0.8, '#94a3b8'); }
      // U-държачът
      const C = [s.zC, s.yC], uw = g.uW / 2, ub = q => [q[0] - ax[0] * s.hu, q[1] - ax[1] * s.hu];
      const c1 = [C[0] + pp[0] * uw, C[1] + pp[1] * uw], c2 = [C[0] - pp[0] * uw, C[1] - pp[1] * uw];
      d.pl([ub(c1), c1, c2, ub(c2)], 2.5);
      // затварящата планка
      if(s.Hc >= 40) d.pl([[s.zP, s.yP], [s.zP, H], [s.zP + 15, H]], 2.5); else d.pl([c2, [c2[0], H]], 1.5, '#dc2626', null, '4 3');
      // шийката
      const z1 = g.zDuct - g.duct / 2, z2 = g.zDuct + g.duct / 2;
      d.pl([[z1, H], [z1, Ht]], 2.5); d.pl([[z2, H], [z2, Ht]], 2.5);
      d.pl([[g.zDuct, H - 30], [g.zDuct, Ht + 15]], 0.8, '#64748b', null, '8 3 2 3');
      // размери
      d.hd(0, D, 0, fmt(D) + " дълбочина", 46);
      d.hd(0, g.trW, 0, fmt(g.trW), 24); d.hd(D - g.gw, D, 0, fmt(g.gw), 24);
      d.hd(0, s.zP, Ht, "камера " + fmt(s.zP), -30);
      d.hd(z1, z2, Ht, "Ø" + g.duct, -8);
      d.vd(0, H, D, fmt(H) + " височина", 30, 1);
      d.vd(H, Ht, D, fmt(g.ductH) + " шийка", 30, 1);
      d.vd(0, g.trD, 0, fmt(g.trD), -26, -1);
      d.vd(0, g.gl, D - g.gw, fmt(g.gl), -8, -1);
      if(s.Hc >= 40) d.vd(s.yP, H, s.zP, fmt(s.Hc), -6, -1);
      d.tx(s.zA + 75, s.yA + 25, s.a + "°", 'font-size="13" font-weight="700" fill="#7c3aed"');
      d.tx((s.zA + s.zB) / 2 + 30, (s.yA + s.yB) / 2 - 10, "филтър " + g.fH + " × " + g.fT, 'font-size="12" font-weight="600" fill="#475569"');
      d.tx(s.zC + 30, s.yC + 4, "U-държач " + g.uW + " × " + s.hu, 'font-size="12" font-weight="600" fill="#475569"');
      d.tx(g.th + 15, s.yP - 30, "камера", 'font-size="12" font-weight="600" fill="#7c3aed"');
      d.tx(g.trW + 10, -32, "корито + чашка", 'font-size="11" fill="#475569"');
      d.tx(D - g.gw - 4, g.gl + 22, "улей за кондензата", 'font-size="11" fill="#475569" text-anchor="end"');
    }, "Разрез отстрани — филтрите отзад под " + s.a + "°, долният им ръб в коритото, горният в U-държача; камерата (" + fmt(s.zP) + " мм) зад филтрите, шийката Ø" + g.duct + " — на " + fmt(g.zDuct) + " мм от стената");
    const front = mk(g.L, Ht, d => {
      d.pl([[0, 0], [0, H], [g.L, H], [g.L, 0]], 2.5);
      d.pl([[0, 0], [g.L, 0]], 1, '#94a3b8', null, '4 3');
      const y0 = s.yA - g.fT / 2 * s.ca, y1 = s.yB + g.fT / 2 * s.ca, x0 = g.th + (g.plates ? g.pw : g.rest / 2);
      if(g.plates){ d.pl([[g.th, y0], [x0, y0], [x0, y1], [g.th, y1], [g.th, y0]], 1.2, '#475569', '#d1d5db'); d.pl([[x0 + g.nF * g.fW, y0], [g.L - g.th, y0], [g.L - g.th, y1], [x0 + g.nF * g.fW, y1], [x0 + g.nF * g.fW, y0]], 1.2, '#475569', '#d1d5db'); }
      for(let i = 0; i < g.nF; i++){ const a = x0 + i * g.fW, b = a + g.fW;
        d.pl([[a + 3, y0], [b - 3, y0], [b - 3, y1], [a + 3, y1], [a + 3, y0]], 1.2, '#475569', '#f1f5f9');
        for(let x = a + 25; x < b - 10; x += 25) d.pl([[x, y0 + 4], [x, y1 - 4]], 0.7, '#94a3b8');
        d.tx((a + b) / 2, (y0 + y1) / 2, "филтър " + (i + 1), 'font-size="12" font-weight="700" fill="#334155" text-anchor="middle"'); }
      const z1 = g.L / 2 - g.duct / 2, z2 = g.L / 2 + g.duct / 2;
      d.pl([[z1, H], [z1, Ht], [z2, Ht], [z2, H]], 2.5);
      d.hd(0, g.L, 0, fmt(g.L) + " дължина", 46);
      if(g.nF) d.hd(x0, x0 + g.nF * g.fW, 0, g.nF + " × " + g.fW + " = " + fmt(g.nF * g.fW), 22);
      if(g.plates){ d.hd(g.th, x0, y1, fmt(g.pw), -10); d.hd(x0 + g.nF * g.fW, g.L - g.th, y1, fmt(g.pw), -10); }
      d.hd(z1, z2, Ht, "Ø" + g.duct, -8);
      d.vd(0, H, g.L, fmt(H), 30, 1);
      d.vd(y0, y1, 0, fmt(y1 - y0), -14, -1);
    }, "Изглед отпред без предния панел — " + g.nF + " филтъра " + g.fW + " × " + g.fH + (g.plates ? ", отстрани — сляпи планки по " + fmt(g.pw) + " мм" : "") + "; шийката — по средата");
    return { side, front };
  }
  function hoodHtml(p){
    const g = hoodGeo(p), v = hoodViews(p), pp = hoodPrice(p), s = g.s, fE = +p.filterEach > 0 ? +p.filterEach : 25;
    const rows = g.pg.map(({ p:q, g:pg }) => ({ part:q.name, mat:"Лист инокс " + q.th + " мм", size:fmt(pg.BW) + " × " + fmt(pg.BH), qty:q.qty, note:"Готов: " + fmt(q.L) + " × " + fmt(q.W) + " мм. " + q.notes }))
      .concat(g.nF ? [{ part:"Лабиринтен филтър", mat:"Купува се", size:g.fW + " × " + g.fH + " × " + g.fT, qty:g.nF, note:"Инокс, с дръжки; ламелите — вертикално (по наклона), за да се стича мазнината." }] : [],
        [{ part:"Чашка за мазнина + нипел Ø20", mat:"Купува се", size:"—", qty:1, note:"Под отвора в средата на коритото; нипелът се заварява." },
         { part:"Дюбели/анкери за стената", mat:"Купува се", size:"Ø10", qty:4, note:"През отворите в задния панел; при тежък аспиратор — и конзоли/верижки от тавана." }]);
    const bendRows = g.pg.flatMap(({ p:q, r }) => r.bendRows.map(b => ({ part:q.name, side:b.side, profile:b.profile, lines:b.lines })));
    const sideTxt = { "Отпред":"долу", "Отзад":"горе", "Ляво":"ляво", "Дясно":"дясно" };
    return '<div class="card rdycard"><h2>Аспиратор (стенен)</h2>' +
      '<div class="printsum"><b>' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм</b> · лист инокс ' + g.th + ' мм · <b>' + g.nF + ' лабиринтни филтъра ' + g.fW + ' × ' + g.fH + '</b> отзад, под <b>' + s.a + '°</b>' +
        (g.plates ? ' + 2 сляпи планки по ' + fmt(g.pw) + ' мм' : '') + ' · корито за мазнина ' + g.trW + ' × ' + g.trD + ' с чашка · улей за кондензата отпред и отстрани ' + g.gw + ' + ' + g.gl + ' · ' +
        'камера ' + fmt(s.zP) + ' мм · шийка <b>Ø' + g.duct + '</b> × ' + g.ductH + ' мм · заварки ' + fmt(g.weldCm) + ' см · ' + g.bends + ' огъвания' + kgSum(g.kg, 1) + ' (с филтрите ~' + HOOD_KG_FILTER + ' кг/бр.)</div>' +
      g.warns.map(w => '<div class="warnbox">⚠ ' + esc(w) + '</div>').join("") +
      '<div class="rdy3d">' + hoodSvg(p) + '</div><div class="rdyviews">' + v.side + v.front + '</div>' +
      '</div>' +
      readyCutCard("Аспиратор",
      '<h3>Сглобяване и заваряване — по ред</h3><ol class="muted" style="margin:4px 0 0 18px;padding:0">' +
        ['Огънете всички детайли; в ъглите на улея и коритото срежете на 45°.',
         'Поставете страничните панели между предния и задния (перата им — отвътре) и заварете 4-те вертикални ъгъла отвън.',
         'Заварете ъглите на улея и краищата на коритото непрекъснато — да не тече; изчистете и проверете с вода.',
         'Заварете U-държача между страните (наклонен под ' + s.a + '°, по оста на филтрите), после затварящата планка — камерата трябва да е плътна.',
         'Пробийте отвора Ø20 в средата на коритото и заварете нипела за чашката.',
         'Поставете тавана върху горните сгъвки (прихватки 2 см през 10 см), изрежете кръга Ø' + g.duct + ' и заварете шийката.',
         'Шлайфайте и пасивирайте шевовете; поставете филтрите (горе в държача, долу в коритото) и сляпите планки.'].map(t => '<li>' + esc(t) + '</li>').join("") + '</ol>' +
        '<h3>Детайли за рязане</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
          rows.map(r => '<tr><td><b>' + esc(r.part) + '</b></td><td>' + esc(r.mat) + '</td><td class="size">' + esc(r.size) + '</td><td class="q">' + r.qty + '</td><td>' + esc(r.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        '<h3>Огъвания — линии от ръба на заготовката (мм)</h3><div class="tw"><table class="cut bends"><thead><tr><th>Детайл</th><th>Страна в схемата</th><th>Профил (външни размери)</th><th>Линии на огъване от ръба</th></tr></thead><tbody>' +
          bendRows.map(b => '<tr><td>' + esc(b.part) + '</td><td>' + esc(b.side) + ' (' + esc(sideTxt[b.side] || "") + ')</td><td>' + esc(b.profile) + '</td><td class="size">' + esc(b.lines) + '</td></tr>').join("") + '</tbody></table></div>' +
        '<div class="muted">В схемите „отпред“ е долният ръб на панела (улеят/коритото), „отзад“ — горният (сгъвката за тавана).</div>' +
        '<h3>Заварки</h3><div class="tw"><table class="cut bends"><thead><tr><th>Шев</th><th>Бр.</th><th>Дължина (см)</th><th>Вид</th></tr></thead><tbody>' +
          g.welds.map(w => '<tr><td>' + esc(w[0]) + '</td><td class="q">' + w[1] + '</td><td class="size">' + fmt(w[1] * w[2]) + '</td><td>' + esc(w[3]) + '</td></tr>').join("") +
          '<tr><td><b>Общо</b></td><td></td><td class="size"><b>' + fmt(g.weldCm) + '</b></td><td></td></tr></tbody></table></div>' +
        readySheetsHtml(g.pg.flatMap(({ p:q, g:pg }) => Array.from({ length:q.qty }, () => ({ label:q.name.toLowerCase().split(" (")[0], w:pg.BW, h:pg.BH })))) +
        '<h3>Схеми на детайлите</h3><div class="muted">Сляпите планки и шийката са плоски — само се режат (шийката после се навива).</div><div class="schemes">' + g.pg.filter(x => x.g.bends || x.g.holes.length).map(({ p:q, g:pg }) => partSvg(q, pg)).join("") + '</div>') +
      readyPriceHtml(pp.lines, pp.labour, "Ламарината — по нови листове (над 2/3 от лист се плаща цял, иначе по площ), × дебелина/1.5; филтрите — " + fE.toFixed(2) + " €/бр. (сменете в полето); заварки — по " + PRICE.weldPerCm.toFixed(2) + " €/см (таванът — прихватки).");
  }

  /* ---------- ГОТОВИ ЧЕРТЕЖИ: изделия, които се правят често (чертеж + разкрой за печат) ----------
     Стойка за тави за миялна машина: основа — рамка от профил 20×10 (лежи на широката страна),
     отгоре — прагове от профил 10×10 (квадрат „П“, трапец или триъгълник), през ~10 см; тавите стоят на ръб между праговете;
     по средата на основата — напречен профил за здравина. */
  const READY = {
    rack: { name:"Стойка за тави за миялна машина", html:p => rackReadyHtml(p),
      fields:[["shape","Форма на праговете","","tri", [["tri","триъгълник — 2 наклонени части (при 45° — всички срезове по 45°)"],["rect","квадрат „П“ — 2 стойки + горна част, само прави срезове"],["trap","трапец — 2 наклонени + горна част, на фаска"]]],
              ["W","Ширина на основата","мм",500], ["D","Дълбочина на основата","мм",500], ["H","Височина на праговете — при квадрат и трапец","мм",200], ["ang","Наклон на триъгълника","° (височината се смята от него; 45° = двата среза по 45°)",45],
              ["top","Горна част на трапеца (само при трапец)","мм",300], ["n","Брой прагове","бр.",6], ["bw","Профил на основата — ширина","мм",20], ["bh","Профил на основата — височина","мм",10],
              ["t","Профил на праговете","мм (квадратен)",10]] }
    ,
    cstand: { name:"Стойка за конвектомат", html:p => cstandHtml(p),
      fields:[["top","Отгоре","","tray", [["tray","плот — тава от лист 1.5 мм"],["frame","отворена рамка с пера в ъглите (без плот, профил 40×40)"]]],
              ["sections","Отделения за тави","","2", [["2","2 — отляво и отдясно"],["1","1 — само от едната страна"]]], ["side","Отделението е (при 1)","","left", [["left","отляво"],["right","отдясно"]]],
              ["L","Дължина (рамката — по конвектомата)","мм",840], ["D","Дълбочина","мм",700], ["H","Височина","мм",560], ["prof","Профил на краката и рамката","мм (квадратен)",30],
              ["sec","Секция за GN — светло","мм (GN 1/1: 345)",345], ["levels","Нива в секция","бр. (празно = колкото се събират)",""], ["pitch","Разстояние между нивата","мм",110],
              ["first","Първото ниво под горната рамка","мм",30], ["tray","Дълбочина на тавата (за долната спънка)","мм",65], ["railH","Долна спънка от пода","мм (празно = под най-долната тава)",""],
              ["edge","Кант на плота","мм (само с плот)",30], ["ret","Сгъвка на плота навътре","мм (само с плот; 0 = без)",10], ["gap","Рамката от ръба на тавата","мм (само с плот; рамката влиза в канта)",13], ["angle","Винкел","мм",20],
              ["peroH","Перо — над рамката","мм (само с пера)",20], ["peroW","Перо — крило","мм (само с пера)",60]] }
    ,
    shelv: { name:"Стелаж", html:p => shelvHtml(p),
      fields:[["kind","Вид","","", [["","Стелаж (стъпва на пода)"],["over","Надстройка за маса (4 крака на 20 мм от ръбовете)"],["wall","Стенен рафт (конзоли на стената)"]]], ["n","Брой рафтове / нива","бр. (0 = колкото се събират; надстройка — 2)",0],
              ["legs","Крака","","6", [["6","6 — стелаж (рафтове от 2 половинки)"],["4","4 в ъглите — надстройка (цели рафтове)"],["2","2 отзад — надстройка (цели рафтове, за стената)"]]],
              ["L","Дължина","мм",2360], ["D","Дълбочина","мм",550], ["H","Височина","мм",1800], ["bottom","Най-долният рафт от пода","мм",450], ["clear","Най-малко светло между рафтовете","мм",350],
              ["prof","Профил на краката","мм",30], ["edge","Кант на рафта (надолу)","мм",30], ["ret","Сгъвка навътре","мм",12], ["splash","Стенен рафт — борд отзад","мм",40]] }
    ,
    cab: { name:"Шкаф (маса с капаци)", html:p => cabHtml(p),
      fields:[["w_back","Заден капак","","yes", [["yes","има"],["no","няма"]]], ["w_left","Ляв капак","","no", [["no","няма"],["yes","има"]]],
              ["w_right","Десен капак","","no", [["no","няма"],["yes","има"]]], ["w_front","Преден капак","","no", [["no","няма"],["yes","има"]]],
              ["L","Дължина","мм",930], ["D","Дълбочина","мм",700], ["H","Височина","мм",880], ["baseH","Долен рафт — горна страна от пода","мм",150],
              ["shelves","Средни рафтове","бр.",1], ["shelfH","Средният рафт — горна страна от пода","мм (празно = по средата)",""],
              ["prof","Профил на краката","мм",30], ["edge","Кант на плота","мм",30], ["ret","Сгъвка на плота навътре","мм",12], ["sEdge","Кант на рафтовете","мм",20], ["sRet","Сгъвка на рафтовете","мм",12],
              ["feet","Регулируеми крачета — височина","мм (0 = в размера)",0]] }
    ,
    hood: { name:"Аспиратор (стенен)", html:p => hoodHtml(p),
      fields:[["L","Дължина (по стената)","мм",1600], ["D","Дълбочина (от стената)","мм",1000], ["H","Височина на кутията","мм",500],
              ["th","Лист","","1", [["1","инокс 1 мм"],["1.2","инокс 1.2 мм"],["1.5","инокс 1.5 мм"]]],
              ["fW","Филтър — ширина (по дължината)","мм",500], ["fH","Филтър — височина","мм",500], ["fT","Филтър — дебелина","мм",50],
              ["ang","Наклон на филтрите","° от хоризонтала (45–60)",50], ["duct","Тръба — кръгла","мм (Ø)",250], ["ductH","Шийка — височина","мм",100],
              ["gw","Улей за кондензата — навътре","мм",75], ["gl","Улей — борд нагоре","мм",25], ["trW","Корито за мазнина — широчина","мм",60], ["trD","Корито — борд","мм",40],
              ["fl","Горна сгъвка (за тавана)","мм",25], ["filterEach","Цена на филтър","€",25], ["cupEach","Цена на чашката за мазнина","€",8]] }
  };
  let RDY_KEY = "rack", RDY = {};
  const rdyDefaults = k => Object.fromEntries(READY[k].fields.map(f => [f[0], f[3]]));
  // 2D изгледи (мм): отпред — праговете и разстоянията; отстрани — трапецът
  function rackViews(p){
    const g = rackGeo(p);
    const view = (W, Hh, draw, title) => {
      const padL = 70, padR = 110, padT = 40, padB = 90, VW = 760, k = Math.min((VW - padL - padR) / W, 300 / Hh), VH = Math.round(Hh * k + padT + padB);
      const X = x => +(padL + x * k).toFixed(1), Y = y => +(padT + (Hh - y) * k).toFixed(1), out = [];
      const rect = (x, y, w, h, fill) => out.push('<rect x="' + X(x) + '" y="' + Y(y + h) + '" width="' + Math.max(0.6, w * k).toFixed(1) + '" height="' + Math.max(0.6, h * k).toFixed(1) + '" fill="' + fill + '" stroke="#334155" stroke-width="1"/>');
      const poly = (pts, fill) => out.push('<polygon points="' + pts.map(([x, y]) => X(x) + ',' + Y(y)).join(' ') + '" fill="' + fill + '" stroke="#334155" stroke-width="1"/>');
      const hd = (a, b, py, txt, sz) => { if(Math.abs(b - a) < 0.5) return; out.push('<line x1="' + X(a) + '" y1="' + py + '" x2="' + X(b) + '" y2="' + py + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#rAr2)" marker-end="url(#rAr2)"/>' +
        '<line x1="' + X(a) + '" y1="' + (py - 7) + '" x2="' + X(a) + '" y2="' + (py + 7) + '" stroke="#1552c7"/><line x1="' + X(b) + '" y1="' + (py - 7) + '" x2="' + X(b) + '" y2="' + (py + 7) + '" stroke="#1552c7"/>' +
        '<text x="' + ((X(a) + X(b)) / 2) + '" y="' + (py - 5) + '" text-anchor="middle" font-size="' + (sz || 14) + '" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>'); };
      const vd = (a, b, px, txt, side) => out.push('<line x1="' + px + '" y1="' + Y(a) + '" x2="' + px + '" y2="' + Y(b) + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#rAr2)" marker-end="url(#rAr2)"/>' +
        '<text x="' + (px + (side < 0 ? -6 : 6)) + '" y="' + ((Y(a) + Y(b)) / 2 + 5) + '" text-anchor="' + (side < 0 ? "end" : "start") + '" font-size="14" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>');
      const note = (x, y, txt) => out.push('<text x="' + X(x) + '" y="' + Y(y) + '" font-size="12" font-weight="600" fill="#7c3aed">' + esc(txt) + '</text>');
      draw({ rect, poly, hd, vd, note, X, Y, floor:Y(0), padL, VW, padR });
      return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
        '<defs><marker id="rAr2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="#1552c7" stroke-width="1.5"/></marker></defs>' +
        out.join("") + '</svg><figcaption>' + esc(title) + '</figcaption></figure>';
    };
    const Ht = g.bh + g.H;
    const front = view(g.W, Ht, d => {
      d.rect(0, 0, g.W, g.bh, "#dbe4ee");
      g.xs.forEach(x => d.rect(x, g.bh, g.t, g.H, "#c7d2fe"));
      d.hd(0, g.W, d.floor + 64, g.W + " — ширина");
      for(let i = 0; i + 1 < g.xs.length; i++) d.hd(g.xs[i], g.xs[i + 1], d.floor + 30, fmt(g.pitch), 12);
      if(g.xs.length > 1) d.hd(g.xs[0] + g.t, g.xs[1], d.Y(g.bh + g.H) - 14, "светло " + fmt(g.gap), 12);
      d.vd(0, g.bh, d.padL - 14, String(g.bh), -1); d.vd(g.bh, Ht, d.padL - 14, String(g.H), -1); d.vd(0, Ht, d.VW - d.padR + 18, fmt(Ht) + " общо", 1);
    }, "Изглед отпред — " + g.n + " прага през " + fmt(g.pitch) + " мм (по осите), крайните — на ръба на рамката");
    const side = view(g.D, Ht, d => {
      d.rect(0, 0, g.D, g.bh, "#dbe4ee");
      d.rect(g.D / 2 - g.bw / 2, 0, g.bw, g.bh, "#b9c6d6");   // средният профил (в разрез)
      const up = q => [q[0], g.bh + q[1]];
      g.pieces.forEach(pc => pc.polys.forEach(poly => d.poly(poly.map(up), pc.per === 1 ? "#ddd6fe" : "#c7d2fe")));
      d.hd(0, g.D, d.floor + 64, g.D + " — дълбочина");
      if(g.shape === "trap"){ d.hd(0, g.a, d.floor + 30, fmt(g.a), 12); d.hd(g.a, g.D - g.a, d.floor + 30, fmt(g.top), 12); d.hd(g.D - g.a, g.D, d.floor + 30, fmt(g.a), 12); }
      if(g.shape === "tri"){ d.hd(0, g.D / 2, d.floor + 30, fmt(g.D / 2), 12); d.hd(g.D / 2, g.D, d.floor + 30, fmt(g.D / 2), 12); }
      if(g.shape === "rect"){ d.vd(g.bh, g.bh + g.H - g.t, d.X(g.D) + 18, fmt(g.H - g.t) + " стойка", 1); d.note(g.D / 2 - 70, g.bh + g.H - g.t - 22, "всички срезове — прави (90°)"); }
      else{ d.note(g.a / 2 + 10, g.bh + g.H * 0.5, "наклон " + fmt(g.ang) + "°"); d.note(g.t + 6, g.bh + 8, "срез " + fmt(90 - g.ang) + "°"); }
      d.vd(g.bh, Ht, d.padL - 14, String(g.H), -1); d.vd(0, g.bh, d.padL - 14, String(g.bh), -1);
      d.note(g.D / 2 + g.bw, g.bh + 4, "среден профил");
    }, "Изглед отстрани — прагът: " + RACK_SHAPE[g.shape] + " от " + g.nPieces + " отрязани парчета, височина " + g.H + " мм (по външния контур)");
    return { front, side };
  }
  const RACK_SHAPE = { rect:"квадрат „П“", trap:"трапец", tri:"триъгълник" };
  function rackRows(p){
    const g = rackGeo(p), pr = (a, b) => "Профил " + a + "×" + b;
    return [
      { part:"Рамка — отпред и отзад", mat:pr(g.bw, g.bh), size:fmt(g.W), qty:2, note:"Лежи на широката страна (" + g.bw + " мм), висок " + g.bh + " мм. Отпред и отзад са по цялата ширина." },
      { part:"Рамка — отстрани", mat:pr(g.bw, g.bh), size:fmt(g.sideLen), qty:2, note:"Между предния и задния профил (" + g.D + " − 2 × " + g.bw + ")." },
      { part:"Рамка — среден профил (напречно)", mat:pr(g.bw, g.bh), size:fmt(g.midLen), qty:1, note:"По средата на дълбочината (оста му — на " + fmt(g.D / 2) + " мм от ръба), между двата странични профила — за здравина; тавите стъпват и на него." },
      ...g.pieces.map(pc => ({ part:pc.name, mat:pr(g.t, g.t), size:pc.out === pc.inn ? String(pc.out) : pc.out + " / " + pc.inn, qty:pc.per * g.n, note:pc.note }))
    ];
  }
  function renderReady(){
    const def = READY[RDY_KEY]; if(!Object.keys(RDY).length) RDY = rdyDefaults(RDY_KEY);
    $("rdyPick").innerHTML = Object.keys(READY).map(k => '<option value="' + k + '"' + (k === RDY_KEY ? " selected" : "") + '>' + esc(READY[k].name) + '</option>').join("");
    $("rdyFields").innerHTML = def.fields.map(([k, l, u, , opts]) => opts
      ? '<label>' + esc(l) + '<select data-rdy="' + k + '">' + opts.map(([v, t]) => '<option value="' + v + '"' + (RDY[k] === v ? " selected" : "") + '>' + esc(t) + '</option>').join("") + '</select></label>'
      : '<label>' + esc(l) + ' <span class="u">(' + esc(u) + ')</span><input type="number" min="1" step="1" data-rdy="' + k + '" value="' + esc(RDY[k]) + '"></label>').join("");
    $("rdyFields").querySelectorAll("[data-rdy]").forEach(inp => inp.addEventListener("input", () => { RDY[inp.dataset.rdy] = inp.tagName === "SELECT" ? inp.value : +inp.value || 0;
      if(RDY_KEY === "cstand" && inp.dataset.rdy === "top"){ RDY.prof = RDY.top === "frame" ? Math.max(40, +RDY.prof || 0) : 30; renderReady(); return; }   // с перата — профил 40×40
      drawReady(); }));
    drawReady();
  }
  function drawReady(){ $("rdyHost").innerHTML = READY[RDY_KEY].html(RDY); }
  function rackReadyHtml(RDY){
    const g = rackGeo(RDY), v = rackViews(RDY), rows = rackRows(RDY);
    const m20 = (2 * g.W + 2 * g.sideLen + g.midLen) / 1000, m10 = g.n * g.perPrag / 1000;
    return '<div class="card rdycard"><h2>' + esc(READY.rack.name) + '</h2>' +
      '<div class="printsum">Основа <b>' + g.W + ' × ' + g.D + ' мм</b> от профил ' + g.bw + '×' + g.bh + ' (със среден профил) · <b>' + g.n + ' прага</b> от профил ' + g.t + '×' + g.t + ' — ' + RACK_SHAPE[g.shape] + ', височина <b>' + g.H + ' мм</b> · ' +
        'между праговете <b>' + fmt(g.pitch) + ' мм</b> по осите (светло ' + fmt(g.gap) + ' мм) · обща височина ' + fmt(g.bh + g.H) + ' мм' + kgSum(rackKgOf(rackParts(RDY)), 1) + '</div>' +
      '<div class="rdy3d">' + rackSvg(RDY) + '</div><div class="rdyviews">' + v.front + v.side + '</div>' +

      '<div class="printsum" style="margin-top:8px">Общо профил ' + g.bw + '×' + g.bh + ': <b>' + fmt(m20) + ' м</b> · профил ' + g.t + '×' + g.t + ': <b>' + fmt(m10) + ' м</b> (' + (g.nPieces * g.n) + ' парчета) · ' +
        'заварки: 4 ъгъла на рамката + 2 на средния профил, ' + (g.joints * g.n) + ' съединения на праговете и ' + (2 * g.n) + ' крака върху рамката · праговете се заваряват по шаблон, за да са еднакви и успоредни</div></div>' +
      readyCutCard(READY.rack.name,
        '<h3>Детайли за рязане</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
          rows.map(r => '<tr><td><b>' + esc(r.part) + '</b></td><td>' + esc(r.mat) + '</td><td class="size">' + esc(r.size) + '</td><td class="q">' + r.qty + '</td><td>' + esc(r.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        readyBarsHtml("Профил " + g.bw + "×" + g.bh, [].concat(rdyPieces(2, g.W, "рамка отпред/отзад"), rdyPieces(2, g.sideLen, "рамка отстрани"), rdyPieces(1, g.midLen, "среден"))) +
        readyBarsHtml("Профил " + g.t + "×" + g.t, [].concat(...g.pieces.map(pc => rdyPieces(pc.per * g.n, pc.out, pc.name.replace(/^Праг — /, "").replace(/наклонена част \(крак\)/, "крак"))))) +
        '<div class="muted" style="margin-top:6px">Ъглите на рязане на праговете — в бележките на „Детайли за рязане“ по-горе.</div>') +
      (() => { const rp = rackParts(RDY), fx = rackFixed(RDY);
        return (fx !== null ? '<div class="warnbox noprint">Фиксирана цена за клиента: <b>' + fx.toFixed(2) + ' €</b> (стандартната триъгълна) — печалба ' + (fx - rp.mat - rp.weld).toFixed(2) + ' €. Таблицата отдолу е по формулата.</div>' : '') + readyPriceHtml([["Профил " + g.bw + "×" + g.bh, fmt(rp.m20) + " м × " + PRICE.rack2010M.toFixed(2) + " €/м", rp.m20 * PRICE.rack2010M],
                               ["Профил " + g.t + "×" + g.t, fmt(rp.m10) + " м × " + PRICE.rack10M.toFixed(2) + " €/м", rp.m10 * PRICE.rack10M]],
                              [["Заварки", fmt(rp.cm) + " см × " + PRICE.weldPerCm.toFixed(2) + " €", rp.weld]],
                              "Същата цена като в клиентската форма (за стандартната стойка). Профил 10×10: 24 € / 20×10: 32 € за прът 6 м; шев = половин обиколка на профила."); })();
  }
  /* ---------- Стойка за конвектомат: рамка от профил, плот-тава отгоре, стелаж за GN 1/1 отляво и отдясно ----------
     x — по дължината (отляво), y — височина, z — дълбочина (0 = отзад, D = отпред). Краката — на frameGap от ръба на тавата
     (рамката влиза в нея); секция = светло между крака и средната стойка; винкелите 20×20 — по вътрешните страни на секцията. */
  // 3D: само правоъгълни кутии — подредени „отзад напред“ (кутия, която е изцяло зад/под/вляво от друга, се рисува първа)
  function cstandViews(p){
    const g = cstandGeo(p);
    const view = (W, Hh, draw, title) => {
      const padL = 120, padR = 170, padT = 34, padB = 90, VW = 800, k = Math.min((VW - padL - padR) / W, 330 / Hh), VH = Math.round(Hh * k + padT + padB);
      const X = x => +(padL + x * k).toFixed(1), Y = y => +(padT + (Hh - y) * k).toFixed(1), out = [];
      const rect = (x, y, w, h, fill) => out.push('<rect x="' + X(x) + '" y="' + Y(y + h) + '" width="' + Math.max(0.6, w * k).toFixed(1) + '" height="' + Math.max(0.6, h * k).toFixed(1) + '" fill="' + fill + '" stroke="#334155" stroke-width="0.8"/>');
      const hd = (a, b, py, txt, sz) => { if(Math.abs(b - a) < 0.5) return; out.push('<line x1="' + X(a) + '" y1="' + py + '" x2="' + X(b) + '" y2="' + py + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#cAr2)" marker-end="url(#cAr2)"/>' +
        '<line x1="' + X(a) + '" y1="' + (py - 7) + '" x2="' + X(a) + '" y2="' + (py + 7) + '" stroke="#1552c7"/><line x1="' + X(b) + '" y1="' + (py - 7) + '" x2="' + X(b) + '" y2="' + (py + 7) + '" stroke="#1552c7"/>' +
        '<text x="' + ((X(a) + X(b)) / 2) + '" y="' + (py - 5) + '" text-anchor="middle" font-size="' + (sz || 13) + '" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>'); };
      const vd = (a, b, px, txt, side) => out.push('<line x1="' + px + '" y1="' + Y(a) + '" x2="' + px + '" y2="' + Y(b) + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#cAr2)" marker-end="url(#cAr2)"/>' +
        '<text x="' + (px + (side < 0 ? -6 : 6)) + '" y="' + ((Y(a) + Y(b)) / 2 + 4) + '" text-anchor="' + (side < 0 ? "end" : "start") + '" font-size="12" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>');
      draw({ rect, hd, vd, X, Y, floor:Y(0), padL, VW, padR });
      return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
        '<defs><marker id="cAr2" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="#1552c7" stroke-width="1.5"/></marker></defs>' +
        out.join("") + '</svg><figcaption>' + esc(title) + '</figcaption></figure>';
    };
    const M = "#dbe4ee", A = "#c7d2fe", Y2 = "#fcd34d", Hv = g.H + (g.open ? g.peroH : 0);
    const front = view(g.L, Hv, d => {
      d.rect(g.fx0, g.under, g.frameX, g.pr, M);                                              // горната рамка
      if(g.open) [0, g.L - 1.5].forEach(x => d.rect(x, g.under, 1.5, g.pr + g.peroH, Y2)); else d.rect(0, g.top - g.e + g.th, g.L, g.e, M);
      [g.xL0, g.xR0].forEach(x => d.rect(x, 0, g.pr, g.legLen, M));
      g.posts.forEach(x => d.rect(x, g.railH + g.pr, g.pr, g.postLen, M));
      d.rect(g.botX[0], g.railH, g.botLenX, g.pr, M);
      g.lvY.forEach(y => { g.angles.forEach(([x, s]) => d.rect(s > 0 ? x : x - g.an, y - g.an, g.an, g.an, A)); });
      const pts = [0, g.xL0, g.xL1, g.pA0, g.pA1, g.xR0, g.xR1, g.L];
      for(let i = 0; i + 1 < pts.length; i++) d.hd(pts[i], pts[i + 1], d.floor + 30, fmt(pts[i + 1] - pts[i]), 11);
      d.hd(0, g.L, d.floor + 64, g.L + " — дължина");
      d.vd(0, g.H, d.padL - 46, g.H + " вис.", -1); d.vd(0, g.railH, d.padL - 12, fmt(g.railH) + " спънка", -1);
      const xr = d.VW - d.padR + 16; d.vd(g.lvY[0], g.under, xr, fmt(g.first), 1);
      g.lvY.forEach((y, i) => { if(i + 1 < g.lvY.length) d.vd(g.lvY[i + 1], y, xr, fmt(g.pitch), 1); });
      d.vd(0, g.lvY[g.lvY.length - 1], xr + 46, fmt(g.lvY[g.lvY.length - 1]), 1);
      if(g.open) d.vd(g.H, g.H + g.peroH, d.padL - 12, "+" + fmt(g.peroH) + " перо", -1);
    }, "Изглед отпред — " + (g.nSec === 2 ? "2 секции" : "1 секция (" + (g.sideR ? "отдясно" : "отляво") + ")") + " за GN 1/1 по " + fmt(g.secReal) + " мм светло, една обща средна стойка, " + g.lv + " нива винкели " + g.an + "×" + g.an +
       " (до горната им страна; вдясно — най-долното ниво от пода); краката — на " + fmt(g.xL0) + " мм навътре" + (g.nSec === 1 ? "; празната половина е отворена, спънката — по цялата основа" : ""));
    const side = view(g.D, Hv, d => {
      d.rect(g.fz0, g.under, g.frameZ, g.pr, M);
      if(g.open) [0, g.D - 1.5].forEach(z => d.rect(z, g.under, 1.5, g.pr + g.peroH, Y2)); else d.rect(0, g.top - g.e + g.th, g.D, g.e, M);
      [g.zB0, g.zF0].forEach(z => d.rect(g.D - z - g.pr, 0, g.pr, g.legLen, M));
      d.rect(g.D - g.zF0, g.railH, g.lenZ, g.pr, M);
      g.lvY.forEach(y => d.rect(g.D - g.zF0, y - g.an, g.lenZ, g.an, A));
      d.hd(0, g.D, d.floor + 64, g.D + " — дълбочина"); d.hd(g.D - g.zF0, g.D - g.zB1, d.floor + 30, fmt(g.lenZ) + " винкел / спънка", 11);
      if(!g.open) d.vd(g.top - g.e + g.th, g.top + g.th, d.padL - 12, g.e + " кант", -1);
    }, "Изглед отстрани — отпред е вляво; горната рамка е цяла (по периметъра)" + (g.open ? "; перата (жълто) — в ъглите, " + fmt(g.peroH) + " мм над рамката" : ", плотът ляга върху нея"));
    return { front, side };
  }
  // схемата на огъване на плота: кант + сгъвка навътре от 4-те страни (без сгъвка — само кант, намаление 2 мм на страна)
  const cstandFold = (g, q) => ({ title:"Плот — тава", qty:q, plateL:g.L, plateD:g.D, E:g.e, R:g.r, backUp:false, splashH:0, hem:0, hemFront:false,
    backFlat:g.fS, leg:0, blankW:g.blankW, blankD:g.blankD, cut:g.r ? PRICE.topCut : 4 });
  function cstandRows(p){
    const g = cstandGeo(p), t = "Профил " + g.pr + "×" + g.pr, rows = [];
    if(!g.open) rows.push({ part:"Плот — тава", mat:"Лист инокс 1.5 мм", size:fmt(g.blankW) + " × " + fmt(g.blankD), qty:1,
        note:"Готов " + g.L + " × " + g.D + " мм, кант " + g.e + " мм надолу" + (g.r ? " + " + g.r + " мм навътре" : ", без обратно огъване") + " на 4-те страни. Захлупва се върху горната рамка — рамката влиза в канта (на " + fmt(g.fg) + " мм от ръба). Изрези в ъглите " + fmt(g.fS) + " × " + fmt(g.fS) + " мм. Виж схемата." });
    rows.push({ part:"Горна рамка — по дължината", mat:t, size:fmt(g.frameX), qty:2, note:"Отпред и отзад, цялата дължина" + (g.open ? "" : " (в тавата, на " + g.fg + " мм от ръба)") + "; краищата — на 45°." });
    rows.push({ part:"Горна рамка — по дълбочината", mat:t, size:fmt(g.frameZ), qty:2, note:"Отляво и отдясно, цялата дълбочина; краищата — на 45°." });
    if(g.open) rows.push({ part:"Перо (ъглово)", mat:"Лист инокс 1.5 мм", size:fmt(2 * g.peroW) + " × " + fmt(g.pr + g.peroH), qty:4,
        note:"Огъва се на 90° по средата (2 крила по " + fmt(g.peroW) + " мм); заварява се отвън на ъгъла на горната рамка, " + fmt(g.peroH) + " мм над нея — държи крачето на конвектомата." });
    rows.push({ part:"Крак", mat:t, size:fmt(g.legLen), qty:4, note:"Под горната рамка; по дължината — на " + fmt(g.xL0) + " мм навътре от края (за да е средната стойка обща за двете секции), по дълбочината — под ъгъла на рамката. Отдолу — регулируеми крачета." });
    rows.push({ part:"Средна стойка", mat:t, size:fmt(g.postLen), qty:2 * g.posts.length, note:"Отпред и отзад, по средата — обща за двете секции (винкели от двете ѝ страни); между долната спънка и горната рамка; на " + fmt(g.secReal) + " мм светло от краката." });
    rows.push({ part:"Долна спънка — по дължината", mat:t, size:fmt(g.botLenX), qty:2, note:"Отпред и отзад, на " + fmt(g.railH) + " мм от пода (долен ръб) — под най-долната тава; " +
      "между краката, по цялата основа; средната стойка стъпва на нея." });
    rows.push({ part:"Долна спънка — по дълбочината", mat:t, size:fmt(g.lenZ), qty:g.botZx.length, note:g.nSec === 2 ? "Отляво и отдясно, при краката, на " + fmt(g.railH) + " мм от пода." : "Отляво и отдясно при краката и под средната стойка, на " + fmt(g.railH) + " мм от пода." });
    rows.push({ part:"Винкел за GN", mat:"Винкел " + g.an + "×" + g.an, size:fmt(g.lenZ), qty:g.angles.length * g.lv,
      note:"По 2 на ниво в секция (" + g.nSec + (g.nSec === 1 ? " секция" : " секции") + " × " + g.lv + " нива). Горната страна на " + g.lvY.map(y => fmt(y)).join(", ") + " мм от пода (първото — " + fmt(g.first) + " мм под горната рамка, през " + fmt(g.pitch) + " мм); хоризонталното рамо — навътре в секцията." });
    rows.push({ part:"Регулируеми крачета", mat:"Окомплектовка", size:"—", qty:4, note:"" });
    return rows;
  }
  function cstandHtml(p){
    const g = cstandGeo(p), v = cstandViews(p), rows = cstandRows(p);
    const m30 = rows.filter(r => /^Профил/.test(r.mat)).reduce((a, r) => a + (+r.size || 0) * r.qty, 0) / 1000, mA = 4 * g.lv * g.lenZ / 1000;
    const warn = [!g.ok ? "Размерите не стават — проверете дължината, секциите и височината." : "",
      !g.lowOk ? "Тавата на най-долното ниво опира в долната спънка — намалете нивата или разстоянието между тях." : "",
      g.railH < g.minRail ? "Долната спънка е на " + fmt(g.railH) + " мм от пода — по-ниско от " + g.minRail + " мм (крачетата)." : "",
      !g.frameIn ? "Рамката не влиза в канта на плота: сгъвката е " + g.r + " мм — рамката трябва да е поне " + fmt(g.r + 2) + " мм от ръба (сега " + fmt(g.fg) + ")." : "",
      g.open && g.pr < 40 ? "С перата профилът трябва да е 40×40 — иначе крачето на конвектомата не стъпва цяло на рамката." : ""].filter(Boolean);
    // стандарт: колко нива при каква височина (с тези настройки — първо ниво, стъпка, тава, профил)
    const std = [500, 560, 600, 650, 700, 750, 800, 850, 900].map(H => { const s = cstandGeo(Object.assign({}, p, { H, levels:0, railH:0 })); return [H, s.lv, s.railH, s.lvY[s.lv - 1]]; });
    const both = ["tray", "frame"].map(tp => { const q = Object.assign({}, p, { top:tp, prof:tp === "frame" ? Math.max(40, +p.prof || 0) : (+p.prof || 30) }); return [tp, cstandPrice(q), cstandGeo(q)]; });
    const e = v2 => v2.toFixed(2) + " €";
    return '<div class="card rdycard"><h2>Стойка за конвектомат' + (g.open ? ' — отворена рамка с пера' : ' — с плот') + '</h2>' +
      '<div class="printsum"><b>' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм</b> · рамка и крака от профил ' + g.pr + '×' + g.pr + ' · ' +
        (g.open ? 'отгоре — отворена рамка, <b>4 пера</b> в ъглите (' + fmt(g.peroH) + ' мм над рамката)' : 'плот — тава от лист 1.5 мм с кант ' + g.e + ' мм' + (g.r ? ' + ' + g.r + ' мм навътре' : '') + ', захлупва се върху рамката') + ' · ' +
        '<b>' + (g.nSec === 2 ? '2 секции' : '1 секция (' + (g.sideR ? 'отдясно' : 'отляво') + ')') + ' за GN 1/1</b> по ' + fmt(g.secReal) + ' мм светло (една обща средна стойка, краката — на ' + fmt(g.xL0) + ' мм навътре), по <b>' + g.lv + ' нива</b>' + (+p.levels > 0 ? '' : ' (колкото се събират)') + ' през ' + fmt(g.pitch) + ' мм, първото на ' + fmt(g.first) + ' мм под рамката · долна спънка на <b>' + fmt(g.railH) + ' мм</b>' + (+p.railH > 0 ? '' : ' (под най-долната тава)') + kgSum(cstandKgOf(g), 1) + '</div>' +
      warn.map(w => '<div class="warnbox">⚠ ' + esc(w) + '</div>').join("") +
      '<div class="rdy3d">' + cstandSvg(p) + '</div><div class="rdyviews">' + v.front + v.side + '</div>' +
      '<h3>Стандарт — нива по височина</h3><div class="muted">Със същите настройки: първо ниво ' + fmt(g.first) + ' мм под рамката, стъпка ' + fmt(g.pitch) + ' мм, тава GN ' + fmt(g.trayD) + ' мм дълбока, спънка поне ' + g.minRail + ' мм от пода.</div>' +
      '<div class="tw"><table class="cut"><thead><tr><th>Височина (мм)</th><th>Нива (тави на секция)</th><th>Тави общо</th><th>Долна спънка от пода</th><th>Най-долно ниво</th></tr></thead><tbody>' +
        std.map(([H, lv, rh, low]) => '<tr' + (H === g.H ? ' style="font-weight:700"' : '') + '><td>' + H + '</td><td class="q">' + lv + '</td><td class="q">' + (g.nSec * lv) + '</td><td class="size">' + fmt(rh) + '</td><td class="size">' + fmt(low) + '</td></tr>').join("") + '</tbody></table></div></div>' +
      readyCutCard("Стойка за конвектомат",
        '<h3>Детайли за рязане</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
          rows.map(r => '<tr><td><b>' + esc(r.part) + '</b></td><td>' + esc(r.mat) + '</td><td class="size">' + esc(r.size) + '</td><td class="q">' + r.qty + '</td><td>' + esc(r.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        readyBarsHtml("Профил " + g.pr + "×" + g.pr, [].concat(rdyPieces(2, g.frameX, "рамка дълж."), rdyPieces(2, g.frameZ, "рамка дълб."),
          rdyPieces(4, g.legLen, "крак"), rdyPieces(2 * g.posts.length, g.postLen, "стойка"), rdyPieces(2, g.botLenX, "спънка дълж."), rdyPieces(g.botZx.length, g.lenZ, "спънка дълб."))) +
        readyBarsHtml("Винкел " + g.an + "×" + g.an, rdyPieces(g.angles.length * g.lv, g.lenZ, "винкел")) +
        (g.open ? '' : '<h3>Схема на огъванията — плот (тава)</h3><div class="schemes">' + foldSvg(cstandFold(g, 1)) + '</div>')) +
      (() => { const pp = cstandPrice(p), fx = cstandFixed(p), cc = cstandClient(p);
        return (fx !== null ? '<div class="warnbox noprint">Фиксирана цена за клиента: <b>' + fx.toFixed(2) + ' €</b> (стандартната с ' + (g.nSec === 2 ? '2 отделения' : '1 отделение') + ', всяка височина) — печалба ' + (fx - cc.mat - cc.lab).toFixed(2) + ' €. Таблицата отдолу е по формулата.</div>' : '') + readyPriceHtml(pp.lines, pp.labour, "Профил и винкел — по метър (прът 6 м: 30×30 — " + (PRICE.tubeM * 6).toFixed(0) + " €, 40×40 — " + (PRICE.tube40M * 6).toFixed(0) + " € (приета), винкел — " + (PRICE.angleM * 6).toFixed(0) + " €); шев = половин обиколка на профила; крачетата — колкото тапичка (" + PRICE.capEach + " €).") +
          '<div class="card noprint"><h2>Сравнение: плот или отворена рамка с пера</h2><div class="tw"><table class="cut"><thead><tr><th>Вариант</th><th>Профил</th><th>Материали</th><th>Труд</th><th>Цена за клиента</th><th>Себестойност</th></tr></thead><tbody>' +
          both.map(([tp, q, gg]) => { const mat = q.lines.reduce((a, l) => a + l[2], 0), lab = q.labour.reduce((a, l) => a + l[2], 0);
            return '<tr' + ((tp === "frame") === g.open ? ' style="font-weight:700"' : '') + '><td>' + (tp === "frame" ? "Отворена рамка с 4 пера" : "С плот (тава 1.5 мм)") + '</td><td>' + gg.pr + '×' + gg.pr + '</td><td class="q">' + e(mat) + '</td><td class="q">' + e(lab) + '</td><td class="q">' + e(q.client) + '</td><td class="q">' + e(q.cost) + '</td></tr>'; }).join("") +
          '</tbody></table></div><div class="muted" style="margin-top:6px">Двата варианта — със същите размери и нива; рамката с пера е с профил 40×40.</div></div>'; })();
  }
  // 3D: само правоъгълни кутии — подредени „отзад напред“ (кутия, която е изцяло зад/под/вляво от друга, се рисува първа)
  // 2D изгледи (мм): отпред — секциите, стойките, нивата; отстрани — дълбочината и винкелите
  /* ---------- цената на готово изделие — по стандартната формула (както масите) ----------
     материали × (1 + надценка%) + трудът без надценка (заварки, огъвания). Показва се на екрана, не се печата (за цеха). */
  function readyPriceHtml(lines, labour, note){
    const m = 1 + PRICE.markupPct / 100, mat = lines.reduce((a, l) => a + l[2], 0), lab = labour.reduce((a, l) => a + l[2], 0);
    const client = mat * m + lab, cost = mat + lab, e = v => v.toFixed(2) + " €";
    const row = l => '<tr><td>' + esc(l[0]) + '</td><td class="size">' + esc(l[1]) + '</td><td class="q">' + e(l[2]) + '</td></tr>';
    return '<div class="card rdyprice noprint"><h2>Цена</h2><div class="tw"><table class="cut"><thead><tr><th>Позиция</th><th>Количество</th><th>Сума</th></tr></thead><tbody>' +
      lines.map(row).join("") + '<tr><td><b>Материали</b></td><td></td><td class="q"><b>' + e(mat) + '</b></td></tr>' +
      '<tr><td>Материали с надценка ' + PRICE.markupPct + '%</td><td>× ' + m.toFixed(2) + '</td><td class="q">' + e(mat * m) + '</td></tr>' +
      labour.map(row).join("") + '</tbody></table></div>' +
      '<div class="totals" style="margin-top:10px">' + tot("Цена за клиента", e(client), "материали × " + m.toFixed(2) + " + труд " + e(lab)) +
        tot("Себестойност", e(cost), "материали " + e(mat) + " + труд " + e(lab)) + tot("Печалба", e(client - cost), "надценката върху материалите") + '</div>' +
      (note ? '<div class="muted" style="margin-top:6px">' + esc(note) + '</div>' : '') + '</div>';
  }
  /* ---------- разкрой за майсторите на готово изделие: рязане по пръти (6 м) за всеки профил + схеми на огъване ---------- */
  function readyBarsHtml(title, pieces){
    const r = packBars(pieces, S.tubeStock, S.kerf), used = pieces.reduce((a, p) => a + p.len, 0);
    return '<h3>' + esc(title) + ' — ' + r.bars.length + (r.bars.length === 1 ? ' прът' : ' пръта') + ' по ' + fmt(S.tubeStock / 1000) + ' м</h3>' +
      '<div class="muted">' + pieces.length + ' парчета, общо ' + fmt(used / 1000) + ' м · ' + S.kerf + ' мм загуба на рез</div>' +
      r.bars.map((b, i) => '<div class="bar"><div class="lbl">Прът ' + (i + 1) + ': ' + b.cuts.map(c => esc(c.label) + ' ' + fmt(c.len)).join(" + ") + ' · остатък ' + fmt(b.left) + ' мм</div><div class="track">' +
        b.cuts.map(c => '<div class="seg" style="flex:0 0 ' + (c.len / S.tubeStock * 100) + '%" title="' + esc(c.label + ' ' + fmt(c.len)) + '">' + fmt(c.len) + '</div>').join("") + '</div></div>').join("") +
      (r.over.length ? '<div class="warnbox">⚠ По-дълги от прът: ' + r.over.map(c => esc(c.label) + ' ' + fmt(c.len)).join(", ") + '</div>' : '');
  }
  const rdyPieces = (n, len, label) => Array.from({ length:n }, () => ({ len, label }));
  // втората част — на нова страница при печат (както документа на поръчките)
  const readyCutCard = (title, inner) => '<div class="card rdycut"><h2>' + esc(title) + ' — разкрой за майсторите</h2>' + inner + '</div>';

  /* ---------- Стелаж: изгледи, разкрой, разположение на листа ---------- */
  function shelvViews(p){
    const g = shelvGeo(p);
    const view = (W, Hh, draw, title) => {
      const padL = 120, padR = 150, padT = 30, padB = 90, VW = 800, k = Math.min((VW - padL - padR) / W, 360 / Hh), VH = Math.round(Hh * k + padT + padB);
      const X = x => +(padL + x * k).toFixed(1), Y = y => +(padT + (Hh - y) * k).toFixed(1), out = [];
      const rect = (x, y, w, h, fill) => out.push('<rect x="' + X(x) + '" y="' + Y(y + h) + '" width="' + Math.max(0.6, w * k).toFixed(1) + '" height="' + Math.max(0.6, h * k).toFixed(1) + '" fill="' + fill + '" stroke="#334155" stroke-width="0.8"/>');
      const hd = (a, b, py, txt, sz) => { if(Math.abs(b - a) < 0.5) return; out.push('<line x1="' + X(a) + '" y1="' + py + '" x2="' + X(b) + '" y2="' + py + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#svAr)" marker-end="url(#svAr)"/>' +
        '<line x1="' + X(a) + '" y1="' + (py - 7) + '" x2="' + X(a) + '" y2="' + (py + 7) + '" stroke="#1552c7"/><line x1="' + X(b) + '" y1="' + (py - 7) + '" x2="' + X(b) + '" y2="' + (py + 7) + '" stroke="#1552c7"/>' +
        '<text x="' + ((X(a) + X(b)) / 2) + '" y="' + (py - 5) + '" text-anchor="middle" font-size="' + (sz || 13) + '" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>'); };
      const vd = (a, b, px, txt, side) => out.push('<line x1="' + px + '" y1="' + Y(a) + '" x2="' + px + '" y2="' + Y(b) + '" stroke="#1552c7" stroke-width="1.1" marker-start="url(#svAr)" marker-end="url(#svAr)"/>' +
        '<text x="' + (px + (side < 0 ? -6 : 6)) + '" y="' + ((Y(a) + Y(b)) / 2 + 4) + '" text-anchor="' + (side < 0 ? "end" : "start") + '" font-size="12" font-weight="700" fill="#1552c7" style="paint-order:stroke;stroke:#fff;stroke-width:3px">' + esc(txt) + '</text>');
      draw({ rect, hd, vd, X, Y, floor:Y(0), padL, VW, padR });
      return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
        '<defs><marker id="svAr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="#1552c7" stroke-width="1.5"/></marker></defs>' +
        out.join("") + '</svg><figcaption>' + esc(title) + '</figcaption></figure>';
    };
    const M = "#dbe4ee", S2 = "#c7d2fe";
    if(g.wall){ const yT = g.tops[0];   // стенен рафт: отпред — рафтът и конзолите; отстрани — сечение (стената вляво)
      const front = view(g.L, g.H, d => { d.rect(0, yT - g.e, g.L, g.e, S2); d.rect(0, yT, g.L, g.splash, S2); g.legsX.forEach(x => d.rect(x, 0, g.pr, g.armV, M));
        d.hd(0, g.L, d.floor + 64, g.L + " — дължина"); g.legsX.forEach((x, k) => { if(k) d.hd(g.legsX[k - 1] + g.pr, x, d.floor + 30, fmt(x - g.legsX[k - 1] - g.pr), 11); }); d.hd(0, g.legsX[0], d.floor + 30, fmt(g.legsX[0]), 11);
        d.vd(0, g.D, d.padL - 50, String(g.D), -1); d.vd(yT, g.H, d.padL - 12, g.splash + " борд", -1); }, "Изглед отпред — " + g.nLegs + " конзоли, разстоянията — светло между тях");
      const side = view(g.D, g.H, d => { d.rect(0, 0, g.pr, g.armV, M); d.rect(0, g.armV, g.armH, g.pr, M); d.rect(0, yT - 1.5, g.D, 1.5, S2); d.rect(g.D - 1.5, yT - g.e, 1.5, g.e, S2); d.rect(g.D - g.r, yT - g.e, g.r, 1.5, S2); d.rect(0, yT, 1.5, g.splash, S2);
        d.hd(0, g.D, d.floor + 64, g.D + " — дълбочина"); d.vd(yT - g.e, yT, d.VW - d.padR + 16, g.e + " кант", 1); d.vd(0, g.armV + g.pr, d.padL - 12, fmt(g.armV + g.pr), -1); }, "Сечение — стената е вляво; кантът отпред скрива конзолата");
      return { front, side }; }
    const front = view(g.L, g.H, d => {
      g.tops.forEach((y, i) => g.over && i < g.n - 1 ? d.rect(g.inset, y - g.e, g.L - 2 * g.inset, g.e, S2) : d.rect(0, y - g.e, g.L, g.e, S2));   // рафтът — без цепка на чертежа
      g.legsX.forEach(x => d.rect(x, 0, g.pr, g.legLen, M));
      if(!g.whole){ d.hd(0, g.half, d.floor + 30, fmt(g.half) + " (половинка)", 11); d.hd(g.half, g.L, d.floor + 30, fmt(g.half), 11); }
      d.hd(0, g.L, d.floor + 64, g.L + " — дължина");
      d.vd(0, g.H, d.padL - 50, g.H + " вис.", -1); d.vd(0, g.tops[0], d.padL - 12, fmt(g.tops[0]), -1);
      const xr = d.VW - d.padR + 16;
      g.tops.forEach((y, i) => { if(i + 1 < g.tops.length) d.vd(y, g.tops[i + 1] - g.e, xr, fmt(g.tops[i + 1] - g.e - y) + " светло", 1); });
    }, "Изглед отпред — " + g.n + (g.over ? " нива, 4 крака на " + fmt(g.inset) + " мм от ръбовете, стъпват на масата" : g.legs2 ? " цели рафта, 2 крака отзад (до стената)" : g.whole ? " цели рафта, 4 крака в ъглите" : " рафта от по 2 половинки, 6 крака (чифт по средата)") + "; височините са до горната страна на рафтовете");
    const side = view(g.D, g.H, d => {
      g.tops.forEach((y, i) => g.over && i < g.n - 1 ? d.rect(g.inset, y - g.e, g.D - 2 * g.inset, g.e, S2) : d.rect(0, y - g.e, g.D, g.e, S2));
      g.legsZ.forEach(z => d.rect(z, 0, g.pr, g.legLen, M));
      d.hd(0, g.D, d.floor + 64, g.D + " — дълбочина"); d.vd(g.tops[0] - g.e, g.tops[0], d.padL - 12, g.e + " кант", -1);
    }, g.legs2 ? "Изглед отстрани — стената е вдясно; кракът е отзад, рафтовете — напред от него" : "Изглед отстрани");
    return { front, side };
  }
  function shelvRows(p){
    const g = shelvGeo(p);
    if(g.wall) return [
      { part:"Рафт — тава", mat:"Лист инокс 1.5 мм", size:fmt(g.bw) + " × " + fmt(g.bh), qty:1,
        note:"Готов " + fmt(g.L) + " × " + g.D + " мм. Огъвания по дължината (краищата — отворени, без кант): отпред сгъвка " + g.r + " мм навътре и кант " + g.e + " мм надолу; отзад борд " + g.splash + " мм нагоре — права ламарина, без подгъвка." },
      { part:"Конзола — хоризонтална част", mat:"Профил " + g.pr + "×" + g.pr, size:fmt(g.armH), qty:g.nLegs, note:"Под рафта, от стената до канта (кантът я скрива). Заварява се за рафта (2 шева)." },
      { part:"Конзола — вертикална част", mat:"Профил " + g.pr + "×" + g.pr, size:fmt(g.armV), qty:g.nLegs, note:"Надолу по стената, под хоризонталната (общо " + g.D + " мм); ъгълът — заварен. 2 отвора за дюбели. Конзолите — на " + g.legsX.map(x => fmt(x)).join(", ") + " мм от левия край." },
      { part:"Капачки на конзолите", mat:"Окомплектовка", size:"—", qty:g.nLegs, note:"Долу, на вертикалната част." } ];
    if(g.over){ const top = g.groups[0], low = g.groups[1], low3 = low ? [low] : [];
      return [
      { part:"Горен рафт", mat:"Лист инокс 1.5 мм", size:fmt(top.bw) + " × " + fmt(top.bh), qty:1,
        note:"Готов " + fmt(g.L) + " × " + g.D + " мм; кант " + g.e + " мм надолу + " + g.r + " мм навътре на 4-те страни. Стъпва отгоре на 4-те крака (като плот на маса) и се заварява за тях." }].concat(low3.map(q => (
      { part:"Долен рафт (между краката)", mat:"Лист инокс 1.5 мм", size:fmt(q.bw) + " × " + fmt(q.bh), qty:q.n,
        note:"Готов " + fmt(q.plateL) + " × " + fmt(q.plateD) + " мм (по външните страни на краката); кант " + g.e + " + " + g.r + " мм. Изрези в 4-те ъгъла (около краката) " + fmt(g.notchEnd) + " × " + fmt(g.notchEnd) + " мм. На " + g.tops.slice(0, -1).map(y => fmt(y)).join(", ") + " мм от масата (горната страна)." }))).concat([
      { part:"Крак", mat:"Профил " + g.pr + "×" + g.pr, size:fmt(g.legLen), qty:4, note:"4 крака на " + fmt(g.inset) + " мм от ръбовете на горния рафт — стъпват на масата. Горният рафт — на " + fmt(g.H) + " мм (горната му страна)." },
      { part:"Капачки на краката", mat:"Окомплектовка", size:"—", qty:4, note:"Отдолу (стъпват на масата)." } ]); }
    if(g.legs2) return [
      { part:"Рафт", mat:"Лист инокс 1.5 мм", size:fmt(g.bw) + " × " + fmt(g.bh), qty:g.nBlanks,
        note:"Готов " + fmt(g.L) + " × " + g.D + " мм; кант " + g.e + " мм надолу + " + g.r + " мм навътре на 4-те страни. Изрези в ъглите: отзад (около краката) " + fmt(g.notchEnd) + " × " + fmt(g.notchEnd) +
             " мм, отпред — " + fmt(g.notchFront) + " × " + fmt(g.notchFront) + " мм (само за канта). Цял рафт; заварява се за 2-та задни крака и се закрепва за стената (2 планки/дюбела на рафт)." },
      { part:"Крак", mat:"Профил " + g.pr + "×" + g.pr, size:fmt(g.legLen), qty:2, note:"2 крака отзад, в задните ъгли — стъпват на пода. Рафтовете — на " + g.tops.map(y => fmt(y)).join(", ") + " мм от пода (горната им страна)." },
      { part:"Капачки на краката", mat:"Окомплектовка", size:"—", qty:4, note:"Отдолу и отгоре." }
    ];
    if(g.whole) return [
      { part:"Рафт", mat:"Лист инокс 1.5 мм", size:fmt(g.bw) + " × " + fmt(g.bh), qty:g.nBlanks,
        note:"Готов " + fmt(g.L) + " × " + g.D + " мм; кант " + g.e + " мм надолу + " + g.r + " мм навътре на 4-те страни. Изрези в 4-те ъгъла (около краката) " + fmt(g.notchEnd) + " × " + fmt(g.notchEnd) +
             " мм. Цял рафт; заварява се за 4-те крака." },
      { part:"Крак", mat:"Профил " + g.pr + "×" + g.pr, size:fmt(g.legLen), qty:4, note:"4 крака в ъглите — стъпват на пода. Рафтовете — на " + g.tops.map(y => fmt(y)).join(", ") + " мм от пода (горната им страна)." },
      { part:"Капачки на краката", mat:"Окомплектовка", size:"—", qty:8, note:"Отдолу и отгоре." }
    ];
    return [
      { part:"Рафт — половинка", mat:"Лист инокс 1.5 мм", size:fmt(g.bw) + " × " + fmt(g.bh), qty:g.nBlanks,
        note:"Готов " + fmt(g.half) + " × " + g.D + " мм; кант " + g.e + " мм надолу + " + g.r + " мм навътре на 4-те страни. Изрези в ъглите: откъм крайния крак " + fmt(g.notchEnd) + " × " + fmt(g.notchEnd) +
             " мм, откъм средния крак " + fmt(g.notchMid) + " × " + fmt(g.notchEnd) + " мм. По 2 на рафт — срещат се по средата на средния крак и се заваряват една за друга между средните крака (челата отпред и отзад + прихватки по фугата)." },
      { part:"Крак", mat:"Профил " + g.pr + "×" + g.pr, size:fmt(g.legLen), qty:6, note:"По чифт в краищата и по средата. Рафтовете — на " + g.tops.map(y => fmt(y)).join(", ") + " мм от пода (горната им страна)." },
      { part:"Капачки на краката", mat:"Окомплектовка", size:"—", qty:12, note:"Отдолу и отгоре." }
    ];
  }
  // разположение на половинките върху листа (в мрежа)
  function shelvSheetSvg(p){
    const g = shelvGeo(p), sh = shelvSheets(g.bw, g.bh, g.nBlanks); if(!sh.per) return "";
    const K = PRICE.kerf, fitA = Math.floor((sh.W + K) / (g.bw + K)) * Math.floor((sh.H + K) / (g.bh + K)), rot = fitA < sh.per;
    const pw = rot ? g.bh : g.bw, ph = rot ? g.bw : g.bh, nx = Math.floor((sh.W + K) / (pw + K)), ny = Math.floor((sh.H + K) / (ph + K));
    const k = 520 / sh.W, VW = 560, VH = Math.round(sh.H * k + 40);
    let s = '<rect x="20" y="10" width="' + (sh.W * k).toFixed(1) + '" height="' + (sh.H * k).toFixed(1) + '" fill="#f1f5f9" stroke="#334155"/>';
    for(let i = 0; i < nx; i++) for(let j = 0; j < ny; j++) s += '<rect x="' + (20 + i * (pw + K) * k).toFixed(1) + '" y="' + (10 + j * (ph + K) * k).toFixed(1) + '" width="' + (pw * k).toFixed(1) + '" height="' + (ph * k).toFixed(1) + '" fill="#c7d2fe" stroke="#3730a3"/>' +
      '<text x="' + (20 + (i * (pw + K) + pw / 2) * k).toFixed(1) + '" y="' + (10 + (j * (ph + K) + ph / 2) * k + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="700" fill="#1e1b4b">' + fmt(g.bw) + ' × ' + fmt(g.bh) + '</text>';
    return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' + s + '</svg><figcaption>Лист ' + sh.W + ' × ' + sh.H +
      ' мм — по ' + sh.per + ' половинки; за един стелаж ' + sh.sheets + (sh.sheets === 1 ? ' лист' : ' листа') + ', използване ' + Math.round(sh.util * 100) + '%</figcaption></figure>';
  }
  function shelvHtml(p){
    const g = shelvGeo(p), v = shelvViews(p), rows = shelvRows(p), pp = shelvParts(p), best = shelvBestSize(p);
    const nm = svName(g);
    return '<div class="card rdycard"><h2>' + nm + '</h2>' +
      '<div class="printsum"><b>' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм</b> · ' + shelvLegsTxt(g) + ', профил ' + g.pr + '×' + g.pr + ' · <b>' + g.n + ' рафта</b>' + (g.whole ? ' (цели' : ' от по 2 половинки (') + 'кант ' + g.e + ' + ' + g.r + ' мм) — на ' +
        g.tops.map(y => fmt(y)).join(", ") + ' мм' + (g.over ? ' от масата' : '') + ', ' + fmt(g.gap) + ' мм светло между тях (най-горният — на височината)' + kgSum(shelvKgOf(g), 1) + '</div>' +
      (!g.ok ? '<div class="warnbox">⚠ Размерите не стават.</div>' : '') +
      (pp.sh.util < 0.9 && best ? '<div class="warnbox noprint">⚠ Ламарината се използва ' + Math.round(pp.sh.util * 100) + '% (' + pp.sh.sheets + ' листа за стелаж). Без отпадък: <b>' + best.L + ' × ' + best.D + ' мм</b> (по ' + best.per + ' половинки на лист ' + best.sheet + ').</div>' : '') +
      '<div class="rdy3d">' + shelvSvg(p) + '</div>' + (g.wall ? '' : '<div class="rdyviews">' + v.front + v.side + '</div>') + '</div>' +
      readyCutCard(nm,
        '<h3>Детайли за рязане</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
          rows.map(r => '<tr><td><b>' + esc(r.part) + '</b></td><td>' + esc(r.mat) + '</td><td class="size">' + esc(r.size) + '</td><td class="q">' + r.qty + '</td><td>' + esc(r.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        (g.over || g.wall ? '' : '<h3>Разположение на листа</h3><div class="schemes">' + shelvSheetSvg(p) + '</div>') +
        readyBarsHtml("Профил " + g.pr + "×" + g.pr, rdyPieces(g.nLegs, g.legLen, "крак")) +
        (g.wall ? '' : '<h3>Схема на огъванията</h3><div class="schemes">' + g.groups.map(q => foldSvg({ title:q.name, qty:q.n, plateL:q.plateL, plateD:q.plateD, E:g.e, R:g.r, backUp:false, splashH:0, hem:0, hemFront:false,
          backFlat:g.f, leg:q.leg, blankW:q.bw, blankD:q.bh, cut:PRICE.shelfCut })).join("") + '</div>')) +
      readyPriceHtml(pp.lines, pp.labour, "Ламарината — по новите листове (над 2/3 от лист се плаща цял, иначе по площ); заварки — всяка половинка на 4 крака (6 см шев); огъвания — 4 канта + 4 сгъвки на половинка.");
  }
  /* ---------- Шкаф (отворен): изгледи, разкрой, готов чертеж (общото — в блока „ШКАФ“ горе) ---------- */
  function cabViews(p){
    const g = cabGeo(p), FS = 22;   // едри надписи — изгледите се печатат на половин ширина
    const view = (W, Hh, draw, title) => {
      const padL = 260, padR = 170, padT = 26, padB = 74, k = Math.min(460 / W, 400 / Hh), VW = Math.round(padL + W * k + padR), VH = Math.round(Hh * k + padT + padB);
      const X = x => +(padL + x * k).toFixed(1), Y = y => +(padT + (Hh - y) * k).toFixed(1), out = [], B = "#1552c7", TS = 'font-weight="700" fill="' + B + '" style="paint-order:stroke;stroke:#fff;stroke-width:4px"';
      const rect = (x, y, w, h, fill, dash) => out.push('<rect x="' + X(x) + '" y="' + Y(y + h) + '" width="' + Math.max(0.6, w * k).toFixed(1) + '" height="' + Math.max(0.6, h * k).toFixed(1) + '" fill="' + fill + '" stroke="#334155" stroke-width="1"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>');
      const hd = (a, b, py, txt) => { if(Math.abs(b - a) < 0.5) return; out.push('<line x1="' + X(a) + '" y1="' + py + '" x2="' + X(b) + '" y2="' + py + '" stroke="' + B + '" stroke-width="1.4" marker-start="url(#kbAr)" marker-end="url(#kbAr)"/>' +
        '<line x1="' + X(a) + '" y1="' + (py - 8) + '" x2="' + X(a) + '" y2="' + (py + 8) + '" stroke="' + B + '"/><line x1="' + X(b) + '" y1="' + (py - 8) + '" x2="' + X(b) + '" y2="' + (py + 8) + '" stroke="' + B + '"/>' +
        '<text x="' + ((X(a) + X(b)) / 2) + '" y="' + (py - 7) + '" text-anchor="middle" font-size="' + FS + '" ' + TS + '>' + esc(txt) + '</text>'); };
      const vd = (a, b, px, txt) => out.push('<line x1="' + px + '" y1="' + Y(a) + '" x2="' + px + '" y2="' + Y(b) + '" stroke="' + B + '" stroke-width="1.4" marker-start="url(#kbAr)" marker-end="url(#kbAr)"/>' +
        '<text x="' + (px + 8) + '" y="' + ((Y(a) + Y(b)) / 2 + 8) + '" text-anchor="start" font-size="' + FS + '" ' + TS + '>' + esc(txt) + '</text>');
      // височини от пода — отметки на една линия вляво (не се застъпват)
      const marks = list => { const px = padL - 26; out.push('<line x1="' + px + '" y1="' + Y(0) + '" x2="' + px + '" y2="' + Y(Hh) + '" stroke="' + B + '" stroke-width="1.4"/>');
        list.forEach(([y, txt]) => out.push('<line x1="' + (px - 9) + '" y1="' + Y(y) + '" x2="' + (X(0) - 4) + '" y2="' + Y(y) + '" stroke="' + B + '" stroke-width="1" stroke-dasharray="3 3"/>' +
          '<text x="' + (px - 12) + '" y="' + (Y(y) + 8) + '" text-anchor="end" font-size="' + FS + '" ' + TS + '>' + esc(txt) + '</text>')); };
      draw({ rect, hd, vd, marks, X, Y, floor:Y(0), right:X(W) });
      return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' +
        '<defs><marker id="kbAr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,2 L5,5 L0,8" fill="none" stroke="' + B + '" stroke-width="1.5"/></marker></defs>' +
        out.join("") + '</svg><figcaption>' + esc(title) + '</figcaption></figure>';
    };
    const M = "#dbe4ee", WALL = "#eef2f7", SH = "#c7d2fe";
    const one = (W, near, far, title) => view(W, g.H, d => {
      const w = W - 2 * g.fg;
      if(g.closed.indexOf(far) >= 0) d.rect(g.fg + g.pr, g.wallY0, w - 2 * g.pr, g.wallH, WALL);
      [g.baseH].concat(g.tops).forEach(y => d.rect(g.fg, y - g.sE, w, g.sE, SH));
      [g.fg, g.fg + w - g.pr].forEach(x => d.rect(x, g.feet, g.pr, g.legLen, M));
      d.rect(0, g.H - g.e, W, g.e, M);
      if(g.closed.indexOf(near) >= 0) d.rect(g.fg + g.pr, g.wallY0, w - 2 * g.pr, g.wallH, "none", true);
      d.hd(0, W, d.floor + 46, W + " мм");
      d.marks([[g.baseH, fmt(g.baseH) + " долен рафт"]].concat(g.tops.map(y => [y, fmt(y) + " среден рафт"]), [[g.H, g.H + " височина"]]));
      const xr = d.right + 22, ys = [g.baseH].concat(g.tops, [g.H - g.e]);
      ys.forEach((y, i) => { if(i + 1 < ys.length){ const nx = i + 1 < ys.length - 1 ? ys[i + 1] - g.sE : ys[i + 1]; d.vd(y, nx, xr, fmt(nx - y) + " светло"); } });
    }, title);
    const front = one(g.L, "front", "back", "Изглед отпред — височините са до горната страна на рафтовете" + (g.closed.indexOf("front") >= 0 ? " (пунктир — предният капак)" : "") + (g.closed.indexOf("back") >= 0 ? "; светлото отзад е задният капак" : ""));
    const side = one(g.D, "right", "left", "Изглед отстрани (отдясно)" + (g.closed.indexOf("right") >= 0 ? " (пунктир — десният капак)" : ""));
    return { front, side };
  }
  function cabRows(p){
    const g = cabGeo(p), tb = "Профил " + g.pr + "×" + g.pr, rows = [], nsh = 1 + g.ns, hs = [g.baseH].concat(g.tops);
    rows.push({ part:"Плот — тава", mat:"Лист инокс 1.5 мм", size:fmt(g.top.w) + " × " + fmt(g.top.h), qty:1, note:"Готов " + g.L + " × " + g.D + " мм, кант " + g.e + " мм надолу + " + g.r + " мм навътре; изрези " + fmt(g.notchT) + " × " + fmt(g.notchT) + " мм в ъглите — само за огъването. Цял, стъпва отгоре на краката: те са на " + fmt(g.fg) + " мм от ръба (вътре в сгъвката) и се заваряват за плота отдолу." });
    const shNote = (L2, D2, at, extra) => "Готов " + fmt(L2) + " × " + fmt(D2) + " мм, кант " + g.sE + " мм надолу + " + g.sR + " мм навътре; изрези " + fmt(g.notchS) + " × " + fmt(g.notchS) + " мм в ъглите" + (extra || "") +
      " — врязва се в краката и се заварява. Горна страна на " + at.map(y => fmt(y)).join(", ") + " мм от пода.";
    rows.push({ part:g.ns && g.midSame ? "Долен и среден рафт — тава" : "Долен рафт — тава", mat:"Лист инокс 1.5 мм", size:fmt(g.shelf.w) + " × " + fmt(g.shelf.h), qty:g.midSame ? nsh : 1,
      note:shNote(g.shL, g.shD, g.midSame ? hs : [g.baseH], " (кантът минава отвън на краката)") + (g.closed.length ? " Капаците стъпват върху него." : "") });
    if(g.ns && !g.midSame) rows.push({ part:g.ns > 1 ? "Средни рафтове — тава" : "Среден рафт — тава", mat:"Лист инокс 1.5 мм", size:fmt(g.mid.w) + " × " + fmt(g.mid.h), qty:g.ns,
      note:shNote(g.midL, g.midD, g.tops, " (откъм капака " + fmt(g.notchS - g.wc) + " мм)") + " С " + g.wc + " мм по-малък откъм капаците (" + g.closed.map(f => CAB_FACE_TXT[f]).join(", ") + ") — кантът му е отвътре на капака." });
    g.walls.forEach(w => rows.push({ part:"Капак — " + CAB_FACE_TXT[w.face], mat:"Лист инокс 1.5 мм", size:fmt(w.w) + " × " + fmt(w.h), qty:1,
      note:"Готов " + fmt(w.inner) + " × " + fmt(g.wallH) + " мм (между краката). Сгънка " + g.wf + " мм навътре отстрани и отдолу, изрези " + g.wf + " × " + g.wf + " мм в долните ъгли. " +
           "Стои между краката, отвън наравно с тях: страничните сгънки се заваряват отвътре на краката, долната — за долния рафт (на " + fmt(g.baseH) + " мм); горе стига до плота (отвътре на сгъвката му)." }));
    rows.push({ part:"Крак", mat:tb, size:fmt(g.legLen), qty:4, note:"В ъглите на плота" + (g.feet ? "; отдолу — регулируемо краче " + g.feet + " мм" : "; отдолу — регулируеми крачета") + "." });
    rows.push({ part:"Регулируеми крачета", mat:"Окомплектовка", size:"—", qty:4, note:"" });
    return rows;
  }
  function cabHtml(p){
    const g = cabGeo(p), v = cabViews(p), rows = cabRows(p), pp = cabPrice(p), tb = "Профил " + g.pr + "×" + g.pr, nsh = 1 + g.ns;
    return '<div class="card rdycard"><h2>Шкаф — ' + esc(cabOpenTxt(g)) + '</h2>' +
      '<div class="printsum"><b>' + g.L + ' × ' + g.D + ' × ' + g.H + ' мм</b> · като маса: 4 крака ' + g.pr + '×' + g.pr + ' с регулируеми крачета · плот — тава 1.5 мм (кант ' + g.e + ' + ' + g.r + ') · ' +
        '<b>' + cabShelvesTxt(g) + '</b> (врязани в краката) · ' +
        (g.closed.length ? 'капаци: <b>' + g.closed.map(f => CAB_FACE_TXT[f]).join(", ") + '</b> (лист 1.5 мм)' : '<b>без капаци</b>') + kgSum(cabKgOf(g), 1) + '</div>' +
      (!g.ok ? '<div class="warnbox">⚠ Размерите не стават — проверете височината, долния рафт и рафтовете.</div>' : '') +
      '<div class="rdy3d">' + cabSvg(p) + '</div><div class="rdyviews">' + v.front + v.side + '</div></div>' +
      readyCutCard("Шкаф",
        '<h3>Детайли за рязане</h3><div class="tw"><table class="cut"><thead><tr><th>Детайл</th><th>Материал</th><th>Размер (мм)</th><th>Бр.</th><th>Бележка</th></tr></thead><tbody>' +
          rows.map(r => '<tr><td><b>' + esc(r.part) + '</b></td><td>' + esc(r.mat) + '</td><td class="size">' + esc(r.size) + '</td><td class="q">' + r.qty + '</td><td>' + esc(r.note) + '</td></tr>').join("") + '</tbody></table></div>' +
        readySheetsHtml(cabBlanks(g).flatMap(b => Array.from({ length:b.qty }, () => ({ label:b.label, w:b.w, h:b.h })))) +
        readyBarsHtml(tb, rdyPieces(4, g.legLen, "крак")) +
        '<h3>Схеми на огъванията</h3><div class="schemes">' + cabFolds(g, 1) + '</div>') +
      readyPriceHtml(pp.lines, pp.labour, "Ламарината — по нови листове (над 2/3 от лист се плаща цял, иначе по площ); профил — по метър; шев = половин обиколка на профила; капаците — шев 2 см през 20 см; крачетата — колкото тапичка (" + PRICE.capEach + " €).");
  }
  function cabFolds(g, q){
    return foldSvg({ title:"Плот — тава", qty:q, plateL:g.L, plateD:g.D, E:g.e, R:g.r, backUp:false, splashH:0, hem:0, hemFront:false, backFlat:g.fT, leg:0, blankW:g.top.w, blankD:g.top.h, cut:PRICE.topCut }) +
      foldSvg({ title:g.ns && g.midSame ? "Долен и среден рафт — тава" : "Долен рафт — тава", qty:(g.midSame ? 1 + g.ns : 1) * q, plateL:g.shL, plateD:g.shD, E:g.sE, R:g.sR, backUp:false, splashH:0, hem:0, hemFront:false, backFlat:g.fS, leg:g.pr, legOff:Math.max(g.sOx, g.sOz), blankW:g.shelf.w, blankD:g.shelf.h, cut:g.sCut }) +
      (g.ns && !g.midSame ? foldSvg({ title:g.ns > 1 ? "Средни рафтове — тава" : "Среден рафт — тава", qty:g.ns * q, plateL:g.midL, plateD:g.midD, E:g.sE, R:g.sR, backUp:false, splashH:0, hem:0, hemFront:false, backFlat:g.fS, leg:g.pr, legOff:Math.max(g.sOx, g.sOz), blankW:g.mid.w, blankD:g.mid.h, cut:g.sCut }) : "") +
      g.walls.map(w => cabWallSvg(g, w, q)).join("");
  }
  // капак: заготовка със сгънки wf навътре отстрани и отдолу (изрези в долните ъгли); сгънките — не в мащаб
  function cabWallSvg(g, w, q){
    const VW = 640, k = 330 / Math.max(w.inner, g.wallH), F = 22, x0 = 70, y0 = 46, iw = w.inner * k, ih = g.wallH * k, W = iw + 2 * F, H = ih + F;
    const P = (x, y) => (x0 + x).toFixed(1) + ',' + (y0 + y).toFixed(1), VH = Math.round(y0 + H + 84);
    const ln = (x1, y1, x2, y2, c, dash, wd) => '<line x1="' + (x0 + x1).toFixed(1) + '" y1="' + (y0 + y1).toFixed(1) + '" x2="' + (x0 + x2).toFixed(1) + '" y2="' + (y0 + y2).toFixed(1) + '" stroke="' + c + '" stroke-width="' + (wd || 1.4) + '"' + (dash ? ' stroke-dasharray="6 4"' : '') + '/>';
    const tx = (x, y, t, a, c, sz, rot) => '<text x="' + (x0 + x).toFixed(1) + '" y="' + (y0 + y).toFixed(1) + '" text-anchor="' + (a || "middle") + '" font-size="' + (sz || 12) + '" font-weight="700" fill="' + (c || "#1552c7") + '"' + (rot ? ' transform="rotate(-90 ' + (x0 + x).toFixed(1) + ' ' + (y0 + y).toFixed(1) + ')"' : '') + '>' + esc(t) + '</text>';
    let s = '<polygon points="' + [P(0, 0), P(W, 0), P(W, ih), P(W - F, ih), P(W - F, H), P(F, H), P(F, ih), P(0, ih)].join(' ') + '" fill="#eef4fb" stroke="#15223a" stroke-width="1.6"/>';
    s += ln(F, 0, F, ih, "#dc2626", true) + ln(W - F, 0, W - F, ih, "#dc2626", true) + ln(F, ih, W - F, ih, "#dc2626", true);
    s += ln(0, -24, W, -24, "#1552c7") + tx(W / 2, -30, "заготовка " + fmt(w.w) + " мм", "middle", "#15223a") +
      ln(0, -10, W, -10, "#94a3b8", false, 0.8) + tx(F / 2, -14, String(g.wf), "middle", "#1552c7", 10) + tx(W / 2, -14, fmt(w.inner), "middle", "#1552c7", 11) + tx(W - F / 2, -14, String(g.wf), "middle", "#1552c7", 10);
    s += ln(-14, 0, -14, H, "#94a3b8", false, 0.8) + tx(-20, ih / 2, fmt(g.wallH), "middle", "#1552c7", 11, true) + tx(-20, ih + F / 2, String(g.wf), "middle", "#1552c7", 10, true) +
      ln(-34, 0, -34, H, "#1552c7") + tx(-40, H / 2, "заготовка " + fmt(w.h) + " мм", "middle", "#15223a", 12, true);
    s += tx(W / 2, ih / 2 - 6, "капак — " + CAB_FACE_TXT[w.face], "middle", "#15223a", 13) + tx(W / 2, ih / 2 + 14, "готов " + fmt(w.inner) + " × " + fmt(g.wallH), "middle", "#15223a", 13) +
      tx(F / 2, ih / 2, "сгънка", "middle", "#64748b", 10, true) + tx(W - F / 2, ih / 2, "сгънка", "middle", "#64748b", 10, true) + tx(W / 2, ih + F / 2 + 4, "сгънка → долния рафт", "middle", "#64748b", 10) +
      tx(W + 10, H + 4, "изрез " + g.wf + " × " + g.wf, "start", "#64748b", 10);
    s += ln(0, H + 26, 24, H + 26, "#dc2626", true) + tx(30, H + 30, "огъване 90° навътре (към шкафа) — " + g.wf + " мм", "start", "#334155", 10) +
      tx(0, H + 48, "страничните сгънки се заваряват отвътре на краката, долната — за долния рафт", "start", "#334155", 10);
    return '<figure class="scheme"><svg viewBox="0 0 ' + VW + ' ' + VH + '" xmlns="http://www.w3.org/2000/svg" font-family="-apple-system,Segoe UI,Roboto,Arial,sans-serif">' + s + '</svg><figcaption>' +
      esc("Капак — " + CAB_FACE_TXT[w.face] + " · заготовка " + fmt(w.w) + " × " + fmt(w.h) + " мм · " + q + " бр. · 3 огъвания · сгънките са в пропорция, капакът не е в мащаб") + '</figcaption></figure>';
  }
  // разположение на заготовките на едно изделие върху новите листове (готови чертежи)
  function readySheetsHtml(pieces){
    const n = packMulti(pieces, sheetTypes(), S.kerf);
    // заглавието — заедно с първия лист (при печат не остава само в края на страницата)
    const sv = n.sheets.map((sh, i) => sheetSvg(sh, "Лист " + (i + 1)));
    return '<div class="keeptog"><h3>Разположение на листовете — ' + n.sheets.length + (n.sheets.length === 1 ? ' лист' : ' листа') + '</h3><div class="muted">' + pieces.length + ' заготовки, ' + S.kerf + ' мм за рязане между тях; ↻ = завъртяна.</div>' +
      '<div class="sheets" style="margin-top:8px">' + (sv[0] || '') + '</div></div>' + (sv.length > 1 ? '<div class="sheets" style="margin-top:12px">' + sv.slice(1).join("") + '</div>' : '') +
      (n.over.length ? '<div class="warnbox">⚠ Не се събират на лист: ' + n.over.map(p => esc(p.label) + ' ' + fmt(p.w) + '×' + fmt(p.h)).join(", ") + '</div>' : '');
  }
  // заготовките от лист на един шкаф (за общия разкрой на поръчката)
  function cabBlanks(g){
    const b = [{ label:"плот", w:g.top.w, h:g.top.h, qty:1 }, { label:g.ns && g.midSame ? "долен/среден рафт" : "долен рафт", w:g.shelf.w, h:g.shelf.h, qty:g.midSame ? 1 + g.ns : 1 }];
    if(g.ns && !g.midSame) b.push({ label:"среден рафт", w:g.mid.w, h:g.mid.h, qty:g.ns });
    g.walls.forEach(w => b.push({ label:"капак " + CAB_FACE_TXT[w.face], w:w.w, h:w.h, qty:1 }));
    return b;
  }
  $("rdyPick").addEventListener("change", e => { RDY_KEY = e.target.value; RDY = rdyDefaults(RDY_KEY); renderReady(); });
  $("rdyReset").addEventListener("click", () => { RDY = rdyDefaults(RDY_KEY); renderReady(); });
  $("rdyPrint").addEventListener("click", () => window.print());

  const PAGES = { work:"Разкрой", processing:"В обработка", pallets:"Палети", designer:"Конструктор", ready:"Готови чертежи", archive:"Архив", stock:"Фира — склад", settings:"Настройки" };
  function closeMenu(){ $("menu").hidden = true; $("menubg").hidden = true; }
  function showPage(name){
    if(!PAGES[name]) name = "work";
    PAGE = name;
    document.querySelectorAll(".page").forEach(s => { s.hidden = s.dataset.page !== name; });
    $("pageName").textContent = PAGES[name];
    document.querySelectorAll(".menuItem").forEach(b => b.classList.toggle("active", b.dataset.go === name));
    closeMenu();
    renderLists();
    openViewer();
    if(name === "archive") renderArchive();
    if(name === "designer") renderDesigner();
    if(name === "stock") renderStock();
    if(name === "pallets") renderPallets();
    if(name === "ready") renderReady();
    window.scrollTo({ top:0 });
  }
  $("burger").addEventListener("click", () => { const open = !$("menu").hidden; if(open) closeMenu(); else { $("menu").hidden = false; $("menubg").hidden = false; } });
  $("menubg").addEventListener("click", closeMenu);
  document.querySelectorAll(".menuItem[data-go]").forEach(b => b.addEventListener("click", () => showPage(b.dataset.go)));

  renderStock();
  buildSettings();
  $("palRun").addEventListener("click", runPallets);
  $("palPrint").addEventListener("click", () => { runPallets(); window.print(); });
  refreshPrices(false);   // поръчките, запазени по стара формула — по текущата
  showPage("work");
  if(CLOUD){ renderDataInfo(); if(window.MPR_AUTHED) startCloud(); else document.addEventListener("mpr-auth", startCloud); }
  else syncState("local");
