'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const LabelLinks=require('./dist/links.js');
const catalog=require('./_site/catalogue.json');
const links=new LabelLinks(catalog);
const encode=design=>links.encode(design,design.choice);

test('all picker choices have unambiguous links, even with icons switched off',()=>{
  for(const [part,[,,,fronts,sides]] of Object.entries(catalog.parts)){
    for(const front of Object.keys(fronts)){
      const paired=catalog.paired.includes(front)&&!catalog.connectors[front]?.mixed;
      for(const side of Object.keys(sides).length?Object.keys(sides):[null]){
        for(const view of paired?['both','side','top']:['both']){
          for(const showFront of [false,true])for(const showSide of side?[false,true]:[false]){
            const choice={front,side,view,showFront,showSide};
            const design={part,choice,text:'Custom',tape:6,length:35,layout:catalog.layout};
            assert.deepEqual(links.decode(encode(design)),design);
          }
        }
      }
    }
  }
});

test('changing just the key updates suggested text, while a custom caption wins',()=>{
  const hash='#label=cx_xh_housing_4';
  const design=links.decode(hash);
  assert.equal(design.text,'XH 4P F');
  assert.equal(encode(design),hash);
  assert.equal(links.decode(hash.replace('4','3')).text,'XH 3P F');
  assert.equal(links.decode('#label=bearing_f695').text,'F695');
  assert.equal(links.decode(hash+'&text=').text,'');
  assert.equal(links.decode(hash+'&text=Bin+1').text,'Bin 1');
});

test('round-trips punctuation, Unicode, every tape and all advanced fields',()=>{
  const layout={textHeight:3.2,iconHeight:2.5,endPad:3,edgePad:0.2,iconGap:0,textGap:0.5,
    face:'narrow',arrange:'stack',horizontal:'right',vertical:'bottom'};
  for(const tape of Object.keys(catalog.dots).map(Number)){
    const design={...links.decode('#label=allen&side=button&text=M3x10'),layout,tape,length:38,
      text:' Ø3 × 10 + F/M #1 & 50% = プラ '};
    const hash=encode(design);
    if(tape===4)assert.match(hash,/tape=3\.5/);
    assert.deepEqual(links.decode(new URL(hash,'https://example.com/label/').hash),design);
    assert.equal(encode(links.decode(hash)),hash);
  }
  assert.equal(encode(links.decode('#label=regular_washer&text=')),'#label=regular_washer&text=');
});

test('links cannot set print options, include a queue or import external artwork',()=>{
  const hash='#label=cx_xt30_2p2_FM_face';
  const extra={print:1,hold:1,copies:99,queue:'private',src:'https://example.com/picture.png'};
  const design=links.decode(hash);
  assert.deepEqual(links.decode(hash+'&'+new URLSearchParams(extra)),design);
  assert.equal(encode({...design,...extra}),hash);
  for(const hash of ['','#labelbench=%7B%7D','#unrelated'])assert.equal(links.decode(hash),null);
});

test('bad links fail before any settings are applied',()=>{
  for(const value of ['constructor','__proto__','unknown','allen&side=regular_washer',
      'cx_ph_housing_2&side=cap','cx_ph_housing_2&view=foo','regular_nut&hide=side',
      ...['length=25','length=35.1','length=151','tape=7','tape=NaN','textHeight=Infinity',
        'iconHeight=0','iconGap=-1','endPad=11','edgePad=','face=__proto__','arrange=other',
        'horizontal=top','vertical=left','text=%0A','text=%zz','text='+'X'.repeat(61),
        'text=&hide=front','text='+'X'.repeat(2048)].map(x=>'bearing_608&'+x)]){
    assert.throws(()=>links.decode('#label='+value),/Invalid label link/);
  }
});

test('browser edits replace the current URL and Copy link shares a portable design',async()=>{
  const vm=require('node:vm'),fs=require('node:fs');
  for(const web of [true,false]){
    const elements={},writes=[],copies=[];
    const location=new URL(web?'https://example.com/bench/?mode=demo':'http://127.0.0.1:7710/');
    location.hash='#label=cx_xh_housing_4';
    const scope=vm.createContext({
      URL,location,LabelLinks,data:catalog,PrintHistory:require('./dist/history.js'),
      history:{state:{id:123},replaceState(state,title,hash){writes.push([state,hash]);location.hash=hash}},
      navigator:{clipboard:{writeText:async url=>copies.push(url)}},
      window:{webRenderer:web?{}:null,addEventListener(){}},
      document:{
        body:{append(){}},createElement:()=>({setAttribute(){}}),querySelectorAll:()=>[],
        documentElement:{dataset:{}},getElementById:id=>elements[id]??={}
      },
      setTimeout(){},clearTimeout(){},fetch:()=>new Promise(()=>{})
    });
    const run=source=>vm.runInContext(source,scope);
    run(fs.readFileSync(__dirname+'/dist/app.js','utf8'));
    run('catalog=data;parts=data.parts;links=new LabelLinks(data);draft=defaults()');
    assert.equal(run('loadLink()'),true);
    run("for(const key of ['text','length','tape'])$(key).value=draft[key];updateLink()");
    assert.equal(writes.length,0);
    run("$('text').value='A & B';$('copies').value=4;updateLink();updateLink()");
    const hash='#label=cx_xh_housing_4&text=A+%26+B';
    assert.deepEqual(writes,[[{id:123},hash]]);
    await run('copyLink()');
    assert.deepEqual(copies,[(web?'https://example.com/bench/?mode=demo':'https://justgook.github.io/label/')+hash]);
  }
});
