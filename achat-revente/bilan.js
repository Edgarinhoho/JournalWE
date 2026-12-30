"use strict";
const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:3,maximumFractionDigits:3});
const num=n=>n.toLocaleString('fr-FR'), money=n=>fmt.format(n/1000);
const pct=(a,b)=>b?(100*a/b).toFixed(2).replace('.',',')+' %':'—';
const dateFmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium'});
const stamp=r=>dateFmt.format(new Date(r.createdAt));
const day=86400000;
const parisCalendar=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',year:'numeric'});
function parisDay(value){
 const parts=Object.fromEntries(parisCalendar.formatToParts(new Date(value)).map(p=>[p.type,p.value]));
 return Date.UTC(+parts.year,+parts.month-1,+parts.day);
}
function weekStart(t){return t-((new Date(t).getUTCDay()+6)%7)*day}
function monday(r){return weekStart(parisDay(r.createdAt))}
const dayNames=['Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.','Dim.'];
function dailyTotals(t,pairs,first,last){
 const days=Array.from({length:7},(_,i)=>({t:t+i*day,g:0,count:0,available:t+i*day>=first&&t+i*day<=last}));
 for(const p of pairs){
  const i=(p.d-t)/day;
  if(Number.isInteger(i)&&i>=0&&i<7){days[i].g+=p.g;days[i].count++;}
 }
 return days;
}
function chartDomain(days){
 const maxGain=Math.max(0,...days.map(d=>d.g)),maxLoss=Math.max(0,...days.map(d=>-d.g));
 const padding=Math.max(maxGain,maxLoss)*0.03;
 const positive=maxGain+padding,negative=maxLoss+padding,span=positive+negative;
 return {zero:span?100*positive/span:50,span:span||1};
}
const beneficiaryRate=list=>pct(list.filter(p=>p.g>0).length,list.length);
const date=t=>new Date(t).toISOString().slice(5,10).split('-').reverse().join('/');
function weekNumber(t){
 const y=new Date(t+3*day).getUTCFullYear();
 return 1+Math.floor((t+3*day-Date.UTC(y,0,1))/(7*day));
}
function week(t){
 const y=new Date(t+3*day).getUTCFullYear();
 return 'S'+weekNumber(t)+' · '+date(t)+' – '+date(t+6*day)+' '+y;
}
function weekButton(t){
 const end=t+6*day, a=new Date(t), b=new Date(end);
 const startYear=a.getUTCFullYear(), endYear=b.getUTCFullYear();
 const yy=y=>String(y).slice(-2).padStart(2,'0');
 const first=date(t), last=date(end);
 const range=startYear!==endYear?first+' '+yy(startYear)+'-'+last+' '+yy(endYear):
  (a.getUTCMonth()===b.getUTCMonth()?first.slice(0,2):first)+'-'+last+' '+yy(endYear);
 return 'S'+weekNumber(t)+' - '+range;
}
const names={pants:'Pantalon',chest:'Gilet',gloves:'Gants',boots:'Bottes',helmet:'Casque',jet:'Jet',tank:'Tank',gun:'Pistolet',sniper:'Sniper',rifle:'Fusil',knife:'Couteau'};
function obj(r){return r.itemCode.replace(/^[a-z]+/,s=>names[s]||s).replace(/(\d)$/,' T$1')}
const stats=r=>Object.values(r.item.skills).join(' / ');
const gain=n=>'<strong class="'+(n<0?'neg':n>0?'pos':'')+'">'+(n>0?'+':'')+money(n)+'</strong>';
const row=cols=>'<tr>'+cols.map(c=>'<td>'+c+'</td>').join('')+'</tr>';
const sum=(list,k)=>list.reduce((s,p)=>s+p[k],0);
function csv(id,rows){
 const src=rows.map(r=>r.join(';').replaceAll(' ','')).join('\r\n');
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',src],{type:'text/csv;charset=utf-8'}));
 a.download=id+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
async function load(file){
 const raw=await file.text();
 if(raw.trimStart().startsWith('{')){
  const data=[...new Map(raw.trim().split(/\r?\n/).map(line=>{const x=JSON.parse(line);return [x._id,x]})).values()];
  const first=data[0];
  const owners=[first.buyerId,first.sellerId].filter(id=>id&&data.every(x=>x.buyerId===id||x.sellerId===id));
  if(owners.length!==1)throw Error();
  const user=owners[0];
  for(const x of data){
   if(!x._id||x.transactionType!=='itemMarket'||![x.buyerId,x.sellerId].includes(user))throw Error();
   x.buy=x.buyerId===user;
  }
  return data;
 }
 const key=await crypto.subtle.importKey('raw',decode(raw.trim()),'AES-GCM',false,['decrypt']);
 return download(key);
}
let access=null,updated='',busy=false;
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const decrypt=(key,buf)=>crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12));
async function download(key){
 const res=await fetch('bilan.bin',{cache:'no-store'});
 if(!res.ok)throw Error();
 const blob=new Uint8Array(await res.arrayBuffer());
 let bytes;
 if(blob[0]===123 && blob[1]===34){
  const box=JSON.parse(new TextDecoder().decode(blob));
  if(box.version!==2)throw Error();
  const pk=await crypto.subtle.importKey('pkcs8',await decrypt(key,decode(box.wrapped)),{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt']);
  const secret=await crypto.subtle.decrypt({name:'RSA-OAEP'},pk,decode(box.session));
  bytes=await decrypt(await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['decrypt']),decode(box.data));
 }else bytes=await decrypt(key,blob);
 const result=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
 return Array.isArray(result)?{rows:result,key,updated:''}:{...result,key};
}
function display(result){
 const local=Array.isArray(result);
 const when=local?'':result.updated;
 render(local?result:result.rows);
 access=local?null:result.key;
 updated=when;
 $('sync').textContent=local?'Export local · actualisation désactivée':when?'Dernière collecte · '+dateFmt.format(new Date(when))+' (Paris)'+(Date.now()-Date.parse(when)>36*3600000?' · Mise à jour en retard':''):'Archive du 27 décembre 2026';
}
let lastCheck=0;
async function refresh(){
 if(!access||busy||document.hidden||Date.now()-lastCheck<60000)return;
 lastCheck=Date.now();
 const key=access;
 try{
  const fresh=await download(key);
  if(access!==key||busy)return;
  if(fresh.updated>updated)display(fresh);
  $('error').textContent='';
 }catch{
  if(access===key)$('error').textContent='Actualisation indisponible. Dernier bilan conservé.';
 }
}
setInterval(refresh,30*60*1000);
document.addEventListener('visibilitychange',refresh);
function render(data){
 const groups=new Map(),weekly=new Map(),pairs=[];
 data.sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
 const firstDay=parisDay(data[0].createdAt),lastDay=parisDay(data.at(-1).createdAt);
 const start=weekStart(firstDay),end=weekStart(lastDay);
 if(end-start>day*36525)throw Error();
 for(let t=start;t<=end;t+=day*7)weekly.set(t,{t,sales:0,list:[]});
 for(const r of data){
  const i=r.item;
  if(!/^[a-z]+[0-9]?$/.test(r.itemCode)||!Number.isFinite(r.money)||!Object.values(i.skills).every(Number.isFinite))throw Error();
  if(!r.buy)weekly.get(monday(r)).sales++;
  if(!i.lastAcquisitionAt)continue;
  const k=JSON.stringify([r.itemCode,i.lastAcquisitionAt,i.maxState,Object.entries(i.skills).sort()]);
  if(!groups.has(k))groups.set(k,[]);
  groups.get(k).push(r);
 }
 for(const list of groups.values()){
  // Only alternating trades can identify one purchase per resale.
  if(list.some((x,j)=>j&&list[j-1].buy===x.buy))continue;
  for(let j=1;j<list.length;j++){
   const a=list[j-1],s=list[j];
   if(s.buy||!(a.createdAt<=s.offerCreatedAt&&s.offerCreatedAt<=s.createdAt)||a.item.state!==s.item.state)continue;
   const cost=Math.round(a.money*1000),sale=Math.round(s.money*1000);
   const d=parisDay(s.createdAt);
   const p={a,s,cost,sale,g:sale-cost,t:weekStart(d),d};
   pairs.push(p);weekly.get(p.t).list.push(p);
  }
 }
 pairs.sort((a,b)=>b.s.createdAt.localeCompare(a.s.createdAt));
 const weeks=[...weekly.values()].reverse();
 for(const w of weeks){w.g=sum(w.list,'g');w.cost=sum(w.list,'cost')}
 const total=sum(pairs,'g'),cost=sum(pairs,'cost'),n=pairs.length,buys=data.filter(x=>x.buy).length,sales=data.length-buys;
 const wins=pairs.filter(p=>p.g>0),loss=pairs.filter(p=>p.g<0);
 $('range').textContent=stamp(data[0])+' – '+stamp(data.at(-1))+' · Paris · '+num(data.length)+' transactions · '+num(buys)+' achats et '+num(sales)+' ventes';
 $('cards').innerHTML=[['Bénéfice brut estimé',gain(total)+' 🪙'],['Rendement',pct(total,cost)],['Reventes identifiées',num(n)],['Opérations bénéficiaires',pct(wins.length,n)],['Coût des achats retenus',money(cost)],['Recettes associées',money(cost+total)],['Gains cumulés',gain(sum(wins,'g'))],['Pertes cumulées',gain(sum(loss,'g'))]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('');
 const best=(l,key)=>l.reduce((a,b)=>key(b)>key(a)?b:a);
 const active=weeks.filter(w=>w.list.length),last=weeks.slice(0,2);
 const record=p=>obj(p.s)+' · '+gain(p.g);
 $('records').innerHTML=n?'<p>Meilleure semaine · '+week(best(active,w=>w.g).t)+' · '+gain(best(active,w=>w.g).g)+' · '+money(best(active,w=>w.g).g/7)+' par jour</p><p>Moins bonne semaine active · '+week(best(active,w=>-w.g).t)+' · '+gain(best(active,w=>-w.g).g)+'</p><p>Plus de reventes · '+week(best(active,w=>w.list.length).t)+' · '+best(active,w=>w.list.length).list.length+'</p><p>Meilleure et pire opérations · '+record(best(pairs,p=>p.g))+' / '+record(best(pairs,p=>-p.g))+'</p><p>Deux dernières semaines du bilan · '+money(sum(last,'g'))+' 🪙 · '+last.flatMap(w=>w.list).length+' reventes · '+money(sum(last,'g')/14)+' par jour · '+pct(sum(last,'g'),total)+' du résultat</p><p>Moyenne par revente · '+money(total/n)+' 🪙 · '+wins.length+' gains, '+loss.length+' pertes, '+(n-wins.length-loss.length)+' à l’équilibre</p>':'Aucune correspondance.';
 $('records').innerHTML+='<p>Hors calcul · '+num(buys-n)+' achats et '+num(sales-n)+' ventes sans rapprochement fiable.</p>';
 const label=w=>week(w.t)+' · '+money(w.g)+' 🪙';
 const btn=w=>'<button data-t="'+w.t+'" title="'+week(w.t)+'">'+weekButton(w.t)+'</button>';
 $('weeks').innerHTML=weeks.map(w=>row([btn(w),w.sales,w.list.length,money(w.cost),money(w.cost+w.g),gain(w.g),pct(w.g,w.cost),beneficiaryRate(w.list)])).join('');
 $('filter').innerHTML='<option value="">Toutes les semaines</option>'+weeks.map(w=>'<option value="'+w.t+'">'+week(w.t)+'</option>').join('');
 const scale=Math.max(1,...weeks.map(w=>w.g<0?-3*w.g:w.g));
 $('chart').innerHTML=weeks.slice().reverse().map(w=>'<button data-t="'+w.t+'" aria-label="'+label(w)+'" title="'+label(w)+'"><i style="background:'+(w.g<0?'#ff9292':w.g?'#71e4b3':'#526377')+';height:'+Math.max(1,Math.abs(w.g)*73/scale)+'%;'+(w.g<0?'top:75%':'bottom:25%')+'"></i></button>').join('');
 $('weeksCsv').onclick=()=>csv('Semaines',[['Semaine','Ventes','Retenues','Coût','Recettes','Bénéfice','Rendement','Opérations bénéficiaires'],...weeks.map(w=>[week(w.t),w.sales,w.list.length,money(w.cost),money(w.cost+w.g),money(w.g),pct(w.g,w.cost),beneficiaryRate(w.list)])]);
 let page=0;
 let dailyWeek=weekly.has(weekStart(parisDay(Date.now())))?weekStart(parisDay(Date.now())):weeks[0].t;
 let dailyDays=[];
 const compactMoney=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
 const dayTitle=(d,i)=>dayNames[i]+' '+date(d.t);
 const dayInfo=(d,i)=>dayTitle(d,i)+' · '+(d.available?money(d.g)+' 🪙 · '+d.count+' revente'+(d.count===1?'':'s'):'Hors période des transactions');
 function configureDayFilter(t){
  const select=$('dayFilter');
  select.hidden=t===null;
  select.innerHTML='<option value="">Tous les jours</option>'+(t===null?'':dailyTotals(t,weekly.get(t).list,firstDay,lastDay).map((d,i)=>'<option value="'+d.t+'"'+(d.available?'':' disabled')+'>'+dayTitle(d,i)+'</option>').join(''));
  select.value='';
 }
 function updateDailySelection(){
  const selected=$('filter').value===String(dailyWeek)?$('dayFilter').value:'';
  const d=dailyDays.find(x=>String(x.t)===selected);
  $('dailyInfo').textContent=d?dayInfo(d,dailyDays.indexOf(d)):weekButton(dailyWeek)+' · '+money(weekly.get(dailyWeek).g)+' 🪙 · '+weekly.get(dailyWeek).list.length+' reventes';
  $('dailyChart').querySelectorAll('[data-day]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.day===selected)));
  document.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.t===dailyWeek)));
 }
 function drawDaily(t){
  dailyWeek=t;
  dailyDays=dailyTotals(t,weekly.get(t).list,firstDay,lastDay);
  const {zero,span}=chartDomain(dailyDays);
  $('dailyWeekLabel').textContent=weekButton(t);
  $('dailyChart').innerHTML=dailyDays.map((d,i)=>{
   const height=100*Math.abs(d.g)/span,top=d.g>0?zero-height:zero;
   const color=d.g>0?'#71e4b3':d.g<0?'#ff9292':'#526377';
   const amount=d.available?(d.g>0?'+':'')+compactMoney.format(d.g/1000):'—';
   const exact=dayInfo(d,i);
   return '<button type="button" class="daily-column" data-day="'+d.t+'" aria-label="'+exact+'" title="'+exact+'" aria-pressed="false"'+(d.available?'':' disabled')+'><span class="daily-value '+(d.g>0?'pos':d.g<0?'neg':'')+'">'+amount+'</span><span class="daily-plot" style="--zero:'+zero+'%"><i style="background:'+color+';top:'+top+'%;height:'+height+'%"></i></span><span class="daily-name">'+dayNames[i]+'</span><small>'+date(d.t)+'</small></button>';
  }).join('');
  $('dailyChart').querySelectorAll('[data-day]').forEach((b,i)=>{
   b.onmouseenter=b.onfocus=()=>$('dailyInfo').textContent=dayInfo(dailyDays[i],i);
   b.onmouseleave=b.onblur=updateDailySelection;
   b.onclick=()=>{
    if($('filter').value!==String(dailyWeek)){
     $('filter').value=String(dailyWeek);
     configureDayFilter(dailyWeek);
    }
    $('dayFilter').value=b.dataset.day;
    $('query').value='';page=0;show();updateDailySelection();$('operations').scrollIntoView();
   };
  });
  updateDailySelection();
 }
 $('query').value='';
 function show(){
  const q=$('query').value.toLowerCase().trim();
  const subset=pairs.filter(p=>(!$('filter').value||p.t===+$('filter').value)&&(!$('dayFilter').value||p.d===+$('dayFilter').value)&&(obj(p.s)+' '+stats(p.s)).toLowerCase().includes(q));
  const fields=p=>[obj(p.s),stats(p.s),stamp(p.a),stamp(p.s),money(p.cost),money(p.sale)];
  $('ops').innerHTML=subset.slice(page*40,page*40+40).map(p=>row([...fields(p),gain(p.g)])).join('');
  $('ops').parentElement.parentElement.scrollTop=0;
  $('prev').disabled=!page;$('next').disabled=(page+1)*40>=subset.length;
  $('count').textContent=subset.length+' opérations · '+money(sum(subset,'g'))+' 🪙 · Page '+(page+1)+'/'+Math.max(1,Math.ceil(subset.length/40));
  $('opsCsv').onclick=()=>csv('Reventes',[['Semaine','Objet','Stats','Achat Paris','Vente Paris','Coût','Recettes','Bénéfice'],...subset.map(p=>[week(p.t),...fields(p),money(p.g)])]);
 }
 $('prev').onclick=()=>{page--;show()};$('next').onclick=()=>{page++;show()};
 $('query').oninput=()=>{page=0;show()};
 $('filter').onchange=()=>{
  const t=$('filter').value===''?null:+$('filter').value;
  configureDayFilter(t);if(t!==null)drawDaily(t);else updateDailySelection();
  page=0;show();
 };
 $('dayFilter').onchange=()=>{page=0;show();updateDailySelection()};
 document.querySelectorAll('[data-t]').forEach(b=>{
  b.onmouseenter=b.onfocus=()=>$('hover').textContent=label(weekly.get(+b.dataset.t));
  b.onclick=()=>{$('filter').value=b.dataset.t;$('query').value='';page=0;configureDayFilter(+b.dataset.t);drawDaily(+b.dataset.t);show();$('daily').scrollIntoView()};
 });
 configureDayFilter(null);drawDaily(dailyWeek);show();
}
$('lock').onclick=()=>location.reload();
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';$('error').textContent='';busy=true;e.target.disabled=true;
 try{
  display(await load(file));$('report').hidden=$('lock').hidden=false;$('open').hidden=true;$('choose').textContent='Changer de fichier';
 }catch{$('error').textContent='Ouverture impossible. Vérifie ton fichier d’accès ou ton export transactions.jsonl.'}
 finally{busy=false;e.target.disabled=false}
};

