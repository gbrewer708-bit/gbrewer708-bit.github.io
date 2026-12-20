/* Grant's Guarantee site scripts. What a visitor types is never saved or sent
   by this page. Buttons only open the visitor's own phone, Messages or Mail
   app. On a computer, Text buttons show the number, a QR code and the message
   to copy. Google Analytics counts visits and taps on the contact buttons, and
   never receives what was typed. */
(function(){
  var PHONE = "+19165415992";
  var EMAIL = "gbrewer708@gmail.com";
  function $(id){ return document.getElementById(id); }
  function money(n){ return "$" + Math.round(n).toLocaleString("en-US"); }
  function sms(body){ return "sms:" + PHONE + "?&body=" + encodeURIComponent(body); }
  function pct(v){ return (+v).toFixed(2).replace(/\.?0+$/,"") + "%"; }

  /* Finder quiz. Seats and budget overrule the "use" answer, so a match never
     contradicts what the shopper said they need or can spend. Models only, no
     prices: Grant confirms what is on the lot. */
  var state = {use:"", seats:"", budget:""};
  function has(v, k){ return v.indexOf(k) > -1; }
  function pickRec(){
    var u = state.use, s = state.seats, b = state.budget;
    var lux = has(u,"Luxury") || (has(b,"luxury") && !u), work = has(u,"Work"), off = has(u,"Off-road"), fun = has(u,"Fun");
    var low = has(b,"Under"), mid = has(b,"$35k to"), three = has(s,"3 rows"), sporty = has(s,"sporty");
    if(three){
      if(low && lux) return {rec:"Pre-owned Lincoln", why:"Three rows of Lincoln at that budget usually means pre-owned. Grant will check what is on the lot."};
      if(low) return {rec:"Pre-owned Ford Explorer", why:"Three rows at that budget usually means pre-owned. Grant will check what is on the lot."};
      if(lux) return {rec:"Lincoln Aviator / Navigator", why:"Three rows with the full Lincoln treatment."};
      if(work) return {rec:"Ford Expedition", why:"Three rows and real towing. Tell Grant your trailer weight."};
      return {rec:"Ford Explorer / Expedition", why:"Three rows and family ready."};
    }
    if(lux){
      if(low) return {rec:"Pre-owned Lincoln", why:"At that budget Lincoln usually means pre-owned. Grant will check what is on the lot."};
      if(mid) return {rec:"Lincoln Corsair / Nautilus", why:"Quiet, loaded, and sized for five."};
      if(has(b,"$55k to")) return {rec:"Lincoln Nautilus / Aviator", why:"More room and more features. Ask Grant what Lincoln has on the lot."};
      return {rec:"Lincoln Navigator / Aviator", why:"Luxury and room for everyone. Ask Grant what Lincoln has on the lot."};
    }
    if(work){
      if(low) return {rec:"Ford Maverick / Ranger", why:"Smaller trucks that still work. Grant will confirm what fits the budget."};
      return {rec:"Ford F-150 (or Super Duty)", why:"Built for towing and hauling. Tell Grant your trailer weight and he will spec the right truck."};
    }
    if(off){
      if(low) return {rec:"Ford Bronco Sport", why:"Trail ready and easier on the budget. Grant will confirm what is available."};
      return {rec:"Ford Bronco", why:"Removable top, real 4x4 hardware, and Roseville is about an hour from the trails."};
    }
    if(fun || sporty){
      if(low) return {rec:"Ford Mustang EcoBoost", why:"The fun one, easier on the budget. Grant will confirm what is available."};
      return {rec:"Ford Mustang GT / Mach-E", why:"Performance without the premium brand price tag."};
    }
    if(low) return {rec:"Ford Escape / Bronco Sport", why:"Everyday SUVs that are easier on the budget. Grant will confirm what is available."};
    if(has(u,"Family")){
      if(has(b,"$55k to") || has(b,"$80k")) return {rec:"Ford Explorer / Expedition", why:"Family ready, with the budget for a well-equipped one."};
      return {rec:"Ford Explorer / Escape", why:"Family ready, with room to grow."};
    }
    return {rec:"Ford F-150 / Explorer", why:"Grant's two most versatile picks. He will narrow it down by text in minutes."};
  }
  function updateFinder(){
    if(!$("finderSms")) return;
    var pick = pickRec();
    var any = state.use || state.seats || state.budget;
    if(any){
      $("finderRec").textContent = pick.rec;
      $("finderWhy").textContent = pick.why;
    }
    var body = "Hi Grant, help me find my next vehicle." +
      (state.use ? " Use: " + state.use + "." : "") +
      (state.seats ? " Seats: " + state.seats + "." : "") +
      (state.budget ? " Budget: " + state.budget + "." : "") +
      (any ? " Your site matched me with: " + pick.rec + "." : "");
    $("finderSms").href = sms(body);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".chips"), function(group){
    var key = group.getAttribute("data-group");
    var chips = group.querySelectorAll(".chip");
    Array.prototype.forEach.call(chips, function(chip){
      chip.setAttribute("aria-pressed","false");
      chip.addEventListener("click", function(){
        Array.prototype.forEach.call(chips, function(c){ c.setAttribute("aria-pressed","false"); });
        chip.setAttribute("aria-pressed","true");
        state[key] = chip.getAttribute("data-val");
        updateFinder();
      });
    });
  });

  /* Payment estimator. Each tool below skips itself on a page that does not have it. */
  (function(){
  var price=$("price"), down=$("down"), term=$("term"), apr=$("apr"), tax=$("tax");
  if(!price || !down || !term || !apr || !tax) return;
  /* The page never suggests a rate. The APR slider starts unset, and the payment
     is shown before interest until the visitor moves it. */
  var aprSet = false;
  function calc(){
    var P=+price.value, n=+term.value, r=(+apr.value)/100/12, t=(+tax.value)/100;
    /* Down payment can't exceed the price */
    var maxD = Math.min(40000, Math.floor(P/500)*500);
    down.max = maxD; if(+down.value > maxD) down.value = maxD;
    var D=+down.value;
    var taxAmt = P*t;
    var loan = Math.max(P + taxAmt - D, 0), pay;
    if(r === 0){ pay = n ? loan/n : 0; } else { pay = loan * r / (1 - Math.pow(1+r,-n)); }
    var aprTxt = aprSet ? (+apr.value).toFixed(1) + "%" : "Set your rate";
    $("priceVal").textContent = money(P);
    $("taxVal").textContent = pct(tax.value) + " (" + money(taxAmt) + ")";
    $("downVal").textContent = money(D);
    $("aprVal").textContent = aprTxt;
    /* Screen readers hear "$45,000" and "7.9%", not the raw slider numbers */
    price.setAttribute("aria-valuetext", money(P)); down.setAttribute("aria-valuetext", money(D));
    tax.setAttribute("aria-valuetext", pct(tax.value)); apr.setAttribute("aria-valuetext", aprSet ? aprTxt : "Not set");
    $("payOut").textContent = money(pay) + "/mo";
    $("payDetail").textContent = money(P) + " price + " + money(taxAmt) + " est. tax, title, licensing & fees (" + pct(tax.value) + ") · " + money(loan) + " financed · " + n + " months · " + (aprSet ? aprTxt + " APR" : "before interest, set your APR above");
    $("paySms").href = sms("Hi Grant, I ran the payment estimator on your site: " + money(P) + " vehicle + " + money(taxAmt) + " estimated tax, title, licensing and fees (" + pct(tax.value) + "), " + money(D) + " down, " + n + " months" + (aprSet ? " at " + aprTxt : ", before interest") + " = about " + money(pay) + "/mo. Can you give me the real number?");
  }
  function touched(){ aprSet = true; }
  apr.addEventListener("input",touched); apr.addEventListener("change",touched);
  [price,down,term,apr,tax].forEach(function(el){ el.addEventListener("input",calc); el.addEventListener("change",calc); });
  calc();
  })();

  /* Lead form builds a text or an email in the visitor's own app */
  (function(){
  var fields = ["fName","fVehicle","fBudget","fTrade","fWhen","fNotes"];
  if(!$("leadSms") || !$("leadMail") || !fields.every(function(id){ return $(id); })) return;
  function leadBody(){
    var v = {}; fields.forEach(function(id){ v[id] = $(id).value.trim(); });
    var lines = ["Hi Grant, I'm shopping through your website."];
    if(v.fName) lines.push("Name: " + v.fName);
    if(v.fVehicle) lines.push("Vehicle I want: " + v.fVehicle);
    if(v.fBudget) lines.push("Budget / payment target: " + v.fBudget);
    if(v.fTrade) lines.push("Trade-in: " + v.fTrade);
    if(v.fWhen) lines.push("Timeline: " + v.fWhen);
    if(v.fNotes) lines.push("Notes: " + v.fNotes);
    return lines.join("\n");
  }
  function leadUpdate(){
    var body = leadBody();
    $("leadSms").href = sms(body);
    $("leadMail").href = "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Car shopping with Grant's Guarantee") + "&body=" + encodeURIComponent(body);
    $("leadPreview").textContent = "Preview: " + body.replace(/\n/g," · ");
  }
  fields.forEach(function(id){ $(id).addEventListener("input",leadUpdate); $(id).addEventListener("change",leadUpdate); });
  leadUpdate();
  })();
})();

