// ---- other keyboards: turn one of VIA's layouts into keys this page can draw.
// Nothing here touches the page, so it can be tested on its own (see tests/boards.test.js).

// Key codes as the keyboard stores them (USB HID numbers) -> the key names this page uses.
const HID={40:"Enter",41:"Esc",42:"Backspace",43:"Tab",44:"Space",45:"Minus",46:"Equal",47:"LBracket",48:"RBracket",49:"Backslash",50:"NUHS",51:"Semicolon",52:"Quote",53:"Grave",54:"Comma",55:"Period",56:"Slash",57:"Caps",
  70:"PrtSc",71:"ScrLk",72:"Pause",73:"Insert",74:"Home",75:"PgUp",76:"Delete",77:"End",78:"PgDn",79:"Right",80:"Left",81:"Down",82:"Up",83:"NumLk",84:"KPSlash",85:"KPStar",86:"KPMinus",87:"KPPlus",88:"KPEnter",98:"KP0",99:"KPDot",100:"NUBS",101:"Menu",103:"KPEqual",
  168:"Mute",169:"VolUp",170:"VolDn",171:"Next",172:"Prev",173:"Stop",174:"Play",189:"BriUp",190:"BriDn",
  224:"LCtrl",225:"LShift",226:"LAlt_Cmd",227:"LGui",228:"RCtrl",229:"RShift",230:"RAlt_Opt",231:"RGui"};
for(let i=0;i<26;i++)HID[4+i]=String.fromCharCode(65+i);
for(let i=0;i<10;i++)HID[30+i]=String((i+1)%10);
for(let i=1;i<13;i++){HID[57+i]="F"+i;HID[103+i]="F"+(i+12)}
for(let i=1;i<10;i++)HID[88+i]="KP"+i;

// One stored key code -> {kind, mo: layer while held, shift, combo, label}. The ranges moved in VIA protocol 11.
function readCode(code,proto){
  const old=proto<11,at=(a,b)=>code>=a&&code<=b,basic=c=>HID[c]?{kind:HID[c]}:{};
  if(code===0)return{};if(code===1)return null;            // null: falls through to the layer below
  if(code<256)return basic(code);
  if(at(0x100,0x1fff)){const mods=code>>8&15,b=basic(code&255);return mods===2?{...b,shift:true}:{...b,combo:["Ctrl","Shift","Alt","Win"].filter((_,i)=>mods>>i&1)}}
  if(old?at(0x6000,0x7fff):at(0x2000,0x3fff))return basic(code&255);      // tap for the key, hold for a modifier
  if(at(0x4000,0x4fff))return basic(code&255);                            // tap for the key, hold for a layer
  const layer=code&31;
  for(const[a,z]of old?[[0x5100,0x511f],[0x5800,0x581f]]:[[0x5220,0x523f],[0x52c0,0x52df]])if(at(a,z))return{kind:"Fn",mo:layer,label:"Fn"+(layer>1?" "+layer:"")};
  const tri=old?0x5f10:proto===11?0x7700:0x7c77;
  if(code===tri)return{kind:"Fn",mo:1,label:"Fn"};if(code===tri+1)return{kind:"Fn",mo:2,label:"Fn 2"};
  for(const[a,z,t]of old?[[0x5010,0x501f,"To"],[0x5200,0x521f,"Base"],[0x5300,0x531f,"Tog"],[0x5400,0x541f,"Once"]]:[[0x5200,0x521f,"To"],[0x5240,0x525f,"Base"],[0x5260,0x527f,"Tog"],[0x5280,0x529f,"Once"]])if(at(a,z))return{label:t+" "+(old&&t==="To"?code&15:layer)};
  const sp=old?{0x5c16:"Esc",0x5cd7:"LShift",0x5cd8:"RShift",0x5cd9:"RShift"}:{0x7c16:"Esc",0x7c1a:"LShift",0x7c1b:"RShift",0x7c1e:"RShift"};
  return sp[code]?{kind:sp[code]}:{};
}

