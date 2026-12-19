
// Fotos de exemplo: troque cada "src" pela foto real do Pavão.
var cats=["Casamento","15 anos","Retrato"];
var fotos=[{"c": "Casamento", "r": 0.735, "g": "#10292a", "src": "a/09.jpg"}, {"c": "Esportivo", "r": 0.864, "g": "#10292a", "p": "Texugo", "src": "a/10.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10292a", "src": "a/11.jpg"}, {"c": "Comercial", "r": 0.775, "g": "#10292a", "p": "Texugo", "src": "a/12.jpg"}, {"c": "Casamento", "r": 0.778, "g": "#10292a", "src": "a/13.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10292a", "p": "Texugo", "src": "a/14.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10292a", "src": "a/15.jpg"}, {"c": "Retrato", "r": 0.792, "g": "#10292a", "p": "Texugo", "src": "a/16.jpg"}, {"c": "Casamento", "r": 0.76, "g": "#10292a", "src": "a/17.jpg"}, {"c": "Esportivo", "r": 0.915, "g": "#10292a", "p": "Texugo", "src": "a/18.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10292a", "src": "a/19.jpg"}, {"c": "Comercial", "r": 0.782, "g": "#10292a", "p": "Texugo", "src": "a/20.jpg"}, {"c": "Casamento", "r": 0.746, "g": "#10292a", "src": "a/21.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10292a", "p": "Texugo", "src": "a/22.jpg"}, {"c": "Retrato", "r": 0.666, "g": "#10292a", "p": "Texugo", "src": "a/23.jpg"}, {"c": "Esportivo", "r": 0.896, "g": "#10292a", "p": "Texugo", "src": "a/24.jpg"}, {"c": "Comercial", "r": 0.792, "g": "#10292a", "p": "Texugo", "src": "a/25.jpg"}, {"c": "Retrato", "r": 0.666, "g": "#10292a", "p": "Texugo", "src": "a/26.jpg"}, {"c": "Retrato", "r": 0.671, "g": "#10292a", "p": "Texugo", "src": "a/27.jpg"}, {"c": "Eventos", "r": 0.563, "g": "#10292a", "src": "a/28.jpg"}, {"c": "Eventos", "r": 0.562, "g": "#10292a", "src": "a/29.jpg"}, {"c": "Eventos", "r": 0.562, "g": "#10292a", "src": "a/30.jpg"}, {"c": "Esportivo", "r": 0.562, "g": "#10292a", "src": "a/31.jpg"}, {"c": "Esportivo", "r": 0.667, "g": "#10292a", "src": "a/32.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10292a", "src": "a/33.jpg"}, {"c": "Eventos", "r": 1.777, "g": "#3a2a14", "src": "a/47.jpg"}, {"c": "Eventos", "r": 0.563, "g": "#3a2a14", "src": "a/48.jpg"}, {"c": "Eventos", "r": 0.563, "g": "#3a2a14", "src": "a/49.jpg"}, {"c": "Casamento", "r": 0.667, "g": "#3a2a14", "src": "a/50.jpg"}, {"c": "Eventos", "r": 0.667, "g": "#3a2a14", "src": "a/51.jpg"}, {"c": "Casamento", "r": 0.667, "g": "#3a2a14", "src": "a/52.jpg"}, {"c": "Casamento", "r": 0.667, "g": "#3a2a14", "src": "a/53.jpg"}, {"c": "Eventos", "r": 0.562, "g": "#3a2a14", "p": "Texugo", "src": "a/54.jpg"}, {"c": "Casamento", "r": 0.667, "g": "#3a2a14", "p": "Texugo", "src": "a/55.jpg"}, {"c": "Casamento", "r": 0.667, "g": "#3a2a14", "p": "Texugo", "src": "a/56.jpg"}, {"c": "Eventos", "r": 0.563, "g": "#3a2a14", "p": "Texugo", "src": "a/57.jpg"}, {"c": "Retrato", "r": 1.5, "g": "#3a2a14", "p": "Texugo", "src": "a/58.jpg"}];
document.querySelectorAll("#chips .chip").forEach(function(c){if(c.dataset.f!=="todas"&&!fotos.some(function(x){return x.c===c.dataset.f}))c.style.display="none"});
var grid=document.getElementById("grid"),d=document.getElementById("d");
var fc="todas",fp="todos";
function draw(){grid.innerHTML="";var n0=0;fotos.forEach(function(x){
  if(fc!=="todas"&&x.c!==fc)return;if(fp!=="todos"&&(x.p||"Pavão")!==fp)return;if(fp==="todos"&&n0>=5)return;n0++;
  var b=document.createElement("button");b.className="ph";b.style.aspectRatio=x.r;
  b.style.background=x.g;b.setAttribute("aria-label","Foto de "+x.c+", abrir perfil do fotógrafo");
  if(x.src){b.innerHTML='<img alt="Foto de '+x.c+' por '+(x.p||"Pavão")+'" loading="lazy" decoding="async" src="'+x.src+'">'}
  b.innerHTML+='<span>'+x.c+'</span>';
  b.onclick=function(){go(x.p||"Pavão")};grid.appendChild(b)});var z=document.getElementById("vazio");z.style.display=n0?"none":"block";z.textContent=fp+" ainda não tem fotos aqui. Em breve."}
