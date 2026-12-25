"""One-off migration from the published images and native chart objects.
No inferred SVG coordinates are promoted to data. Preserve source snapshots and caveats.
Run only against the original pre-migration article archive.
"""
import json, csv, re, pathlib, collections, xml.etree.ElementTree as ET
from datetime import date
ROOT=pathlib.Path(__file__).resolve().parents[1]
DATA=ROOT/'assets/chart-data'
D=json.loads((ROOT/'articles.json').read_text())
assert not any(c.get('dataPath') for a in D for c in a.get('charts',[])), 'Already migrated'
AUDIT='2026-12-25'
def L(en,he): return {'en':en,'he':he}
def table(en,he,rows,helabels=None):
    return {'headers':L(en,he),'rows':L(rows,[[helabels[n] if helabels else v[0],*v[1:]] for n,v in enumerate(rows)])}
def labels(rows,he):
    return [[x,*r[1:]] for x,r in zip(he,rows)]
def t(en,he,rows,helabels=None,herows=None):return {'headers':L(en,he),'rows':L(rows,herows or labels(rows,helabels or [r[0] for r in rows]))}
manual={}
def put(name,mode,headers,headershe,rows,helabels=None,herows=None,**spec):
    manual[name]=(t(headers,headershe,rows,helabels,herows),{'mode':mode,**spec})