// Layout choices (split Backspace, ISO Enter and so on) come packed into one number from the keyboard.
const optionSizes=def=>(def.layouts.labels||[]).map(l=>Array.isArray(l)?l.length-1:2);
function unpackOptions(bits,def){
  const width=n=>Math.max(1,Math.ceil(Math.log2(n))),out=[];
  for(const n of optionSizes(def).reverse()){const b=width(n);out.unshift(bits&(1<<b)-1);bits>>>=b}
  return out;
}

// VIA layout -> {name, keys, bw, bh, rows, cols}. Positions are in key widths.
function parseBoard(def,choice=[]){
  const raw=[...def.layouts.keys];
  for(const[g,o]of Object.entries(def.layouts.optionKeys||{}))raw.push(...(o[choice[g]??0]||o[0]||[]));
  const keys=raw.filter(k=>!k.d&&(k.row>=0||k.ei!==undefined)).map(k=>{
    const{x,y,w=1,h=1,r=0,rx=0,ry=0}=k,x2=k.x2||0,y2=k.y2||0,w2=k.w2||w,h2=k.h2||h,a=r*Math.PI/180;
    const turn=(px,py)=>[rx+(px-rx)*Math.cos(a)-(py-ry)*Math.sin(a),ry+(px-rx)*Math.sin(a)+(py-ry)*Math.cos(a)];
    const[cx,cy]=turn(x+w/2,y+h/2),L=Math.min(x,x+x2),T=Math.min(y,y+y2),R=Math.max(x+w,x+x2+w2),B=Math.max(y+h,y+y2+h2);
    return{row:Math.max(0,k.row),col:Math.max(0,k.col),x:cx,y:cy,px:x,py:y,w,h,r,rx,ry,color:k.color||"alpha",knob:k.ei!==undefined,
      extra:k.w2||k.h2?{x:x2,y:y2,w:w2,h:h2}:null,box:[turn(L,T),turn(R,T),turn(L,B),turn(R,B)]};
  });
  if(!keys.length)throw Error("This layout has no keys in it.");
  const pts=keys.flatMap(k=>k.box),X=pts.map(p=>p[0]),Y=pts.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y);
  for(const k of keys){k.x-=x0;k.px-=x0;k.rx-=x0;k.y-=y0;k.py-=y0;k.ry-=y0;delete k.box}
  keys.sort((a,b)=>Math.round(a.y)-Math.round(b.y)||a.x-b.x);
  return{name:typeof def.name==="string"?def.name:def.name.options[0],keys,bw:Math.max(...X)-x0,bh:Math.max(...Y)-y0,rows:def.matrix.rows,cols:def.matrix.cols};
}

