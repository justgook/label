// Loaded only by the static edition. The USB server never loads this file.
'use strict';
window.webRenderer=(()=>{
  const dpm=180/25.4, margin=14, dots=mm=>Math.round(mm*dpm);
  const fonts={
    standard:['bold 192px Arial, sans-serif',1],
    narrow:['bold 192px Arial, sans-serif',.82],
    condensed:['bold 192px Arial, sans-serif',.66]
  };
  function canvas(w,h){
    const c=document.createElement('canvas');
    c.width=w;c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='white';ctx.fillRect(0,0,w,h);ctx.fillStyle='black';
    return ctx;
  }
  async function loadImage(src){
    const img=new Image();
    img.src=src;await img.decode();
    return img;
  }
  function lettering(ctx,text,face){
    const [font,scale]=fonts[face];
    ctx.font=font;
    const m=ctx.measureText(text);
    const width=m.actualBoundingBoxLeft+m.actualBoundingBoxRight;
    const height=m.actualBoundingBoxAscent+m.actualBoundingBoxDescent;
    if(!(width>0&&height>0))throw Error('Enter printable text.');
    return {face,ratio:scale*width/height,draw(x,y,w,h){
      ctx.save();ctx.translate(x,y);ctx.scale(w/width,h/height);ctx.font=font;
      ctx.fillText(text,m.actualBoundingBoxLeft,m.actualBoundingBoxAscent);
      ctx.restore();
    }};
  }
  function projections(d,catalog){
    const native=d.layout.arrange==='row'&&d.layout.iconGap==null;
    if(native&&heatPair(d))return [d.side.split('.')[0]];
    if(catalog.paired.includes(d.front)){
      if(d.view!=='both')return [d.front+'.'+d.view];
      if(!native)return [d.front+'.top',d.front+'.side'];
    }
    return [d.front,d.side].filter(Boolean);
  }
  // Match labels.compose's physical print area and fitting rules. Browser font
  // rasterization can differ from the final Mac proof.
  async function render(d,catalog){
    if(!Number.isInteger(d.length)||d.length<26||d.length>150)throw Error('Length must be 26 to 150 mm.');
    const text=d.text.trim(),o=d.layout,keys=projections(d,catalog);
    if(!text&&!keys.length)throw Error('Enter text or choose an icon.');
    for(const [key,min,max] of [['endPad',2,10],['edgePad',0,8],['iconGap',0,8],['textGap',0,8],
                               ['textHeight',1,18.1],['iconHeight',1,18.1]]){
      if(o[key]!=null&&(o[key]<min||o[key]>max))throw Error('Check the size and spacing limits in Advanced.');
    }
    const width=dots(d.length),height=catalog.paper[d.tape],printable=catalog.dots[d.tape];
    const pad=Math.max(margin,dots(o.endPad)),inset=dots(o.edgePad);
    const inner=width-2*pad,high=printable-2*inset;
    if(high<7)throw Error('Reduce vertical padding to leave at least 1 mm for ink.');
    const ctx=canvas(width,height);
    const type=text?(o.face==='auto'?Object.keys(fonts):[o.face]).map(f=>lettering(ctx,text,f)):[];
    const targetText=o.textHeight==null?Math.round(high*27/32):dots(o.textHeight);
    const desired=Math.min(high,targetText);
    const stack=keys.length===2&&o.arrange==='stack';
    const gap=keys.length===2?dots(o.iconGap??1):0,lead=keys.length&&text?dots(o.textGap):0;
    const limit=stack?Math.floor((high-gap)/2):high;
    const auto=o.iconHeight==null,target=auto?limit:dots(o.iconHeight);
    const iconWidth=(key,h)=>Math.max(1,Math.round(catalog.ratios[key]*h));
    function groupWidth(h){
      const widths=keys.map(k=>iconWidth(k,h));
      return stack?Math.max(...widths):widths.reduce((a,b)=>a+b,gap);
    }
    let h=0;
    if(keys.length){
      const grid=catalog.connectors[d.front]?.grid??1;
      h=Math.min(limit,target);
      let budget=inner-lead;
      if(text){
        budget-=Math.max(8,Math.round(.8*text.length*6));
        const fraction=stack ? .39 : ['nuts','inserts','motion','connectors'].includes(d.part)?(text.length<=3 ? .61 : .50):.44;
        if(auto)budget=Math.min(budget,Math.ceil(Math.round(inner*fraction)/grid)*grid);
      }
      while(h>=7&&groupWidth(h)>budget)h--;
      if(h<7)throw Error('Too little space for icons. Reduce padding or gaps, or extend the label.');
      if(auto&&text){
        const narrow=type.at(-1),need=Math.ceil(desired*narrow.ratio*(narrow.face==='condensed' ? .78 : .91));
        const minimum=o.textHeight?14:Math.max(10,Math.round(.78*Math.min(38,h)));
        const floor=Math.min(h,Math.ceil(minimum/grid)*grid);
        while(h>floor&&inner-groupWidth(h)-lead<need)h--;
      }
      // Use whole dots for the borders and gaps of repeating connector cells.
      if(h>=2*grid)h-=h%grid;
    }
    const gw=groupWidth(h),gh=stack?2*h+gap:h,room=inner-gw-lead;
    let letters,tw=0,th=0;
    for(const t of type){
      const size=Math.min(desired,Math.floor(room/(t.ratio*(t.face==='condensed' ? .78 : .91))));
      if(size>th){letters=t;th=size;tw=Math.min(room,Math.round(size*t.ratio))}
      if(size===desired)break;
    }
    if(text&&th<6)throw Error('Too little space for text. Reduce spacing or lengthen the label.');
    const block=Math.max(gh,th),freeX=inner-gw-lead-tw,freeY=high-block;
    const x=pad+({left:0,center:freeX>>1,right:freeX})[o.horizontal];
    const y=((height-printable)>>1)+inset+({top:0,middle:freeY>>1,bottom:freeY})[o.vertical];
    let ix=x,iy=y+((block-gh)>>1);
    const images=await Promise.all(keys.map(k=>loadImage(catalog.icons[k])));
    images.forEach((img,i)=>{
      const w=iconWidth(keys[i],h);
      ctx.drawImage(img,ix+(stack?(gw-w)>>1:0),iy,w,h);
      if(stack)iy+=h+gap;
      else ix+=w+gap;
    });
    if(letters)letters.draw(x+gw+lead,y+((block-th)>>1),tw,th);
    const pixels=ctx.getImageData(0,0,width,height),p=pixels.data;
    for(let i=0;i<p.length;i+=4)p[i]=p[i+1]=p[i+2]=p[i]<128?0:255;
    ctx.putImageData(pixels,0,0);
    return {src:ctx.canvas.toDataURL(),width,height,dots:printable,metrics:{
      textDots:th,iconDots:h,printable,face:letters?.face,freeX,freeY,
      textLimited:!!text&&th<targetText-1,iconLimited:!!keys.length&&!auto&&h<target-1}};
  }

  // Canvas encoders default to 96 dpi. Replace the optional PNG density chunk
  // with 7087 pixels/metre (180 dpi), preserving all compressed image data.
  function png180(url){
    const data=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0));
    const density=new Uint8Array([0,0,0,9,112,72,89,115,0,0,27,175,0,0,27,175,1,94,26,145,28]);
    const chunks=[data.slice(0,33),density],view=new DataView(data.buffer);
    for(let i=33;i<data.length;){
      const next=i+12+view.getUint32(i);
      if(view.getUint32(i+4)!==0x70485973)chunks.push(data.subarray(i,next));
      i=next;
    }
    return new Blob(chunks,{type:'image/png'});
  }
  async function download(items){
    const images=await Promise.all(items.map(item=>loadImage(item.src)));
    const copies=images.flatMap((im,i)=>Array(items[i].copies).fill(im));
    const step=images[0].height+1,rows=Math.min(copies.length,Math.floor(8000/step));
    const colWidth=Math.max(...images.map(im=>im.width))+1;
    const ctx=canvas(colWidth*Math.ceil(copies.length/rows)-1,step*rows-1);
    if(copies.length>1){
      ctx.fillStyle='#bbb';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height);
    }
    copies.forEach((im,i)=>ctx.drawImage(im,Math.floor(i/rows)*colWidth,(i%rows)*step));
    const a=document.createElement('a');
    a.href=URL.createObjectURL(png180(ctx.canvas.toDataURL()));
    a.download='Labelbench-'+(copies.length===1?items[0].length+'mm':copies.length+'-labels')+'.png';
    a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  // Extract exactly the visible print dots, including saved queue thumbnails.
  // Leave the physical feed margins and non-printable edges to the printer.
  async function raster({src,tape,length,copies},catalog){
    if(!Number.isInteger(length)||length<26||length>150||!Number.isInteger(tape)||!catalog.dots[tape]||
        typeof src!=='string'||!src.startsWith('data:image/png;base64,'))
      throw Error('Invalid label preview. Recreate this label before printing.');
    const img=await loadImage(src);
    const height=catalog.dots[tape],width=dots(length)-2*margin;
    if(img.naturalWidth!==width+2*margin||img.naturalHeight!==catalog.paper[tape])
      throw Error('The saved preview size is incorrect. Recreate this label before printing.');
    const ctx=canvas(width,height);
    ctx.drawImage(img,-margin,-((img.naturalHeight-height)>>1));
    const pixels=ctx.getImageData(0,0,width,height).data,ink=new Uint8Array(width*height);
    for(let i=0;i<ink.length;i++)ink[i]=pixels[4*i]<128?1:0;
    if(!ink.includes(1))throw Error('This label has no printable dots.');
    return {tape,width,ink,copies};
  }
  return {render,download,raster};
})();
