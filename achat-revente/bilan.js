"use strict";
const $=id=>document.getElementById(id);
const fmt=new Intl.NumberFormat('fr-FR',{minimumFractionDigits:3,maximumFractionDigits:3});
const num=n=>n.toLocaleString('fr-FR'), money=n=>fmt.format(n/1000);
const pct=(a,b)=>b?(100*a/b).toFixed(2).replace('.',',')+' %':'—';
const dateFmt=new Intl.DateTimeFormat('fr-FR',{timeZone:'Europe/Paris',dateStyle:'short',timeStyle:'medium'});
const stamp=r=>dateFmt.format(new Date(r.createdAt));
const day=86400000;
function monday(r){
 const [d,m,y]=stamp(r).slice(0,10).split('/');
 const t=Date.UTC(+y,m-1,+d);
 return t-((new Date(t).getUTCDay()+6)%7)*day;
}
const date=t=>new Date(t).toISOString().slice(5,10).split('-').reverse().join('/');
function week(t){
 const y=new Date(t+3*day).getUTCFullYear();
 return 'S'+(1+Math.floor((t+3*day-Date.UTC(y,0,1))/(7*day)))+' · '+date(t)+' – '+date(t+6*day)+' '+y;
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
 const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(raw.trim()),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
 const blob=new Uint8Array(await (await fetch('bilan.bin')).arrayBuffer());
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.slice(0,12)},key,blob.slice(12));
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
function render(data){
 const groups=new Map(),weekly=new Map(),pairs=[];
 data.sort((a,b)=>a.createdAt.localeCompare(b.createdAt));
 const start=monday(data[0]),end=monday(data.at(-1));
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
   const p={a,s,cost,sale,g:sale-cost,t:monday(s)};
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
 const btn=w=>'<button data-t="'+w.t+'">'+week(w.t)+'</button>';
 $('weeks').innerHTML=weeks.map(w=>row([btn(w),w.sales,w.list.length,money(w.cost),money(w.cost+w.g),gain(w.g),pct(w.g,w.cost)])).join('');
 $('filter').innerHTML='<option value="">Toutes les semaines</option>'+weeks.map(w=>'<option value="'+w.t+'">'+week(w.t)+'</option>').join('');
 const scale=Math.max(1,...weeks.map(w=>w.g<0?-3*w.g:w.g));
 $('chart').innerHTML=weeks.slice().reverse().map(w=>'<button data-t="'+w.t+'" aria-label="'+label(w)+'" title="'+label(w)+'"><i style="background:'+(w.g<0?'#ff9292':w.g?'#71e4b3':'#526377')+';height:'+Math.max(1,Math.abs(w.g)*73/scale)+'%;'+(w.g<0?'top:75%':'bottom:25%')+'"></i></button>').join('');
 $('weeksCsv').onclick=()=>csv('Semaines',[['Semaine','Ventes','Retenues','Coût','Recettes','Bénéfice','Rendement'],...weeks.map(w=>[week(w.t),w.sales,w.list.length,money(w.cost),money(w.cost+w.g),money(w.g),pct(w.g,w.cost)])]);
 let page=0;
 $('query').value='';
 function show(){
  const q=$('query').value.toLowerCase().trim();
  const subset=pairs.filter(p=>(!$('filter').value||p.t===+$('filter').value)&&(obj(p.s)+' '+stats(p.s)).toLowerCase().includes(q));
  const fields=p=>[obj(p.s),stats(p.s),stamp(p.a),stamp(p.s),money(p.cost),money(p.sale)];
  $('ops').innerHTML=subset.slice(page*40,page*40+40).map(p=>row([...fields(p),gain(p.g)])).join('');
  $('ops').parentElement.parentElement.scrollTop=0;
  $('prev').disabled=!page;$('next').disabled=(page+1)*40>=subset.length;
  $('count').textContent=subset.length+' opérations · '+money(sum(subset,'g'))+' 🪙 · Page '+(page+1)+'/'+Math.max(1,Math.ceil(subset.length/40));
  $('opsCsv').onclick=()=>csv('Reventes',[['Semaine','Objet','Stats','Achat Paris','Vente Paris','Coût','Recettes','Bénéfice'],...subset.map(p=>[week(p.t),...fields(p),money(p.g)])]);
 }
 $('prev').onclick=()=>{page--;show()};$('next').onclick=()=>{page++;show()};
 $('filter').onchange=$('query').oninput=()=>{page=0;show()};
 document.querySelectorAll('[data-t]').forEach(b=>{
  b.onmouseenter=b.onfocus=()=>$('hover').textContent=label(weekly.get(+b.dataset.t));
  b.onclick=()=>{$('filter').value=b.dataset.t;$('query').value='';page=0;show();$('operations').scrollIntoView()};
 });
 show();
}
$('lock').onclick=()=>location.reload();
$('file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';$('error').textContent='';e.target.disabled=true;
 try{
  render(await load(file));$('report').hidden=$('lock').hidden=false;$('open').hidden=true;$('choose').textContent='Changer de fichier';
 }catch{$('error').textContent='Ouverture impossible. Vérifie ton fichier d’accès ou ton export transactions.jsonl.'}
 finally{e.target.disabled=false}
};