function openP(n){var m=document.getElementById("dm");m.innerHTML="";
  fotos.forEach(function(x){if((x.p||"Pavão")!==n)return;var e=document.createElement("div");e.style.background="center/cover url("+x.src+")";m.appendChild(e)});
  document.getElementById("dn").textContent=n;
  var im=document.querySelector('.person img[alt="'+n+'"]');document.getElementById("dav").src=im?im.src:"";
  document.getElementById("da").textContent="Agendar com "+n;
  pick([n]);
  d.showModal()}
document.getElementById("chips").onclick=function(e){var c=e.target.closest(".chip");if(!c)return;
  document.querySelectorAll("#chips .chip").forEach(function(k){k.setAttribute("aria-pressed",k===c)});fc=c.dataset.f;draw()};
document.getElementById("pchips").onclick=function(e){var c=e.target.closest(".chip");if(!c)return;
  document.querySelectorAll("#pchips .chip").forEach(function(k){k.setAttribute("aria-pressed",k===c)});fp=c.dataset.p;draw()};
function sel(n){fp=n;document.querySelectorAll("#pchips .chip").forEach(function(k){k.setAttribute("aria-pressed",k.dataset.p===n)});draw()}
document.querySelectorAll(".person").forEach(function(c){c.onclick=function(){go(c.dataset.who)}});
document.getElementById("dx").onclick=function(){d.close()};
document.getElementById("da").onclick=function(){d.close()};
d.onclick=function(e){if(e.target===d)d.close()};
var n=50,out=document.getElementById("n");
document.getElementById("m").onclick=function(){n=Math.max(0,n-5);out.textContent=n};
document.getElementById("p").onclick=function(){n=n+5;out.textContent=n};
document.getElementById("f").onsubmit=function(e){e.preventDefault();
  var v=new FormData(e.target),dt=v.get("data").split("-").reverse().join("/");
  var t="Pedido de reserva\n"+v.get("tipo")+" com "+quem()+"\n"+dt+" às "+v.get("hora")+"\n"+n+" convidados\nPacote: "+pacTxt()+"\nLocal: "+(v.get("local")||"a combinar")+"\nNome: "+v.get("nome");
  var u="https://wa.me/5547989190499?text="+encodeURIComponent(t);
  var o=document.getElementById("ok");o.style.display="block";o.textContent=t+"\n\nAbrindo o WhatsApp. Se não abrir, toque no botão.";
  var a=document.createElement("a");a.className="btn";a.href=u;a.target="_blank";a.rel="noopener";a.style.marginTop="12px";a.textContent="Enviar pelo WhatsApp";
  o.appendChild(document.createElement("br"));o.appendChild(a);
  if(AGENDA_URL){try{fetch(AGENDA_URL,{method:"POST",mode:"no-cors",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({nome:v.get("nome"),email:v.get("email"),tipo:v.get("tipo"),fotografos:quem(),pacote:pacTxt(),local:v.get("local"),data:v.get("data"),hora:v.get("hora"),convidados:n,site:v.get("site")})})}catch(x){}
    o.insertAdjacentHTML("afterbegin","<b>Pedido enviado!</b> A data fica reservada para você por 48 horas. Para garantir, o sinal de 50% é combinado pelo WhatsApp. Quando confirmar, você recebe um e-mail.<br><br>")}
  try{pixBloco(o)}catch(x){}try{o.scrollIntoView({behavior:"smooth",block:"center"})}catch(x){}try{ping("pedido")}catch(x){}try{window.open(u,"_blank","noopener")}catch(x){}};
