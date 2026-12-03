// =====================================================================
// 연애 시뮬레이션 레이어 (임시 수치 전부) — 13명 동등 · 숨은 호감 · 돈이 유일한 자유
// 하루 3명 방문(W 장면) · 저녁 13명 목록(O 장면/일반 외출, 돈 가감) · 문자/전화 · 엔딩
// =====================================================================
const LV_D=/*LV_DATA*/null;
const LV_A=/*LV_ASSETS*/null;
window.CUTS=window.CUTS||{};
const LV=(function(){
const SC=LV_D.scenes;
const PEOPLE=[['JW','지우','customer_01'],['SA','서아','customer_02'],['HA','하은','customer_03'],['SE','세린','customer_04'],['DA','다온','customer_05'],['GE','가을','customer_06'],['CW','채원','customer_07'],['YN','유나','customer_09'],['YR','예린','customer_10'],['NR','나리','customer_11'],['ES','은솔','customer_12'],['HR','하린','customer_13'],['SY','소율','customer_15']];
const PK=PEOPLE.map(p=>p[0]),PN={},PC={};PEOPLE.forEach(p=>{PN[p[0]]=p[1];PC[p[0]]=p[2];});
const PAYER={HA:1,HR:1,YR:1};
const GEN_COST=20000,GEN_PAY=20000;
const MTITLE=['조교님','최조교님','선생님','선생님','민우 씨'];
const RENT=850000,RENT_DAYS=[32,62],isRent=d=>d>=32&&(d-32)%30===0,MARRY=['JW','YN','GE'],DAILY=40000,WEEKLY=200000,START_MONEY=150000,START_PT=3000;
const ST_MAX=100,ST_VISIT=15,ST_OUT=40,ST_ORD=[15,25,40],ST_FAINT_NEXT=50; // 체력 수치 전부 임시
const fmtW=n=>Math.round(n).toLocaleString('ko-KR')+'원';
const kOfCid=cid=>PK.find(k=>PC[k]===cid)||null;
const NAME2CID={};
CUSTOMERS.forEach(c=>{NAME2CID[c.name]=c.id;NAME2CID[c.name.slice(-2)]=c.id;});
function newL(){return {bond:{},seen:{},cuts:{},ph:0,slots:0,plan:[],rot:0,unpaid:0,hs:0,info:[],rent:{},tot:0,hs7:0,end:0,txd:{},sp:{},sta:ST_MAX,nextSta:ST_MAX,faintDay:0,wives:[],legal:'',wed:{},edDone:{},trueEnd:0,homeDay:{},sulk:{}};}
function fixL(l){if(!l.wives){l.wives=l.wife?[l.wife]:[];l.legal=l.wife||'';}if(!l.wed)l.wed={};if(!l.edDone)l.edDone={};if(!l.homeDay)l.homeDay={};if(!l.sulk)l.sulk={};if(l.sta==null)l.sta=ST_MAX;if(l.nextSta==null)l.nextSta=ST_MAX;if(l.faintDay==null)l.faintDay=0;l.wives.forEach(k=>{if(!l.wed[k])l.wed[k]=G.day;if(!l.edDone[k])l.edDone[k]=1;});return l;}
function L(){if(!G.L||!G.L.bond){G.L=newL();G.money=START_MONEY;G.pt=START_PT;save();}return fixL(G.L);}
const isWife=k=>L().wives.indexOf(k)>=0;
function paintSta(){const l=G.L;if(!l||l.sta==null)return;const p=Math.max(0,Math.min(100,l.sta/ST_MAX*100));for(const id of ['mStF','hStF','mapStF']){const e=document.getElementById(id);if(e){e.style.width=p+'%';e.parentNode.classList.toggle('low',p<30);}}}
function useSta(n){const l=L();l.sta=Math.max(0,l.sta-n);save();paintSta();}
const week=()=>Math.floor((G.day-1)/7)+1;
const wdi=()=>(G.day-1)%7;
function addBond(k,v){if(!k)return;const l=L();l.bond[k]=Math.max(0,(l.bond[k]||0)+v);}
const wSeen=k=>['W1','W2','W3','W4'].filter(n=>L().seen[k+'-'+n]).length;
function body(k){return dvStage(PC[k]);}
// ---------- 장면 조건 ----------
function isDue(id){
  const s=SC[id],l=L();if(!s||l.seen[id])return false;const m=s.meta;
  if(G.day<(m.minDay||0))return false;
  if(body(m.key)<(m.minBody||0)&&G.day<(m.minDay||0)+25)return false;
  return (m.req||[]).every(r=>l.seen[r]);
}
function nextW(k){for(const n of ['W1','W2','W3','W4']){const id=k+'-'+n;if(L().seen[id])continue;return isDue(id)?SC[id]:null;}return null;}
function dueO(k){for(const n of ['O1','O2']){const id=k+'-'+n;if(L().seen[id])continue;return isDue(id)?SC[id]:null;}return null;}
function mk(tag,cls,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
const root=mk('div','lvroot');document.body.appendChild(root);
function ov(id){let e=document.getElementById(id);if(!e){e=mk('div','lvo');e.id=id;root.appendChild(e);}return e;}
function ovOn(id,on){const e=ov(id);e.classList.toggle('on',!!on);}
function portOf(who){if(who==='한서리')return PORT_SRC.seori_1||'';const cid=NAME2CID[who];if(cid){ensurePort(cid);return PORT_SRC[cid]||'';}return '';}
function cutKey(id){return id;}
function cutHTML(key){
  const src=window.CUTS[key];
  if(src)return '<img src="'+src+'" alt="">';
  return '<img class="lvcutf" data-k="'+key+'" src="cuts/'+key+'.png" alt="" onerror="this.replaceWith(Object.assign(document.createElement(\'div\'),{className:\'lvph\',innerHTML:\'<img src=&quot;'+LV_A.lock+'&quot;><span>컷 준비 중</span>\'}))">';
}
window.faintCut=function(cid,on){
  const o=ov('lvFaint');
  if(!on||!cid||!window.CUTS[cid+'_faint']){o.classList.remove('on');o.innerHTML='';return;}
  o.innerHTML='<img src="'+window.CUTS[cid+'_faint']+'" alt="">';
  setTimeout(()=>{if(M&&M.over)o.classList.add('on');},700);
};
let PL=null;
function play(lines,opt){
  opt=opt||{};
  return new Promise(resolve=>{
    const o=ov('lvScn');o.className='lvo on'+(opt.clear?' clear':'');
    o.innerHTML='<div class="lvbg"></div><img class="lvpt" alt=""><div class="lvcut"></div><div class="lvttl"></div><div class="lvbox"><div class="lvnm"></div><div class="lvtx"></div><i class="nx">▼</i></div><div class="lvch"></div>';
    const q=s=>o.querySelector(s),pt=q('.lvpt'),cutEl=q('.lvcut'),nm=q('.lvnm'),tx=q('.lvtx'),box=q('.lvbox'),ch=q('.lvch'),ttl=q('.lvttl');
    ttl.textContent=opt.clear?'':(opt.title||'');
    const queue=lines.slice();let cur=null,typing=false,timer=0,full='',pos=0,wait=null,lastPt='';
    function setPt(who){if(who&&who!=='한서리'&&!NAME2CID[who]){lastPt='';pt.classList.remove('on');return;}const s=portOf(who);if(s&&s!==lastPt){pt.src=s;lastPt=s;}const showP=!opt.clear||(who==='한서리'&&!lobCust);pt.classList.toggle('on',!!lastPt&&showP&&!cutEl.classList.contains('on'));}
    function typeIn(txt){full=txt;pos=0;typing=true;tx.textContent='';box.classList.remove('rdy');clearInterval(timer);try{csfx('pop');}catch(e){}
      timer=setInterval(()=>{pos++;tx.textContent=full.slice(0,pos);if(pos>=full.length){clearInterval(timer);typing=false;box.classList.add('rdy');}},24);}
    function done(){clearInterval(timer);o.classList.remove('on');PL=null;resolve();}
    function step(){
      if(!queue.length){done();return;}
      const l=queue.shift();
      if(l.t==='n'){box.classList.add('nar');nm.textContent='';setPt('');typeIn(l.txt);return;}
      if(l.t==='s'){box.classList.remove('nar');const pl=l.who==='민우';nm.textContent=l.who;nm.className='lvnm'+(pl?' p':'');if(!pl)setPt(l.who);typeIn(l.txt);return;}
      if(l.t==='c'){const key=l.key||opt.cut||cutKey(opt.sid||'');L().cuts[key]=1;save();cutEl.innerHTML=cutHTML(key);cutEl.classList.add('on');o.classList.add('hascut');pt.classList.remove('on');step();return;}
      if(l.t==='m'){step();return;}
      if(l.t==='q'){
        box.style.visibility='hidden';ch.innerHTML='';ch.classList.add('on');
        l.opts.forEach(op=>{const b=mk('button','lvbtn',op.label);b.onclick=e=>{e.stopPropagation();ch.classList.remove('on');box.style.visibility='';applyFx(op.fx,opt);
            if(op.lines&&op.lines.length)queue.unshift(...op.lines.map(x=>x));try{csfx('pop');}catch(e){}step();};ch.appendChild(b);});
        return;}
      step();
    }
    wait=()=>{if(ch.classList.contains('on'))return;if(typing){clearInterval(timer);tx.textContent=full;typing=false;box.classList.add('rdy');return;}step();};
    o.onclick=wait;PL={step};step();
  });
}
function applyFx(fx,opt){
  if(!fx)return;const h=opt&&opt.h;
  if(fx.bond&&h)addBond(h,fx.bond);
  save();
}
const splitWork=s=>{const a=s.lines;let i=a.findIndex(x=>x.t==='m');if(i<0)i=a.findIndex(x=>x.sw);if(i<0)return {pre:a.slice(),post:[]};
  return {pre:a.slice(0,i),post:a.slice(i)};};
function markSeen(id,k){
  const l=L();l.seen[id]=1;const s=SC[id];
  if(s&&s.meta){const m=s.meta;
    if(m.kind==='work')addBond(k,3);else if(m.kind==='out')addBond(k,5);
    if(m.kind==='out'&&m.money){G.money=Math.max(0,G.money+m.money);toast((m.money>0?'+':'−')+fmtW(Math.abs(m.money)));}
    (m.info||[]).forEach(t=>{if(l.info.indexOf(t)<0)l.info.push(t);});}
  save();refreshLobby&&refreshLobby();
}
async function playId(id,opt){const s=SC[id];if(!s)return;opt=Object.assign({sid:id,title:s.title},opt||{});await play(s.lines,opt);}
function planDay(){
  const l=L(),PKA=PK.filter(k=>!isWife(k)),off=(G.day*3)%PKA.length;
  const ord=PKA.map((_,i)=>PKA[(i+off)%PKA.length]);
  const want=ord.filter(k=>nextW(k)).map(k=>PC[k]),rest=ord.filter(k=>!nextW(k)).map(k=>PC[k]);
  l.plan=want.concat(rest).slice(0,3);save();
}
window.todayCust=function(){const l=L();if(!l.plan||l.plan.length<3)planDay();const id=l.plan[Math.min(G.served,l.plan.length-1)];return CUSTOMERS.find(c=>c.id===id)||CUSTOMERS[0];};
async function dayStart(){
  const l=L();l.ph=1;l.txd={};l.slots=0;l.sta=l.nextSta||ST_MAX;l.nextSta=ST_MAX;l.faintDay=0;planDay();save();
  show('main');$('lobp').className='';refreshLobby();paintClock();
  const wd=wdi();
  if(G.day===1){await wipeIn('main',W/2,H*0.5);await playId('HS-01',{clear:1,h:null});}
  else{await wipeIn('main',W/2,H*0.5);}
  toast(G.day+'일차 · '+dateStr());
  if(isRent(G.day)&&!l.rent[G.day]){l.rent[G.day]=1;
    if(G.money>=RENT){G.money-=RENT;toast('월세 '+fmtW(RENT)+' 납부');}else{l.unpaid++;toast('월세 '+fmtW(RENT)+' — 돈이 모자라 미납 ('+fmtW(G.money)+' 지불)');G.money=0;}save();refreshLobby();}
  if(wd<5)await textCard('am');
}
function textCands(){const l=L();return PK.filter(k=>l.seen[k+'-W1']);}
async function textCard(kind){
  const l=L();const cands=textCands();if(!cands.length)return;
  const k=cands[(G.day*(kind==='am'?1:3)+(kind==='am'?0:2))%cands.length];if(l.txd[k+kind])return;l.txd[k+kind]=1;
  const pool=(LV_D.pools[k]||[]).filter(x=>x.k===kind);if(!pool.length)return;
  const t=pick(pool).txt;
  await new Promise(res=>{
    const o=ov('lvTx');o.className='lvo on lvtxo';
    o.innerHTML='<div class="lvtxc"><img src="'+LV_A.msg+'" alt=""><b>'+PN[k]+'</b><span class="when">'+(kind==='am'?'아침':'밤')+' 문자</span><p>'+t.replace(/</g,'&lt;')+'</p><div class="r"><button class="lvbtn" id="lvTxR">답장하기</button><button class="lvbtn sub" id="lvTxN">넘기기</button></div></div>';
    $('lvTxR').onclick=()=>{addBond(k,1);save();o.classList.remove('on');res();};
    $('lvTxN').onclick=()=>{o.classList.remove('on');res();};
  });
}
const OPEN2={'차분':['오늘도 잘 부탁드려요, {t}.','정해진 시간에 맞춰 왔어요, {t}.'],'수줍':['저.. {t}.. 오늘도 와 버렸어요..','아, 안녕하세요.. {t}..'],'씩씩':['{t}! 오늘도 힘차게 받을게요!','{t}, 안녕하세요! 준비 끝났어요!'],'도도':['{t}, 오늘도 제 몸을 맡길게요.','{t}, 약속한 시간이에요. 시작하세요.']};
const OPEN_T2=[['아직 모든 게 낯설지만 맡길게요.','처음이라 조금 떨려요.'],['조금은 몸이 익숙해졌어요.','오늘은 어디를 살피실지 궁금해요.'],['어제부터 몸이 달아올라 있었어요.','이 시간만 기다렸어요.'],['오늘도 이 몸 마음껏 쓰세요.','저는 이미 {t}의 것이라 생각해요.']];
const END_S2={faint:['죄송해요.. 도중에 정신을 놓아 버렸어요..','기절해 버렸어요.. 면목이 없어요..'],many:['몇 번을 가 버렸는지 모르겠어요..','다리에 힘이 풀려서 서 있기도 힘들어요.'],cum:['뜨거운 것을 받았어요.. 아직도 느껴져요..','안쪽까지 가득해요..'],none:['오늘은 끝까지 가지 못했어요.. 다음엔 더 잘 받을게요.'],norm:['오늘도 많이 배웠어요.','몸이 아직도 떨리고 있어요..']};
const END_T2={'차분':['다음에도 뵐게요.'],'수줍':['.. 다음에도.. 올게요..'],'씩씩':['다음에도 열심히 받을게요!'],'도도':['다음에도 제 몸을 맡기러 올게요.']};
function titleFor(c){const k=kOfCid(c.id);return k?MTITLE[Math.min(4,wSeen(k))]:'조교님';}
window.callName=function(c){const k=kOfCid(c.id);if(k)return c.name+' 씨';const st=dvStage(c.id);if(st>=2&&Math.random()<(st>=3?0.85:0.6))return pick(LEWD);return vocative(c.name);};
window.arrivalLines=function(c){
  const st=dvStage(c.id),t=titleFor(c),first=pick(OPEN2[c.tr]).replace('{t}',t),tail=Math.random()<0.75?'\n'+pick(OPEN_T2[st]).replace('{t}',t):'';
  return [{who:'c',name:c.name,txt:first+tail},{who:'p',name:'조교',txt:pick(P_ARR[st]).replace('{c}',callName(c))}];
};
window.endingLines=function(c,rec){
  let sit;if(rec.faint)sit=pick(END_S2.faint);else{const pool=[];if(rec.clim>=3)pool.push('many');if(rec.cum>0)pool.push('cum');if(rec.clim===0)pool.length=0,pool.push('none');if(!pool.length)pool.push('norm');sit=pick(END_S2[pool[(Math.random()*pool.length)|0]]);}
  const pk=rec.faint?'faint':(rec.clim>=3)?'good':rec.clim===0?'low':'norm';
  return [{who:'c',name:c.name,txt:'수고하셨어요, '+titleFor(c)+'.\n'+sit+' '+pick(END_T2[c.tr])},{who:'p',name:'조교',txt:pick(P_END[pk]).replace('{c}',callName(c))}];
};
const toTalk=ls=>ls.map(l=>l.t==='n'?{who:'c',name:'',txt:l.txt}:{who:l.who==='민우'?'p':'c',name:l.who,txt:l.txt});
async function runSession(c){
  startSession();M.t=0;const done=waitSession();await wipeToStage(W*0.84,H*0.78);return await done;
}
window.oneVisit=async function(){
  useSta(ST_VISIT);
  const c=todayCust();CUR=c;lobCust=null;ensureBody(c.id);ensurePort(c.id);refreshLobby();
  await clockTo(Math.max(SLOTS[G.served],Math.ceil((G.clock+15)/10)*10),1100);
  lobCust=c;refreshLobby();lobShow(c.id);csfx('pop');await sleep(800);
  const k=kOfCid(c.id);const sc=k?nextW(k):null;
  const parts=sc?splitWork(sc):null;
  if(parts&&parts.pre.length)await play(parts.pre,{clear:1,sid:sc.id,h:k,title:''});else await talk(arrivalLines(c));
  const rec=await runSession(c);
  refreshLobby();lobShow(c.id,true);await wipeIn('main',W*0.16,H*0.22);
  await spCheck(c);
  if(parts&&parts.post.length)await play(parts.post,{clear:1,sid:sc.id,h:k});else if(!sc)await talk(endingLines(c,rec));
  if(sc)markSeen(sc.id,k);
  L().tot+=rec.clim||0;save();
  await lobHide();lobCust=null;refreshLobby();
  if(k)await endCheck(k);
};
async function afterWork(){
  const l=L(),wd=wdi(),wk=week();
  G.money+=DAILY;
  let extra='';
  if(wd===4){const avg=G.today.reduce((a,r)=>a+(r.clim||0),0);const bonus=Math.min(100000,avg*8000);G.money+=WEEKLY+bonus;extra='주급 '+fmtW(WEEKLY)+(bonus?' · 보너스 '+fmtW(bonus):'');}
  toast('일급 +'+fmtW(DAILY)+(extra?' · '+extra:''));save();refreshLobby();
  await wipeIn('main',W/2,H*0.6);
  if(wk>=2&&wd===0&&(wk-2)%4===0){l.hs++;await playId('HS-04',{clear:1});}
  else if(wd===4){await playId('HS-03',{clear:1});}
  else{const s=SC['HS-02'];const v=s.lines.filter(x=>x.t==='s');await play([pick(v)],{clear:1,title:'퇴근'});}
  if(wk>=9&&G.money<200000&&!l.hs7){l.hs7=1;l.hs++;await playId('HS-07',{clear:1});}
  save();
}
function slotLabel(){const wd=wdi();if(wd<5)return '평일 저녁';if(wd===5)return '토요일';return '일요일';}
function homePending(){const l=L();return l.wives.filter(k=>l.homeDay[k]!==G.day).length;}
function canAct(opt){const l=L();if(l.faintDay===G.day)return false;return (!(opt&&opt.noOut)&&l.sta>=ST_OUT)||homePending()>0;}
async function hub(opt){
  const l=L();l.ph=2;save();
  while(canAct(opt)){
    const act=await mapScreen(opt);
    if(act==='home')break;
    save();
  }
  ovOn('lvMap',false);
}
function outCost(k){const od=dueO(k);if(od)return -od.meta.money;return PAYER[k]?-GEN_PAY:GEN_COST;}
function mapScreen(opt){
  return new Promise(resolve=>{
    const l=L(),o=ov('lvMap');o.className='lvo on lvmap';
    function row(k){const c=outCost(k),can=c<=G.money&&l.sta>=ST_OUT&&!(opt&&opt.noOut);
      return '<button class="lvrow" data-k="'+k+'" '+(can?'':'disabled')+'><b>'+PN[k]+'</b><em>'+(c>0?'−'+fmtW(c):'+'+fmtW(-c))+' · 체력 −'+ST_OUT+'</em></button>';}
    function paint(){
      o.innerHTML='<div class="mtop"><div><b>'+dateStr()+'</b><span>'+slotLabel()+'</span><div class="stg wide"><i id="mapStF"></i></div></div><div class="mp"><span>'+fmtW(G.money)+'</span><span>'+fmt(G.pt||0)+'</span></div></div>'
       +'<div class="mlist">'+PK.filter(k=>!isWife(k)).map(row).join('')+'</div>'
       +'<div class="mbar"><button class="lvbtn sub" data-k="home">하루 마치기</button>'+(l.wives.length?'<button class="lvbtn sub" data-k="house" '+(homePending()?'':'disabled')+'>집'+(homePending()?' ('+homePending()+')':'')+'</button>':'')+'<button class="lvbtn sub" data-k="CT">대표실</button><button class="lvbtn sub" data-k="gal">갤러리</button><button class="lvbtn sub" data-k="memo">수첩</button></div>';
      o.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>pick_(b.dataset.k));paintSta();
    }
    async function pick_(k){
      csfx('click');
      if(k==='home'){resolve('home');return;}
      if(k==='house'){o.classList.remove('on');await homeVisit();o.classList.add('on');resolve('used');return;}
      if(k==='gal'){await gallery();paint();return;}
      if(k==='memo'){await notebook();paint();return;}
      if(k==='CT'){o.classList.remove('on');await ceo();o.classList.add('on');paint();return;}
      o.classList.remove('on');await outing(k);o.classList.add('on');resolve('used');
    }
    paint();
  });
}
async function outing(k){
  const l=L(),od=dueO(k);useSta(ST_OUT);G.clock=1140;paintClock&&paintClock();
  if(od){await playId(od.id,{h:k,clear:0});markSeen(od.id,k);}
  else{
    const pay=!!PAYER[k],pool=(LV_D.pools[k]||[]);
    const lines=[{t:'n',txt:'민우는 '+PN[k]+'와 저녁 시간을 보냈다.'}];
    [pool[(Math.random()*pool.length)|0],pool[(Math.random()*pool.length)|0]].filter(Boolean).forEach(p=>lines.push({t:'s',who:PN[k],txt:p.txt}));
    await play(lines,{h:k,title:PN[k]});
    G.money=Math.max(0,G.money+(pay?GEN_PAY:-GEN_COST));toast((pay?'+':'−')+fmtW(pay?GEN_PAY:GEN_COST));addBond(k,1);
  }
  save();refreshLobby();
  await endCheck(k);
}
async function ceo(){
  await shopVisit();
}
async function notebook(){
  return new Promise(res=>{
    const l=L(),o=ov('lvSheet');o.className='lvo on lvsheet';
    o.innerHTML='<div class="shbox mart"><div class="shi"><b>수첩</b><small>들은 소문 (진짜일 수도, 아닐 수도)</small>'+(l.info.length?l.info.map(x=>'<p class="inf">'+x.replace(/</g,'&lt;')+'</p>').join(''):'<small>아직 적어 둔 소문이 없어요.</small>')+'<button class="lvbtn sub" id="nbX">닫기</button></div></div>';
    $('nbX').onclick=()=>{o.classList.remove('on');res();};
  });
}
const GAL=[];(function(){const seen={};PK.forEach(k=>{Object.keys(SC).filter(i=>SC[i].meta&&SC[i].meta.key===k).forEach(i=>SC[i].lines.forEach(x=>{if(x.t==='c'&&!seen[x.key]){seen[x.key]=1;GAL.push({k:x.key,t:PN[k]+' '+(GAL.filter(g=>g.t.indexOf(PN[k])===0).length+1)});}}));});})();
async function gallery(){
  return new Promise(res=>{
    const l=L(),o=ov('lvSheet');o.className='lvo on lvsheet';
    o.innerHTML='<div class="shbox gal"><b>갤러리</b><div class="gr">'+GAL.map(g=>'<div class="gt">'+(l.cuts[g.k]?cutHTML(g.k):'<img src="'+LV_A.lock+'" alt="">')+'<span>'+(l.cuts[g.k]?g.t:'???')+'</span></div>').join('')+'</div>'+spGrid()+'<button class="lvbtn sub" id="glX">닫기</button></div>';
    o.querySelectorAll('[data-sp]').forEach(b=>b.onclick=async()=>{await spView(b.dataset.sp);});
    $('glX').onclick=()=>{o.classList.remove('on');res();};
  });
}
// ---------- 스페셜 CG (만렙 해금) ----------
function spMax(cid){return ['mouth','chest','pussy','butt','anus'].every(p=>dvLv(cid,p)>=3);}
function spGrid(){
  const l=L();l.sp=l.sp||{};const ids=Object.keys(window.SPCG||{});if(!ids.length)return'';
  return '<b style="display:block;margin-top:6px">스페셜</b><div class="gr">'+ids.map(id=>{
    const c=CUSTOMERS.find(x=>x.id===id),ok=!!l.sp[id];
    return '<div class="gt"'+(ok?' data-sp="'+id+'"':'')+'>'+(ok?'<img src="'+window.SPCG[id]+'" alt="">':'<img src="'+LV_A.lock+'" alt="">')+'<span>'+(ok?(c?c.name:id):'???')+'</span></div>';
  }).join('')+'</div>';
}
async function spCheck(c){
  const l=L();l.sp=l.sp||{};
  if(!c||!window.SPCG||!window.SPCG[c.id]||l.sp[c.id]||!spMax(c.id))return;
  l.sp[c.id]=1;save();
  await play([{t:'n',txt:'다섯 군데 모두, 더 이상 길들일 곳이 남지 않았다.'},{t:'n',txt:'…그녀가 처음으로, 눈을 피하지 않았다.'}],{clear:1,title:'만렙'});
  await spView(c.id);
}
function spView(id){
  return new Promise(res=>{
    const src=window.SPCG&&window.SPCG[id];if(!src){res();return;}
    const o=ov('lvSp');o.className='lvo on lvsp';
    o.innerHTML='<div class="spf"></div><div class="sps"><div class="spb"><img class="spi" src="'+src+'" alt=""></div><div class="spflush"></div><div class="spsteam"></div><div class="spdrops"></div></div><div class="spx">닫기</div>';
    const dr=o.querySelector('.spdrops'),st=o.querySelector('.spsteam');let alive=true;
    function drop(){if(!alive)return;const d=document.createElement('i');d.style.left=(30+Math.random()*40)+'%';d.style.top=(12+Math.random()*30)+'%';d.style.animationDuration=(1.8+Math.random()*1.6)+'s';dr.appendChild(d);setTimeout(()=>d.remove(),3600);setTimeout(drop,350+Math.random()*700);}
    function puff(){if(!alive)return;const d=document.createElement('i');d.style.left=(20+Math.random()*60)+'%';d.style.animationDuration=(3+Math.random()*2)+'s';st.appendChild(d);setTimeout(()=>d.remove(),5200);setTimeout(puff,600+Math.random()*900);}
    drop();puff();try{csfx('pop');}catch(e){}
    o.querySelector('.spx').onclick=()=>{alive=false;o.classList.remove('on');o.innerHTML='';res();};
  });
}
async function phoneCall(){
  const l=L();const c=textCands();if(!c.length)return;
  await new Promise(res=>{
    const o=ov('lvTx');o.className='lvo on lvtxo';
    o.innerHTML='<div class="lvtxc"><img src="'+LV_A.phone+'" alt=""><b>토요일 아침 전화</b><span class="when">누구의 전화를 받을까</span><div class="r col scr">'+c.map(k=>'<button class="lvbtn" data-h="'+k+'">'+PN[k]+'</button>').join('')+'<button class="lvbtn sub" data-h="">받지 않는다</button></div></div>';
    o.querySelectorAll('[data-h]').forEach(b=>b.onclick=async()=>{o.classList.remove('on');const k=b.dataset.h;
      if(k){const pool=(LV_D.pools[k]||[]).filter(x=>x.k==='am');
        await play([{t:'n',txt:PN[k]+'의 전화가 걸려 왔다.'},{t:'s',who:PN[k],txt:pick(pool).txt}],{clear:1,h:k,title:'전화'});addBond(k,2);}
      save();res();});
  });
}
async function nightEnd(){
  const l=L();if(wdi()<5)await textCard('pm');
  G.day++;G.served=0;G.today=[];G.cumLeft=MAX_CUM;G.clock=DAYSTART;G.settled=0;l.ph=0;l.plan=[];l.slots=0;save();
}
// ---------- 엔딩 (임시: 한 사람의 사건 6개 W1~W4·O1·O2를 모두 보면 그 사람의 엔딩) ----------
const EV_ALL=['W1','W2','W3','W4','O1','O2'];
const lastDone=k=>EV_ALL.every(n=>L().seen[k+'-'+n]);
function replan(){const l=L(),served=(l.plan||[]).slice(0,G.served);planDay();const rest=l.plan.filter(id=>served.indexOf(id)<0);l.plan=served.concat(rest).slice(0,3);save();}
const TRUE_LINES=[ // 진엔딩 대사 전부 임시
  {t:'n',txt:'세 번째 결혼사진이 거실 벽에 걸린 날, 현관 신발장은 더 이상 닫히지 않게 되었다.'},
  {t:'s',who:'지우',txt:'민우 씨, 오늘은 제가 제일 먼저 일어났어요. 아침은 이미 한 번 태웠고요.'},
  {t:'s',who:'유나',txt:'탄 건 저 주세요. 민우 씨는 제가 새로 구운 걸로 드릴게요.'},
  {t:'s',who:'가을',txt:'둘 다 비켜. 오늘 당번은 나야.'},
  {t:'n',txt:'식탁은 네 사람이 앉기에 조금 좁았다. 아무도 부끄러워하지 않았고, 아무도 불평하지 않았다.'},
  {t:'c',key:'ED-TRUE'},
  {t:'s',who:'민우',txt:'…수고들 하셨습니다.'},
  {t:'s',who:'지우',txt:'수고하셨습니다!!'},
  {t:'n',txt:'센터는 내일도 문을 열고, 집의 저녁은 계속된다.'}];
async function endingFor(k){
  const l=L(),s=SC['ED-'+k];if(!s||l.edDone[k])return;
  l.edDone[k]=1;const marry=MARRY.indexOf(k)>=0;
  if(marry){l.wives.push(k);l.wed[k]=G.day;if(!l.legal)l.legal=k;replan();}
  save();
  await wipeIn('main',W/2,H*0.5);
  await play(s.lines,{sid:'ED-'+k,title:s.title||'',clear:0});
  if(marry&&MARRY.every(m=>l.wives.indexOf(m)>=0)&&!l.trueEnd){
    l.trueEnd=1;save();await wipeIn('main',W/2,H*0.5);
    await play(TRUE_LINES,{sid:'ED-TRUE',title:'진엔딩',clear:0});
  }
  save();refreshLobby&&refreshLobby();
}
async function endCheck(k){if(!k||L().edDone[k]||!lastDone(k))return;await endingFor(k);}

// ---------- 집: 아내의 주문 (대사·수치 전부 임시) ----------
const PARTF={mouth:'f',chest:'f',pussy:'f',butt:'b',anus:'b'};
const DOTS={f:[['mouth',.5,.082],['chest',.405,.205],['chest',.595,.205],['pussy',.5,.455]],b:[['butt',.31,.41],['butt',.69,.41],['anus',.5,.475]]};
const ORD=[
 {mouth:['{t}.. 오늘따라 입이 심심하네요.. 아무 말 안 하셔도 돼요..','자꾸 입술이 마르네요.. 누가 좀 적셔 주면 좋겠다..'],
  chest:['{t}.. 어깨가 결려서요.. 이 아래쪽이 좀 무거운 것 같기도 하고..','브래지어가 좀 답답하네요.. 아, 혼잣말이에요.'],
  pussy:['{t}.. 아랫배가 따뜻해요.. 왜 이럴까요.. 손 좀 얹어 봐 주실래요?','거기가.. 자꾸 신경 쓰여서.. 그냥 그렇다고요..'],
  butt:['{t}.. 요즘 뒤쪽이 좀 허전한 것 같아요.. 의자가 딱딱해서일까요..','엉덩이가 뻐근한데.. 누가 두들겨 주면 풀릴 것 같아요..'],
  anus:['{t}.. 오늘은 평소에 안 가던 쪽이 궁금하네요.. 아니, 그냥요..','저기.. 뒤쪽.. 아니에요, 아니에요.. 아무 말도 안 했어요..']},
 {mouth:['{t}, 오늘은 입으로 해 주세요. 천천히, 숨이 찰 때까지요.','오늘은 제 입을 써 주셨으면 해요. 하나도 남기지 말고요.'],
  chest:['{t}, 오늘은 가슴만 집중해서 해 주세요. 빨개질 때까지요.','가슴을 오늘은 제대로 괴롭혀 주세요. 부탁이에요.'],
  pussy:['{t}, 오늘은 앞쪽을 해 주세요. 한 번으로는 안 끝나게요.','아래쪽을 오늘은 쉬지 않고 만져 주세요. 약속이에요.'],
  butt:['{t}, 오늘은 엉덩이를 때려 주세요. 자국이 남을 만큼 세게요.','엉덩이를 오늘은 실컷 혼내 주세요. 말대꾸해도 봐주지 마세요.'],
  anus:['{t}, 오늘은 뒤쪽으로 해 주세요. 천천히, 하지만 끝까지요.','오늘은 뒷구멍을 길들여 주세요. 제가 울어도 계속해서요.']},
 {mouth:['{t}! 오늘은 목 안쪽까지 쓰세요. 눈물이 나도 멈추지 마세요!','입 다물게 하지 마세요! 숨 막힐 때까지 계속요!'],
  chest:['{t}! 가슴이 터질 때까지 쥐고 비틀어 주세요. 비명이 나도 놓지 마세요!','오늘은 가슴을 멍들 때까지요! 제가 그만하라고 해도 하지 마세요!'],
  pussy:['{t}! 다리가 풀릴 때까지 안 놔 주셔야 해요. 몇 번을 가도 멈추지 말아요!','오늘은 기절할 때까지 해 주세요! 저는 괜찮으니까요!'],
  butt:['{t}! 엉덩이가 보라색이 될 때까지요. 제가 그만하라고 해도 하지 마세요!','오늘은 손바닥이 아플 때까지 때려 주세요! 먼저 지치시면 안 돼요!'],
  anus:['{t}! 뒤쪽을 오늘은 끝까지 열어 주세요. 제가 도망가려 해도 붙잡고 계속요!','오늘은 뒤로만요! 제가 울며 빌어도 못 들은 척하세요!']}];
const HM_DURING=['아.. 거기예요..','좀 더요.. 그렇게..','계속.. 멈추지 마세요..','숨이 차요.. 그래도요..','네.. 거기.. 거기요..'];
const HM_FULL=['…감사해요, {t}. 정말 끝까지 해 주셨네요.','다 해 주셨어요.. 오늘은 푹 잘 수 있겠어요..','역시 {t}예요.. 약속 지켜 주셔서 고마워요.'];
const HM_HALF=['반만이어도 고마워요. 나머지는 내일 부탁할게요.','아쉽지만.. 체력도 생각하셔야죠. 다음엔 끝까지요?','절반이면 충분히 행복해요.. 정말로요.'];
const HM_REF=['…네, 알겠어요. 괜찮아요. 괜찮은데.. 조금 서운하네요.','그래요.. 오늘은 안 되는군요. 저녁은 제가 차릴게요.','알겠어요. 내일은 조금 더 세게 부탁드릴지도 몰라요.'];
const HM_T='민우 씨';
function homeTier(k){const l=L();return Math.min(2,Math.floor((G.day-(l.wed[k]||G.day))/10)+(l.sulk[k]||0));}
function wifeImg(k,face){return ((window.ATTN||{})[PC[k]+'_attn_'+(face==='f'?'front':'back')])||'';}
function homeFigs(o,active,face,part){
  const l=L(),ws=l.wives,n=ws.length,xs=n===1?[50]:n===2?[30,70]:[20,50,80],hh=n===1?100:n===2?94:88;
  const box=o.querySelector('#hFig');box.innerHTML='';
  ws.forEach((k,i)=>{
    const act=k===active,f=document.createElement('div');f.className='hf'+(act?' act':'');
    f.style.left=xs[i]+'%';f.style.height=(act?hh:hh*0.93)+'%';
    const im=document.createElement('img');im.src=wifeImg(k,act?face:'b');im.alt='';f.appendChild(im);
    if(act){
      DOTS[face].forEach(d=>{const b=document.createElement('button');b.className='hdot'+(d[0]===part?' tg':'');b.dataset.p=d[0];b.style.left=(d[1]*100)+'%';b.style.top=(d[2]*100)+'%';f.appendChild(b);});
      const g=document.createElement('div');g.className='hg';g.innerHTML='<i></i>';
      const ty=DOTS[face].find(d=>d[0]===part);g.style.top=((ty?ty[2]:0.3)+0.05)*100+'%';f.appendChild(g);
    }
    box.appendChild(f);});
}
function homeOrder(o,k){
  return new Promise(resolve=>{
    const l=L(),tier=homeTier(k),part=pick(CL_ORDER),face=PARTF[part],cost=ST_ORD[tier],half=Math.ceil(cost/2);
    const nm=o.querySelector('.hnm'),tx=o.querySelector('.htx'),bar=o.querySelector('#hBar'),fig=o.querySelector('#hFig');
    const say=t=>{nm.textContent=PN[k];tx.textContent=t.replace('{t}',HM_T);};
    homeFigs(o,k,face,part);say(pick(ORD[tier][part]));
    let phase='choose',need=0,prog=0,per=0,mode='';
    const gi=()=>fig.querySelector('.hg i');
    const nextBtn=label=>{bar.innerHTML='<button class="lvbtn" id="hNext">'+label+'</button>';bar.querySelector('#hNext').onclick=()=>{csfx('click');resolve('ok');};};
    function btn(txt,cls,fn){const b=document.createElement('button');b.className='lvbtn '+cls;b.innerHTML=txt;b.onclick=e=>{e.stopPropagation();csfx('click');fn();};bar.appendChild(b);}
    bar.innerHTML='';
    btn('다 들어주기<small>체력 −'+cost+(l.sta<cost?' · 기절 위험':'')+'</small>','',()=>start('full'));
    btn('반만<small>체력 −'+half+(l.sta<half?' · 기절 위험':'')+'</small>','sub',()=>start('half'));
    btn('거절','warn',refuse);
    function start(m){
      mode=m;phase='tap';need=m==='full'?10:5;prog=0;per=(m==='full'?cost:half)/need;
      bar.innerHTML='<span class="htip">빛나는 곳을 눌러 주세요 <b id="hProg">0/'+need+'</b></span>';
    }
    function refuse(){
      phase='done';l.homeDay[k]=G.day;l.sulk[k]=Math.min(1,(l.sulk[k]||0)+1);save();
      say(pick(HM_REF));nextBtn('다음');
    }
    function finish(){
      phase='done';l.homeDay[k]=G.day;l.sulk[k]=0;addBond(k,mode==='full'?2:1);l.sta=Math.round(l.sta);save();paintSta();
      say(pick(mode==='full'?HM_FULL:HM_HALF));nextBtn('다음');
    }
    async function faint(){
      phase='done';l.sta=0;l.faintDay=G.day;l.nextSta=ST_FAINT_NEXT;l.homeDay[k]=G.day;save();paintSta();
      o.classList.remove('on');
      await play([{t:'n',txt:'…눈앞이 하얘졌다.'},{t:'s',who:PN[k],txt:'민우 씨?! 민우 씨!!'},{t:'n',txt:'민우는 그 자리에서 풀썩 쓰러졌다. 다치지는 않았다.'},{t:'s',who:PN[k],txt:'…아, 또 기절하셨네요. 수고하셨습니다!!'},{t:'n',txt:'다음 날 아침, 민우는 아무 일 없었다는 듯 일어났다. 다만 체력은 절반밖에 차지 않았다.'}],{title:'기절'});
      o.classList.add('on');resolve('faint');
    }
    fig.onclick=e=>{
      const d=e.target.closest('.hdot');if(!d||phase!=='tap')return;
      if(d.dataset.p!==part){d.classList.remove('no');void d.offsetWidth;d.classList.add('no');return;}
      prog++;l.sta=Math.max(0,l.sta-per);paintSta();csfx('click');try{vib([30]);}catch(e){}
      const g=gi();if(g)g.style.width=Math.min(100,prog/need*100)+'%';
      const pe=bar.querySelector('#hProg');if(pe)pe.textContent=prog+'/'+need;
      d.classList.remove('hit');void d.offsetWidth;d.classList.add('hit');
      if(prog>=need){finish();return;}
      if(l.sta<=0.01){faint();return;}
      if(prog%3===0)say(pick(HM_DURING));
    };
  });
}
async function homeVisit(){
  const l=L(),todo=l.wives.filter(k=>l.homeDay[k]!==G.day);if(!todo.length)return;
  const o=ov('lvHome');o.className='lvo on lvhome';
  o.innerHTML='<div class="hbg"></div><div class="htop"><b>집</b><span class="hst">체력<div class="stg wide"><i id="hStF"></i></div></span></div><div class="hfig" id="hFig"></div><div class="hbox"><div class="hnm"></div><div class="htx"></div></div><div class="hbar" id="hBar"></div>';
  paintSta();
  for(const k of todo){const r=await homeOrder(o,k);if(r==='faint')break;}
  o.classList.remove('on');o.innerHTML='';save();refreshLobby&&refreshLobby();
}
window.gameLoop=async function(){
  for(;;){
    const l=L();
    const wd=wdi();
    if(l.ph===0)await dayStart();
    if(wd<5){
      if(l.ph===1){
        while(G.served<perDay())await oneVisit();
        await settlement();await afterWork();l.ph=2;save();
      }
      await hub();
    }else if(wd===5){
      if(l.ph===1){await phoneCall();l.ph=2;save();}
      await hub();
    }else{
      if(l.ph===1){toast('일요일 · 푹 쉬었다');l.ph=2;save();}
      if(l.wives.length)await hub({noOut:1});
    }
    await nightEnd();
    await wipeIn('main',W/2,H*0.5);
  }
};
window.LVafter=function(sum){};
// 상점(대표실) 한서리 대사
const HSL=SC['HS-05']?SC['HS-05'].lines.filter(x=>x.t==='s').map(x=>x.txt):[];
const TOOL_ORDER=['clamp','cane','wax','paddle','whip','dildo','vib','bat','bigtoy','blind'];
let pendLine=null;
return {L,fmtW,SC,play,playId,week,wdi,planDay,paintSta,useSta,homeVisit,endCheck,canAct,toolLine:id=>{const i=TOOL_ORDER.indexOf(id);pendLine=i>=0?HSL[i]||null:null;},takeLine:()=>{const x=pendLine;pendLine=null;return x;},hub,dayStart,afterWork,nightEnd,markSeen,spView,spCheck,phoneCall,textCard,cutKey,GAL};
})();
window.LV=LV;
// 취향 하트·직접 취향 대사 제거 (비슷하지만 조금씩 다른 반응만)
window.noteFound=function(){};
window.bigHeart=function(x,y){try{vib([120]);}catch(e){}};
window.tasteReact=function(part,act,lv,v,x,y){if((lv==='love'||lv==='like')&&M.t-M.sayT>2.2)say(pick(LINES.mid),1.1);};
Object.assign(LINES,{
  bland:['으음..','흐음..?','으응.. 그래요..'],
  low:['하읏..','으응..','흐..','아..'],
  mid:['아..읏','하.. 응..','그, 그게..'],
  high:['하아.. 하앗..!','아.. 으응..!','하아.. 하아..!'],
  like:['아.. 좋아요..','네.. 계속요..','음.. 그대로요..'],
  love:['하앙.. 너무 좋아요..!','아아.. 더요..!','하읏.. 이상해요..!'],
  clim:['아앗.. 가요..!','하아앗..!!','아아아.. 가 버려요..!']});