put('agro-plans-by-district','stack',['District','Approved','In process'],['מחוז','מאושרות','בתהליך'],[['North',16,40],['South',17,30],['Haifa',3,6],['Golan Heights',4,3],['Jerusalem',1,1],['National research framework',1,0]],['צפון','דרום','חיפה','רמת הגולן','ירושלים','מסגרת מחקר לאומית'],series=[1,2])
put('agro-largest-plans','bars',['Plan','Area (dunam)'],['תוכנית','שטח (דונם)'],[[x,v] for x,v in zip(['Ein Harod','Juria','Be’eri','Afek','Revivim','Kfar Blum','Mishmar HaNegev','Merom Golan','Yizre’el','Lavi','Nirim'],[796,729,536,531,521,517,513,509,503,503,500])],['עין חרוד','ג׳וריה','בארי','אפק','רביבים','כפר בלום','משמר הנגב','מרום גולן','יזרעאל','לביא','נירים'],series=[1])
put('research-plots-140-12','units',['Programme','Reported active','Planned'],['תוכנית','דווחו פעילות','מתוכננות'],[['Research plots',12,140]],['חלקות מחקר'],series=[1,2])
# Published alt text reports bounds, not the raw hourly series. Do not reconstruct from pixel heights.
put('california-solar-curtailment-april-2026','table',['Pacific time','Published median solar curtailment description'],['שעון האוקיינוס השקט','תיאור חציון קיטום סולארי שפורסם'],[['07:00','≈840 MWh'],['09:00–16:00','≈4,300–5,045 MWh range'],['17:00','≈2,100 MWh'],['After 18:00','Near zero']],herows=[['07:00','כ־840 מגה־ואט־שעה'],['09:00–16:00','טווח כ־4,300–5,045 מגה־ואט־שעה'],['17:00','כ־2,100 מגה־ואט־שעה'],['אחרי 18:00','קרוב לאפס']],incomplete=True)
put('agro-plans-by-year','columns',['Year','Plans received'],['שנה','תוכניות שהתקבלו'],[[str(y),v] for y,v in zip(range(2017,2027),[1,0,0,0,3,2,9,13,40,54])],series=[1])
put('clean-investment-h1-2026','bars',['Category','Change (%)'],['קטגוריה','שינוי (%)'],[['All clean investment',-17],['New solar installations',-33],['New wind',-10]],['כל ההשקעות הנקיות','התקנות סולאריות חדשות','רוח חדשה'],series=[1])
put('eu-agrivoltaics-filters','bars',['Cumulative land filter','Potential (TW DC)','Area (million ha)'],['סינון קרקע מצטבר','פוטנציאל (TW DC)','שטח (מיליון הקטר)'],[['Farmland outside protected areas',52,117.4],['+ poor soil health',9.1,20.4],['+ drought risk',1.8,3.9],['+ land-abandonment risk',0.54,1.1],['EU 2030 solar target (approx.)',0.72,None]],['חקלאות מחוץ לשטחים מוגנים','+ בריאות קרקע ירודה','+ סיכון בצורת','+ סיכון לנטישת קרקע','יעד סולארי של האיחוד ל־2030 (כ־)'],series=[1],hollowRows=[4])
put('dookie-grapes-2025','bars',['Measure','Under panels','Open vines'],['מדד','מתחת לפאנלים','גפנים פתוחות'],[['Yield (kg per vine), approximate',4.8,5.1],['Juice acidity (g/L), approximate',6.9,5.8]],['יבול (ק״ג לגפן), בקירוב','חומציות מיץ (ג׳ לליטר), בקירוב'],series=[1,2],separateRows=True)
put('ila-solar-land-quotas','bars',['Type','Agricultural settlement (dunam)','Confrontation-line settlement (dunam)'],['סוג','יישוב חקלאי (דונם)','יישוב קו עימות (דונם)'],[['Ground-mounted solar',250,400],['Agrivoltaics',500,1500]],['סולאר קרקעי','אגרו־וולטאי'],series=[1,2])
put('tomato-yield-loss-by-shade','range',['Shade','Yield loss lower (%)','Yield loss upper (%)','Qualifier'],['הצללה','הפסד יבול תחתון (%)','הפסד יבול עליון (%)','הסתייגות'],[['Heavy shade',40,55,'Up to 40–55%'],['Moderate shade',10,20,'10–20%'],['Near-full sun',None,None,'Little or none']],herows=[['הצללה כבדה',40,55,'עד 40–55%'],['הצללה בינונית',10,20,'10–20%'],['קרינה כמעט מלאה',None,None,'מועט או ללא הפסד']],series=[1,2])
put('regace-greenhouse-vs-open-field','bars',['Measure','Research greenhouses','Open-field comparator'],['מדד','חממות מחקר','השוואה לשדה פתוח'],[['Steel (kg/kW)',48,103],['Investment (EUR/kW)',921,1200]],['פלדה (ק״ג לקילו־ואט)','השקעה (אירו לקילו־ואט)'],series=[1,2],separateRows=True)
put('irena-israel-pv-2016-2025','columns',['Year','Solar PV (MW)','Source type'],['שנה','פוטו־וולטאי (מגה־ואט)','סוג מקור'],[[str(y),v,('IRENA estimate' if y<2024 else 'Unofficial source' if y==2024 else 'Official source')] for y,v in zip(range(2016,2026),[900,1000,1340,1890,2410,3349,4390,5274,5363,7121])],herows=[[str(y),v,('אומדן IRENA' if y<2024 else 'מקור לא רשמי' if y==2024 else 'מקור רשמי')] for y,v in zip(range(2016,2026),[900,1000,1340,1890,2410,3349,4390,5274,5363,7121])],series=[1])
# Same units but deliberately separated groups, not one shared scale for different indices.
vals=[[672,364,312,144,118,77,88,21,12,5],[29,21,70,86,99,132,141,128,231,49]]
rows=[[f'Peripherality cluster {i+1}',v] for i,v in enumerate(vals[0])]+[[f'Socioeconomic cluster {i+1}',v] for i,v in enumerate(vals[1])]+[['Regional councils',702],['Local councils',48],['Cities',28]]
put('israel-solar-per-population-2025','bars',['Group','Index (%)'],['קבוצה','מדד (%)'],rows,[f'אשכול פריפריאליות {i+1}' for i in range(10)]+[f'אשכול חברתי־כלכלי {i+1}' for i in range(10)]+['מועצות אזוריות','מועצות מקומיות','ערים'],series=[1])
put('landfill-solar-share-of-property','columns',['Share of property (%)','Projects'],['חלק מהשטח (%)','פרויקטים'],[[f'{i*10}–{(i+1)*10}%',v] for i,v in enumerate([40,24,28,14,14,8,6,5,6,15])],series=[1])
put('sports-canopies-funded-vs-potential','progress',['Measure','Funded','Potential','Share (%)'],['מדד','מומן','פוטנציאל','שיעור (%)'],[['Capacity (MW)',9.5,'≈500',1.9],['Shade area (m²)',75000,'≈3,000,000',2.5]],['הספק (מגה־ואט)','שטח הצללה (מ״ר)'],series=[3])
put('israel-solar-requests-vs-connections-2026','bars',['Measure','Capacity (MW)'],['מדד','הספק (מגה־ואט)'],[['Connection requests',7246],['Refused (54%)','≈3,900'],['Solar connected',612],['Of which small rooftop',134]],['בקשות חיבור','סורבו (54%)','סולאר חובר','מתוכם גגות קטנים'],series=[1])
# Existing published monthly CSV is exact underlying series; cumulative figures rounded only at display.
raw=list(csv.DictReader((ROOT/'assets/data/israel-solar-monthly-2020-2026.csv').open()))
years={y:{} for y in ['2025','2026']}
from decimal import Decimal
for r in raw:
    y,m=r['month'].split('-')
    if y in years:years[y][int(m)]=Decimal(r['new_pv_capacity_mw'])
