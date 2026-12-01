import*as F from'node:fs';const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env,D0=Date.UTC(1899,11,30),mn=Math.min,mx=Math.max,th=v=>{throw v},TO={n:0,s:1,b:2};
const E=c=>({t:'e',v:c}),N=v=>({t:'n',v}),S=v=>({t:'s',v}),B=v=>({t:'b',v}),VE=E('#VALUE!'),DE=E('#DIV/0!'),NE=E('#NUM!'),NA=E('#N/A'),RF=E('#REF!'),NM=E('#NAME?'),CI=E('#CIRC!'),BK={n:N(0),s:S(''),b:B(0)};
const tk=s=>{let a=[],i=0;while(i<s.length){let m=/^ *("([^"]|"")*"|\d+(\.\d+)?|[\w$]+|<=|>=|<>|.)/.exec(s.slice(i));if(!m)break;i+=m[0].length;m=m[1];a.push(m[0]=='"'?{k:'s',v:m.slice(1,-1).replace(/""/g,'"')}:/\d/.test(m[0])?{k:'n',v:+m}:/[A-Za-z$]/.test(m[0])?{k:'w',v:m}:{k:'o',v:m})}return a};
const ps=t=>{let p=0;const pk=()=>t[p],nx=()=>t[p++],is=v=>pk()&&pk().k=='o'&&pk().v==v,PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5},rf3=w=>{let m=/^\$?([A-Z])\$?(\d+)$/.exec(w);return m?m[1]+ +m[2]:0};
const e=m=>{let l=un();while(pk()&&pk().k=='o'&&PR[pk().v]>m){let o=nx().v;l={k:'b',o,l,r:e(PR[o])}}return l},un=()=>{if(is('-')||is('+'))return{k:'u',o:nx().v,x:un()};let x=pr();while(is('%')){nx();x={k:'%',x}}return x};
const pr=()=>{let t=nx();if(!t)return{k:'x'};if(t.k=='n'||t.k=='s')return{k:t.k,v:t.v};
if(t.k=='o'&&t.v=='('){let x=e(0);nx();return x}
if(t.k=='w'){let w=t.v.toUpperCase();
if(is('(')){nx();let a=[];if(!is(')')){a.push(e(0));while(is(',')){nx();a.push(e(0))}}nx();return{k:'f',f:w,a}}
if(w=='TRUE'||w=='FALSE')return{k:'t',v:w=='TRUE'?1:0};
let r=rf3(w);if(r){if(is(':')){nx();return{k:'g',a:r,b:rf3(nx().v.toUpperCase())}}return{k:'r',r}}}
return{k:'x'}};
return e(0)};
const rc=r=>[r.charCodeAt(0)-65,+r.slice(1)],cl=(a,b)=>{let[c1,r1]=rc(a),[c2,r2]=rc(b),o=[];for(let r=mn(r1,r2);r<=mx(r1,r2);r++)for(let c=mn(c1,c2);c<=mx(c1,c2);c++)o.push(String.fromCharCode(65+c)+r);return o};
const rfs=(n,o)=>{if(n.k=='r')o.push(n.r);else if(n.k=='g')o.push(...cl(n.a,n.b));else[n.l,n.x,n.k=='b'?n.r:0,...(n.a||[])].forEach(c=>c&&rfs(c,o))},iR=n=>n.k=='r'||n.k=='g',cO=n=>n.k=='r'?[n.r]:cl(n.a,n.b),dm=n=>{if(n.k=='r')return{h:1,w:1};let[c1,r1]=rc(n.a),[c2,r2]=rc(n.b);return{h:Math.abs(r2-r1)+1,w:Math.abs(c2-c1)+1}},tb3=n=>[cO(n),dm(n)];
const tn=v=>{if(v.t=='e')throw v;if(v.t=='n')return v;if(v.t=='b')return N(v.v?1:0);if(v.t=='k')return N(0);let m=/^([+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?)(%)?$/.exec(v.v.trim());if(!m)throw VE;return N(+m[1]/(m[5]?100:1))},tt=v=>{if(v.t=='e')throw v;if(v.t=='s')return v;if(v.t=='k')return S('');if(v.t=='b')return S(v.v?'TRUE':'FALSE');return S(v.v==0?'0':String(Number(v.v.toPrecision(15))))},tb=v=>{if(v.t=='e')throw v;if(v.t=='b')return v;if(v.t=='n')return B(v.v!=0);if(v.t=='k')return B(0);let s=v.v.toUpperCase();return s=='TRUE'?B(1):s=='FALSE'?B(0):th(VE)},ti=v=>N(Math.trunc(tn(v).v));
const cp=(l,r)=>{if(l.t=='k')l=BK[r.t]||l;if(r.t=='k')r=BK[l.t]||r;if(l.t!=r.t)return TO[l.t]-TO[r.t];if(l.t=='n')return l.v<r.v?-1:l.v>r.v?1:0;if(l.t=='s'){let a=l.v.toLowerCase(),b=r.v.toLowerCase();return a<b?-1:a>b?1:0}return(l.v?1:0)-(r.v?1:0)},lk=(vs,v,ty)=>{let b=-1;for(let i in vs){let c=vs[i];if(c.t=='k'||c.t=='e'||c.t!=v.t)continue;let m=cp(c,v);if(ty==0){if(!m)return+i}else if(m*ty>0)break;else b=+i}return b};
let C,M;const cv=r=>{if(r in M)return M[r];let c=C[r];if(!c)return{t:'k'};if(c.val)return M[r]=c.val;M[r]=CI;try{return M[r]=ev(c.ast)}catch(x){return M[r]=x}};
const bn=n=>{let o=n.o;if(o=='&')return S(tt(ev(n.l)).v+tt(ev(n.r)).v);if('=<>' .includes(o[0])){let c=cp(ev(n.l),ev(n.r));return B({'=':c==0,'<>':c!=0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o])}let a=tn(ev(n.l)).v,b=tn(ev(n.r)).v,x=o=='/'?(b==0?th(DE):a/b):o=='^'?(a==0&&b==0?th(NE):a==0&&b<0?th(DE):Math.pow(a,b)):{'+':a+b,'-':a-b,'*':a*b}[o];if(!isFinite(x))throw NE;return N(x)};
const ac=(a,l,h)=>{if(a.length<l||a.length>h)throw VE},un2=n=>{let a=ev(n.x);return n.o=='+'?a:N(-tn(a).v||0)},lv=a=>{let v=ev(a[0]);if(v.t=='k')throw NA;if(!iR(a[1]))throw VE;return v};
const cl2=n=>{let f=n.f,a=n.a;
if(f=='IF'){ac(a,2,3);return tb(ev(a[0])).v?ev(a[1]):a.length==3?ev(a[2]):B(0)}
if(f=='COUNT'){let c=0;for(let x of a)if(iR(x)){for(let r of cO(x))if(cv(r).t=='n')c++}else try{let v=ev(x);if(v.t!='k'&&(v.t!='s'||tn(v)))c++}catch(z){}return N(c)}
if(['SUM','AVERAGE','MIN','MAX'].includes(f)){ac(a,1,99);let ns=[];
for(let x of a)if(iR(x)){for(let r of cO(x)){let v=cv(r);if(v.t=='e')throw v;if(v.t=='n')ns.push(v.v)}}else ns.push(tn(ev(x)).v);
if(f[1]>'T'){let s=0;for(let v of ns){s+=v;if(!isFinite(s))throw NE}return f[0]=='S'?N(s):ns.length?N(s/ns.length):DE}
return N(ns.length?(f[1]=='I'?mn(...ns):mx(...ns)):0)}
if(f=='CONCAT'){ac(a,1,99);let o='';for(let x of a)if(iR(x)){for(let r of cO(x))o+=tt(cv(r)).v}else o+=tt(ev(x)).v;return S(o)}
if(f=='VLOOKUP'){ac(a,3,4);let v=lv(a),col=ti(ev(a[2])).v,ap=a.length==4?tb(ev(a[3])).v:1,[cs,d]=tb3(a[1]);if(col<1)throw VE;if(col>d.w)throw RF;let ix=lk(cs.filter((_,i)=>!(i%d.w)).map(cv),v,ap?1:0);if(ix<0)throw NA;return cv(cs[ix*d.w+col-1])}
if(f=='INDEX'){ac(a,2,3);if(!iR(a[0]))throw VE;let[cs,d]=tb3(a[0]);let r1=ti(ev(a[1])).v,w2=d.h==1&&d.w>1,rw=a.length==3||!w2?r1:1,cc=a.length==3?ti(ev(a[2])).v:w2?r1:1;if(rw<1||cc<1)throw VE;if(rw>d.h||cc>d.w)throw RF;return cv(cs[(rw-1)*d.w+cc-1])}
if(f=='MATCH'){ac(a,2,3);let v=lv(a),ty=a.length==3?Math.sign(ti(ev(a[2])).v):1,[cs,d]=tb3(a[1]);if(d.h>1&&d.w>1)throw NA;let ix=lk(cs.map(cv),v,ty);if(ix<0)throw NA;return N(ix+1)}
if(f=='LEFT'||f=='RIGHT'){ac(a,1,2);let s=tt(ev(a[0])).v,nn=a.length==2?ti(ev(a[1])).v:1;if(nn<0)throw VE;return S(f=='LEFT'?s.slice(0,nn):nn==0?'':s.slice(-nn))}
if(f=='LEN'){ac(a,1,1);return N(tt(ev(a[0])).v.length)}
if(f=='DATE'){ac(a,3,3);let y=ti(ev(a[0])).v,mo=ti(ev(a[1])).v,d=ti(ev(a[2])).v;if(y<1900||y>9999)throw NE;let s=(Date.UTC(y,mo-1,d)-D0)/864e5;if(s<61||s>2958465)throw NE;return N(s)}
if(f=='YEAR'||f=='MONTH'||f=='DAY'){ac(a,1,1);let s=Math.floor(tn(ev(a[0])).v);if(s<61||s>2958465)throw NE;let dt=new Date(D0+s*864e5);return N(f=='YEAR'?dt.getUTCFullYear():f=='MONTH'?dt.getUTCMonth()+1:dt.getUTCDate())}
throw NM};
const ev=n=>{let v=n.k=='n'?N(n.v):n.k=='s'?S(n.v):n.k=='t'?B(n.v):n.k=='x'?th(NM):n.k=='r'?cv(n.r):n.k=='g'?th(VE):n.k=='%'?N(tn(ev(n.x)).v/100):n.k=='u'?un2(n):n.k=='b'?bn(n):cl2(n);if(v.t=='e')throw v;return v},fm=v=>v.t=='n'?String(v.v):v.t=='s'?JSON.stringify(v.v):v.t=='b'?(v.v?'TRUE':'FALSE'):v.t=='e'?v.v:'0';
for(const id of F.readdirSync(I)){C={};M={};const Fs=[];
for(const l of F.readFileSync(I+'/'+id+'/workbook.txt','utf8').split('\n').filter(x=>x)){const[r,c]=l.split('\t');
if(c[0]=='='){C[r]={ast:ps(tk(c.slice(1)))};Fs.push(r)}
else C[r]={val:c[0]=="'"?S(c.slice(1)):c=='TRUE'||c=='FALSE'?B(c=='TRUE'?1:0):/^-?\d+(\.\d+)?$/.test(c)?N(+c):S(c)}}
const G={};for(const r of Fs){const o=[];rfs(C[r].ast,o);G[r]=o.filter(x=>C[x]?.ast)}
for(const r of Fs){let sn=[],st=[...G[r]];while(st.length){let x=st.pop();if(x==r){M[r]=CI;break}if(sn.includes(x))continue;sn.push(x);st.push(...(G[x]||[]))}}
F.mkdirSync(O+'/'+id,{recursive:true});F.writeFileSync(O+'/'+id+'/values.txt',Fs.map(r=>r+'\t'+fm(cv(r))+'\n').join(''))}
