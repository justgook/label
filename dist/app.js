'use strict';
const web=window.webRenderer;
const storagePrefix=web?'labelbench.web.':'bench.';
const printedJobs=new PrintHistory(storagePrefix+'history');
const $=id=>document.getElementById(id);
const paths={
  link:'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7L12 5 M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7L12 19',
  history:'M3 4v5h5 M3.5 9a9 9 0 1 1 0 6 M12 7v5l3 2',
  usb:'M12 19V3m-3 3 3-3 3 3 M12 16l-6-5V8 M12 13l6-5V5 M4.5 7a1.5 1.5 0 1 0 3 0 1.5 1.5 0 1 0-3 0 M16.5 3.5h3v3h-3z M10 20a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  download:'M12 3v12m-5-5 5 5 5-5 M4 15v5h16v-5',
  sliders:'M3 7h3m5 0h10 M3 17h10m5 0h3 M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0',
  left:'M4 4v16 M8 8h12 M8 12h8 M8 16h12',
  center:'M4 6h16 M7 10h10 M4 14h16 M7 18h10',
  right:'M20 4v16 M4 8h12 M8 12h8 M4 16h12',
  top:'M4 4h16 M8 8v12 M12 8v8 M16 8v12',
  middle:'M4 12h16 M8 5v4 M8 15v4 M16 6v3 M16 15v3',
  bottom:'M4 20h16 M8 4v12 M12 8v8 M16 4v12',
  refresh:'M20 5v6h-6 M4 19v-6h6 M20 11a8 8 0 0 0-14-4 M4 13a8 8 0 0 0 14 4',
  help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 0 1 6 0c0 2-3 2-3 5 M12 17h.01',
  focus:'M9 3H4a1 1 0 0 0-1 1v5 M15 3h5a1 1 0 0 1 1 1v5 M3 15v5a1 1 0 0 0 1 1h5 M21 15v5a1 1 0 0 1-1 1h-5 M7 9h10v6H7Z',
  expand:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
  shrink:'M9 3v6H3 M15 3v6h6 M15 21v-6h6 M9 21v-6H3',
  printer:'M6 8V3h12v5 M6 18H3a1 1 0 0 1-1-1v-7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7a1 1 0 0 1-1 1h-3 M6 14h12v7H6Z M18 11h.2',
  reset:'M4 4v6h6 M4 10a8.4 8.4 0 1 1 1.7 8',
  plus:'M5 12h14 M12 5v14',minus:'M5 12h14',chev:'M6 9l6 6 6-6',close:'M6 6l12 12M6 18L18 6',
  scissors:'M9 6A3 3 0 1 1 3 6a3 3 0 1 1 6 0 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M8 8l13 13 M8 16L21 3',
  tray:'M3 13 6 5a2 2 0 0 1 2-1h8a2 2 0 0 1 2 1l3 8v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M3 13h5l1.5 3h5l1.5-3h5 M9 8h6 M8 10.5h8',
  screws:'M4 5l1-1a3 3 0 0 1 4 0l5 5-5 5-5-5a3 3 0 0 1 0-4z M11 12l8 9 2-2-9-8 M14 16l2-2 M17 19l2-2 M6 11l5-5',
  nuts:'M12 2l9 5v10l-9 5-9-5V7Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  washers:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  inserts:'M5 6c0-4 14-4 14 0s-14 4-14 0v12c0 4 14 4 14 0V6 M5 10c0 4 14 4 14 0 M5 15c0 4 14 4 14 0',
  motion:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M12 5.3v.2 M12 18.5v.2 M5.3 12h.2 M18.5 12h.2 M7.25 7.25l.16.16 M16.59 16.59l.16.16 M7.25 16.75l.16-.16 M16.59 7.41l.16-.16',
  connectors:'M7 3v5 M12 3v5 M17 3v5 M4 8h16v6l-4 4H8l-4-4z M9 12h6 M10 18v4 M14 18v4',
  remove:'M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14 M10 10v6 M14 10v6'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(n=>n.outerHTML=icon(n.dataset.icon));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(storagePrefix+key))??fallback}catch{return fallback}};