months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
hemonths=['ינו׳','פבר׳','מרץ','אפר׳','מאי','יוני','יולי','אוג׳','ספט׳','אוק׳','נוב׳','דצמ׳']
rows=[[months[m-1],*[int(sum(v for k,v in years[y].items() if k<=m).quantize(Decimal('1'))) if m in years[y] else None for y in ['2025','2026']]] for m in range(1,13)]
put('israel-pv-operation-2025-vs-2026','line',['Month','2025 cumulative MW','2026 cumulative MW'],['חודש','2025 מגה־ואט מצטבר','2026 מגה־ואט מצטבר'],rows,hemonths,series=[1,2])
put('israel-storage-today-vs-2030','bars',['Stage','Power (MW)','Measure'],['שלב','הספק (מגה־ואט)','מדד'],[['Installed, approx.', '≈1,240','≈600 MW battery + 644 MW pumped storage'],['2030 Authority projection',9250,'Projection']],herows=[['מותקן, בקירוב','≈1,240','כ־600 מגה־ואט סוללות + 644 אגירה שאובה'],['תחזית הרשות ל־2030',9250,'תחזית']],series=[1],hollowRows=[1])
put('us-battery-uses-2025','bars',['Use','Main use (%)','Any use (%)'],['שימוש','שימוש עיקרי (%)','שימוש כלשהו (%)'],[[x,a,b] for x,a,b in zip(['Arbitrage','Frequency regulation','Excess wind and solar','Peak shaving','Spinning reserve','Voltage support','Grid upgrade deferral'],[45,18,12,9,2,1,'<1'],[68,67,30,22,41,33,3])],['ארביטראז׳','ויסות תדר','עודפי רוח וסולאר','הפחתת שיא','עתודה סובבת','תמיכת מתח','דחיית שדרוג רשת'],series=[1,2])
put('us-grid-queue-outcomes-2000-2020','stack',['Technology','Operating (%)','Still queued (%)','Withdrawn (%)'],['טכנולוגיה','פועל (%)','בתור (%)','נמשך (%)'],[[x,a,b,c] for x,a,b,c in zip(['Solar (8,448 requests)','Solar + battery (1,221 requests)','Wind (5,282 requests)','Gas (2,652 requests)','Battery (1,424 requests)'],[14,8,20,31,9],[13,29,5,3,19],[74,63,74,66,71])],['סולאר (8,448 בקשות)','סולאר ואגירה (1,221 בקשות)','רוח (5,282 בקשות)','גז (2,652 בקשות)','אגירה (1,424 בקשות)'],series=[1,2,3])
put('israel-winter-sunlight-haifa-bet-dagan','bars',['Month','Haifa','Bet Dagan','Besor Farm','Yotvata'],['חודש','חיפה','בית דגן','חוות הבשור','יטבתה'],[['December',2.4,2.7,3.0,3.4],['January',2.7,3.0,3.3,3.6],['February',3.6,3.9,4.1,4.6],['July',7.9,7.8,None,None]],['דצמבר','ינואר','פברואר','יולי'],series=[1,2,3,4])

