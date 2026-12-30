import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const src=readFileSync(new URL('../achat-revente/bilan.js',import.meta.url),'utf8');
class FakeElement{
 constructor(id){this.id=id;this.value='';this.hidden=false;this.dataset={};this.attributes={};this.parentElement={parentElement:{scrollTop:0}};this.nodes=[];this._html='';this.textContent='';}
 set innerHTML(html){this._html=html;this.nodes=Array.from(html.matchAll(/<button[^>]*data-(t|day)="([^"]+)"[^>]*>/g),m=>{const b=new FakeElement('btn');b.dataset[m[1]]=m[2];b.disabled=m[0].includes(' disabled');return b});if(this.id==='filter'||this.id==='dayFilter')this.value=''}
 get innerHTML(){return this._html}
 querySelectorAll(selector){const key=selector==='[data-day]'?'day':'t';return this.nodes.filter(n=>key in n.dataset)}
 setAttribute(k,v){this.attributes[k]=v}
 scrollIntoView(){this.scrolled=true}
}
const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,new FakeElement(id));return elements.get(id)};
const document={getElementById:get,addEventListener(){},querySelectorAll:s=>[...get('weeks').querySelectorAll(s),...get('chart').querySelectorAll(s)]};
let network=0;
class FakeDate extends Date{static now(){return Date.parse('2026-12-23T12:00:00Z')}}
const sandbox={document,setInterval(){},Date:FakeDate,fetch(){network++;throw Error('network not allowed')},console};
vm.createContext(sandbox);vm.runInContext(src,sandbox);
const call=(x)=>vm.runInContext(x,sandbox);
const toJSON=x=>JSON.parse(JSON.stringify(x));
assert.equal(call("parisDay('2026-12-20T23:30:00Z')"),Date.parse('2026-12-21'));
assert.equal(call("parisDay('2026-03-29T22:30:00Z')"),Date.parse('2026-03-30'));
assert.equal(call("beneficiaryRate([{g:100},{g:-100},{g:0}])"),'33,33 %');
assert.equal(call("beneficiaryRate([])"),'—');
assert.equal(call("beneficiaryRate([{g:0},{g:-3}])"),'0,00 %');
const fixture=[];
function trade(id,buy,sell,amount){
 const item={skills:{armor:29},lastAcquisitionAt:buy,maxState:100,state:100};
 fixture.push({_id:id+'a',itemCode:'pants4',money:100,createdAt:buy,buy:true,item});
 fixture.push({_id:id+'s',itemCode:'pants4',money:amount,createdAt:sell,offerCreatedAt:buy,buy:false,item});
}
trade('old','2026-12-13T10:00:00Z','2026-12-15T12:00:00Z',105);
trade('win','2026-12-19T10:00:00Z','2026-12-20T23:30:00Z',114);
trade('loss','2026-12-20T09:00:00Z','2026-12-22T13:00:00Z',92);
trade('flat','2026-12-21T09:00:00Z','2026-12-22T14:00:00Z',100);
sandbox.fixture=fixture;
call('render(fixture)');
assert.equal(get('dailyWeekLabel').textContent,'S52 - 21-27/12 26');
assert.match(get('dailyInfo').textContent,/6,000.*3 reventes/);
assert.match(get('weeks').innerHTML,/33,33 %/);
assert.match(get('weeks').innerHTML,/100,00 %/);
const buttons=get('dailyChart').querySelectorAll('[data-day]');
assert.equal(buttons.length,7);
assert.equal(buttons[0].dataset.day,String(Date.parse('2026-12-21')));
assert.equal(buttons[2].disabled,true);
assert.match(get('dailyChart').innerHTML,/#ff9292/);
assert.match(get('dailyChart').innerHTML,/#71e4b3/);
assert.match(get('count').textContent,/4 opérations/);
buttons[1].onclick();
assert.equal(get('filter').value,String(Date.parse('2026-12-21')));
assert.equal(get('dayFilter').value,String(Date.parse('2026-12-22')));
assert.match(get('count').textContent,/2 opérations.*-8,000/);
assert.equal(get('operations').scrolled,true);
get('dayFilter').value='';get('dayFilter').onchange();
assert.match(get('count').textContent,/3 opérations.*6,000/);
const earlier=get('weeks').querySelectorAll('[data-t]').find(b=>+b.dataset.t===Date.parse('2026-12-14'));
earlier.onclick();
assert.equal(get('dailyWeekLabel').textContent,'S51 - 14-20/12 26');
assert.match(get('count').textContent,/1 opérations.*5,000/);
assert.equal(get('daily').scrolled,true);
get('filter').value='';get('filter').onchange();
assert.equal(get('dayFilter').hidden,true);
assert.match(get('count').textContent,/4 opérations/);
call('csv=(id,rows)=>globalThis.exported=rows');
get('weeksCsv').onclick();
assert.equal(sandbox.exported[0].at(-1),'Opérations bénéficiaires');
assert.equal(sandbox.exported[1].at(-1),'33,33 %');
assert.equal(network,0);
console.log('PASS Paris dates / DST, weekly beneficiary rate, daily totals, positive/negative bars, seven days, unavailable days, selection filters, CSV, no network');