const save=(key,obj)=>{try{localStorage.setItem(storagePrefix+key,JSON.stringify(obj))}catch{notify('Browser storage unavailable. Keep this page open.',true)}};
const mm=t=>t===4?'3.5':String(t);
const count=items=>items.reduce((s,d)=>s+d.copies,0);
const amount=n=>n+' label'+(n===1?'':'s');
let catalog,parts,icons,links,device={},draft,preview=null,lastGood='',revision=0,previewTimer;
let queue=read('queue',[]),ticket=read('ticket',null),running=null,submitting=false,checking=false,noticeTimer,pollTimer,notified=null;
const unique=()=>crypto.randomUUID();
const first=options=>Object.keys(options)[0]??null;
const paired=key=>catalog.paired.includes(key);
// A mixed-bin pair shows two different contacts together, one face each.
const selectableViews=key=>paired(key)&&!catalog.connectors[key]?.mixed;
const heatPair=d=>d.front==='heatset_nut.top'&&['heatset_nut.side','end_knurl.side'].includes(d.side);
const activeChoice=()=>draft.chosen[draft.part];
function current(){
  const c=activeChoice(),front=c.showFront?c.front:null;
  return {art:'alch',layout:{...draft.layout},part:draft.part,text:$('text').value,
    tape:+$('tape').value,length:+$('length').value,front,side:c.showSide?c.side:null,
    ...(draft.part==='motion'&&!front?{motionKey:c.front,hiddenView:c.view}:{}),
    ...(draft.part==='connectors'&&!front?{connectorKey:c.front,hiddenView:c.view}:{}),
    view:selectableViews(front)?c.view:'both'};
}
// Each motion model has a distinct size, so remember its own editable text.
const motionText=key=>draft.motionLabels[key]??catalog.motion[key].text;
const connectorText=key=>draft.connectorLabels[key]??catalog.connectors[key].text;
function prefs(saveDraft){
  if(draft.part==='motion')draft.motionLabels[activeChoice().front]=$('text').value;
  else if(draft.part==='connectors'){
    const key=activeChoice().front;
    draft.connectorKeys[catalog.connectors[key].family]=key;
    draft.connectorLabels[key]=$('text').value;
  }
  else draft.hardwareText=$('text').value;
  if(saveDraft)save('draft',{...draft,text:$('text').value,length:+$('length').value||35,tape:+$('tape').value});
}
function selection(part,saved={}){
  const [, , ,tops,sides]=parts[part];
  const savedFront=catalog.earlierSlots[saved.front]??saved.front;
  const front=Object.hasOwn(tops,savedFront)?savedFront:first(tops);
  const savedSide=catalog.earlierInserts[saved.side]??saved.side;
  const side=Object.hasOwn(sides,savedSide)?savedSide:first(sides);
  const view=['top','side'].includes(saved.view)?saved.view:'both';
  return {front,side,view,showFront:saved.showFront??true,showSide:!!side&&(saved.showSide??true)};
}
// Upgrade editable copies only. A queued design keeps the artwork in its thumbnail.
function upgrade(part,old,showFront=true,showSide=true){
  let {front,side}=old;
  if(part==='nuts'||part==='washers'){
    if(part==='nuts'){
      const profiles={locking:'nyloc_nut',thin:'jam_nut',nutFlange:'flange_nut',dome:'dome_nut',wingSide:'wing_nut'};
      const tops={squareNut:'square_nut',lockNut:'flange_nut',wing:'wing_nut'};
      front=(showSide&&profiles[side])||tops[front]||'regular_nut';
    }else{
      front=(showSide&&side==='spring'?'split_washer':null)||
        ({fender:'boat_washer',split:'split_washer',star:'external_lock_washer'})[front]||'regular_washer';
    }
    const view=showFront===showSide?'both':showFront?'top':'side';
    return selection(part,{front,showFront:showFront||showSide,view});
  }
  if(part==='inserts'&&side==='heat'){
    side='heatset_nut.side';
    if(front==='knurl')front='heatset_nut.top';
  }
  return selection(part,{front,side,showFront,showSide});
}
function editorLayout(saved){
  const layout={...catalog.layout,...saved.layout};
  if(!saved.art&&layout.iconGap===1)layout.iconGap=null;
  return layout;
}
function defaults(saved={}){
  const part=Object.hasOwn(parts,saved.part)?saved.part:'screws';
  const chosen={};
  for(const key of Object.keys(parts)){
    const c=saved.chosen?.[key];
    chosen[key]=!c||saved.art==='alch'?selection(key,c):
      upgrade(key,c,key!==part||saved.showFront!==false,key!==part||saved.showSide!==false);
  }
  return {art:'alch',layout:editorLayout(saved),part,chosen,text:saved.text??'M3x10',
    hardwareText:saved.hardwareText??'M3x10',motionLabels:{...saved.motionLabels},
    connectorLabels:{...saved.connectorLabels},connectorKeys:{...saved.connectorKeys},
    tape:saved.tape??6,length:saved.length??35,manualTape:!!saved.manualTape};
}
function loadInputs(saveDraft=true){
  for(const key of ['text','length','tape'])$(key).value=draft[key];
  loadLayout();buildPickers();schedule(saveDraft);
}
// A shared label stays in this tab until the recipient edits it.
function loadLink(){
  try{
    const design=links.decode(location.hash);
    if(!design)return false;
    const {choice,...settings}=design;
    Object.assign(draft,settings,{manualTape:true});
    draft.chosen[design.part]=choice;
    $('copies').value=1;
    return true;
  }catch(e){notify(e.message,true);return false}
}
function updateLink(){
  const hash=links.encode(current(),activeChoice());
  if(location.hash!==hash){
    // Keep Back useful even when editing text or dragging a slider.
    try{history.replaceState(history.state,'',hash)}
    catch{notify('Could not update the address. Use Copy link to share this label.',true)}
  }
}
async function copyLink(){
  const url=new URL(web?location.href:'https://justgook.github.io/label/');
  url.hash=links.encode(current(),activeChoice());
  try{
    await navigator.clipboard.writeText(url.href);
    notify('Label link copied.');
  }catch{window.prompt('Copy the label link',url.href)}
}
function notify(text,error=false,permanent=false){
  clearTimeout(noticeTimer);
  const el=$('notice');
  el.className=error?'error':'';
  el.textContent=text;el.hidden=false;
  if(!permanent)noticeTimer=setTimeout(()=>el.hidden=true,error?8500:2700);
}
async function request(path,data){
  if(web){
    if(path==='preview')return web.render(data,catalog);
    if(path!=='catalogue')throw Error('Unavailable browser operation.');
    const res=await fetch(document.documentElement.dataset.catalogue||'./catalogue.json');
    if(!res.ok)throw Error('Cannot load the artwork.');
    return res.json();
  }
  const res=await fetch('/api/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{});
  const body=await res.json();
  if(!res.ok)throw new Error(body.error||'Cannot reach Labelbench.');
  return body;
}
// Matching a hex head works from either row, including the wood profiles.
const specialHead={bolt:'external',hex_wood:'external',flange:'flange_bolt',flange_hex_wood:'flange_bolt'};
function matchScrew(c,changed){
  const wood=c.side.endsWith('_wood');
  if(changed==='side'){
    if(specialHead[c.side])c.front=specialHead[c.side];
    else if(['external','flange_bolt'].includes(c.front))c.front='allen';
  }else if(c.front==='external')c.side=wood?'hex_wood':'bolt';
  else if(c.front==='flange_bolt')c.side=wood?'flange_hex_wood':'flange';
  else if(specialHead[c.side])c.side=wood?'countersunk_wood':'flat';
}
// One tooltip for all families. Clamp it to the viewport so the first and
// last icons stay readable in the narrow side panel.
const tip=document.createElement('div');
tip.className='iconTip';tip.hidden=true;tip.setAttribute('aria-hidden','true');
document.body.append(tip);
let tipTarget=null;
function hideTip(){
  tipTarget=null;
  tip.hidden=true;
}
function positionTip(){
  const box=tipTarget.getBoundingClientRect();
  if(box.bottom<=0||box.top>=innerHeight)return hideTip();
  const w=tip.offsetWidth,h=tip.offsetHeight;
  const left=Math.max(8,Math.min(box.left+(box.width-w)/2,document.documentElement.clientWidth-w-8));
  tip.style.left=Math.round(left)+'px';
  // Keep the selected name and view controls visible above the row.
  const below=box.bottom+h+12<=innerHeight;
  tip.style.top=Math.round(below?box.bottom+6:box.top-h-6)+'px';
}
function explainTile(button,name,detail){
  button.setAttribute('aria-label',name);
  if(detail)button.setAttribute('aria-description',detail);
  function show(){
    tip.textContent=name;
    if(detail){
      const extra=document.createElement('small');extra.textContent=detail;tip.append(extra);
    }
    tipTarget=button;
    tip.hidden=false;
    positionTip();
  }
  button.onpointerenter=e=>{if(e.pointerType!=='touch')show()};
  // Browsers can scroll a focused button into view just after the focus event.
  button.onfocus=()=>requestAnimationFrame(()=>{
    if(button.matches(':focus-visible'))show();
  });
  button.onblur=button.onpointerleave=button.onpointerdown=()=>{
    if(tipTarget===button)hideTip();
  };
}
function moveTip(){
  if(tipTarget?.matches(':focus-visible'))positionTip();
  else hideTip();
}
window.addEventListener('scroll',moveTip,true);
window.addEventListener('resize',moveTip);
window.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()});
const nutDetails={
  offset_ball_nut:'Spring-loaded ball with an offset hole',
  tapered_hammer_nut:'Tapered shoulders with a centered hole',
  drop_in_t_nut:'Rounded ends with a centered hole'
};
// Stable variant keys keep saved labels reproducible even after the controls change.
const connectorFamilies=new Map();
function indexConnectors(){
  for(const [key,item] of Object.entries(catalog.connectors)){
    if(!connectorFamilies.has(item.family))connectorFamilies.set(item.family,[]);
    connectorFamilies.get(item.family).push(key);
  }
}
function connectorKey(family){
  const key=draft.connectorKeys[family],keys=connectorFamilies.get(family);
  return keys.includes(key)?key:keys[0];
}
function connectorControls(parent,c,update){
  const fields=document.createElement('div');
  fields.className='connectorFields';
  parent.append(fields);
  let shown;
  return ()=>{
    if(shown===c.front)return;
    shown=c.front;
    const item=catalog.connectors[c.front],options=item.options;
    const keys=connectorFamilies.get(item.family);
    fields.replaceChildren();
    // Only offer valid combinations. Later fields depend on those to their left.
    const fixed={};
    for(const [name,value] of Object.entries(options)){
      const matches=keys.filter(k=>Object.entries(fixed).every(([f,v])=>catalog.connectors[k].options[f]===v));
      const values=[...new Set(matches.map(k=>catalog.connectors[k].options[name]))];
      fixed[name]=value;
      if(values.length<2)continue;
      if(values.every(v=>Number.isFinite(+v)))values.sort((a,b)=>a-b);
      const label=document.createElement('label');
      label.textContent=name;
      const wrap=document.createElement('span');wrap.className='select';
      wrap.innerHTML='<select></select>'+icon('chev');
      const select=wrap.firstChild;select.dataset.field=name;
      for(const v of values)select.add(new Option(v,v,false,v===value));
      select.onchange=()=>{
        // Keep compatible options, e.g. four pins when moving from header to housing.
        const choices=matches.filter(k=>catalog.connectors[k].options[name]===select.value);
        const score=k=>Object.entries(catalog.connectors[k].options).filter(([f,v])=>options[f]===v).length;
        c.front=choices.sort((a,b)=>score(b)-score(a))[0];
        c.showFront=true;
        $('text').value=connectorText(c.front);
        update();
        fields.querySelector('[data-field="'+name+'"]')?.focus({preventScroll:true});
      };
      label.append(wrap);fields.append(label);
    }
    const detail=document.createElement('span');
    detail.className='connectorDetail';detail.textContent=item.detail;
    fields.append(detail);
  };
}
function buildPickers(){
  hideTip();
  $('parts').replaceChildren();
  for(let key in parts){
    const button=document.createElement('button');
    button.innerHTML=icon(key)+parts[key][0];
    button.setAttribute('aria-pressed',String(key===draft.part));
    button.onclick=()=>{
      if(draft.part===key)return;
      if(key==='motion')$('text').value=motionText(draft.chosen.motion.front);
      else if(key==='connectors')$('text').value=connectorText(draft.chosen.connectors.front);
      else $('text').value=draft.hardwareText;
      draft.part=key;buildPickers();schedule();
      $('parts').querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
    $('parts').append(button);
  }
  const family=draft.part,part=parts[family],c=activeChoice(),single=!first(part[4]);
  const refreshers=[];
  $('rows').replaceChildren();
  $('rows').className=family;
  function refreshPickers(){for(const refresh of refreshers)refresh()}
  function update(){refreshPickers();schedule()}
  function segment(parent,name,options,selected,onchange){
    const group=document.createElement('div');
    group.className='segment';group.setAttribute('role','group');group.setAttribute('aria-label',name);
    for(const [key,title] of Object.entries(options)){
      const button=document.createElement('button');
      button.textContent=title;
      button.onclick=()=>{onchange(key);update()};
      group.append(button);
      refreshers.push(()=>button.setAttribute('aria-pressed',String(selected()===key)));
    }
    parent.append(group);
    return group;
  }
  for(const [view,show,label,options] of [['front','showFront',part[1],part[3]],['side','showSide',part[2],part[4]]]){
    if(!first(options))continue;
    const row=document.createElement('div');row.className='choices';
    const motion=family==='motion',connectors=family==='connectors';
    const switchName=single?'Show '+({nuts:'nut',washers:'washer',motion:'motion',connectors:'connector'})[family]+' icon':'Show '+(view==='side'?'side':'top')+' view';
    row.innerHTML='<div class="rowLabel"><span class="rowTitle"></span><span class="chosen"></span><input type="checkbox" class="toggle" role="switch" aria-label="'+switchName+'"></div>';
    const heading=row.firstChild,toggle=row.querySelector('input'),choice=row.querySelector('.chosen');
    const title=row.querySelector('.rowTitle');
    title.textContent=motion?'Motion':label;
    const profiles=family==='screws'&&view==='side';
    if(family==='nuts'||motion||connectors){
      const group=segment(heading,part[0]+' views',{both:'Both',top:connectors?'Face':'Top',side:'Side'},()=>c.view,
        key=>{c.view=key;c.showFront=true});
      refreshers.push(()=>group.hidden=!selectableViews(c.front));
    }
    heading.append(toggle);
    toggle.onchange=()=>{c[show]=toggle.checked;update()};

    if(connectors)refreshers.push(connectorControls(row,c,update));
    const groups=new Map();
    const grouped=profiles||motion||connectors||family==='nuts';
    const groupList=grouped?document.createElement('div'):row;
    if(grouped){
      groupList.className='tileGroups';
      row.append(groupList);
    }
    function tilesFor(name){
      if(groups.has(name))return groups.get(name);
      const tiles=document.createElement('div');
      tiles.className='tiles '+view;
      tiles.setAttribute('role','group');tiles.setAttribute('aria-label',name);
      if(grouped){
        const section=document.createElement('div');section.className='tileGroup';
        const caption=document.createElement('span');caption.textContent=name;
        section.append(caption,tiles);
        groupList.append(section);
      }else row.append(tiles);
      groups.set(name,tiles);
      return tiles;
    }
    const tiles=connectors?[...connectorFamilies.values()].map(([key])=>[key,catalog.connectors[key].title]):Object.entries(options);
    for(const [key,name] of tiles){
      const b=document.createElement('button');b.className='tile';b.dataset.key=key;
      const slot=family==='nuts'&&catalog.tSlots.includes(key);
      const item=motion?catalog.motion[key]:connectors?catalog.connectors[key]:null;
      const detail=item?.family==='xt30'?'AMASS · 2-pin or 2+2':item?.detail||nutDetails[key];
      explainTile(b,slot?name+' T-nut':name,detail);
      const picture=document.createElement('img');picture.alt='';picture.src=icons[key];b.append(picture);
      b.onclick=()=>{
        if(motion&&c.front!==key)$('text').value=motionText(key);
        const selected=connectors?connectorKey(item.family):key;
        if(connectors&&c.front!==selected)$('text').value=connectorText(selected);
        c[view]=selected;c[show]=true;
        if(family==='screws')matchScrew(c,view);
        if(family==='inserts'&&view==='side'){
          c.front=({'heatset_nut.side':'heatset_nut.top','end_knurl.side':'heatset_nut.top',straight_insert:'knurl',flanged_insert:'lockNut',standoff:'nut'})[key];
        }
        update();
      };
      let groupName=item?.group||label;
      if(family==='nuts')groupName=slot?'T-slot nuts':'Standard';
      if(profiles)groupName=key.endsWith('_wood')?'Wood':'Machine';
      tilesFor(groupName).append(b);
    }
    const buttons=row.querySelectorAll('.tile');
    refreshers.push(()=>{
      toggle.checked=c[show];
      choice.textContent=c[show]?(connectors?catalog.connectors[c.front].title:options[c[view]]):'Off';
      for(const b of buttons){
        const active=connectors?catalog.connectors[b.dataset.key].family===catalog.connectors[c.front].family:b.dataset.key===c[view];
        b.setAttribute('aria-pressed',String(c[show]&&active));
        if(connectors){
          const image=b.firstChild,source=icons[active?c.front:b.dataset.key];
          if(image.getAttribute('src')!==source)image.src=source;
        }
        b.toggleAttribute('data-off',!c[show]);
      }
    });
    $('rows').append(row);
  }
  refreshPickers();
}
const dims=['text','icon'],spacings=['endPad','edgePad','iconGap','textGap'];
const formats={standard:'Arial Bold',narrow:'Arial Narrow',condensed:'DIN Condensed'};
const alignments={horizontal:['left','center','right'],vertical:['top','middle','bottom']};
const actualMM=dots=>+(dots*25.4/180).toFixed(1);
function assignLayout(key,value){
  draft.layout={...draft.layout,[key]:value};
  schedule();
}
function loadLayout(){
  for(const name of [...spacings,'face','arrange'])$(name).value=draft.layout[name]??'';
  for(const kind of dims){
    const val=draft.layout[kind+'Height'];
    $(kind+'Height').value=val??'';
    $(kind+'Slide').value=val??1;
  }
}
function layoutControls(d){
  const cfg=d.layout,n=paired(d.front)&&d.view==='both'?2:+!!d.front + +!!d.side,hasText=!!d.text.trim();
  const max=actualMM(catalog.dots[d.tape]);
  $('layoutToggle').classList.toggle('changed',Object.keys(catalog.layout).some(k=>cfg[k]!==catalog.layout[k]));
  for(const kind of dims){
    const disabled=kind==='icon'?!n:!hasText;
    const value=cfg[kind+'Height'];
    const slider=$(kind+'Slide');
    slider.max=max;
    if(value!=null)slider.value=value;
    $(kind+'Auto').setAttribute('aria-pressed',String(value==null));
    for(const input of $(kind+'Group').querySelectorAll('button,input'))input.disabled=disabled;
  }
  $('face').disabled=!hasText;
  $('arrange').disabled=$('iconGap').disabled=n!==2;
  const native=paired(d.front)||heatPair(d);
  $('iconGap').placeholder=n!==2?'–':native&&cfg.arrange==='row'?'Auto':'1';
  $('textGap').disabled=!n||!hasText;
  for(const axis in alignments){
    for(const button of $(axis+'Align').children)button.setAttribute('aria-pressed',String(button.dataset.place===cfg[axis]));
  }
}
function layoutReport(data){
  const m=data.metrics;
  if(!m||m.printable==null)return;
  const a=actualMM(m.textDots),b=actualMM(m.iconDots);
  $('textMeasure').hidden=!a;
  $('textMeasure').textContent=a?'Text '+a+' mm':'';
  for(const kind of dims){
    const id=kind+'Height';
    const ink=actualMM(m[kind+'Dots']);
    if(draft.layout[id]==null){
      $(kind+'Slide').value=ink||1;
      $(id).value=ink||'';
    }
    $(kind+'Slide').setAttribute('aria-valuetext',ink+' mm printed');
  }
  $('actual').textContent=[a&&('Text '+a+' mm'),b&&('Icons '+b+' mm'),formats[m.face],
    actualMM(m.printable)+' mm printable'].filter(Boolean).join(' · ');
  const info=[];
  if(m.textLimited)info.push(m.textDots>=m.printable-1?
    'Text fills the printable height.':'Text was reduced to fit. Try smaller icons, less padding or a longer label.');
  if(m.iconLimited)info.push('Icons were reduced to fit.');
  const l=draft.layout;
  if((l.horizontal!=='center'&&!m.freeX)||(l.vertical!=='middle'&&!m.freeY)){
    info.push('Alignment needs free space. Reduce the text or icon height to move the group.');
  }
  $('limitInfo').hidden=!info.length;
  $('limitInfo').textContent=info.join(' ');
}
function expandLayout(open){
  $('advanced').hidden=!open;
  $('layoutToggle').setAttribute('aria-expanded',String(open));
}
function bindLayout(){
  $('layoutToggle').onclick=()=>expandLayout($('advanced').hidden);
  $('restoreLayout').onclick=()=>{
    draft.layout={...catalog.layout};loadLayout();schedule();
  };
  for(const axis in alignments){
    const row=$(axis+'Align');
    for(const option of alignments[axis]){
      const btn=document.createElement('button');
      btn.dataset.place=option;
      btn.title=option[0].toUpperCase()+option.slice(1);
      btn.setAttribute('aria-label','Align '+option);
      btn.innerHTML=icon(option);
      btn.onclick=()=>assignLayout(axis,option);
      row.append(btn);
    }
  }
  for(const key of spacings){
    const el=$(key);
    el.oninput=()=>{
      if(el.value!=='')assignLayout(key,+el.value);
      else if(key==='iconGap'&&!el.validity.badInput)assignLayout(key,null);
      else{lastGood='';buttons()}
    };
    el.onchange=()=>{if(el.value===''){el.value=catalog.layout[key]??'';assignLayout(key,catalog.layout[key])}};
  }
  for(const key of ['arrange','face'])$(key).onchange=()=>assignLayout(key,$(key).value);
  for(const kind of dims){
    const id=kind+'Height',box=$(id),slider=$(kind+'Slide');
    $(kind+'Auto').onclick=()=>{box.value='';assignLayout(id,null)};
    slider.oninput=()=>{box.value=slider.value;assignLayout(id,+slider.value)};
    box.oninput=()=>{
      if(box.value!=='')assignLayout(id,+box.value);
      else{lastGood='';buttons()}
    };
    box.onchange=()=>{if(box.value==='')assignLayout(id,null)};
    box.onfocus=()=>box.select();
  }
}

function sizeProof(){
  if(!preview)return;
  const stage=$('stage'),area=$('measure'),big=stage.classList.contains('large');
  const room=stage.clientWidth-(stage.clientWidth<=630?94:182);
  // Keep the ruler scale stable as the tape grows, up to the available viewport.
  const pad=big?129:stage.clientWidth<=630?101:119;
  const wanted=Math.min(room,big?960:Math.max(520,preview.width*2.15));
  const maxH=big?stage.clientHeight-pad:Math.max(95,Math.min(390,window.innerHeight*.46-pad));
  const w=Math.min(wanted,Math.floor(maxH*preview.width/preview.height));
  stage.style.setProperty('--needed',Math.ceil(w*preview.height/preview.width+pad)+'px');
  area.style.width=w+'px';area.style.height=Math.round(w*preview.height/preview.width)+'px';
}
function schedule(saveDraft=true){
  prefs(saveDraft);const label=current(),id=++revision,hash=location.hash;
  layoutControls(label);lastGood='';buttons();clearTimeout(previewTimer);
  previewTimer=setTimeout(async()=>{
    try{
      const data=await request('preview',label);
      if(id!==revision)return;
      preview=data;layoutReport(data);lastGood=JSON.stringify(label);
      $('proof').src=data.src;
      $('proof').alt=describe(label);
      $('horizontal').textContent=label.length+' mm';$('vertical').textContent=mm(label.tape)+' mm';
      $('problem').hidden=true;$('measure').hidden=false;sizeProof();
      if(location.hash===hash)updateLink();
    }catch(e){
      if(id!==revision)return;
      $('measure').hidden=true;$('problem').hidden=false;$('textMeasure').hidden=true;
      $('actual').textContent='Adjust the values to fit the label.';$('limitInfo').hidden=true;
      $('problem').textContent=!web&&e instanceof TypeError?'Reopen Labelbench on your Mac to reconnect.':e.message;
    }
    buttons();
  },65);
}
function describe(d){
  const p=(d.art==='alch'?parts:catalog.oldParts)[d.part];
  const front=catalog.earlierSlots[d.front]??d.front;
  let title=p[3][front];
  if(title&&d.part==='nuts')title+=catalog.tSlots.includes(front)?' T-nut':' nut';
  if(title&&d.part==='washers')title+=' washer';
  if(paired(d.front)&&d.view&&d.view!=='both')title+=' ('+(d.part==='connectors'&&d.view==='top'?'face':d.view)+')';
  let side=p[4][d.side]??p[4][catalog.earlierInserts[d.side]];
  if(d.part==='inserts'&&d.side==='flanged_insert'&&d.front==='lockNut'){
    title='Flanged insert';side=null;
  }
  if(d.part==='inserts'&&heatPair(d)){
    title=d.side==='end_knurl.side'?'Heat-set insert (end knurl)':'Heat-set insert (center knurl)';side=null;
  }
  return [title,side,d.text].filter(Boolean).join(' · ');
}
function updateHold(){
  $('hint').textContent=$('hold').checked?'The next print releases it. To finish, press the Cube’s power button twice quickly.':'Save tape by leaving the last label in the Cube until the next print.';
}
function toggleLarge(){
  const big=$('stage').classList.toggle('large');
  $('enlarge').setAttribute('aria-expanded',big);
  $('enlarge').title=big?'Shrink preview':'Enlarge preview';
  $('enlarge').setAttribute('aria-label',$('enlarge').title);
  $('enlarge').innerHTML=icon(big?'shrink':'expand');sizeProof();
}
const printing=()=>!!(running||submitting||ticket);
function buttons(){
  if(!draft)return;
  const d=current(),busy=printing();
  if($('printHistory').open)historyButtons();
  const ready=lastGood===JSON.stringify(d);
  $('copyLink').disabled=!ready;
  const good=ready&&$('copies').checkValidity()&&+$('copies').value>0;
  const total=count(queue),n=+$('copies').value;
  const otherWidth=queue.length&&queue[0].tape!==d.tape;
  $('add').disabled=busy||!good;
  $('add').title=otherWidth?'Finish the current tape width first':'';
  $('clear').disabled=busy;
  $('queue').querySelectorAll('button').forEach(b=>b.disabled=busy||b.hasAttribute('data-limit'));
  if(web){
    $('usb').disabled=busy||checking;
    $('localLabel').disabled=busy||!good;
    $('localQueue').disabled=busy||!total;
  }
  if(web&&!webPrinter){
    $('print').disabled=busy||checking||!good;
    $('printAll').disabled=busy||checking||!total;
    $('print').innerHTML=icon('download')+(n>1?'Download '+n+' copies':'Download PNG');
    return;
  }
  const issue=!device.online?device.error:device.tape!==d.tape?'Loaded tape is '+mm(device.tape)+' mm. Match the width or change the cassette and refresh.':'';
  $('printerError').textContent=issue||'';$('printerError').hidden=!issue;
  $('print').disabled=!!(busy||checking||!good||!device.online||issue);
  $('printAll').disabled=!!(busy||checking||!total||!device.online||device.tape!==queue[0]?.tape);
  $('qhint').textContent=queue.length&&device.online&&device.tape!==queue[0].tape?'Load '+mm(queue[0].tape)+' mm tape to print this queue.':'';
  $('hold').disabled=busy;
  $('recheck').disabled=busy||checking;
  $('led').className=busy?'busy':device.online?'on':'';
  $('connection').textContent=busy?'Printing…':checking?'Checking USB…':device.online?mm(device.tape)+' mm · '+device.colour:'Offline';
  $('connection').parentElement.title=device.online?'USB connected · '+$('connection').textContent:'Connect using USB';
  $('print').innerHTML=icon('printer')+(busy?'Printing…':n>1?'Print '+n+' copies':'Print now');
}
function storeQueue(){
  save('queue',queue);drawQueue();
}
function reuse(item){
  draft.part=item.part;
  draft.layout=editorLayout(item);draft.manualTape=true;
  draft.chosen[item.part]=item.art==='alch'?
    selection(item.part,{...item,front:item.front??item.motionKey??item.connectorKey,view:item.hiddenView??item.view,showFront:!!item.front,showSide:!!item.side}):
    upgrade(item.part,item,!!item.front,!!item.side);
  draft.text=item.text;draft.tape=item.tape;draft.length=item.length;
  $('copies').value=1;loadInputs();
  $('text').focus({preventScroll:true});$('text').select();
  $('stage').scrollIntoView({block:'start'});
}
function drawQueue(){
  const list=$('queue');list.replaceChildren();
  const n=count(queue);
  $('empty').hidden=!!n;$('batch').hidden=$('clear').hidden=!n;
  $('amount').textContent=n;$('amount').classList.toggle('filled',n>0);
  $('total').textContent=amount(n)+' · '+queue.reduce((sum,d)=>sum+d.copies*d.length,0)+' mm';
  $('summary').textContent=n?mm(queue[0].tape)+' mm tape':'';
  queue.forEach((item,idx)=>{
    const row=document.createElement('div');row.className='entry';
    row.innerHTML='<button class="reuse" title="Load a copy in the editor"><img alt=""><span></span></button><div class="step small"><button aria-label="Decrease quantity">'+icon('minus')+'</button><span></span><button aria-label="Increase quantity">'+icon('plus')+'</button></div><button class="bare" title="Remove from queue" aria-label="Remove label">'+icon('remove')+'</button>';
    const [load,less,more,remove]=row.querySelectorAll('button');
    load.setAttribute('aria-label','Load '+describe(item));
    load.querySelector('img').src=item.src;
    const title=item.length+' mm · '+describe(item);
    load.querySelector('span').textContent=title;
    row.querySelector('.step span').textContent=item.copies;
    less.toggleAttribute('data-limit',item.copies<=1);
    more.toggleAttribute('data-limit',n>=99);
    load.onclick=()=>reuse(item);
    less.onclick=()=>{item.copies--;storeQueue()};
    more.onclick=()=>{item.copies++;storeQueue()};
    remove.onclick=()=>{queue.splice(idx,1);storeQueue()};
    list.append(row);
  });
  buttons();
}
function add(){
  const d=current(),copies=+$('copies').value;
  if($('add').disabled||lastGood!==JSON.stringify(d))return;
  enqueue([{...d,copies,src:preview.src}]);
}
function enqueue(items){
  if(printing())return;
  const copies=count(items);
  const feedback=$('printHistory').open?historyMessage:notify;
  if(queue.length&&queue[0].tape!==items[0].tape)return feedback('Use '+mm(queue[0].tape)+' mm tape for this queue. Finish or clear it before changing widths.',true);
  if(count(queue)+copies>99)return feedback('Each queue holds up to 99 labels. Finish this batch first.',true);
  queue.push(...items.map(d=>({...d})));storeQueue();
  $('queue').scrollTop=$('queue').scrollHeight;
  feedback('Added '+amount(copies)+' to the queue. '+count(queue)+' in total.');
}

function historyMessage(message,error=false){
  const status=$('historyStatus');
  status.hidden=!message;status.textContent=message;
  status.classList.toggle('error',error);
}
function reprintIssue(tape){
  if(printing()||checking)return 'Wait for the Cube to finish.';
  if(!device.online||(web&&!webPrinter))return 'Connect the Cube to reprint.';
  if(device.tape!==tape)return 'Load '+mm(tape)+' mm tape and refresh USB status.';
  return '';
}
function historyButtons(){
  const list=$('historyList');
  for(const button of list.querySelectorAll('[data-tape]')){
    const issue=reprintIssue(+button.dataset.tape);
    button.disabled=!!issue;button.title=issue||'Print one copy now';
  }
  for(const button of list.querySelectorAll('[data-queue]'))button.disabled=printing();
  $('historyHint').textContent=reprintIssue(device.tape)||
    mm(device.tape)+' mm tape · Hold last label '+($('hold').checked?'on':'off');
}
function removeHistory(job){
  if(!confirm(job?'Remove the entire job ('+amount(count(job.items))+') from print history?':'Clear all print history in this browser?'))return;
  try{printedJobs.remove(job?.id)}
  catch{return historyMessage('Could not update browser storage.',true)}
  historyMessage('');drawHistory();
}
function drawHistory(){
  const list=$('historyList'),query=$('historySearch').value.trim().toLowerCase();
  const jobs=printedJobs.list();
  const date=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeStyle:'short'});
  list.replaceChildren();
  for(const job of jobs){
    const items=job.items.filter(item=>Object.hasOwn(item.art==='alch'?parts:catalog.oldParts,item.part)&&
      (!query||[item.part,describe(item)].join(' ').toLowerCase().includes(query)));
    if(!items.length)continue;
    const group=document.createElement('section');
    group.innerHTML='<div class="jobHeading"><time></time><button class="link" data-queue></button><button class="bare" title="Remove job from history" aria-label="Remove job from history">'+icon('remove')+'</button></div>';
    const time=group.querySelector('time'),[all,remove]=group.querySelectorAll('button');
    time.dateTime=new Date(job.time).toISOString();
    time.textContent=date.format(job.time);
    const n=count(job.items);
    all.hidden=n===1||items.length!==job.items.length;
    all.textContent='Queue all ('+n+')';
    all.onclick=()=>enqueue(items);
    remove.onclick=()=>removeHistory(job);
    for(const item of items){
      const row=document.createElement('div');row.className='historyRow';
      row.innerHTML='<button class="reuse" title="Load a copy in the editor"><img alt=""><span></span></button>'+
        '<button class="bare" data-queue title="Add one copy to queue">'+icon('plus')+'</button>'+
        '<button class="usb">'+icon('printer')+'Reprint 1</button>';
      const [load,addOne,repeat]=row.querySelectorAll('button');
      const label=describe(item);
      load.setAttribute('aria-label','Load '+label+' in editor');
      load.querySelector('img').src=item.src;
      const caption=(item.copies>1?item.copies+' copies · ':'')+item.length+' × '+mm(item.tape)+' mm · '+label;
      load.querySelector('span').textContent=caption;
      load.querySelector('span').title=caption;
      load.onclick=()=>{$('printHistory').close();reuse(item)};
      addOne.setAttribute('aria-label','Add one copy of '+label+' to queue');
      addOne.onclick=()=>enqueue([{...item,copies:1}]);
      repeat.dataset.tape=item.tape;
      repeat.setAttribute('aria-label','Reprint 1 copy of '+label);
      repeat.onclick=()=>{
        if(reprintIssue(item.tape))return;
        $('printHistory').close();
        if(web)printUSB(false,item);
        else sendLabels(false,item);
      };
      group.append(row);
    }
    list.append(group);
  }
  $('clearHistory').hidden=$('historySearch').hidden=!jobs.length;
  $('historyEmpty').hidden=!!list.childElementCount;
  $('historyEmpty').textContent=jobs.length?'No matching labels.':'No prints yet. Completed jobs will appear here in this browser.';
  $('historyHint').parentElement.hidden=!jobs.length;
  historyButtons();
}
function bindHistory(){
  $('openHistory').onclick=()=>{
    $('historySearch').value='';historyMessage('');drawHistory();
    $('printHistory').showModal();$('historyList').scrollTop=0;
  };
  $('closeHistory').onclick=()=>$('printHistory').close();
  $('printHistory').onclose=()=>$('historyList').replaceChildren();
  $('clearHistory').onclick=()=>removeHistory();
  $('historySearch').oninput=()=>{drawHistory();$('historyList').scrollTop=0};
}