# The existing bilingual table is the source of truth whenever one is present.
specs={
'agripv-change-of-hands-disclosure':{'mode':'table'},
'feeder-last-kilowatt-example':{'mode':'table'},
'feeder-rules-now-proposed-final':{'mode':'table'},
'pilot-call-grant-at-ceiling':{'mode':'stack','series':[1,2]},
'agro-register-stage-by-area-2026-12-17':{'mode':'stack','series':[1,2,3]},
'pilot-call-steps':{'mode':'table'},
'agro-in-process-stages-2026-12-17':{'mode':'bars','series':[1]},
'agro-approved-plans-by-area-2026-12-17':{'mode':'bars','series':[1]},
'bar-ilan-wheat-measurement-setup':{'mode':'table'},
'israel-solar-monthly-2020-2026':{'mode':'monthly','series':list(range(1,13))},
'four-audited-cities-rooftop-potential-2023':{'mode':'progress','series':[3]},
'israel-sunlight-january-july-stations':{'mode':'bars','series':[1,2]},
'israel-pv-register-by-district-2023-2026':{'mode':'bars','series':[1,2]},
'osm-vs-register-ground-pv-by-district':{'mode':'bars','series':[1,3],'separateSeries':True},
'rahat-pvt-power-heat-flow':{'mode':'table'},
'municipal-tenders-seven-questions':{'mode':'table'},
'rooftop-rates-germany-israel-2027':{'mode':'bars','series':[1]},
'solar-2025-additions-five-counts':{'mode':'bars','series':[1]},
'solar-2025-top-ten-markets':{'mode':'bars','series':[1]},
'emerging-solar-markets-2026-growth':{'mode':'bars','series':[3]},
'battery-storage-additions-2025-2026':{'mode':'bars','series':[1],'hollowRows':[1]},
'solar-efficiency-lab-vs-factory-2026':{'mode':'bars','series':[1]},
'bendemeer-woodland-clearing-stages':{'mode':'bars','series':[1]},
'bendemeer-consent-vs-agro-record':{'mode':'table'},
'tatl-233-panel-heights':{'mode':'bars','series':[1]},
'tatl-233-planning-stages':{'mode':'table'},
}
def svg_info(path):
    root=ET.parse(ROOT/path.lstrip('/')).getroot()
    tx=[(''.join(e.itertext()).strip(), e.attrib) for e in root if e.tag.endswith('}text')]
    txt=[v for v,_ in tx]
    starts=next((i for i,x in enumerate(txt) if re.match(r'^(?:Sources?|מקורות?|מקור נתונים)\s*:',x,re.I)),len(txt))
    source=' '.join(txt[starts:]) if starts<len(txt) else ''
    # Footer caveat lines are the trailing 13px muted copy immediately above the source.
    n=starts
    while n>0 and tx[n-1][1].get('font-size') in ['13','13.0'] and tx[n-1][1].get('fill')=='#666666': n-=1
    note=' '.join(txt[n:starts])
    title=' '.join(x for x,a in tx[:4] if a.get('font-size') in ['21','21.0'] and a.get('font-weight')=='700') or txt[0]
    subtitle=' '.join(x for x,a in tx[:6] if a.get('font-size') in ['15','15.0'] and a.get('fill')=='#666666')
    return title,subtitle,note,source,txt
monthsRE=r'(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)'
def checked(s):
    # A publication date, coverage period or chart migration audit is not a verified source-read date.
    dates=re.findall(r'(?i)(?:read|checked|as of|calculated|runs by SPFI(?:\x27s researcher)?[,]?)\s+(?:on\s+)?((?:\d{1,2}\s+(?:to|–|-)\s+)?\d{1,2}\s+'+monthsRE+r'\s+20\d\d)',s)
    return '; '.join(dict.fromkeys(dates)) or None
def dump(path,obj):
    path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
inventory=[]
def write(a,c,id,original_type,original_src=None,provenance='published native chart data in articles.json',status='migrated'):
    c['id']=id;c['migrationAuditDate']=AUDIT;c['provenance']=provenance
    search=' '.join([str(c.get(k,{}).get('en','') if isinstance(c.get(k),dict) else c.get(k,'')) for k in ['subtitle','annotation','note']]+[str(s.get('label',{}).get('en','')) if isinstance(s.get('label'),dict) else str(s.get('label','')) for s in c.get('sources',[])])
    c['checkedDate']=checked(search)
    c['originalAsset']=original_src
    dat='/assets/chart-data/'+id+'.json'
    dump(ROOT/dat.lstrip('/'),c)
    for lang in ['en','he']:
        src=original_src.get(lang,'') if original_src else 'articles.json'
        source='; '.join((s['label'].get(lang,'') if isinstance(s.get('label'),dict) else str(s.get('label','')))+(' — '+s['url'] if s.get('url') else '') for s in c.get('sources',[]))
        inventory.append([a['id'],lang,'https://spfi.co.il/'+lang+'/article-'+a['id']+'/',c['title'][lang],original_type if original_type!='native' else c['kind'],source,src,original_type,dat,c.get('checkedDate') or 'Not recorded',AUDIT,status,provenance])
    return {'dataPath':dat,'id':id,'afterParagraph':c['afterParagraph'],'title':c['title'],'kind':c['kind']}
