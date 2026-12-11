/* Grant's Guarantee site scripts. Nothing is stored or sent from this page.
   Every button only opens the visitor's own phone, Messages or Mail app. */
(function(){
  var PHONE = "+19163028443";
  var EMAIL = "gbrewer@futureford.com";
  function $(id){ return document.getElementById(id); }
  function money(n){ return "$" + Math.round(n).toLocaleString("en-US"); }
  function sms(body){ return "sms:" + PHONE + "?&body=" + encodeURIComponent(body); }
  function pct(v){ return (+v).toFixed(2).replace(/\.?0+$/,"") + "%"; }

  /* Finder quiz. The first rule whose keyword appears in the answers wins. */
  var state = {use:"", seats:"", budget:""};
  var recs = [
    {k:"Luxury",   rec:"Lincoln Navigator / Aviator", why:"Luxury and room for everyone. Ask Grant what Lincoln has on the lot."},
    {k:"Work",     rec:"Ford F-150 (or Super Duty)",  why:"Built for towing and hauling. Tell Grant your trailer weight and he will spec the right truck."},
    {k:"Off-road", rec:"Ford Bronco",                 why:"Removable top, real 4x4 hardware, and Roseville is about an hour from the trails."},
    {k:"Fun",      rec:"Ford Mustang GT / Mach-E",    why:"Performance without the premium brand price tag."},
    {k:"3 rows",   rec:"Ford Explorer / Expedition",  why:"Three rows and family ready."},
    {k:"",         rec:"Ford F-150 / Explorer",       why:"Grant's two most versatile picks. He will narrow it down by text in minutes."}
  ];
  function updateFinder(){
    var hay = state.use + " " + state.seats + " " + state.budget;
    var pick = recs[recs.length-1];
    for(var i=0;i<recs.length;i++){ if(recs[i].k && hay.indexOf(recs[i].k) > -1){ pick = recs[i]; break; } }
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

  /* Payment estimator */
  var price=$("price"), down=$("down"), term=$("term"), apr=$("apr"), tax=$("tax");
  function calc(){
    var P=+price.value, D=+down.value, n=+term.value, r=(+apr.value)/100/12, t=(+tax.value)/100;
    var taxAmt = P*t;
    var loan = Math.max(P + taxAmt - D, 0), pay;
    if(r === 0){ pay = n ? loan/n : 0; } else { pay = loan * r / (1 - Math.pow(1+r,-n)); }
    var aprTxt = (+apr.value).toFixed(1) + "%";
    $("priceVal").textContent = money(P);
    $("taxVal").textContent = pct(tax.value) + " (" + money(taxAmt) + ")";
    $("downVal").textContent = money(D);
    $("aprVal").textContent = aprTxt;
    $("payOut").textContent = money(pay) + "/mo";
    $("payDetail").textContent = money(P) + " price + " + money(taxAmt) + " est. tax, title, licensing & fees (" + pct(tax.value) + ") · " + money(loan) + " financed · " + n + " months · " + aprTxt + " APR";
    $("paySms").href = sms("Hi Grant, I ran the payment estimator on your site: " + money(P) + " vehicle + " + money(taxAmt) + " estimated tax, title, licensing and fees (" + pct(tax.value) + "), " + money(D) + " down, " + n + " months at " + aprTxt + " = about " + money(pay) + "/mo. Can you give me the real number?");
  }
  [price,down,term,apr,tax].forEach(function(el){ el.addEventListener("input",calc); el.addEventListener("change",calc); });
  calc();

  /* Lead form builds a text or an email in the visitor's own app */
  var fields = ["fName","fVehicle","fBudget","fTrade","fWhen","fNotes"];
  function leadBody(){
    var v = {}; fields.forEach(function(id){ v[id] = $(id).value.trim(); });
    var lines = ["Hi Grant, I'm shopping through your website."];
    if(v.fName) lines.push("Name: " + v.fName);
    if(v.fVehicle) lines.push("Vehicle I want: " + v.fVehicle);
    if(v.fBudget) lines.push("Budget / payment target: " + v.fBudget);
    lines.push("Trade-in: " + v.fTrade);
    lines.push("Timeline: " + v.fWhen);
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
