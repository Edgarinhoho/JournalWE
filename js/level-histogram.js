// Population and level distribution renderer. The caller supplies existing shared helpers.
function createJournalWELevelHistogram({$,tacticalFrame,conquestCountryCodes}){
  function drawLevelHistogram(p){
    const c=$('pyramidCanvas'), detailed=Array.isArray(p.histogramDetailed),bands=detailed?p.histogramDetailed:p.histogram;
    const standardRanges=Array.from({length:14},(_,i)=>[i*5+1,i*5+5]);
    const expanded=detailed&&bands.length===21;
    const ranges=expanded?[...standardRanges.slice(0,10),...Array.from({length:9},(_,i)=>[51+i*2,52+i*2]),[69,69],[70,70]]:detailed?[...standardRanges.slice(0,11),...Array.from({length:7},(_,i)=>[56+i*2,57+i*2]),[70,70]]:standardRanges;
    if(!Array.isArray(bands)||bands.length!==ranges.length||bands.some((b,i)=>b.min!==ranges[i][0]||b.max!==ranges[i][1]||!Number.isInteger(b.count)||b.count<0||!Number.isFinite(b.percent))||bands.reduce((n,b)=>n+b.count,0)!==p.total)throw Error('Répartition des niveaux indisponible');
    const movement=p.movements,showMovements=!!movement||p.previewMovements===true;
    const height=showMovements?396:400; // 4 px less on each side of the legend at 2×
    c.width=1920;c.height=height*2;c.dataset.layout='histogram';
    const g=c.getContext('2d');g.setTransform(2,0,0,2,0,0);
    const bg=g.createLinearGradient(0,0,960,height);bg.addColorStop(0,'#071c2d');bg.addColorStop(1,'#03101c');
    g.fillStyle=bg;g.fillRect(0,0,960,height);
    g.save();g.beginPath();g.roundRect(5,5,950,height-10,11);g.strokeStyle='#00aaff';g.lineWidth=3;g.shadowColor='#00bfff';g.shadowBlur=15;g.stroke();g.shadowBlur=0;g.strokeStyle='#a5efff';g.lineWidth=1;g.stroke();g.restore();
    const text=(v,x,y,z=15,col='#e1efff',weight='600',align='center',max=900)=>{g.font=weight+' '+z+'px Arial';g.fillStyle=col;g.textAlign=align;g.textBaseline='middle';g.fillText(String(v),x,y,max);};
    const delta=n=>n==null?'—':n>0?'+'+n:n===0?'=':String(n);
    const ink=n=>n>0?'#79f5a7':n<0?'#ff9292':'#a5b4c8';
    text('RÉPARTITION DES NIVEAUX',22,25,24,'#fff','bold','left');
    const total=p.total+' citoyens français',change=delta(p.delta);
    g.font='600 15px Arial';const dw=g.measureText(change).width;
    text(total,938-dw-10,25,24,'#d7e1ef','600','right');
    text(change,938,25,15,ink(p.delta),'600','right');
    const headerZones=[];
    const stats=p.levelStats;
    const showStats=stats&&Number.isFinite(stats.mean)&&Number.isFinite(stats.median);
    if(showStats){
      const stat=(label,value,variation,y,decimals)=>{
        const format=n=>n.toFixed(decimals).replace('.',',');
        const number=format(value);
        text(label,22,y,13,'#c7d7e9','600','left');
        text(number,150,y,17,'#e1efff','bold','left');
        g.font='bold 17px Arial';const numberWidth=g.measureText(number).width;
        const rounded=Number.isFinite(variation)?Math.round(Math.abs(variation)*10**decimals)/10**decimals*Math.sign(variation):null;
        const evolution=rounded==null?'—':rounded===0?'=':(rounded>0?'+':'')+format(rounded);
        text(evolution,150+numberWidth+9,y,13,ink(rounded),'600','left');
        g.font='600 13px Arial';headerZones.push({left:22,right:150+numberWidth+9+g.measureText(evolution).width,y});
      };
      stat('NIVEAU MOYEN',stats.mean,stats.meanDelta,45,1);
      stat('NIVEAU MÉDIAN',stats.median,stats.medianDelta,62,Number.isInteger(stats.median)&&(!Number.isFinite(stats.medianDelta)||Number.isInteger(stats.medianDelta))?0:1);
    }
    const people=movement?[...movement.arrivals.map(r=>({...r,kind:'arrival',code:r.origin})),...movement.departures.map(r=>({...r,kind:'departure',code:conquestCountryCodes[r.country]})),...movement.inactive.map(r=>({...r,kind:'inactive'}))]:[];
    const peopleShown=people.slice(0,12),nameRows=Math.min(6,peopleShown.length);
    function pictogram(kind,x,y,r,muted=false){
      g.fillStyle=muted?'#536174':kind==='arrival'?'#22965b':kind==='departure'?'#d63240':'#783ab5';
      g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
      g.strokeStyle=muted?'#a5b4c8':'#fff';g.lineWidth=r*.32;g.lineCap='round';g.lineJoin='round';g.beginPath();
      if(kind==='inactive'){g.moveTo(x-r*.42,y-r*.42);g.lineTo(x+r*.42,y+r*.42);g.moveTo(x+r*.42,y-r*.42);g.lineTo(x-r*.42,y+r*.42);}
      else{const d=kind==='arrival'?1:-1;g.moveTo(x-d*r*.54,y);g.lineTo(x+d*r*.54,y);g.moveTo(x+d*r*.13,y-r*.38);g.lineTo(x+d*r*.54,y);g.lineTo(x+d*r*.13,y+r*.38);}
      g.stroke();
    }
    function progression(x,y,r,muted=false){
      g.beginPath();g.strokeStyle=muted?'#73859a':'#76cfff';g.lineWidth=1.6;g.moveTo(x-r,y+r);g.lineTo(x+r,y-r);g.moveTo(x-r*.15,y-r);g.lineTo(x+r,y-r);g.lineTo(x+r,y+r*.15);g.stroke();
    }
    const movementOverlay=[];
    for(let i=0;i<peopleShown.length;i++){
      const row=peopleShown[i],col=Math.floor(i/6),y=44+(i%6)*14,right=938-col*230;
      const flag=row.kind!=='inactive',label=String(row.username||'');
      g.font='600 12px Arial';const tw=Math.min(190,g.measureText(label).width),flagRoom=flag?24:0;
      headerZones.push({left:right-flagRoom-tw-16,right,y});
      movementOverlay.push(()=>{
        pictogram(row.kind,right-flagRoom-tw-10,y,6);
        text(label,right-flagRoom,y,12,'#e1efff','600','right',190);
        if(flag){
          const bitmap=p.movementFlags?.[row.code];
          if(bitmap)g.drawImage(bitmap,right-18,y-5,18,10);
          else text(row.code?.toUpperCase()||'?',right,y,10,'#c7d7e9','600','right',20);
        }
      });
    }
    if(people.length>12){const label='+'+(people.length-12)+' mouvements',y=44+nameRows*14;movementOverlay.push(()=>text(label,938,y,11,'#c7d7e9','600','right'));g.font='600 11px Arial';headerZones.push({left:938-g.measureText(label).width,right:938,y});}
    const max=Math.max(1,...bands.map(b=>b.count)),raw=max/4;
    const power=10**Math.floor(Math.log10(raw)),step=Math.max(1,Math.ceil([1,2,2.5,5,10].find(v=>v*power>=raw)*power));
    const upper=Math.ceil(max/step)*step, left=22,right=938,bottom=showMovements?280:290;
    const weights=bands.map(b=>!detailed?1:b.min===70?0.92:b.max-b.min===4?1.25:0.9);
    const scale=(right-left)/weights.reduce((sum,w)=>sum+w,0);
    // The grid can pass behind the movements; only a genuine bar/text collision lowers the bar height.
    let top=74,edge=left;
    bands.forEach((b,i)=>{
      const w=weights[i]*scale,fraction=b.count/upper;
      if(fraction>0)for(const zone of headerZones){
        if(edge<zone.right+3&&edge+w>zone.left-3)
          top=Math.max(top,Math.ceil(bottom+(zone.y+27-bottom)/fraction));
      }
      edge+=w;
    });
    for(let n=0;n<=upper;n+=step){
      const y=bottom-(bottom-top)*n/upper;
      g.strokeStyle=n===0?'#6caccf':'#24485e';g.lineWidth=1;g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();
    }
    const colors=['#315caa','#346cb0','#248aa9','#299aa3','#258a73','#4a9765','#71a34a','#91a23b','#b6ad31','#dca72d','#e38d27','#d65a24','#c33930','#8e1526'];
    const highColors=expanded?['#e39b2c','#e38d27','#da7629','#d86a29','#d65a24','#d94c2e','#d04927','#c33930','#ae2931','#8e1526']:['#da7629','#d66a28','#d65a24','#d04927','#c33930','#ae2931','#8e1526'];
    const highStart=expanded?10:11;
    let cursor=left;
    bands.forEach((b,i)=>{
      const width=weights[i]*scale,x=cursor+width/2,h=(bottom-top)*b.count/upper;
      cursor+=width;
      const narrow=detailed&&b.max-b.min<4,champion=detailed&&b.min===70;
      const barWidth=width*(champion ? .50 : narrow ? .68 : .76)+2,size=narrow?13:14; // 2 additional px less gap on the 2× PNG
      g.fillStyle=champion?'#a238ff':detailed&&i>=highStart?highColors[i-highStart]:colors[i];
      if(h>0){g.beginPath();g.roundRect(x-barWidth/2,bottom-h,barWidth,h,Math.min(3,h/2));g.fill();}
      else g.fillRect(x-barWidth/2,bottom-2,barWidth,2);
      text(b.count,x,bottom-h-11,narrow?14:16,'#fff','bold','center',width-3);
      if(champion)text('★70',x,bottom+11.5,size,'#a238ff','bold','center',width-3);
      else if(b.min===b.max)text(String(b.min),x,bottom+11.5,size,'#e1efff','bold','center',width-3);
      else{
        const separator=expanded&&b.min>=51?'·':'-';
        const parts=[[String(b.min),'bold'],[separator,'normal'],[String(b.max),'bold']];
        const widths=parts.map(([v,weight])=>{g.font=weight+' '+size+'px Arial';return v==='·'?3:g.measureText(v).width;});
        const totalWidth=widths.reduce((sum,w)=>sum+w,0),ratio=Math.min(1,(width-3)/totalWidth);
        let start=x-totalWidth*ratio/2;
        parts.forEach(([v,weight],j)=>{const w=widths[j]*ratio;text(v,start+w/2,bottom+11.5,v==='·'?size+1:size,'#e1efff',weight,'center',w);start+=w;});
      }
      const percent=b.percent.toFixed(1).replace('.',',');
      if(expanded){
        const numberSize=12,symbolSize=numberSize-1; // Match the narrow level columns; symbol remains 2 px smaller on the 2× PNG
        g.font='600 '+numberSize+'px Arial';const numberWidth=g.measureText(percent).width;
        g.font='600 '+symbolSize+'px Arial';const symbolWidth=g.measureText('%').width;
        const ratio=Math.min(1,(width-3)/(numberWidth+symbolWidth));
        const first=numberWidth*ratio,second=symbolWidth*ratio;
        text(percent,x-second/2,bottom+30,numberSize,'#c7d7e9','600','center',first);
        text('%',x+first/2,bottom+30,symbolSize,'#c7d7e9','600','center',second);
      }else text(percent+'%',x,bottom+30,size-1,'#c7d7e9','600','center',width-3);
      text(delta(b.delta),x,bottom+49,size,ink(b.delta),'bold','center',width-3);
      if(showMovements){
        const y=bottom+66,progressed=movement?(b.progressed??'—'):'—',inactive=movement?(b.inactive??'—'):'—';
        progression(x-width*.25,y,3,progressed===0);text(progressed,x-width*.09,y,10,progressed===0?'#8999ab':'#76cfff','bold','center',width*.30);
        pictogram('inactive',x+width*.12,y,5,inactive===0);text(inactive,x+width*.34,y,10,inactive===0?'#8999ab':'#dfbaff','bold','center',width*.27);
      }
    });
    // Paint the movement list above the grid and bars. A dark halo keeps the text legible on a grid line.
    g.save();g.shadowColor='#03101c';g.shadowBlur=4;
    movementOverlay.forEach(draw=>draw());g.restore();
    if(showMovements){
      const legend=[['progress','Passage à la tranche supérieure'],['inactive','Devenu inactif (7j)'],['arrival','Naturalisation'],['departure','Départ']];
      const gap=10,iconSpace=16;
      g.font='600 11px Arial';
      const widths=legend.map(([,label])=>g.measureText(label).width+iconSpace);
      const start=938-widths.reduce((sum,w)=>sum+w,0)-gap*(legend.length-1);
      let lx=start;
      legend.forEach(([kind,label],i)=>{
        if(kind==='progress')progression(lx+6,374,4);else pictogram(kind,lx+6,374,6);
        text(label,lx+iconSpace,374,11,'#c7d7e9','600','left');
        lx+=widths[i]+gap;
      });
      if(movement?.unresolved)text(movement.unresolved+' disparition(s) non expliquée(s)',22,374,10,'#a5b4c8','600','left',Math.max(1,start-34));
    }
    c.hidden=false;
  }
  async function drawPyramidWithMovements(p){
    const moves=p?.movements;
    if(!moves)return drawPyramid(p);
    const codes=[...new Set([...moves.arrivals.map(r=>r.origin),...moves.departures.map(r=>conquestCountryCodes[r.country])].filter(code=>/^[a-z]{2}$/.test(code||'')))];
    const movementFlags={};
    await Promise.all(codes.map(async code=>{try{const r=await fetch('https://flagcdn.com/w40/'+code+'.png',{signal:AbortSignal.timeout(3500)});if(r.ok)movementFlags[code]=await createImageBitmap(await r.blob());}catch{}}));
    try{return drawPyramid({...p,movementFlags});}finally{Object.values(movementFlags).forEach(b=>b.close());}
  }
  function drawPyramid(p){
    if(p?.histogramDetailed||p?.histogram)return drawLevelHistogram(p);
    const c=$('pyramidCanvas');c.width=1440;c.height=1200;c.dataset.layout='legacy';const g=c.getContext('2d');
    if(!p||!Array.isArray(p.bands)||p.bands.length!==8||p.bands.some(b=>!Number.isFinite(b.count)||!Number.isFinite(b.percent)))throw Error('Pyramide indisponible');
    tacticalFrame(g);
    const text=(t,x,y,size,color,weight='600')=>{g.font=weight+' '+size+'px Arial';g.fillStyle=color;g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)};
    const delta=n=>n==null?'—':n>0?'+'+n:n===0?'=':String(n);
    const color=n=>n>0?'#79f5a7':n<0?'#ff9292':'#d3dfeb';
    text('PYRAMIDE DES NIVEAUX',180,21,14,'#ffffff','italic bold');
    const totalLabel=p.total+' citoyens français',totalDelta=delta(p.delta);
    g.font='600 10px Arial';const tw=g.measureText(totalLabel).width;
    g.font='600 8px Arial';const dw=g.measureText(totalDelta).width;
    const left=180-(tw+4+dw)/2;
    text(totalLabel,left+tw/2,36,10,'#d7e1ef');
    text(totalDelta,left+tw+4+dw/2,36,8,p.delta>0?'#64db91':p.delta<0?'#ff8080':'#a5b4c8');
    const max=Math.max(1,...p.bands.map(b=>b.count)),colors=['#8e1526','#c33930','#d65a24','#dca72d','#91a23b','#258a73','#248aa9','#315caa'];
    [...p.bands].reverse().forEach((b,i)=>{
      const y=53+i*30,w=b.count===0?4:Math.max(6,320*b.count/max);
      g.fillStyle=colors[i];g.beginPath();g.roundRect(180-w/2,y,w,26,Math.min(3,w/2));g.fill();
      const narrow=w<80, ink=narrow?'#e1efff':'#111111';
      text(b.min===b.max?'★ '+b.min:b.min+'-'+b.max,180,y+7,9,'#ffffff');
      const parts=b.count===0?[['   0',9,ink]]:[['   '+b.count,9,ink],[delta(b.delta),7,color(b.delta)],[b.percent.toFixed(1).replace('.',',')+'%',9,ink]];
      const widths=parts.map(([t,z])=>{g.font='600 '+z+'px Arial';return g.measureText(t).width});let x=180-(widths.reduce((a,b)=>a+b,0)+(parts.length>1?10:0))/2;
      g.save();g.translate(x,y+15);g.scale(.5,.5);g.fillStyle=ink;g.beginPath();g.arc(6,2.8,2.8,0,Math.PI*2);g.fill();g.fill(new Path2D('M3.3 6 Q6 4.5 8.7 6 L12 9.5 L10 11 L8.5 9.5 L10 15 L6.8 15 L6 11.5 L5.2 15 L2 15 L3.5 9.5 L2 11 L0 9.5 Z'));g.restore();
      parts.forEach(([t,z,col],j)=>{
        if(j===1){
          g.fillStyle='#061522';g.beginPath();g.roundRect(x-2,y+13.5,widths[j]+4,11,2);g.fill();
        }
        text(t,x+widths[j]/2,y+19,z,col);x+=widths[j]+5;
      });
    });
    c.hidden=false;
  }
  return {drawPyramid,drawPyramidWithMovements};
}
