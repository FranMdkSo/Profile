/* Expiring share links (?for=name&k=token). Soft lock: it disables a link, it does not protect the public site.
   links.json: "off" = hashes of deactivated names; "exp" = {hash: YYYYMMDD} for links issued without a token. */
(function(){
  var SRC=document.currentScript.src;
  var P=new URLSearchParams(location.search), name=(P.get("for")||"").toLowerCase(), k=P.get("k");
  var TABS=(P.get("tabs")||"").toLowerCase().split(",").filter(Boolean);
  TABS=TABS.map(function(t){return t==="maturity"?"assessments":t});
  if(TABS.length) onlyTabs(TABS);
  if(!name && k===null) return;
  function h(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return (x>>>0).toString(36)}
  var me=SRC, root=document.documentElement;
  var d=new Date(), today=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  var hide=document.createElement("style"); hide.textContent="body{visibility:hidden!important}"; root.appendChild(hide);
  function block(){
    var lang=(P.get("lang")||"en").slice(0,2);
    var msg={en:"This link is no longer available.",fr:"Ce lien n'est plus disponible.",es:"Este enlace ya no está disponible.",ca:"Aquest enllaç ja no està disponible."};
    hide.textContent="body{visibility:hidden!important;overflow:hidden!important}#fm-gate{visibility:visible!important;position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:24px;background:#F5F2EC;color:#1C2430;font:700 20px/1.4 Georgia,serif;text-align:center}";
    function put(){var g=document.createElement("div");g.id="fm-gate";g.textContent=msg[lang]||msg.en;document.body.appendChild(g)}
    if(document.body) put(); else document.addEventListener("DOMContentLoaded",put);
  }
  function decide(cfg){
    var id=h(name), exp=null;
    if((cfg.off||[]).indexOf(id)>-1) return block();
    if(k!==null){ var t=k.split("."), n=parseInt(t[0],36); if(t.length===2 && t[1]===h(name+"|"+n+"|fm")) exp=n; }
    else if(cfg.exp && id in cfg.exp) exp=cfg.exp[id];
    if(!name || exp===null || (exp!==0 && today>exp)) return block();
    hide.remove();
  }
  fetch(new URL("links.json?t="+Date.now(),me),{cache:"no-store"}).then(function(r){return r.json()}).then(decide)
    .catch(function(){decide({})});

  /* ?tabs=ask,profile,research: show only those sections and keep the choice (and any expiry) while browsing.
     It hides, it does not protect: the other pages stay public. */
  function onlyTabs(allowed){
    var base=new URL(".",SRC).pathname;
    function section(u){
      if(u.origin!==location.origin || u.pathname.indexOf(base)!==0 || /\.(png|ico|pdf|jpg|webp|svg|json|js)$/i.test(u.pathname)) return null;
      var rest=u.pathname.slice(base.length);
      if(/^research\//.test(rest)) return "research";
      if(/^playbooks\//.test(rest)) return "playbooks";
      if(/^(maturity|selfmap)\//.test(rest)) return "assessments";
      if(rest===""||rest==="index.html") return /^#profile/.test(u.hash)?"profile":/^#ask/.test(u.hash)?"ask":"home";
      return null;
    }
    var st=document.createElement("style"); st.textContent=".tab-hide{display:none!important}"+(allowed.length===1?".mainnav{display:none!important}.brand{pointer-events:none}":""); document.documentElement.appendChild(st);
    function ok(s){return s==="home"||allowed.indexOf(s)>-1}
    function fix(){
      document.querySelectorAll("a[href]").forEach(function(a){
        var raw=a.getAttribute("href"); if(!raw||/^(mailto:|tel:|javascript:)/.test(raw)) return;
        var u; try{u=new URL(raw,location.href)}catch(e){return}
        var s=a.getAttribute("data-nav-k")||section(u); if(s===null) return;
        a.classList.toggle("tab-hide",!ok(s));
        if(ok(s) && raw.charAt(0)!=="#" && section(u)!==null && !u.searchParams.has("tabs")){
          ["tabs","for","k","lang"].forEach(function(p){var v=new URLSearchParams(location.search).get(p); if(v!==null && !u.searchParams.has(p)) u.searchParams.set(p,v)});
          a.setAttribute("href",u.href);
        }
      });
      document.querySelectorAll("[data-mode],[data-goto]").forEach(function(b){
        var m=b.getAttribute("data-mode")||b.getAttribute("data-goto");
        if(m==="ask"||m==="profile") b.classList.toggle("tab-hide",!ok(m));
      });
    }
    function start(){fix(); new MutationObserver(fix).observe(document.body,{childList:true,subtree:true})}
    if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();
  }
})();