var bloqueados=["2027-01-30"]; // dias reservados, formato AAAA-MM-DD (somados aos da agenda)
var dtIn=document.querySelector("[name=data]");dtIn.min=new Date().toISOString().slice(0,10);
dtIn.onchange=function(){var b=bloqueados.indexOf(dtIn.value)>-1;dtIn.setCustomValidity(b?"Esse dia já está reservado. Escolha outra data.":"");if(b)dtIn.reportValidity()};
var lb=document.getElementById("lb"),lbi=document.getElementById("lbi"),lbL=[],lbI=0,tx0=0;
function lbShow(i){lbI=(i+lbL.length)%lbL.length;lbi.src=lbL[lbI].src;lbi.alt=lbL[lbI].c}
function lbOpen(l,i){lbL=l;lbShow(i);lb.showModal()}
document.getElementById("lbp").onclick=function(){lbShow(lbI-1)};
document.getElementById("lbn").onclick=function(){lbShow(lbI+1)};
document.getElementById("lbx").onclick=function(){lb.close()};
lb.onclick=function(e){if(e.target===lb)lb.close()};
document.addEventListener("keydown",function(e){if(!lb.open)return;if(e.key==="ArrowLeft")lbShow(lbI-1);if(e.key==="ArrowRight")lbShow(lbI+1)});
lb.addEventListener("touchstart",function(e){tx0=e.touches[0].clientX},{passive:true});
lb.addEventListener("touchend",function(e){var d=e.changedTouches[0].clientX-tx0;if(Math.abs(d)>50)lbShow(lbI+(d<0?1:-1))});
function indis(){var old=document.getElementById("resv");if(old)old.remove();if(!bloqueados.length)return;var r=document.createElement("p");r.id="resv";r.className="sub";r.style.margin="0";r.textContent="Dias já reservados: "+bloqueados.map(function(d){return d.split("-").reverse().slice(0,2).join("/")}).join(", ");dtIn.closest(".row").after(r)}
indis();
draw("todas");
if(AGENDA_URL){var em=document.getElementById("emailw");em.style.display="";em.querySelector("input").required=true;
 try{fetch(AGENDA_URL).then(function(r){return r.json()}).then(function(j){(j.blocked||[]).forEach(function(d){if(bloqueados.indexOf(d)<0)bloqueados.push(d)});indis()}).catch(function(){})}catch(x){}}
