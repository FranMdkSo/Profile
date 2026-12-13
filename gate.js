/* Expiring share links (?for=name&k=token). Soft lock: it disables a link, it does not protect the public site.
   links.json: "off" = hashes of deactivated names; "exp" = {hash: YYYYMMDD} for links issued without a token. */
(function(){
  var P=new URLSearchParams(location.search), name=(P.get("for")||"").toLowerCase(), k=P.get("k");
  if(!name && k===null) return;
  function h(s){var x=2166136261;for(var i=0;i<s.length;i++){x^=s.charCodeAt(i);x=Math.imul(x,16777619)}return (x>>>0).toString(36)}
  var me=document.currentScript.src, root=document.documentElement;
  var d=new Date(), today=d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
  var hide=document.createElement("style"); hide.textContent="body{visibility:hidden!important}"; root.appendChild(hide);
  function block(){
    var lang=(P.get("lang")||"en").slice(0,2);
    var msg={en:"This link is no longer available.",es:"Este enlace ya no está disponible.",ca:"Aquest enllaç ja no està disponible.",fr:"Ce lien n’est plus disponible."};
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
})();
