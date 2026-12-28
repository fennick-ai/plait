// Plait core: braid words, moves, Jones polynomial via Temperley-Lieb
// word: array of nonzero ints, +i = sigma_i, -i = inverse; strands n (generators 1..n-1)
(function(root){
const abs=Math.abs;
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296}}
// ---- moves (each returns {w,n} or null) ----
function cancel(st,k){const w=st.w;if(k<0||k+1>=w.length||w[k]!==-w[k+1])return null;return{n:st.n,w:w.slice(0,k).concat(w.slice(k+2))}}
function swap(st,k){const w=st.w;if(k<0||k+1>=w.length||abs(abs(w[k])-abs(w[k+1]))<2)return null;const v=w.slice();v[k]=w[k+1];v[k+1]=w[k];return{n:st.n,w:v}}
function braid(st,k){const w=st.w;if(k<0||k+2>=w.length)return null;const a=w[k],b=w[k+1],c=w[k+2];
 if(a===c&&abs(abs(a)-abs(b))===1&&(a>0)===(b>0)){const v=w.slice();v[k]=b;v[k+1]=a;v[k+2]=b;return{n:st.n,w:v}}return null}
function insertPair(st,k,g){ // g signed: inserts g,-g before position k
 const w=st.w;if(k<0||k>w.length||!g||abs(g)>=st.n)return null;return{n:st.n,w:w.slice(0,k).concat([g,-g],w.slice(k))}}
function rotate(st){const w=st.w;if(w.length<2)return null;return{n:st.n,w:w.slice(1).concat([w[0]])}}
function unrotate(st){const w=st.w;if(w.length<2)return null;return{n:st.n,w:[w[w.length-1]].concat(w.slice(0,-1))}}
function stabilize(st,s){return{n:st.n+1,w:st.w.concat([s*st.n])}}
function destab(st,k){ // generator at k appears once and is extreme (n-1 or 1)
 const w=st.w,n=st.n;if(n<2||k<0||k>=w.length)return null;const g=abs(w[k]);
 const cnt=x=>w.filter(y=>abs(y)===x).length;
 if(g===n-1&&cnt(g)===1)return{n:n-1,w:w.slice(k+1).concat(w.slice(0,k))};
 if(g===1&&cnt(1)===1){const r=w.slice(k+1).concat(w.slice(0,k));return{n:n-1,w:r.map(x=>x>0?x-1:x+1)}}
 return null}
// Reidemeister-like free reduction of empty extra strands: if some strand has no generator touching it, closure has split unknot; allow dropping
function dropSplit(st){const n=st.n;if(n<2)return null;const used=new Set(st.w.map(abs));
 for(let g=1;g<n;g++)if(!used.has(g)){ // generator g unused: strands g and g+1 are separated
  // only remove an isolated end strand
 }
 if(!used.has(n-1))return{n:n-1,w:st.w.slice()};if(!used.has(1))return{n:n-1,w:st.w.map(x=>x>0?x-1:x+1)};return null}
// ---- permutation / components ----
function perm(st){const p=[...Array(st.n).keys()];for(const x of st.w){const i=abs(x)-1;const t=p[i];p[i]=p[i+1];p[i+1]=t}return p}
function components(st){const p=perm(st),seen=Array(st.n).fill(false);let c=0;for(let i=0;i<st.n;i++)if(!seen[i]){c++;let j=i;while(!seen[j]){seen[j]=true;j=p[j]}}return c}
function writhe(st){return st.w.reduce((a,x)=>a+(x>0?1:-1),0)}
// ---- Laurent polynomials in A: Map exp->coef ----
function padd(a,b,s=1){const r=new Map(a);for(const[e,c]of b){const v=(r.get(e)||0)+s*c;if(v)r.set(e,v);else r.delete(e)}return r}
function pmul(a,b){const r=new Map();for(const[e,c]of a)for(const[f,d]of b){const v=(r.get(e+f)||0)+c*d;if(v)r.set(e+f,v);else r.delete(e+f)}return r}
function pshift(a,s,k=1){const r=new Map();for(const[e,c]of a)r.set(e+s,c*k);return r}
// ---- Temperley-Lieb diagrams: partner array over 2n pts (0..n-1 top, n..2n-1 bottom) ----
function idDiag(n){const m=[];for(let i=0;i<n;i++){m[i]=n+i;m[n+i]=i}return m}
function eDiag(n,i){const m=idDiag(n);// i in 1..n-1 : cup/cap between strands i-1,i
 const a=i-1,b=i;m[a]=b;m[b]=a;m[n+a]=n+b;m[n+b]=n+a;return m}
function stack(n,X,Y){ // X on top, Y below. returns {m,loops}
 // nodes: X top (0..n-1) -> id t; middle row = X bottom = Y top; Y bottom
 const N=3*n,par=[...Array(N).keys()];const f=x=>par[x]===x?x:(par[x]=f(par[x]));const u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
 // map X points: top j->j, bottom n+j -> n+j (middle row at n..2n-1). Y: top j->n+j, bottom n+j->2n+j
 const mx=p=>p, my=p=>p+n;
 const adj=[];for(let p=0;p<2*n;p++){u(mx(p),mx(X[p]));u(my(p),my(Y[p]))}
 // loops: components with no top/bottom outer pt
 const outer=new Set();for(let j=0;j<n;j++){outer.add(f(j));outer.add(f(2*n+j))}
 const roots=new Set();for(let j=n;j<2*n;j++)roots.add(f(j));
 let loops=0;for(const r of roots)if(!outer.has(r))loops++;
 const m=Array(2*n);const top=[...Array(n).keys()].concat([...Array(n).keys()].map(j=>2*n+j));
 const pts=top; const rootOf={};pts.forEach((p,idx)=>{const r=f(p);(rootOf[r]=rootOf[r]||[]).push(idx)});
 for(const r in rootOf){const [a,b]=rootOf[r];m[a]=b;m[b]=a}
 return{m,loops}}
