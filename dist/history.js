'use strict';

// Keep complete jobs, including the proof used to print each design. Leave
// room in browser storage for the active queue and a pending Mac print.
class PrintHistory {
  constructor(key){this.key=key}

  list(){
    let jobs;
    try{jobs=JSON.parse(localStorage.getItem(this.key))}
    catch{return []}
    if(!Array.isArray(jobs))return [];
    return jobs.filter(job=>typeof job?.id==='string' && Number.isFinite(job.time) && Number.isFinite(new Date(job.time).getTime()) &&
      Array.isArray(job.items) && job.items.length>0 && job.items.length<=99 &&
      job.items.every(item=>typeof item?.src==='string' && item.src.startsWith('data:image/png;base64,') &&
        typeof item.text==='string' && typeof item.part==='string' && item.tape===job.items[0].tape &&
        [4,6,9,12,18,24].includes(item.tape) && Number.isInteger(item.length) && item.length>=26 && item.length<=150 &&
        Number.isInteger(item.copies) && item.copies>0) &&
      job.items.reduce((sum,item)=>sum+item.copies,0)<=99);
  }

  record(id,items){
    const jobs=this.list();
    // Two tabs may see the same successful Mac ticket.
    if(jobs.some(job=>job.id===id))return true;
    const entries=[JSON.stringify({id,time:Date.now(),items})];
    let size=entries[0].length+2;
    for(const job of jobs){
      const entry=JSON.stringify(job);
      size+=entry.length+1;
      if(size>1000000||entries.length>=100)break;
      entries.push(entry);
    }
    // An unusually large job or a shared origin may hit the browser quota.
    // Only replace the previous value if the newest job fits intact.
    while(entries.length){
      try{
        localStorage.setItem(this.key,'['+entries.join(',')+']');
        return true;
      }catch(error){
        if(error.name!=='QuotaExceededError')break;
        entries.length=Math.floor(entries.length/2);
      }
    }
    return false;
  }

  remove(id){
    if(id===undefined)localStorage.removeItem(this.key);
    else localStorage.setItem(this.key,JSON.stringify(this.list().filter(job=>job.id!==id)));
  }
}
if(typeof module!=='undefined')module.exports=PrintHistory;
