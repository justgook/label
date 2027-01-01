'use strict';

// Each selectable front has a unique catalogue key, including every pin count.
// Store only the active design. Hidden icons keep their keys for re-enabling.
class LabelLinks {
  constructor(catalog){
    this.catalog=catalog;
    this.parts=new Map();
    for(const [part,row] of Object.entries(catalog.parts)){
      for(const key of Object.keys(row[3]))this.parts.set(key,part);
    }
  }

  suggested(key){
    return this.catalog.connectors[key]?.text??this.catalog.motion[key]?.text;
  }

  encode({text,tape,length,layout},choice){
    const {front,side,view,showFront,showSide}=choice;
    const params=new URLSearchParams({label:front});
    if(side)params.set('side',side);
    if(!showFront)params.set('hide',side&&!showSide?'both':'front');
    else if(side&&!showSide)params.set('hide','side');
    if(view!=='both'&&this.catalog.paired.includes(front)&&!this.catalog.connectors[front]?.mixed)
      params.set('view',view);
    if(text!==this.suggested(front))params.set('text',text);
    if(length!==35)params.set('length',length);
    if(tape!==6)params.set('tape',tape===4?'3.5':tape);
    for(const [key,value] of Object.entries(this.catalog.layout)){
      if(layout[key]!==value)params.set(key,layout[key]);
    }
    return '#'+params.toString();
  }

  decode(hash){
    if(!hash.startsWith('#label='))return null;
    const invalid=()=>{throw Error('Invalid label link. Check the icon and label settings.')};
    if(hash.length>2048)invalid();
    // Reject malformed escapes instead of silently printing replacement characters.
    try{decodeURIComponent(hash)}catch{invalid()}
    const params=new URLSearchParams(hash.slice(1));
    const front=params.get('label'),part=this.parts.get(front);
    if(!part)invalid();
    const sides=this.catalog.parts[part][4],side=params.get('side');
    if(side===null?Object.keys(sides).length>0:!Object.hasOwn(sides,side))invalid();
    const hide=params.get('hide')??'',view=params.get('view')??'both';
    if(!['','front','side','both'].includes(hide)||(!side&&['side','both'].includes(hide)))invalid();
    if(!['both','top','side'].includes(view))invalid();
    const choice={front,side,view,showFront:hide!=='front'&&hide!=='both',
      showSide:!!side&&hide!=='side'&&hide!=='both'};
    const text=params.get('text')??this.suggested(front)??'M3x10';
    if(text.length>60||/[\x00-\x1f]/.test(text)||(!text.trim()&&!choice.showFront&&!choice.showSide))invalid();

    function number(key,min,max){
      const value=params.get(key);
      if(!/^\d+(?:\.\d+)?$/.test(value)||+value<min||+value>max)invalid();
      return +value;
    }
    const length=params.has('length')?number('length',26,150):35;
    const width=params.get('tape')??'6',tape=width==='3.5'?4:Number(width);
    if(!Number.isInteger(length)||!Object.hasOwn(this.catalog.dots,tape)||
        (tape===4?'3.5':String(tape))!==width)invalid();

    // Start from catalogue defaults, never the recipient's last layout.
    const layout={...this.catalog.layout};
    const sizes={textHeight:[1,18.1],iconHeight:[1,18.1],endPad:[2,10],edgePad:[0,8],iconGap:[0,8],textGap:[0,8]};
    const options={face:['auto','standard','narrow','condensed'],arrange:['row','stack'],
      horizontal:['left','center','right'],vertical:['top','middle','bottom']};
    for(const key of Object.keys(layout)){
      if(!params.has(key))continue;
      if(sizes[key])layout[key]=number(key,...sizes[key]);
      else if(options[key]?.includes(params.get(key)))layout[key]=params.get(key);
      else invalid();
    }
    return {part,choice,text,tape,length,layout};
  }
}
if(typeof module!=='undefined')module.exports=LabelLinks;