// Dados de cada fotógrafo: preencha insta (ex.: "@fulano") e bio (frase curta). Em branco, não aparece.
var PERFIL={"Pavão":{insta:"@oguricriativo",bio:"Fotografar é rezar com os olhos: enxergar a graça onde ela mora e guardá-la pra sempre. Que cada foto seja um agradecimento.",cor:"#560C12"},"Texugo":{insta:"@texugo254",bio:"Cada rosto é obra de Deus, e eu só chego perto o bastante pra ver. Foto boa nasce de olhar com respeito e com fé.",cor:"#8E2433"}};
var ARTES=[{"c": "Design gráfico", "r": 0.8, "g": "#10292a", "src": "a/34.jpg"}, {"c": "Design gráfico", "r": 0.794, "g": "#10292a", "src": "a/35.jpg"}, {"c": "Design gráfico", "r": 0.562, "g": "#10292a", "src": "a/36.jpg"}, {"c": "Design gráfico", "r": 0.562, "g": "#10292a", "src": "a/37.jpg"}, {"c": "Design gráfico", "r": 0.778, "g": "#10292a", "src": "a/38.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#3a2a14", "p": "Texugo", "src": "a/40.jpg"}, {"c": "Retrato", "r": 0.714, "g": "#3a2a14", "p": "Texugo", "src": "a/41.jpg"}, {"c": "Retrato", "r": 0.714, "g": "#3a2a14", "src": "a/43.jpg"}, {"c": "Retrato", "r": 0.714, "g": "#3a2a14", "src": "a/44.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#3a2a14", "src": "a/45.jpg"}, {"c": "Retrato", "r": 0.667, "g": "#10321c", "src": "a/46.jpg"}];
var SEL=[];
function resumo(){[].forEach.call(document.querySelectorAll("#opts .chip"),function(c){c.setAttribute("aria-pressed",SEL.indexOf(c.dataset.n)>-1)});
  var n=SEL.length,l=quem();document.getElementById("resumo").textContent=n===0?"Sem preferência: a gente escolhe quem vai pra você.":n===1?"Você escolheu: "+l+".":n===2?"Você escolheu "+l+": um fotografa e o outro filma, ou os dois captam ângulos diferentes.":"Você escolheu os três: "+l+". Mais fotos, mais ângulos e todo mundo registrado."}
function quem(){return SEL.length?SEL.join(", ").replace(/, ([^,]*)$/," e $1"):"a definir"}
function pacTxt(){return["a definir","1 profissional","Os 2 (Pavão e Texugo)"][SEL.length]}
function pick(a){SEL=a.slice();resumo()}
document.getElementById("opts").onclick=function(e){var c=e.target.closest(".chip");if(!c)return;var i=SEL.indexOf(c.dataset.n);if(i<0)SEL.push(c.dataset.n);else SEL.splice(i,1);resumo()};
document.getElementById("todos3").onclick=function(){pick(["Pavão","Texugo"])};
resumo();
var SL={pavao:"Pavão",texugo:"Texugo"};
var home=[].slice.call(document.querySelectorAll(".wrap>nav,.wrap>header,.wrap>.tabs,.wrap>section,body>footer"));
function go(n){for(var k in SL)if(SL[k]===n)location.hash=k}
function tile(x,l){var b=document.createElement("button");b.type="button";b.setAttribute("aria-label","Ampliar foto de "+x.c);b.onclick=function(){lbOpen(l,l.indexOf(x))};b.className="ph";b.style.aspectRatio=x.r;b.style.background=x.g;b.innerHTML='<img alt="'+x.c+'" src="'+x.src+'"><span>'+x.c+'</span>';return b}
var TXS="a/39.png";
function render(n){var pf=PERFIL[n],pg=document.getElementById("pg"),av=document.querySelector('.person img[alt="'+n+'"]');
  var mine=fotos.filter(function(x){return(x.p||"Pavão")===n}),cats=[];mine.forEach(function(x){if(cats.indexOf(x.c)<0)cats.push(x.c)});
  var ig=pf.insta.replace("@","");
  pg.innerHTML='<a class="voltar" href="#equipe">\u2190 Voltar</a><div class="pgh">'+(av?'<img class="av" alt="'+n+'" src="'+av.src+'">':'')+'<div><h1>'+n+'</h1><p>'+(cats.join(" \u00b7 ")||"Fotos em breve")+'</p>'+(ig?'<a class="btn alt" target="_blank" rel="noopener" href="https://instagram.com/'+ig+'">@'+ig+'</a> ':'')+'<a class="btn" id="pgag" href="#agendar">Agendar com '+n+'</a><button class="btn alt" id="pgsh" type="button">Compartilhar</button></div></div>'+(pf.bio?'<p class="bio">'+pf.bio+'</p>':'')+(n==="Texugo"?'<img class="txsticker" alt="Texugo grafitado" src="'+TXS+'">':'')+'<div id="pgc"></div>';
  var box=document.getElementById("pgc");
  if(!mine.length)box.innerHTML='<p class="sub">As fotos do '+n+' chegam em breve.</p>';
  cats.forEach(function(c){var s=document.createElement("div");s.innerHTML='<h2>'+c+'</h2><div class="grid"></div>';var g=s.querySelector(".grid");mine.forEach(function(x){if(x.c===c)g.appendChild(tile(x,mine))});box.appendChild(s)});
  if(n==="Pavão"){var tb=document.createElement("div");tb.className="chips";tb.innerHTML='<button class="chip" aria-pressed="true" data-t="f" type="button">Fotos</button><button class="chip" aria-pressed="false" data-t="d" type="button">Design gráfico</button>';
    box.parentNode.insertBefore(tb,box);
    var dp=document.createElement("div");dp.style.display="none";dp.innerHTML='<h2>Design gráfico</h2><p class="sub">Artes pra atleta, time, evento e redes sociais. Cada arte sai por <b>R$ 45</b>.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/5547989190499?text=Oi!%20Quero%20uma%20arte%20de%20design%20gr%C3%A1fico.">Pedir minha arte</a><div class="grid" style="margin-top:22px"></div>';
    box.parentNode.appendChild(dp);ARTES.forEach(function(x){dp.querySelector(".grid").appendChild(tile(x,ARTES))});
    tb.onclick=function(e){var c=e.target.closest(".chip");if(!c)return;[].forEach.call(tb.children,function(k){k.setAttribute("aria-pressed",k===c)});var d=c.dataset.t==="d";box.style.display=d?"none":"";dp.style.display=d?"":"none"}}
  document.getElementById("pgag").onclick=function(){pick([n])};
  document.getElementById("pgsh").onclick=function(){var u=location.href,b=this;if(navigator.share){navigator.share({title:n+" · Pavtex",url:u}).catch(function(){})}else{try{navigator.clipboard.writeText(u);b.textContent="Link copiado"}catch(x){prompt("Copie o link:",u)}}};
  if(matchMedia("(prefers-color-scheme: dark)").matches)pg.style.removeProperty("--pea");else pg.style.setProperty("--pea",pf.cor)}
