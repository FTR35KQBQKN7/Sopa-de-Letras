/* Lógica do jogo: configuração, grelha, turnos, pontos e dicas */

let POOL=[],MODES={};
const $=id=>document.getElementById(id),D=[[0,1],[1,0],[1,1],[-1,1]],BIT=[1,2,4,4],NS=[18,19,20,22,23,24];
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const fmt=s=>(s/60|0)+":"+String(s%60).padStart(2,"0"),msg=t=>$("msg").textContent=t,fp=n=>String(+n.toFixed(2)).replace(".",",");
const KEYS=["time","bonus","ppw","hint","pen","cnt"];
let np=1,mode="calmo",CFG,PL=[],cur=0,W=[],SEC=0,G,P,O,N,found=new Map(),start=null,tick,tleft=180,el_=0,solo=true,lim=true,fast=false,over=true;
function toast(t){const e=$("toast");e.textContent=t;e.classList.add("on");setTimeout(()=>e.classList.remove("on"),1500)}
function confetti(){for(let i=0;i<40;i++){const s=document.createElement("span");s.className="cf";s.textContent=["🎉","⭐","✨","📡","🏆"][i%5];s.style.left=Math.random()*100+"vw";s.style.animationDelay=Math.random()*1.5+"s";document.body.appendChild(s);setTimeout(()=>s.remove(),5500)}}
/* configuração */
function setN(n){const old=[...document.querySelectorAll("#ni input")].map(i=>i.value);np=n;
 document.querySelectorAll("#nbs .nb").forEach(b=>b.classList.toggle("on",+b.dataset.n===n));
 $("ni").innerHTML=Array.from({length:n},(_,i)=>`<label>Jogador ${i+1}<input maxlength="16" id="pn${i}" placeholder="Nome" value="${esc(old[i]||"")}"></label>`).join("");info()}
function info(){const a=+$("c_cnt").value>0?Math.min(29,Math.round(+$("c_cnt").value)):Math.min(29,12+4*(np-1));$("info").textContent=a+" termos + 1 secreto · grelha de "+NS[np-1]+"×"+NS[np-1]+" ou mais"}
function setMode(m){mode=m;const c=MODES[m];document.querySelectorAll("#modes .nb").forEach(b=>b.classList.toggle("on",b.dataset.m===m));
 if(m!=="custom"){KEYS.forEach(k=>$("c_"+k).value=c[k]);$("c_sl").checked=c.sl}
 KEYS.forEach(k=>$("c_"+k).disabled=m!=="custom");$("c_sl").disabled=m!=="custom";$("mdesc").textContent=c.d;info()}
for(let i=1;i<=6;i++){const b=document.createElement("button");b.className="nb";b.dataset.n=i;b.textContent=i;b.onclick=()=>setN(i);$("nbs").appendChild(b)}

$("c_cnt").oninput=info;
function readCFG(){const num=(k,d)=>{const v=parseFloat(String($("c_"+k).value).replace(",","."));return isNaN(v)?d:v};
 CFG={time:Math.max(5,num("time",180)),bonus:Math.max(0,num("bonus",0)),ppw:num("ppw",1),hint:Math.max(0,num("hint",2)),pen:Math.max(0,num("pen",0)),cnt:Math.max(0,Math.min(29,Math.round(num("cnt",0)))),sl:$("c_sl").checked}}
/* grelha: termos podem cruzar-se; mesma direção nunca colada */
function build(){N=NS[np-1];let tries=0;
 for(;;){if(++tries%25===0)N++;
  G=Array.from({length:N},()=>Array(N).fill(""));O=Array.from({length:N},()=>Array(N).fill(0));P={};let ok=true;
  for(const w of [...W].sort((a,b)=>b[0].length-a[0].length)){let placed=false;
   for(let k=0;k<500&&!placed;k++){const di=Math.random()*4|0,d=D[di],bit=BIT[di],L=w[0].length,r=Math.random()*N|0,c=Math.random()*N|0,er=r+d[0]*(L-1),ec=c+d[1]*(L-1);
    if(er<0||er>=N||ec<0||ec>=N)continue;let fit=true;
    for(let i=0;i<L&&fit;i++){const rr=r+d[0]*i,cc=c+d[1]*i;if(G[rr][cc]&&G[rr][cc]!==w[0][i]){fit=false;break}
     for(let a=-1;a<=1&&fit;a++)for(let b=-1;b<=1;b++){const nr=rr+a,nc=cc+b;if(nr>=0&&nr<N&&nc>=0&&nc<N&&(O[nr][nc]&bit)){fit=false;break}}}
    if(!fit)continue;P[w[0]]=[];
    for(let i=0;i<L;i++){G[r+d[0]*i][c+d[1]*i]=w[0][i];O[r+d[0]*i][c+d[1]*i]|=bit;P[w[0]].push([r+d[0]*i,c+d[1]*i])}
    placed=true}
   if(!placed){ok=false;break}}
  if(ok)break}
 const A="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
 for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(!G[r][c])G[r][c]=A[Math.random()*26|0]}
