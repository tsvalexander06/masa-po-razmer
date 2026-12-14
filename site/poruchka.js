/* Поръчка от сайта — изглед за всеки с линка (клиента и нас).
   PDF-ът е в кофа "inbox" на Supabase: публичен по точното име (дълго, случайно), без списък.
   Страниците на PDF-а са JPEG картинки (клиентската форма ги рисува така) — показват се направо. */
(function(){
  const $ = id => document.getElementById(id);
  const COMPANY_WHATSAPP = "359896874701";
  const C = window.MPR_CLOUD || {};
  const id = new URLSearchParams(location.search).get("id") || "";
  const fail = msg => { $("state").textContent = msg; $("state").className = "state bad"; };
  if(!/^order-[A-Za-z0-9-]{4,80}\.pdf$/.test(id)) return fail("Линкът към поръчката не е пълен — проверете дали е копиран целият.");
  if(!C.url) return fail("Поръчката не може да бъде отворена в момента.");
  $("admin").href = "admin/?inbox=" + encodeURIComponent(id);

  // JPEG страниците: /Subtype /Image … /Length N … /Filter /DCTDecode >> stream … (N байта)
  function pages(bytes){
    const txt = new TextDecoder("latin1").decode(bytes), out = [], re = /<<([^>]*\/Subtype\s*\/Image[^>]*)>>\s*stream\r?\n/g;
    let m;
    while((m = re.exec(txt))){
      if(!/\/DCTDecode/.test(m[1])) continue;
      const len = +((/\/Length\s+(\d+)/.exec(m[1]) || [])[1] || 0), at = m.index + m[0].length;
      if(len > 0 && at + len <= bytes.length) out.push(bytes.subarray(at, at + len));
    }
    return out;
  }
  function orderData(bytes){
    try{
      const m = new TextDecoder("latin1").decode(bytes).match(/MPR1:([A-Za-z0-9+\/=]+)/); if(!m) return null;
      const bin = atob(m[1]); return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    }catch(e){ return null; }
  }

  (async () => {
    let buf;
    try{
      const r = await fetch(String(C.url).replace(/\/+$/, "") + "/storage/v1/object/public/inbox/" + encodeURIComponent(id));
      if(r.status === 400 || r.status === 404) return fail("Поръчката не е намерена.");
      if(!r.ok) return fail("Поръчката не може да бъде заредена (" + r.status + "). Опитайте пак след малко.");
      buf = new Uint8Array(await r.arrayBuffer());
    }catch(e){ return fail("Няма връзка — опитайте пак след малко."); }
    const d = orderData(buf), no = (d && d.orderNo) || "", imgs = pages(buf);
    if(no){ $("title").textContent = "Поръчка " + no; document.title = "Поръчка " + no + " — konvektomat.store"; }
    if(d && d.created){ const t = new Date(d.created); if(!isNaN(t)) $("sub").textContent = "Изпратена на " + t.toLocaleDateString("bg-BG") + " · konvektomat.store"; }
    const blob = new Blob([buf], { type:"application/pdf" }), url = URL.createObjectURL(blob);
    const dl = $("dl"); dl.href = url; dl.download = "poruchka-" + (no.replace(/[^0-9A-Za-z]+/g, "-").replace(/^-+|-+$/g, "") || "masi") + ".pdf"; dl.hidden = false;
    $("wa").href = "https://wa.me/" + COMPANY_WHATSAPP + "?text=" + encodeURIComponent("Здравейте! Въпрос за поръчка " + (no || id) + "."); $("wa").hidden = false;
    if(!imgs.length){ $("state").innerHTML = 'Свалете PDF-а, за да видите поръчката.'; return; }
    $("state").hidden = true;
    imgs.forEach((b, i) => { const im = new Image(); im.alt = "Страница " + (i + 1); im.src = URL.createObjectURL(new Blob([b], { type:"image/jpeg" })); $("pages").appendChild(im); });
  })();
})();
