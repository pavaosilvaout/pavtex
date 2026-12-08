// Contador de visitas sem cookies e sem dados pessoais (só soma "página + origem + dia" na planilha).
function ping(ev){try{if(!AGENDA_URL||navigator.doNotTrack==="1")return;
 fetch(AGENDA_URL+"?v="+encodeURIComponent(ev)+"&r="+encodeURIComponent(document.referrer||""),{mode:"no-cors",keepalive:true})}catch(e){}}
(function(){var pg=(location.pathname.split("/").pop()||"home").replace(/\.html$/,"")||"home";if(pg==="index")pg="home";
 try{if(!sessionStorage.getItem("v_"+pg)){sessionStorage.setItem("v_"+pg,"1");ping(pg)}}catch(e){ping(pg)}
 document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest('a[href*="wa.me"]');if(a)ping("zap-"+pg)})})();
