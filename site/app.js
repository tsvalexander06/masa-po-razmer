  const COMPANY_WHATSAPP = "359896874701";
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tables = [];
  let seq = 0;
  let priceShown = false;
  let ORDER_NO = "";  // авто номер — вижда се само като име на PDF файла и скрито за админа
  // МАГАЗИН (тестово): всеки продукт се настройва и се добавя в количка, после — една поръчка за всичко.
  // SHOP_MODE = false (или ?classic=1 в адреса) връща стария вид — калкулатор с „Калкулирай цена“.
  const SHOP_MODE = true;
  const SHOP = SHOP_MODE && !/[?&]classic=1(&|$)/.test(location.search);
  let cart = [], view = "products", cartVer = 0;

  const CURRENCY = "€";
  const fmtMoney = v => (Math.round(v*100)/100).toFixed(2) + " " + CURRENCY;
  // readable, hard-to-collide order number: П-<date>-<4 chars>
  function genOrderNo(){
    const d=new Date(), p=n=>String(n).padStart(2,"0");
    const ymd=""+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate());
    const A="ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let r="";
    const buf=(window.crypto&&crypto.getRandomValues)?crypto.getRandomValues(new Uint32Array(4)):null;
    for(let i=0;i<4;i++) r+=A[(buf?buf[i]:Math.floor(Math.random()*4294967296))%A.length];
    return "П-"+ymd+"-"+r;
  }

  /* ---------- per-table template ---------- */
  const TPL = `
    <h2><span class="num" style="margin-right:auto">Маса</span><button class="rm" type="button">✕ Премахни</button></h2>
    <div class="tplBox">
      <nav class="tplCats" aria-label="Категории"></nav>
      <div class="tplGrid"></div>
    </div>
    <div class="tplChosen" hidden><span>Вид: <b class="tplName"></b></span><button class="tplChange" type="button">Смени вида</button></div>
    <div class="tblBody">

    <div class="tblErr f-errors" hidden></div>
    <h3>Чертеж (3D изглед)</h3>
    <svg class="bp draw" viewBox="0 0 560 420" xmlns="http://www.w3.org/2000/svg"></svg>

    <div class="f-tableFields">
    <h3>Размери и опции</h3>
    <div class="row">
      <div>
        <label>Дължина <span class="hint">(мм)</span></label>
        <input type="number" class="f-L" value="1200" min="300" max="2400" step="10">
      </div>
      <div>
        <label>Дълбочина <span class="hint">(мм)</span></label>
        <input type="number" class="f-D" value="600" min="300" max="1200" step="10">
      </div>
    </div>
    <label>Височина <span class="hint">(мм)</span></label>
    <input type="number" class="f-H" value="850" min="400" max="1200" step="10">

    <div class="f-sinkBox" hidden>
      <label>Коритото е</label>
      <select class="f-sinkBowl"><option value="left" selected>вляво (гледано отпред)</option><option value="right">вдясно (гледано отпред)</option></select>
      <label>Удължение — масичка, заварена към мивката <span class="hint">(дължина в мм; 0 = без)</span></label>
      <input type="number" class="f-sinkExt" value="400" min="0" max="1200" step="10">
      <label>Удължението е</label>
      <select class="f-sinkExtSide"><option value="right" selected>отдясно (гледано отпред)</option><option value="left">отляво (гледано отпред)</option></select>
      <p class="info f-sinkInfo"></p>
    </div>

    <label class="toggle"><input type="checkbox" class="f-splashOn"> Заден борд</label>
    <div class="sub f-splashBox">
      <label>Височина на борда <span class="hint">(мм)</span></label>
      <input type="number" class="f-splashH" value="100" min="20" max="300" step="10">
      <label>Подгъвка горе на борда</label>
      <div class="row">
        <div><span class="hint">Посока</span><select class="f-hemDir">
          <option value="wall" selected>Към стената</option>
          <option value="none">Без подгъвка</option>
        </select></div>
        <div class="f-hemSizeBox"><span class="hint">Размер (мм, 10–60)</span><input type="number" class="f-hem" value="20" min="10" max="60" step="1"></div>
      </div>
      <p class="info f-hemInfo"></p>
    </div>

    <div class="f-legBackBox">
      <label>Отстояние на задните крака от задния ръб (стената) <span class="hint">(мм, мин. 50 мм)</span></label>
      <input type="number" class="f-legBack" value="70" min="50" max="400" step="1">
      <input type="number" class="f-splashBack" value="50" min="50" max="400" step="1">
    </div>

    <label class="toggle"><input type="checkbox" class="f-legs6"> 6 крака (още един чифт крака по средата)</label>
    <div class="sub f-legs6Box">
      <label>Долният плот е</label>
      <select class="f-shelfSide">
        <option value="left" selected>в лявата част (гледано отпред)</option>
        <option value="right">в дясната част (гледано отпред)</option>
      </select>
      <div class="f-legs6More" hidden>
      <label>Разстояние от крайните до средните крака <span class="hint">(мм, външно — колкото е дълъг долният плот; празно = средните крака са по средата)</span></label>
      <input type="number" class="f-bayL" min="100" max="3000" step="1">
      <p class="info f-legs6Info"></p>
      <label class="toggle"><input type="checkbox" class="f-rails" checked> Профили 30×30 в празната част (отзад и отстрани, отпред е отворено)</label>
      <div class="f-railBox">
        <label>Височина на профилите от пода <span class="hint">(мм, до долния им ръб)</span></label>
        <input type="number" class="f-railH" value="100" min="10" max="1000" step="1">
      </div>
      </div>
    </div>

    <label class="toggle"><input type="checkbox" class="f-gn"> Стелаж за тави GN 1/1 (530 × 325 мм)</label>
    <div class="sub f-gnBox">
      <div class="f-gnSideBox">
        <label>Стелажът е</label>
        <select class="f-gnSide"><option value="left" selected>вляво (гледано отпред)</option><option value="right">вдясно (гледано отпред)</option></select>
      </div>
      <div class="row">
        <div><span class="hint">Брой нива</span><input type="number" class="f-gnLevels" min="1" max="20" step="1"></div>
        <div><span class="hint">Разстояние между нивата (мм)</span><input type="number" class="f-gnPitch" value="120" min="40" max="400" step="1"></div>
      </div>
      <p class="info f-gnInfo" hidden></p>
      <p class="hint f-gnMin" style="margin-top:6px" hidden></p>
    </div>

    <label class="toggle"><input type="checkbox" class="f-baseOn" checked> Долен плот</label>
    <div class="sub f-baseBox">
      <label>Разстояние от пода до долния плот <span class="hint">(мм)</span></label>
      <input type="number" class="f-baseH" value="150" min="20" max="800" step="10">
    </div>
    <div class="sub f-sinkFrameBox" hidden>
      <label>Рамка 30×30 долу — височина от пода <span class="hint">(мм, до долния ръб)</span></label>
      <input type="number" class="f-sinkRailH" value="150" min="20" max="800" step="10">
    </div>

    <label class="toggle"><input type="checkbox" class="f-midOn"> Втори междинен плот</label>
    <div class="sub f-midBox">
      <p class="hint">Вторият междинен плот се поставя автоматично <b>по средата между долния плот и горния работен плот</b>. <span class="f-mid2info"></span></p>
      <p class="hint" style="margin-top:6px">Тази опция включва и долния плот — задайте неговата височина по-горе.</p>
    </div>

    <label class="toggle"><input type="checkbox" class="f-advOn"> Допълнителни настройки</label>
    <div class="sub f-advBox">
      <p class="hint">Само ако е нужно — иначе се използват стандартните стойности.</p>
      <label>Челно лице (височина на канта)</label>
      <div class="row3">
        <div><span class="hint">Работен плот</span><select class="f-topEdge"><option value="20">20 мм</option><option value="30" selected>30 мм</option><option value="40">40 мм</option><option value="50">50 мм</option><option value="60">60 мм</option></select></div>
        <div class="f-advBase"><span class="hint">Долен плот</span><select class="f-baseEdge"><option value="20" selected>20 мм</option><option value="30">30 мм</option><option value="40">40 мм</option><option value="50">50 мм</option><option value="60">60 мм</option></select></div>
        <div class="f-advMid"><span class="hint">Втори междинен плот</span><select class="f-midEdge"><option value="20" selected>20 мм</option><option value="30">30 мм</option><option value="40">40 мм</option><option value="50">50 мм</option><option value="60">60 мм</option></select></div>
      </div>
      <label>Сгъвка отдолу навътре <span class="hint">(мм, от 12 до 30)</span></label>
      <div class="row3">
        <div><span class="hint">Работен плот</span><input type="number" class="f-topRet" value="12" min="12" max="30" step="1"></div>
        <div class="f-advBase"><span class="hint">Долен плот</span><input type="number" class="f-baseRet" value="12" min="12" max="30" step="1"></div>
        <div class="f-advMid"><span class="hint">Втори междинен плот</span><input type="number" class="f-midRet" value="12" min="12" max="30" step="1"></div>
      </div>
      <label>Разстояние от предните до задните крака <span class="hint">(мм, външно; празно = стандартно)</span></label>
      <input type="number" class="f-legSpan" min="100" max="1200" step="1">
      <label>Отстояние на краката от ръба отстрани <span class="hint">(мм, до външната страна на крака; празно = стандартно)</span></label>
      <div class="row">
        <div><span class="hint">От левия ръб</span><input type="number" class="f-sideL" min="1" max="1000" step="0.5"></div>
        <div><span class="hint">От десния ръб</span><input type="number" class="f-sideR" min="1" max="1000" step="0.5"></div>
      </div>
      <p class="hint f-spanInfo"></p>
      <label>Височина на всеки крак <span class="hint">(мм, ако крак стъпва на нещо; празно = стандартно; ляво/дясно гледано отпред)</span></label>
      <div class="row">
        <div><span class="hint">Преден ляв</span><input type="number" class="f-legFL" min="50" step="0.5"></div>
        <div><span class="hint">Преден десен</span><input type="number" class="f-legFR" min="50" step="0.5"></div>
        <div><span class="hint">Заден ляв</span><input type="number" class="f-legBL" min="50" step="0.5"></div>
        <div><span class="hint">Заден десен</span><input type="number" class="f-legBR" min="50" step="0.5"></div>
      </div>
      <p class="hint f-legInfo"></p>
    </div>

    <label>Бележки <span class="hint">(по избор)</span></label>
    <textarea class="f-notes" placeholder="напр. отвор за мивка, усилена конструкция, инокс 304..."></textarea>

    <div class="row">
      <div>
        <label>Дебелина на ламарината</label>
        <p class="info">Ламарината е с дебелина <b>1.5 мм</b>.</p>
      </div>
      <div>
        <label>Размер на профила на крака</label>
        <p class="info">Профилът на краката е <b>30 × 30 мм</b>.</p>
      </div>
    </div>
    </div>
    <div class="f-cstandBox" hidden>
      <h3>Стойка за конвектомат</h3>
      <p class="info">Размер <b>840 × 700 мм</b> (дължина × дълбочина).</p>
      <label>Височина</label>
      <select class="f-csHsel"><option value="550" selected>550 мм</option><option value="650">650 мм</option><option value="750">750 мм</option><option value="custom">друга височина</option></select>
      <div class="f-csHbox"><label>Височина <span class="hint">(мм, 400–1000)</span></label>
        <input type="number" class="f-csH" value="550" min="400" max="1000" step="10"></div>
      <div class="f-csSideBox"><label>Отделението за тави GN 1/1 е</label>
        <select class="f-csSide"><option value="left">отляво (гледано отпред)</option><option value="right">отдясно (гледано отпред)</option></select></div>
      <p class="info f-csInfo"></p>
      <label>Брой</label>
      <input type="number" class="f-csQty" value="1" min="1" max="20" step="1">
    </div>
    <div class="f-sgBox" hidden>
      <h3>Стойка за конвектомат с GN</h3>
      <p class="info">Размер <b>900 × 700 мм</b> (дължина × дълбочина) · стелаж за тави GN 1/1 · спънки отдолу от всяка страна.</p>
      <label>Височина</label>
      <select class="f-sgHsel"><option value="550" selected>550 мм</option><option value="650">650 мм</option><option value="750">750 мм</option><option value="custom">друга височина</option></select>
      <div class="f-sgHbox"><label>Височина <span class="hint">(мм, 500–1000)</span></label>
        <input type="number" class="f-sgH" value="550" min="500" max="1000" step="10"></div>
      <label class="toggle"><input type="checkbox" class="f-sgBase"> Долен плот до стелажа за GN <span class="hint">(+50 €; рамката отдолу там отпада — плотът държи краката)</span></label>
      <div class="sub f-sgBaseBox"><label>Височина на долния плот <span class="hint">(мм от пода)</span></label>
        <input type="number" class="f-sgBaseH" value="300" min="170" max="800" step="10">
        <label class="toggle"><input type="checkbox" class="f-sgMid"> Втори плот над него <span class="hint">(+50 €, по средата до горния плот)</span></label></div>
      <p class="info f-sgInfo"></p>
    </div>
    <div class="f-shelvBox" hidden>
      <h3 class="f-svTitle">Размери</h3>
      <div class="row">
        <div><label>Дължина <span class="hint">(мм)</span></label><input type="number" class="f-svL" value="2360" min="800" max="3000" step="10"></div>
        <div><label>Дълбочина <span class="hint">(мм)</span></label><input type="number" class="f-svD" value="550" min="300" max="900" step="10"></div>
      </div>
      <div class="row f-svWallRow" hidden>
        <div><label>Борд отзад <span class="hint">(мм, височина)</span></label><input type="number" class="f-svSplash" value="40" min="20" max="300" step="5"></div>
        <div><label>Кант отпред <span class="hint">(мм, поне 32)</span></label><input type="number" class="f-svEdge" value="40" min="32" max="100" step="1"></div>
      </div>
      <div class="f-svHrow"><label>Височина <span class="hint">(мм)</span></label>
      <input type="number" class="f-svH" value="1800" min="600" max="2200" step="10"></div>
      <label class="f-svNlbl">Брой рафтове</label>
      <select class="f-svN"><option value="" selected>Автоматично — по височината</option><option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="4">4</option><option value="5">5</option><option value="6">6</option><option value="7">7</option><option value="8">8</option></select>
      <div class="f-svAdvBox" hidden>
        <label class="toggle"><input type="checkbox" class="f-svAdv"> Допълнителни настройки — височини между рафтовете</label>
        <div class="row3 f-svGaps" hidden></div>
      </div>
      <p class="info f-svInfo"></p>
      <p class="hint f-svBest"></p>
      <label>Брой</label>
      <input type="number" class="f-svQty" value="1" min="1" max="50" step="1">
    </div>
    <div class="f-cabBox" hidden>
      <h3>Шкаф</h3>
      <div class="row3">
        <div><label>Дължина <span class="hint">(мм)</span></label><input type="number" class="f-cbL" value="930" min="400" max="2000" step="10"></div>
        <div><label>Дълбочина <span class="hint">(мм)</span></label><input type="number" class="f-cbD" value="700" min="350" max="900" step="10"></div>
        <div><label>Височина <span class="hint">(мм)</span></label><input type="number" class="f-cbH" value="880" min="500" max="1100" step="10"></div>
      </div>
      <label>Капаци <span class="hint">(отметнете страните, които да са затворени)</span></label>
      <div class="cbWalls">
        <label class="toggle"><input type="checkbox" class="f-cbW" data-w="back" checked> Задна</label>
        <label class="toggle"><input type="checkbox" class="f-cbW" data-w="left"> Лява</label>
        <label class="toggle"><input type="checkbox" class="f-cbW" data-w="right"> Дясна</label>
        <label class="toggle"><input type="checkbox" class="f-cbW" data-w="front"> Предна</label>
      </div>
      <label>Рафтове <span class="hint">(долният е винаги)</span></label>
      <select class="f-cbSh"><option value="0">1 рафт — само долният</option><option value="1" selected>2 рафта — долен и среден</option><option value="2">3 рафта — долен и 2 средни</option></select>
      <p class="info f-cbInfo"></p>
      <label>Брой</label>
      <input type="number" class="f-cbQty" value="1" min="1" max="50" step="1">
    </div>
    <div class="f-rackBox" hidden>
      <h3>Стойка за тави</h3>
      <p class="info f-rackInfo"></p>
      <label>Брой</label>
      <input type="number" class="f-rackQty" value="1" min="1" max="50" step="1">
    </div>
    <div class="buyBox f-buy" hidden>
      <div><span class="buyAmt f-buyAmt"></span><span class="hint f-buyNote"></span></div>
      <button class="btn btn-cart f-addCart" type="button" hidden>Добави в количката</button>
    </div>
    </div>
  `;

  /* ---------- шаблони: често поръчвани маси (размерите са само начални — клиентът ги сменя) ---------- */
  // cat: категорията в каталога (редът: маси, стойки за конвектомат, стелажи и надстройки, други); шкафът и стойката с 1 отделение са махнати от каталога (остават в админа)
  const CATS = [["tables", "Маси"], ["conv", "Стойки за конвектомат"], ["shelves", "Стелажи и надстройки"], ["other", "Стойки и колички"]];
  const TEMPLATES = [
    // hide: опциите, които нямат смисъл за този вид (6 крака, стелаж GN)
    { id:"work",    cat:"tables", name:"Работна маса",               desc:"Плот и долен плот за съхранение",              v:{ L:800, D:600 }, hide:["legs6", "gn"] },
    { id:"wall",    cat:"tables", name:"Маса до стена с борд",       desc:"Заден борд до стената и долен плот",           v:{ L:1800, D:700, splashOn:true }, hide:["legs6", "gn"] },
    { id:"two",     cat:"tables", name:"Маса с два долни плота",     desc:"Долен и междинен плот — повече място",          v:{ L:1200, D:600, midOn:true }, hide:["legs6", "gn"] },
    { id:"six",     cat:"tables", name:"Маса с 6 крака",             desc:"Дълга маса, долен плот в едната част",          v:{ L:2000, D:700, splashOn:true, legs6:true }, hide:["legs6", "gn"] },
    { id:"sink",    cat:"tables", name:"Мивка с удължение",          desc:"Готова мивка с корито и борд, масичка отстрани", v:{ sink:"left", sinkExt:400, sinkExtSide:"right", L:1600, D:650, splashOn:true, hemDir:"none" }, hide:["legs6", "gn"] },
    { id:"cstand2", cat:"conv",   name:"Стойка за конвектомат — 2 отделения", desc:"Плот отгоре, нива за тави GN 1/1 от двете страни", cstand:{ sections:2 }, v:{} },
    { id:"standgn", cat:"conv",   name:"Стойка за конвектомат с GN", desc:"Нива за тави GN 1/1 от едната страна — 1 или 2 плота по избор", v:{ L:900, D:700, H:550, gn:true, baseOn:false, railAll:true }, sg:true },   // като продукт: само височина + долен плот
    { id:"gn",      cat:"conv",   name:"Количка за ГН с работен плот", desc:"Нива за тави GN 1/1 между краката, плот отгоре", v:{ L:451, D:590, baseOn:false, gn:true, legBack:23 } },   // стандарт: краката — на 23 мм от ръба (зад сгъвката 20) от всички страни, 345 светло за GN, тавата 530 се събира
    { id:"shelv",   cat:"shelves", name:"Стелаж",                    desc:"Рафтове от инокс, 6 крака — за склад и хладилна камера", shelv:true, v:{} },
    { id:"over",    cat:"shelves", name:"Надстройка за маса",        desc:"Рафтове над работната маса — 4 крака, стъпва на плота", shelv:true, over:true, v:{} },
    { id:"wshelf",  cat:"shelves", name:"Стенен рафт",               desc:"Монтира се на стената — конзоли от профил 30×30, борд отзад", shelv:true, wall:true, v:{} },
    { id:"rack",    cat:"other",  name:"Стойка за тави за миялна",   desc:"Тавите на миялната машина стоят на ръб между праговете", rack:true, v:{} },
  ];
  const OVER_STD = { kind:"over", L:1200, D:200, H:300, n:2, gaps:"" };   // надстройка за маса — примерните размери
  const WALL_STD = { kind:"wall", L:1000, D:300, splash:40, edge:40 };     // стенен рафт — примерните размери (кантът отпред — поне 32)
  const TPL_BASE = { L:1200, D:600, H:850, splashOn:false, baseOn:true, midOn:false, legs6:false, gn:false, legBack:70, baseH:150 };
  // малка картинка на шаблона — само масата, без размери
  function tplPicture(svg, tp){
    if(tp.rack){ rackInto(svg, RACK_STD, { noDims:true }); return; }
    if(tp.cstand){ svgInto(svg, cstandSvg(Object.assign({}, CSTAND_STD, tp.cstand), { noDims:true })); return; }
    if(tp.shelv){ svgInto(svg, shelvSvg(Object.assign({}, SHELV_STD, tp.over ? OVER_STD : tp.wall ? WALL_STD : {}), { noDims:true })); return; }
    if(tp.cab){ svgInto(svg, cabSvg(CAB_STD, { noDims:true })); return; }
    const v = Object.assign({ splashH:100, hemDir:"wall", hem:20, legProfile:30, notes:"", shelfSide:"left", bayL:0, rails:false, railH:0, noDims:true }, TPL_BASE, tp.v);
    v.mid2H = Math.round((v.baseH + Math.max(0, v.H - 40)) / 2);
    if(has6(v)) v.legs6 = true;
    drawBlueprint(v, svg, PRICE);
  }
  // стойката за тави — в същото <svg> като чертежа на масата (свой viewBox)
  function svgInto(el, s){
    const vb = (s.match(/viewBox="([^"]+)"/) || [])[1];
    if(vb) el.setAttribute("viewBox", vb); el.innerHTML = s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  }
  function rackInto(el, p, opt){ svgInto(el, rackSvg(p, opt)); }
  const isTableCard = t => !t.kind || t.kind === "table";
  const isSg = t => isTableCard(t) && !!(t.tpl && t.tpl.sg);   // „Стойка за конвектомат с GN“ — като продукт
  function applyTemplate(t, tp){
    t.editItem = null;   // нов избор — вече не редактираме продукт от количката
    t.kind = tp && tp.rack ? "rack" : tp && tp.cstand ? "cstand" : tp && tp.shelv ? "shelv" : tp && tp.cab ? "cab" : "table";
    if(t.kind === "cab"){ const q = s => t.card.querySelector(s); q('.f-cbL').value = CAB_STD.L; q('.f-cbD').value = CAB_STD.D; q('.f-cbH').value = CAB_STD.H; q('.f-cbQty').value = 1; q('.f-cbSh').value = "1";
      t.card.querySelectorAll('.f-cbW').forEach(c => c.checked = CAB_STD["w_" + c.dataset.w] === "yes");
      t.tpl = tp; t.picked = true; showTplState(t); renderAll(); q('.tplChosen').scrollIntoView({ behavior:"smooth", block:"start" }); return; }
    if(t.kind === "shelv"){ const q = s => t.card.querySelector(s), ov = !!tp.over, wl = !!tp.wall, d = ov ? OVER_STD : wl ? WALL_STD : SHELV_STD;
      [['.f-svL', ov ? [400, 2400] : wl ? [300, 2400] : [800, 3000]], ['.f-svD', ov ? [200, 800] : wl ? [150, 600] : [300, 900]], ['.f-svH', ov ? [150, 1000] : [600, 2200]]].forEach(([k, [a, b]]) => { q(k).min = a; q(k).max = b; });
      q('.f-svL').value = d.L; q('.f-svD').value = d.D; q('.f-svH').value = d.H || SHELV_STD.H; q('.f-svSplash').value = WALL_STD.splash; q('.f-svEdge').value = WALL_STD.edge; q('.f-svQty').value = 1; q('.f-svN').value = ov ? "2" : ""; q('.f-svAdv').checked = false; q('.f-svGaps').innerHTML = "";
      t.tpl = tp; t.picked = true; showTplState(t); renderAll(); q('.tplChosen').scrollIntoView({ behavior:"smooth", block:"start" }); return; }
    if(t.kind === "cstand"){ const q = s => t.card.querySelector(s); q('.f-csSide').value = "left"; q('.f-csQty').value = 1; q('.f-csHsel').value = "550";
      t.tpl = tp; t.picked = true; showTplState(t); renderAll(); q('.tplChosen').scrollIntoView({ behavior:"smooth", block:"start" }); return; }
    if(t.kind === "rack"){ t.card.querySelector('.f-rackQty').value = 1; t.tpl = tp; t.picked = true; showTplState(t); renderAll();
      t.card.querySelector('.tplChosen').scrollIntoView({ behavior:"smooth", block:"start" }); return; }
    const q = s => t.card.querySelector(s), v = Object.assign({}, TPL_BASE, tp ? tp.v : {});
    q('.f-L').value = v.L; q('.f-D').value = v.D; q('.f-H').value = v.H;
    q('.f-splashOn').checked = v.splashOn; q('.f-baseOn').checked = v.baseOn || v.midOn; q('.f-midOn').checked = v.midOn;
    q('.f-legs6').checked = v.legs6; q('.f-gn').checked = v.gn; q('.f-legBack').value = v.legBack; q('.f-splashBack').value = PRICE.backMin; q('.f-baseH').value = v.baseH;
    q('.f-advOn').checked = false; q('.f-bayL').value = ""; q('.f-gnLevels').value = ""; q('.f-gnPitch').value = 120;
    t.isSink = !!v.sink;   // мивка: готов модул + удължение (полетата — в .f-sinkBox)
    if(v.sink){ q('.f-sinkBowl').value = v.sink; q('.f-sinkExt').value = v.sinkExt; q('.f-sinkExtSide').value = v.sinkExtSide; }
    if(tp && tp.sg){ q('.f-sgHsel').value = String(v.H); q('.f-sgH').value = v.H; q('.f-sgBase').checked = !!v.baseOn; q('.f-sgMid').checked = false; q('.f-sgBaseH').value = 300; }
    t.tpl = tp || null; t.picked = true;
    if(v.gn){ const mn = gnMins(readTable(t)); if(+q('.f-D').value < mn.D) q('.f-D').value = mn.D; }
    showTplState(t); renderAll();
    t.card.querySelector('.tplChosen').scrollIntoView({ behavior:"smooth", block:"start" });
  }
  function showTplState(t){
    const q = s => t.card.querySelector(s);
    q('.tplBox').hidden = !!t.picked; q('.tplChosen').hidden = !t.picked; q('.tblBody').hidden = !t.picked; t.card.classList.toggle('isPicker', !t.picked);
    q('.tplName').textContent = t.tpl ? t.tpl.name : "по ваш избор";
  }
  // фиксирана цена на продукта (стандартната стойка с 2 отделения) — показва се още на картинката
  const tpFixedPrice = tp => { if(tp && tp.rack) return rackFixed(RACK_STD) || 0; if(tp && tp.sg) return sgFixed(Object.assign({}, TPL_BASE, tp.v)) || 0; if(!tp || !tp.cstand) return 0; const c = cstandClient(Object.assign({}, CSTAND_STD, tp.cstand)); return c.fixed ? c.client : 0; };
  // цената и размерът на шаблона с примерните размери — същото изчисление като в страницата на продукта (карта извън страницата)
  let previewT = null; const tpPrevCache = {};
  function tpPreview(tp){
    if(tpPrevCache[tp.id]) return tpPrevCache[tp.id];
    const card = document.createElement('div'); card.className = 'card tableCard'; card.innerHTML = TPL; const t = { card }; let r = { price:0, dims:"" };
    previewT = t;
    try{ applyTemplate(t, tp); renderAll();
      const v = t.vals || {}; if(v.L && v.D && v.H) r.dims = v.L + " × " + v.D + " × " + v.H + " мм";
      if(!(t.problems && t.problems.length)){ const p = priceFor(itemOrderOf(kindOf(t), snapOf(t), 1)); r.price = p ? p.total : 0; } }
    catch(e){} finally{ previewT = null; }
    return (tpPrevCache[tp.id] = r);
  }
  const CAT_INFO = {   // иконка и кратко описание на категорията
    tables:{ sub:"Работни, до стена, с 6 крака, с мивка", ico:'<path d="M3 8h18M5 8v11M19 8v11M5 14h14"/>' },
    conv:{ sub:"Стойки с тави GN 1/1 и тясна маса със стелаж GN", ico:'<rect x="4" y="3" width="16" height="9" rx="1.5"/><path d="M7 12v9M17 12v9M7 15h10M7 18h10"/>' },
    shelves:{ sub:"Стелажи за склад и надстройки за маса", ico:'<path d="M5 3v18M19 3v18M5 6h14M5 11h14M5 16h14"/>' },
    other:{ sub:"Стойки за тави и други", ico:'<path d="M4 18l8-12 8 12M7 14h10"/><circle cx="7" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>' },
  };
  const icoSvg = p => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  function buildPicker(t){
    const grid = t.card.querySelector('.tplGrid');
    const cardHtml = tp => { const fx = tpFixedPrice(tp), pv = fx ? tpPreview(tp) : { price:0, dims:"" };   // размер и цена — само на продуктите с фиксирана цена (другите се настройват — да не се приемат за стандарт)
      return '<button type="button" class="tplCard" data-tpl="' + tp.id + '"><span class="tplPicWrap"><svg class="tplPic" viewBox="0 0 560 420" xmlns="http://www.w3.org/2000/svg"></svg>' + (fx ? '<span class="tplBadge">Фиксирана цена</span>' : '') + '</span>' +
        '<span class="tplBody"><b>' + esc(tp.name) + '</b><span class="tplDesc">' + esc(tp.desc) + '</span>' + (pv.dims ? '<span class="tplDims">' + icoSvg('<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>') + esc(pv.dims) + '</span>' : '') +
        '<span class="tplFoot">' + (pv.price ? '<span class="tplPrice">' + esc(fmtMoney(pv.price)) + '</span>' : '<span class="tplCfg">Размер по ваш избор</span>') + '<span class="tplGo">' + icoSvg('<path d="M9 5l7 7-7 7"/>') + '</span></span></span></button>'; };
    const free = '<button type="button" class="tplCard tplFree" data-tpl=""><span class="tplPlus">+</span><b>Започни от нулата</b><span class="tplDesc">Обикновена маса — всички размери и опции по ваш избор</span></button>';
    grid.innerHTML = CATS.map(([c, nm]) => { const l = TEMPLATES.filter(tp => tp.cat === c); if(!l.length) return ""; const ci = CAT_INFO[c] || {}, n = l.length + (c === "tables" ? 1 : 0);
      return '<section class="tplCat" id="cat-' + c + '" data-cat="' + c + '"><div class="tplCatHead"><span class="tplCatIco">' + icoSvg(ci.ico || "") + '</span><div class="tplCatTxt"><h3 class="tplCatName">' + esc(nm) + '</h3><span class="tplCatSub">' + esc(ci.sub || "") + '</span></div>' +
        '<span class="tplCatNav"><button type="button" class="tplArr" data-dir="-1" aria-label="Назад">' + icoSvg('<path d="M15 5l-7 7 7 7"/>') + '</button><button type="button" class="tplArr" data-dir="1" aria-label="Напред">' + icoSvg('<path d="M9 5l7 7-7 7"/>') + '</button></span></div>' +
        '<div class="tplRow">' + l.map(cardHtml).join("") + (c === "tables" ? free : "") + '</div>' + (n > 1 ? '<div class="tplSwipe">' + n + ' модела · плъзнете настрани →</div>' : '') + '</section>'; }).join("");
    grid.querySelectorAll('.tplArr').forEach(b => b.addEventListener('click', () => { const row = b.closest('.tplCat').querySelector('.tplRow'); row.scrollBy({ left:+b.dataset.dir * row.clientWidth * 0.8, behavior:"smooth" }); }));
    { const nav = t.card.querySelector('.tplCats'); if(nav){ nav.innerHTML = CATS.filter(([c]) => TEMPLATES.some(tp => tp.cat === c)).map(([c, nm]) => '<button type="button" class="tplChip" data-go="' + c + '">' + icoSvg((CAT_INFO[c] || {}).ico || "") + esc(nm) + '</button>').join("");
      nav.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => { const sec = grid.querySelector('[data-cat="' + b.dataset.go + '"]'); if(sec) sec.scrollIntoView({ behavior:"smooth", block:"start" }); })); } }
    grid.querySelectorAll('.tplCard[data-tpl]').forEach(btn => {
      const tp = TEMPLATES.find(x => x.id === btn.dataset.tpl);
      if(tp) tplPicture(btn.querySelector('svg'), tp);
      btn.addEventListener('click', () => { applyTemplate(t, tp || null); if(SHOP){ t.wasPicked = true; navTo("produkt"); } });   // магазин: страницата на продукта (за „назад“)
    });
  }

  function createTable(){
    seq++;
    const card = document.createElement('div');
    card.className = 'card tableCard';
    card.innerHTML = TPL;
    $("tables").appendChild(card);
    const t = { card };
    const midCb = card.querySelector('.f-midOn'), baseCb = card.querySelector('.f-baseOn');
    // registered before the render listeners so they run first
    midCb.addEventListener('input', ()=>{ if(midCb.checked) baseCb.checked = true; });
    baseCb.addEventListener('input', ()=>{ if(!baseCb.checked) midCb.checked = false; });
    card.querySelectorAll('input[type=number]').forEach(inp => inp.addEventListener('change', () => {   // при излизане от полето — в границите му
      if(inp.value === "") return;
      const v = +inp.value, mn = inp.min !== "" ? +inp.min : -Infinity, mx = inp.max !== "" ? +inp.max : Infinity;
      if(!isFinite(v)) { inp.value = ""; return; }
      if(v < mn) inp.value = mn; else if(v > mx) inp.value = mx;
    }));
    ['.f-D','.f-L'].forEach(sel => card.querySelector(sel).addEventListener('change', e => {   // GN: не по-малко от минимума
      if(!card.querySelector('.f-gn').checked) return;
      const mn = gnMins(readTable(t)), key = sel === '.f-D' ? 'D' : 'L';
      if((+e.target.value || 0) < mn[key]){ e.target.value = mn[key]; renderAll(); }
    }));
    card.querySelector('.f-gn').addEventListener('change', e => { if(!e.target.checked) return;   // при включване — направо до минимума
      const v = readTable(t), mn = gnMins(v);
      if(v.D < mn.D) card.querySelector('.f-D').value = mn.D; if(v.L < mn.L) card.querySelector('.f-L').value = mn.L; });
    card.querySelectorAll('input,textarea,select').forEach(el=>{
      el.addEventListener('input', renderAll);
      el.addEventListener('change', renderAll);
    });
    card.querySelector('.rm').addEventListener('click', ()=>{
      const i = tables.indexOf(t);
      if(i>=0) tables.splice(i,1);
      card.remove();
      renderAll();
    });
    card.querySelector('.f-addCart').addEventListener('click', () => addToCart(t));
    // шаблони: избор на вида, после нагласяне на размерите
    buildPicker(t);
    card.querySelector('.tplChange').addEventListener('click', () => { if(SHOP){ navBack(); return; } t.picked = false; showTplState(t); card.scrollIntoView({ behavior:"smooth", block:"start" }); });
    showTplState(t);
    tables.push(t);
    renderAll();
    return t;
  }

  // най-малката дълбочина и дължина за стелаж GN 1/1: 530 мм тава между предните и задните крака; 345 мм светло
  function gnMins(v){
    const g = tableGeo(v, PRICE), prof = g.prof;
    const D = Math.ceil((v.D + (530 - g.gnRoom)) / 10) * 10;                      // тавата 530 — от предния ръб до задните крака
    let L = 345 + 2 * prof + PRICE.shelfGapW;                                      // най-тясната: краката — зад сгъвката (23 мм от ръба), като стандарта на количката за ГН
    if(has6(v)) for(let x = 600; x <= 2400; x += 10){ if(tableGeo(Object.assign({}, v, { L:x }), PRICE).gnOk){ L = x; break; } }   // 6 крака: стелажът и долният плот да се съберат
    return { D:Math.max(D, 200), L, narrowMax:345 + 2 * prof + 180 - 1 };
  }

  // какво прави масата невъзможна за изработка — показва се в червено вместо цена; PDF не се праща
  const LIMITS = { L:[300, 2400], D:[300, 1200], H:[400, 1200] };
  function tableProblems(v){
    const out = [], g = tableGeo(v, PRICE), r = x => Math.round(x * 10) / 10;
    const lim = (k, name) => { const [a, b] = LIMITS[k]; if(!(v[k] >= a && v[k] <= b)) out.push(name + " трябва да е от " + a + " до " + b + " мм (сега " + (v[k] || 0) + ")."); };
    lim("L", "Дължината"); lim("D", "Дълбочината"); lim("H", "Височината");
    if(v.sink && v.sinkExtRaw > 0 && v.sinkExtRaw < 100) out.push("Удължението е поне 100 мм (или 0 — без удължение).");
    if(v.sink && v.sinkExtRaw > 1200) out.push("Удължението е най-много 1200 мм (масата — до 2,4 м).");
    if(out.length) return out;                                        // без смислени размери другото няма значение
    const types = PRICE.sheets.map(([W, H]) => [Math.max(W, H), Math.min(W, H)]);
    if(pBlanks(v).some(([w, h]) => !types.some(([W, H]) => (Math.max(w, h) <= W && Math.min(w, h) <= H))))
      out.push("Плотът е по-голям от листа ламарина (най-много 2500 × 1250 мм заедно с кантовете и борда) — намалете размерите или борда.");
    if(g.span < 200) out.push("Между предните и задните крака остават само " + r(g.span) + " мм — намалете отстоянието на задните крака или увеличете дълбочината.");
    if(g.full < 2 * g.prof + 100) out.push("Между левите и десните крака остават само " + r(g.full - 2 * g.prof) + " мм — намалете отстоянието на краката отстрани.");
    if(g.legs6 && (g.shL < 2 * g.prof + 100 || g.full - g.shL - g.prof < 50)) out.push("Масата е твърде къса за 6 крака — удължете я или махнете средните крака.");
    const topU = v.H - g.eT, upper = v.midOn ? v.mid2H : v.baseOn ? v.baseH : 0;
    if((v.baseOn || v.midOn) && upper > topU - 100) out.push("Долният плот (на " + upper + " мм) е твърде близо до работния плот — трябва да е поне 100 мм под канта му (до " + Math.floor(topU - 100) + " мм).");
    if(g.legs.some(l => !(l > 0)) || g.legAuto <= 0) out.push("Краката излизат с нулева дължина — увеличете височината.");
    if(v.gn && (!g.gnOk || !g.gnLevels)) out.push(!g.gnLevels && g.gnOk ? "Няма място за нито едно ниво на стелажа за GN — увеличете височината или свалете долния плот."
      : "Стелажът за GN не се събира — " + (g.legs6 ? "удължете масата." : "светлото между краката трябва да е 345 мм."));
    if(g.railAll && v.baseOn && v.baseH < g.railH + g.prof + g.eB + 10) out.push("Долният плот трябва да е поне на " + Math.ceil(g.railH + g.prof + g.eB + 10) + " мм от пода — над спънките.");
    if(v.gn){ const mn = gnMins(v); if(v.L < mn.L) out.push("За стелаж GN 1/1 дължината е поне " + mn.L + " мм."); }
    if(v.gn && g.gnRoom < 530) out.push("Масата е плитка за GN 1/1 (530 мм) — увеличете дълбочината до поне " + gnMins(v).D + " мм.");
    return out;
  }

  /* ---------- read a table's values ---------- */
  function readTable(t){
    const q = s => t.card.querySelector(s);
    const H = +q('.f-H').value||0;
    const baseH = +q('.f-baseH').value||0;
    const topUnder = Math.max(0, H-40);
    const mid2H = Math.round((baseH + topUnder)/2);
    const v = {
      L:+q('.f-L').value||0, D:+q('.f-D').value||0, H,
      splashOn:q('.f-splashOn').checked, splashH:+q('.f-splashH').value||0,
      hemDir:q('.f-hemDir').value, hem:q('.f-hemDir').value==="none" ? 0 : Math.min(60, Math.max(10, Math.round(+q('.f-hem').value||20))),
      legBack:Math.max(PRICE.backMin, +q('.f-legBack').value||0),   // минимум 50 мм от задния ръб
      splashBack:Math.max(PRICE.backMin, Math.min(400, +q('.f-splashBack').value||0)),   // с борд — също мин. 50 мм
      baseOn:q('.f-baseOn').checked, baseH,
      midOn:q('.f-midOn').checked, mid2H,
      notes:q('.f-notes').value.trim(),
      legProfile:30, frame:false,   // рамка: само от админа (стандартът е с омеги — виж isFrame)
      legs6:q('.f-legs6').checked, shelfSide:q('.f-shelfSide').value === "right" ? "right" : "left", bayL:0,
      rails:q('.f-legs6').checked && q('.f-rails').checked, railH:0,
      gn:q('.f-gn').checked, gnLevels:0, gnPitch:0, gnSide:q('.f-gnSide').value === "right" ? "right" : "left",
      railAll:!!(t.tpl && t.tpl.v && t.tpl.v.railAll)   // спънки от всяка страна отдолу (стойката с GN)
    };
    if(v.gn && !has6(v)) v.legBack = Math.max(tableGeo(v, PRICE).minBack, +q('.f-legBack').value || 0);   // количката за ГН: отзад може и под 50 мм (стандартно 23 — колкото отпред)
    if(t.isSink){   // мивка: модулът е 1200 × 650 с борд 100; от нас — краката, долният плот и удължението
      const ext = Math.round(+q('.f-sinkExt').value || 0);
      Object.assign(v, { sink:q('.f-sinkBowl').value === "right" ? "right" : "left", sinkExt:Math.max(0, Math.min(1200, ext)), sinkExtRaw:ext,
        sinkExtSide:q('.f-sinkExtSide').value === "left" ? "left" : "right", D:PRICE.sinkD, splashOn:true, splashH:PRICE.sinkSplash, hemDir:"wall", hem:PRICE.sinkHem,
        midOn:false, legs6:false, gn:false, rails:false });
      v.L = PRICE.sinkL + v.sinkExt;
      if(!v.baseOn) v.railH = tableGeo(Object.assign({}, v, { railH:+q('.f-sinkRailH').value || 150 }), PRICE).railH;   // без долен плот — рамка 30×30 долу
    }
    if(has6(v)){ v.legs6 = true; v.rails = q('.f-rails').checked; }   // GN на по-широка маса → винаги 6 крака
    if(v.gn){ v.rails = true; }                                        // GN → задължителна рамка долу (на 150 мм)
    if(v.gn){ v.gnPitch = Math.min(400, Math.max(40, Math.round(+q('.f-gnPitch').value || 120))); if(v.gnPitch === 120) v.gnPitch = 0;
      const lv = Math.round(+q('.f-gnLevels').value || 0); if(lv > 0) v.gnLevels = lv; }
    if(v.rails && !v.gn) v.railH = tableGeo(Object.assign({}, v, { railH:+q('.f-railH').value || 100 }), PRICE).railH;
    if(v.legs6){   // разстоянието до средните крака — в границите, които стават; стандартното се пази като 0
      const g = tableGeo(v, PRICE), x = +q('.f-bayL').value || 0;
      if(x){ v.bayL = Math.round(tableGeo(Object.assign({}, v, { bayL:x }), PRICE).shL * 10) / 10; if(v.bayL === g.shL) v.bayL = 0; }
    }
    readAdvanced(t, v);
    return v;
  }
  // the advanced settings; everything 0 = the standard value. Values are clamped to what can be built.
  function readAdvanced(t, v){
    const q = s => t.card.querySelector(s), n = s => +q(s).value || 0;
    const ret = x => Math.min(30, Math.max(12, Math.round(x || 12)));
    v.advOn = q('.f-advOn').checked;
    ["topEdge","baseEdge","midEdge","topRet","baseRet","midRet","legSpan","sideL","sideR"].concat(LEG_KEYS).forEach(k => v[k] = 0);
    if(v.advOn){
      v.topEdge = n('.f-topEdge'); v.baseEdge = n('.f-baseEdge'); v.midEdge = n('.f-midEdge');
      if(!isFrame(v)){ v.topRet = ret(n('.f-topRet')); v.baseRet = ret(n('.f-baseRet')); v.midRet = ret(n('.f-midRet')); }   // тави: без сгъвка навътре
      const g0 = tableGeo(v, PRICE);                       // with the standard leg positions
      v.legBack = Math.max(g0.minBack, v.legBack);         // back legs stay behind the top's return
      const auto = tableGeo(v, PRICE);
      const maxSpan = auto.Dp - auto.front - auto.minBack, sp = n('.f-legSpan');
      if(sp) v.legSpan = Math.round(Math.min(maxSpan, Math.max(100, sp)) * 10) / 10;
      ["sideL","sideR"].forEach(k => { const x = n('.f-' + k);   // отстояние отляво / отдясно: остават поне 300 мм между краката
        if(x) v[k] = Math.round(Math.min(Math.max(1, (v.L - 300) / 2), Math.max(1, x)) * 10) / 10;
        if(v[k] === auto.sideStd) v[k] = 0; });
      LEG_KEYS.forEach(k => { const x = n('.f-' + k);
        if(x) v[k] = Math.round(Math.min(auto.legAuto, Math.max(50, x)) * 10) / 10;
        if(v[k] === auto.legAuto) v[k] = 0; });
    }
    return v;
  }
  function tableSpecAdvanced(v){
    if(!v.advOn) return "";
    const g = tableGeo(v, PRICE);
    let s = "Челно лице: работен плот "+g.eT+" мм"+(v.baseOn?", долен плот "+g.eB+" мм":"")+(v.midOn?", втори междинен плот "+g.eM+" мм":"")+"\n";
    s += "Сгъвка навътре: работен плот "+g.rT+" мм"+(g.hS?" + подгъвка "+g.hS+" мм":"")+(g.hF&&(g.rF!==g.rT||g.hF!==g.hS)?" (отпред "+g.rF+" мм + подгъвка "+g.hF+" мм)":"")+(v.baseOn?", долен плот "+g.rB+" мм"+(g.hB?" + "+g.hB+" мм":""):"")+(v.midOn?", втори междинен плот "+g.rM+" мм"+(g.hM?" + "+g.hM+" мм":""):"")+"\n";
    if(v.legSpan) s += "Разстояние между предните и задните крака (външно): "+v.legSpan+" мм\n";
    if(v.sideL || v.sideR) s += "Краката от ръба: отляво "+g.sideL+" мм, отдясно "+g.sideR+" мм (външно)\n";
    const legs = LEG_KEYS.map((k,i) => v[k] ? LEG_NAMES[i]+" "+v[k]+" мм" : "").filter(Boolean);
    if(legs.length) s += "Височина на краката: "+legs.join(", ")+" (останалите "+g.legAuto+" мм)\n";
    return s;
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
      shapes.push({t:'cap',p:P(mx2,midY,d),txt:'втори плот',dx:6,dy:-8});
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

  /* ---------- per-table spec text ---------- */
  function tableSpec(v, n){
    let s="🔧 МАСА "+n+" — ИНОКС ПО РАЗМЕР\n──────────────\n";
    if(v.sink) s+="Вид:        мивка — готов модул "+PRICE.sinkL+" × "+PRICE.sinkD+" мм с борд, корито "+(v.sink==="right"?"вдясно":"вляво")+"\n"+
                  "Удължение:  "+(v.sinkExt ? v.sinkExt+" мм "+(v.sinkExtSide==="left"?"отляво":"отдясно")+" (заварено към мивката; общи крака и долен плот)" : "няма")+"\n"+
                  (v.baseOn ? "" : "Рамка долу: профил 30 × 30 отпред, отзад и отстрани, на "+v.railH+" мм от пода\n");
    s+="Дължина:    "+v.L+" мм\n";
    s+="Дълбочина:  "+v.D+" мм\n";
    s+="Височина:   "+v.H+" мм\n";
    s+="Дебелина ламарина: 1.5 мм\n";
    s+="Профил крак: 30 × 30 мм\n";
    s+="Борд:       "+(v.splashOn?"ДА ("+v.splashH+" мм)":"НЕ")+"\n";
    if(v.splashOn) s+="Подгъвка на борда: "+(v.hemDir==="wall" ? v.hem+" мм към стената (включена в дълбочината "+v.D+" мм; плот "+(v.D-v.hem)+" мм)"
                                          : v.hemDir==="front" ? v.hem+" мм напред" : "НЕ")+"\n";
    s+="Задни крака отстояние от ръба: "+(v.splashOn ? v.splashBack : v.legBack)+" мм\n";
    if(v.legs6){ const g = tableGeo(v, PRICE);
      s+="Крака:      6 (среден чифт на "+(Math.round(g.shL*10)/10)+" мм от "+(g.right?"десните":"левите")+" крака, външно)\n";
      if(v.rails && !v.gn) s+="Профили в празната част: отзад и отстрани, на "+v.railH+" мм от пода (отпред е отворено)\n";
      if(v.railAll) s+="Спънки:     отдолу от всяка страна, профил 30 × 30, на "+tableGeo(v, PRICE).railH+" мм от пода\n";
}
    { const g = tableGeo(v, PRICE); if(g.gnAngle) s+="Стелаж за GN 1/1: "+g.gnLevels+" нива през "+g.gnPitch+" мм, долу рамка от профил на "+(g.rails?g.railH:v.baseH)+" мм (345 мм светло"+(g.gnPosts.length?(v.legs6?", в празната част":", "+(g.gnLeft?"вляво":"вдясно")):", между краката")+")\n"; }
    s+="Долен плот: "+(v.baseOn?"ДА (на "+v.baseH+" мм от пода"+(v.legs6?", в "+(v.shelfSide==="right"?"дясната":"лявата")+" част":"")+")":"НЕ")+"\n";
    s+="Втори междинен плот: "+(v.midOn?"ДА (по средата между долния и работния плот, ≈ "+v.mid2H+" мм от пода)":"НЕ")+"\n";
    s+=tableSpecAdvanced(v);
    if(v.notes) s+="Бележки:    "+v.notes+"\n";
    return s;
  }

  // the advanced box: which plates are shown, standard values as hints, what the entered values mean
  function renderAdvanced(t, v){
    const q = s => t.card.querySelector(s);
    q('.f-advBox').style.display = v.advOn ? "block" : "none";
    t.card.querySelectorAll('.f-advBase').forEach(e => e.style.visibility = v.baseOn ? "visible" : "hidden");
    t.card.querySelectorAll('.f-advMid').forEach(e => e.style.visibility = v.midOn ? "visible" : "hidden");
    { const r = q('.f-topRet').closest('.row3'); if(r){ r.style.display = isFrame(v) ? "none" : ""; if(r.previousElementSibling) r.previousElementSibling.style.display = isFrame(v) ? "none" : ""; } }
    if(!v.advOn) return;
    const g = tableGeo(v, PRICE), auto = tableGeo(Object.assign({}, v, { legSpan:0 }), PRICE);
    q('.f-legSpan').placeholder = "стандартно " + Math.round(auto.span * 10) / 10;
    q('.f-spanInfo').textContent = v.legSpan
      ? "Задните крака ще са на " + Math.round(g.backOut * 10) / 10 + " мм от задния ръб" + (v.splashOn ? " (на борда)" : "") + "; долните плотове ще са дълбоки " + v.legSpan + " мм. Най-много " + Math.round((g.Dp - g.front - g.minBackP) * 10) / 10 + " мм."
      : "";
    LEG_KEYS.forEach(k => q('.f-' + k).placeholder = String(g.legAuto));
    q('.f-sideL').placeholder = q('.f-sideR').placeholder = "стандартно " + g.sideStd;
    const raised = LEG_KEYS.map((k, i) => v[k] ? LEG_NAMES[i] + ": " + v[k] + " мм — стъпва на " + Math.round((g.legAuto - v[k]) * 10) / 10 + " мм" : "").filter(Boolean);
    q('.f-legInfo').textContent = raised.length ? raised.join("; ") + ". Плотът остава хоризонтален на " + v.H + " мм." : "";
  }

  /* ---------- render everything ---------- */
  // стенен рафт: дължина, дълбочина, борд отзад (задължителен), кант отпред (поне 32 — да скрие профила 30×30 на конзолите), брой
  function renderWallShelf(t, i, q, num){
    q('.f-svWallRow').hidden = false; q('.f-svHrow').hidden = true; q('.f-svNlbl').hidden = true; q('.f-svN').hidden = true; q('.f-svAdvBox').hidden = true; q('.f-svBest').textContent = ""; q('.f-svNlbl').style.display = "none";
    const v = { kind:"wall", L:num('.f-svL', 300, 2400, 1000), D:num('.f-svD', 150, 600, 300), splash:num('.f-svSplash', 20, 300, 40), edge:num('.f-svEdge', 32, 100, 40), qty:num('.f-svQty', 1, 50, 1) };
    const pv = Object.assign({}, SHELV_STD, v), g = shelvGeo(pv); t.vals = v;
    svgInto(q('.draw'), shelvSvg(pv, { uid:"svc" + i }));
    q('.f-svInfo').textContent = "Рафт — тава от инокс 1.5 мм: кант " + g.e + " мм отпред, борд " + g.splash + " мм отзад, краищата отворени · " + g.nLegs + " конзоли „Г“ от профил 30×30 (" + rf(g.armH) + " мм под рафта + надолу по стената, общо " + g.D + " мм), монтират се на стената.";
    t.problems = g.ok ? [] : ["Рафтът не може да се направи с тези размери (дължина 300–2400, дълбочина 150–600 мм)."];
    { const box = q('.f-errors'); box.hidden = !t.problems.length; box.innerHTML = t.problems.length ? '<b>Рафтът не може да се направи така:</b><ul>' + t.problems.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' : ""; }
    t.specText = "🔧 СТЕНЕН РАФТ\n──────────────\nРазмер:     " + v.L + " × " + v.D + " мм\nБорд отзад: " + g.splash + " мм\nКант отпред: " + g.e + " мм\nКонзоли:    " + g.nLegs + " × „Г“ от профил 30 × 30\nБрой:       " + v.qty + "\n";
  }
  function renderAll(){
    const only = previewT;   // преглед за картата в каталога — само тази (извън страницата), без останалото
    if(only){}
    else if(SHOP){ const co = view === "checkout";   // магазин: продуктите (един конфигуратор) или поръчката (количката + данни + изпращане)
      $("tables").hidden = co; $("afterTables").hidden = !co; $("coCart").hidden = !co; $("backBtn").hidden = !(co || tables.some(t => t.picked)); $("addTable").style.display = "none"; $("calc").style.display = "none"; priceShown = co; }
    else {
      $("afterTables").hidden = !tables.some(t => t.picked);              // без избрана маса — нищо отдолу
      $("addTable").style.display = tables.some(t => !t.picked) ? "none" : ""; }
    (only ? [only] : tables).forEach((t,i)=>{
      const tn = tables.slice(0, i + 1).filter(isTableCard).length;   // номерът сред масите
      t.card.querySelector('.num').textContent = t.kind === "rack" ? "Стойка за тави" : t.kind === "cstand" ? "Стойка за конвектомат" : t.kind === "shelv" ? (t.tpl && t.tpl.over ? "Надстройка за маса" : t.tpl && t.tpl.wall ? "Стенен рафт" : "Стелаж") : t.kind === "cab" ? "Шкаф" : isSg(t) ? "Стойка за конвектомат с GN" : SHOP_MODE ? ((t.tpl && t.tpl.name) || "Маса") : "Маса "+tn;
      t.card.querySelector('.rm').style.display = tables.length>1 ? "inline-flex" : "none";
      { const rk = t.kind === "rack", cs = t.kind === "cstand", sv = t.kind === "shelv", cb = t.kind === "cab", sg = isSg(t); t.card.querySelector('.f-tableFields').hidden = rk || cs || sv || cb || sg; t.card.querySelector('.f-sgBox').hidden = !sg; t.card.querySelector('.f-rackBox').hidden = !rk;
        t.card.querySelector('.f-cstandBox').hidden = !cs; t.card.querySelector('.f-shelvBox').hidden = !sv; t.card.querySelector('.f-cabBox').hidden = !cb; }
      if(t.kind === "cab"){   // шкаф: 4 крака 30×30, плот, капаци по избор, долен и среден рафт
        const q = s => t.card.querySelector(s), num = (s, a, b, d) => Math.max(a, Math.min(b, Math.round(+q(s).value || d)));
        const v = { kind:"cab", L:num('.f-cbL', 400, 2000, 930), D:num('.f-cbD', 350, 900, 700), H:num('.f-cbH', 500, 1100, 880), shelves:Math.max(0, Math.min(2, +q('.f-cbSh').value || 0)), qty:num('.f-cbQty', 1, 50, 1) };
        t.card.querySelectorAll('.f-cbW').forEach(c => v["w_" + c.dataset.w] = c.checked ? "yes" : "no");
        const pv = Object.assign({}, CAB_STD, v), g = cabGeo(pv); t.vals = v;
        svgInto(q('.draw'), cabSvg(pv, { uid:"cbc" + i }));
        q('.f-cbInfo').textContent = "Шкаф — " + cabOpenTxt(g) + " · плот от инокс 1.5 мм · " + cabShelvesTxt(g) + " · 4 крака 30×30 с регулируеми крачета.";
        t.problems = g.ok ? [] : ["Шкафът не може да се направи с тези размери."];
        { const box = q('.f-errors'); box.hidden = !t.problems.length; box.innerHTML = t.problems.length ? '<b>Шкафът не може да се направи така:</b><ul>' + t.problems.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' : ""; }
        t.specText = "🗄 ШКАФ\n──────────────\nРазмер:     " + v.L + " × " + v.D + " × " + v.H + " мм\nКапаци:     " + (g.closed.length ? g.closed.map(f => CAB_FACE_TXT[f]).join(", ") : "няма") + "\nРафтове:    " + cabShelvesTxt(g) + "\nБрой:       " + v.qty + "\n";
        return;
      }
      if(t.kind === "shelv"){   // стелаж: 6 крака, рафтове от 2 половинки; най-долният на 450, най-горният на височината, другите по равно
        const q = s => t.card.querySelector(s), num = (s, a, b, d) => Math.max(a, Math.min(b, Math.round(+q(s).value || d)));
        const ov = !!(t.tpl && t.tpl.over), wl = !!(t.tpl && t.tpl.wall), nSel = +q('.f-svN').value || 0;
        if(wl) return renderWallShelf(t, i, q, num);   // стенен рафт — отделно (без височина и брой рафтове)
        q('.f-svWallRow').hidden = true; q('.f-svNlbl').style.display = ""; q('.f-svN').hidden = false;
        const v = ov ? { kind:"over", L:num('.f-svL', 400, 2400, 1200), D:num('.f-svD', 200, 800, 400), H:num('.f-svH', 150, 1000, 300), n:Math.max(1, Math.min(6, nSel || 2)), gaps:"", qty:num('.f-svQty', 1, 50, 1) }
                     : { kind:"shelv", L:num('.f-svL', 800, 3000, 2360), D:num('.f-svD', 300, 900, 550), H:num('.f-svH', 600, 2200, 1800), n:nSel, qty:num('.f-svQty', 1, 50, 1) };
        // надстройка: допълнителни настройки — височините между рафтовете (отдолу нагоре, първата — от масата); сборът им е височината
        const adv = ov && q('.f-svAdv').checked, gb = q('.f-svGaps');
        q('.f-svAdvBox').hidden = !ov; gb.hidden = !adv; q('.f-svHrow').hidden = adv;
        if(adv){ let ins = [...gb.querySelectorAll('input')];
          if(ins.length !== v.n){ const old = ins.map(x => +x.value || 0), eq = Math.round(v.H / v.n);
            gb.innerHTML = Array.from({ length:v.n }, (_, k) => '<div><label>' + (k ? k + 1 + "-ви рафт — от " + k + "-ви" : "1-ви рафт — от масата") + ' <span class="hint">(мм)</span></label><input type="number" class="f-svGap" min="60" max="800" step="10" value="' + (old[k] || eq) + '"></div>').join("");
            gb.querySelectorAll('input').forEach(el => { el.addEventListener('input', renderAll); el.addEventListener('change', renderAll); }); ins = [...gb.querySelectorAll('input')]; }
          const gs = ins.map(x => Math.max(60, Math.min(800, Math.round(+x.value || 0)))); v.gaps = gs.join(","); v.H = gs.reduce((a, b) => a + b, 0); q('.f-svH').value = v.H; }
        const pv = Object.assign({}, SHELV_STD, v), g = shelvGeo(pv), sh = shelvSheets(g.bw, g.bh, g.nBlanks); t.vals = v;
        q('.f-svNlbl').textContent = ov ? "Брой нива (рафтове)" : "Брой рафтове";
        q('.f-svN').querySelector('option[value=""]').hidden = ov;
        svgInto(q('.draw'), shelvSvg(pv, { uid:"svc" + i }));
        q('.f-svInfo').textContent = ov
          ? g.n + (g.n === 1 ? " ниво" : " нива") + " — рафтовете на " + g.tops.map(y => rf(y)).join(", ") + " мм от масата · 4 крака от профил 30×30 на " + rf(g.inset) + " мм от ръбовете — стъпват на плота · горният рафт е цял, долните — между краката · инокс 1.5 мм с кант " + g.e + " мм."
          : g.n + (g.n === 1 ? " рафт" : " рафта") + " — на " + g.tops.map(y => rf(y)).join(", ") + " мм от пода (" + rf(g.gap) + " мм светло между тях) · 6 крака от профил 30×30 · рафтове от инокс 1.5 мм с кант " + g.e + " мм.";
        const best = ov ? null : shelvBestSize(pv);
        q('.f-svBest').textContent = ov ? "" : sh.util >= 0.9 ? "✓ Размерът е изгоден — ламарината се използва почти без отпадък." : best ? "Най-изгоден размер (без отпадък от ламарината): " + best.L + " × " + best.D + " мм." : "";
        const nm = ov ? "Надстройката" : "Стелажът";
        t.problems = g.ok ? [] : [g.n > 1 && g.gap < 60 ? "Рафтовете са твърде близо един до друг (" + rf(g.gap) + " мм светло) — " + (ov ? "увеличете височината или намалете нивата." : "намалете броя на рафтовете.") : nm + " не може да се направи с тези размери."];
        { const box = q('.f-errors'); box.hidden = !t.problems.length; box.innerHTML = t.problems.length ? '<b>' + nm + ' не може да се направи така:</b><ul>' + t.problems.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' : ""; }
        t.specText = ov ? "🔧 НАДСТРОЙКА ЗА МАСА\n──────────────\nРазмер:     " + v.L + " × " + v.D + " × " + v.H + " мм\nНива:       " + g.n + " (на " + g.tops.map(y => rf(y)).join(", ") + " мм от масата)\nКрака:      4, профил 30 × 30, на " + rf(g.inset) + " мм от ръбовете\nБрой:       " + v.qty + "\n"
          : "🔧 СТЕЛАЖ\n──────────────\nРазмер:     " + v.L + " × " + v.D + " × " + v.H + " мм\nРафтове:    " + g.n + " (на " + g.tops.map(y => rf(y)).join(", ") + " мм)\nКрака:      6, профил 30 × 30\nБрой:       " + v.qty + "\n";
        return;
      }
      if(t.kind === "cstand"){   // стойка за конвектомат: размери, 1 или 2 отделения; нивата — колкото тави се събират
        const q = s => t.card.querySelector(s), num = (s, a, b, d) => Math.max(a, Math.min(b, Math.round(+q(s).value || d)));
        const hs = q('.f-csHsel').value, custom = hs === "custom"; q('.f-csHbox').style.display = custom ? "" : "none";   // размерът е стандартен 840 × 700; височина 550 / 700 / 900 или друга
        const v = { kind:"cstand", top:"tray", L:840, D:700, H:custom ? num('.f-csH', 400, 1000, 700) : +hs,
          sections:t.tpl && t.tpl.cstand && +t.tpl.cstand.sections === 1 ? 1 : 2, side:q('.f-csSide').value === "right" ? "right" : "left", qty:num('.f-csQty', 1, 20, 1) };
        const g = cstandGeo(v); t.vals = v;
        q('.f-csSideBox').style.display = v.sections === 1 ? "" : "none";
        svgInto(q('.draw'), cstandSvg(v, { uid:"csc" + i }));
        q('.f-csInfo').textContent = g.lv + (g.lv === 1 ? " ниво" : " нива") + " — " + g.lv + " тави GN 1/1 в отделение" + (g.nSec === 2 ? " (общо " + 2 * g.lv + ")" : "") +
          " · отделение " + rf(g.secReal) + " мм светло" + (g.nSec === 1 ? " · другата половина е празна" : "") + " · долна спънка по цялата основа на " + rf(g.railH) + " мм · плот — тава от инокс 1.5 мм, рамка и крака от профил 30×30, регулируеми крачета.";
        const need = v.sections === 2 ? Math.ceil((4 * g.fg + 4 * g.pr + 2 * g.sec) / 10) * 10 : Math.ceil((2 * g.fg + 3 * g.pr + g.sec) / 10) * 10;
        t.problems = g.ok ? [] : [v.L < need ? "За " + (v.sections === 2 ? "2 отделения" : "1 отделение") + " за тави GN 1/1 дължината трябва да е поне " + need + " мм." : "Височината е малка — не се събира нито едно ниво с тави (поне ~400 мм)."];
        { const box = q('.f-errors'); box.hidden = !t.problems.length; box.innerHTML = t.problems.length ? '<b>Стойката не може да се направи така:</b><ul>' + t.problems.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' : ""; }
        t.specText = "🔧 СТОЙКА ЗА КОНВЕКТОМАТ\n──────────────\nРазмер:     " + v.L + " × " + v.D + " × " + v.H + " мм\nОтделения:  " + (v.sections === 2 ? "2 (отляво и отдясно)" : "1 (" + (v.side === "right" ? "отдясно" : "отляво") + ")") +
          "\nНива:       " + g.lv + " (тави GN 1/1 в отделение)\n" + "" + "Плот:       тава от инокс 1.5 мм\nРамка:      профил 30 × 30\nБрой:       " + v.qty + "\n";
        return;
      }
      if(t.kind === "rack"){   // стойка за тави: стандартна, клиентът избира само броя
        const qi = t.card.querySelector('.f-rackQty'), qty = Math.max(1, Math.min(50, Math.round(+qi.value || 1))), g = rackGeo(RACK_STD);
        t.vals = { kind:"rack", qty };
        rackInto(t.card.querySelector('.draw'), RACK_STD, { uid:"rkc" + i });
        t.card.querySelector('.f-rackInfo').textContent = "Основа " + g.W + " × " + g.D + " мм от профил " + g.bw + "×" + g.bh + " със среден профил · " + g.n +
          " прага от профил " + g.t + "×" + g.t + " (триъгълник, висок " + rf(g.H) + " мм) · тавите стоят на ръб между праговете — светло " + rf(g.gap) + " мм · от неръждаема стомана, заварена.";
        t.specText = "🔧 СТОЙКА ЗА ТАВИ ЗА МИЯЛНА МАШИНА\n──────────────\nОснова:     " + g.W + " × " + g.D + " мм, профил " + g.bw + "×" + g.bh + " (със среден профил)\n" +
          "Прагове:    " + g.n + " бр., профил " + g.t + "×" + g.t + ", триъгълник " + rf(g.H) + " мм\nСветло между праговете: " + rf(g.gap) + " мм\nБрой:       " + qty + "\n";
        t.problems = []; t.card.querySelector('.f-errors').hidden = true;
        return;
      }
      t.card.querySelector('.draw').setAttribute("viewBox", "0 0 560 420");
      if(isSg(t)){   // стойка с GN — като продукт: височината и долният плот се пренасят в полетата на масата
        const q = s => t.card.querySelector(s), hs = q('.f-sgHsel').value, custom = hs === "custom", cl = (x, a, b, d) => Math.max(a, Math.min(b, Math.round(+x || d)));
        q('.f-sgHbox').style.display = custom ? "" : "none";
        const H = custom ? cl(q('.f-sgH').value, 500, 1000, 700) : +hs, on = q('.f-sgBase').checked;
        const mid = on && q('.f-sgMid').checked; q('.f-H').value = H; q('.f-baseOn').checked = on; q('.f-midOn').checked = mid; q('.f-sgBaseH').max = H - 200;
        q('.f-baseH').value = cl(q('.f-sgBaseH').value, 170, H - 200, 300); q('.f-sgBaseBox').style.display = on ? "" : "none"; }
      const v = readTable(t);
      t.vals = v;
      t.card.querySelector('.f-splashBox').style.display = v.splashOn?"block":"none";
      t.card.querySelector('.f-hemSizeBox').style.visibility = v.hemDir==="none" ? "hidden" : "visible";
      { const g = tableGeo(v, PRICE);
        t.card.querySelector('.f-hemInfo').textContent = v.hemDir==="wall"
          ? "Общата дълбочина "+v.D+" мм е до стената и включва подгъвката: плот "+g.Dp+" мм + подгъвка "+v.hem+" мм."
          : "Без подгъвка — дълбочината на плота е "+v.D+" мм."; }
      t.card.querySelector('.f-legBackBox').style.display = v.legSpan ? "none" : "block";
      t.card.querySelector('.f-legBack').style.display = v.splashOn ? "none" : "";
      t.card.querySelector('.f-splashBack').style.display = v.splashOn ? "" : "none";
      t.card.querySelector('.f-legs6Box').style.display = v.legs6 ? "block" : "none";
      t.card.querySelector('.f-railBox').style.display = v.rails && !v.gn ? "block" : "none";
      { const rc = t.card.querySelector('.f-rails'); rc.disabled = !!v.gn; if(v.gn) rc.checked = true; }
      t.card.querySelector('.f-gnBox').style.display = v.gn ? "block" : "none";
      { const l6 = t.card.querySelector('.f-legs6'), forced = v.gn && !isGnNarrow(v);   // при GN (без тясна маса) 6 крака са задължителни
        l6.disabled = forced; if(forced) l6.checked = true; l6.title = forced ? "При стелаж за GN масата е с 6 крака" : "";
        // по вида на масата: опциите без смисъл се скриват (6 крака при „Маса с 6 крака“ е ясно; при GN — задължително)
        const hide = (t.tpl && t.tpl.hide) || [];
        l6.closest('label').style.display = hide.includes("legs6") || forced ? "none" : "";
        t.card.querySelector('.f-gn').closest('label').style.display = hide.includes("gn") ? "none" : ""; }
      { const sk = !!v.sink, q = s => t.card.querySelector(s), show = (el, on) => { el.style.display = on ? "" : "none"; };   // мивка: размерите и бордът са на модула
        q('.f-sinkBox').hidden = !sk; q('.f-sinkFrameBox').hidden = !(sk && !v.baseOn);
        show(q('.f-L').closest('.row'), !sk); show(q('.f-splashOn').closest('label'), !sk); if(sk) show(q('.f-splashBox'), false);
        show(q('.f-midOn').closest('label'), !sk); show(q('.f-advOn').closest('label'), !sk);
        if(sk) q('.f-sinkInfo').textContent = "Мивка " + PRICE.sinkL + " × " + PRICE.sinkD + " мм с борд " + PRICE.sinkSplash + " мм (подгъвка " + PRICE.sinkHem + " мм назад)" +
          (v.sinkExt ? " + удължение " + v.sinkExt + " мм " + (v.sinkExtSide === "left" ? "отляво" : "отдясно") + " = обща дължина " + v.L + " мм" : " (без удължение)") +
          (v.sinkExt ? ". Краката и долният плот са общи — под мивката и удължението." : ". Краката и долният плот се заваряват към мивката."); }
      if(v.gn){ const g = tableGeo(v, PRICE), mn = gnMins(v);
        t.card.querySelector('.f-gnSideBox').style.display = "none";
        t.card.querySelector('.f-D').min = mn.D; t.card.querySelector('.f-L').min = mn.L;
        t.card.querySelector('.f-gnMin').textContent = "Минимум за GN 1/1: дълбочина " + mn.D + " мм, дължина " + mn.L + " мм" +
          (isGnNarrow(v) ? " (до " + mn.narrowMax + " мм — между два крака; над това — с 6 крака и долен плот до стелажа)." : ".");
        t.card.querySelector('.f-gnLevels').placeholder = "до " + g.gnLevels;
        const frameTxt = g.rails ? " Долу — рамка от профил 30×30 на " + g.railH + " мм от пода." : " Рамката долу е тази на долния плот.";
        const where = v.legs6 ? "Между крайните и средните крака (средните са на 345 мм светло от крайните; долният плот е от другата страна)"
          : g.gnDirect ? "Направо между краката (краката са на 345 мм светло)" : "Две стойки 30×30 на 345 мм от " + (g.gnLeft ? "левите" : "десните") + " крака; долният плот е в другата част";
        t.card.querySelector('.f-gnInfo').textContent = g.gnOk && g.gnLevels
          ? where + " и винкели 20×20 — тавите влизат отпред. Нива: " + g.gnLevels + " (горното на " + g.gnZ[0] + " мм от пода, долното на " + g.gnZ[g.gnZ.length - 1] + " мм)." + frameTxt + (g.gnRoom < 530 ? " Внимание: масата е плитка за GN 1/1 (530 мм) — тавата ще стърчи пред плота." : "")
          : v.legs6 ? "Масата е твърде къса за стелаж и долен плот до него — удължете масата."
          : g.gnDirect ? "Светлото между краката е " + (Math.round((g.gnB - g.gnA) * 10) / 10) + " мм, а за GN 1/1 трябва 345 мм — махнете отстоянието на краката в допълнителните настройки."
          : "Масата е твърде къса за стелаж и долен плот до него."; }
      if(v.legs6){ const g = tableGeo(v, PRICE);
        t.card.querySelector('.f-bayL').placeholder = "по средата " + g.bayAuto;
        { const bi = t.card.querySelector('.f-bayL'); bi.disabled = !!v.gn; if(v.gn){ bi.value = ""; bi.placeholder = "за GN: " + (Math.round(g.shL * 10) / 10) + " (345 мм светло до крайните)"; } }
        t.card.querySelector('.f-legs6Info').textContent = "Средните крака са на " + (Math.round(g.shL * 10) / 10) + " мм от " + (g.right ? "десните" : "левите") +
          " крака (външно)" + (v.baseOn ? " — там е долният плот" + (v.midOn ? " и вторият междинен плот" : "") : "") + ". От другата страна остава празно до " +
          (Math.round((g.full - g.shL) * 10) / 10) + " мм."; }
      renderAdvanced(t, v);
      t.card.querySelector('.f-baseBox').style.display = v.baseOn?"block":"none";
      t.card.querySelector('.f-midBox').style.display = v.midOn?"block":"none";
      t.card.querySelector('.f-mid2info').textContent = v.midOn ? "(≈ "+v.mid2H+" мм от пода)" : "";
      if(isSg(t)){ const g = tableGeo(v, PRICE);
        t.card.querySelector('.f-sgInfo').textContent = "Стелаж за GN 1/1: " + g.gnLevels + (g.gnLevels === 1 ? " ниво" : " нива") + " през " + g.gnPitch + " мм · спънки " + (v.baseOn ? "под стелажа на " + g.railH + " мм от пода (в празното рамката отпада — плотът държи краката)" : "от всяка страна на " + g.railH + " мм от пода") +
          (v.baseOn ? " · долен плот на " + v.baseH + " мм от пода" + (v.midOn ? " и втори на ≈ " + v.mid2H + " мм" : "") : " · без плот отдолу") + " · плот — инокс 1.5 мм, 6 крака от профил 30×30."; }
      drawBlueprint(v, t.card.querySelector('.draw'), PRICE);
      t.specText = tableSpec(v, tn);
      if(isSg(t)) t.specText = t.specText.replace(/^🔧 МАСА \d+ — ИНОКС ПО РАЗМЕР/, "🔧 СТОЙКА ЗА КОНВЕКТОМАТ С GN — ИНОКС");
      t.problems = t.picked ? tableProblems(v) : ["Не е избран вид маса — изберете от картинките или „Започни от нулата“."];
      { const box = t.card.querySelector('.f-errors'); box.hidden = !t.problems.length;
        box.innerHTML = t.problems.length ? '<b>Тази маса не може да се направи така:</b><ul>' + t.problems.map(x => '<li>' + esc(x) + '</li>').join("") + '</ul>' : ""; }
    });
    if(only) return;

    tables.forEach(renderBuy);
    if(!SHOP) $("calc").style.display = allFixed() ? "none" : "";   // само продукти с фиксирана цена — цената се вижда веднага
    let s="";
    if(SHOP){ cartSpecs().forEach(x=>{ s += x + "\n"; }); s += "══════════════\n";
      const n = k => cart.filter(i => i.kind === k).reduce((a, i) => a + i.qty, 0);
      [["table","Брой маси"],["rack","Стойки за тави"],["cstand","Стойки за конвектомат"],["shelv","Стелажи"],["cab","Шкафове"]].forEach(([k, l]) => { if(n(k)) s += l + ": " + n(k) + "\n"; }); }
    else { tables.forEach(t=>{ s += t.specText + "\n"; });
    s += "══════════════\n";
    { const nt = tables.filter(isTableCard).length, nr = tables.filter(t => t.kind === "rack").reduce((a, t) => a + t.vals.qty, 0), nc = tables.filter(t => t.kind === "cstand").reduce((a, t) => a + t.vals.qty, 0), ns = tables.filter(t => t.kind === "shelv").reduce((a, t) => a + t.vals.qty, 0), nk = tables.filter(t => t.kind === "cab").reduce((a, t) => a + t.vals.qty, 0);
      if(nt) s += "Брой маси: "+nt+"\n"; if(nr) s += "Стойки за тави: "+nr+"\n"; if(nc) s += "Стойки за конвектомат: "+nc+"\n"; if(ns) s += "Стелажи: "+ns+"\n"; if(nk) s += "Шкафове: "+nk+"\n"; } }
    const nm=$("name").value.trim(), ph=$("phone").value.trim();
    if(nm) s+="Име:     "+nm+"\n";
    if(ph) s+="Телефон: "+ph+"\n";
    s+="Доставка: "+deliveryText(readDelivery())+"\n";
    { const pc=promoOf($("promo").value); if(pc) s+="Промокод: "+pc.code+" (−"+pc.pct+"%)\n"; }
    const o=buildOrder();
    $("spec").textContent=s;
    renderPrice(o);
  }

  // Meta Pixel (tracking.js): ако го няма или е блокиран — нищо не се случва
  function trk(fn, ...a){ try{ const T=window.MPRTrack; return T&&typeof T[fn]==="function" ? T[fn](...a) : null; }catch(e){ return null; } }
  const tableTypes=()=>SHOP ? cart.map(i=>i.name).filter((v,i,a)=>a.indexOf(v)===i).join(", ") : tables.map(t=>t.tpl&&t.tpl.name?t.tpl.name:"Маса по ваш избор").filter((v,i,a)=>a.indexOf(v)===i).join(", ");
  function renderPrice(o){
    const box=$("price");
    if(!SHOP) trk("priceHidden");   // магазин: AddToCart се праща при „Добави в количката“
    $("promoBox").hidden=!priceShown;   // промокодът — под цената, след „Калкулирай цена“
    const show=priceShown||(!SHOP&&allFixed());
    $("promoBox").hidden=!show;
    if(!show){ box.hidden=true; return; }
    box.hidden=false;
    if(SHOP && !cart.length){ box.innerHTML='<div class="pmsg">Количката е празна.</div>'; return; }
    if(!SHOP){
    const unpicked=tables.map((t,i)=>t.picked?0:i+1).filter(Boolean);
    if(unpicked.length){ box.innerHTML='<div class="pbad">Няма цена: изберете вида на '+(unpicked.length>1?'масите '+unpicked.join(", "):'маса '+unpicked[0])+' (или „Започни от нулата“).</div>'; return; }
    const bad=tables.map((t,i)=>t.problems&&t.problems.length?i+1:0).filter(Boolean);
    if(bad.length){ box.innerHTML='<div class="pbad">Няма цена: '+(bad.length>1?'масите '+bad.join(", ")+' не могат':'маса '+bad[0]+' не може')+' да се направи с тези размери. Вижте червеното поле при '+(bad.length>1?'тях':'нея')+'.</div>'; return; }
    }
    const p=o&&o.price;
    if(!p){
      box.innerHTML='<div class="pmsg">Автоматичната цена ще бъде добавена скоро. Изпратете поръчката и ще се свържем с вас за потвърждение и цена.</div>';
      return;
    }
    const lines=SHOP ? cart.map(i=>({label:i.name+(i.qty>1?" × "+i.qty:""), amount:unitPrice(i)*i.qty})).concat((p.lines||[]).filter(l=>l.amount<0)) : p.lines;   // магазин: по имената в количката (+ отстъпката)
    box.innerHTML='<div class="pbig">'+esc(fmtMoney(p.total))+'</div>'+
      (lines&&lines.length?'<div class="plines">'+lines.map(l=>'<div><span>'+esc(l.label)+'</span><b>'+esc(fmtMoney(l.amount))+'</b></div>').join("")+'</div>':'')+
      '<div class="pnote">Цената се потвърждава от нас.</div>';
    if(!SHOP) trk("priceShown", p.total, tableTypes(), JSON.stringify([o.tables,o.racks,o.cstands,o.shelvs,o.cabs,o.promo]));   // AddToCart — след 1,5 с без промени
  }
  // Lead — избрана и настроена маса + „Калкулирай цена“ с показана цена (веднъж на сесия; сума с отстъпката, промокод)
  function trackLead(){
    if(SHOP){ if(!cart.length) return; const o=buildOrder(), p=o&&o.price; if(p && p.total>0) trk("lead", p.total, p.promo||null); return; }
    if(!tables.length || tables.some(t=>!t.picked || (t.problems&&t.problems.length))) return;
    const o=buildOrder(), p=o&&o.price; if(p && p.total>0) trk("lead", p.total, p.promo||null);
  }

  $("name").addEventListener("input", renderAll);
  $("phone").addEventListener("input", renderAll);
  // промокод: показва дали важи; цената се смята наново
  function renderPromo(){
    const v=$("promo").value.trim(), pc=promoOf(v), el=$("promoMsg");
    el.textContent = !v ? "" : pc ? "✓ Отстъпка "+pc.pct+"% за цялата поръчка" : "Невалиден промокод";
    el.className = "hint" + (v ? (pc ? " promo-ok" : " promo-bad") : "");
  }
  $("promo").addEventListener("input", ()=>{ renderPromo(); pdfCache=null; renderAll(); });
  /* ---------- доставка ---------- */
  const DLV = { address:"до адрес", office:"до офис на Еконт", pickup:"взимане от нас" };
  function readDelivery(){
    const type = DLV[$("dlvType").value] ? $("dlvType").value : "address";
    return type === "pickup" ? { type } : { type, city:$("dlvCity").value.trim(), address:$("dlvAddr").value.trim() };
  }
  function deliveryText(d){
    if(!d || d.type === "pickup") return "взимане от нас";
    return DLV[d.type] + ((d.city || d.address) ? " — " + [d.city, d.address].filter(Boolean).join(", ") : " (не е попълнен)");
  }
  function renderDelivery(){
    const t = $("dlvType").value;
    $("dlvBox").style.display = t === "pickup" ? "none" : "block";
    $("dlvAddrLbl").textContent = t === "office" ? "Офис на Еконт" : "Адрес за доставка";
    $("dlvAddr").placeholder = t === "office" ? "кой офис — напр. Еконт Люлин 5" : "улица, №, вход, етаж";
  }
  ["dlvType","dlvCity","dlvAddr"].forEach(id => { $(id).addEventListener("input", () => { renderDelivery(); renderAll(); }); $(id).addEventListener("change", () => { renderDelivery(); renderAll(); }); });
  renderDelivery();
  $("calc").addEventListener("click", ()=>{ priceShown=true; renderAll(); trackLead(); $("price").scrollIntoView({behavior:"smooth", block:"nearest"}); });
  $("addTable").addEventListener("click", ()=>{
    const t = createTable();
    t.card.scrollIntoView({behavior:"smooth", block:"start"});
  });

  // new order — two-step confirm so an accidental tap doesn't wipe the form
  let newArmed=false, newTimer=null;
  function resetNewBtn(){ newArmed=false; $("newOrder").textContent="Нова поръчка"; }
  $("newOrder").addEventListener("click", ()=>{
    if(!newArmed){ newArmed=true; $("newOrder").textContent="Нова поръчка? Натиснете пак"; clearTimeout(newTimer); newTimer=setTimeout(resetNewBtn,4000); return; }
    clearTimeout(newTimer); resetNewBtn();
    tables.slice().forEach(t=>{ const i=tables.indexOf(t); if(i>=0) tables.splice(i,1); t.card.remove(); });
    seq=0; $("name").value=""; $("phone").value=""; $("promo").value=""; renderPromo(); $("dlvType").value="address"; $("dlvCity").value=""; $("dlvAddr").value=""; renderDelivery(); ORDER_NO=genOrderNo();
    priceShown=false; $("price").hidden=true; $("promoBox").hidden=true; pdfCache=null; $("ok").textContent="";
    if(SHOP){ cart=[]; cartChanged(true); view="products"; if(location.hash) history.replaceState(null, "", BASE_URL()); }
    createTable();
    window.scrollTo({top:0, behavior:"smooth"});
  });

  /* ---------- картинки за PDF-а ---------- */
  function loadImg(src){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=src;});}
  /* ---------- PDF на поръчката — като офертата в админа: първа страница (фирма, клиент, таблица с цените), после карта за всяко изделие ---------- */
  const fmtN = v => String(Math.round(v * 10) / 10);
  // кратко описание на изделие (точките в картата) — като „Оферта“ в админа
  function itemBullets(kind, s){
    const out = [];
    if(kind === "table"){ const g = tableGeo(s, PRICE), side = spSide(s), ssT = spTxt(s);
      if(isSink(s)) out.push("Мивка: готов модул " + PRICE.sinkL + " × " + PRICE.sinkD + " мм, коритото " + (s.sink === "left" ? "вляво" : "вдясно") + (s.sinkExt ? " + удължение " + s.sinkExt + " мм " + (s.sinkExtSide === "left" ? "отляво" : "отдясно") : ""));
      out.push("Инокс 1.5 мм, крака от профил " + (s.legProfile || 30) + "×" + (s.legProfile || 30) + " мм" + (g.legs6 ? " — 6 крака" : ""));
      out.push(s.splashOn ? "Борд отзад " + s.splashH + " мм" + (g.hem ? " с подгъвка " + g.hem + " мм " + (g.hemDir === "front" ? "напред" : "назад (към стената)") : " (ламарина нагоре)") + (side ? " + борд " + ssT + " (сгънат от плота" + (g.sHem ? ", същата подгъвка" : "") + ")" : "")
        : side ? "Борд " + ssT + " " + s.splashH + " мм (сгънат от плота)" + (g.sHem ? " с подгъвка " + g.sHem + " мм назад" : "") + ", без заден борд" : "Без борд");
      if(s.baseOn) out.push("Долен плот на " + s.baseH + " мм от пода" + (g.legs6 ? " (в " + (g.right ? "дясната" : "лявата") + " част)" : ""));
      if(s.midOn) out.push("Втори плот на ≈ " + s.mid2H + " мм от пода");
      if(g.gnAngle) out.push("Стелаж за тави GN 1/1: " + g.gnLevels + " нива през " + g.gnPitch + " мм");
      if(g.rails && !s.baseOn) out.push("Рамка от профил долу");
      if(!isSink(s)) out.push("Разстояние между краката (външно): " + fmtN(g.full) + " × " + fmtN(g.span) + " мм");
      if(+s.legBack >= 90 || (s.splashOn && +s.splashBack > 0) || +s.sideL > 0 || +s.sideR > 0){ const w = [["отзад", g.backOut], ["отляво", +s.sideL > 0 ? g.sideLOut : 0], ["отдясно", +s.sideR > 0 ? g.sideROut : 0]].filter(x => x[1] >= 50);
        if(w.length) out.push("Краката са навътре от края на масата:" + w.map(x => " " + x[0] + " " + fmtN(x[1]) + " мм").join(",")); }
      if(s.notes) out.push("Бележка: " + s.notes);
    } else if(kind === "shelv"){ const g = shelvGeo(s);
      if(g.wall) out.push("Инокс 1.5 мм, кант " + g.e + " мм отпред, борд " + g.splash + " мм отзад, краищата отворени", g.nLegs + " конзоли „Г“ от профил " + g.pr + "×" + g.pr + " мм — монтират се на стената");
      else out.push("Инокс 1.5 мм, " + g.nLegs + " крака от профил " + g.pr + "×" + g.pr + " мм" + (g.over ? " (на " + fmtN(g.inset) + " мм от ръбовете)" : ""),
        g.over ? g.n + (g.n === 1 ? " ниво" : " нива") + " на " + g.tops.map(fmtN).join(" / ") + " мм от масата" : g.n + (g.whole ? " цели рафта" : " рафта") + " на " + g.tops.map(fmtN).join(" / ") + " мм от пода");
    } else if(kind === "cstand"){ const g = cstandGeo(Object.assign({}, CSTAND_STD, s));
      out.push("Инокс, плот отгоре, рамка от профил " + g.pr + "×" + g.pr + " мм", (+s.sections === 1 ? "Нива за тави GN 1/1 " + (s.side === "right" ? "отдясно" : "отляво") : "Нива за тави GN 1/1 от двете страни") + ": " + g.lv + " нива през " + g.pitch + " мм");
    } else if(kind === "rack"){ const g = rackGeo(Object.assign({}, RACK_STD, s)); out.push("Инокс, " + g.n + " прага");
    } else if(kind === "cab"){ out.push("Инокс, долен рафт" + (+s.shelves ? ", средни рафтове: " + s.shelves : "")); }
    return out;
  }
  function itemSize(kind, s){
    if(kind === "rack") return RACK_STD.W + " × " + RACK_STD.D;
    if(kind === "shelv" && s.kind === "wall") return s.L + " × " + s.D;
    return s.L + " × " + s.D + " × " + s.H;
  }
  // изделията на поръчката: от количката (магазин) или от картите (класически вид)
  function pdfItems(){
    const src = SHOP ? cart.map(i => ({ kind:i.kind, snap:i.snap, qty:i.qty, name:i.name, svg:() => { const d = document.createElement("div"); d.innerHTML = i.svg; return d.firstElementChild; } }))
      : tables.filter(t => t.picked && t.vals).map(t => { const k = kindOf(t); return { kind:k, snap:snapOf(t), qty:qtyOf(t), name:k === "table" && !isSg(t) ? (t.tpl && t.tpl.name && SHOP_MODE ? t.tpl.name : "Маса") : (t.tpl && t.tpl.name) || t.card.querySelector('.num').textContent, svg:() => t.card.querySelector('.draw').cloneNode(true) }; });
    return src.map(it => { const p = priceFor(itemOrderOf(it.kind, it.snap, 1)); return Object.assign(it, { size:itemSize(it.kind, it.snap), unit:p ? p.total : 0, bullets:itemBullets(it.kind, it.snap) }); });
  }
  async function svgImage(el){
    const vb = (el.getAttribute("viewBox") || "0 0 560 420").split(/[\s,]+/).map(Number), r = vb[3] > 0 ? vb[3] / vb[2] : 0.75;
    el.setAttribute("width", "1000"); el.setAttribute("height", String(Math.round(1000 * r)));
    const xml = new XMLSerializer().serializeToString(el);
    return { img:await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(xml)), r };
  }
  async function allCanvases(meta){
    const o = buildOrder(), items = pdfItems(), W = 1240, H = 1754, M = 56, CW = W - 2 * M, pad = 34;
    const BLUE = "#1E6FF4", DARK = "#1552c7", NAVY = "#0f2744", INK = "#15223a", GRAY = "#64748b", LINE = "#dbe3ee";
    const SANS = "Arial,Helvetica,sans-serif", MONO = "'Courier New',monospace";
    const pages = []; let C, x, y;
    const newPage = () => { C = document.createElement("canvas"); C.width = W; C.height = H; x = C.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); pages.push(C); y = M; };
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
    const card = (h) => { x.save(); rr(M, y, CW, h, 22); x.fillStyle = "#fff"; x.fill(); x.strokeStyle = LINE; x.lineWidth = 2; x.stroke(); x.clip(); x.fillStyle = BLUE; x.fillRect(M, y, CW, 6); x.restore(); };
    const T = (s, X, Y, font, color, align) => { x.font = font; x.fillStyle = color; x.textAlign = align || "left"; x.fillText(s, X, Y); x.textAlign = "left"; };
    const wrap = (s, font, maxW) => { x.font = font; const out = []; let cur = ""; String(s).split(" ").forEach(w => { const n = cur ? cur + " " + w : w; if(cur && x.measureText(n).width > maxW){ out.push(cur); cur = w; } else cur = n; }); if(cur) out.push(cur); return out; };
    const head = (s, X, Y) => { x.fillStyle = BLUE; rr(X, Y - 20, 20, 20, 4); x.fill(); T(s.toUpperCase(), X + 34, Y, "bold 30px " + SANS, DARK); };
    newPage();
    // — първа страница: фирмата, поръчката, клиентът, таблицата —
    const p = o.price, hasP = !!(p && items.every(it => it.unit > 0)), sum = items.reduce((a, it) => a + it.unit * it.qty, 0), fin = p ? p.total : sum, disc = hasP && o.promo ? Math.max(0, sum - fin) : 0, pc = promoOf(o.promo || "");
    const d = new Date(), date = String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + d.getFullYear();
    const dl = wrap("Доставка: " + deliveryText(o.delivery), "26px " + SANS, CW - 2 * pad);
    const X0 = M + pad, TW = CW - 2 * pad, col = { n:X0 + 28, name:X0 + 62, size:X0 + 450, q:X0 + 738, unit:X0 + 905, sum:X0 + TW - 16 };
    const names = items.map(it => wrap(it.name, "25px " + SANS, col.size - col.name - 20).slice(0, 3)), rowsH = names.reduce((a, n) => a + 26 + n.length * 32, 0);
    const note = wrap("Доставката се смята отделно · размерите са в мм (дължина × дълбочина × височина) · цената се потвърждава от нас", "22px " + SANS, TW);
    const tabH = 60 + rowsH + (hasP ? (disc ? 3 : 1) * 56 : 56), headH = 300 + dl.length * 34 + tabH + 36 + note.length * 30;
    card(headH);
    let Y = y + 74;
    T("KONVEKTOMAT.STORE", M + pad, Y, "bold 50px " + SANS, DARK); Y += 42;
    T("Цветих 7 ООД · konvektomat.store · WhatsApp " + WA_SHOWN, M + pad, Y, "24px " + SANS, GRAY); Y += 66;
    head("Поръчка — изделия от инокс по размер", M + pad, Y); Y += 44;
    T("Поръчка № " + o.orderNo + " · Дата: " + date, M + pad, Y, "26px " + SANS, GRAY); Y += 44;
    T("Клиент: " + (o.name || "—") + "   ·   Телефон: " + (o.phone || "—"), M + pad, Y, "bold 27px " + SANS, INK); Y += 38;
    dl.forEach(l => { T(l, M + pad, Y, "26px " + SANS, INK); Y += 34; }); Y += 16;
    // таблица
    x.fillStyle = NAVY; x.fillRect(X0, Y, TW, 60);
    [["№", col.n, "center"], ["Артикул", col.name, "left"], ["Размер (мм)", col.size, "left"], ["Бр.", col.q, "center"], ["Ед. цена", col.unit, "right"], ["Сума", col.sum, "right"]].forEach(([s, cx, a]) => T(s, cx, Y + 39, "bold 25px " + SANS, "#fff", a));
    Y += 60;
    items.forEach((it, i) => { const ny = Y + 40, rh = 26 + names[i].length * 32;
      T(String(i + 1), col.n, ny, "bold 25px " + SANS, INK, "center"); names[i].forEach((l, k) => T(l, col.name, ny + k * 32, "25px " + SANS, INK));
      T(it.size, col.size, ny, "bold 25px " + MONO, DARK); T(String(it.qty), col.q, ny, "bold 25px " + SANS, INK, "center");
      T(hasP ? fmtMoney(it.unit) : "—", col.unit, ny, "bold 25px " + MONO, DARK, "right"); T(hasP ? fmtMoney(it.unit * it.qty) : "—", col.sum, ny, "bold 25px " + MONO, DARK, "right");
      Y += rh; x.fillStyle = LINE; x.fillRect(X0, Y - 1, TW, 2); });
    x.fillStyle = BLUE; x.fillRect(X0, Y - 2, TW, 3);
    const tot = (label, val, bold, big) => { T(label, col.unit - 150, Y + 38, (bold ? "bold " : "") + "26px " + SANS, INK, "right"); T(val, col.sum, Y + 38, "bold " + (big ? 30 : 26) + "px " + MONO, DARK, "right"); Y += 56; x.fillStyle = LINE; x.fillRect(X0, Y - 1, TW, 2); };
    if(hasP){ tot("Общо", fmtMoney(sum), true);
      if(disc){ tot("Отстъпка " + (pc ? pc.pct : "") + "% (промокод " + o.promo + ")", "−" + fmtMoney(disc)); tot("Крайна цена", fmtMoney(fin), true, true); } }
    else tot("Цена", "по запитване", true);
    Y += 34; note.forEach(l => { T(l, X0, Y, "22px " + SANS, GRAY); Y += 30; });
    y += headH + 28;
    // — карта за всяко изделие —
    for(let i = 0; i < items.length; i++){ const it = items[i];
      const { img, r } = await svgImage(it.svg()), dw = 600, dh = Math.min(520, dw * r), dW = dh / r;
      const bx = M + pad + dw + 30, bw = CW - 2 * pad - dw - 30, lines = [];
      it.bullets.forEach(b => wrap(b, "25px " + SANS, bw - 30).forEach((l, k) => lines.push([l, !k])));
      const pr = hasP ? (it.qty > 1 ? it.qty + " × " + fmtMoney(it.unit) + " = " : "") + fmtMoney(it.unit * it.qty) : "";
      const ttl = (i + 1) + ". " + it.name + " — " + it.size + " мм" + (it.qty > 1 ? " · " + it.qty + " бр." : "");
      const tl = wrap(ttl.toUpperCase(), "bold 30px " + SANS, CW - 2 * pad - 40);
      const bodyH = Math.max(dh, lines.length * 36 + (pr ? 80 : 0)), h = 40 + tl.length * 40 + 30 + bodyH + 40;
      if(y + h > H - M) newPage();
      card(h); let Y2 = y + 66;
      tl.forEach((l, k) => { if(k) T(l, M + pad + 34, Y2, "bold 30px " + SANS, DARK); else head(l, M + pad, Y2); Y2 += 40; });
      x.fillStyle = LINE; x.fillRect(M + pad, Y2 - 18, CW - 2 * pad, 3); Y2 += 12;
      x.drawImage(img, M + pad + (dw - dW) / 2, Y2, dW, dh);
      let by = Y2 + 30; lines.forEach(([l, first]) => { if(first){ x.fillStyle = INK; x.beginPath(); x.arc(bx + 8, by - 9, 5, 0, 7); x.fill(); } T(l, bx + 30, by, "25px " + SANS, INK); by += 36; });
      if(pr){ by += 28; T(pr, bx, by, "bold 34px " + SANS, DARK); }
      y += h + 28;
    }
    // номер на страницата
    pages.forEach((P, k) => { const c = P.getContext("2d"); c.font = "20px " + SANS; c.fillStyle = GRAY; c.textAlign = "right"; c.fillText(o.orderNo + " · стр. " + (k + 1) + " от " + pages.length, W - M, H - 22); });
    return pages;
  }

  /* ---------- save a file to the viewer's device ---------- */
  async function saveBlob(blob, filename){
    const dl=(window.claude&&claude.use)?await claude.use("downloads"):null;
    if(dl){ await dl.save({filename,data:blob}); return; }
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a"); a.href=url; a.download=filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
  }

  /* ---------- WhatsApp: send the PDF ---------- */
  // ASCII-only filename (the readable order number stays inside the PDF)
  function pdfName(){ const n=orderNumber().replace(/[^0-9A-Za-z]+/g,"-").replace(/^-+|-+$/g,""); return "poruchka-"+(n||"masi")+".pdf"; }
  let pdfCache=null; // the last PDF built, for this exact order
  // wa.me with our number opens OUR chat directly (the share menu only opens the contact list);
  // the text carries the order number, the PDF is attached by the customer
  const WA_SHOWN="+359 896 874 701";
  function waLink(url){ return "https://wa.me/"+COMPANY_WHATSAPP+"?text="+encodeURIComponent("Здравейте! Изпращам поръчка "+orderNumber()+" от konvektomat.store"+(url ? ".\nPDF: "+url : " — PDF-ът е прикачен.")); }
  // качване на PDF-а в облака (Supabase, кофа "inbox": всеки може да качи нов файл и да го прочете по точното име, без списък);
  // връща линка за съобщението — директно към PDF-а в кофата — или null: тогава PDF-ът се сваля и се прикачва ръчно
  async function uploadOrder(file){
    const C=window.MPR_CLOUD||{}; if(!C.url||!C.key) return null;
    const rnd=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>"abcdefghijkmnpqrstuvwxyz23456789"[b%32]).join("");   // 80 бита — линкът е „таен“
    const name="order-"+(orderNumber().replace(/[^0-9A-Za-z]+/g,"-").replace(/^-+|-+$/g,"")||"x")+"-"+rnd+".pdf";
    const url=String(C.url).replace(/\/+$/,"")+"/storage/v1/object/inbox/"+name;
    const send=h=>fetch(url,{method:"POST",headers:Object.assign({apikey:C.key,"Content-Type":"application/pdf","x-upsert":"false"},h),body:file});
    try{
      let r=await send({});
      if(!r.ok && (r.status===400||r.status===401||r.status===403)) r=await send({Authorization:"Bearer "+C.key});   // по-стар (JWT) ключ
      if(!r.ok) return null;
    }catch(e){ return null; }
    return String(C.url).replace(/\/+$/,"")+"/storage/v1/object/public/inbox/"+encodeURIComponent(name);   // директен линк към PDF-а
  }
  function canShareFile(file){
    try{ return !!(navigator.share && navigator.canShare && navigator.canShare({files:[file]})); }catch(e){ return false; }
  }
  // step 2: a real link to our chat — a tap on a link is never blocked (window.open after the PDF is built is)
  // качено в облака: един бутон — чатът с нас и готово съобщение с линка към PDF-а
  function chatSent(url, file){
    $("ok").innerHTML='<div class="wastep">✓ Поръчката е готова. Отворете чата и натиснете „Изпрати“ — съобщението с линка към PDF-а е попълнено.</div>'+
      '<a class="btn btn-wa wago" href="'+esc(waLink(url))+'" target="_blank" rel="noopener">Отвори чата и изпрати<br><small>'+WA_SHOWN+'</small></a>'+
      '<button class="washare" type="button" id="waSave">свали копие на PDF-а за себе си</button>';
    $("waSave").addEventListener("click",()=>saveBlob(file,pdfName()));
  }
  function chatStep(file){
    const share=canShareFile(file);
    $("ok").innerHTML='<div class="wastep">✓ PDF-ът е свален — <b>'+esc(file.name)+'</b><br>Стъпка 2: отворете чата с нас и прикачете файла (📎 → Документ).</div>'+
      '<a class="btn btn-wa wago" href="'+esc(waLink())+'" target="_blank" rel="noopener">Отвори чата с нас в WhatsApp<br><small>'+WA_SHOWN+'</small></a>'+
      (share?'<button class="washare" type="button" id="waShare">или изпратете файла директно — изберете WhatsApp и чата „'+WA_SHOWN+'“</button>':'');
    if(share) $("waShare").addEventListener("click",async()=>{ try{ await navigator.share({files:[file], title:"Поръчка маси — konvektomat.store"}); }catch(e){} });
  }
  // невъзможна маса → нищо не се изпраща; показва се къде е проблемът
  function blockIfProblems(){
    if(SHOP){ if(cart.length) return false; $("ok").textContent="Количката е празна — добавете продукт."; return true; }
    const t=tables.find(x=>x.problems&&x.problems.length); if(!t) return false;
    if(!t.picked){ $("ok").textContent="Изберете вида на маса "+(tables.indexOf(t)+1)+" (или „Започни от нулата“)."; t.card.scrollIntoView({behavior:"smooth", block:"start"}); return true; }
    $("ok").textContent="Поправете размерите в червеното поле на маса "+(tables.indexOf(t)+1)+" — така масата не може да се направи.";
    t.card.querySelector('.f-errors').scrollIntoView({behavior:"smooth", block:"center"}); return true;
  }
  $("wa").addEventListener("click",async()=>{
    renderAll(); if(blockIfProblems()) return;
    const key=$("spec").textContent;
    try{
      let file=pdfCache && pdfCache.key===key ? pdfCache.file : null;
      if(!file){
        $("ok").textContent="Подготвям PDF...";
        const blob=await buildPdfBlob();
        file=new File([blob],pdfName(),{type:"application/pdf"});
        pdfCache={key,file};
      }
      $("ok").textContent="Изпращам поръчката...";
      const url=await uploadOrder(file);
      if(url){ chatSent(url,file); return; }
      await saveBlob(file,pdfName());   // няма облак / не стана — PDF-ът се сваля и се прикачва ръчно
      chatStep(file);
    }catch(e){
      if(e&&e.name==="AbortError"){ $("ok").textContent=""; return; }
      $("ok").textContent=(e&&e.code==="declined")?"Свалянето е отказано.":"Грешка при подготовка на PDF.";
    }
  });

  /* ---------- PDF: страниците (като офертата) като JPEG + данните за админа ---------- */
  async function buildPdfBlob(){
    const {jsPDF}=window.jspdf;
    const o=buildOrder();
    const meta={ priceText:o.price?("Цена: "+fmtMoney(o.price.total)+(o.price.promo?" (с отстъпка "+o.price.discountPct+"%, промокод "+o.price.promo+")":"")):"Цена: по запитване" };
    const cs=await allCanvases(meta);
    const doc=new jsPDF({unit:"mm",format:"a4",orientation:"portrait",compress:true});
    const maxW=210, maxH=297;   // страниците са цели A4 (полетата са в самата картинка)
    cs.forEach((canvas,i)=>{
      const img=canvas.toDataURL("image/jpeg",0.85);
      let drawW=maxW, drawH=maxW*canvas.height/canvas.width;
      if(drawH>maxH){ drawH=maxH; drawW=maxH*canvas.width/canvas.height; }
      const offx=(210-drawW)/2;
      if(i>0) doc.addPage();
      doc.addImage(img,"JPEG",offx,0,drawW,drawH,undefined,"FAST");
    });
    // machine-readable copy of the order for the admin cut-list app (admin/)
    doc.setProperties({ title:"Order "+o.orderNo+" - konvektomat.store", subject:"Custom inox tables order", keywords:await encodeOrder() });
    return doc.output("blob");
  }

  /* ---------- order data ---------- */
  function orderNumber(){ if(!ORDER_NO) ORDER_NO=genOrderNo(); return ORDER_NO; }
  // данните на едно изделие (както отиват в поръчката)
  const KIND_KEY = { table:"tables", rack:"racks", cstand:"cstands", shelv:"shelvs", cab:"cabs" };
  const kindOf = t => t.kind || "table";
  function snapOf(t){
    const v = t.vals, k = kindOf(t);
    if(k === "cstand") return { qty:v.qty, top:v.top, sections:v.sections, side:v.side, L:v.L, D:v.D, H:v.H };
    if(k === "cab") return { qty:v.qty, L:v.L, D:v.D, H:v.H, shelves:v.shelves, w_back:v.w_back, w_left:v.w_left, w_right:v.w_right, w_front:v.w_front };
    if(k === "shelv" && v.kind === "wall") return { qty:v.qty, kind:"wall", L:v.L, D:v.D, splash:v.splash, edge:v.edge };
    if(k === "shelv") return Object.assign({ qty:v.qty, L:v.L, D:v.D, H:v.H }, v.kind === "over" ? { kind:"over", n:v.n, gaps:v.gaps || "", legs:4 } : +v.n > 0 ? { n:v.n } : {});
    if(k === "rack") return Object.assign({}, RACK_STD, { qty:v.qty });
    return tableSnap(v);
  }
  function cstandsSnapshot(){ return tables.filter(t => t.kind === "cstand").map(snapOf); }
  function cabsSnapshot(){ return tables.filter(t => t.kind === "cab").map(snapOf); }
  function shelvsSnapshot(){ return tables.filter(t => t.kind === "shelv").map(snapOf); }
  function racksSnapshot(){ return tables.filter(t => t.kind === "rack").map(snapOf); }
  function tablesSnapshot(){ return tables.filter(isTableCard).map(snapOf); }
  function tableSnap(v){
      return { L:v.L, D:v.D, H:v.H, thickness:1.5, legProfile:v.legProfile,
        splashOn:v.splashOn, splashH:v.splashH, hemDir:v.hemDir, hem:v.hem, splashSide:v.splashSide||"", legBack:v.legBack, splashBack:v.splashBack, sink:v.sink||"", sinkExt:v.sinkExt||0, sinkExtSide:v.sinkExtSide||"right",
        baseOn:v.baseOn, baseH:v.baseH, midOn:v.midOn, mid2H:v.mid2H, notes:v.notes,
        advOn:v.advOn, topEdge:v.topEdge, baseEdge:v.baseEdge, midEdge:v.midEdge, topRet:v.topRet, baseRet:v.baseRet, midRet:v.midRet,
        legSpan:v.legSpan, legFL:v.legFL, legFR:v.legFR, legBL:v.legBL, legBR:v.legBR,
        legs6:v.legs6, shelfSide:v.shelfSide, bayL:v.bayL, rails:v.rails, railAll:!!v.railAll, railH:v.railH, sideL:v.sideL, sideR:v.sideR, frame:v.frame,
        gn:v.gn, gnLevels:v.gnLevels, gnPitch:v.gnPitch, gnSide:v.gnSide };
  }
  // The whole order as data. Reads the current field values (does NOT call renderAll).
  // Price is derived here, so it always matches the order.
  function buildOrder(){
    const pc=promoOf($("promo").value);
    const o={ v:1, orderNo:orderNumber(), name:$("name").value.trim(), phone:$("phone").value.trim(), delivery:readDelivery(), tables:SHOP ? [] : tablesSnapshot() };
    if(SHOP) Object.keys(KIND_KEY).forEach(k => { const l = cart.filter(i => i.kind === k).map(i => Object.assign({}, i.snap, { qty:i.qty })); if(k === "table" || l.length) o[KIND_KEY[k]] = l; });
    else { const rk = racksSnapshot(); if(rk.length) o.racks = rk; const cs = cstandsSnapshot(); if(cs.length) o.cstands = cs; const sv = shelvsSnapshot(); if(sv.length) o.shelvs = sv; const cb = cabsSnapshot(); if(cb.length) o.cabs = cb; }
    if(pc) o.promo=pc.code;
    o.price=priceFor(o);
    return o;
  }

  /* ===== ЦЕНА ЗА КЛИЕНТА — ДРЪЖ ИДЕНТИЧНО в app.js и admin/admin.js =====
     Цена = (лист + тръба + винкели + тапички) × (1 + надценка%) + трудът без надценка (заварки, огъвания).
     - лист: всяка маса се смята сама, все едно се реже от НОВИ листове. Лист, зает над 2/3
       (PRICE.fullSheetAt), се плаща цял; под 2/3 — само използваната ламарина (площта на заготовките
       × цената на м² от този лист). Избира се най-евтината комбинация от PRICE.sheets. В „Разкрой“ реалният
       разкрой си ползва фирата от склада — това не променя цената.
     - тръба: дължина на краката × PRICE.tubeM (€/м)
     - ТРУДЪТ Е БЕЗ НАДЦЕНКА: заварки 0,50 €/см (шев на тръба 30×30 = 6 см, на винкел 20×20 за GN = 4 см) и огъвания 0,50 €
     - огъвания: 0.5€ на огъване */
  const PRICE = {
    sheetM2: 45,        // € за м² — само за детайлите от Конструктора и за заготовка, по-голяма от всеки лист
    sheets: [[2000, 1000, 90], [2500, 1250, 140]],   // нови листове: дължина, ширина (мм), цена (€)
    fullSheetAt: 2/3,   // над тази част от листа се плаща целият лист; под нея — само използваната ламарина
    weldPerCm: 0.6,     // € на см заварка — фиксирано, БЕЗ надценка (за всички маси); +20% от 0,50
    weldTubeCm: 6,      // шев на тръба 30×30 (крак, царга, профил) — 6 см
    weldAngleCm: 4,     // шев на края на винкел 20×20 за GN (2 + 2 см)
    kerf: 3,            // мм между заготовките при рязане
    backMin: 50,        // мм — задните крака са поне на толкова от задния ръб на плота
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

  /* Tamper-evidence signature over the order (HMAC-SHA256).
     ВАЖНО: ключът е в кода на страницата, затова това доказва промяна, но не е
     абсолютна защита. Истинската защита е admin да преизчисли цената от размерите
     и да сравни с подписа — подменена цена просто се игнорира. */
  const ORDER_SECRET = "kv-mpr-sign-2026-v1";
  function canonicalOrder(d){
    return JSON.stringify({ v:d.v, orderNo:d.orderNo, name:d.name, phone:d.phone, delivery:d.delivery, promo:d.promo, created:d.created, tables:d.tables, price:d.price });
  }
  async function signOrder(d){
    try{
      if(!(window.crypto&&crypto.subtle)) return "";
      const enc=new TextEncoder();
      const key=await crypto.subtle.importKey("raw", enc.encode(ORDER_SECRET), {name:"HMAC",hash:"SHA-256"}, false, ["sign"]);
      const mac=await crypto.subtle.sign("HMAC", key, enc.encode(canonicalOrder(d)));
      return [...new Uint8Array(mac)].map(b=>b.toString(16).padStart(2,"0")).join("");
    }catch(e){ return ""; }
  }
  // "MPR1:<base64 of UTF-8 JSON>" in the PDF Keywords. Read by admin/index.html.
  // Includes orderNo, price and a signature — keep in step with admin.
  async function encodeOrder(){
    const d=buildOrder();
    d.created=new Date().toISOString();
    d.sig=await signOrder(d);
    const bytes=new TextEncoder().encode(JSON.stringify(d));
    let bin=""; bytes.forEach(b=>bin+=String.fromCharCode(b));
    return "MPR1:"+btoa(bin);
  }
  $("pdf").addEventListener("click",async()=>{
    renderAll(); if(blockIfProblems()) return; $("ok").textContent="Подготвям PDF...";
    try{
      const blob=await buildPdfBlob();
      const dl=(window.claude&&claude.use)?await claude.use("downloads"):null;
      if(dl){
        try{ await dl.save({filename:pdfName(),data:blob}); $("ok").textContent="✓ PDF-ът е готов"; }
        catch(e){ $("ok").textContent=(e&&e.code==="declined")?"Свалянето е отказано.":"PDF неуспешен тук — работи на сайта."; }
      }else{
        const url=URL.createObjectURL(blob);
        const a=document.createElement("a"); a.href=url; a.download=pdfName();
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),1500);
        $("ok").textContent="✓ PDF-ът се сваля";
      }
    }catch(e){ $("ok").textContent="Грешка при генериране на PDF."; }
    setTimeout(()=>$("ok").textContent="",3500);
  });

  /* ---------- МАГАЗИН: цена в картата, количка, поръчка ---------- */
  const qtyOf = t => kindOf(t) === "table" ? 1 : Math.max(1, (t.vals && t.vals.qty) || 1);
  const itemOrderOf = (kind, snap, qty) => ({ [KIND_KEY[kind]]:[Object.assign({}, snap, { qty })] });
  const isFixedItem = t => !!(t.picked && t.vals && (t.kind === "cstand" ? cstandClient(t.vals).fixed : t.kind === "rack" ? rackFixed(snapOf(t)) !== null : isSg(t) ? sgFixed(snapOf(t)) !== null : false));
  const allFixed = () => tables.length > 0 && tables.every(isFixedItem);
  // цената на продукта в картата му (магазин — винаги, с „Добави в количката“; калкулатор — само при фиксирана цена)
  function renderBuy(t){
    const q = s => t.card.querySelector(s), box = q('.f-buy'), fixed = isFixedItem(t), show = !!t.picked && (SHOP || fixed);
    box.hidden = !show; if(!show) return;
    const btn = q('.f-addCart'); btn.hidden = !SHOP;
    if(t.problems && t.problems.length){ q('.f-buyAmt').textContent = "—"; q('.f-buyNote').textContent = "Поправете размерите в червеното поле отгоре."; btn.disabled = true; return; }
    const k = kindOf(t), n = qtyOf(t), p = priceFor(itemOrderOf(k, snapOf(t), n));
    q('.f-buyAmt').textContent = p ? fmtMoney(p.total) : "—";
    q('.f-buyNote').textContent = [n > 1 ? n + " бр. × " + fmtMoney(p.total / n) : "", fixed ? "фиксирана цена" : ""].filter(Boolean).join(" · ");
    btn.disabled = false; btn.textContent = editingCart(t) ? "Запази промените" : "Добави в количката" + (n > 1 ? " — " + n + " бр." : "");
  }
  const CART_KEY = "mpr-cart-v1";
  function saveCart(){ try{ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }catch(e){} }
  function loadCart(){ try{ const a = JSON.parse(localStorage.getItem(CART_KEY) || "[]"); cart = Array.isArray(a) ? a.filter(i => i && KIND_KEY[i.kind] && i.snap && i.qty > 0 && typeof i.svg === "string") : []; }catch(e){ cart = []; } }
  // редакция на продукт от количката: формата се пази при добавяне и се връща в конфигуратора
  const editingCart = t => !!(t && t.editItem && cart.indexOf(t.editItem) >= 0);
  function formState(t){ return [...t.card.querySelectorAll('input, select, textarea')].map(e => ({ c:e.className, v:e.type === "checkbox" || e.type === "radio" ? !!e.checked : e.value })); }
  function restoreForm(t, st){
    const els = [...t.card.querySelectorAll('input, select, textarea')], used = new Set();
    st.forEach((f, k) => { let e = els[k] && els[k].className === f.c && !used.has(els[k]) ? els[k] : els.find(x => x.className === f.c && !used.has(x)); if(!e) return; used.add(e);
      if(e.type === "checkbox" || e.type === "radio") e.checked = !!f.v; else e.value = f.v; });
  }
  function editCartItem(i){
    const t = tables[0]; if(!t || !i || !i.form) return;
    const tp = TEMPLATES.find(x => x.id === i.tpl) || null;
    closeCart(); applyTemplate(t, tp);
    for(let pass = 0; pass < 2; pass++){ restoreForm(t, i.form); renderAll(); }   // два пъти — полетата, които се появяват според избора (напр. разстоянията на рафтовете)
    t.editItem = i; t.wasPicked = true;
    navTo("produkt"); route();   // от поръчката: „назад“ връща пак в поръчката
    t.card.querySelector('.tplChosen').scrollIntoView({ behavior:"smooth", block:"start" });
  }
  function addToCart(t){
    if(!t.picked || (t.problems && t.problems.length)) return;
    const kind = kindOf(t), snap = snapOf(t), n = qtyOf(t); delete snap.qty;
    const key = kind + ":" + JSON.stringify(snap), ed = editingCart(t) ? t.editItem : null, same = cart.find(i => i.key === key && i !== ed);
    const item = { key, kind, name:t.tpl ? t.tpl.name : "Маса по ваш избор", snap, qty:n, spec:t.specText, svg:t.card.querySelector('.draw').outerHTML, tpl:t.tpl ? t.tpl.id : "", form:formState(t) };
    if(ed){ item.qty = kind === "table" ? ed.qty : n;   // редакция: заменя продукта на същото място (масите пазят броя от количката)
      if(same){ same.qty = Math.min(99, same.qty + item.qty); cart.splice(cart.indexOf(ed), 1); } else cart[cart.indexOf(ed)] = item; }
    else if(same) same.qty = Math.min(99, same.qty + n);
    else cart.push(item);
    t.editItem = null;
    { const p = priceFor(itemOrderOf(kind, snap, n)); if(p) trk("priceShown", p.total, t.tpl ? t.tpl.name : "Маса по ваш избор", JSON.stringify(snap)); }   // AddToCart
    t.picked = false; t.wasPicked = false; t.tpl = null; showTplState(t);   // конфигураторът — пак на избора на продукт
    history.replaceState(history.state, "", BASE_URL());
    cartChanged(); openCart(true);
  }
  function cartChanged(silent){
    cartVer++; saveCart(); pdfCache = null; renderCart();
    if(!cart.length && view === "checkout"){ view = "products"; if(location.hash) history.replaceState(null, "", BASE_URL()); }
    if(!silent) renderAll();
  }
  // спецификациите на изделията в количката — масите се номерират наново; броят — от количката
  function cartSpecs(){
    let tn = 0;
    return cart.map(i => i.kind === "table" ? String(i.spec).replace(/МАСА \d+/, "МАСА " + (++tn)).replace(/\n*$/, "\n") + (i.qty > 1 ? "Брой:       " + i.qty + "\n" : "")
                                            : String(i.spec).replace(/Брой:\s+\d+/, "Брой:       " + i.qty));
  }
  function cartSheets(){ const sp = cartSpecs();
    return cart.map((i, k) => ({ kind:i.kind, specText:sp[k], svgNode:() => { const d = document.createElement("div"); d.innerHTML = i.svg; return d.firstElementChild; } })); }
  const unitPrice = i => { const p = priceFor(itemOrderOf(i.kind, i.snap, 1)); return p ? p.total : 0; };
  function itemDesc(i){ const s = i.snap, sz = s.L + " × " + s.D + " × " + s.H + " мм";
    if(i.kind === "cstand") return sz + " · " + (+s.sections === 1 ? "1 отделение " + (s.side === "right" ? "отдясно" : "отляво") + " + рафт" : "2 отделения");
    if(i.kind === "rack") return RACK_STD.W + " × " + RACK_STD.D + " мм";
    if(i.kind === "shelv" && s.kind === "wall") return s.L + " × " + s.D + " мм · борд " + s.splash + " мм";
    if(i.kind === "table") return sz + (s.sink ? " · мивка" : "") + (s.splashOn ? " · борд" : "") + (s.gn ? " · GN" : "");
    return sz; }
  // уникални id в копията на чертежите (иначе градиентите сочат към скрития чертеж в конфигуратора)
  function uniqSvg(html, pre){ const ids = []; String(html).replace(/\sid="([^"]+)"/g, (m, id) => { ids.push(id); return m; });
    let out = String(html); ids.forEach(id => { const re = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); out = out.replace(new RegExp('id="' + re + '"', "g"), 'id="' + pre + id + '"').replace(new RegExp("#" + re + "([)\"])", "g"), "#" + pre + id + "$1"); });
    return out.replace(/<svg\b/, '<svg width="100%"'); }
  function cartItemsHtml(pre){
    return cart.map((i, k) => '<div class="ci' + (i.form ? ' ciEditable' : '') + '" data-i="' + k + '"><div class="ciPic"' + (i.form ? ' title="Промени"' : '') + '>' + uniqSvg(i.svg, pre + k + "_") + '</div><div class="ciBody"><b class="ciName">' + esc(i.name) + '</b><span class="hint">' + esc(itemDesc(i)) + '</span>' +
      '<div class="ciRow"><div class="qty"><button type="button" class="ciMinus" aria-label="по-малко">−</button><span>' + i.qty + '</span><button type="button" class="ciPlus" aria-label="повече">+</button></div>' +
      '<b class="ciAmt">' + esc(fmtMoney(unitPrice(i) * i.qty)) + '</b></div><div class="ciLinks">' + (i.form ? '<button type="button" class="ciEdit">Промени</button>' : '') + '<button type="button" class="ciRm">Премахни</button></div></div></div>').join("");
  }
  function cartTotal(){ const p = priceFor(Object.assign({ tables:[] }, ...Object.keys(KIND_KEY).map(k => ({ [KIND_KEY[k]]:cart.filter(i => i.kind === k).map(i => Object.assign({}, i.snap, { qty:i.qty })) })))); return p ? p.total : 0; }
  function renderCart(){
    if(!SHOP) return;
    const n = cart.reduce((a, i) => a + i.qty, 0);
    $("cartCount").textContent = n; $("cartCount").hidden = !n;
    $("cartItems").innerHTML = cart.length ? cartItemsHtml("cd") : '<div class="cdEmpty"><b>Количката е празна</b>Изберете продукт, нагласете го и натиснете „Добави в количката“.</div>';
    $("cartFoot").hidden = !cart.length; $("cartSub").textContent = fmtMoney(cartTotal());
    $("coItems").innerHTML = cartItemsHtml("co");
  }
  function cartClick(e){
    const row = e.target.closest('.ci'); if(!row) return; const i = cart[+row.dataset.i]; if(!i) return;
    if(e.target.closest('.ciPlus')) i.qty = Math.min(99, i.qty + 1);
    else if(e.target.closest('.ciMinus')){ if(i.qty > 1) i.qty--; else return; }
    else if(e.target.closest('.ciRm')) cart.splice(cart.indexOf(i), 1);
    else if(i.form && e.target.closest('.ciEdit, .ciPic, .ciName')){ editCartItem(i); return; }
    else return;
    cartChanged();
  }
  function openCart(added){
    $("cartAdded").hidden = !added; $("cartShade").hidden = false; $("cartDrawer").classList.add("open"); $("cartDrawer").setAttribute("aria-hidden", "false"); document.body.classList.add("cartOpen");
  }
  function closeCart(){ $("cartShade").hidden = true; $("cartDrawer").classList.remove("open"); $("cartDrawer").setAttribute("aria-hidden", "true"); document.body.classList.remove("cartOpen"); }
  // страниците на магазина — по адреса: (нищо) — изборът на продукт, #produkt — продуктът, #checkout — поръчката; „назад“ (стрелката и браузърът) връща предишната
  const BASE_URL = () => location.pathname + location.search;
  function route(){
    const h = location.hash, t = tables[0];
    if(h === "#checkout" && cart.length) view = "checkout";
    else { view = "products";
      if(h === "#produkt"){ if(t && !t.picked){ if(t.wasPicked){ t.picked = true; showTplState(t); } else history.replaceState(null, "", BASE_URL()); } }
      else { if(h) history.replaceState(null, "", BASE_URL()); if(t && t.picked){ t.picked = false; showTplState(t); } } }
    renderAll(); window.scrollTo(0, 0); if(view === "checkout") trackLead();
  }
  function navTo(page){ if(location.hash === "#" + page) return; history.pushState({ mpr:1 }, "", page ? "#" + page : BASE_URL()); if(page !== "produkt") route(); }
  function navBack(){ if(history.state && history.state.mpr) history.back(); else { history.replaceState(null, "", BASE_URL()); route(); } }   // отворено направо — към избора, не извън сайта
  function goCheckout(){ closeCart(); if(cart.length) navTo("checkout"); }
  if(SHOP){
    document.body.classList.add("shop"); $("cartBtn").hidden = false;
    $("cartBtn").addEventListener("click", () => openCart(false));
    $("cartClose").addEventListener("click", closeCart); $("cartShade").addEventListener("click", closeCart);
    document.addEventListener("keydown", e => { if(e.key === "Escape") closeCart(); });
    $("cartItems").addEventListener("click", cartClick); $("coItems").addEventListener("click", cartClick);
    $("cartCheckout").addEventListener("click", goCheckout);
    const more = () => { closeCart(); if(view === "checkout") navBack(); else $("tables").scrollIntoView({ behavior:"smooth", block:"start" }); };
    $("cartMore").addEventListener("click", more); $("coBack").addEventListener("click", navBack); $("backBtn").addEventListener("click", navBack);
    window.addEventListener("popstate", route);
    loadCart(); if(location.hash === "#checkout" && cart.length) view = "checkout"; else if(location.hash) history.replaceState(null, "", BASE_URL());
    renderCart();
  }

  /* ---------- init ---------- */
  ORDER_NO = genOrderNo();
  createTable();
