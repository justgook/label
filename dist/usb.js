// Brother PT-P710BT Raster Command Reference, sections 2–5 and appendix A.
// This module has no network or DOM dependency. Only a selected Cube can be opened.
'use strict';
const CubeUSB=(()=>{
  const id={vendorId:0x04f9,productId:0x20af};
  const bands={4:24,6:32,9:50,12:70,18:112,24:128};
  const colours={1:'White',2:'Other',3:'Clear',4:'Red',5:'Blue',6:'Yellow',7:'Green',8:'Black',
    9:'Clear',10:'Gold',32:'Matte white',33:'Matte clear',34:'Silver',35:'Gold',36:'Silver',65:'Yellow',98:'Blue'};
  const errors=[
    [8,1,'Insert a tape cassette.'],[8,2,'Replace the empty cassette.'],[8,4,'Check for a cutter jam.'],
    [8,8,'Charge the printer battery.'],[8,64,'Check the power adapter.'],[9,1,'Check the tape width.'],
    [9,16,'Close the cassette cover.'],[9,32,'Printer cooling down. Try again shortly.']
  ];
  function choose(usb){
    // Must run in the button's user gesture, before any asynchronous work.
    return usb.requestDevice({filters:[{...id}]});
  }
  function encode({ink,width,tape},first,last,hold){
    const height=bands[tape];
    if(!Number.isInteger(tape)||!height||!Number.isInteger(width)||width<156||width>1035||
       !(ink instanceof Uint8Array)||ink.length!==width*height)throw Error('Invalid Cube print area.');
    const header=[
      27,105,97,1, 27,105,33,0,                               // raster mode, no automatic status
      27,105,122,4,0,tape,0,width&255,width>>8,0,0,+!first,0, // media and number of columns
      27,105,77,64, 27,105,75,hold?0:8,                      // auto cut, feed last unless held
      27,105,100,14,0, 77,0                                  // 14-dot margins, no compression
    ];
    const page=new Uint8Array((first?102:0)+header.length+width*19+1);
    let offset=0;
    if(first){page.set([27,64],100);offset=102}
    page.set(header,offset);offset+=header.length;
    const inset=(128-height)>>1;
    // The print head reads columns, MSB first. Each 128-dot column is 16 bytes.
    for(let x=0;x<width;x++){
      page.set([71,16,0],offset);offset+=3;
      for(let y=0;y<height;y++){
        const bit=y+inset;
        if(ink[y*width+x])page[offset+(bit>>3)]|=128>>(bit&7);
      }
      offset+=16;
    }
    page[offset]=last?26:12;
    return page;
  }
  async function timeout(operation,ms){
    let timer;
    try{
      return await Promise.race([operation,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Cube response timed out.')),ms);
      })]);
    }finally{clearTimeout(timer)}
  }
  async function write(device,data){
    const result=await timeout(device.transferOut(2,data),12000);
    if(result.status!=='ok'||result.bytesWritten!==data.length)throw Error('Incomplete USB transfer.');
  }
  async function waitFor(device,printing){
    const until=Date.now()+(printing?45000:4000);
    let completed=false;
    while(Date.now()<until){
      const {status,data}=await timeout(device.transferIn(1,64),until-Date.now());
      if(status!=='ok'||!data||data.byteLength%32)throw Error('Invalid USB status packet.');
      let finished=false;
      for(let i=0;i<data.byteLength;i+=32){
        const f=new Uint8Array(data.buffer,data.byteOffset+i,32);
        if(f[0]!==128||f[1]!==32||f[2]!==66)throw Error('Unexpected printer reply.');
        for(const [index,flag,message] of errors)if(f[index]&flag)throw Error(message);
        if(f[8]||f[9]||[2,4].includes(f[18]))throw Error('Check the printer power light and tape.');
        if(printing){
          if(f[18]===1)completed=true;
          if(completed&&f[18]===6&&f[19]===0)finished=true;
        }else if(f[18]===0){
          if(f[19]!==0)throw Error('The Cube is busy. Wait until it is idle.');
          if(![1,3].includes(f[11])||[240,241,255].includes(f[24])||!bands[f[10]])
            throw Error('Load a standard TZe cassette for automatic cutting.');
          const ink=colours[f[25]],paper=colours[f[24]];
          finished={online:true,tape:f[10],colour:ink&&paper?ink+' on '+paper.toLowerCase():'TZe tape'};
        }
      }
      if(finished)return finished;
    }
    throw Error('Cube response timed out.');
  }
  async function session(device,action){
    if(device.vendorId!==id.vendorId||device.productId!==id.productId)throw Error('Select a Brother PT-P710BT.');
    if(device.opened)throw Error('This Cube is busy.');
    try{
      await device.open();
      if(!device.configuration)await device.selectConfiguration(device.configurations[0].configurationValue);
      const port=device.configuration.interfaces.find(p=>p.interfaceNumber===0);
      const bulk=(dir,n)=>port?.alternate.endpoints.some(e=>e.type==='bulk'&&e.direction===dir&&e.endpointNumber===n);
      if(!bulk('in',1)||!bulk('out',2))throw Error('The Cube USB endpoints were not found.');
      await device.claimInterface(0);
      await write(device,new Uint8Array([27,105,83]));
      const status=await waitFor(device,false);
      return action?await action(status):status;
    }catch(error){
      if(error.name==='SecurityError')throw Error('USB access denied. Check the browser’s USB site permissions.');
      if(error.name==='NetworkError'||error.name==='NotFoundError')
        throw Error('Cannot access the Cube. Check the cable and close other apps or tabs using the printer.');
      throw error;
    }finally{
      // Closing releases the interface and cancels any timed-out bulk read.
      if(device.opened)await device.close().catch(()=>{});
    }
  }
  async function print(device,items,hold,progress){
    const total=items.reduce((sum,d)=>sum+d.copies,0);
    if(!items.length||items.some(d=>!Number.isInteger(d.copies)||d.copies<1||d.tape!==items[0].tape)||total>99)
      throw Error('Choose up to 99 labels of one tape width.');
    // Prepare everything before taking the printer. Recheck the tape inside the
    // same exclusive claim as the print, even if the UI just read its width.
    const pages=[];
    for(const item of items)for(let i=0;i<item.copies;i++)
      pages.push(encode(item,pages.length===0,pages.length===total-1,hold));
    let attempted=false;
    try{
      return await session(device,async status=>{
        if(status.tape!==items[0].tape)
          throw Error('The cassette changed. Check the label width.');
        for(const [index,page] of pages.entries()){
          progress(index+1,total);
          attempted=true;
          await write(device,page);
          await waitFor(device,true);
        }
        return status;
      });
    }catch(error){
      if(attempted)throw Error(error.message+' Check the tape before retrying. Some labels may have printed.');
      throw error;
    }
  }
  return {choose,status:device=>session(device),print,encode};
})();
if(typeof module!=='undefined')module.exports=CubeUSB;
