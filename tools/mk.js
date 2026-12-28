const P=require('../core.js');const fs=require('fs');
const defs=[
 {name:'First twist',desc:'A loop with a few needless kinks.',n:1,t:[],steps:5,tn:1},
 {name:'Two strands',desc:'Undo it until nothing is left.',n:2,t:[],steps:7,tn:1},
 {name:'Trefoil',desc:'The simplest real knot: it will not untie. Find its three crossings.',n:2,t:[1,1,1],steps:8,tn:2},
 {name:'Hopf link',desc:'Two rings, linked. Two crossings are the least you can have.',n:2,t:[1,1],steps:9,tn:2},
 {name:'Tangle',desc:'Looks like a knot. Is it?',n:3,t:[],steps:11,tn:1},
 {name:'Figure-eight',desc:'Four crossings, and it equals its own mirror image.',n:3,t:[1,-2,1,-2],steps:9,tn:3},
 {name:'Cinquefoil',desc:'Five twists hiding in a mess.',n:3,t:[1,1,1,1,1],steps:12,tn:2},
 {name:'Big unknot',desc:'Twenty-odd crossings, one tidy loop.',n:4,t:[],steps:16,tn:1},
{name:'Borromean rings',desc:'Three rings, no two linked, yet all three are. Six crossings is the least.',n:3,t:[1,-2,1,-2,1,-2],steps:12,tn:3},
 {name:'Grand finale',desc:'Five strands of nonsense. Underneath: a single loop.',n:5,t:[],steps:24,tn:1},
];
const out=[];
for(const d of defs){
 let res=null;
 for(let seed=1;seed<400;seed++){
  let st=P.scramble({n:d.tn,w:d.t.slice()},d.steps,seed*7919);
  if(st.n<Math.min(d.n,d.tn+1))continue;
  if(st.w.length<d.t.length+5)continue;
  const j0=P.fmtJones(P.jones({n:d.tn,w:d.t}));const j1=P.fmtJones(P.jones(st));if(j0!==j1)throw new Error('jones mismatch '+d.name);
  res={seed,start:st};break}
 const sv=P.solve(res.start,{len:d.t.length,n:d.tn},150000);
 out.push({name:d.name,desc:d.desc,n:res.start.n,w:res.start.w,goal:{len:d.t.length,n:d.tn},par:sv>0?Math.min(sv,d.steps):d.steps,jones:P.fmtJones(P.jones({n:d.tn,w:d.t}))});
 console.log(d.name,res.start.n,res.start.w.length,res.start.w.join(' '),'solve',sv);
}
fs.writeFileSync(__dirname+'/../levels.js','window.LEVELS='+JSON.stringify(out)+';');