function route(){var k=location.hash.slice(1),pg=document.getElementById("pg"),show=SL[k],ag=document.getElementById("agendar"),pa=k==="agendar";var te=k&&document.getElementById(k);if(te&&te.getAttribute("data-tab"))setTab(te.getAttribute("data-tab"));
  home.forEach(function(e){e.style.display=pa?(e===ag?"":"none"):(show||e===ag?"none":"")});pg.style.display=show?"block":"none";document.body.classList.toggle("tx",show==="Texugo");document.body.classList.toggle("pa",pa);document.body.classList.toggle("pv",show==="Pavão");
  if(show){render(show);window.scrollTo(0,0)}else if(pa){window.scrollTo(0,0)}else if(k){var el=document.getElementById(k);if(el)el.scrollIntoView()}}
window.onhashchange=function(){route()};
document.querySelectorAll(".person").forEach(function(c){var i=PERFIL[c.dataset.who].insta,s=document.createElement("p");s.className="ig";s.textContent=i;c.insertBefore(s,c.querySelector(".ver"))});
(function(){var pf=fotos.filter(function(x){return x.c!=="Design gráfico"}).slice(0,3);document.querySelectorAll(".pol img").forEach(function(im,i){if(pf[i]){im.src=pf[i].src;im.alt="Foto de "+pf[i].c}})})();
var DEPOIMENTOS=[{"nome": "Mariana", "evento": "Casamento", "texto": "Foi uma experiência incrível! Desde o primeiro contato até a entrega das fotos, tudo foi feito com muito carinho e profissionalismo. Conseguiram registrar cada detalhe de um dia que ficará para sempre na nossa memória!"}, {"nome": "Fernanda", "evento": "Aniversário de 15 anos", "texto": "Amamos o resultado! As fotos ficaram lindas e conseguiram transmitir exatamente a emoção que sentimos naquele momento. Com certeza escolheríamos a PAVTEX novamente!"}, {"nome": "Camila", "evento": "Ensaio de família", "texto": "Foi muito especial ter a PAVTEX registrando esse momento. A equipe foi super atenciosa e conseguiu capturar momentos espontâneos que vamos guardar para sempre!"}, {"nome": "Juliana", "evento": "Casamento", "texto": "Uma experiência maravilhosa! Além da qualidade das fotos, gostamos muito da dedicação e do cuidado em cada detalhe. Recebemos lembranças que vamos guardar para a vida toda!"}, {"nome": "Beatriz", "evento": "Festa de 15 anos", "texto": "Recomendamos de olhos fechados! O trabalho ficou impecável, as fotos transmitiram muita emoção e cada registro nos fez reviver aquele dia especial. Obrigada por fazerem parte da nossa história!"}];
(function(){var dl=document.getElementById("depl");
 if(DEPOIMENTOS.length){document.getElementById("depo").style.display="";DEPOIMENTOS.forEach(function(d){var q=document.createElement("blockquote");var t=document.createElement("p");t.textContent="\u201c"+d.texto+"\u201d";q.appendChild(t);var c=document.createElement("cite");var av=document.createElement("span");av.className="dav";av.textContent=d.nome.charAt(0).toUpperCase();var nm=document.createElement("span");nm.innerHTML="<b></b><small></small>";nm.querySelector("b").textContent=d.nome;nm.querySelector("small").textContent=d.evento||"";c.appendChild(av);c.appendChild(nm);q.appendChild(c);dl.appendChild(q)})}
 var pv=fotos.filter(function(x){return !x.p&&x.c!=="Design gráfico"}),pick=[pv.filter(function(x){return x.c==="Casamento"})[0],pv.filter(function(x){return x.c==="Eventos"})[2]||pv.filter(function(x){return x.c==="Eventos"})[0]].filter(Boolean),box=document.getElementById("bas");
 pick.forEach(function(x){var w=document.createElement("div");w.className="ba";w.style.aspectRatio=x.r;
  w.innerHTML='<img alt="Depois da edi\u00e7\u00e3o" src="'+x.src+'"><img class="antes" alt="Antes da edi\u00e7\u00e3o" src="'+x.src+'"><span class="tag t1">Antes</span><span class="tag t2">Depois</span><div class="barra"></div><input type="range" min="0" max="100" value="50" aria-label="Comparar antes e depois">';
  w.querySelector("input").oninput=function(e){w.style.setProperty("--p",e.target.value+"%")};box.appendChild(w)})})();