function draw(){const g=$("g");g.style.gridTemplateColumns=`repeat(${N},1fr)`;g.innerHTML="";
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){const e=document.createElement("div");e.className="c";e.id="c"+r+"_"+c;e.textContent=G[r][c];e.onclick=()=>pick(r,c);g.appendChild(e)}
 $("cl").innerHTML=W.map((w,i)=>`<li id="l${i}"><span class="d">${i===SEC?"🕵️ Palavra secreta, sem pista":w[2]}</span> <span class="n">(${w[0].length} letras)</span><br><span class="t" id="t${i}"></span></li>`).join("")}
function renderSB(){$("sb").innerHTML=PL.map((p,i)=>`<span class="pl${i===cur&&!over?" on":""}">${i===cur&&!over?"🎯 ":""}${esc(p.n)} <b>${fp(p.p)}</b> pts</span>`).join("");$("hn").classList.toggle("dim",PL[cur].p<CFG.hint)}
function addP(x){PL[cur].p=Math.round((PL[cur].p+x)*100)/100;renderSB()}
function startGame(){readCFG();fast=$("o_fast").checked;musicOn=$("o_mus").checked;
 PL=Array.from({length:np},(_,i)=>({n:$("pn"+i).value.trim()||"Jogador "+(i+1),p:0}));
 solo=np===1;lim=!solo||CFG.sl;cur=0;over=false;found=new Map();start=null;el_=0;tleft=CFG.time;
 const cnt=CFG.cnt>0?CFG.cnt:Math.min(29,12+4*(np-1));
 W=[...POOL].sort(()=>Math.random()-.5).slice(0,cnt+1);SEC=W.length-1;
 build();draw();$("setup").hidden=true;$("game").hidden=false;$("res").innerHTML="";
 $("grp").textContent=PL.map(p=>p.n).join(", ");$("tot").textContent=W.length;$("ct").textContent=0;$("mo").textContent="Modo: "+MODES[mode].n+(fast?" · ⚡ escolha rápida":"");
 $("tl").textContent=lim?"⏳":"⏱";$("tm").textContent=lim?fmt(CFG.time):"0:00";$("tm").classList.remove("low");$("ps").hidden=solo;
 $("hn").textContent="💡 Dica (−"+fp(CFG.hint)+" pts)";
 $("how").textContent=fast?"Escolha rápida: toca na primeira letra e na segunda e o termo todo fica marcado. Se falhares a segunda, a seleção desaparece.":"Começa pela primeira letra e toca nas letras uma a uma, pela ordem. A cor só aparece quando acertas na segunda letra; se falhares, a seleção desaparece. Toca na última letra escolhida para cancelar.";
 msg(solo?"Boa sorte!":"Vez de "+PL[0].n);renderSB();clearInterval(tick);tick=setInterval(tk,1000);snd("start");startMusic()}
function tk(){if(over)return;if(!lim){el_++;$("tm").textContent=fmt(el_);return}
 tleft--;$("tm").textContent=fmt(Math.max(tleft,0));$("tm").classList.toggle("low",tleft<=10);
 if(tleft<=10&&tleft>0)snd("beep");
 if(tleft<=0){if(solo){msg("⏰ Tempo esgotado!");endGame(false)}else nextTurn("⏰ Tempo esgotado! ")}}
function clearSel(){(start||[]).forEach(([a,b])=>$("c"+a+"_"+b).classList.remove("sel","pend"));start=null}
function nextTurn(why){if(over)return;clearSel();cur=(cur+1)%PL.length;tleft=CFG.time;$("tm").textContent=fmt(tleft);$("tm").classList.remove("low");
 snd(why.startsWith("⏰")?"turn":"pass");setTimeout(()=>snd("turn"),250);renderSB();msg(why+"Vez de "+PL[cur].n+".");toast("Vez de "+PL[cur].n)}
function mark(w,cls){const h=W.findIndex(x=>x[0]===w)*47%360;P[w].forEach(([r,c])=>{const e=$("c"+r+"_"+c);e.classList.remove("sel","pend");if(e.classList.contains("ok")||e.classList.contains("rv"))return;e.classList.add(cls);e.style.background="hsl("+h+" 60% 72%)";e.style.color="#14233a"})}
function done(i,cls){const w=W[i];
 if(cls==="ok"){found.set(w[0],cur);addP(CFG.ppw);snd(i===SEC?"secret":"word");if(lim&&!solo||(solo&&lim)){tleft+=CFG.bonus;if(CFG.bonus)toast("+"+fp(CFG.bonus)+" s")}}else found.set(w[0],-1);
 mark(w[0],cls);$("t"+i).textContent="✓ "+w[1]+(cls==="ok"?" · "+PL[cur].n:"");$("l"+i).classList.add("f");$("ct").textContent=found.size;renderSB()}