// 메모 → 수첩 (취향 표시 제거)
(function(){const o=window.memoOpen;window.memoOpen=function(){o();const l=LV.L();const h=document.getElementById('mmN');if(h)h.innerHTML=l.info.length?l.info.map(x=>'<p style="margin:4px 0">'+x.replace(/</g,'&lt;')+'</p>').join(''):'<span style="color:var(--mut)">아직 적어 둔 소문이 없어요.</span>';};})();
// 대표실 한서리 대사
(function(){
  const G1=['어서 와요, 조교님. 포인트 쓰러 오셨죠? 늙은 보지가 물건 챙겨 놨어요.','조교님, 오늘도 와 주셨네요. 장부보다 조교님 얼굴이 더 반가워요.'];
  const BUY=['고르는 눈이 날카로우시네요. 이 늙은 보지부터 써 보셔도 돼요.','좋은 물건이에요. 쓰이는 모습만 상상해도 숨이 가빠요.'];
  const SHORT=['포인트가 모자라요, 조교님. 계산도 못 하는 늙은 보지를 벌해 주세요.','포인트가 부족해요. 조금만 더 모아 오세요.'];
  const OWN=['이미 가지고 계세요.. 잊고 권한 이 늙은 보지를 혼내 주세요.'];
  const rep=(a,b)=>{a.length=0;b.forEach(x=>a.push(x));};
  rep(SH_GREET,G1);rep(SH_BUY,BUY);rep(SH_SHORT,SHORT);rep(SH_OWN,OWN);
})();
// ---------- 안드로이드 뒤로가기: 열린 창 닫기 (게임 종료 방지) ----------
(function(){
  function back(){
    const os=[...document.querySelectorAll('.lvo.on')].filter(e=>e.id!=='lvScn');
    for(let i=os.length-1;i>=0;i--){
      const c=[...os[i].querySelectorAll('button,.spx')].find(b=>/^(닫기|취소|돌아가기|나가기)$/.test((b.textContent||'').trim())&&!b.disabled);
      if(c){c.click();return;}
    }
  }
  function hook(){
    const C=window.Capacitor,A=C&&C.Plugins&&C.Plugins.App;
    if(A&&A.addListener){A.addListener('backButton',back);return true;}
    return false;
  }
  if(!hook()){let n=0;const t=setInterval(()=>{if(hook()||++n>20)clearInterval(t);},300);}
})();