for a in D:
    if a.get('charts'):
        a['charts']=[write(a,c,a['id']+'-native-'+str(n+1),'native') for n,c in enumerate(a['charts'])]
    ims=a.get('images',[])
    pairs=collections.defaultdict(dict)
    for i in ims:
        if '/charts/' in i.get('src',''):
            m=re.match(r'(.+)-(en|he)\.svg$',i['src'])
            if m:pairs[m.group(1).split('/')[-1]][m.group(2)]=i
    converted={}
    for name,pair in pairs.items():
        assert set(pair)=={'en','he'},(a['id'],name,pair.keys())
        if name.startswith('satellite-'):
            for lang,i in pair.items():inventory.append([a['id'],lang,'https://spfi.co.il/'+lang+'/article-'+a['id']+'/',i['caption'][lang],'satellite imagery',i.get('sourceUrl',''),i['src'],'image','','Not recorded',AUDIT,'retained: satellite imagery, not numerical chart','Published satellite imagery comparison; original image intact'])
            continue
        en,he=pair['en'],pair['he']
        info={lg:svg_info(i['src']) for lg,i in pair.items()}
        if en.get('table'):
            e=en['table']; h=he['table']
            dataset={'headers':L(e['headers']['en'],h['headers']['he']),'rows':L(e['rows'],h['rows']),'caption':e.get('caption'),'csv':e.get('csv')}
            spec=specs[name]; prov='published bilingual data table attached to original SVG in articles.json'
        else:
            dataset,spec=manual[name];prov='published SVG text and exact EN/HE alt text; no geometry-derived values'
            if name=='israel-pv-operation-2025-vs-2026':prov='published assets/data/israel-solar-monthly-2020-2026.csv, cumulative annual sums rounded to whole MW'
        alt=L(en['alt']['en'],he['alt']['he'])
        source=L(info['en'][3] or en['credit'],info['he'][3] or he['credit'])
        note=L(' '.join(filter(None,[info['en'][2], (en.get('table',{}).get('note') or '') if isinstance(en.get('table',{}).get('note'),str) else (en.get('table',{}).get('note') or {}).get('en','')])).strip(), ' '.join(filter(None,[info['he'][2], (he.get('table',{}).get('note') or {}).get('he','') if isinstance(he.get('table',{}).get('note'),dict) else ''])).strip())
        c={'kind':'legacy','afterParagraph':en['afterParagraph'],'title':L(info['en'][0],info['he'][0]),'subtitle':L(info['en'][1],info['he'][1]),'note':note,'caption':L(en['caption']['en'],he['caption']['he']),'alt':alt,'sources':[{'label':source,'url':en.get('sourceUrl')}],'dataset':dataset,'spec':spec}
        # preserve source URLs of full article as contextual references, separately labelled.
        c['articleReferences']=a.get('sources',[])
        if en.get('table') and en['table'].get('note') and isinstance(en['table']['note'],str):c['originalTableNote']=en['table']['note']
        status='partial: exact hourly series unavailable; original chart retained with data summary' if spec.get('incomplete') else 'migrated'
        ref=write(a,c,name,'image',L(en['src'],he['src']),prov,status)
        ref['alt']=alt;ref['rights']=en['rights'];ref['chartImage']=True
        converted[name]=ref
    out=[];seen=set()
    for i in ims:
        m=re.match(r'/assets/charts/(.+)-(en|he)\.svg$',i.get('src',''))
        if m and m.group(1) in converted:
            name=m.group(1)
            if name not in seen:out.append(converted[name]);seen.add(name)
        else:out.append(i)
    if out:a['images']=out
dump(ROOT/'articles.json',D)
with (ROOT/'assets/chart-data/inventory.csv').open('w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f);w.writerow(['article_id','language','live_page','chart_title','original_kind','numbers_source','original_asset','original_format','data_file','original_source_check_date','migration_audit_date','migration_status','provenance']);w.writerows(inventory)
print('Data files',len(list(DATA.glob('*.json'))),'localized rows',len(inventory))
