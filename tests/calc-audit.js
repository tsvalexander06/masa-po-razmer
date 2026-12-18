// Пълна проверка на сметките: готови чертежи, ръчни маси в админа и клиентски поръчки за всеки шаблон.
// За всеки документ: схемите на огъване (верига − намаление = заготовка, надписът казва същото, изрезите),
// заготовката от схемата е в таблицата за рязане, листовете в разкроя = листовете от таблиците,
// тръбите/профилите/крачетата в материалите = таблиците, цените (редове → материали → надценка → крайна).
const { chromium } = require('playwright'); const fs = require('fs'); const http = require('http'); const path = require('path');
// Пускане: node tests/calc-audit.js site [папка за временни файлове] [ready|tables|client]
const os = require('os'); const [,, root = 'site', outArg, only] = process.argv, outDir = outArg || fs.mkdtempSync(path.join(os.tmpdir(), 'audit-'));
const srv = http.createServer((q, r) => { let u = decodeURIComponent(q.url.split('?')[0]); if(u.endsWith('/')) u += 'index.html';
  if(u === '/admin/cloud-config.js'){ r.setHeader('content-type','application/javascript'); return r.end('window.MPR_CLOUD={url:"",key:""};'); }
  const f = path.join(root, u); if(!fs.existsSync(f)){ r.statusCode = 404; return r.end(); }
  r.setHeader('content-type', u.endsWith('.js') ? 'application/javascript' : 'text/html; charset=utf-8'); r.end(fs.readFileSync(f)); }).listen(0);