// VIA's layouts don't say what's printed on the keys. Without the real keyboard, work it out from the shape.
function guessLabels(keys){
  const flat=keys.filter(k=>!k.knob),yOf=k=>k.y-(k.h-1)/2,left=k=>k.x-k.w/2,right=k=>k.x+k.w/2,put=(k,n)=>{if(k&&!k.kind)k.kind=n};
  const near=(a,b,g=.3)=>a&&b&&left(b)-right(a)<g&&left(b)-right(a)>-.6;
  const maxY=Math.max(...flat.map(yOf)),space=flat.filter(k=>yOf(k)>=maxY-1.3&&k.h<1.6).sort((a,b)=>b.w-a.w)[0];
  const numpad=(ks,base)=>{ // four columns, counted up from the bottom row
    const x0=Math.min(...ks.map(left)),grid=[["KP0","KP0","KPDot","KPEnter"],["KP1","KP2","KP3","KPEnter"],["KP4","KP5","KP6","KPPlus"],["KP7","KP8","KP9","KPPlus"],["NumLk","KPSlash","KPStar","KPMinus"]];
    for(const k of ks){const c=Math.floor(k.x-x0-(k.w>1.5?.6:0)),r=Math.round(base-yOf(k));
      if(c===3&&k.h<1.5&&(r===3||r===0))continue;put(k,grid[r]?.[c])}
  };
  const LET=["QWERTYUIOP","ASDFGHJKL","ZXCVBNM"].map(s=>[...s]);
  LET[0].push("LBracket","RBracket");LET[1].push("Semicolon","Quote");LET[2].push("Comma","Period","Slash");
  const NUM=[..."1234567890","Minus","Equal"];
  const wide=Math.max(...flat.map(right))-Math.min(...flat.map(left));
  if(wide<=4.3&&flat.length>=16&&flat.length<=24)return numpad(flat,maxY);
  if(!space||space.w<2){
    // Straight columns, split or not: read each column from the top.
    const cols=[];for(const k of [...flat].sort((a,b)=>a.x-b.x)){const c=cols.at(-1);if(c&&Math.abs(c.at(-1).x-k.x)<.3)c.push(k);else cols.push([k])}
    const main=cols.filter(c=>c.length>=3).map(c=>c.sort((a,b)=>a.y-b.y));
    if(main.length!==12&&main.length!==10)return;
    const pad=main.length===12?1:0,top=main.every(c=>c.length>=4)&&flat.length>=54?1:0;
    main.forEach((c,i)=>{const j=i-pad;if(top&&j>=0&&j<10)put(c[0],NUM[j]);
      for(let r=0;r<3;r++)put(c[top+r],j<0?["Tab","Caps","LShift"][r]:j<10?LET[r][j]:["Backspace","Quote","Enter"][r])});
    if(top)put(main[0][0],pad?"Esc":"1");
    return;
  }
  const row=r=>flat.filter(k=>Math.abs(yOf(k)-(yOf(space)-r))<=.5).sort((a,b)=>a.x-b.x);
  const R=[0,1,2,3,4].map(row);
  // Where a run of letter keys could start, best match for the expected position first.
  const start=(L,n,want)=>{
    const ok=[];for(let i=0;i+n<=L.length;i++){const s=L.slice(i,i+n);if(s.every(k=>k.w<1.3&&k.h<1.3)&&s.every((k,j)=>!j||left(k)-right(s[j-1])<4)&&s.filter(k=>k.color==="alpha").length>=n-2)ok.push(i)}
    // Some layouts don't color the letters. Then a wide key (Tab, Caps, Shift) has to come first.
    if(!ok.length)for(let i=1;i+n<=L.length;i++)if((want===null?L[i-1].w>=1.25:Math.abs(L[i].x-want)<.2)&&L.slice(i,i+n).every((k,j)=>k.w<1.3&&k.h<1.3&&(!j||near(L[i+j-1],k))))ok.push(i);
    if(!ok.length)return -1;return want===null?ok.find(i=>i>0)??ok[0]:ok.reduce((b,i)=>Math.abs(L[i].x-want)<Math.abs(L[b].x-want)?i:b);
  };
  const q=start(R[3],10,null);if(q<0)return;
  const Q=R[3][q].x,grid=R[2].some(k=>Math.abs(k.x-Q)<.05),turned=flat.some(k=>k.r);
  const a=start(R[2],9,Q+(grid?0:.25)),z=start(R[1],turned?7:8,Q+(grid?0:.75)),one=start(R[4],10,Q-(grid?0:.5));
  // Arrow keys: three in a row with one above the middle.
  const low=flat.filter(k=>Math.abs(yOf(k)-yOf(space))<=.5&&k.x>space.x&&k.w<1.2).sort((a,b)=>a.x-b.x);
  for(let i=0;i+2<low.length;i++){const[l,d,r]=low.slice(i,i+3),u=flat.find(k=>Math.abs(k.x-d.x)<.3&&d.y-k.y>.8&&d.y-k.y<1.4&&k.w<1.3);
    if(u&&near(l,d,.15)&&near(d,r,.15)&&!(z>=0&&R[1].indexOf(u)>=0&&R[1].indexOf(u)<z+10)){put(l,"Left");put(d,"Down");put(r,"Right");put(u,"Up");break}}
  const run=(L,i,names,min)=>{let j=0;for(;j<names.length;j++){const k=L[i+j];if(!k||k.kind||k.w>1.3||k.h>1.3||(j&&left(k)-right(L[i+j-1])>=4)||(j>=min&&(k.color!=="alpha"&&!near(k,L[i+j+1])||!near(L[i+j-1],k,.6))))break;k.kind=names[j]}return i+j};
  const e3=run(R[3],q,LET[0],10),e2=a<0?-1:run(R[2],a,LET[1],9),e1=z<0?-1:run(R[1],z,LET[2],7),e4=one<0?-1:run(R[4],one,NUM,10);
  const after=(L,e,n,g)=>{if(e>0&&near(L[e-1],L[e],g??.6)){put(L[e],n);return e+1}return e};
  // Right-hand ends of the letter rows, including tall ISO-style Enter keys.
  const tall=flat.find(k=>k.h>=1.8&&k.w>=1.2&&k.w<2.4&&e3>0&&left(k)-right(R[3][e3-1])<1.6&&k.x>R[3][e3-1].x);
  put(tall,"Enter");
  const x4=e4<0?-1:after(R[4],e4,"Backspace"),x3=after(R[3],e3,e4<0?"Backspace":"Backslash");
  let x2=e2;if(e2>0){if(R[2][e2]&&!R[2][e2].kind&&R[2][e2].w<1.2&&near(R[2][e2-1],R[2][e2])&&(tall||near(R[2][e2],R[2][e2+1])&&R[2][e2+1].w>=1.25))put(R[2][x2++],"NUHS");x2=after(R[2],x2,"Enter")}
  const x1=e1<0?-1:after(R[1],e1,"RShift");
  // Left-hand ends.
  put(R[3][q-1],"Tab");if(a>0)put(R[2][a-1],"Caps");
  if(z>0){if(R[1][z-1].w<1.2&&near(R[1][z-2],R[1][z-1])){put(R[1][z-1],"NUBS");put(R[1][z-2],"LShift")}else put(R[1][z-1],"LShift")}
  const above=one<0?[]:flat.filter(k=>yOf(k)<yOf(R[4][one])-.8&&yOf(k)>yOf(R[4][one])-1.8).sort((a,b)=>a.x-b.x);
  if(one>0)put(R[4][one-1],above.length>=8?"Grave":"Esc");
  if(above.length>=8){
    const edge=one>0?R[4][one-1].x:above[0].x;let i=above.findIndex(k=>Math.abs(k.x-edge)<.45);if(i<0)i=0;
    put(above[i],"Esc");let f=0;while(f<12&&above[i+1+f]&&above[i+1+f].w<1.3)put(above[i+1+f],"F"+ ++f);
    const rest=above.slice(i+1+f);if(f===12&&rest.length>=3&&!near(above[i+f],rest[0],.2))["PrtSc","ScrLk","Pause"].forEach((n,j)=>put(rest[j],n));
  }
  // To the right of the letters: Home and friends, then a number pad.
  const free=(L,x)=>x<0?[]:L.slice(x).filter(k=>!k.kind),r4=free(R[4],x4),r3=free(R[3],x3);
  const pad=r4.length===4||r4.length>=7?4:0;
  if(pad){const x0=left(r4.at(-4))-.1,x9=right(r4.at(-1))+.1;numpad(flat.filter(k=>!k.kind&&left(k)>=x0&&right(k)<=x9&&yOf(k)>=yOf(R[4][one])-.5),yOf(space))}
  const n4=free(R[4],x4).length;
  if(n4===3){["Insert","Home","PgUp"].forEach((n,i)=>put(free(R[4],x4)[0],n));["Delete","End","PgDn"].forEach(n=>put(free(R[3],x3)[0],n))}
  else if(n4===2){["Insert","PgUp"].forEach(n=>put(free(R[4],x4)[0],n));["Delete","PgDn"].forEach(n=>put(free(R[3],x3)[0],n))}
  else if(n4===1)[[R[4],x4,"Home"],[R[3],x3,"PgUp"],[R[2],x2,"PgDn"],[R[1],x1,"End"]].forEach(([L,x,n])=>put(free(L,x)[0],n));
  // Bottom row, working out from the space bar.
  put(space,"Space");const B=R[0],s=B.indexOf(space),L=[],G=[];
  for(let i=s-1;i>=0&&left(B[i+1])-right(B[i])<1.6&&(z<1||B[i].x>left(R[1][Math.max(0,z-2)])-.3);i--)L.unshift(B[i]);
  for(let i=s+1;i<B.length&&!B[i].kind&&left(B[i])-right(B[i-1])<1.6;i++)G.push(B[i]);
  const each=(ks,set)=>ks.forEach((k,i)=>put(k,set?.[i]));
  each(L,{1:["LCtrl"],2:["LCtrl","LAlt_Cmd"],3:["LCtrl","LGui","LAlt_Cmd"],4:["LCtrl","Fn","LGui","LAlt_Cmd"]}[L.length]);
  each(G,{1:["RAlt_Opt"],2:["RAlt_Opt","RCtrl"],3:["RAlt_Opt","Fn","RCtrl"],4:["RAlt_Opt","RGui","Menu","RCtrl"]}[G.length]);
}