function pick(r,c){
 if(over)return;start=start||[];const el=$("c"+r+"_"+c),L=start.length;
 const clr=()=>{start.forEach(([a,b])=>$("c"+a+"_"+b).classList.remove("sel","pend"));start=[]};
 if(L&&start[L-1][0]===r&&start[L-1][1]===c){clr();msg("Seleção cancelada.");return}
 if(L===0){snd("tick",0);start=[[r,c]];el.classList.add("pend");msg("");return}
 const nw=start.concat([[r,c]]);
 const m=W.findIndex(w=>{if(found.has(w[0]))return false;const p=P[w[0]];return nw.length<=p.length&&nw.every((x,i)=>x[0]===p[i][0]&&x[1]===p[i][1])});
 if(m<0){snd("bad");el.classList.add("bad");setTimeout(()=>el.classList.remove("bad"),400);let pm="";if(CFG.pen>0){addP(-CFG.pen);pm=" (−"+fp(CFG.pen)+" pts)"}
  if(L===1){clr();msg("Não era por aí. Começa outra vez pela primeira letra de um termo."+pm)}else msg("Essa letra não continua o termo. Tenta outra ou toca na última letra escolhida para cancelar."+pm);return}
 if(L===1){const f=$("c"+start[0][0]+"_"+start[0][1]);f.classList.remove("pend");f.classList.add("sel")}
 snd("tick",nw.length);start=nw;el.classList.add("sel");msg("");
 if(nw.length===W[m][0].length||(fast&&nw.length===2)){start=null;done(m,"ok");if(found.size===W.length)endGame(false);else msg(m===SEC?"🕵️ Encontraste a palavra secreta: "+W[m][1]+"!":"Muito bem: "+W[m][1]+"! +"+fp(CFG.ppw)+" pts")}}
function endGame(rev){over=true;clearInterval(tick);stopMusic();if(rev)W.forEach((w,i)=>{if(!found.has(w[0]))done(i,"rv")});renderSB();
 const mx=Math.max(...PL.map(p=>p.p)),ws=PL.filter(p=>p.p===mx),rk=[...PL].sort((a,b)=>b.p-a.p).map((p,i)=>(i+1)+". "+esc(p.n)+" — "+fp(p.p)+" pts").join("<br>");
 $("res").innerHTML=`<div class="card res"><h2>${solo?"Fim de jogo!":ws.length>1?"🤝 Empate!":"🏆 Vencedor: "+esc(ws[0].n)}</h2><p>${rk}</p>${solo&&!lim?"<p>Tempo: "+$("tm").textContent+"</p>":""}</div>`;
 snd("win");if(!rev&&found.size===W.length)confetti();$("res").scrollIntoView({behavior:"smooth"})}
$("hn").onclick=()=>{if(over)return;
 if(PL[cur].p<CFG.hint){snd("bad");msg("Precisas de pelo menos "+fp(CFG.hint)+" pontos para pedir uma dica.");return}
 let i=W.findIndex((w,k)=>k!==SEC&&!found.has(w[0]));if(i<0)i=W.findIndex(w=>!found.has(w[0]));if(i<0)return;
 addP(-CFG.hint);const[r,c]=P[W[i][0]][0],e=$("c"+r+"_"+c);e.classList.add("hint");setTimeout(()=>e.classList.remove("hint"),3000);
 msg("Dica (−"+fp(CFG.hint)+" pts): a letra a piscar é o início de um termo com "+W[i][0].length+" letras"+(i===SEC?" (o secreto!).":" ("+W[i][2]+")"));snd("hint")};
$("ps").onclick=()=>nextTurn("Passou à frente. ");
$("mu").onclick=()=>{mute=!mute;$("mu").textContent=mute?"🔇":"🔊"};
$("mm").onclick=()=>{musicOn=!musicOn;$("mm").style.opacity=musicOn?1:.4;if(musicOn&&!over)startMusic();else stopMusic()};
$("so").onclick=()=>{if(!over)endGame(true)};
$("nw").onclick=()=>{over=true;clearInterval(tick);stopMusic();$("game").hidden=true;$("setup").hidden=false;$("res").innerHTML=""};
$("go").onclick=startGame;
/* Carrega os dados (JSON) e arranca */
function init(){for(const m in MODES){const b=document.createElement("button");b.className="nb md";b.dataset.m=m;b.textContent=MODES[m].n;b.onclick=()=>setMode(m);$("modes").appendChild(b)}setN(1);setMode("calmo")}
Promise.all([fetch("data/termos.json").then(r=>r.json()),fetch("data/modos.json").then(r=>r.json())])
 .then(([t,m])=>{POOL=t.map(x=>[x.chave,x.termo,x.definicao]);MODES=m;init()})
 .catch(()=>{$("setup").innerHTML='<h2>⚠️ Não foi possível carregar os dados</h2><p>Se abriste o index.html diretamente do computador, corre o ficheiro <b>iniciar-servidor.bat</b> (ou lê o README.md) e abre http://localhost:8000</p>'});
