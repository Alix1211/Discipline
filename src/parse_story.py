import json,re,sys
import os
D=os.path.dirname(os.path.abspath(__file__))+'/'
P={'JW':('지우','customer_01'),'SA':('서아','customer_02'),'HA':('하은','customer_03'),'SE':('세린','customer_04'),'DA':('다온','customer_05'),'GE':('가을','customer_06'),'CW':('채원','customer_07'),'YN':('유나','customer_09'),'YR':('예린','customer_10'),'NR':('나리','customer_11'),'ES':('은솔','customer_12'),'HR':('하린','customer_13'),'SY':('소율','customer_15')}
old=json.load(open(D+'scn_old.json',encoding='utf-8'))
scenes={k:v for k,v in old['scenes'].items() if k.startswith('HS-') or k=='ED-ACE'}
cur=None
def key_of(i):
    m=re.match(r'^(?:ED-)?([A-Z]{2})(?:-|$)',i); return m.group(1)
for f in ['s1','s2','s3']:
    for raw in open(D+'story/'+f+'.txt',encoding='utf-8'):
        ln=raw.rstrip('\n')
        if not ln.strip() or ln.startswith('#'): continue
        if ln.startswith('@'):
            a=ln[1:].split('|')
            sid,title,kind,mind,minb,req,money=(a+['']*7)[:7]
            k=key_of(sid)
            cur={'id':sid,'title':title,'meta':{'kind':kind,'key':k,'minDay':int(mind or 0),'minBody':int(minb or 0),'req':[x for x in req.split(',') if x],'money':int(money or 0),'info':[]},'lines':[]}
            scenes[sid]=cur; continue
        k=cur['meta']['key']; L=cur['lines']
        if ln.startswith('n '): L.append({'t':'n','txt':ln[2:].strip()})
        elif ln.startswith('i '): cur['meta']['info'].append(ln[2:].strip())
        elif ln.strip()=='m': L.append({'t':'m'})
        elif ln.startswith('c '):
            L.append({'t':'c','key':P[k][1]+'_'+ln[2:].strip()})
        elif ln.startswith('? '):
            a=ln[2:].split('|'); l1,l2,who,r1,r2,d1,d2=a
            L.append({'t':'q','opts':[
              {'label':l1.strip(),'fx':{'bond':int(d1)},'lines':[{'t':'s','who':who,'txt':r1.strip()}]},
              {'label':l2.strip(),'fx':{'bond':int(d2)},'lines':[{'t':'s','who':who,'txt':r2.strip()}]}]})
        else:
            m=re.match(r'^([^:]{1,12}):\s*(.+)$',ln)
            assert m,('BAD',ln)
            L.append({'t':'s','who':m.group(1).strip(),'txt':m.group(2).strip()})
# 컷은 세션 뒤(m 이후)로
for s in scenes.values():
    L=s['lines']
    if not s['id'].startswith('HS-') and any(x['t']=='c' for x in L) and any(x['t']=='m' for x in L):
        cs=[x for x in L if x['t']=='c']; L[:]=[x for x in L if x['t']!='c']
        mi=next(i for i,x in enumerate(L) if x['t']=='m'); L[mi+1:mi+1]=cs
if 'ED-JW' in scenes:
    scenes['ED-JW']['lines'].insert(1,{'t':'c','key':'jwE1_kane'})
for _k,_c in (('ED-YN','ynE1'),('ED-GE','geE1')):
    if _k in scenes: scenes[_k]['lines'].insert(1,{'t':'c','key':_c})
# 검증
ids=set(scenes)
for s in scenes.values():
    for r in s.get('meta',{}).get('req',[]): assert r in ids,('REQ?',s['id'],r)
pools={k:[] for k in P}
for ln in open(D+'story/texts.txt',encoding='utf-8'):
    ln=ln.strip()
    if not ln: continue
    k,kd,t=ln.split('|',2); pools[k].append({'k':kd,'txt':t})
for k in P: assert len([x for x in pools[k] if x['k']=='am'])>=3 and len([x for x in pools[k] if x['k']=='pm'])>=3,k
for k in P:
    for n in ['W1','W2','W3','W4','O1','O2']: assert k+'-'+n in ids,(k,n)
    assert 'ED-'+k in ids
out={'scenes':scenes,'order':list(scenes),'pools':pools,'infos':[],'cm':old.get('cm')}
json.dump(out,open(D+'scn.json','w',encoding='utf-8'),ensure_ascii=False)
print('ok',len(scenes),sum(len(s['lines']) for s in scenes.values()))