const BASE = 'http://127.0.0.1:' + srv.address().port + '/';
const AUTH = '5ecd7ea987afa4074b6d6604f691b37e9085bdcb319afe75e88b69b003a90dc5';
let fails = 0, checks = 0; const bad = [];
const report = (name, probs) => { checks++; if(probs.length){ fails++; bad.push(name); console.log('FAIL ' + name + '\n   - ' + probs.slice(0, 12).join('\n   - ')); } else console.log('PASS ' + name); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const ri = (a, b) => Math.round(a + rnd() * (b - a));

// ---- проверките в страницата ----
function audit(arg){
  const rootSel = typeof arg === 'string' ? arg : arg.sel, isOrder = !!(arg && arg.order);
  const P = [], num = s => parseFloat(String(s == null ? '' : s).replace(/\s/g, '').replace(',', '.'));
  const fmt = n => String(Math.round(n * 10) / 10), near = (a, b, e) => Math.abs(a - b) <= (e == null ? 0.06 : e);
  const root = document.querySelector(rootSel); if(!root) return ['няма ' + rootSel];
  const rowsOf = el => [...el.querySelectorAll('table.cut:not(.bends) tbody tr')].map(tr => { const td = tr.querySelectorAll('td');
    return td.length >= 4 ? { part:td[0].textContent.trim(), mat:td[1].textContent.trim(), size:td[2].textContent.trim(), qty:num(td[3].textContent) } : null; }).filter(Boolean);
  const dims = s => { const m = String(s).match(/([\d.]+)\s*×\s*([\d.]+)/); return m ? [+m[1], +m[2]] : null; };
  // 1) схемите на огъване
  root.querySelectorAll('figure.fold').forEach(f => {
    const cw = f.dataset.chainW.split(',').map(Number), cd = f.dataset.chainD.split(',').map(Number), [bw, bd] = f.dataset.blank.split(',').map(Number), [dw, dd] = f.dataset.ded.split(',').map(Number);
    const cap = f.querySelector('figcaption').textContent, title = cap.split(' · ')[0].trim();
    const sw = cw.reduce((a, b) => a + b, 0), sd = cd.reduce((a, b) => a + b, 0);
    if(!near(sw - dw, bw, 0.11)) P.push(title + ': по дължина ' + sw + ' − ' + dw + ' ≠ заготовка ' + bw);
    if(!near(sd - dd, bd, 0.11)) P.push(title + ': по дълбочина ' + sd + ' − ' + dd + ' ≠ заготовка ' + bd);
    if(cw.concat(cd).some(v => !(v > 0))) P.push(title + ': нулев/отрицателен размер във веригата ' + cw + ' | ' + cd);
    if(dw < 0 || dd < 0 || dw > 40 || dd > 40) P.push(title + ': странно намаление ' + dw + ' / ' + dd);
    if(!cap.includes('заготовка ' + fmt(bw) + ' × ' + fmt(bd) + ' мм')) P.push(title + ': надписът не казва заготовка ' + fmt(bw) + ' × ' + fmt(bd));
    if(dw || dd){ const m = cap.match(/по-малка с ([\d.]+) мм(?: по дължина и ([\d.]+) мм по дълбочина)?/);
      if(!m) P.push(title + ': надписът не казва с колко е по-малка'); else if(!near(+m[1], dw) || !near(m[2] ? +m[2] : +m[1], dd)) P.push(title + ': надписът казва ' + m[0] + ', а е ' + dw + '/' + dd);
      const t = cap.match(/външни, след огъване: ([\d.]+) × ([\d.]+)/); if(!t || !near(+t[1], sw) || !near(+t[2], sd)) P.push(title + ': външният габарит в надписа ≠ сбора по веригата ' + sw + ' × ' + sd); }
    const plateL = cw[(cw.length - 1) / 2], n = f.querySelector('svg').textContent.match(/изрез в ъглите ([\d.]+) × ([\d.]+) мм \(кант \+ крак (\d+)×\d+(?: \+ ([\d.]+) мм)?/);
    if(n && !near(+n[1], (bw - plateL) / 2 + +n[3] + +(n[4] || 0), 0.11)) P.push(title + ': изрез ' + n[1] + ' ≠ (заготовка − плот)/2 + крак = ' + ((bw - plateL) / 2 + +n[3] + +(n[4] || 0)));
    const card = f.closest('.card'), rows = rowsOf(card).concat(isOrder ? [] : rowsOf(root));
    if(!rows.some(r => { const d = dims(r.size); return d && ((near(d[0], bw, 0.11) && near(d[1], bd, 0.11)) || (near(d[0], bd, 0.11) && near(d[1], bw, 0.11))); }))
      P.push(title + ': заготовката ' + fmt(bw) + ' × ' + fmt(bd) + ' я няма в таблицата за рязане');
  });
  // 1б) шкаф: броят рафтове в описанието = рафтовете в таблицата за рязане (долен + средни)
  root.querySelectorAll('.rdycard').forEach(c => { const m = (c.querySelector('.printsum') || c).textContent.match(/(\d+) рафт(?:а)? — долен/); if(!m) return;
    const n = rowsOf(root).filter(r => /рафт/i.test(r.part) && /^Лист/.test(r.mat)).reduce((x, r) => x + r.qty, 0);
    if(+m[1] !== n) P.push('описанието казва ' + m[1] + ' рафта, в таблицата за рязане са ' + n); });
  // 2) цена (готови чертежи): редове → материали → надценка → крайна
  root.querySelectorAll('.rdyprice').forEach(pc => {
    const trs = [...pc.querySelectorAll('tbody tr')], val = tr => num(tr.querySelectorAll('td')[2].textContent);
    const iM = trs.findIndex(tr => tr.querySelector('td').textContent.trim() === 'Материали'); if(iM < 0){ P.push('цена: няма ред „Материали“'); return; }
    const lines = trs.slice(0, iM).map(val), mat = val(trs[iM]), mk = trs[iM + 1], m = num((mk.querySelectorAll('td')[1].textContent.match(/[\d.]+/) || [0])[0]), lab = trs.slice(iM + 2).map(val);
    if(lines.some(v => !(v >= 0))) P.push('цена: празен/отрицателен ред');
    if(!near(lines.reduce((a, b) => a + b, 0), mat, 0.011 * lines.length + 0.01)) P.push('цена: сборът на редовете ' + lines.reduce((a, b) => a + b, 0).toFixed(2) + ' ≠ материали ' + mat);
    if(!near(mat * m, val(mk), 0.02)) P.push('цена: материали × ' + m + ' ≠ ' + val(mk));
    const tots = Object.fromEntries([...pc.querySelectorAll('.tot')].map(t => [t.querySelector('.k').textContent.trim(), num(t.querySelector('.v').textContent)]));
    const L = lab.reduce((a, b) => a + b, 0);
    if(!near(tots['Цена за клиента'], mat * m + L, 0.03)) P.push('цена: клиент ' + tots['Цена за клиента'] + ' ≠ ' + (mat * m + L).toFixed(2));
    if(!near(tots['Себестойност'], mat + L, 0.03)) P.push('цена: себестойност ' + tots['Себестойност'] + ' ≠ ' + (mat + L).toFixed(2));
  });
  // 3) поръчка: листове, тръби, профили, крачета — материалите = таблиците за рязане
  if(isOrder){
    const rows = rowsOf(root.querySelector('.docpart2') || root);
    const key = (a, b) => [a, b].sort((x, y) => x - y).map(v => (Math.round(v * 10) / 10).toFixed(1)).join('x');
    const want = {}, got = {};
    rows.filter(r => /^Лист/.test(r.mat)).forEach(r => { const d = dims(r.size); if(!d) return P.push('лист без размер: ' + r.part); want[key(...d)] = (want[key(...d)] || 0) + r.qty; });
    root.querySelectorAll('.sheetscard rect[fill="#dbeafe"]').forEach(rc => { const k = key(+rc.getAttribute('width'), +rc.getAttribute('height')); got[k] = (got[k] || 0) + 1; });
    const wb = root.querySelector('.summary .warnbox'); if(wb) (wb.textContent.match(/([\d.]+)×([\d.]+)/g) || []).forEach(s => { const d = s.split('×').map(Number); got[key(...d)] = (got[key(...d)] || 0) + 1; });
    [...new Set(Object.keys(want).concat(Object.keys(got)))].forEach(k => { if((want[k] || 0) !== (got[k] || 0)) P.push('лист ' + k + ': в таблиците ' + (want[k] || 0) + ' бр., в разкроя ' + (got[k] || 0)); });
    const tots = [...root.querySelectorAll('.summary .tot')].map(t => ({ k:t.querySelector('.k').textContent.trim(), v:num(t.querySelector('.v').textContent), d:t.querySelector('.d').textContent }));
    const lenOf = re => rows.filter(r => re.test(r.mat)).reduce((a, r) => a + num(r.size) * r.qty, 0) / 1000;
    const tube = tots.find(t => /^Тръба 30×30/.test(t.k)), tl = lenOf(/^(Тръба|Профил) 30×30$/);
    if(tl > 0 || tube){ const m = tube && tube.d.match(/общо ([\d.]+) м/); if(!m || !near(+m[1], tl, 0.011)) P.push('тръба 30×30: в материалите ' + (m ? m[1] : '—') + ' м, в таблиците ' + tl.toFixed(2) + ' м'); }
    tots.filter(t => /^(Профил|Винкел) /.test(t.k)).forEach(t => { const mat = t.k.replace(/ \(пръти.*$/, ''), l = lenOf(new RegExp('^' + mat + '$')), m = t.d.match(/общо ([\d.]+) м/);
      if(!m || !near(+m[1], l, 0.011)) P.push(mat + ': в материалите ' + (m ? m[1] : '—') + ' м, в таблиците ' + l.toFixed(2) + ' м'); });
    const fe = tots.find(t => /крачета|Тапи/.test(t.k)), fr = rows.filter(r => r.mat === 'Окомплектовка').reduce((a, r) => a + r.qty, 0);
    if((fe ? fe.v : 0) !== fr) P.push('крачета/тапи: в материалите ' + (fe ? fe.v : 0) + ', в таблиците ' + fr);
    // прътите: сборът от рязането = дължините
    const barsLen = [...root.querySelectorAll('.bar .seg')].reduce((a, s) => a + num(s.textContent), 0) / 1000, allLen = lenOf(/^(Тръба|Профил|Винкел) /);
    if(!near(barsLen, allLen, 0.011)) P.push('рязане на прътите ' + barsLen.toFixed(2) + ' м ≠ таблиците ' + allLen.toFixed(2) + ' м');
    if(/NaN|undefined|Infinity/.test(root.textContent)) P.push('NaN/undefined в документа');
  } else if(/NaN|undefined|Infinity/.test(root.textContent)) P.push('NaN/undefined в документа');
  return P;
}

(async () => { const b = await chromium.launch(); const errs = [];
  const adminPage = async ctx => { const a = await ctx.newPage(); a.on('pageerror', e => errs.push('admin: ' + e.message));
    await a.addInitScript(a2 => localStorage.setItem('mpr-admin-auth', a2), AUTH); await a.goto(BASE + 'admin/'); return a; };

  // ===== 1) готови чертежи =====
  if(!only || only === 'ready'){
    const ctx = await b.newContext({ viewport:{ width:1100, height:1400 } }); const a = await adminPage(ctx);
    await a.evaluate(() => { const x = [...document.querySelectorAll('.menuItem')].find(m => /Готови чертежи/.test(m.textContent)); x && x.click(); }); await a.waitForTimeout(300);
    const keys = await a.locator('#rdyPick option').evaluateAll(os => os.map(o => o.value));
    const VAR = { rack:[{}, { W:600, D:450, n:8 }, { shape:'rect', H:260 }, { shape:'trap', top:250 }],
      cstand:[{}, { top:'frame' }, { sections:'1', side:'right', L:900 }, { L:1000, D:800, H:700, edge:40 }],
      shelv:[{}, { L:1800, D:450, H:2000 }, { L:1200, D:600, H:1500, edge:25, ret:15 }, { L:2500, D:400 }, { legs:'2', L:1800, D:300, H:1850, bottom:1250, clear:270 }, { legs:'2', L:1200, D:400, H:1600 }, { legs:'4', L:1800, D:300, H:1500, bottom:900, clear:270 }],
      cab:[{}, { w_left:'yes', w_right:'yes', shelves:2 }, { w_back:'no', shelves:0, L:1200, D:600, H:900 }, { w_front:'yes', w_left:'yes', w_right:'yes', feet:80, edge:40, ret:15, sEdge:25 }],
      hood:[{}, { L:2400, D:1100, H:600 }, { L:1200, D:900, H:450, ang:45 }, { th:'1.5', duct:315, fW:400, fH:400 }] };
    for(const k of keys){ for(const v of (VAR[k] || [{}]).concat([0, 1].map(() => ({ L:ri(700, 1800), D:ri(450, 800), H:ri(550, 1100) })))){
      await a.selectOption('#rdyPick', k); await a.click('#rdyReset'); await a.waitForTimeout(150);
      for(const [f, val] of Object.entries(v)){ const el = a.locator('#rdyFields [data-rdy="' + f + '"]'); if(!(await el.count())) continue;
        if(await el.evaluate(e => e.tagName) === 'SELECT') await el.selectOption(String(val)); else { await el.fill(String(val)); await el.dispatchEvent('input'); await el.dispatchEvent('change'); } }
      await a.waitForTimeout(200);
      const warn = await a.locator('#rdyHost .warnbox').allTextContents();
      // размери, потвърдени от цеха: шкаф 930 × 700 × 880 (2 рафта) → рафтове 903 × 675, заготовка 955 × 727, 2 бр.
      if(k === 'cab' && !Object.keys(v).length && !(await a.locator('#rdyHost table.cut:not(.bends) tbody tr').evaluateAll(trs => trs.some(tr => { const td = [...tr.querySelectorAll('td')].map(x => x.textContent);
          return td.some(x => /^\s*955 × 727\s*$/.test(x)) && td.some(x => /^\s*2\s*$/.test(x)) && /Готов 903 × 675 мм/.test(tr.textContent); })))) warn.push('не стават: шкаф 930 × 700 × 880 — цехът реже рафтовете 955 × 727 (готови 903 × 675), 2 бр.');
      report('готов ' + k + ' ' + JSON.stringify(v), (await a.evaluate(audit, '#rdyHost')).concat(Object.keys(v).length ? [] : warn.filter(w => /не стават/.test(w)).map(w => 'стандартните размери: ' + w)));
    } }
    await ctx.close();
  }

  // ===== 2) ръчни маси в админа (всички опции) =====
  if(!only || only === 'tables'){
    const CFG = [ {}, { splashOn:'off' }, { splashOn:'off', legBack:70, L:895, D:690, H:600 }, { hemDir:'front' }, { hemDir:'none' }, { midOn:'on' }, { baseOn:'off' },
      { frame:'on' }, { legs6:'on', L:1800 }, { legs6:'on', rails:'on', L:2000 }, { gn:'on', L:500 }, { gn:'on', L:1400 }, { sink:'left', sinkExt:500 }, { sink:'right', sinkExt:0 }, { sink:'left', sinkExt:1960, legs6:'on', shelfSide:'right', rails:'on', midOn:'on' }, { sink:'left', sinkExt:1960, sinkD:650, hemDir:'wall', hem:30, legs6:'on', shelfSide:'right', midOn:'on' }, { sink:'left', sinkExt:1960, sinkD:650, legs6:'on', shelfSide:'right', rails:'on', midOn:'on', frame:'on', noShelfFrame:'on' }, { frame:'on', midOn:'on' }, { L:1800, D:500, midOn:'on' }, { L:600, D:501 }, { L:1800, midOn:'on', frame:'on', noShelfFrame:'on' },
      { qty:3, midOn:'on' }, { L:330, D:840, splashOn:'off', legBack:100, midOn:'on', midH:530 }, { L:420, D:810, gn:'on', baseOn:'off', splashOn:'off', legBack:100 }, { topEdge:40, topRet:20, baseEdge:30, baseRet:15 }, { L:2400, D:800 }, { L:400, D:400, H:500 }, { legFL:820 },
      ...[0, 1, 2, 3].map(() => ({ L:ri(500, 2200), D:ri(450, 900), H:ri(600, 1000), splashOn:rnd() < .5 ? 'on' : 'off', midOn:rnd() < .4 ? 'on' : 'off' })) ];
    for(const c of CFG){ const ctx = await b.newContext({ viewport:{ width:1100, height:1400 } }); const a = await adminPage(ctx);
      await a.click('#manual'); await a.waitForTimeout(300);
      for(const [k, v] of Object.entries(c)){ const el = a.locator('#order [data-k="' + k + '"]').first(); if(!(await el.count())) continue;
        const tag = await el.evaluate(e => e.tagName + (e.type || ''));
        if(v === 'on' || v === 'off'){ if(await el.isDisabled()) continue; if(v === 'on') await el.check(); else await el.uncheck(); }
        else if(/SELECT/.test(tag)) await el.selectOption(String(v)); else { if(await el.isDisabled()) continue; await el.fill(String(v)); await el.dispatchEvent('change'); }
        await a.waitForTimeout(80); }
      await a.waitForTimeout(300);
      const extra = await a.evaluate(c0 => { const P = [], pv = document.querySelector('#printView'), head = pv.querySelector('.printsum').textContent;
        // тегло: в началото на поръчката, в картата на масата и в материалите — едно и също число
        const m = head.match(/Тегло \(за товарителницата\): ≈ (\d+) кг/); if(!m) P.push('няма тегло в началото на поръчката');
        const per = [...pv.querySelectorAll('.tdraw .tspec')].map(x => (x.textContent.match(/Тегло ≈ (\d+) кг/) || [])[1]);
        if(per.some(x => !x)) P.push('карта на маса без тегло');
        const q = +(c0.qty || 1); if(m && per[0] && +per[0] * q !== +m[1]) P.push('теглото в картата ' + per[0] + ' × ' + q + ' ≠ ' + m[1]);
        // стандарт: отпред челна дъска 30 + сгъвка 20 + подгъвка 10 (без рамка)
        const top = [...pv.querySelectorAll('figure.scheme.fold')].find(f => /^(Работен плот|Удължение)/.test(f.querySelector('figcaption').textContent));
        const frame = /рамка от профил/.test(pv.textContent);
        if(top && !frame && !/,20,10$/.test(top.dataset.chainD)) P.push('предният борд не е 30 + 20 + 10: ' + top.dataset.chainD);
        // стандарт (без рамка): по 1 омега под всеки плот; заготовка … × 190
        if(!frame) [...pv.querySelectorAll('.tcut')].forEach(td => { const m = td.querySelector('.printsum').textContent.match(/(\d+) × (\d+) × (\d+) мм · брой: (\d+)/); if(!m) return;
          const wantTop = +m[4], rows = [...td.querySelectorAll('table.cut:not(.bends) tbody tr')].filter(tr => /^Омега/.test(tr.textContent.trim()));
          const isSinkOnly = /Мивка — готов модул/.test(td.textContent) && !/Удължение/.test(td.textContent);
          if(!rows.length && !isSinkOnly) P.push('няма омеги под работния плот');
          rows.forEach(tr => { const td2 = tr.querySelectorAll('td'), want = /работния плот|удължението/.test(td2[0].textContent) ? wantTop : +m[4]; if(+td2[3].textContent !== want) P.push(td2[0].textContent + ': ' + td2[3].textContent + ' бр., а трябва ' + want);
            if(!/× 190$/.test(td2[2].textContent.trim())) P.push(td2[0].textContent + ': заготовка ' + td2[2].textContent + ' (развивката трябва да е 190)'); }); });
        // офертата за клиента: общото = „Цена за клиента“ (без промокод), без NaN
        const of = document.querySelector('#offerView .oftab tfoot'), bar = (document.querySelector('#bottomBar') || {}).textContent || '';
        const bm = bar.match(/Цена за клиента\s*([\d.]+) €/), om = of && of.textContent.match(/([\d.]+) €/);
        if(!of) P.push('няма оферта за клиента'); else if(bm && om && bm[1] !== om[1]) P.push('офертата ' + om[1] + ' ≠ цената за клиента ' + bm[1]);
        if(/NaN|undefined|Infinity/.test((document.querySelector('#offerView') || {}).textContent || '')) P.push('NaN в офертата');
        return P; }, c).catch(e => ['грешка: ' + e.message]);
      report('маса ' + JSON.stringify(c), (await a.evaluate(audit, { sel:'#printView', order:true }).then(p => p).catch(e => ['грешка: ' + e.message])).concat(extra));
      await ctx.close(); }
  }

  // ===== 3) клиентски поръчки (класически вид — ?classic=1): всеки шаблон, с различни размери; цената в админа = цената на клиента =====
  if(!only || only === 'client'){
    const TPL = ['work', 'wall', 'sink', 'two', 'standgn', 'gn', 'cstand2', 'shelv', 'over', 'wshelf', 'rack', 'six'];
    const SZ = { table:['.f-L', '.f-D', '.f-H'], cab:['.f-cbL', '.f-cbD', '.f-cbH'], shelv:['.f-svL', '.f-svD', '.f-svH'] };
    const runs = TPL.map(t => [t]).concat(TPL.map(t => [t, true]), [[TPL, false]]);
    for(const [tp, vary] of runs){ const ctx = await b.newContext({ acceptDownloads:true, viewport:{ width:1000, height:1300 } });
      const c = await ctx.newPage(); c.on('pageerror', e => errs.push('client: ' + e.message));
      await c.addInitScript(() => { delete Navigator.prototype.share; delete Navigator.prototype.canShare; try{ localStorage.setItem('mpr-consent-marketing', 'denied'); }catch(e){} });
      await c.goto(BASE + '?classic=1'); await c.waitForSelector('.tplCard');
      const list = Array.isArray(tp) ? tp : [tp];
      for(let i = 0; i < list.length; i++){ if(i) await c.click('#addTable'); await c.waitForTimeout(120);
        const card = c.locator('.tableCard').nth(i); await card.locator('.tplCard[data-tpl="' + list[i] + '"]').click(); await c.waitForTimeout(200);
        if(vary){ for(const sel of Object.values(SZ)){ const f = card.locator(sel[0]); if(!(await f.count()) || !(await f.isVisible())) continue;
          const v = sel[0] === '.f-cbL' ? [ri(700, 1400), ri(500, 800), ri(700, 1000)] : sel[0] === '.f-svL' && list[i] === 'over' ? [ri(800, 1800), ri(300, 600), ri(200, 500)] : sel[0] === '.f-svL' && list[i] === 'wshelf' ? [ri(300, 2400), ri(150, 600), 0] : sel[0] === '.f-svL' ? [ri(1000, 2500), ri(400, 600), ri(1400, 2000)] : [ri(600, 2000), ri(500, 850), ri(750, 950)];
          for(let j = 0; j < 3; j++){ const el = card.locator(sel[j]); if(await el.isVisible() && await el.isEnabled()){ await el.fill(String(v[j])); await el.dispatchEvent('input'); await el.dispatchEvent('change'); } } } }
      }
      await c.fill('#name', 'Тест'); await c.fill('#phone', '0888 1'); if(await c.locator('#calc').isVisible()) await c.click('#calc'); await c.waitForTimeout(300);
      const pr = (await c.textContent('#price')).replace(/\s+/g, ' '), m = pr.match(/([\d.]+) €/); const name = 'клиент ' + list.join('+') + (vary ? ' (други размери)' : '');
      if(!m){ report(name, ['клиентът не вижда цена: ' + pr.slice(0, 120)]); await ctx.close(); continue; }
      const [dl] = await Promise.all([c.waitForEvent('download'), c.click('#pdf')]); const f = path.join(outDir, 'audit.pdf'); await dl.saveAs(f);
      const a = await adminPage(ctx); await a.setInputFiles('#file', f); await a.waitForTimeout(900);
      const cp = ((await a.textContent('#bottomBar')).match(/Цена за клиента[^\d]*([\d.]+)/) || [])[1];
      const p = await a.evaluate(audit, { sel:'#printView', order:true }); if(!(Math.abs(+cp - +m[1]) < 0.02)) p.push('цена: клиентът вижда ' + m[1] + ', админът ' + cp);
      report(name, p); await ctx.close(); }
  }
  // ===== 4) магазин (количка): няколко продукта → количка (бройки) → поръчка → PDF; цената в админа = общата в количката =====
  if(!only || only === 'client' || only === 'shop'){
    const SHOPS = [['cstand2', 'over', 'work'], ['sink', 'rack', 'shelv', 'wshelf', 'over'], ['wall', 'two', 'six', 'gn', 'standgn'], ['standgn', 'rack']];
    for(const list of SHOPS){ const ctx = await b.newContext({ acceptDownloads:true, viewport:{ width:1000, height:1300 } });
      const c = await ctx.newPage(); c.on('pageerror', e => errs.push('shop: ' + e.message)); const P = [];
      await c.addInitScript(() => { delete Navigator.prototype.share; delete Navigator.prototype.canShare; try{ localStorage.setItem('mpr-consent-marketing', 'denied'); }catch(e){} });
      await c.goto(BASE); await c.waitForSelector('.tplCard'); const card = c.locator('.tableCard').first(); let sum = 0;
      for(let i = 0; i < list.length; i++){
        const cardP = +(((await card.locator('.tplCard[data-tpl="' + list[i] + '"] .tplPrice').textContent().catch(() => '')) || '').match(/([\d.]+)/) || [])[1];   // цената на картата в каталога
        await card.locator('.tplCard[data-tpl="' + list[i] + '"]').click(); await c.waitForTimeout(200);
        const amt = +((await card.locator('.f-buyAmt').textContent()).match(/([\d.]+)/) || [])[1];
        const FIX = { cstand2:420, standgn:350, rack:125 };   // фиксирани цени — само те имат цена (и размер) на картата в каталога
        if(FIX[list[i]] ? !(Math.abs(cardP - amt) < 0.005) : !isNaN(cardP)) P.push(list[i] + ': в каталога ' + cardP + ', в продукта ' + amt);
        if(!(amt > 0)) P.push(list[i] + ': няма цена в картата');
        if(FIX[list[i]] && Math.abs(amt - FIX[list[i]]) > 0.001) P.push(list[i] + ': ' + amt + ' вместо ' + FIX[list[i]]);
        const sgMod = list[i] === 'standgn' && i === 0; if(sgMod){ await card.locator('.f-sgBase').check(); await card.locator('.f-sgMid').check(); await card.locator('.f-sgHsel').selectOption('750'); await c.waitForTimeout(150); }   // 750, с 2 плота: 410 + 2 × 50
        const amt2 = +((await card.locator('.f-buyAmt').textContent()).match(/([\d.]+)/) || [])[1];
        const want2 = sgMod ? 510 : FIX[list[i]]; if(want2 && Math.abs(amt2 - want2) > 0.001) P.push(list[i] + ' (след промяна): ' + amt2 + ' вместо ' + want2);
        await card.locator('.f-addCart').click(); await c.waitForTimeout(250);
        if(i === 0){ await c.locator('#cartItems .ci').first().locator('.ciPlus').click(); await c.waitForTimeout(150); sum += 2 * amt2; } else sum += amt2;   // първият — 2 бр.
        await c.click('#cartMore'); await c.waitForTimeout(200); }
      const n = +(await c.textContent('#cartCount')), want = list.length + 1; if(n !== want) P.push('количката: ' + n + ' бр. вместо ' + want);
      const sub = +((await c.textContent('#cartSub')).match(/([\d.]+)/) || [])[1]; if(!(Math.abs(sub - sum) < 0.02)) P.push('общо в количката ' + sub + ' ≠ сбор ' + sum.toFixed(2));
      await c.click('#cartBtn'); await c.waitForTimeout(150); await c.click('#cartCheckout'); await c.waitForTimeout(400);
      await c.fill('#name', 'Тест'); await c.fill('#phone', '0888 1'); await c.waitForTimeout(150);
      const pr = (await c.textContent('#price')).replace(/\s+/g, ' '), m = pr.match(/([\d.]+) €/); const name = 'магазин ' + list.join('+');
      if(!m){ report(name, P.concat(['няма цена в поръчката: ' + pr.slice(0, 120)])); await ctx.close(); continue; }
      if(!(Math.abs(+m[1] - sub) < 0.02)) P.push('поръчката ' + m[1] + ' ≠ количката ' + sub);
      const [dl] = await Promise.all([c.waitForEvent('download'), c.click('#pdf')]); const f = path.join(outDir, 'audit.pdf'); await dl.saveAs(f);
      const a = await adminPage(ctx); await a.setInputFiles('#file', f); await a.waitForTimeout(900);
      const cp = ((await a.textContent('#bottomBar')).match(/Цена за клиента[^\d]*([\d.]+)/) || [])[1];
      const p = await a.evaluate(audit, { sel:'#printView', order:true }); if(!(Math.abs(+cp - +m[1]) < 0.02)) p.push('цена: клиентът вижда ' + m[1] + ', админът ' + cp);
      report(name, P.concat(p)); await ctx.close(); }
  }
  if(errs.length){ fails++; console.log('FAIL грешки в страниците: ' + JSON.stringify(errs.slice(0, 8))); }
  console.log('\n' + checks + ' проверки, ' + (fails ? fails + ' FAILED: ' + bad.join(' | ') : 'ALL PASSED')); await b.close(); srv.close(); if(fails) process.exitCode = 1; })();