/* Count taps on the contact buttons in Google Analytics, so leads show up
   next to visits. Only the kind of button and where it sits on the page are
   sent. The message, the form answers and the phone number are not. */
(function(){
  function place(a){
    if(a.id) return a.id;
    var el = a.closest ? a.closest("[id], header, footer, nav.sticky, dialog") : null;
    if(!el) return "page";
    if(el.id) return el.id;
    return el.className ? String(el.className).split(" ")[0] : el.tagName.toLowerCase();
  }
  document.addEventListener("click", function(ev){
    if(typeof window.gtag !== "function" || !ev.target.closest) return;
    var a = ev.target.closest('a[href^="tel:"], a[href^="sms:"], a[href^="mailto:"], a[href$=".vcf"]');
    if(!a) return;
    var href = a.getAttribute("href");
    var method = href.indexOf("tel:") === 0 ? "call" : href.indexOf("sms:") === 0 ? "text" : href.indexOf("mailto:") === 0 ? "email" : "save_contact";
    try{ window.gtag("event", "contact_click", {method: method, placement: place(a)}); }catch(e){}
  }, true);
})();

/* Contact hand-off. This page is often opened inside an in-app browser
   (Facebook, Instagram). There a tap on a tel: or sms: link can be dropped by
   the inner frame, so the tap is handed to the top-level window instead. */
