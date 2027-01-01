'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const usb=require('./dist/usb.js');

function frame(kind=0,tape=6){
  const data=new Uint8Array(32);
  data.set([128,32,66]);data.set([tape,1],10);data[18]=kind;data.set([1,8],24);
  return data;
}
function fake(){
  const endpoints=[{direction:'in',type:'bulk',endpointNumber:1},{direction:'out',type:'bulk',endpointNumber:2}];
  return {
    vendorId:0x04f9,productId:0x20af,opened:false,writes:[],replies:[frame()],closes:0,
    configurations:[{configurationValue:1}],
    async open(){this.opened=true},
    async close(){this.opened=false;this.closes++},
    async selectConfiguration(n){
      assert.equal(n,1);
      this.configuration={interfaces:[{interfaceNumber:0,alternate:{endpoints}}]};
    },
    async claimInterface(n){assert.equal(n,0)},
    async transferOut(n,data){
      assert.equal(n,2);this.writes.push(data);
      return {status:'ok',bytesWritten:data.length};
    },
    async transferIn(n,len){
      assert.equal(n,1);assert.equal(len,64);
      const next=this.replies.shift();
      if(!next)throw Error('Cable unplugged');
      const buf=new Uint8Array(next.length+5);
      buf.set(next,5);
      return {status:'ok',data:new DataView(buf.buffer,5,next.length)};
    }
  };
}
const item={ink:new Uint8Array(220*32).fill(1),width:220,tape:6,copies:1};
const noProgress=()=>{};
test('chooser filters to PT-P710BT and status never feeds or prints',async()=>{
  const dev=fake();
  const chosen=await usb.choose({requestDevice(opts){
    assert.deepEqual(opts.filters,[{vendorId:0x04f9,productId:0x20af}]);
    return dev;
  }});
  assert.deepEqual(await usb.status(chosen),{online:true,tape:6,colour:'Black on white'});
  assert.deepEqual(dev.writes,[Uint8Array.of(27,105,83)]);
  assert.equal(dev.closes,1);
});
test('batch waits for completion and idle, and handles split and paired frames',async()=>{
  const dev=fake(),progress=[];
  const both=new Uint8Array([...frame(1),...frame(6)]);
  dev.replies.push(frame(6),frame(1),frame(6),both,both);
  await usb.print(dev,[{...item,copies:2},item],true,(i,n)=>progress.push([i,n]));
  assert.deepEqual(progress,[[1,3],[2,3],[3,3]]);
  assert.equal(dev.replies.length,0);
  assert.equal(dev.writes.length,4);
  for(let i=1;i<=3;i++)assert.deepEqual(dev.writes[i],usb.encode(item,i===1,i===3,true));
  assert.equal(dev.closes,1);
});
test('invalid jobs never open USB',async()=>{
  for(const rows of [[],[item,{...item,tape:9}],[{...item,copies:100}],[{...item,ink:new Uint8Array(12)}]]){
    const dev=fake();
    await assert.rejects(usb.print(dev,rows,false,noProgress));
    assert.equal(dev.closes,0);assert.equal(dev.writes.length,0);
  }
});
test('cassette change, missing tape, busy state and invalid status all prevent printing',async()=>{
  for(const [index,value] of [[10,9],[8,1],[19,1],[2,0],[24,255]]){
    const dev=fake();
    dev.replies[0][index]=value;
    await assert.rejects(usb.print(dev,[item],false,noProgress));
    assert.equal(dev.writes.length,1);assert.equal(dev.closes,1);
  }
});
test('missing completion, cutter error or short transfer never resends',async()=>{
  for(const fault of ['idle only','complete only','jam','short']){
    const dev=fake();
    if(fault==='idle only')dev.replies.push(frame(6));
    if(fault==='complete only')dev.replies.push(frame(1));
    if(fault==='jam'){const jam=frame(2);jam[8]=4;dev.replies.push(jam)}
    if(fault==='short'){
      const write=dev.transferOut.bind(dev);
      dev.transferOut=async(n,data)=>{
        const result=await write(n,data);
        if(data.length>3)result.bytesWritten--;
        return result;
      };
    }
    await assert.rejects(usb.print(dev,[{...item,copies:2}],false,noProgress),/Check the tape before retrying/);
    assert.equal(dev.writes.length,2);assert.equal(dev.closes,1);
  }
});
test('unsupported device and busy interface do not send any data',async()=>{
  const dev=fake();
  await assert.rejects(usb.status({...dev,productId:1}),/PT-P710BT/);
  dev.claimInterface=async()=>{throw new DOMException('busy','NetworkError')};
  await assert.rejects(usb.status(dev),/close other apps/);
  assert.equal(dev.writes.length,0);assert.equal(dev.closes,1);
});
