'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {randomUUID}=require('node:crypto');
const PrintHistory=require('./dist/history.js');

const item={
  art:'alch',part:'connectors',text:'XH CR F',tape:6,length:35,copies:2,
  front:'cx_xh_socket',side:null,view:'top',layout:{textHeight:3.2},
  src:'data:image/png;base64,abc'
};
const batch=[item,{...item,front:'cx_ph_socket',text:'PH CR F',copies:1}];
function storage(limit=Infinity){
  const data=new Map();
  return {
    getItem:key=>data.get(key)??null,
    setItem(key,value){
      if(value.length>limit)throw Object.assign(Error('Full'),{name:'QuotaExceededError'});
      data.set(key,value);
    },
    removeItem:key=>data.delete(key)
  };
}
// Supply an isolated store even on Node versions with built-in localStorage.
Object.defineProperty(global,'localStorage',{writable:true,configurable:true,value:null});
test('ordered snapshots persist, deduplicate a job across tabs and delete independently',()=>{
  global.localStorage=storage();
  const one=new PrintHistory('history'),two=new PrintHistory('history');
  one.record('a',batch);
  two.record('a',[item]);
  two.record('b',[item]);
  assert.deepEqual(one.list().map(j=>j.id),['b','a']);
  const restored=one.list()[1].items;
  assert.deepEqual(restored,batch);
  restored[0].copies=3;
  assert.equal(two.list()[1].items[0].copies,2);
  one.remove('b');
  assert.deepEqual(two.list().map(j=>j.id),['a']);
  two.remove();
  assert.deepEqual(one.list(),[]);
});
test('keeps bounded whole jobs and preserves previous data when a job cannot fit',()=>{
  const history=new PrintHistory('history');
  global.localStorage=storage();
  for(let i=0;i<105;i++)history.record(String(i),batch);
  assert.equal(history.list().length,100);
  assert.equal(history.list().at(-1).id,'5');
  global.localStorage=storage(650);
  assert.ok(history.record('a',batch));
  assert.ok(history.record('b',batch));
  assert.equal(history.record('large',[{...item,src:item.src.repeat(100)}]),false);
  assert.deepEqual(history.list().map(j=>j.id),['b']);
  assert.deepEqual(history.list()[0].items,batch);
});
test('ignores malformed storage, mixed tape widths, invalid counts and remote images',()=>{
  const history=new PrintHistory('history');
  global.localStorage=storage();
  localStorage.setItem('history','{');
  assert.deepEqual(history.list(),[]);
  for(const changes of [{tape:9},{copies:99},{copies:0},{src:'https://example.com/image'}]){
    localStorage.setItem('history',JSON.stringify([{id:'a',time:1,items:[item,{...item,...changes}]}]));
    assert.deepEqual(history.list(),[]);
  }
});

// Run the actual print handlers with no browser, network or USB hardware.
// Leave catalogue loading pending so the editor never mounts.
function app(web,store=storage()){
  const elements={},sends=[];
  const status={online:true,tape:6};
  const scope=vm.createContext({
    localStorage:store,crypto:{randomUUID},navigator:{},status,batch,item,
    setTimeout(){},clearTimeout(){},
    document:{
      createElement:()=>({setAttribute(){}}),body:{append(){}},querySelectorAll:()=>[],
      documentElement:{dataset:{}},getElementById:id=>elements[id]??={}
    },
    window:{addEventListener(){},webRenderer:web?{raster:async d=>d}:null},
    CubeUSB:{async print(device,items,hold){sends.push({items,hold});return status}},
    async fetch(path,options){
      if(path!=='/api/print')return new Promise(()=>{});
      const payload=JSON.parse(options.body);
      sends.push(payload);
      return {ok:true,json:async()=>({active:payload.id,device:status,job:{id:payload.id,status:'printing',done:0,total:1}})};
    }
  });
  const run=source=>vm.runInContext(source,scope);
  for(const name of ['history','app'])run(fs.readFileSync(__dirname+'/dist/'+name+'.js','utf8'));
  run('device=status;webPrinter=web?{}:null');
  return {run,sends,elements,jobs:()=>JSON.parse(JSON.stringify(run('printedJobs.list()')))};
}
test('USB reprints exactly one saved copy and leaves the queue unchanged',async()=>{
  const {run,jobs,sends}=app(true);
  await run("queue=batch; $('hold').checked=true; printUSB(false,item)");
  assert.equal(sends.length,1);
  assert.equal(sends[0].hold,true);
  assert.deepEqual(jobs()[0].items,[{...item,copies:1}]);
  assert.equal(run('count(queue)'),3);
  await run('printUSB(false,{...item,tape:9})');
  await run('submitting=true;printUSB(false,item)');
  assert.equal(sends.length,1);
});
test('USB success records the submitted batch even when another tab edits the queue',async()=>{
  const store=storage(),{run,jobs}=app(true,store);
  store.setItem('labelbench.web.queue',JSON.stringify([item]));
  await run('queue=batch;printUSB(true)');
  assert.deepEqual(jobs()[0].items,batch);
  assert.equal(run('count(queue)'),2);
});
test('failed USB batches stay queued and never appear in history',async()=>{
  const {run,jobs}=app(true);
  await run("queue=batch; CubeUSB.print=async()=>{throw Error('interrupted')}; printUSB(true)");
  assert.equal(run('count(queue)'),3);
  assert.deepEqual(jobs(),[]);
});
test('a storage error after printing never reports a USB failure or triggers a resend',async()=>{
  const {run,sends,elements}=app(true,storage(10));
  await run('printUSB(false,item)');
  assert.equal(sends.length,1);
  assert.equal(run('device.online'),true);
  assert.match(elements.notice.textContent,/1 label printed.*history/);
});
test('Mac ticket survives reload and records the original design only on success',async()=>{
  const store=storage(),before=app(false,store);
  await before.run('sendLabels(false,item)');
  assert.deepEqual(before.jobs(),[]);
  assert.equal(before.sends[0].items[0].src,undefined);
  const after=app(false,store);
  after.run("stateFrom({device:status,job:{id:ticket.id,status:'success',total:1}})");
  assert.deepEqual(after.jobs()[0].items,[{...item,copies:1}]);
  assert.equal(after.run('ticket'),null);
  await after.run('sendLabels(false,item)');
  after.run("stateFrom({device:status,job:{id:ticket.id,status:'failed',error:'jam'}})");
  assert.equal(after.jobs().length,1);
});