const D_=new Map([[2,1],[-2,-1]]).constructor; // placeholder keeps Map ctor
const delta=new Map([[2,-1],[-2,-1]]);
function powDelta(k){let r=new Map([[0,1]]);for(let i=0;i<k;i++)r=pmul(r,delta);return r}
// sigma_i = A*Id + A^-1 e_i ; inverse = A^-1 Id + A e_i
function bracket(st){const n=st.n;if(n===1&&st.w.length===0)return new Map([[0,1]]);
 let el=new Map([[idDiag(n).join(','),new Map([[0,1]])]]);const es=[];for(let i=1;i<n;i++)es[i]=eDiag(n,i);
 for(const x of st.w){const i=abs(x),pa=x>0?1:-1;const out=new Map();
  for(const[key,poly]of el){const D=key.split(',').map(Number);
   // identity term
   {const t=pshift(poly,pa);const o=out.get(key);out.set(key,o?padd(o,t):t)}
   {const{m,loops}=stack(n,D,es[i]);const k=m.join(',');let t=pshift(poly,-pa);if(loops)t=pmul(t,powDelta(loops));const o=out.get(k);out.set(k,o?padd(o,t):t)}}
  el=out}
 // trace closure
 let tot=new Map();for(const[key,poly]of el){const D=key.split(',').map(Number);const l=closeLoops(n,D);tot=padd(tot,pmul(poly,powDelta(l-1)))}
 return tot}
function closeLoops(n,D){const par=[...Array(2*n).keys()];const f=x=>par[x]===x?x:(par[x]=f(par[x]));const u=(a,b)=>{a=f(a);b=f(b);if(a!==b)par[a]=b};
 for(let p=0;p<2*n;p++)u(p,D[p]);for(let j=0;j<n;j++)u(j,n+j);const s=new Set();for(let p=0;p<2*n;p++)s.add(f(p));return s.size}
// Jones polynomial: Map of t-exponent*2 -> coef (t^(e/2)). Using t=A^-4
function jones(st,maxC=60){const w=writhe(st);const b=bracket(st);const f=pshift(b,-3*w,w%2===0?1:-1);
 const r=new Map();for(const[e,c]of f){r.set(-e/2,c)}// A^e = t^(-e/4) -> key e' = -e/2 (in half-powers)
 return r}
function fmtJones(j){if(!j.size)return '0';const ks=[...j.keys()].sort((a,b)=>a-b);
 return ks.map((k,i)=>{const c=j.get(k);const e=k/2;const es=Number.isInteger(e)?e:('('+k+'/2)');
  let t=e===0&&Number.isInteger(e)?'':(es===1?'t':'t^'+es);const a=Math.abs(c);const cs=(a===1&&t)?'':String(a);
  const body=cs+t||'1';return (c<0?(i?' − ':'−'):(i?' + ':''))+body}).join('')}
// ---- scramble ----
function scramble(base,steps,seed){const r=rng(seed);let st={n:base.n,w:base.w.slice()};let done=0,guard=0,last=null;
 while(done<steps&&guard++<5000){const c=Math.floor(r()*6);let nx=null,tag=c;const L=st.w.length;
  if(c<=1){const g=(1+Math.floor(r()*(st.n-1)))*(r()<.5?1:-1);if(st.n>1)nx=insertPair(st,Math.floor(r()*(L+1)),g)}
  else if(c===2){// reverse braid: bab->aba, or insert expansion? apply braid at random
   const k=Math.floor(r()*Math.max(1,L-2));nx=braid(st,k)}
  else if(c===3||c===4){const k=Math.floor(r()*Math.max(1,L-1));nx=swap(st,k)}
  else if(c===5&&r()<.45&&st.n<7){nx=stabilize(st,r()<.5?1:-1)}
  if(nx){ // limit length
   if(nx.w.length>base.w.length+Math.ceil(steps*1.1)+4)continue;st=nx;done++}}
 return st}
// ---- shortest-solution search (bounded) for par: IDA-like BFS over move graph that reduces length ----
function key(st){return st.n+':'+st.w.join(',')}
function neighbours(st,allowGrow){const out=[];const L=st.w.length;
 for(let k=0;k<L;k++){let x;
  if((x=cancel(st,k)))out.push(x);if((x=swap(st,k)))out.push(x);if((x=braid(st,k)))out.push(x);if((x=destab(st,k)))out.push(x)}
 if((x=rotate(st)))out.push(x);return out}
function solve(st,goal,maxNodes=200000){ // BFS (no growth) over canonical states; returns number of moves or -1
 const ok=s=>s.w.length<=goal.len&&s.n<=goal.n;if(ok(st))return 0;
 const seen=new Set([key(st)]);let fr=[st],d=0,cnt=0;
 while(fr.length&&cnt<maxNodes){d++;const nx=[];for(const s of fr)for(const t of neighbours(s)){const k=key(t);if(seen.has(k))continue;seen.add(k);cnt++;if(ok(t))return d;if(t.w.length<=s.w.length+0)nx.push(t);else if(t.w.length<=s.w.length)nx.push(t)}
  fr=nx}return -1}
const api={rng,cancel,swap,braid,insertPair,rotate,unrotate,stabilize,destab,dropSplit,perm,components,writhe,bracket,jones,fmtJones,scramble,solve,neighbours,key};
if(typeof module!=='undefined')module.exports=api;else root.Plait=api;
})(this);