// Give every key a unique name. codes[layer] is the keymap read from the keyboard, if there is one.
function nameKeys(board,codes,proto){
  if(codes)for(const k of board.keys){if(k.knob)continue;
    k.layers=codes.map(c=>readCode(c[k.row*board.cols+k.col]??0,proto));Object.assign(k,k.layers[0]||{})}
  else{
    guessLabels(board.keys);
    // All the letters or nothing: a half-right guess is worse than blank keys. Number pads have no letters to find.
    const kinds=new Set(board.keys.map(k=>k.kind)),letters=[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].filter(c=>kinds.has(c)).length;
    if(letters<26&&!kinds.has("KP5"))for(const k of board.keys)delete k.kind;
  }
  board.guessed=!codes&&board.keys.some(k=>k.kind);
  const used={};
  for(const k of board.keys){const base=k.kind||`Row ${k.row} col ${k.col}`,n=used[base]=(used[base]||0)+1;k.name=n>1?base+"~"+n:base}
  board.real=!!codes;return board;
}
// The key as it is right now: held layers win, and see-through keys use the layer below.
function onLayer(k,held){for(const l of [...held].sort((a,b)=>b-a)){const c=k.layers?.[l];if(c)return c;if(k.layers&&c===undefined)continue}return k.layers?k.layers[0]||{}:k}

