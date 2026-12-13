/* Anonymous usage analytics with Umami Cloud (no cookies, EU region).
   Counts visits and actions (e.g. an assessment started or a playbook opened).
   Never sends answers, scores, typed text, names or emails. */
(function(){
  var ID="319f3060-ba68-437c-b029-1339ad49d0de";
  if(location.hostname!=="franmdkso.github.io") return;
  var s=document.createElement("script");
  s.defer=true; s.src="https://cloud.umami.is/script.js";
  s.setAttribute("data-website-id",ID);
  s.setAttribute("data-domains","franmdkso.github.io");
  s.setAttribute("data-do-not-track","true");
  document.head.appendChild(s);

  var Q=[];
  function ready(){return window.umami&&typeof umami.track==="function"}
  function lang(){return (document.documentElement.lang||"").slice(0,2)}
  function area(){
    var p=location.pathname;
    if(/\/maturity\/partners\//.test(p)) return "assessments/partnership-landscape";
    if(/\/maturity\//.test(p)) return "assessments";
    if(/\/playbooks\//.test(p)) return "playbooks";
    if(/\/research\//.test(p)) return "lab";
    if(/\/selfmap\//.test(p)) return "assessments/talent-self-map";
    return /#profile/.test(location.hash)?"profile":"ask-me";
  }
  function track(name,data){
    data=data||{}; data.lang=data.lang||lang(); data.area=data.area||area();
    if(ready()) umami.track(name,data); else Q.push([name,data]);
  }
  (function flush(){ if(ready()){ while(Q.length){var x=Q.shift(); umami.track(x[0],x[1])} } else setTimeout(flush,600) })();
  window.fmTrack=track;

  /* hash routes (chapters, tabs, assessment screens) count as page views */
  addEventListener("hashchange",function(){ if(ready()) umami.track(); });

  /* results screens */
  var RES={"#results":1,"#culture-results":1,"#hx-results":1,"#engagement-results":1};
  addEventListener("hashchange",function(){ var h=location.hash.split("?")[0]; if(RES[h]) track("results_view",{screen:h.slice(1)}); });

  /* clicks */
  document.addEventListener("click",function(e){
    var t=e.target.closest&&e.target.closest("a,button"); if(!t) return;
    var href=t.getAttribute("href")||"";
    if(t.hasAttribute("data-share")) return track("copy_link",{target:t.getAttribute("data-share")||location.hash.slice(1)||"page"});
    if(t.hasAttribute("data-lang-btn")) return track("language",{to:t.getAttribute("data-lang-btn")});
    if(t.matches(".exs,[data-act='example']")) return track("example_report",{screen:location.hash.slice(1)||"start"});
    if(t.matches("[data-act='short'],[data-act='full']")) return track("assessment_start",{assessment:location.hash.slice(1)||"?",version:t.getAttribute("data-act")});
    if(t.matches("[data-mode]")) return track("assessment_start",{assessment:"talent-self-map",version:t.getAttribute("data-mode")});
    if(t.id==="seefull") return track("selfmap_full_report");
    if(t.id==="dgo") return track("selfmap_pdf");
    if(/^mailto:/.test(href)||t.matches(".js-mail,#sp-mail")) return track("contact_email");
    if(/linkedin\.com/.test(href)) return track("linkedin");
    if(/^https?:/.test(href)&&href.indexOf(location.host)<0){ try{var u=new URL(href); return track("outbound",{to:u.host+u.pathname.slice(0,60)})}catch(_){ } }
  },true);

  /* page-specific hooks, installed after the page scripts have run */
  function wrap(name,before){
    var f=window[name]; if(typeof f!=="function"||f.__fm) return;
    var w=function(){ try{before.apply(this,arguments)}catch(_){ } return f.apply(this,arguments) };
    w.__fm=1; window[name]=w;
  }
  addEventListener("DOMContentLoaded",function(){
    /* Ask Me: which card, which answer was shown (its id, never the question text) */
    wrap("startExp",function(id){ track("askme_card",{card:String(id)}) });
    wrap("ask",function(text,forced){
      if(!text||!String(text).trim()) return;
      var id="no-match"; try{ var m=forced?{item:forced}:window.match(String(text)); if(m&&m.item&&m.item.id) id=m.item.id }catch(_){ }
      track("askme_question",{answer:id,via:forced?"suggestion":"typed"});
    });
    wrap("tellMore",function(item){ track("askme_tell_more",{answer:item&&item.id||"?"}) });
    /* Talent Self-Map: completed (version only) */
    wrap("report",function(){ try{ if(location.pathname.indexOf("/selfmap/")>=0&&typeof S!=="undefined"&&S&&S.mode&&!S.__fm&&!(typeof EXAMPLE!=="undefined"&&EXAMPLE)){ S.__fm=1; track("assessment_complete",{assessment:"talent-self-map",version:S.mode}) } }catch(_){ } });
  });
})();
