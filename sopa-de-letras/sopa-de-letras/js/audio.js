/* Áudio: efeitos sonoros e música de fundo (3 temas, com tensão crescente) */
let mute=false,AC,musicOn=true,mus=null;
function ac(){AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();return AC}
function snd(k,x){if(mute)return;try{ac();
const T={tick:[[520+(x||0)*45,.07]],bad:[[190,.22,"sawtooth"]],word:[[523,.09],[659,.09],[784,.18]],win:[[523,.12],[659,.12],[784,.12],[1047,.18],[784,.1],[1047,.4]],secret:[[392,.1],[523,.1],[659,.1],[784,.1],[1047,.1],[1319,.45]],turn:[[440,.1,"triangle"],[587,.18,"triangle"]],beep:[[880,.08,"square",.05]],pass:[[600,.07,"triangle"],[400,.12,"triangle"]],hint:[[1200,.08],[1500,.08],[1800,.14]],pop:[[700,.04,"sine",.08]],start:[[392,.1],[494,.1],[587,.1],[784,.3]]}[k];
let t=AC.currentTime+.01;for(const[f,d,ty,v]of T){const o=AC.createOscillator(),g=AC.createGain();o.type=ty||"sine";o.frequency.value=f;g.gain.setValueAtTime(v||.15,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d);t+=d}}catch(e){}}
document.addEventListener("click",e=>{if(e.target.closest("button"))snd("pop")});
/* música: 3 temas em loop, sai um ao acaso */
const bs=(r,d,n)=>r.flatMap(x=>Array(n).fill([x,d])),mk=(l,ty,v,role)=>{let t=0;const o=[];for(const[m,d]of l){if(m)o.push([t,m,d*.9,ty,v,role]);t+=d}return{o,len:t}};
const TUNES=[];
[[96,[[72,1],[76,1],[79,1],[76,1],[77,1],[81,1],[84,1],[81,1],[79,1],[83,1],[86,1],[83,1],[84,2],[79,1],[72,1]],bs([48,53,55,48],1,4),"triangle","sine",1],
[140,[[69,.5],[72,.5],[76,.5],[72,.5],[69,.5],[72,.5],[76,1],[65,.5],[69,.5],[72,.5],[69,.5],[65,.5],[69,.5],[72,1],[67,.5],[72,.5],[76,.5],[72,.5],[67,.5],[72,.5],[79,1],[71,.5],[74,.5],[79,.5],[74,.5],[71,.5],[74,.5],[79,1]],bs([45,41,48,43],1,4),"square","triangle",.35],
[108,[[74,1],[72,.5],[69,.5],[65,1],[69,1],[70,1],[69,.5],[65,.5],[62,1],[65,1],[72,1],[67,.5],[64,.5],[60,1],[64,1],[69,1],[73,.5],[76,.5],[81,2]],bs([38,34,36,33],2,2),"sawtooth","triangle",.3]
].forEach(([bpm,mel,bass,mt,bt,v])=>{const a=mk(mel,mt,v,0),b=mk(bass,bt,.9,1);TUNES.push({bpm,len:Math.max(a.len,b.len),ev:[...a.o,...b.o].sort((x,y)=>x[0]-y[0])})});
function note(m,at,d,ty,v){const o=AC.createOscillator(),g=AC.createGain();o.type=ty;o.frequency.value=440*2**((m-69)/12);g.gain.setValueAtTime(.0001,at);g.gain.linearRampToValueAtTime(.05*v,at+.02);g.gain.exponentialRampToValueAtTime(.001,at+Math.max(d,.05));o.connect(g);g.connect(AC.destination);o.start(at);o.stop(at+d+.05)}
function tens(){if(over||!lim)return 0;const w=Math.min(30,CFG.time);return Math.max(0,Math.min(1,(w-tleft)/w))}
function stopMusic(){clearInterval(mus);mus=null}
function startMusic(){stopMusic();if(!musicOn)return;try{ac()}catch(e){return}
 const tn=TUNES[Math.random()*TUNES.length|0],base=60/tn.bpm;let i=0,loop=0,lb=0,lt=AC.currentTime+.1;
 mus=setInterval(()=>{for(;;){const e=tn.ev[i],b=e[0]+loop*tn.len,x=tens(),spb=base/(1+x*1.1),at=lt+(b-lb)*spb;if(at>AC.currentTime+.6)break;const sh=Math.round(x*7),dur=e[2]*spb,v=e[4]*(1+x*.7);note(e[1]+sh,at,dur,e[3],v);if(e[5]===0&&x>.45)note(e[1]+sh+6,at,dur,"sawtooth",v*.5);lb=b;lt=at;if(++i>=tn.ev.length){i=0;loop++}}},200)}
