(function(){
const P=Plait,abs=Math.abs,$=s=>document.querySelector(s);
const COL=['#e86a5c','#4aa3df','#7fd17a','#e0b24a','#b58cf0','#4fd1c5','#f08cc0','#c0c8d8'];
const BG='#10131a';
const sig=x=>'σ'+(abs(x))+(x<0?'^-1':'');
const S=x=>'σ'+abs(x)+(x<0?'<sup>-1</sup>':'');
const ht=t=>t.replace(/\^(\([^)]*\)|-?\d+)/g,'<sup>$1</sup>');
const sigsvg=x=>'σ'+abs(x)+(x<0?'<tspan dy="-5" font-size="8">−1</tspan>':'');
const sub=n=>String(n);
let tab='puzzle',lv=0,st,hist,sel=null,moves=0,goal=null,par=0,best={},msg='',hintBtn=null,sandbox=false;
try{best=JSON.parse(localStorage.plait||'{}')}catch(e){}
const main=$('#main');
function save(){try{localStorage.plait=JSON.stringify(best)}catch(e){}}
function stars(m,p){return m<=p?3:m<=Math.ceil(p*1.6)?2:1}
function startLevel(i){lv=i;const L=LEVELS[i];st={n:L.n,w:L.w.slice()};goal=L.goal;par=L.par;hist=[];sel=null;moves=0;msg='';hintBtn=null;sandbox=false}
function isWin(){return goal&&st.w.length<=goal.len&&st.n<=goal.n}
function apply(ns,label){if(!ns)return;hist.push({st,sel});st=ns;moves++;msg=label||'';hintBtn=null;
 if(sel!==null)sel=Math.min(sel,st.w.length);
 if(isWin()&&!sandbox){const s=stars(moves,par);if(!best[lv]||best[lv]<s){best[lv]=s;save()}}
 render()}
function undo(){if(!hist.length)return;({st,sel}=hist.pop());moves=Math.max(0,moves-1);msg='';hintBtn=null;render()}
// ---- drawing ----
function draw(){
 const n=st.n,L=st.w.length,X0=64,DX=44,DY=42,Y0=50;
 const W=X0*2+Math.max(L+1,3)*DX+30,H=Y0+(n-1)*DY+84+n*7;
 // components colour by start row
 const p=P.perm(st),comp=Array(n).fill(-1);let cc=0;for(let i=0;i<n;i++)if(comp[i]<0){let j=i;while(comp[j]<0){comp[j]=cc;j=p[j]}cc++}
 // pos[row]=strand origin
 let at=[...Array(n).keys()];const segs=[];const ry=r=>Y0+r*DY;
 let g='';
 const cp=(x0,y0,x1,y1)=>`M${x0},${y0}C${x0+DX*.55},${y0} ${x1-DX*.55},${y1} ${x1},${y1}`;
 for(let k=0;k<L;k++){const x0=X0+k*DX,x1=x0+DX,i=abs(st.w[k])-1,pos=st.w[k]>0;
  const o=at.slice();
  const strands=[];
  for(let r=0;r<n;r++){
   if(r===i||r===i+1)continue;
   strands.push({c:comp[at[r]],d:`M${x0},${ry(r)}L${x1},${ry(r)}`,over:0,tag:0});
  }
  const a=at[i],b=at[i+1];// a goes down (i->i+1), b goes up
  const down={c:comp[a],d:cp(x0,ry(i),x1,ry(i+1))},up={c:comp[b],d:cp(x0,ry(i+1),x1,ry(i))};
  const [under,over]=pos?[up,down]:[down,up];
  for(const s of strands)g+=`<path d="${s.d}" stroke="${COL[s.c%8]}" stroke-width="5" fill="none"/>`;
  g+=`<path d="${under.d}" stroke="${COL[under.c%8]}" stroke-width="5" fill="none"/>`;
  g+=`<path d="${over.d}" stroke="${BG}" stroke-width="11" fill="none"/><path d="${over.d}" stroke="${COL[over.c%8]}" stroke-width="5" fill="none"/>`;
  at[i]=b;at[i+1]=a;
 }
 // leading/trailing stubs and closure arcs
 let cl='';const xe=X0+L*DX;
 for(let r=0;r<n;r++){
  const cEnd=comp[at[r]];
  cl+=`<path d="M${X0-26},${ry(r)}L${X0},${ry(r)}M${xe},${ry(r)}L${xe+26},${ry(r)}" stroke="${COL[cEnd%8]}" stroke-width="5" fill="none"/>`;
  const top=Y0-22-r*0;// arcs go below the braid
  const yb=ry(n-1)+26+ (n-1-r)*7, xr=xe+26+(n-1-r)*0, xl=X0-26;
  cl+=`<path d="M${xr},${ry(r)}C${xr+22},${ry(r)} ${xr+22},${yb} ${xr},${yb}L${xl},${yb}C${xl-22},${yb} ${xl-22},${ry(r)} ${xl},${ry(r)}" stroke="${COL[cEnd%8]}" stroke-width="3" fill="none" opacity=".45" stroke-dasharray="1 0"/>`;
 }
 // hit columns and labels
 let hits='';
 for(let k=0;k<=L;k++){const x=X0+k*DX;const s=sel===k;
  if(k<L){const w=st.w[k];hits+=`<rect data-k="${k}" x="${x-2}" y="${Y0-26}" width="${DX+4}" height="${(n-1)*DY+52}" fill="${s?'#7fa3f5':'transparent'}" opacity="${s?.18:1}" style="cursor:pointer"/>`;
   hits+=`<text x="${x+DX/2}" y="${ry(n-1)+(n-1)*0+ (n>0?16+0:0)+ 0}" display="none"></text>`;
   hits+=`<text data-k="${k}" x="${x+DX/2}" y="${H-30}" text-anchor="middle" font-size="12" fill="${s?'#fff':w>0?'#9fb0d0':'#e8a0a0'}" style="cursor:pointer">${sigsvg(w)}</text>`}
  else hits+=`<rect data-k="${k}" x="${x-2}" y="${Y0-26}" width="${DX}" height="${(n-1)*DY+52}" fill="${s?'#7fa3f5':'transparent'}" opacity="${s?.18:1}" style="cursor:pointer"/><text data-k="${k}" x="${x+14}" y="${H-30}" text-anchor="middle" font-size="13" fill="${s?'#fff':'#5c6682'}" style="cursor:pointer">end</text>`;
 }
 if(L===0)hits+=`<text x="${X0+DX}" y="${Y0+4}" fill="#5c6682" font-size="13" text-anchor="middle">no crossings</text>`;
 if(hintBtn&&hintBtn.k!=null&&hintBtn.k<L){const x=X0+hintBtn.k*DX;hits+=`<rect x="${x}" y="${Y0-30}" width="${DX*(hintBtn.span||1)}" height="${(n-1)*DY+60}" fill="none" stroke="#e0b24a" stroke-width="2" stroke-dasharray="5 4" rx="6" pointer-events="none"/>`}
 return `<svg id="svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${cl}${g}${hits}</svg>`;
}
function actions(){
 const k=sel,L=st.w.length;const out=[];
 const add=(id,label,ns,k2,span)=>out.push({id,label,ns,k:k2,span});
 if(k!==null&&k<L){
  add('cancel','Cancel pair',P.cancel(st,k),k,2);
  add('swap','Swap (far apart)',P.swap(st,k),k,2);
  add('braid','Braid move',P.braid(st,k),k,3);
  add('destab','Drop strand (Markov)',P.destab(st,k),k,1);
 }
 return out;
}
function allMoves(s){const r=[];const L=s.w.length;
 for(let k=0;k<L;k++){let x;
  if(x=P.cancel(s,k))r.push({k,span:2,label:'Cancel '+sig(s.w[k])+' '+sig(s.w[k+1]),ns:x});
  if(x=P.swap(s,k))r.push({k,span:2,label:'Swap '+sig(s.w[k])+' and '+sig(s.w[k+1]),ns:x});
  if(x=P.braid(s,k))r.push({k,span:3,label:'Braid move on '+[0,1,2].map(j=>sig(s.w[k+j])).join(' '),ns:x});
  if(x=P.destab(s,k))r.push({k,span:1,label:'Drop a strand using '+sig(s.w[k]),ns:x})}
 let x;if(x=P.dropSplit(s))r.push({k:null,label:'Remove idle strand',ns:x});
 if(x=P.rotate(s))r.push({k:null,label:'Rotate the word',ns:x});
 return r}
function hint(){
 if(isWin()){msg='Already there.';render();return}
 let bestM=null,bd=1e9;
 for(const m of allMoves(st)){const d=P.solve(m.ns,goal,40000);if(d>=0&&d<bd){bd=d;bestM=m}}
 if(!bestM){msg='No shrinking route found from here by plain moves. Try inserting a cancelling pair or undoing.';hintBtn=null}
 else{hintBtn=bestM;if(bestM.k!=null)sel=bestM.k;msg='Hint: '+bestM.label+'. About '+(bd+1)+' moves to go.'}
 render()}
function stat(){
 const j=P.fmtJones(P.jones(st));const comps=P.components(st);const w=P.writhe(st);
 let re=0,im=0;for(const[k,c]of P.jones(st)){const m=((k%4)+4)%4;if(m===0)re+=c;else if(m===1)im+=c;else if(m===2)re-=c;else im-=c}const det=Math.round(Math.hypot(re,im));
 const kind=st.w.length===0&&st.n===1?'unknot':comps===1?'knot':comps+'-component link';
 return `<div class="stats"><span>strands <b>${st.n}</b></span><span>crossings <b>${st.w.length}</b></span><span>writhe <b>${w}</b></span><span>determinant <b>${det}</b></span><span>closure: <b>${kind}</b></span>${goal?`<span>moves <b>${moves}</b> · par ${par}</span>`:`<span>moves <b>${moves}</b></span>`}</div><div>Jones polynomial <span class="jones">V(t) = ${ht(j)}</span></div>`}
function board(){
 const acts=actions(),L=st.w.length;
 const btn=(id,label,on,cls='')=>`<button class="btn ${cls}" data-a="${id}" ${on?'':'disabled'}>${label}</button>`;
 let h=`<div class="panel">${stat()}</div><div class="scroll" id="sc">${draw()}</div><div class="bar">`;
 for(const a of acts)h+=btn(a.id,a.label,!!a.ns,hintBtn&&hintBtn.label&&hintBtn.k===a.k&&a.ns&&P.key(a.ns)===P.key(hintBtn.ns)?'pri':'');
 if(sel===null)h+=`<span class="msg">Click a crossing to select it, then choose a move.</span>`;
 h+=`</div><div class="bar">`;
 if(sel!==null){h+=`<span style="color:#8e98ad">Insert before ${sel<L?'crossing '+(sel+1):'the end'}:</span>`;
  for(let g=1;g<st.n;g++){h+=btn('ins'+g,`σ${g} σ${g}<sup>-1</sup>`,1)+btn('ins'+-g,`σ${g}<sup>-1</sup> σ${g}`,1)}
  if(st.n<2)h+=`<span class="msg">(add a strand first)</span>`}
 h+=`</div><div class="bar">${btn('rot','Rotate left',L>1)}${btn('unrot','Rotate right',L>1)}${btn('idle','Remove idle strand',!!P.dropSplit(st))}${btn('addp','+ strand σ'+st.n,st.n<7)}${btn('addn','+ strand σ'+st.n+'<sup>-1</sup>',st.n<7)}<span style="flex:1"></span>${btn('undo','Undo',hist.length>0)}${goal?btn('hint','Hint',1)+btn('reset','Reset',1):''}</div><div class="msg" id="msg">${msg}</div>`;
 if(isWin()&&goal){const s=stars(moves,par);h+=`<div class="win"><b>${'*'.repeat(s)}${'·'.repeat(3-s)}</b> Done in ${moves} moves (par ${par}). The Jones polynomial never changed: <span class="jones">${ht(P.fmtJones(P.jones(st)))}</span>.<br><button class="btn pri" id="nextl">${lv<LEVELS.length-1?'Next puzzle →':'All puzzles done — try the Sandbox'}</button></div>`}
 return h}
function bind(){
 main.querySelectorAll('[data-k]').forEach(e=>e.onclick=()=>{const k=+e.dataset.k;sel=sel===k?null:k;render()});
 main.querySelectorAll('[data-a]').forEach(e=>e.onclick=()=>act(e.dataset.a));
 const nx=$('#nextl');if(nx)nx.onclick=()=>{if(lv<LEVELS.length-1){startLevel(lv+1);render()}else{tab='sandbox';setTab()}};
}
function act(a){
 const k=sel;
 const A=actions().find(x=>x.id===a);
 if(A&&A.ns){const lab={cancel:'Cancelled an inverse pair.',swap:'Swapped two distant crossings.',braid:'braid relation applied',destab:'Dropped a strand (Markov move).'}[a];apply(A.ns,lab);return}
 if(a.startsWith('ins')){const g=+a.slice(3);apply(P.insertPair(st,sel,g),'Inserted a cancelling pair.');return}
 if(a==='rot')apply(P.rotate(st),'Rotated: closure unchanged.');
 else if(a==='unrot')apply(P.unrotate(st),'Rotated back.');
 else if(a==='idle')apply(P.dropSplit(st),'Removed an unused strand.');
 else if(a==='addp')apply(P.stabilize(st,1),'Added a strand with a kink.');
 else if(a==='addn')apply(P.stabilize(st,-1),'Added a strand with a kink.');
 else if(a==='undo')undo();else if(a==='hint')hint();
 else if(a==='reset'){startLevel(lv);render()}
 else if(a==='load')loadWord();
}
function puzzleView(){
 let h='<div class="lvls">'+LEVELS.map((l,i)=>`<div class="lvl ${i===lv&&!sandbox?'on':''}" data-l="${i}">${i+1}. ${l.name} <span class="st">${'*'.repeat(best[i]||0)}</span></div>`).join('')+'</div>';
 const L=LEVELS[lv];
 h+=`<div class="panel"><b>${L.name}</b> — ${L.desc}<br><span class="goal">Goal: reduce to ${goal.len} crossing${goal.len===1?'':'s'} on ${goal.n} strand${goal.n===1?'':'s'}${goal.len===0&&goal.n===1?' (the plain unknot)':''}. Every move keeps the closed-up braid the same knot.</span></div>`;
 return h+board()}
const PRESETS=[['Trefoil',2,[1,1,1]],['Figure-eight',3,[1,-2,1,-2]],['Hopf link',2,[1,1]],['Borromean rings',3,[1,-2,1,-2,1,-2]],['Cinquefoil',2,[1,1,1,1,1]],['T(3,4)',3,[1,2,1,2,1,2,1,2]],['Square knot',2,[1,1,1,-1,-1,-1].map((x,i)=>x)],['Unknot',2,[1]]];
let sbInput='1 1 1',sbN=2;
function sandboxView(){
 let h=`<div class="panel"><b>Sandbox.</b> The address bar holds your braid, so you can share it. Type a braid word: numbers for generators, negative for inverses, e.g. <code>1 -2 1 -2</code>. Strands are inferred, or set below. All the moves work; there is no goal, so just explore.<div class="bar"><input type="text" id="wi" value="${sbInput}"> <button class="btn pri" data-a="load">Load</button></div><div class="bar">`+PRESETS.map((p,i)=>`<button class="btn" data-p="${i}">${p[0]}</button>`).join('')+'</div></div>';
 return h+board()}
function loadWord(){
 const t=$('#wi').value;sbInput=t;const w=t.split(/[\s,]+/).filter(Boolean).map(Number);
 if(w.some(x=>!Number.isInteger(x)||x===0)||w.length>40){msg='Could not read that word (integers, nonzero, up to 40).';render();return}
 setSand(Math.max(2,...w.map(abs).map(x=>x+1)),w)}
function setSand(n,w){try{history.replaceState(null,'','#'+n+':'+w.join(','))}catch(e){}sandbox=true;goal=null;st={n,w};hist=[];sel=null;moves=0;msg='';hintBtn=null;sbInput=w.join(' ');render()}
function learnView(){return `<div class="learn panel">
<h2>What is a braid?</h2><p>Picture <b>n</b> strings hanging side by side. A generator <code>σ<sub>i</sub></code> crosses string i over string i+1; <code>σ<sub>i</sub><sup>-1</sup></code> crosses it under. A <b>word</b> like <code>σ1 σ2<sup>-1</sup> σ1</code> is a braid, read left to right. Join the loose ends around the back (the faint arcs) and you get a knot or a link. Alexander's theorem says <i>every</i> knot arises this way.</p>
<h3>The moves</h3>
<p><b>Cancel</b>: <code>σ<sub>i</sub>σ<sub>i</sub><sup>-1</sup></code> next to each other undo. <b>Swap</b>: <code>σ<sub>i</sub></code> and <code>σ<sub>j</sub></code> commute when |i−j| >= 2. <b>Braid move</b>: <code>σ<sub>i</sub>σ<sub>i+1</sub>σ<sub>i</sub> = σ<sub>i+1</sub>σ<sub>i</sub>σ<sub>i+1</sub></code> (this is Reidemeister III). <b>Rotate</b>: move the first crossing to the end; the closure is the same loop. <b>Drop strand</b> (Markov): if the last generator σ(n−1) appears exactly once, the strand is just a kink: remove it and the strand with it. Markov's theorem says two braids close to the same knot exactly when these moves (and their reverses) connect them.</p>
<h3>The Jones polynomial</h3><p>Each crossing is expanded into two smoothings (A and A<sup>-1</sup> weights), loops are weighted −A<sup>2</sup> − A<sup>-2</sup>, and the total is corrected by the writhe. Plait does this in the Temperley–Lieb algebra, so 20+ crossings are no trouble. The result V(t) <b>does not change under any move</b>, which is why you can watch it as a check: if the polynomial isn't what you want, you can't get there. The unknot has V=1; the right trefoil is t + t<sup>3</sup> − t<sup>4</sup>; its mirror has t<sup>-1</sup>.</p>
<p>Notice: V=1 does not prove a knot is trivial. Whether some nontrivial knot has Jones polynomial 1 is an open problem.</p>
<p>The <b>determinant</b> shown beside it is |V(−1)|, another invariant: 3 for the trefoil, 5 for the figure-eight, 1 for the unknot.</p><h3>How to play</h3><p>Click a crossing to select it. The buttons that apply light up. Insert a cancelling pair when you need room to use a braid move. The par is the shortest sequence of non-growing moves my search found. Hint runs that search for you.</p></div>`}
function render(){
 if(tab==='learn'){main.innerHTML=learnView();return}
 main.innerHTML=(tab==='puzzle'?puzzleView():sandboxView());bind();
 main.querySelectorAll('[data-l]').forEach(e=>e.onclick=()=>{startLevel(+e.dataset.l);render()});
 main.querySelectorAll('[data-p]').forEach(e=>e.onclick=()=>{const p=PRESETS[+e.dataset.p];setSand(p[1],p[2].slice())});
}
function setTab(){document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));
 if(tab==='puzzle')startLevel(lv);else if(tab==='sandbox'){setSand(2,[1,1,1]);return}render()}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;setTab()});
document.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const L=st?st.w.length:0;
 if(e.key==='ArrowRight'){sel=sel===null?0:Math.min(L,sel+1);render()}else if(e.key==='ArrowLeft'){sel=sel===null?0:Math.max(0,sel-1);render()}
 else if(e.key==='u'||e.key==='z')undo();else if('csbd'.includes(e.key)&&sel!==null){const id={c:'cancel',s:'swap',b:'braid',d:'destab'}[e.key];act(id)}});
window.__plait={get st(){return st},act,apply,set sel(v){sel=v;render()},startLevel:i=>{startLevel(i);render()},hint,P,get moves(){return moves},isWin};
startLevel(0);render();
(function(){const m=/^#(\d+):(-?\d+(?:,-?\d+)*)$/.exec(location.hash);if(m){const w=m[2].split(',').map(Number);const n=+m[1];if(n>=1&&n<=8&&w.length<=40&&w.every(x=>x&&abs(x)<n)){tab='sandbox';document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===tab));setSand(n,w)}}})();
})();