// ---- reading a connected keyboard. Every command here only reads; nothing on the keyboard is changed.
const VIA_USAGE={usagePage:0xff60,usage:0x61};
const isVia=d=>d.collections?.some(c=>c.usagePage===VIA_USAGE.usagePage&&c.usage===VIA_USAGE.usage);
function ask(dev,bytes,match=1){
  return new Promise((ok,no)=>{
    const done=(f,v)=>{clearTimeout(t);dev.removeEventListener("inputreport",on);f(v)};
    const on=e=>{const d=new Uint8Array(e.data.buffer,e.data.byteOffset,e.data.byteLength);if(bytes.slice(0,match).every((b,i)=>d[i]===b))done(ok,d);else if(d[0]===255)done(no,Error("not supported"))};
    const t=setTimeout(()=>done(no,Error("no answer")),1000);
    dev.addEventListener("inputreport",on);const out=new Uint8Array(32);out.set(bytes);dev.sendReport(0,out).catch(e=>done(no,e));
  });
}
async function readProtocol(dev){const d=await ask(dev,[1]);return d[1]<<8|d[2]}
async function readOptions(dev){const d=await ask(dev,[2,2],2);return(d[2]<<24|d[3]<<16|d[4]<<8|d[5])>>>0}
async function readKeymap(dev,proto,rows,cols){
  const n=rows*cols,count=proto>=8?Math.min(8,(await ask(dev,[17]))[1]):4,layers=[];
  for(let l=0;l<count;l++){const out=[];
    if(proto>=8)for(let i=0;i<n;i+=14){const size=Math.min(14,n-i)*2,off=(l*n+i)*2,d=await ask(dev,[18,off>>8,off&255,size],4);for(let j=0;j<size;j+=2)out.push(d[4+j]<<8|d[5+j])}
    else for(let i=0;i<n;i++){const d=await ask(dev,[4,l,Math.floor(i/cols),i%cols],4);out.push(d[4]<<8|d[5])}
    layers.push(out)}
  return layers;
}
