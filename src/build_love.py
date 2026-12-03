import json,re,sys
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
s=open(D+'game_in.html',encoding='utf-8').read()
def rep(old,new,cnt=1):
    global s
    assert s.count(old)>=1,('NOT FOUND',old[:80])
    if cnt==1: assert s.count(old)==1,('MULTI',s.count(old),old[:80])
    s=s.replace(old,new)
rep("const SAVE_VER=3;","const SAVE_VER=5;")
rep("if(t-(M._chT||0)>6000){M._chT=t;sndPlay('cheer',0.7);}","")
rep("sndPlay('cheer',0.45);","")

rep("+' G';","+' P';") if "const fmt=n=>Math.round(n).toLocaleString('ko-KR')+' G';" in s else None
rep("const OPCOST=2500;","const OPCOST=0;")
rep('<div class="pill">돈 <b id="mMoney">0</b></div>','<div class="pill">돈 <b id="mMoney">0</b></div><div class="pill">P <b id="mPt">0</b></div><div class="pill">체력<span class="stg"><i id="mStF"></i></span></div>')
rep(">내일로 가기<",">퇴근하기<");rep(">상점 방문<",">대표실<")
rep("$('mMoney').textContent=fmt(G.money);","$('mMoney').textContent=(window.LV?LV.fmtW(G.money):G.money);$('mPt').textContent=Math.round(G.pt||0);if(window.LV&&LV.paintSta)LV.paintSta();")
rep("const m=Math.min(1000,G.money);G.money-=m;","const m=Math.min(1000,G.pt||0);G.pt=(G.pt||0)-m;")
rep("G.money=Math.max(0,G.money+net);G.settled=1;save();","G.pt=(G.pt||0)+net;G.settled=1;save();")
rep("'<div class=\"ln\"><span>손님 보수 합계</span><b>'+fmt(sum)+'</b></div><div class=\"ln neg\"><span>운영비</span><b>− '+fmt(OPCOST)+'</b></div><div class=\"big2\"><span>총수입</span><b id=\"sNet\">0 G</b></div>'",
    "'<div class=\"ln\"><span>오늘 일급</span><b>'+LV.fmtW(40000)+'</b></div><div class=\"big2\"><span>획득 포인트</span><b id=\"sNet\">0 P</b></div>'")
rep("$('sMoney').textContent=fmt(G.money);","$('sMoney').textContent=fmt(G.pt||0);")
rep("const can=!state&&G.money>=price,","const can=!state&&(G.pt||0)>=price,")
rep("if(G.money>=price){G.money-=price;fn();","if((G.pt||0)>=price){G.pt-=price;fn();")
rep("sSay(pick(SH_BUY),3);refreshLobby();}};","sSay((window.LV&&LV.takeLine())||pick(SH_BUY),3);refreshLobby();}};")
rep("()=>buy(t.price,()=>{G.owned[t.id]=1;})","()=>buy(t.price,()=>{G.owned[t.id]=1;LV.toolLine(t.id);})")
rep("()=>buy(BLIND.price,()=>{G.owned.blind=1;})","()=>buy(BLIND.price,()=>{G.owned.blind=1;LV.toolLine('blind');})")
rep("'+(r.faint?'기절 · ':'')+'절정 '+r.clim+'회 · 취향 적중 '+r.tclim+'회 · 새 취향 '+r.found.length+'개'+(r.treat","'+(r.faint?'기절 · ':'')+'절정 '+r.clim+'회'+(r.treat")
# 사적 조교: 확대(손목 화면 밖) + 종아리부터 페더
rep("const s0=Math.min(availH/((bm.bot-bm.top)*bm.h),0.98*W/bm.w),cxC=W/2,","const s0b=Math.min(availH/((bm.bot-bm.top)*bm.h),0.98*W/bm.w),s0=s0b*privZ(bk,bm,s0b),cxC=W/2,")
rep("cut:1.02,barY:BAR_Y","cut:window.GPRIV?privCut(bm):1.02,barY:BAR_Y")
rep("function clLayout(){","""function privZ(bk,bm,s0b){if(!window.GPRIV)return 1;const id=bk.slice(0,-2);let need=1;for(const sd of ['_f','_b']){const m=BODY_META[id+sd];if(!m)continue;const dx=Math.max(Math.abs(m.cuffL[0]-m.cx),Math.abs(m.cuffR[0]-m.cx))-0.05;const z=(W/2*1.03)/(dx*m.w*s0b);if(z>need)need=z;}return need;}
function privCut(bm){return Math.min(bm.ankL[1],bm.ankR[1])-0.035;}
function clLayout(){""")
rep("vis=1.0-smoothstep(u_p.w-0.09,u_p.w,v_uv.y)","vis=1.0-smoothstep(u_p.w-0.13,u_p.w,v_uv.y)")
rep("g.globalCompositeOperation='source-atop';g.drawImage(rt.fc,0,0,rt.w,rt.h);g.globalCompositeOperation='source-over';","g.globalCompositeOperation='source-atop';g.drawImage(rt.fc,0,0,rt.w,rt.h);if(window.GPRIV){const cy=privCut(rt.bm)*rt.h,y0=cy-0.13*rt.h,gr=g.createLinearGradient(0,y0,0,cy);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,1)');g.globalCompositeOperation='destination-out';g.fillStyle=gr;g.fillRect(0,y0,rt.w,rt.h-y0);}g.globalCompositeOperation='source-over';")
rep("if(dvLv(CUR.id,part)>b)setTimeout(()=>toast(PART_N[part]+' 개발도가 올랐습니다 (Lv'+dvLv(CUR.id,part)+')'),700);}","}")
# 데이터 삽입
data=json.load(open(D+'scn.json',encoding='utf-8'))
assets=json.load(open(D+'lv_assets.json'))
js=open(D+'love.js',encoding='utf-8').read()
js=js.replace('/*LV_DATA*/null',json.dumps({'scenes':data['scenes'],'pools':data['pools'],'infos':[]},ensure_ascii=False))
js=js.replace('/*LV_ASSETS*/null',json.dumps(assets))
js='window.BGP='+open(D+'bgp.json',encoding='utf-8').read()+';\n'+js
js='window.SPCG='+open(D+'spcg.json',encoding='utf-8').read()+';\n'+js
js='window.CUTS='+open(D+'cuts.json',encoding='utf-8').read()+';\n'+js
js='window.ATTN='+open(D+'attn.json',encoding='utf-8').read()+';\n'+js
css=open(D+'love.css',encoding='utf-8').read()
i=s.rfind('</body>')
s=s[:i]+'<style id="lvcss">'+css+'</style>\n<script>\n'+js+'\n</script>\n'+s[i:]
open(D+'game_love.html','w',encoding='utf-8').write(s)
print('ok',len(s))