(function(){var v=document.querySelector("#filme video");if(!v)return;v.muted=true;var go=function(){var q=v.play();if(q&&q.catch)q.catch(function(){})};go();
if("IntersectionObserver"in window)new IntersectionObserver(function(e){e[0].isIntersecting?go():v.pause()},{threshold:.25}).observe(v);
v.addEventListener("click",function(){v.paused?go():v.pause()})})();

(function(){
 var a=document.querySelector('.person img[alt="Pavão"]'),b=document.querySelector('.person img[alt="Texugo"]');
 if(a)document.getElementById("hv1").src=a.src;if(b)document.getElementById("hv2").src=b.src;
 var tp=document.getElementById("topo");window.addEventListener("scroll",function(){tp.classList.toggle("on",window.scrollY>700&&!document.getElementById("pg").offsetHeight)},{passive:true});
 tp.onclick=function(){window.scrollTo({top:0,behavior:"smooth"})};
 var q=1,st=document.getElementById("stipo"),sd=document.getElementById("sdur"),last="";
 var TAB={"Ensaio":{1:300,2:350},"Casamento":{1:{2:300,4:800,8:1300},2:{2:400,4:600,8:1200}},"XV":{2:{2:400,4:600,8:1200}}};
 var BRL=function(n){return "R$ "+n.toLocaleString("pt-BR")};
 function opts(t){var o=t==="Vídeo"?[[1,"1 hora"],[2,"2 horas"],[3,"3 horas"],[4,"4 horas"],[6,"6 horas"],[8,"8 horas"]]:t==="Evento"?[[2,"2 horas"],[4,"4 horas"],[6,"6 horas"],[8,"8 horas"]]:[[2,"2 horas"],[4,"4 horas"],[8,"8 horas ou mais"]];sd.innerHTML="";o.forEach(function(x){var e=document.createElement("option");e.value=x[0];e.textContent=x[1];sd.appendChild(e)})}
 function sim(){var t=st.value,v=document.getElementById("sval"),n=document.getElementById("snota"),dur=t!=="Ensaio"&&t!=="Arte",val=null,txt;
  if(t!==last){opts(t);last=t}
  document.getElementById("sdw").style.display=dur?"":"none";document.getElementById("sqtd").style.display=(t==="Vídeo"||t==="Arte")?"none":"";
  if(t==="Vídeo"){v.textContent=BRL(200*(+sd.value)+150);n.textContent="Gravação de R$ 200 por hora mais R$ 150 de edição do vídeo. Transporte à parte, de acordo com o local.";txt="Oi! Vi o site e quero um orçamento de vídeo ("+sd.options[sd.selectedIndex].text+" de gravação).";document.getElementById("szap").href="https://wa.me/5547989190499?text="+encodeURIComponent(txt);return}
  if(t==="Arte"){v.textContent="R$ 45 por arte";n.textContent="Cartaz, card, post ou capa. Quanto mais artes, mais fácil de combinar um pacote.";document.getElementById("szap").href="https://wa.me/5547989190499?text="+encodeURIComponent("Oi! Vi o site e quero pedir artes (R$ 45 cada).");return}
  if(t==="Ensaio")val="R$ "+TAB.Ensaio[q];
  else if(t==="Evento"&&q===2)val="R$ "+(300*(+sd.value/2)).toLocaleString("pt-BR");
  else if(TAB[t]&&TAB[t][q]&&t!=="Ensaio")val="R$ "+TAB[t][q][sd.value].toLocaleString("pt-BR");
  if(val){v.textContent=val;n.textContent=(t==="Casamento"?"Até "+(q===1?"8 horas ou mais":"10 horas")+". Hora extra: R$ 350. ":t==="XV"?"Até 12 horas. Hora extra: R$ 350. ":"")+"Transporte à parte, de acordo com o local."}
  else{v.textContent="Valor pelo WhatsApp";n.textContent=dur?"Esses valores são com os 2 profissionais. Com 1, a gente combina direto.":"Esse valor a gente combina direto."}
  txt="Oi! Vi o site e quero um orçamento. Tipo: "+t+(dur?" ("+sd.options[sd.selectedIndex].text+")":"")+". Profissionais: "+(q===1?"1":"os 2")+".";
  document.getElementById("szap").href="https://wa.me/5547989190499?text="+encodeURIComponent(txt)}
 sd.onchange=sim;
 st.onchange=sim;document.querySelectorAll("#sqtd .chip").forEach(function(c){c.onclick=function(){q=+c.dataset.q;document.querySelectorAll("#sqtd .chip").forEach(function(k){k.setAttribute("aria-pressed",k===c)});sim()}});sim();
 if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{threshold:.12});
  document.querySelectorAll(".wrap>section").forEach(function(s){if(s.id==="agendar"||s.id==="sobre")return;s.classList.add("rv");io.observe(s)})}
})();