(function(){
  var links = document.querySelectorAll('a[href^="tel:"], a[href^="sms:"], a[href^="mailto:"]');
  for(var i=0;i<links.length;i++) links[i].setAttribute("target","_top");
  if(window.self === window.top) return;
  Array.prototype.forEach.call(links, function(a){
    if(a.getAttribute("href").indexOf("mailto:") === 0) return;
    a.addEventListener("click", function(ev){
      var url = a.getAttribute("href");
      ev.preventDefault();
      try{ window.top.location.href = url; }catch(e){}
      setTimeout(function(){
        if(document.visibilityState === "visible") window.location.href = url;
      }, 700);
    });
  });
})();

/* Text and Call buttons on a computer. Most desktops have no app for sms: or
   tel: links, so the click would do nothing. Show the number, a QR code that
   starts the text or the call on a phone, and for a text the prepared message
   to copy. Phones and tablets are untouched. */
(function(){
  var dlg = document.getElementById("textDlg");
  if(!dlg || typeof dlg.showModal !== "function" || !window.matchMedia) return;
  if(window.self !== window.top) return;
  if(!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var NUM = "916-541-5992";
  var msgWrap = document.getElementById("textDlgMsgWrap"), msg = document.getElementById("textDlgMsg");
  var copyMsg = document.getElementById("textDlgCopyMsg"), status = document.getElementById("textDlgStatus");
  var open = document.getElementById("textDlgOpen");
  var title = document.getElementById("textDlgTitle"), intro = document.getElementById("textDlgIntro");
  var qr = document.getElementById("textDlgQr"), openWrap = document.getElementById("textDlgOpenWrap");
  var callLink = document.getElementById("textDlgCall");
  if(!title || !intro || !qr || !openWrap || !callLink) return;
  var MODES = {
    text: { title: "Text Grant from your phone", intro: "Point your phone camera at this code and it starts the text for you. Or text the number below.",
            src: "images/text-grant-qr.svg", alt: "QR code that starts a text message to Grant at " + NUM, link: "Call instead" },
    call: { title: "Call Grant from your phone", intro: "Point your phone camera at this code and it dials Grant for you. Or call the number below.",
            src: "images/call-grant-qr.svg", alt: "QR code that calls Grant at " + NUM, link: "Call from this computer" }
  };
  /* The text QR code carries the visitor's own message (finder answers, the
     estimate, the lead form), not a fixed one. The QR library loads only on a
     computer. If it is missing or the message is too long for a code, the
     prepared picture with the short greeting is shown instead. */
  var qrLib = document.createElement("script");
  qrLib.src = "js/qrcode.js"; qrLib.async = true;
  document.head.appendChild(qrLib);
  function textQr(body){
    try{
      if(!body || typeof window.qrcode !== "function") return null;
      window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs["UTF-8"];
      var q = window.qrcode(0, "L");
      q.addData("SMSTO:+19165415992:" + body, "Byte");
      q.make();
      if(q.getModuleCount() > 73) return null;
      return {src: q.createDataURL(6, 12), size: q.getModuleCount() > 45 ? 240 : 180};
    }catch(e){ return null; }
  }
  function copy(text, done){
    function ok(){ status.textContent = done; }
    function manual(){ status.textContent = "Copy did not work here. Select the text and copy it by hand."; }
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(ok, manual); }
    else { manual(); }
  }
  document.addEventListener("click", function(ev){
    var a = ev.target.closest ? ev.target.closest('a[href^="sms:"], a[href^="tel:"]') : null;
    if(!a || dlg.contains(a)) return;
    ev.preventDefault();
    var href = a.getAttribute("href"), isCall = href.indexOf("tel:") === 0, m = isCall ? MODES.call : MODES.text;
    var i = href.indexOf("body="), body = "";
    if(!isCall && i > -1){ try{ body = decodeURIComponent(href.slice(i + 5)); }catch(e){ body = ""; } }
    body = body.replace(/\s+$/, "");
    title.textContent = m.title; intro.textContent = m.intro;
    var made = isCall ? null : textQr(body), size = made ? made.size : 180;
    qr.setAttribute("src", made ? made.src : m.src); qr.setAttribute("alt", m.alt);
    qr.setAttribute("width", size); qr.setAttribute("height", size);
    if(!isCall && body && !made) intro.textContent = "Point your phone camera at this code to start a text to Grant, then paste your message. Or text the number below.";
    callLink.textContent = m.link; openWrap.hidden = isCall;
    msg.textContent = body;
    msgWrap.hidden = !body; copyMsg.hidden = !body;
    if(!isCall) open.setAttribute("href", href);
    status.textContent = "";
    dlg.showModal();
  });
  document.getElementById("textDlgCopyNum").addEventListener("click", function(){ copy(NUM, "Number copied: " + NUM); });
  copyMsg.addEventListener("click", function(){ copy(msg.textContent, "Message copied. Paste it into a text to " + NUM + "."); });
  document.getElementById("textDlgClose").addEventListener("click", function(){ dlg.close(); });
  dlg.addEventListener("click", function(ev){ if(ev.target === dlg) dlg.close(); });
})();

/* Reviews swipe sideways on phones. Only then is the row a keyboard stop. */
(function(){
  var row = document.getElementById("reviewList");
  if(!row) return;
  function sync(){
    if(row.scrollWidth > row.clientWidth + 4){
      row.setAttribute("tabindex","0"); row.setAttribute("role","region");
      row.setAttribute("aria-label","Customer reviews, swipe for more");
    } else {
      row.removeAttribute("tabindex"); row.removeAttribute("role"); row.removeAttribute("aria-label");
    }
  }
  sync(); window.addEventListener("resize", sync);
})();
