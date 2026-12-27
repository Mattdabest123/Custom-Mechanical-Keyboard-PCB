// Tests for simulator/boards.js. Run: node tests/boards.test.js [folder or file of converted VIA layouts]
const fs=require("fs"),path=require("path"),assert=require("assert"),root=path.join(__dirname,"..");
const B=new Function(fs.readFileSync(path.join(root,"simulator/boards.js"),"utf8")+";return{readCode,unpackOptions,parseBoard,nameKeys,onLayer,readKeymap,readOptions,readProtocol}")();
let n=0;const test=(name,f)=>Promise.resolve().then(f).then(()=>{n++},e=>{console.error("FAIL",name,"\n",e.message);process.exitCode=1});

// The KB84 as if it were a VIA layout: guessed labels must match the real table.
const W={Backspace:2,Tab:1.5,Backslash:1.5,Caps:1.75,Enter:2.25,LShift:2.25,RShift:2.75,Space:6.25,LCtrl:1.25,LFn:1.25,LAlt_Cmd:1.25,RAlt_Opt:1.25,RFn:1.25,Menu:1.25,RCtrl:1.25};
const [head,...lines]=fs.readFileSync(path.join(root,"hardware/keymap_led_map.csv"),"utf8").trim().split(/\r?\n/).map(l=>l.split(","));
const csv=lines.map(l=>Object.fromEntries(head.map((h,i)=>[h,l[i]])));
const kb84=()=>({name:"KB84",matrix:{rows:6,cols:17},layouts:{optionKeys:{},keys:csv.map(r=>{const w=W[r.key]||1;return{row:+r.row,col:+r.col,x:r.x_mm/19.05-w/2,y:r.y_mm/19.05-.5,w,h:1,r:0,rx:0,ry:0,d:false,color:/^([A-Z]|\d|Minus|Equal|LBracket|RBracket|Semicolon|Quote|Comma|Period|Slash|F\d+|Space)$/.test(r.key)?"alpha":"mod"}})}});
const tests=[
  test("KB84 labels",()=>{const b=B.nameKeys(B.parseBoard(kb84())),bad=[];
    for(const r of csv){const k=b.keys.find(k=>k.row==r.row&&k.col==r.col);if(k.kind!==r.key)bad.push(r.key+" -> "+k.kind)}
    // It can't know the bottom row's Fn keys, only that something is there.
    assert.deepEqual(bad.filter(s=>!/^(LFn|RFn|Menu|LAlt_Cmd|RAlt_Opt|LCtrl|RCtrl) /.test(s)),[])}),
  test("key codes",()=>{for(const[c,p,want]of[[4,12,{kind:"A"}],[0x5221,12,{kind:"Fn",mo:1,label:"Fn"}],[0x5102,9,{kind:"Fn",mo:2,label:"Fn 2"}],[0x21e,12,{kind:"1",shift:true}],[0x4204,12,{kind:"A"}],[0x2204,12,{kind:"A"}],[0x6204,9,{kind:"A"}],[1,12,null],[0,12,{}],[0x7c16,12,{kind:"Esc"}],[0x5c16,9,{kind:"Esc"}],[0x7e05,12,{}],[0x106,12,{kind:"C",combo:["Ctrl"]}]])assert.deepEqual(B.readCode(c,p),want,c.toString(16)+" protocol "+p)}),
  test("layout choices",()=>assert.deepEqual(B.unpackOptions(0b1101,{layouts:{labels:["A",["B","x","y","z"],"C"]}}),[1,2,1])),
  test("held layers",()=>{const k={layers:[{kind:"A"},null,{kind:"B"}]};assert.equal(B.onLayer(k,[1]).kind,"A");assert.equal(B.onLayer(k,[1,2]).kind,"B");assert.equal(B.onLayer(k,[]).kind,"A")}),
];
const file=process.argv[2];
if(file)tests.push(test("every VIA layout",()=>{
  const all=Object.entries(JSON.parse(fs.readFileSync(file))),t={boards:0,crash:[],letters:0,some:0,none:0,dup:[]};const none=[],some=[];
  for(const[id,d]of all){t.boards++;let b;try{b=B.nameKeys(B.parseBoard(d))}catch(e){t.crash.push(d.name+": "+e.message);continue}
    assert.equal(new Set(b.keys.map(k=>k.name)).size,b.keys.length,d.name+" repeats a key name");
    assert(b.keys.every(k=>[k.x,k.y,k.w,k.h].every(Number.isFinite)&&k.x>0&&k.x<b.bw+.01&&k.y>0&&k.y<b.bh+.01),d.name+" has a key outside the case");
    const kinds=b.keys.map(k=>k.kind).filter(Boolean),let_=[..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"].filter(c=>kinds.includes(c)).length;
    if(let_===26)t.letters++;else if(let_){t.some++;some.push(b.name+" "+let_)}else{t.none++;none.push(b.name+" ("+b.keys.length+")")}}
  console.log({...t,crash:t.crash.slice(0,20)});if(process.argv[3])console.log("SOME",some.slice(0,60).join(", "),"\nNONE",none.filter(s=>+s.match(/\((\d+)\)$/)[1]>36).filter((_,i)=>i%3===0).slice(0,70).join(", "));
  assert.equal(t.crash.length,0)}));
Promise.all(tests).then(()=>console.log(n+" of "+tests.length+" tests passed"));
