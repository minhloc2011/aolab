(() => {
  'use strict';
  const body = document.body;
  const page = body.dataset.page;
  const get = id => document.getElementById(id);
  const all = s => [...document.querySelectorAll(s)];
  const defaults = {level:120, stock:400, seed:25, online:true, air:false, hour:6, meals:2, ration:1.5, days:0, harvest:100,...JSON.parse(body.dataset.defaults||'{}')};
  const ranges = {level:[60,150,5], stock:[100,1200,25], seed:[10,60,.01], hour:[0,23,1], meals:[1,4,1], ration:[.25,4,.25], days:[0,150,1], harvest:[0,100,5]};
  const key = 'aolab.v1.'+(body.dataset.track||'catalog');
  const fcr=Number(body.dataset.fcr||1.5);
  const query = new URLSearchParams(location.search);
  const libraryReturn=document.querySelector('[data-library-return]');
  if(libraryReturn&&query.get('thu-vien')==='chung')libraryReturn.href='../../../thu-vien.html';
  // Manufacturer's small-pellet reference, grams per programmed dispensing level.
  const feedGrams=[30,60,85,110,140,165,195,220,250,275];
  const defaultHours={1:['09:00'],2:['07:00','17:00'],3:['07:00','12:00','17:00'],4:['07:00','10:00','14:00','17:00']};
  function dayFeed(s){return s.program.slice(0,s.meals).reduce((sum,m)=>sum+feedGrams[m.level-1],0)/1000;}
  function validated(data) {
    const next={...defaults};
    for (const [k,[lo,hi,step]] of Object.entries(ranges)) {
      const v=data?.[k];
      if (typeof v==='number'&&Number.isFinite(v)) next[k]=Math.min(hi,Math.max(lo,Number((Math.round(v/step)*step).toFixed(2))));
    }
    for(const k of ['air','online']) if(typeof data?.[k]==='boolean') next[k]=data[k];
    next.airFrom=Number.isFinite(data?.airFrom)?Math.max(0,Math.min(1,data.airFrom)):Number(next.air);
    next.airSince=Number.isFinite(data?.airSince)?Math.max(0,Math.min(Date.now(),data.airSince)):0;
    next.revised=Number.isSafeInteger(data?.revised)?data.revised:0;
    const ledger=Array.isArray(data?.ledger)?data.ledger.slice(0,150):[];
    next.ledger=ledger.map(q=>typeof q==='number'&&q>=.03&&q<=16?q:next.meals*next.ration);
    while(next.ledger.length<next.days)next.ledger.push(next.meals*next.ration);
    next.program=Array.from({length:4},(_,i)=>{
      const entry=data?.program?.[i],fallback=defaultHours[next.meals][i]??defaultHours[4][i];
      return {time:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(entry?.time)?entry.time:fallback,
        level:Number.isInteger(entry?.level)&&entry.level>=1&&entry.level<=10?entry.level:5};
    });
    return next;
  }
  function readState() {
    let saved=null;
    try{saved=JSON.parse(localStorage.getItem(key));}catch{}
    if(query.has('vu'))try{
      const carried=JSON.parse(query.get('vu'));
      if(!saved||(carried?.revised||0)>=(saved.revised||0))saved=carried;
    }catch{}
    return validated(saved);
  }
  let state=readState();
  let exampleGrowth=page==='stage'&&!state.revised&&state.days===0;
  function updateLinks() {
    // Offline file pages may have separate storage origins. Carry the scenario
    // through internal links on those browsers, including open-in-new-tab.
    if(location.protocol!=='file:')return;
    for(const a of all('a[href]')){
      if(a.getAttribute('href').startsWith('#'))continue;
      const url=new URL(a.href);
      if(url.protocol!=='file:'||!body.dataset.track||!url.pathname.includes('/vu/'+body.dataset.track+'/'))continue;
      url.searchParams.set('vu',JSON.stringify(state));
      a.href=url.href;
    }
  }
  function save() {
    state.revised=Date.now();
    try{localStorage.setItem(key,JSON.stringify(state));}catch{}
    updateLinks();
  }
  window.addEventListener('pageshow',event=>{
    if(event.persisted){
      state=readState();updateLab();dirty=true;
    }
  });
  const format=(number,decimals=1)=>number.toLocaleString('vi-VN',{maximumFractionDigits:decimals});
  const fixed=(number,digits)=>number.toLocaleString('vi-VN',{minimumFractionDigits:digits,maximumFractionDigits:digits});
  const formatTime=h=>String(h).padStart(2,'0')+':00';
  let stage=Number(body.dataset.stage||7);
  let steps=all('.step');
  const qstep=Number(query.get('pas'))||1;
  let selected=Math.min(Math.max(0,Math.trunc(qstep)-1),Math.max(0,steps.length-1));
  let tab='action', dirty=true, speed=1;
  let camera=null, inspected=null, resumeAfterInspect=false, drawnTime=0;
  const probeModel=page==='object'&&window.AoLabModels?.[body.dataset.object];
  const socketDemo=body.dataset.object==='ph', temperatureDemo=body.dataset.object==='nhiet';
  const oxygenDemo=body.dataset.object==='oxy', levelDemo=body.dataset.object==='muc';
  const stationDemo=body.dataset.object==='tram';
  const augerDemo=body.dataset.object==='vit',augerCut=get('auger-cut');
  const augerActive=()=>page==='stage'&&stage===7&&selected===2;
  const augerInset=get('auger-inset'),augerTime=get('auger-time');
  if(augerCut)augerCut.onchange=()=>{dirty=true;};
  if(augerTime)augerTime.oninput=()=>{
    if(feedRun||!augerActive())return;
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=augerTime.valueAsNumber*duration()/1000;dirty=true;
  };
  const adultId='ro-phi-truong-thanh',adultDemo=body.dataset.object===adultId;
  const growthActive=()=>page==='stage'&&body.dataset.fish==='tilapia'&&stage===7&&selected===4;
  const growthDay=get('growth-day'),growthPanel=get('growth-panel'),growthMs=12000;
  const growthEnd=()=>exampleGrowth?90:state.days;
  let reviewGrowth=false,growthFramed=false;
  if(growthDay)growthDay.oninput=()=>{
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;reviewGrowth=true;
    elapsed=growthDay.valueAsNumber/Math.max(1,growthEnd())*growthMs;
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');updateLab();
  };
  function focusGrowth(){
    const surface=-.70+state.level*.73/170;
    camera?.focus({point:[.10,surface-.06,.16],angle:.08,pitch:.27,zoom:67});
  }
  const pelletDemo=body.dataset.object==='cam';
  const pelletActive=()=>page==='stage'&&stage===7&&selected===3;
  const pelletPanel=get('pellet-panel'),pelletTime=get('pellet-time'),pelletCycle=16000;
  const pelletPhase=()=>Math.min(1,elapsed/pelletCycle);
  function focusPellets(){
    const tank=body.dataset.pond==='be-xay';
    const surface=(tank?-.48:-.70)+Math.min(.98,Math.max(.12,state.level/170))*(tank?.99:.73);
    camera?.focus({point:[-2.16,surface+.59,-.74],angle:.18,pitch:.34,zoom:3.75});
  }
  function showPellets(){
    const phase=pelletPhase(),{grains}=window.AoLabModels.vit.feedingTrial(phase);
    const count=state=>grains.filter(g=>g.state===state).length;
    const status=count('air')?'Rơi khỏi miệng vít':count('float')?'Nổi trên mặt ao':count('eaten')===3?'Cá đã ăn hết':'Vít đang chuyển cám';
    pelletTime.value=Math.round(phase*1000);
    get('pellet-status').textContent=status;
    get('pellet-count').value=count('float')+' nổi · '+count('eaten')+'/3 đã ăn';
    pelletTime.setAttribute('aria-valuetext',status+' · '+get('pellet-count').value);
  }
  if(pelletTime)pelletTime.oninput=()=>{
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=pelletCycle*pelletTime.valueAsNumber/1000;showPellets();dirty=true;
  };
  const hopperDemo=body.dataset.object==='phieu';
  const hopperActive=()=>page==='stage'&&stage===7&&selected===0;
  const hopperView={point:[-2.95,(body.dataset.pond==='be-xay'?.85:.52)+1.13,.77],angle:.34,pitch:.44,zoom:3.2};
  const hopperCycle=8500;
  let hopperFramed=false,servedGrams=0;
  // One practice load starts at 7 L. Density is an illustrative input, not a machine calibration.
  const demoGramsPerLitre=600;
  function hopperLoading(){
    const time=Math.min(1,elapsed/hopperCycle);
    const clamp=n=>Math.max(0,Math.min(1,n));
    return {time:time*8.5,lid:Math.min(clamp(time/.15),clamp((1-time)/.18)),fill:clamp((time-.16)/.64),pour:time>.16&&time<.8};
  }
  const hopperPanel=get('hopper-panel'),hopperTime=get('hopper-time');
  function showHopper(){
    const {time,fill}=hopperLoading(),p=time/8.5;
    const label=p>=1?'Đã đậy nắp':p>=.8?'Đậy nắp':p>=.16?'Đang nạp cám':'Mở nắp';
    const litres=format(fill*7)+' / 7 lít';
    hopperTime.value=Math.round(p*1000);
    get('hopper-status').textContent=label;get('hopper-litres').value=litres;
    hopperTime.setAttribute('aria-valuetext',label+' · '+litres);
  }
  if(hopperTime)hopperTime.oninput=()=>{
    stopStage();resumeAfterInspect=false;elapsed=hopperCycle*hopperTime.valueAsNumber/1000;
    showHopper();dirty=true;
  };
  const explodedDemo=Boolean(probeModel?.serviceParts);
  let tracingWire=false,airPreview=false;
  const groundDemo=page==='object'&&body.dataset.object==='dat';
  const surveyActive=()=>page==='stage'&&stage===1&&selected===0;
  const stakingDemo=page==='object'&&body.dataset.object==='coc';
  const stakingActive=()=>page==='stage'&&stage===1&&selected===1;
  const staking=window.AoLabModels?.coc;
  const layoutPanel=get('layout-dimensions');
  const layoutSlider=get('layout-phase');
  const anchor=window.AoLabModels?.neo,anchorPanel=get('anchor-panel'),anchorSlider=get('anchor-phase');
  const anchorDemo=page==='object'&&body.dataset.object==='neo';
  const anchorActive=()=>page==='stage'&&steps[selected]?.dataset.id==='neo';
  const anchorMenu=get('anchor-operation');
  if(anchorPanel){
    get('anchor-width').textContent=format(anchor.width*100)+' cm';
    get('anchor-depth').textContent=format(anchor.depth*100)+' cm';
    get('anchor-layout').textContent='Miệng ao '+format(anchor.top.length)+' × '+format(anchor.top.width)+' m · Rãnh cách mép ao '+format(anchor.setback*100)+' cm';
    anchor.phases.forEach((name,i)=>anchorMenu.add(new Option(name,String(i))));
    anchorMenu.onchange=()=>{
      const i=anchorMenu.selectedIndex;
      seekAnchor(anchor.limits[i]+.52*(anchor.limits[i+1]-anchor.limits[i]));
    };
    if(anchorSlider)anchorSlider.oninput=()=>seekAnchor(anchorSlider.valueAsNumber/1000);
  }
  function showAnchor(v){
    const s=anchor.state(v),q=anchor.profile(s,anchor.stationAB);
    const key=[q.dug,q.across,q.down,q.foot,q.fill,q.tamped].map(n=>Math.round(n*500)).join('/');
    if(anchorPanel.dataset.section!==key){
      anchorPanel.dataset.section=key;anchor.drawSection(get('anchor-section'),q);
    }
    const reading=v>=1?'Đã đầm kín tuyến':anchor.phases[s.index];
    const text=reading+' · '+format(s.progress*anchor.perimeter,1)+' / '+format(anchor.perimeter,1)+' m';
    if(get('anchor-status').value!==text){get('anchor-status').value=text;anchorMenu.selectedIndex=s.index;}
    if(anchorSlider){anchorSlider.value=Math.round(v*1000);anchorSlider.setAttribute('aria-valuetext',text);}
    return reading;
  }
  function seekAnchor(v){
    if(inspected)overview(false);
    if(anchorDemo){setObjectPlay(false);setPhase(v);return;}
    if(!anchorActive())return;
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=v*anchor.runMs;showAnchor(v);
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
  }
  const film=window.AoLabModels?.bat,filmPanel=get('film-panel'),filmSlider=get('film-phase');
  const filmDemo=page==='object'&&body.dataset.object==='bat';
  const filmActive=()=>page==='stage'&&steps[selected]?.dataset.id==='bat';
  const filmMenu=get('film-operation');
  if(filmPanel){
    get('film-geometry').textContent='Miệng '+format(film.top.length)+' × '+format(film.top.width)+' m · Đáy '+format(film.bed.length)+' × '+format(film.bed.width)+' m · Sâu '+fixed(film.bed.depth,2)+' m';
    for(const [title,list] of [['Trải tấm',film.pieces],['Hàn mép',film.seams]]){
      const group=document.createElement('optgroup');group.label=title;
      list.forEach((item,i)=>group.append(new Option(title==='Trải tấm'?item.label:'Hàn '+(i+1)+' · '+item.label, String(filmMenu.options.length+i))));
      filmMenu.append(group);
    }
    filmMenu.onchange=()=>{
      const i=filmMenu.selectedIndex,n=film.pieces.length;
      seekFilm(i<n?(i+.25)/n*film.weldStart:film.weldStart+(i-n+.10)/film.seams.length*(1-film.weldStart));
    };
    if(filmSlider)filmSlider.oninput=()=>seekFilm(filmSlider.valueAsNumber/1000);
  }
  function showFilm(v){
    const s=film.state(v),index=s.index+(s.welding?film.pieces.length:0);
    const reading=v>=1?'Đã hàn xong':s.welding?'Đang hàn mép '+(s.index+1):'Đang trải tấm '+(s.index+1);
    const stamp=[index,s.laid,s.complete,Math.round(s.metres*10)].join('/');
    if(filmPanel.dataset.stamp!==stamp){
      filmPanel.dataset.stamp=stamp;filmMenu.selectedIndex=index;
      get('film-laid').textContent=s.laid+' / '+film.pieces.length;
      get('film-welded').textContent=s.complete+' / '+film.seams.length;
      get('film-status').value=s.welding?reading+' · '+format(s.metres,1)+' / '+format(film.totalLength,1)+' m':reading+' trên lớp đệm';
    }
    if(filmSlider){filmSlider.value=Math.round(v*1000);filmSlider.setAttribute('aria-valuetext',reading);}
    return reading;
  }
  function seekFilm(v){
    if(inspected)overview(false);
    if(filmDemo){setObjectPlay(false);setPhase(v);return;}
    if(!filmActive())return;
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=v*film.runMs;showFilm(v);
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
  }
  const cloth=window.AoLabModels?.lot,clothPanel=get('cloth-panel'),clothSlider=get('cloth-phase');
  const clothDemo=page==='object'&&body.dataset.object==='lot';
  const clothActive=()=>page==='stage'&&steps[selected]?.dataset.id==='lot';
  const clothView={angle:.46,pitch:.90,zoom:.95,point:[0,-.24,0]};
  let clothFramed=false;
  const zoneButtons=all('[data-cloth-zone]');
  if(clothPanel){
    const {top,bed}=cloth;
    get('cloth-geometry').textContent='Miệng '+format(top.length)+' × '+format(top.width)+' m · Đáy '+format(bed.length)+' × '+format(bed.width)+' m · Sâu '+fixed(bed.depth,2)+' m';
    for(const button of zoneButtons)button.onclick=()=>seekCloth(cloth.samplePhase(button.dataset.clothZone));
    if(clothSlider)clothSlider.oninput=()=>seekCloth(clothSlider.valueAsNumber/1000);
  }
  function showCloth(v){
    const {index,covered}=cloth.state(v),strip=cloth.strips[index],finished=v>=1;
    const n=Math.min(finished?100:99,Math.floor(100*covered/cloth.net+.00000001));
    const action=finished?'Đã phủ kín đáy và bốn mái':'Dải '+(index+1)+'/'+cloth.strips.length+' · '+strip.f.label;
    const mark=[index,n,Math.round(covered*10),finished].join('/');
    if(clothSlider){clothSlider.value=Math.round(v*1000);clothSlider.setAttribute('aria-valuetext',action+' · '+n+'%');}
    if(clothPanel.dataset.mark!==mark){
      clothPanel.dataset.mark=mark;
      get('cloth-action').value=action;get('cloth-percent').textContent=n+'%';
      get('cloth-area').textContent='Đã phủ '+format(covered,1)+' / '+format(cloth.net,1)+' m² mặt ao';
      for(const button of zoneButtons){
        const zone=cloth.faces.findIndex(f=>f.id===button.dataset.clothZone);
        button.dataset.state=finished||zone<cloth.faces.indexOf(strip.f)?'done':strip.f.id===button.dataset.clothZone?'active':'waiting';
      }
    }
    return finished?'Đã phủ kín':'Dải '+(index+1)+'/'+cloth.strips.length;
  }
  function seekCloth(v){
    if(inspected)overview(false);
    if(clothDemo){setObjectPlay(false);setPhase(v);return;}
    if(!clothActive())return;
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=v*cloth.runMs;showCloth(v);
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
  }
  const bedModel=window.AoLabModels?.['day-dam'],bedPanel=get('bed-panel'),bedSlider=get('bed-phase'),bedCut=get('bed-cut');
  const bedDemo=page==='object'&&body.dataset.object==='day-dam';
  const bedActive=()=>page==='stage'&&steps[selected]?.dataset.id==='day-dam';
  function showBed(v){
    const status=bedModel.state(v).action;
    get('bed-action').value=status;
    if(bedSlider){bedSlider.value=Math.round(v*1000);bedSlider.setAttribute('aria-valuetext',status);}
    return status;
  }
  if(bedCut)bedCut.onchange=()=>{if(inspected)overview(false);dirty=true;};
  if(bedSlider)bedSlider.oninput=()=>{
    if(!bedActive())return;
    if(inspected)overview(false);
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    const v=bedSlider.valueAsNumber/1000;elapsed=v*bedModel.runMs;showBed(v);
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
  };
  const bankDemo=page==='object'&&body.dataset.object==='bo';
  const bankActive=()=>page==='stage'&&steps[selected]?.dataset.id==='bo';
  const banks=window.AoLabModels?.bo,bankPanel=get('bank-dimensions'),bankSlider=get('bank-phase');
  const objectRunMs=probeModel?.runMs??5000;
  let bankProgress=0;
  function showBank(v){
    if(!bankPanel)return;
    bankProgress=v;
    const axis=get('bank-axis').value,key=axis+'/'+Math.round(v*1000);
    if(bankPanel.dataset.profile===key)return;
    bankPanel.dataset.profile=key;
    const dim=axis==='ends'?'length':'width',top=banks.section(0),goal=banks.section(1),cut=banks.section(v);
    const depthText=fixed(cut.depth,2)+' m';
    if(bankSlider){
      bankSlider.value=Math.round(v*100);bankSlider.setAttribute('aria-valuetext',depthText);get('bank-reading').value=depthText;
    }
    const canvas=get('bank-profile'),g=canvas.getContext('2d'),scale=232/top[dim],base=11;
    canvas.setAttribute('aria-label','Mặt cắt '+(axis==='ends'?'dọc':'ngang')+', đáy hiện tại '+format(cut[dim],2)+' m, sâu '+depthText);
    const profile=section=>[[24,base],[140-section[dim]*scale/2,base+section.depth*scale],[140+section[dim]*scale/2,base+section.depth*scale],[256,base]];
    function trace(points){g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));}
    g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,280,66);
    trace([[5,base],...profile(cut),[275,base],[275,53],[5,53]]);g.closePath();g.fillStyle='#dec6a1';g.fill();
    g.strokeStyle='#9d825f';g.setLineDash([3,3]);g.lineWidth=1;trace(profile(goal));g.stroke();g.setLineDash([]);
    g.strokeStyle='#35624e';g.lineWidth=2;trace([[5,base],...profile(cut),[275,base]]);g.stroke();
    g.fillStyle='#354e3f';g.font='11px system-ui';g.textAlign='center';g.fillText(v?'Đáy hiện tại '+format(cut[dim],2)+' m · Sâu '+depthText:'Mặt đất tự nhiên · ±0,00 m',140,64);
  }
  if(bankPanel){
    const top=banks.section(0),goal=banks.section(1);
    get('bank-mouth').textContent='Khung miệng ao '+format(top.length)+' × '+format(top.width)+' m';
    const values={bed:format(goal.length)+' × '+format(goal.width)+' m',depth:fixed(goal.depth,2)+' m',ends:banks.ratio(banks.slopes.ends),sides:banks.ratio(banks.slopes.sides)};
    for(const field of bankPanel.querySelectorAll('[data-bank-value]'))field.textContent=values[field.dataset.bankValue];
    get('bank-lines').onchange=()=>{dirty=true;};
    get('bank-axis').onchange=()=>showBank(bankProgress);
  }
  if(layoutPanel){
    const values=staking.layout(body.dataset.pond),site=window.PondSite;
    get('layout-plot').textContent='Nền đất '+format(site.length)+' × '+format(site.width)+' m';
    for(const el of layoutPanel.querySelectorAll('[data-layout-value]'))el.textContent=format(values[el.dataset.layoutValue],2)+' m';
    get('layout-lines').onchange=()=>{dirty=true;};
  }
  function updateLayoutPhase(v){
    if(!layoutSlider)return;
    layoutSlider.value=Math.round(v*100);
    const label=staking.status(v);
    if(get('layout-status').value!==label){get('layout-status').value=label;layoutSlider.setAttribute('aria-valuetext',label);}
  }
  const measurePanel=get('site-dimensions');
  if(measurePanel){
    const site=window.PondSite;
    for(const el of measurePanel.querySelectorAll('[data-site-value]')){
      const key=el.dataset.siteValue;
      el.textContent=key==='area'?format(site.length*site.width,1)+' m²':(key==='height'||key==='depth'?fixed(site[key],2):format(site[key],2))+' m';
    }
    get('site-lines').onchange=()=>{dirty=true;};
  }
  const bagDemo=page==='object'&&body.dataset.object==='tui';
  const bagActive=()=>page==='stage'&&stage===4&&selected===0;
  const bagMinutes=35,bagRunMs=14000,pondTemperature=27;
  const scoopDemo=body.dataset.object==='vot';
  const turntableDemo=['sot','can-thu'].includes(body.dataset.object),batchActive=()=>page==='stage'&&stage===8&&selected===1;
  const batchPanel=get('batch-panel'),batchTime=get('batch-time'),batchNumber=get('batch-number');
  let selectedBatch=1,basketFramed=false,lastBatchCenter=null;
  const harvestActive=()=>page==='stage'&&stage===8&&selected===2;
  const harvestPanel=get('harvest-scale');
  const harvestKg=g=>fixed(g/1000,2)+' kg';
  let harvestStamp='';
  function harvestReading(){
    const {caught,mean}=valuesAtDay(tourDay());
    return HarvestScale.reading(elapsed,caught,mean);
  }
  function focusScale(){
    const centre=batchView(currentBatch());
    camera?.focus({point:[centre[0],centre[1]-.015,centre[2]+.065],angle:.41,pitch:.55,zoom:16});
  }
  function showHarvest(){
    const r=harvestReading(),stamp=[r.displayGrams,r.index,r.entries,r.lots,r.total,r.step,r.count,get('hs-log').open].join('/');
    if(stamp===harvestStamp)return;
    harvestStamp=stamp;
    get('hs-mode').textContent=r.tared?'NET · Đã trừ bì':'GROSS · Cả bì';
    get('hs-reading').textContent=harvestKg(r.displayGrams);
    get('hs-entries').textContent=r.entries+' / '+r.lots;
    get('hs-sum').textContent=harvestKg(r.total);
    get('hs-status').textContent=r.lots?r.step+' · '+(r.tared?'Mẻ '+r.index+' · '+r.count+' con':'Bì sọt giả lập 0,90 kg'):r.step;
    get('hs-next').textContent=r.done?'Đã hoàn tất':r.action;get('hs-next').disabled=r.done;
    if(get('hs-log').open){
      const {caught,mean}=valuesAtDay(tourDay()),size=AoLabModels.sot.batchSize;
      const rows=Array.from({length:r.entries},(_,i)=>{
        const fish=Math.min(size,caught-i*size),li=document.createElement('li');
        li.textContent=fish+' con · '+harvestKg(HarvestScale.rounded(fish*mean));return li;
      });
      get('hs-rows').replaceChildren(...rows);
    }
  }
  function seekHarvest(ms){
    if(inspected)overview(false);
    stopStage();resumeAfterPractice=false;resumeAfterInspect=false;ended=false;elapsed=ms;
    get('stage-steps').style.setProperty('--step-fill',100*ms/duration()+'%');
    showHarvest();dirty=true;syncPlay();
  }
  if(harvestPanel){
    get('hs-next').onclick=()=>{const r=harvestReading();if(!r.done)seekHarvest(r.next);};
    get('hs-reset').onclick=()=>seekHarvest(0);
    get('hs-log').ontoggle=()=>{if(harvestActive())showHarvest();};
  }
  function currentBatch(){
    const model=window.AoLabModels.sot,{caught,mean}=valuesAtDay(tourDay());
    return model.batch(batchActive()?Math.min(1,elapsed/model.runMs):1,caught,mean,harvestActive()?harvestReading().index:selectedBatch);
  }
  function batchView(b){
    const tank=body.dataset.pond==='be-xay',q=Math.min(.98,Math.max(.12,state.level/170));
    const water=(tank?-.48:-.70)+q*(tank?.99:.73),span=tank?3.78:2.78+.87*q;
    const route=window.AoLabModels.sot.route(b,span,water,tank?3.82:PondSite.openingLength*PondSite.unitsPerMetre/2);
    const center=route.center.slice();
    if(batchActive())center[0]-=.22*(1-route.carry);
    return center;
  }
  function focusBatch(){
    lastBatchCenter=batchView(currentBatch());
    camera?.focus({point:lastBatchCenter,angle:-.20,pitch:.46,zoom:10.5});
  }
  function showBatch(){
    const b=currentBatch();
    get('batch-stage').textContent=b.state;
    batchTime.value=Math.round(b.phase*1000);batchTime.disabled=!b.count;
    batchTime.setAttribute('aria-valuetext',b.state);
    batchNumber.max=Math.max(1,b.batches);batchNumber.disabled=!b.count;
    batchNumber.min=b.count?1:0;
    if(document.activeElement!==batchNumber||!b.count)batchNumber.value=b.number;
    get('batch-total').textContent='/ '+b.batches;
    get('batch-count').textContent=b.loaded+' / '+b.count+' con';
    get('batch-net').textContent=b.weighed?format(b.grams/1000,3)+' kg':b.count?'—':'0 kg';
  }
  if(batchTime)batchTime.oninput=()=>{
    if(inspected)overview(false);
    stopStage();resumeAfterPractice=false;resumeAfterInspect=false;
    elapsed=batchTime.valueAsNumber*window.AoLabModels.sot.runMs/1000;
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');showBatch();dirty=true;
  };
  if(get('basket-cut'))get('basket-cut').onchange=()=>{dirty=true;};
  if(batchNumber)batchNumber.onchange=()=>{
    selectedBatch=Math.min(Number(batchNumber.max),Math.max(1,Math.trunc(batchNumber.valueAsNumber)||1));
    batchNumber.value=selectedBatch;elapsed=0;showBatch();dirty=true;
  };
  const seine=window.AoLabModels?.['luoi-keo'],seineDemo=page==='object'&&body.dataset.object==='luoi-keo';
  const seineActive=()=>page==='stage'&&stage===8&&selected===0;
  const seinePanel=get('seine-panel'),seineTime=get('seine-time');
  const seineView={point:[0,-.1,0],angle:.92,pitch:.67,zoom:1.57};
  let seineFramed=false,trackedFish=null;
  const followSchool=get('follow-school');
  function schoolPoint(){
    return window.PondScene.mount(get('scene')).schoolPointAt?.(Math.min(1,elapsed/seine.runMs),reduced.matches?1.3:sceneTime);
  }
  if(followSchool)followSchool.onchange=()=>{
    trackedFish=followSchool.checked?schoolPoint():null;
    camera.focus(trackedFish?{point:trackedFish,zoom:15,angle:.43,pitch:.48}:seineView);
  };
  function showSeine(p){
    const n=Math.round(100*p),label=seine.stageName(p);
    seineTime.value=Math.round(1000*p);
    if(get('seine-status').textContent!==label)get('seine-status').textContent=label;
    if(get('seine-progress').value!==n+'%')get('seine-progress').value=n+'%';
    seineTime.setAttribute('aria-valuetext',label+' · '+n+'%');
  }
  if(seinePanel)get('seine-gear').onchange=()=>{dirty=true;};
  if(seineTime)seineTime.oninput=()=>{
    if(!seineActive())return;
    if(inspected)overview(false);
    stopStage();resumeAfterPractice=false;resumeAfterInspect=false;
    const p=seineTime.valueAsNumber/1000;elapsed=p*seine.runMs;showSeine(p);
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
  };
  const weighModel=window.AoLabModels?.['can-mau'],weighPanel=get('weigh-test');
  const weighDemo=page==='object'&&body.dataset.object==='can-mau';
  const weighActive=()=>page==='stage'&&steps[selected]?.dataset.id==='can-mau';
  let weighTarget=4,weighSaved=false,weighFramed=false;
  const currentWeight=()=>weighModel.reading(elapsed,weighTarget,body.dataset.fish);
  function showWeight(){
    const m=currentWeight(),key=[weighTarget,m.tray,m.tared,m.count,weighSaved].join('/');
    if(weighPanel.dataset.stamp===key)return;
    weighPanel.dataset.stamp=key;
    get('weigh-reading').textContent=fixed(m.display,1)+' g';
    get('weigh-mode').textContent=m.tared?'Khối lượng tịnh':'Khối lượng tổng';
    get('weigh-count').textContent=m.count+' / '+weighTarget+' con';
    get('weigh-result').textContent=m.count?
      format(m.net)+' g ÷ '+m.count+' con = '+format(m.mean,2)+' g/con'+(weighSaved?' · Đã ghi vào vụ nuôi':''):
      m.tared?'Đã trừ bì 1.400 g. Giữ nguyên lượng nước khi thêm cá.':m.tray?'Khay 200 g + nước 1.200 g = 1.400 g.':'Đặt khay chứa nước lên bàn cân trống.';
    get('weigh-next').textContent=!m.tray?'Đặt khay nước':!m.tared?'Trừ bì khay':m.count<weighTarget?'Thêm cá thứ '+(m.count+1):weighSaved?'Đã ghi kết quả':'Ghi vào vụ nuôi';
    get('weigh-next').disabled=weighSaved;
  }
  function seekWeight(ms){
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;elapsed=ms;dirty=true;showWeight();
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');
  }
  if(weighPanel){
    const reset=()=>{weighSaved=false;weighTarget=Number(get('weigh-target').value);seekWeight(0);};
    get('weigh-reset').onclick=reset;get('weigh-target').onchange=reset;
    get('weigh-next').onclick=()=>{
      const m=currentWeight();
      if(m.count===weighTarget){
        state.seed=Number(m.mean.toFixed(2));weighSaved=true;save();updateLab();seekWeight(elapsed);
      }else seekWeight(!m.tray?1500:!m.tared?4100:weighModel.loadAt(m.count+1));
    };
  }
  function focusWeight(){weighFramed=true;camera?.focus(window.PondScene.weighView());}
  const releaseActive=()=>page==='stage'&&stage===4&&steps[selected]?.dataset.id==='ca-giong';
  const releasePanel=get('fry-release'),releaseTime=get('release-time'),swimMs=14500;
  let bagStart=23,bagFramed=false,bagReached=0,releaseStart=0,warmMs=0;
  function releaseFraction(){return Math.max(0,Math.min(1,(elapsed-warmMs)/swimMs));}
  function showRelease(){
    const fraction=releaseFraction(),minute=Math.min(bagMinutes,releaseStart+elapsed*bagMinutes/bagRunMs);
    const label=elapsed<warmMs?'Chờ cân bằng nhiệt':fraction<.09?'Mở miệng túi':fraction<.30?'Hạ miệng túi xuống nước':fraction<.99?'Cá đang bơi ra ao':'Cá đã ra ao';
    const count=window.AoLabModels.tui.swimmers(fraction,0).filter(f=>f.outside).length;
    const temp=fixed(bagTemperature(minute),1)+' °C';
    if(get('release-temp').textContent!==temp)get('release-temp').textContent=temp;
    if(get('release-status').textContent!==label)get('release-status').textContent=label;
    const desc=count+' / 3 cá minh họa đã ra khỏi túi';
    if(get('release-count').textContent!==desc)get('release-count').textContent=desc;
    releaseTime.value=Math.round(1000*Math.min(1,elapsed/(warmMs+swimMs)));
    releaseTime.setAttribute('aria-valuetext',label+' · '+desc);
  }
  if(releaseTime)releaseTime.oninput=()=>{
    if(!releaseActive())return;
    if(inspected)overview(false);stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=releaseTime.valueAsNumber/1000*(warmMs+swimMs);showRelease();dirty=true;
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');
  };
  function bagTemperature(minute){return pondTemperature+(bagStart-pondTemperature)*Math.exp(-minute/7);}
  function focusBag(){camera?.focus(window.PondScene.bagView(body.dataset.pond,state.level,body.dataset.fish,releaseActive()));bagFramed=true;}
  function showBag(minute){
    const panel=get('bag-thermal');if(!panel)return;
    panel.hidden=!bagDemo&&!bagActive();if(panel.hidden)return;
    const time=Math.min(bagMinutes,Math.max(0,Math.round(minute*10)/10)),key=bagStart+'/'+time;
    if(bagActive())bagReached=time;
    if(panel.dataset.reading===key)return;panel.dataset.reading=key;
    const temp=bagTemperature(time),gap=Math.abs(temp-pondTemperature);
    get('bag-temp').value=fixed(temp,1)+' °C';
    get('bag-start').value=String(bagStart);
    get('bag-gap').textContent='Chênh lệch '+fixed(gap,1)+' °C'+(gap<.05?' · Nhiệt độ xấp xỉ nhau':'');
    if(get('bag-minute')){get('bag-minute').value=time;get('bag-clock').value=format(time,1)+' phút';}
    const chart=get('bag-curve'),ctx=chart.getContext('2d'),w=chart.width,h=chart.height;
    const x=t=>6+t/bagMinutes*(w-12),y=t=>h/2-(t-pondTemperature)*(h-16)/8;
    ctx.clearRect(0,0,w,h);ctx.lineWidth=2;ctx.strokeStyle='#487b74';ctx.setLineDash([8,5]);
    ctx.beginPath();ctx.moveTo(x(0),y(pondTemperature));ctx.lineTo(x(bagMinutes),y(pondTemperature));ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='#ad643c';ctx.lineWidth=3.8;ctx.beginPath();ctx.moveTo(x(0),y(bagStart));
    for(let t=.5;t<time;t+=.5)ctx.lineTo(x(t),y(bagTemperature(t)));
    ctx.lineTo(x(time),y(temp));ctx.stroke();
    ctx.fillStyle='#995031';ctx.beginPath();ctx.arc(x(time),y(temp),4.7,0,Math.PI*2);ctx.fill();
  }
  const staffActive=()=>page==='stage'&&stage===3&&selected===3;
  let staffDepth=null,staffStart=0,staffTrial=null,staffFramed=false,lastStaffDisplay='';
  const staffSeconds=9;
  function staffWave(seconds){
    const stops=[staffStart,Math.max(0,staffStart-35),Math.min(150,Math.max(135,staffStart+22)),staffStart];
    const q=Math.min(3,seconds*3/staffSeconds),i=Math.min(2,Math.floor(q));
    return Math.round(stops[i]+(stops[i+1]-stops[i])*(1-Math.cos(Math.PI*(q-i)))/2);
  }
  function focusStaff(){
    camera?.focus(window.PondScene.staffView(body.dataset.pond));staffFramed=true;
  }
  function showStaff(){
    const panel=get('staff-test');if(!panel)return;
    panel.hidden=!staffActive();if(panel.hidden)return;
    const cm=Math.round(staffDepth),running=playing||staffTrial!==null;
    const key=cm+'/'+running;if(lastStaffDisplay===key)return;lastStaffDisplay=key;
    get('staff-depth').value=cm;get('staff-reading').value=cm+' cm';
    window.AoLabModels.thuoc.drawDetail(get('staff-section'),cm,true);
    get('staff-cycle').textContent=running?'Giữ mức này':'Thử dâng, hạ';
  }
  let inletDepth=0,inletOpening=0,inletManual=false;
  const sampleActive=()=>page==='stage'&&stage===3&&selected===4;
  let sampleDip=0,sampleDown=false,sampleWait=0,sampleMode=0,sampleManual=false,sampleRecord='',sampleFramed=false;
  const sampleFilled=()=>staffDepth!==0;
  function sampleRow(){return sampleDip<1?0:sampleWait<1600?1:2+sampleMode;}
  function showSample(){
    const panel=get('sample-test');if(!panel)return;
    panel.hidden=!sampleActive();if(panel.hidden)return;
    const row=sampleRow(),filled=sampleFilled();
    const key=[row,sampleDown,sampleMode,filled,sampleDip===0].join('/');
    if(panel.dataset.state===key)return;
    panel.dataset.state=key;
    const [value,unit,temp]=window.AoLabModels['may-do'].readings[row];
    const primary=unit==='pH'?'pH '+value.replace('.',','):value+' '+unit;
    const secondary=temp.replace('.',',')+' °C';
    get('sample-value').value=primary.trim();get('sample-temp').value=secondary;
    get('sample-mode').value=String(sampleMode);
    get('sample-dip').disabled=!filled;
    get('sample-dip').textContent=sampleDown?'Nhấc đầu dò':'Nhúng đầu dò';
    get('sample-status').textContent=!filled?'Ao đang cạn · chưa có mẫu':row>=2?'Số đo ổn định':row===1?'Chờ số ổn định…':sampleDown?'Đang hạ đầu dò':sampleDip>0?'Đang nhấc đầu dò':'Đầu dò ngoài mẫu';
    if(row>=2){
      sampleRecord=primary+' · '+secondary;
      for(const el of all('[data-stat="sample"]'))el.textContent=sampleRecord;
    }
  }
  function focusSample(){camera?.focus(window.PondScene.sampleView());sampleFramed=true;}
  function runSample(delta){
    if(!sampleFilled()||(!playing&&!sampleManual))return;
    const previousRow=sampleRow();
    if(playing){
      sampleDown=elapsed>=750&&elapsed<11200;
      sampleMode=elapsed<6200?0:elapsed<8750?1:2;
    }
    const dt=delta*(playing?speed:1),previous=sampleDip;
    sampleDip=Math.min(1,Math.max(0,sampleDip+(sampleDown?1:-1)*dt/1100));
    if(sampleDip===1&&previous===1)sampleWait+=dt;
    else sampleWait=0;
    if(previous!==sampleDip||previousRow!==sampleRow())dirty=true;
    showSample();
  }
  const inletActive=()=>page==='stage'&&stage===3&&selected===2;
  const sieveActive=()=>page==='stage'&&stage===3&&selected===1;
  let sieveTime=0,sieveManual=null,sieveFramed=false;
  const sieveRunning=()=>sieveActive()&&(sieveManual??playing);
  function focusSieve(){
    camera?.focus(window.PondScene.sieveView(body.dataset.pond));sieveFramed=true;
  }
  function showSieve(){
    const panel=get('sieve-test');if(!panel)return;
    panel.hidden=!sieveActive();if(panel.hidden)return;
    const n=window.AoLabModels['luoi-loc'].retained(sieveTime),running=sieveRunning();
    const key=n+'/'+running;if(panel.dataset.reading===key)return;
    panel.dataset.reading=key;get('sieve-count').value=n+' mảnh';
    get('sieve-toggle').textContent=running?'Tạm dừng thử':'Chạy thử nước';
    get('sieve-toggle').setAttribute('aria-pressed',String(running));get('sieve-clean').disabled=n===0;
  }
  let drainDepth=null,drainOpening=0,drainManual=false;
  const drainActive=()=>page==='stage'&&stage===3&&selected===0;
  const initialDrainDepth=()=>Math.round(state.level*.6);
  const gateControl=get('gate-lift');
  const gateLift=()=>gateControl?gateControl.valueAsNumber/100:0;
  if(gateControl)gateControl.oninput=()=>{
    const lift=gateLift(),label=Math.round(lift*100)+'%'+(lift===0?' · Đóng':lift===1?' · Mở hết':'');
    get('gate-reading').value=label;gateControl.setAttribute('aria-valuetext',label);dirty=true;
  };
  function showDrain(){
    const panel=get('drain-test');if(!panel)return;
    panel.hidden=!drainActive();if(panel.hidden)return;
    const level=Math.ceil(drainDepth),open=drainOpening>0;
    const status=open?(drainDepth<=window.AoLabModels.xa.sillCm?'Ngang miệng thu · Hết dòng':'Đang xả'):'Đã đóng · Giữ nước';
    const key=level+'/'+status;if(panel.dataset.reading===key)return;
    panel.dataset.reading=key;get('drain-level').textContent=level+' cm';
    get('drain-status').textContent=status;
    const button=get('drain-toggle');button.textContent=open?'Đóng cửa xả':'Mở cửa xả';button.setAttribute('aria-pressed',String(open));
  }
  const valveControl=get('valve-angle');
  if(valveControl)valveControl.oninput=()=>{
    const degrees=valveControl.valueAsNumber;
    get('valve-reading').value=degrees+'°'+(degrees===0?' · Khóa':degrees===90?' · Mở':'');
    dirty=true;
  };
  function showInlet(){
    const panel=get('inlet-test');if(!panel)return;
    panel.hidden=!inletActive();if(panel.hidden)return;
    const degrees=Math.round(inletOpening*90);
    get('inlet-angle').value=degrees;get('inlet-angle-val').value=degrees+'°';
    get('inlet-depth').textContent='Mực nước '+Math.floor(inletDepth)+' / '+state.level+' cm · '+
      (inletDepth>=state.level?'Đạt mức đặt · mô phỏng đã khóa van':degrees?'Đang cấp nước':'Van đã khóa');
  }
  let oxygenHistory=[],historyHour=null,lastSampleAt=-Infinity;
  const phaseInput=get('phase');
  const phaseMin=Number(phaseInput?.min||0), phaseMax=Number(phaseInput?.max||100);
  const initialPhase=phaseInput?(Number(phaseInput.value)-phaseMin)/(phaseMax-phaseMin):.35;
  function selectPart(id){
    const mark=probeModel.markTarget&&id.startsWith('cm-')?probeModel.partTarget(id).cm:null;
    const menu=mark==null?id:mark<122?'lower':'upper';
    const buttons=all('[data-probe-part]');
    for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.probePart===menu));
    tracingWire=false;
    for(const map of all('[data-wire-map]'))map.hidden=map.dataset.wireMap!==id;
    for(const button of all('[data-trace]')){
      button.setAttribute('aria-pressed','false');button.textContent='Xem toàn tuyến dây';
    }
    const active=buttons.find(b=>b.dataset.probePart===menu);
    const caption=get('viewer-caption');
    caption.textContent=id==='all'?caption.dataset.product:[caption.dataset.sku,probeModel.partTarget(id).label].filter(Boolean).join(' · ');
    get('part-description').textContent=active.dataset.description;
  }
  function inspect(hit){
    if(weighActive()&&hit.id==='can-mau'&&hit.part==='tare'){
      const sample=currentWeight();
      if(sample.tray&&!sample.tared){seekWeight(4100);return;}
    }
    if(probeModel){
      if(bedDemo){
        if(!hit.anchor){
          bedCut.checked=true;
          setPhase({base:.10,first:.55,second:1,toe:1}[hit.id]);
        }
      }
      if(pelletDemo||turntableDemo||scoopDemo)hit=probeModel.partTarget(hit.id,objectPhase);
      if(augerDemo&&hit.id==='wire')augerCut.checked=true;
      if(probeModel.capId){
        if(['ph','ec','temperature'].includes(hit.id))setPhase(1);
        hit=probeModel.partTarget(hit.id,objectPhase);
      }
      if(groundDemo&&hit.id==='bed')setPhase(1);
      if(weighDemo&&hit.id==='tray'&&objectPhase*weighModel.runMs<1500)setPhase(1500/weighModel.runMs);
      if(seineDemo)hit=seine.partTarget(hit.id,objectPhase,hit);
      if(anchorDemo){
        if(!hit.anchor)setPhase(anchor.samples[hit.id]);
        hit=anchor.partTarget(hit.id,true,objectPhase,hit.anchor);
      }
      if(filmDemo){
        const {laid,welding}=film.state(objectPhase);
        if((hit.id==='welder'&&(!welding||objectPhase>=1))||(hit.id==='cap'&&laid<4&&!hit.anchor)||
           (hit.id==='seam'&&laid<2)||(hit.id==='body'&&objectPhase===0))setPhase(film.samples[hit.id]);
        hit=film.partTarget(hit.id,true,objectPhase,hit.anchor);
      }
      if(clothDemo){
        const part=hit.id,first=cloth.strips.findIndex(s=>s.f.id===part);
        if((part==='roll'&&objectPhase>=1)||(part!=='roll'&&objectPhase*cloth.runMs<=cloth.strips[first].start))setPhase(cloth.samplePhase(part));
        hit=cloth.partTarget(part,true,objectPhase,hit.anchor);
      }
      if(bankDemo){
        if(!objectPhase)setPhase(1);
        hit=banks.partTarget(hit.id,true,objectPhase,hit.side);
      }
      if(stakingDemo){
        const ready=(staking.parts.findIndex(part=>part.id===hit.id)+1)/8;
        if(objectPhase<ready)setPhase(ready);
      }
      if(hit.id==='cursor')hit=probeModel.markTarget(phaseInput.valueAsNumber);
      if(hit.cm!=null)setPhase(hit.cm/244,false);
      if(explodedDemo){
        if(probeModel.serviceParts.includes(hit.id))setPhase(1);
        hit=probeModel.partTarget(hit.id,objectPhase,gateLift());
      }
      if(stationDemo){
        if(!['door','cabinet'].includes(hit.id))setPhase(1);
        hit=probeModel.partTarget(hit.id,objectPhase);
      }
      selectPart(hit.id);
      get('anatomy-panel').open=true;
      setObjectPlay(false);
      if(socketDemo)setPhase(hit.id==='socket'?0:1);
    }
    if(!inspected)resumeAfterInspect=playing;
    inspected={id:hit.id,point:hit.point,time:drawnTime,gateLift:gateLift(),cm:hit.cm,u:hit.u};
    if(course)stopStage();
    if(explodedDemo){
      const relative=hit.point.slice();
      relative[1]-=probeModel.centerRise*objectPhase;
      camera.focus({...hit,point:relative});
    }else if(course&&hit.id==='phieu'){
      camera.focus({...hopperView,point:hit.point,zoom:4.6});
    }else if(course&&hit.id==='can-mau'){
      focusWeight();
    }else if(course&&hit.id==='tui'){
      focusBag();
    }else if(course&&hit.id==='may-do'){
      focusSample();
    }else if(course&&hit.id==='thuoc'){
      focusStaff();
    }else if(course&&hit.id==='luoi-loc'){
      focusSieve();
    }else if(course&&hit.id==='xa'){
      const [x,y,z]=hit.point;camera.focus({...hit,point:[x+.52,y-.14,z],zoom:2.4,angle:.72,pitch:.40});
    }else if(course&&hit.id==='ong'){
      const [x,y,z]=hit.point;camera.focus({...hit,point:[x+.42,y-.43,z],zoom:2.48,angle:.50,pitch:.32});
    }else if(course&&hit.id==='suc'){
      camera.focus({...hit,angle:.23,pitch:.57});
    }else camera.focus(hit);
    dirty=true;
  }
  function overview(resume=true){
    if(trackedFish){trackedFish=null;followSchool.checked=false;}
    if(inspected&&resume&&course){playing=resumeAfterInspect&&!ended;syncPlay();}
    if(probeModel){selectPart('all');setObjectPlay(false);if(socketDemo||stationDemo)setPhase(1);if(explodedDemo)setPhase(0);}
    inspected=null;resumeAfterInspect=false;camera?.reset();dirty=true;
  }
  let playing=page==='stage', objectPhase=initialPhase, objectRunning=false, phaseTime=0;
  let feedRun=null;
  let feedingMessage='';
  function feedingEditor(){
    const host=get('meal-editor');if(!host)return;
    if(host.children.length!==state.meals){
      host.innerHTML=state.program.slice(0,state.meals).map((_,i)=>
        '<div class="meal-row"><label>Bữa '+(i+1)+'<input type="time" data-meal="'+i+'" required></label><label>Mức rải<select data-dose="'+i+'">'+
        feedGrams.map((g,j)=>'<option value="'+(j+1)+'">'+String(j+1).padStart(2,'0')+' · ≈ '+g+' g</option>').join('')+'</select></label></div>').join('');
    }
    for(const el of host.querySelectorAll('[data-dose]'))el.value=state.program[el.dataset.dose].level;
    for(const el of host.querySelectorAll('[data-meal]'))el.value=state.program[el.dataset.meal].time;
  }
  document.addEventListener('change',event=>{
    const el=event.target;if(!el.matches('[data-meal],[data-dose]'))return;
    const slot=Number(el.dataset.meal??el.dataset.dose);
    if(el.dataset.meal!==undefined){
      if(!el.value||state.program.slice(0,state.meals).some((m,i)=>i!==slot&&m.time===el.value)){
        get('feed-log').textContent='Chọn giờ hợp lệ và khác các bữa còn lại.';feedingEditor();return;
      }
      state.program[slot].time=el.value;
    }else state.program[slot].level=Number(el.value);
    useDisplayedDay();state.ledger.length=state.days;get('feed-log').textContent='';updateLab();save();
  });
  const displayValue=(id,v)=>({level:v+' cm',stock:format(v)+' con',seed:format(v,2)+' g/con',hour:formatTime(v),meals:v+' bữa',ration:format(v,2)+' kg',days:v+' ngày',harvest:v+'%'})[id];
  const fmtkg=n=>format(n,3)+' kg';
  // A new tour illustrates a 90-day crop. Previewing it never writes the ledger.
  function tourDay(){
    if(growthActive()&&(exampleGrowth||reviewGrowth))return Math.round(growthEnd()*Math.min(1,elapsed/growthMs));
    if(!exampleGrowth||stage<7)return state.days;
    if(stage===8)return 90;
    if(selected<4)return 0;
    return Math.round(90*Math.min(1,elapsed/(stepDuration*.70)));
  }
  function valuesAtDay(day){
    const initial=state.stock*state.seed/1000;
    const recorded=state.ledger.slice(0,day);
    const feed=recorded.reduce((sum,amount)=>sum+amount,0)
      +(day-recorded.length)*dayFeed(state)+(feedRun?feedRun.grams/1000:0);
    const mass=initial+feed/fcr;
    return {initial,feed,mass,mean:mass*1000/state.stock,caught:Math.round(state.stock*state.harvest/100)};
  }
  // Teaching scenario: one real second represents one minute of mixing, with
  // a five-minute first-order response. The gain is independent of pump L/min.
  function airResponse(from,on,milliseconds){
    const target=Number(on);
    return target+(from-target)*Math.exp(-Math.max(0,milliseconds)/5000);
  }
  function aeration(){
    if(airPreview){
      if(elapsed<1000)return {on:false,fraction:0};
      if(elapsed<8000)return {on:true,fraction:airResponse(0,true,elapsed-1000)};
      return {on:false,fraction:airResponse(airResponse(0,true,7000),false,elapsed-8000)};
    }
    return {on:state.air,fraction:airResponse(state.airFrom,state.air,Date.now()-state.airSince)};
  }
  function switchAerator(on){
    const previous=aeration();airPreview=false;
    state.airFrom=previous.fraction;state.airSince=Date.now();state.air=on;
    if(stage===6&&page==='stage'){
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
      if(selected!==2)changeStep(2);
      elapsed=Math.max(1500,elapsed);
    }
  }
  function drawAerationPanel(air,oxygen,baseDO){
    const panel=get('aeration-test');if(!panel)return;
    panel.hidden=stage!==6||selected!==2;
    if(panel.hidden)return;
    const button=get('toggle-aerator');
    button.textContent=air.on?'Tắt máy':'Bật máy';button.setAttribute('aria-pressed',String(air.on));
    const trend=Math.abs(Number(air.on)-air.fraction)<.035?'DO đã ổn định':air.on?'DO đang tăng':'DO đang giảm';
    get('do-response').textContent=state.online?trend+' · 1 giây ≈ 1 phút mô phỏng':'Trạm ngoại tuyến · chưa có mẫu DO';
    get('do-chart').style.display=state.online?'':'none';
    if(!state.online||historyHour!==state.hour){oxygenHistory=[];historyHour=state.hour;lastSampleAt=-Infinity;}
    if(!state.online)return;
    const time=performance.now();
    if(time>=lastSampleAt+245){
      lastSampleAt=time;oxygenHistory.push({time,value:oxygen});
      oxygenHistory=oxygenHistory.filter(p=>time-p.time<=15000);
    }
    const line=oxygenHistory.map(({time:t,value},i)=>{
      const x=239-(time-t)*238/15000,y=24-(value-baseDO)*25;
      return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    });
    get('do-trace').setAttribute('d',line.join(' '));
  }
  function updateLab() {
    const day=tourDay();
    for(const input of all('[data-param]')){
      const v=input.id==='air'?aeration().on:input.id==='days'?day:state[input.dataset.param];
      if(input.type==='checkbox')input.checked=v;
      else input.value=v;
      const out=document.querySelector('[data-value="'+input.id+'"]');
      if(out)out.textContent=displayValue(input.id,v);
    }
    const clock=state.hour, light=Math.cos((clock-15)*Math.PI/12);
    const air=aeration(),baseDO=5.15+1.05*light;
    const temp=27.5+1.85*light,ph=7.25+.34*light,oxygen=baseDO+.75*air.fraction;
    drawAerationPanel(air,oxygen,baseDO);
    const {initial,feed,mass,mean,caught}=valuesAtDay(day);
    if(growthActive()){
      growthDay.max=growthEnd();growthDay.value=day;growthDay.disabled=!growthEnd();
      get('growth-label').textContent='Ngày '+day+' / '+growthEnd();
      get('growth-length').value='≈ '+fixed(window.AoLabModels[adultId].lengthCm(mean),1)+' cm';
      growthDay.setAttribute('aria-valuetext','Ngày '+day+' · '+format(mean,1)+' g/con');
    }
    const sample=(number,unit='')=>state.online?fixed(number,1)+unit:'—';
    const values={
      level:state.level+' cm',sample:sampleRecord||'Chưa đo',
      initial:fmtkg(initial),network:state.online?'Đã kết nối':'Ngoại tuyến',installed:Math.min(selected+1,4)+' / 4',
      ph:sample(ph),temp:sample(temp,' °C'),do:sample(oxygen,' mg/L'),depth:state.online?state.level+' cm':'—',
      feed:fmtkg(feed),average:format(mean,1)+' g/con',biomass:fmtkg(mass),
      dayCount:day+' ngày',caught:format(caught)+' con',yield:fmtkg(caught*mean/1000),left:format(state.stock-caught)+' con'
    };
    for(const el of all('[data-stat]'))el.textContent=values[el.dataset.stat];
    if(get('water-note'))get('water-note').textContent=state.online?'Mẫu giả lập lúc '+formatTime(clock)+'. Sục khí '+(air.on?'đang bật.':'đang tắt.'):'Trạm ngoại tuyến. Chưa nhận được mẫu cho thời điểm đã chọn.';
    feedingEditor();showInlet();showDrain();showSieve();showStaff();showSample();
    const status=get('feeding-status');
    if(batchActive())showBatch();
    if(status){status.hidden=stage!==7||!feedingMessage;status.textContent=feedingMessage;}
    if(get('schedule'))get('schedule').textContent='Giờ rải: '+state.program.slice(0,state.meals).map(m=>m.time).sort().join(' · ')+'  /  '+fmtkg(dayFeed(state))+' mỗi ngày.';
    if(get('feed-demo'))get('feed-demo').disabled=Boolean(feedRun)||state.days>=150;
    if(get('harvest-note'))get('harvest-note').textContent='Từ '+format(state.stock)+' cá giống × '+format(state.seed)+' g/con, sinh khối đàn cuối kỳ là '+fmtkg(mass)+'. Sản lượng thu bằng số con thu nhân khối lượng bình quân.';
    const reading=get('tour-reading');
    if(reading){
      const labels={3:'Mực nước đặt · '+values.level,4:'Đàn giống · '+format(state.stock)+' con · '+values.initial,5:'Trạm IoT · '+values.installed+' kênh',
        6:state.online?'pH '+values.ph+' · '+values.temp+' · DO '+values.do:'Trạm IoT · Ngoại tuyến',
        7:pelletActive()?'Skretting TIL 300 · 3 viên minh họa':selected<4?'Máy cho ăn · '+state.meals+' bữa/ngày · '+fmtkg(dayFeed(state))+'/ngày':'Ngày '+day+' · Sinh khối '+values.biomass,
        8:values.caught+' · Ước tính '+values.yield};
      if(bagActive())labels[4]='Thuần nhiệt · Thời gian mô phỏng';
      if(sampleActive())labels[3]='Mẫu mô phỏng · Nước ao';
      if(stage===5&&steps[selected]?.dataset.id==='muc'){
        const gap=window.AoLabModels.muc.referenceHeightCm-state.level;
        labels[5]='Khoảng đo '+gap+' cm · Mực nước '+values.level;
      }
      if(stage===5&&steps[selected]?.dataset.id==='tram')labels[5]=state.online?'RevPi · Đã nối 4 kênh · Ethernet':'RevPi · Đã nối 4 kênh · Ngoại tuyến';
      reading.hidden=!labels[stage];
      reading.textContent=(exampleGrowth&&(stage===8||stage===7&&selected===4)?'Vụ minh họa · ':'')+(labels[stage]||'');
    }
    dirty=true;
  }
  function useDisplayedDay(){
    const day=tourDay();
    if(!exampleGrowth)return;
    if(stage>=7){
      state.days=day;
      while(state.ledger.length<day)state.ledger.push(dayFeed(state));
      exampleGrowth=false;
    }
  }
  document.addEventListener('input',event=>{
    const input=event.target;
    if(!input.matches('[data-param]'))return;
    useDisplayedDay();
    if(feedRun){cancelFeed();feedingMessage='';}
    if(input.id==='air')switchAerator(input.checked);
    else state[input.id]=input.type==='checkbox'?input.checked:Number(input.value);
    if(input.id==='meals'){
      const seen=new Set();
      for(let i=0;i<state.meals;i++){
        const m=state.program[i];
        if(seen.has(m.time))m.time=defaultHours[4].find(h=>!seen.has(h));
        seen.add(m.time);
      }
    }
    if(harvestActive()&&['stock','harvest','seed','days'].includes(input.id)){elapsed=0;ended=false;harvestStamp='';}
    if(input.id==='days'){
      reviewGrowth=false;
      while(state.ledger.length<state.days)state.ledger.push(dayFeed(state));
    }
    if(input.id==='meals'||input.id==='ration')state.ledger.length=state.days;
    if(input.id==='level'&&stage===3&&selected<2)changeStep(2);
    if(input.id==='level'&&inletActive())inletDepth=Math.min(inletDepth,state.level);
    if(get('feed-log'))get('feed-log').textContent='';
    updateLab();save();
  });
  function cancelFeed() {
    if(feedRun)clearTimeout(feedRun.timer);
    feedRun=null;
    if(get('feed-demo'))get('feed-demo').disabled=false;
  }
  function runFeeder() {
    if(feedRun||state.days>=150)return;
    useDisplayedDay();resumeAfterPractice=false;
    const dialog=get('practice-dialog');
    if(dialog.open)dialog.close();
    stopStage();changeStep(2);
    const meals=state.program.slice(0,state.meals).sort((a,b)=>a.time.localeCompare(b.time));
    const job={count:0,grams:0,timer:null,started:0,portion:0};
    feedRun=job;
    const machine=window.AoLabModels['may-cho-an'];
    camera.focus({point:[-2.90,(body.dataset.pond==='be-xay'?.85:.52)+machine.focusHeight*.70,.77],angle:.24,pitch:.37,zoom:2.6});
    function meal(){
      if(feedRun!==job)return;
      const entry=meals[job.count++];
      job.started=performance.now();job.portion=feedGrams[entry.level-1];job.grams+=job.portion;
      feedingMessage=entry.time+' · Bữa '+job.count+'/'+meals.length+' · Đang rải ≈ '+job.portion+' g';
      updateLab();
      job.timer=setTimeout(()=>{
        if(feedRun!==job)return;
        job.started=0;
        if(job.count<meals.length){
          feedingMessage='Chờ bữa lúc '+meals[job.count].time;updateLab();job.timer=setTimeout(meal,750);
        }else{
          servedGrams=job.grams;
          state.ledger.length=state.days;state.ledger.push(job.grams/1000);state.days++;feedRun=null;save();
          camera.reset();changeStep(4);feedingMessage='Ngày '+state.days+' · Đã rải '+job.grams+' g qua '+job.count+' bữa.';
          get('feed-log').textContent=feedingMessage;updateLab();
        }
      },2200);
    }
    meal();
  }
  document.addEventListener('click',e=>{if(e.target.closest('#feed-demo'))runFeeder();});
  window.addEventListener('pagehide',()=>{if(feedRun){cancelFeed();feedingMessage='';updateLab();if(get('feed-log'))get('feed-log').textContent='Đã dừng lịch trước khi ghi ngày nuôi.';}stopStage();});
  const course=window.pondCourse;
  const stepDuration=3600;
  const duration=()=>harvestActive()?harvestReading().runMs:batchActive()?(currentBatch().count?window.AoLabModels.sot.runMs+1300:stepDuration):growthActive()?growthMs+1700:pelletActive()?pelletCycle:augerActive()?window.AoLabModels.vit.runMs:hopperActive()?hopperCycle+1000:seineActive()?seine.runMs+2200:weighActive()?weighModel.runTime(weighTarget)+2600:releaseActive()?warmMs+swimMs+1600:anchorActive()?anchor.runMs+2200:filmActive()?film.runMs+2200:clothActive()?cloth.runMs+2400:bedActive()?bedModel.runMs+1500:bankActive()?banks.runMs+2400:stakingActive()?staking.runMs+2400:surveyActive()?9200:bagActive()?bagRunMs+1100:sampleActive()?14000:staffActive()?staffSeconds*1000+900:sieveActive()?10500:drainActive()?9000:inletActive()?11000:stage===6&&selected===2?14000:stepDuration;
  const finishedChapters=new Set();
  let elapsed=0, sceneTime=0, ended=false, resumeAfterPractice=false;
  function syncPlay(){
    const control=get('play');
    if(!control)return;
    const label=playing?'Tạm dừng':ended?'Phát lại toàn bộ lộ trình':'Tiếp tục phát';
    control.title=label;
    control.setAttribute('aria-label',label);
    control.setAttribute('aria-pressed',String(playing));
    get('tour-status').textContent=playing?'Đang phát':ended?'Đã đến cuối vụ':'Tạm dừng';
  }
  function stopStage(){playing=false;syncPlay();}
  function setCopy(){
    if(!steps.length)return;
    if(measurePanel)measurePanel.hidden=!surveyActive();
    if(layoutPanel)layoutPanel.hidden=!stakingActive();
    if(bedPanel){bedPanel.hidden=!bedActive();if(bedActive())showBed(Math.min(1,elapsed/bedModel.runMs));}
    if(bankPanel)bankPanel.hidden=!bankActive();
    if(clothPanel)clothPanel.hidden=!clothActive();
    if(filmPanel)filmPanel.hidden=!filmActive();
    if(followSchool)followSchool.parentElement.hidden=body.dataset.fish!=='tilapia';
    if(growthPanel)growthPanel.hidden=!growthActive();
    if(pelletPanel){pelletPanel.hidden=!pelletActive();if(pelletActive())showPellets();}
    if(augerInset)augerInset.hidden=!augerActive();
    if(hopperPanel){hopperPanel.hidden=!hopperActive();if(hopperActive())showHopper();}
    if(harvestPanel){harvestPanel.hidden=!harvestActive();if(harvestActive())showHarvest();}
    if(batchPanel){batchPanel.hidden=!batchActive();if(batchActive())showBatch();}
    if(seinePanel)seinePanel.hidden=!seineActive();
    if(weighPanel)weighPanel.hidden=!weighActive();
    if(releasePanel)releasePanel.hidden=!releaseActive();
    if(anchorPanel)anchorPanel.hidden=!anchorActive();
    const el=steps[selected],oid=el.dataset.id;
    const notes=window.objectNotes[oid];
    get('guide-copy').textContent=tab==='action'?el.dataset.desc:notes[tab==='why'?0:1];
    const link=get('detail-link');
    link.href='../doi-tuong/'+oid+'.html';
    link.textContent='Xem mô hình · '+el.dataset.name;
    updateLinks();
  }
  function syncDock(reveal=false){
    for(const card of all('[data-chapter]')){
      const number=Number(card.dataset.chapter);
      card.setAttribute('aria-current',number===stage?'step':'false');
      card.dataset.done=String(finishedChapters.has(number));
      if(reveal&&number===stage){
        const rail=card.parentElement;
        const edge=card.offsetLeft-rail.offsetLeft;
        if(edge<rail.scrollLeft||edge+card.offsetWidth>rail.scrollLeft+rail.clientWidth)
          rail.scrollLeft=edge-(rail.clientWidth-card.offsetWidth)/2;
      }
    }
    get('prev-stage').disabled=stage===1;
    get('next-stage').disabled=stage===course.length;
    get('tour-count').value=finishedChapters.size+'/'+course.length;
    get('tour-progress').value=finishedChapters.size;
  }
  function writePosition() {
    const current=new URL(location.href);
    if(current.protocol==='file:'){
      // A local document may replace its fragment, but not its file path.
      current.hash=new URLSearchParams({chang:stage,pas:selected+1});
      history.replaceState(null,'',current.href);return;
    }
    const url=new URL(course[stage-1].href,location.href);
    url.search=current.search;url.searchParams.set('pas',String(selected+1));
    history.replaceState(null,'',url.href);
  }
  function changeStep(n,write=true) {
    if(!steps.length)return;
    if(feedRun)cancelFeed();feedingMessage='';
    if(stage===7&&selected===2&&n>=3&&!servedGrams)servedGrams=feedGrams[state.program[0].level-1];
    if(stage===7&&n<3)servedGrams=0;
    if(inspected)overview(false);
    const fromInlet=inletActive();
    selected=Math.min(steps.length-1,Math.max(0,n));
    elapsed=playing||stakingActive()||bankActive()||bedActive()||clothActive()||filmActive()||anchorActive()?0:1500;ended=false;
    if(stakingActive())updateLayoutPhase(0);
    if(bankActive())showBank(0);
    sieveManual=null;
    const wasFramed=basketFramed||growthFramed||hopperFramed||seineFramed||weighFramed||clothFramed||sieveFramed||staffFramed||sampleFramed||bagFramed;
    lastBatchCenter=null;basketFramed=false;trackedFish=null;if(followSchool)followSchool.checked=false;
    reviewGrowth=false;growthFramed=false;hopperFramed=false;seineFramed=false;weighFramed=false;clothFramed=false;bagFramed=false;sieveFramed=false;staffFramed=false;sampleFramed=false;staffTrial=null;
    sampleManual=false;sampleDip=0;sampleDown=false;sampleWait=0;sampleMode=0;
    if(harvestActive()){elapsed=0;basketFramed=true;focusScale();}
    else if(batchActive()){elapsed=0;basketFramed=true;focusBatch();}
    else if(growthActive()){elapsed=0;growthFramed=true;focusGrowth();}
    else if(pelletActive()){elapsed=0;hopperFramed=true;focusPellets();}
    else if(hopperActive()){elapsed=0;hopperFramed=true;camera?.focus(hopperView);}
    else if(anchorActive()){showAnchor(0);clothFramed=true;camera?.focus(clothView);}
    else if(filmActive()){showFilm(0);clothFramed=true;camera?.focus(clothView);}
    else if(bedActive()){clothFramed=true;camera?.focus(clothView);}
    else if(clothActive()){showCloth(0);clothFramed=true;camera?.focus(clothView);}
    else if(sieveActive()){sieveTime=0;focusSieve();}
    else if(staffActive()){
      staffDepth=fromInlet?Math.round(inletDepth):(staffDepth??state.level);
      staffStart=staffDepth;focusStaff();
    }else if(sampleActive()){
      sampleRecord='';focusSample();
    }else if(seineActive()){
      elapsed=0;showSeine(0);seineFramed=true;camera?.focus(seineView);
    }else if(weighActive()){
      elapsed=0;weighSaved=false;showWeight();focusWeight();
    }else if(releaseActive()){
      releaseStart=bagReached;elapsed=0;
      const gap=Math.abs(bagStart-pondTemperature);
      const balanced=gap>.05?7*Math.log(gap/.05):0;
      warmMs=Math.max(0,balanced-releaseStart)*bagRunMs/bagMinutes;
      showRelease();focusBag();
    }else if(bagActive()){elapsed=0;focusBag();}
    else if(wasFramed)camera?.reset();
    showBag(0);
    if((drainActive()||sieveActive())&&drainDepth===null)drainDepth=initialDrainDepth();
    drainManual=false;drainOpening=0;
    inletOpening=0;inletDepth=inletActive()?(drainDepth??0):0;inletManual=false;
    airPreview=stage===6&&selected===2&&playing&&!state.revised&&!state.air;
    oxygenHistory=[];lastSampleAt=-Infinity;
    steps.forEach((b,i)=>{
      b.setAttribute('aria-current',i===selected?'step':'false');
      b.dataset.done=String(i<selected);
    });
    get('step-count').textContent='Chặng '+stage+' / '+course.length+' · Thao tác '+(selected+1)+' / '+steps.length;
    if(write)writePosition();
    setCopy();updateLab();syncPlay();
    get('compact-action').textContent=steps[selected].lastElementChild.textContent;
    get('stage-steps').style.setProperty('--step-fill','0%');
  }
  function goChapter(n,step=0,write=true){
    if(!course||n<1||n>course.length)return;
    if(feedRun)cancelFeed();
    const item=course[n-1];
    if(stage!==n){bagReached=0;sampleRecord='';drainDepth=null;staffDepth=null;sieveTime=0;}
    stage=n;body.dataset.stage=String(stage);
    get('stage-title').textContent=item.title;
    document.title=item.title+' · AoLab';
    get('scene').setAttribute('aria-label','Mô hình ao · '+item.title);
    get('stage-steps').innerHTML=item.actions;
    steps=all('#stage-steps .step');
    get('practice-title').textContent='Thực hành · '+item.title;
    get('open-lab').textContent=n===7?'Cài lịch và chạy máy':'Thông số và thực hành';
    get('practice-content').innerHTML=item.practice;
    changeStep(step,write);syncDock(true);
  }
  function replay(){
    overview(false);
    finishedChapters.clear();playing=true;sceneTime=0;
    goChapter(1);
  }
  function togglePlay(){
    if(feedRun){cancelFeed();feedingMessage='';updateLab();}
    if(inspected)overview(false);
    if(ended){replay();return;}
    if(sampleActive()&&sampleManual&&!playing){
      elapsed=sampleDown?1850+Math.min(1600,sampleWait):0;sampleManual=false;
    }
    sieveManual=null;staffTrial=null;playing=!playing;syncPlay();showSieve();showStaff();
  }
  function advance(){
    if(selected<steps.length-1){changeStep(selected+1);return;}
    finishedChapters.add(stage);
    if(stage<course.length){goChapter(stage+1);return;}
    elapsed=duration();ended=true;stopStage();syncDock();
    steps.forEach(b=>b.dataset.done='true');
  }
  function foldGuide(folded){
    get('tour-guide').classList.toggle('is-folded',folded);
    get('guide-body').hidden=folded;
    get('fold-guide').setAttribute('aria-expanded',String(!folded));
    get('fold-guide').setAttribute('aria-label',folded?'Mở hướng dẫn':'Thu gọn hướng dẫn');
  }
  if(course){
    const narrow=matchMedia('(max-width:720px) and (orientation:portrait)');
    foldGuide(narrow.matches);
    narrow.addEventListener('change',e=>foldGuide(e.matches));
    get('fold-guide').onclick=()=>foldGuide(!get('guide-body').hidden);
    get('play').onclick=togglePlay;
    function adjustInlet(reset){
      if(!inletActive())return;
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;inletManual=true;
      if(reset)inletDepth=0;
      inletOpening=reset||inletDepth>=state.level?0:get('inlet-angle').valueAsNumber/90;
      showInlet();dirty=true;
    }
    function testDrain(reset){
      if(!drainActive())return;
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;drainManual=true;
      if(reset)drainDepth=initialDrainDepth();
      drainOpening=reset||drainOpening>0?0:1;
      showDrain();dirty=true;
    }
    function testSieve(clean){
      if(!sieveActive())return;
      const running=sieveRunning();stopStage();resumeAfterPractice=false;resumeAfterInspect=false;
      sieveManual=!clean&&!running;
      if(clean)sieveTime=0;
      showSieve();dirty=true;
    }
    get('sample-dip').onclick=()=>{
      if(!sampleActive()||!sampleFilled())return;
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
      sampleManual=true;sampleDown=!sampleDown;sampleWait=0;showSample();dirty=true;
    };
    get('sample-mode').onchange=e=>{
      if(!sampleActive())return;
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
      sampleManual=true;sampleMode=Number(e.target.value);showSample();dirty=true;
    };
    get('staff-depth').oninput=e=>{
      if(!staffActive())return;
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;staffTrial=null;
      staffDepth=e.target.valueAsNumber;staffStart=staffDepth;elapsed=0;showStaff();dirty=true;
    };
    get('staff-cycle').onclick=()=>{
      if(!staffActive())return;
      const hold=playing||staffTrial!==null;
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
      staffTrial=hold?null:0;staffStart=staffDepth;elapsed=0;showStaff();dirty=true;
    };
    get('sieve-toggle').onclick=()=>testSieve(false);
    get('sieve-clean').onclick=()=>testSieve(true);
    get('drain-toggle').onclick=()=>testDrain(false);
    get('drain-reset').onclick=()=>testDrain(true);
    get('inlet-reset').onclick=()=>adjustInlet(true);
    get('inlet-angle').oninput=()=>adjustInlet(false);
    get('toggle-aerator').onclick=()=>{
      switchAerator(!aeration().on);updateLab();save();
    };
    if(bankSlider)bankSlider.oninput=()=>{
      if(!bankActive())return;
      if(inspected)overview(false);
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
      const v=bankSlider.valueAsNumber/100;
      elapsed=v*banks.runMs;showBank(v);
      get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
    };
    layoutSlider.oninput=()=>{
      if(!stakingActive())return;
      if(inspected)overview(false);
      stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
      elapsed=layoutSlider.valueAsNumber/100*staking.runMs;
      updateLayoutPhase(elapsed/staking.runMs);
      get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');dirty=true;
    };
    get('repeat').onclick=replay;
    get('speed').onclick=()=>{
      speed=speed===1?2:speed===2?.5:1;
      get('speed').textContent=format(speed)+'×';
    };
    for(const card of all('[data-chapter]'))card.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      e.preventDefault();goChapter(Number(card.dataset.chapter));
    };
    get('prev-stage').onclick=()=>goChapter(stage-1);
    get('next-stage').onclick=()=>goChapter(stage+1);
    get('stage-steps').onclick=e=>{
      const button=e.target.closest('[data-step]');
      if(button)changeStep(Number(button.dataset.step));
    };
    for(const b of all('[data-tab]'))b.onclick=()=>{
      tab=b.dataset.tab;all('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));setCopy();
    };
    const dialog=get('practice-dialog');
    get('open-lab').onclick=()=>{
      if(feedRun){cancelFeed();feedingMessage='';updateLab();}
      if(inspected)overview();
      resumeAfterPractice=playing;stopStage();dialog.showModal();
    };
    get('close-lab').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{
      if(feedRun)return;
      playing=resumeAfterPractice&&!ended;syncPlay();updateLab();
    });
    window.addEventListener('keydown',e=>{
      if(dialog.open||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
      if(e.code==='Space'&&!e.target.closest('button,a,input,select,summary')){e.preventDefault();togglePlay();}
    });
    const fragment=new URLSearchParams(location.hash.slice(1));
    const initialStage=Number(fragment.get('chang'))||stage;
    const initialStep=Number(fragment.get('pas'))||qstep;
    goChapter(initialStage>=1&&initialStage<=course.length?initialStage:stage,initialStep-1,false);
  }
  function setPhase(v,followMark=true){
    objectPhase=v;
    if(phaseInput){
      phaseInput.value=phaseMin+v*(phaseMax-phaseMin);
      const sample=phaseInput.valueAsNumber;
      // IEC 60751 platinum RTD curve for the positive temperatures in this demo.
      let reading=sample+'%';
      if(weighDemo){
        const m=weighModel.reading(v*weighModel.runMs,4,body.dataset.fish);
        reading=(m.count?m.count+' con':m.tared?'Đã trừ bì':m.tray?'Khay nước':'Cân trống')+' · '+format(m.display)+' g';
      }
      if(adultDemo)reading=sample===0?'Khép miệng':sample===100?'Mở hết':sample+'%';
      if(pelletDemo||turntableDemo)reading=sample+'°';
      if(scoopDemo)reading=format(sample)+' cm';
      if(hopperDemo)reading=format(sample)+' / 7 lít';
      if(seineDemo)reading=format(sample)+'%';
      if(anchorDemo)reading=showAnchor(v);
      if(filmDemo)reading=showFilm(v);
      if(clothDemo)reading=showCloth(v);
      if(bedDemo)reading=showBed(v);
      if(bankDemo){reading=fixed(banks.section(v).depth,2)+' m';showBank(v);}
      if(stakingDemo)reading=staking.status(v);
      if(groundDemo)reading=fixed(window.PondSite.depth*v,2)+' m';
      if(bagDemo){reading=sample+' phút';showBag(sample);}
      if(temperatureDemo)reading=format(sample)+' °C · '+fixed(1000*(1+.0039083*sample-.0000005775*sample*sample),2)+' Ω';
      // DFRobot freshwater saturation table at 25 °C and 1 atm.
      if(oxygenDemo)reading+=' · '+fixed(sample*8.25/100,2)+' mg/L';
      if(explodedDemo)reading=sample===0?'Đã lắp':sample===100?'Đã tách lớp':sample+'%';
      if(probeModel?.capId)reading=sample===0?'Đã đậy':sample===100?'Đã tháo':sample+'%';
      if(stationDemo)reading=sample+'° · '+(sample?'mở':'đóng');
      if(probeModel?.markTarget){
        reading=sample+' cm';const changed=get('staff-mark').value!==reading;get('staff-mark').value=reading;
        probeModel.drawDetail(get('staff-zoom'),sample,false);
        if(changed&&followMark&&inspected?.cm!=null){
          const target=probeModel.markTarget(sample);
          camera.followHeight(target.point[1]-inspected.point[1]);
          Object.assign(inspected,{id:target.id,cm:sample,point:target.point});
          selectPart(target.id);
        }
      }
      if(levelDemo){
        const reference=probeModel.referenceHeightCm;
        reading=sample+' cm · khoảng đo '+(reference-sample)+' cm';
        get('level-gauge').style.setProperty('--water',(100*sample/reference)+'%');
      }
      get('phase-val').value=reading;
      phaseInput.setAttribute('aria-valuetext',reading);
    }
    dirty=true;
  }
  function setObjectPlay(b){
    objectRunning=b;get('obj-play').textContent=b?'Tạm dừng':'Phát mô phỏng';
    get('obj-play').setAttribute('aria-pressed',String(b));
  }
  get('obj-play')?.addEventListener('click',()=>{
    if(probeModel?.markTarget&&!objectRunning&&inspected?.cm==null)inspect(probeModel.markTarget(phaseInput.valueAsNumber));
    if(socketDemo&&!objectRunning&&inspected?.id!=='socket')inspect(probeModel.partTarget('socket'));
    if((scoopDemo||turntableDemo||pelletDemo||seineDemo||anchorDemo||filmDemo||clothDemo||bedDemo||bankDemo||stakingDemo||stationDemo||explodedDemo||probeModel?.capId)&&!objectRunning&&inspected)overview(false);
    if(!objectRunning&&objectPhase>=.99)setPhase(0);
    setObjectPlay(!objectRunning);phaseTime=performance.now()-objectPhase*objectRunMs;dirty=true;
  });
  phaseInput?.addEventListener('input',()=>{
    const value=(phaseInput.valueAsNumber-phaseMin)/(phaseMax-phaseMin);
    if(probeModel?.markTarget&&inspected?.cm==null)inspect(probeModel.markTarget(phaseInput.valueAsNumber));
    if(socketDemo&&inspected?.id!=='socket')inspect(probeModel.partTarget('socket'));
    if((scoopDemo||turntableDemo||pelletDemo||seineDemo||anchorDemo||filmDemo||clothDemo||bedDemo||bankDemo||stakingDemo||stationDemo||explodedDemo||probeModel?.capId)&&inspected)overview(false);
    setObjectPlay(false);setPhase(value);
  });
  if(weighDemo||anchorDemo||filmDemo||clothDemo||bedDemo||bankDemo||temperatureDemo||oxygenDemo||levelDemo||stationDemo||explodedDemo||bagDemo||probeModel?.markTarget)setPhase(initialPhase);
  function seekBag(minute){
    if(bagDemo){setObjectPlay(false);setPhase(minute/bagMinutes);return;}
    if(!bagActive())return;
    stopStage();resumeAfterInspect=false;resumeAfterPractice=false;
    elapsed=minute/bagMinutes*bagRunMs;showBag(minute);dirty=true;
    get('stage-steps').style.setProperty('--step-fill',100*elapsed/duration()+'%');
  }
  if(get('bag-start'))get('bag-start').onchange=e=>{bagStart=Number(e.target.value);seekBag(0);};
  if(get('bag-minute'))get('bag-minute').oninput=e=>seekBag(e.target.valueAsNumber);
  const fullButton=get('viewer-fullscreen');
  if(fullButton&&document.fullscreenEnabled){
    fullButton.hidden=false;
    document.addEventListener('fullscreenchange',()=>{
      const active=Boolean(document.fullscreenElement);
      fullButton.title=active?'Thoát toàn màn hình':'Toàn màn hình';
      fullButton.setAttribute('aria-label',fullButton.title);
      fullButton.setAttribute('aria-pressed',String(active));
    });
    fullButton.onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{
        fullButton.title='Trình duyệt đang giới hạn chế độ toàn màn hình';
      }
    };
  }
  const scene=get('scene');
  const focusArea=document.querySelector('.tour-frame,.object-frame');
  let framing=focusArea?.getBoundingClientRect();
  function renderOpts(){
    const step=steps[selected];
    const fish=body.dataset.fish,pond=body.dataset.pond,overview=page==='home'||page==='entry';
    if(page==='object'){
      const view=camera.view,pivot=view.pivot.slice();
      if(explodedDemo)pivot[1]+=probeModel.centerRise*objectPhase;
      if(gateControl&&inspected&&inspected.gateLift!==gateLift()){
        const current=probeModel.partTarget(inspected.id,objectPhase,gateLift());
        pivot[1]+=current.point[1]-inspected.point[1];
      }
      const isolatedPart=explodedDemo&&probeModel.serviceParts.includes(inspected?.id)?probeModel.parts.findIndex(part=>part.id===inspected.id):-1;
      return {bedCut:bedCut?.checked,augerCut:augerCut?.checked,seineDetail:seineDemo?inspected:null,bankLines:bankDemo&&get('bank-lines').checked,layoutLines:stakingDemo&&get('layout-lines').checked,siteLines:groundDemo&&get('site-lines').checked,object:body.dataset.object,frame:framing,...view,pivot,valveOpening:gateControl?gateLift():valveControl?valveControl.valueAsNumber/90:1,p:objectPhase,tracePart:tracingWire?inspected?.id:null,isolatedPart,fish,pond};
    }
    const focus=inspected?.id||(augerActive()?'may-cho-an':step?.dataset.id);
    const previewFeed=stage===7&&selected===2&&!feedRun;
    const feedPhase=feedRun?.started?(performance.now()-feedRun.started)/2200:previewFeed?elapsed/duration():-1;
    let hopperTrial=null;
    if(stage===7&&course){
      const mealProgress=Math.min(1,Math.max(0,feedPhase));
      const dispensed=feedRun?feedRun.grams-(feedRun.started?feedRun.portion*(1-mealProgress):0):
        previewFeed?mealProgress*feedGrams[state.program[0].level-1]:servedGrams;
      hopperTrial=hopperActive()?hopperLoading():{fill:Math.max(0,1-dispensed/(7*demoGramsPerLitre))};
    }
    return {scaleReading:harvestActive()?harvestReading():null,basketCut:get('basket-cut')?.checked,harvestBatch:course&&stage===8&&selected>0?currentBatch():null,fishGrams:fish==='tilapia'?valuesAtDay(tourDay()).mean:null,growthView:growthActive(),seineClose:Boolean(trackedFish),pelletTime:pelletActive()?pelletPhase():null,hopperTrial,harvestEquipment:stage!==8||get('seine-gear')?.checked,weigh:weighActive()?currentWeight():null,release:releaseActive()?releaseFraction():0,bankLines:bankActive()&&get('bank-lines').checked,layoutLines:stakingActive()&&get('layout-lines').checked,siteLines:surveyActive()&&get('site-lines').checked,sampleRow:sampleRow(),sampleFilled:sampleFilled(),sampleDip,sieveTime,sieveFlow:sieveActive()?Number(sieveRunning()):inletActive()?inletOpening:0,inletDepth:inletActive()?inletDepth:(stage===3?(selected<2?drainDepth:staffDepth):null),drainOpening,valveOpening:inletActive()?inletOpening:0,feedPhase,feedGrams:feedRun?.portion||feedGrams[state.program[0].level-1],stage,fish,pond,frame:framing,phase:course?Math.min(1,elapsed/(seineActive()?seine.runMs:anchorActive()?anchor.runMs:filmActive()?film.runMs:clothActive()?cloth.runMs:bedActive()?bedModel.runMs:bankActive()?banks.runMs:stakingActive()?staking.runMs:1500)):1,step:overview?3:selected,...camera.view,state:{...state,air:overview||aeration().on,days:exampleGrowth&&stage>=7?tourDay():state.days},bubbleTime:reduced.matches?1.3:performance.now()/1000,focus,label:window.objectNotes?.[focus]?.[2]||step?.dataset.name,inspectId:inspected?.id,inspectPoint:inspected?.point};
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(scene){
    const render=window.PondScene.mount(scene);
    scene.addEventListener('model-redraw',()=>{dirty=true;});
    camera=window.createPondCamera(scene,render,{freeOrbit:Boolean(probeModel)&&!groundDemo&&!stakingDemo&&!bankDemo&&!bedDemo&&!clothDemo&&!filmDemo&&!anchorDemo,homeAngle:probeModel?.homeAngle,homePitch:probeModel?.homePitch,get maxZoom(){return probeModel?10:page==='object'?3:course&&(stage===4||batchActive()||harvestActive()||body.dataset.fish==='tilapia')?120:10;},select:inspect,locked:()=>Boolean(inspected),invalidate:()=>{dirty=true;}});
    if(bedActive()||clothActive()||filmActive()||anchorActive())camera.focus(clothView);
    if(sieveActive())focusSieve();
    if(staffActive())focusStaff();
    if(sampleActive())focusSample();
    if(batchActive())focusBatch();
    if(harvestActive())focusScale();
    if(growthActive())focusGrowth();
    if(pelletActive())focusPellets();
    if(hopperActive())camera.focus(hopperView);
    if(seineActive())camera.focus(seineView);
    if(weighActive())focusWeight();
    if(bagActive()||releaseActive())focusBag();
    if(get('staff-focus'))get('staff-focus').onclick=()=>inspect(probeModel.markTarget(phaseInput.valueAsNumber));
    for(const button of all('[data-probe-part]'))button.onclick=()=>{
      if(button.dataset.probePart==='all')overview();
      else inspect(probeModel.partTarget(button.dataset.probePart));
    };
    for(const button of all('[data-trace]'))button.onclick=()=>{
      const part=probeModel.partTarget(button.dataset.trace);
      tracingWire=!tracingWire;
      camera.focus(tracingWire?probeModel.routeTarget(part.id):part);
      button.setAttribute('aria-pressed',String(tracingWire));
      button.textContent=tracingWire?'Về cận cảnh cọc đấu':'Xem toàn tuyến dây';
      dirty=true;
    };
    for(const button of all('[data-camera]'))button.onclick=()=>{
      switch(button.dataset.camera){
        case 'reset':overview();break;
        case 'in':camera.zoom(1.35);break;
        case 'out':camera.zoom(1/1.35);break;
        case 'left':camera.rotate(-1);break;
        case 'right':camera.rotate(1);break;
      }
    };
    const annotation=document.createElement('button');
    annotation.type='button';annotation.className='scene-label';annotation.hidden=true;
    annotation.onclick=()=>{if(inspected)overview();else if(render.annotation)inspect(render.annotation.hit);};
    scene.after(annotation);
    function syncAnnotation(){
      const info=render.annotation;
      annotation.hidden=!info;
      if(!info)return;
      const action=inspected?'Trở về toàn cảnh':'Xem cận cảnh · '+info.label;
      if(annotation.title!==action){annotation.title=action;annotation.setAttribute('aria-label',action);}
      if(annotation.textContent!==info.label)annotation.textContent=info.label;
      annotation.style.transform='translate('+Math.round(info.x)+'px,'+Math.round(info.y)+'px)';
    }
    scene.tabIndex=0;
    scene.title='Kéo để xoay · Cuộn hoặc chụm hai ngón để thu phóng · Kéo chuột phải để di chuyển';
    window.addEventListener('keydown',e=>{
      if(get('practice-dialog')?.open||e.ctrlKey||e.altKey||e.metaKey)return;
      if(e.key==='Escape'){
        const opened=document.querySelector('.viewer-panel[open]');
        if(opened){opened.open=false;if(opened.contains(document.activeElement))opened.querySelector('summary').focus();}
        if(inspected)overview();
        return;
      }
      if(e.target!==scene)return;
      if(['+','=','-','Home','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();
      if(e.key==='+'||e.key==='=')camera.zoom(1.35);
      if(e.key==='-')camera.zoom(1/1.35);
      if(e.key==='Home')overview();
      if(e.key==='ArrowLeft'||e.key==='ArrowRight')camera.rotate(e.key==='ArrowLeft'?-1:1);
    });
    const observer=new ResizeObserver(()=>{framing=focusArea?.getBoundingClientRect();dirty=true;});observer.observe(scene);
    if(focusArea)observer.observe(focusArea);
    let visible=true,last=-1000;
    const observeView=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;dirty=true;});
    observeView.observe(scene);
    let previousFrame=null,wasMoving=false,lastWaterUpdate=-Infinity;
    document.addEventListener('visibilitychange',()=>{previousFrame=null;});
    function frame(now){
      const delta=previousFrame===null||document.hidden?0:Math.min(250,now-previousFrame);
      previousFrame=now;
      if(playing&&course&&delta){
        const previousDay=tourDay();
        elapsed+=delta*speed;sceneTime+=delta*speed/1000;
        if(previousDay!==tourDay())updateLab();
        if(elapsed>=duration())advance();
        get('stage-steps').style.setProperty('--step-fill',Math.min(100,elapsed/duration()*100)+'%');
      }
      if(visible&&(sieveActive()||inletActive())){
        const rate=sieveActive()?Number(sieveRunning()):inletOpening;
        sieveTime+=rate*delta*(playing?speed:1)/1000;
        if(sieveActive())showSieve();
      }
      if(anchorActive()&&playing&&visible)showAnchor(Math.min(1,elapsed/anchor.runMs));
      if(filmActive()&&playing&&visible)showFilm(Math.min(1,elapsed/film.runMs));
      if(clothActive()&&playing&&visible)showCloth(Math.min(1,elapsed/cloth.runMs));
      if(bedActive()&&playing&&visible)showBed(Math.min(1,elapsed/bedModel.runMs));
      if(bankActive()&&playing&&visible)showBank(Math.min(1,elapsed/banks.runMs));
      if(stakingActive()&&playing&&visible)updateLayoutPhase(Math.min(1,elapsed/staking.runMs));
      if(pelletActive()&&playing&&visible)showPellets();
      if(hopperActive()&&playing&&visible)showHopper();
      if(seineActive()&&playing&&visible)showSeine(Math.min(1,elapsed/seine.runMs));
      if(weighActive()&&playing&&visible)showWeight();
      if(releaseActive()&&playing&&visible)showRelease();
      if(bagActive()&&playing&&visible)showBag(elapsed*bagMinutes/bagRunMs);
      if(sampleActive()&&visible&&!get('practice-dialog')?.open)runSample(delta);
      if(staffActive()&&visible){
        if(staffTrial!==null)staffTrial=Math.min(staffSeconds,staffTrial+delta/1000);
        if(playing||staffTrial!==null){
          const next=staffWave(staffTrial??elapsed/1000);
          if(next!==staffDepth){staffDepth=next;dirty=true;}
          if(staffTrial===staffSeconds)staffTrial=null;
        }
        showStaff();
      }
      if(drainActive()&&visible){
        if(playing&&!drainManual){
          drainOpening=Math.min(1,Math.max(0,(elapsed-1100)/650),Math.max(0,(6300-elapsed)/650));
        }
        const sill=window.AoLabModels.xa.sillCm,head=drainDepth-sill;
        if(head>0&&drainOpening>0&&(playing||drainManual)){
          // Time-compressed gravity drainage. Pressure head decreases as the pond empties.
          drainDepth=Math.max(sill,drainDepth-.0019*Math.sqrt(head)*drainOpening*delta*(playing?speed:1));
          dirty=true;
        }
        showDrain();
      }
      if(inletActive()&&visible){
        if(!inletManual&&playing)inletOpening=Math.min(1,elapsed/900);
        if(inletDepth>=state.level){inletDepth=state.level;inletOpening=0;}
        else if(playing||inletManual){
          // Accelerated teaching scenario; no assumption about pump head or pond area.
          inletDepth=Math.min(state.level,inletDepth+state.level*inletOpening*delta*(playing?speed:1)/8000);
          if(inletDepth>=state.level)inletOpening=0;
        }
        const stamp=[Math.round(inletOpening*90),Math.floor(inletDepth),state.level].join('/');
        if(stamp!==get('inlet-test').dataset.reading){
          get('inlet-test').dataset.reading=stamp;showInlet();dirty=true;
        }
      }
      const liveAerator=course&&stage>=6;
      if(visible&&(liveAerator||stationDemo)&&now-lastWaterUpdate>=300){
        const air=aeration();
        const transient=Math.abs(air.fraction-Number(air.on))>.001;
        if((stage===6&&selected===2)||transient)updateLab();
        lastWaterUpdate=now;
      }
      if(objectRunning){setPhase(Math.min(1,(now-phaseTime)/objectRunMs));if(objectPhase>=1)setObjectPlay(false);}
      if(harvestActive()&&visible)showHarvest();
      if(batchActive()&&lastBatchCenter){
        if(playing&&visible)showBatch();
        const next=batchView(currentBatch()),shift=next.map((v,i)=>v-lastBatchCenter[i]);
        if(shift.some(d=>Math.abs(d)>.0001)){camera.translate(shift);lastBatchCenter=next;}
      }
      if(trackedFish&&seineActive()){
        const point=schoolPoint(),delta=point.map((n,i)=>n-trackedFish[i]);
        if(delta.some(n=>Math.abs(n)>1e-6)){camera.translate(delta);trackedFish=point;}
      }
      if(camera.tick(now))dirty=true;
      const moving=camera.moving;
      if(moving!==wasMoving){dirty=true;wasMoving=moving;}
      const animate=page==='object'?objectRunning:course?(playing||sieveRunning()||(inletActive()&&inletOpening>0&&!reduced.matches)||Boolean(feedRun)||(!reduced.matches&&liveAerator&&aeration().on)):!reduced.matches&&!inspected;
      if(visible&&(dirty||(animate&&now-last>55))){
        if(page==='object')body.classList.toggle('viewer-near',camera.view.zoom>1.2);
        if(course){
          body.style.setProperty('--bearing',(camera.view.angle-.63)+'rad');
          body.classList.toggle('camera-near',camera.view.zoom>1.5);
        }
        drawnTime=inspected?.time??(page==='object'?objectPhase*5:course?(reduced.matches?1.3:sceneTime):(reduced.matches?1.3:now/1000));
        const opts=renderOpts();
        render({...opts,moving},drawnTime);
        if(augerActive()){
          const mechanism=window.AoLabModels.vit,p=opts.feedPhase<0?1:Math.min(1,opts.feedPhase);
          const cutaway=window.PondScene.mount(get('auger-motion'));
          cutaway({object:'vit',p,angle:mechanism.homeAngle,pitch:mechanism.homePitch,zoom:1.37},0);
          augerTime.disabled=Boolean(feedRun);augerTime.value=Math.round(p*1000);
          get('auger-progress').value=Math.round(p*100)+'%';
        }
        syncAnnotation();dirty=false;last=now;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const thumbObserver=new ResizeObserver(entries=>{
    for(const {target} of entries)if(target.clientWidth>0){
      const specimen=target.classList.contains('specimen'), probe=window.AoLabModels?.[target.dataset.model];
      window.PondScene.mount(target)({object:target.dataset.model,p:probe?(probe.thumbnailPhase??1):.9,angle:probe?.homeAngle??(specimen?.18:.64),valveOpening:probe?.slideGate?0:1,zoom:probe?1:specimen?1.28:1.30,pond:body.dataset.pond,icon:Boolean(target.closest('.chapter-card')),specimen,fish:target.dataset.fish||body.dataset.fish},specimen?0:1.7);
    }
  });
  for(const thumb of all('.mini'))thumbObserver.observe(thumb);
  function normal(s){return s.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d');}
  function filter(){
    const term=normal(get('search').value.trim()),cat=get('category').value;
    let count=0;
    for(const card of all('.obj-card')){
      card.hidden=!(normal(card.dataset.search).includes(term)&&(!cat||card.dataset.cat===cat));
      if(!card.hidden)count++;
    }
    get('result-count').textContent=count+' đối tượng';get('empty').hidden=count>0;
  }
  get('search')?.addEventListener('input',filter);get('category')?.addEventListener('change',filter);
  
  updateLab();updateLinks();
})();