var TABS=document.getElementById("tabs"),cur="inicio";
function setTab(t,sc){cur=t;[].forEach.call(document.querySelectorAll("section[data-tab]"),function(s){s.classList.toggle("taboff",s.getAttribute("data-tab")!==t)});[].forEach.call(TABS.querySelectorAll("button"),function(b){b.setAttribute("aria-selected",b.getAttribute("data-t")===t?"true":"false")});if(sc&&TABS.getBoundingClientRect().top<=1){var f=document.querySelector("section[data-tab]:not(.taboff)");if(f)f.scrollIntoView()}}
TABS.onclick=function(e){var b=e.target.closest("button");if(b)setTab(b.getAttribute("data-t"),1)};
document.getElementById("cf").onsubmit=function(ev){ev.preventDefault();var c=document.getElementById("cod").value.toUpperCase().replace(/\s+/g,""),m=document.getElementById("cmsg"),ok=document.getElementById("cok");ok.style.display="none";
 if(!AGENDA_URL){m.textContent="Essa área ainda não está ativa. Chama a gente no WhatsApp que a gente manda as suas fotos.";return}
 m.textContent="Procurando...";
 fetch(AGENDA_URL+"?codigo="+encodeURIComponent(c)).then(function(r){return r.json()}).then(function(j){
  if(j&&j.ok&&/^https:\/\//.test(j.link)){m.textContent="";document.getElementById("cnome").textContent="Oi, "+j.nome+"!";document.getElementById("clink").href=j.link;ok.style.display=""}
  else m.textContent=j&&j.espera?"Muitas tentativas. Espere uns minutos ou chame a gente no WhatsApp.":j&&j.expirado?"Esse código expirou. Chama a gente no WhatsApp que a gente manda de novo.":"Não achei esse código. Confira se digitou igual ao que a gente mandou, ou chame a gente no WhatsApp."
 }).catch(function(){m.textContent="Não deu para conectar agora. Tente de novo em instantes ou chame a gente no WhatsApp."})};

setTab("inicio");

route();


(function(){var mn=document.getElementById("mn"),nl=document.getElementById("nl");if(!mn)return;
 function fecha(){nl.classList.remove("on");mn.setAttribute("aria-expanded","false")}
 mn.onclick=function(){var o=nl.classList.toggle("on");mn.setAttribute("aria-expanded",o)};
 nl.onclick=function(e){if(e.target.closest("a"))fecha()};
 document.addEventListener("keydown",function(e){if(e.key==="Escape")fecha()})})();

// ---- Pix "copia e cola" (Pix estático, sem valor: a pessoa digita 50% do combinado)
function pixTlv(id,v){v=String(v);return id+("0"+v.length).slice(-2)+v}
function pixCrc(s){var c=0xFFFF;for(var i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(var j=0;j<8;j++)c=(c&0x8000)?((c<<1)^0x1021):(c<<1);c&=0xFFFF}return("000"+c.toString(16).toUpperCase()).slice(-4)}
function pixLimpa(s,n){return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^A-Za-z0-9 ]/g,"").toUpperCase().slice(0,n)}
function pixPayload(p){var b=pixTlv("00","01")+pixTlv("26",pixTlv("00","br.gov.bcb.pix")+pixTlv("01",p.chave))+pixTlv("52","0000")+pixTlv("53","986")+pixTlv("58","BR")+pixTlv("59",pixLimpa(p.nome,25)||"PAVTEX")+pixTlv("60",pixLimpa(p.cidade,15)||"JOINVILLE")+pixTlv("62",pixTlv("05","***"))+"6304";return b+pixCrc(b)}
function pixBloco(o){if(!PIX||!PIX.chave)return;var code=pixPayload(PIX),d=document.createElement("div");d.style.marginTop="18px";
 d.innerHTML='<b>Sinal de 50% por Pix</b><br>Para garantir a data, pague o sinal. O valor a gente combina pelo WhatsApp.<br>';
 var b=document.createElement("button");b.type="button";b.className="btn alt";b.style.marginTop="10px";b.textContent="Copiar Pix copia e cola";
 b.onclick=function(){try{navigator.clipboard.writeText(code).then(function(){b.textContent="Copiado!"})}catch(e){b.textContent="Não deu para copiar"}};
 d.appendChild(b);var k=document.createElement("p");k.className="sub";k.style.margin="10px 0 0";k.textContent="Cole no app do seu banco, em Pix, Pix copia e cola.";d.appendChild(k);o.appendChild(d)}