// Capture the design before sending. The editor can change while a job runs.
function printItems(batch,repeat){
  if(printing()||checking)return;
  if(repeat)return reprintIssue(repeat.tape)?null:[{...repeat,copies:1}];
  if($(batch?'printAll':'print').disabled)return;
  if(batch)return queue.map(item=>({...item}));
  if(lastGood===JSON.stringify(current()))return [{...current(),src:preview.src,copies:+$('copies').value}];
}
function printed(id,items,total,hold){
  const summary=amount(total)+' printed.'+(hold?' Last label held.':'');
  // Storage failure must never turn a completed print into a retry.
  let saved=false;
  try{
    saved=items&&printedJobs.record(id,items);
    if($('printHistory').open)drawHistory();
  }catch(error){console.error('Could not update print history.',error)}
  notify(summary+(saved?'':' Could not save this job to history.'),!saved);
}
function stateFrom(res){
  device=res.device;running=res.active;
  $('held').hidden=!res.held;
  const job=res.job;
  if(job&&ticket&&job.id===ticket.id&&job.status!=='printing'){
    if(job.status==='success'){
      if(ticket.batch){
        queue=read('queue',queue);
        const snapshot=ticket.queue??JSON.stringify(ticket.items);
        if(JSON.stringify(queue)===snapshot){queue=[];storeQueue()}
      }
      printed(job.id,ticket.items,job.total,job.hold);
    }else{
      notify(job.error,true);
    }
    save('ticket',null);ticket=null;
  }else if(job?.status==='printing'){
    notify('Printing '+(Math.min(job.done+1,job.total))+' of '+job.total+'…',false,true);
  }else if(ticket&&!job&&!submitting){
    ticket=null;save('ticket',null);
    notify('The server lost track of the job. Inspect the tape before you retry.',true);
  }
  if(running||ticket){
    clearTimeout(pollTimer);pollTimer=setTimeout(poll,650);
  }else if(!job&&notified){$('notice').hidden=true}
  notified=running;
  buttons();
}
async function poll(){
  if(submitting)return;
  try{stateFrom(await request('job/'+(ticket?.id||running)))}
  catch{
    notify('Cannot confirm printing. Check the tape. Reconnecting…',true,true);
    pollTimer=setTimeout(poll,3000);
  }
}
async function refresh(forceTape=false){
  if(web||checking||submitting||running||!draft)return;
  checking=true;buttons();
  try{
    if(ticket){await poll();return}
    const res=await request('state');
    stateFrom(res);
    if(forceTape)draft.manualTape=false;
    if((forceTape||(!queue.length&&!draft.manualTape))&&device.online&&device.tape!==+$('tape').value&&!res.active){
      $('tape').value=device.tape;schedule();
    }
  }catch{
    device={online:false,error:'Local server unavailable. Reopen Labelbench and reload this page.'};
  }finally{checking=false;buttons()}
}
async function sendLabels(batch,repeat){
  const designs=printItems(batch,repeat);
  if(!designs)return;
  const items=designs.map(({src,...d})=>d.art?d:{...d,art:'v2',legacy:!d.layout});
  const hold=$('hold').checked;
  ticket={id:unique(),batch,items:designs};
  save('ticket',ticket);
  submitting=true;buttons();
  try{
    const res=await request('print',{id:ticket.id,items,hold});
    stateFrom(res);
  }catch(e){
    if(e instanceof TypeError){
      notify('Print response lost. Checking the job…',true,true);pollTimer=setTimeout(poll,1400);
    }else{
      save('ticket',null);ticket=null;notify(e.message,true);
    }
  }finally{submitting=false;buttons()}
}
let webPrinter=null;
function configureWeb(){
  document.body.classList.add('web');
  Object.assign(formats,{standard:'Bold',narrow:'Narrow',condensed:'Condensed'});
  $('help').title='Labelbench help';
  $('help').setAttribute('aria-label','Labelbench help');
  $('guideTitle').textContent='Printing and export';
  $('usb').hidden=!navigator.usb;
  $('usb').onclick=()=>webPrinter?forgetPrinter():connectUSB(true);
  $('recheck').onclick=()=>connectUSB(false);
  $('released').onclick=()=>{$('held').hidden=true;save('heldUSB',false)};
  $('held').hidden=!read('heldUSB',false);
  $('print').onclick=()=>webPrinter?printUSB(false):download(false);
  $('printAll').onclick=()=>webPrinter?printUSB(true):download(true);
  $('localLabel').onclick=()=>webPrinter?download(false):openLocal([{...current(),copies:+$('copies').value}],'label');
  $('localQueue').onclick=()=>webPrinter?download(true):openLocal(queue.map(({src,...d})=>d),'queue');
  navigator.usb?.addEventListener('disconnect',event=>{
    if(event.device===webPrinter){
      forgetPrinter();
      notify('Cube disconnected. Reconnect the USB cable and choose Connect USB.',true);
    }
  });
  window.addEventListener('beforeunload',event=>{
    if(submitting){event.preventDefault();event.returnValue=true}
  });
  webMode();
}
function download(batch){
  const items=batch?queue.slice():[{...current(),src:preview.src,copies:+$('copies').value}];
  return web.download(items).catch(exportError);
}
function webMode(){
  const connected=!!webPrinter;
  $('usb').innerHTML=icon('usb')+(connected?'Disconnect':'Connect USB');
  $('recheck').hidden=$('led').hidden=$('hold').parentElement.hidden=!connected;
  document.querySelector('.connection strong').textContent=connected?'PT-P710BT':'Browser edition';
  document.querySelector('.settings h2').textContent=connected?'Print':'Export';
  document.querySelector('.queue h2').firstChild.nodeValue=connected?'Print queue ':'Label queue ';
  document.querySelector('#empty p').textContent=connected?'Group labels to save tape.':'Collect labels for a sheet or USB printing.';
  $('printAll').innerHTML=connected?icon('printer')+'Print queue':icon('download')+'Download sheet';
  $('localLabel').innerHTML=connected?icon('download')+'Download PNG':icon('printer')+'Open in local app';
  $('localQueue').innerHTML=connected?icon('download')+'Download sheet':icon('printer')+'Open queue in local app';
  if(connected){updateHold();return}
  $('connection').textContent='180 dpi';
  $('connection').parentElement.removeAttribute('title');
  $('printerError').hidden=true;$('qhint').textContent='';
  $('hint').textContent=navigator.usb?'Choose Connect USB to print directly to your PT-P710BT.':
    'For direct USB printing, open this page in desktop Chrome or Edge. You can also download a PNG or use the Mac app.';
}
function forgetPrinter(){
  webPrinter=null;device={};
  $('notice').hidden=true;
  webMode();buttons();
}
async function connectUSB(choose){
  if(checking||submitting)return;
  checking=true;buttons();
  try{
    if(choose){
      webPrinter=await CubeUSB.choose(navigator.usb);
      webMode();buttons();
    }
    const selected=webPrinter;
    const status=await CubeUSB.status(selected);
    if(webPrinter!==selected)return;
    device=status;
    if(!choose||(!queue.length&&!draft.manualTape)){
      draft.manualTape=false;
      $('tape').value=status.tape;schedule();
    }
    notify('Cube ready · '+mm(device.tape)+' mm · '+device.colour);
  }catch(error){
    if(webPrinter)device={online:false,error:error.message+' Refresh USB status to try again.'};
    else if(error.name!=='NotFoundError')notify('Cannot select the Cube. Check USB permissions in Chrome or Edge.',true);
  }finally{checking=false;buttons()}
}
async function printUSB(batch,repeat){
  if(!webPrinter)return;
  const items=printItems(batch,repeat);
  if(!items)return;
  const selected=webPrinter,hold=$('hold').checked,id=unique();
  const snapshot=JSON.stringify(items);
  submitting=true;buttons();
  try{
    const rasters=await Promise.all(items.map(item=>web.raster(item,catalog)));
    if(selected!==webPrinter)throw Error('Cube disconnected.');
    const send=()=>CubeUSB.print(selected,rasters,hold,(page,total)=>{
      notify('Printing '+page+' of '+total+'…',false,true);
    });
    const status=navigator.locks?await navigator.locks.request('labelbench-pt-p710bt',{ifAvailable:true},lock=>{
      if(!lock)throw Error('Another tab is printing. Wait until it finishes.');
      return send();
    }):await send();
    if(selected===webPrinter)device=status;
    if(batch){
      queue=read('queue',queue);
      if(JSON.stringify(queue)===snapshot){queue=[];storeQueue()}
    }
    $('held').hidden=!hold;save('heldUSB',hold);
    printed(id,items,count(items),hold);
  }catch(error){
    if(selected===webPrinter)device={online:false,error:error.message+' Refresh USB status before printing.'};
    notify(error.message,true);
  }finally{submitting=false;buttons()}
}
function exportError(){
  notify('Could not export this image. Try fewer copies or a smaller sheet.',true);
}
// The Mac handoff has a separate fragment and always requires review.
function openLocal(items,kind){
  const data=encodeURIComponent(JSON.stringify({kind,items}));
  window.open('http://127.0.0.1:7710/#labelbench='+data,'_blank','noopener,noreferrer');
}
function reviewDesign(items,batch){
  const dialog=$('review'),list=$('reviewList');
  $('reviewTitle').textContent=batch?'Review '+amount(count(items)):'Review label';
  $('reviewHint').textContent=(batch?'Add these designs to your local queue.':'Loading this label replaces the current draft.')+' Nothing prints until you choose Print.';
  $('acceptImport').textContent=batch?'Add to queue':'Load label';
  list.replaceChildren();
  for(const item of items){
    const row=document.createElement('div'),image=document.createElement('img'),caption=document.createElement('p');
    image.src=item.src;image.alt=describe(item);
    caption.textContent=item.copies+' × '+item.length+' mm on '+mm(item.tape)+' mm tape';
    row.append(image,caption);list.append(row);
  }
  return new Promise(resolve=>{
    dialog.onclose=()=>resolve(dialog.returnValue==='accept');
    $('cancelImport').onclick=()=>dialog.close('cancel');
    $('acceptImport').onclick=()=>dialog.close('accept');
    dialog.returnValue='cancel';
    dialog.showModal();
  });
}
async function receiveDesign(data){
  const invalid='Cannot open these labels. Check the design and update the local app.';
  try{
    if(data.length>300000)throw Error(invalid);
    const {kind,items}=JSON.parse(decodeURIComponent(data));
    if(!['label','queue'].includes(kind)||!Array.isArray(items)||!items.length||items.length>99||
        (kind==='label'&&items.length!==1)||items.some(d=>d.art!=='alch'||d.tape!==items[0].tape||
        !Number.isInteger(d.copies)||d.copies<1)||count(items)>99)throw Error(invalid);
    const batch=kind==='queue';
    if(ticket||running||submitting)throw Error('Finish the current job before opening another design.');
    if(batch&&queue.length&&(queue[0].tape!==items[0].tape||count(items)+count(queue)>99)){
      throw Error('Finish your local queue first. The new batch needs the same tape and room for all copies.');
    }
    const checked=[];
    for(const input of items){
      const {art,part,text,front,side,view,tape,length,copies,layout,hiddenView,connectorKey,motionKey}=input;
      const item={art,part,text,front,side,view,tape,length,copies,layout};
      if(!front&&part==='motion'&&Object.hasOwn(catalog.motion,motionKey))Object.assign(item,{motionKey,hiddenView});
      if(!front&&part==='connectors'&&Object.hasOwn(catalog.connectors,connectorKey))Object.assign(item,{connectorKey,hiddenView});
      const {src}=await request('preview',item);
      checked.push({...item,src});
    }
    if(!await reviewDesign(checked,batch))return;
    if(!batch){reuse(checked[0]);$('copies').value=checked[0].copies;buttons();return}
    if(ticket||running||submitting||count(checked)+count(queue)>99||queue.length&&queue[0].tape!==checked[0].tape)
      throw Error('The local queue changed. Please open this batch again.');
    queue.push(...checked);storeQueue();notify('Added '+amount(count(checked))+' to your local queue.');
  }catch(e){notify(e instanceof SyntaxError?invalid:e.message,true)}
}
function bind(){
  bindLayout();bindHistory();
  $('copyLink').onclick=copyLink;
  window.addEventListener('hashchange',()=>{
    if(loadLink())loadInputs(false);
    else if(lastGood)updateLink();
  });
  $('reset').onclick=()=>{const tape=+$('tape').value;draft=defaults();draft.tape=tape;$('copies').value=1;loadInputs()};
  $('text').oninput=$('length').oninput=()=>schedule();
  $('tape').onchange=()=>{draft.manualTape=true;schedule()};
  $('copies').oninput=buttons;
  for(const b of document.querySelectorAll('[data-step]')){
    b.onclick=()=>{
      const el=$(b.dataset.step);
      el.value=Math.max(+el.min,Math.min(+el.max,Math.round(Number(el.value)||+el.min)+Number(b.dataset.amount)));
      el.dispatchEvent(new Event('input'));
    };
  }
  $('hold').checked=read('hold',false);updateHold();
  $('hold').onchange=()=>{updateHold();save('hold',$('hold').checked)};
  $('enlarge').onclick=toggleLarge;
  new ResizeObserver(sizeProof).observe($('stage'));
  window.addEventListener('resize',sizeProof);
  $('recheck').onclick=()=>refresh(true);
  $('help').onclick=()=>$('guide').showModal();
  $('close').onclick=()=>$('guide').close();
  $('print').onclick=()=>sendLabels(false);
  $('printAll').onclick=()=>sendLabels(true);
  $('add').onclick=add;
  $('clear').onclick=()=>{if(confirm('Remove all '+amount(count(queue))+' from this queue?')){queue=[];storeQueue()}};
  $('released').onclick=async()=>{try{await request('released',{});$('held').hidden=true}catch{notify('Cannot reach the local server.',true)}};
  window.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('stage').classList.contains('large')&&!document.querySelector('dialog[open]'))toggleLarge()});
  window.addEventListener('storage',e=>{
    if((e.key===printedJobs.key||e.key===null)&&$('printHistory').open)drawHistory();
    if(e.key===storagePrefix+'queue'){queue=read('queue',[]);drawQueue()}
    if(e.key===storagePrefix+'ticket'){ticket=read('ticket',null);refresh()}
  });
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
}
async function start(){
  catalog=await request('catalogue');
  ({parts,icons}=catalog);indexConnectors();
  links=new LabelLinks(catalog);
  draft=defaults(read('draft',{}));
  // Capture a pending Mac import before the first preview updates the URL.
  const prefix='#labelbench=';
  const handoff=!web&&location.hash.startsWith(prefix)?location.hash.slice(prefix.length):null;
  if(handoff!==null)history.replaceState(history.state,'',location.pathname+location.search);
  const shared=handoff===null&&loadLink();
  bind();if(web)configureWeb();
  loadInputs(!shared);drawQueue();await refresh();
  if(handoff!==null)await receiveDesign(handoff);
}
start().catch(e=>{console.error(e);$('problem').textContent=web?'Cannot load Labelbench. Reload this page.':'Reopen Labelbench on this Mac, then reload the page.'});
