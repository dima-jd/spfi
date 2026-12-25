import csv,json,glob,os,re,math
from pathlib import Path
P=Path('assets/chart-data')
H='2026-12-20';N='2026-12-25'
def ev(date,kind,source,scope):return dict(date=date,kind=kind,source=source,scope=scope)
records={}
def add(id,complete,date,kind,source,scope):
 records.setdefault(id,[]).append((complete,ev(date,kind,source,scope)))
# Direct historical source evidence, not publication dates:
add('regace-greenhouses-native-1',True,H,'archived-source-check','SPFI-R77-verification-and-chart-notes.txt, section 4, header Checked 20 December 2026','All three cited original sources appear in the checked section; 32 kWh/day, tracking +15–20%, cucumber +9.8%, Zemer 1,500 m².')
add('solar-panel-evolution-history-native-2',True,H,'archived-source-check','SPFI-R88-Evolution-of-the-solar-panel.txt, section 3B and CSV B, header Sources checked 20 December 2026','Direct OWID export was checked on 20 Dec; 1975–2025 source series and exact prices in CSV B.')
# Article itself explicitly states the register check; date applies to that stage only.
add('tatl-233-planning-stages',False,'2026-12-19','historical-partial','Published article and chart note: register showed online objections not active on 19 Dec (researcher report)','Current objection status was checked, not the entire staged sequence or all source documents.')
add('korea-agrivoltaic-permits-23-years-native-1',True,H,'archived-source-check','SPFI-R77-verification-and-chart-notes.txt, section 1, header Checked 20 December 2026','MAFRA release temporary land-use term, plus Israeli ILA sections 7.3.1, 7.3.3 and 7.3.14(d) establish 24 years; planning and tariff notes checked there.')
add('asia-agrivoltaics-plans-vs-built-native-1',False,H,'historical-partial','SPFI-R77-verification-and-chart-notes.txt, section 5, header Checked 20 December 2026','India TERI 36/37.54 MW and Bangladesh BIGD 98 kW and Korea trade reporting 29/12.4 MW were read; Israeli AGRO count from a separate snapshot and full date not asserted here.')
add('subsea-hvdc-cables-israel-great-sea-interconnector-2026-native-1',False,H,'historical-partial','Original article source note: Great Sea Interconnector: project page, technical data (checked 20 Dec 2026)','Project page checked, not listed SAPEI/Nexans/IPTO source depth records.')
add('us-plug-in-solar-ten-states-new-york-veto-native-1',False,'2026-12-22','historical-partial','Original article source note: Bright Saver — plug-in solar state tracker, checked 22 Dec 2026','Tracker alone, not all referenced state records.')
add('smartflower-solar-tracker-what-you-buy-native-1',False,'2026-12','historical-partial-month','Original article source: SmartFlower technical specifications, checked Dec 2026','Month precision only. No exact day or date for Connecticut College comparison.')
add('google-minnesota-iron-air-battery-100-hours-native-2',False,'2026-12','historical-partial-month','Original article source: Minnesota Public Utilities Commission — data centers, docket 26-170, checked Dec 2026','Month precision only; Attorney General source has no historical check date.')
add('osm-vs-register-ground-pv-by-district',False,'2026-12','historical-partial-month','Original SVG footer: OSM contributors, ODbL, read Dec 2026; Electricity Authority register file Oct 2026','OSM check month only; register publication month is not the date it was read.')
for k in [2,3,4,7]:
 add('solar-panels-cold-vs-heat-research-native-'+str(k),False,H,'calculation-date','Original chart source label explicitly says SPFI calculation with pvlib, 20 Dec 2026; R86 research brief dated 20 Dec','Date of calculation, not blanket date of source verification; remaining exact source-check date not established.')
add('cfs-sparc-fusion-tokamak-2027-native-2',False,H,'historical-partial','SPFI-R84-SPARC-source-brief.txt, section 1/header checked 20 Dec 2026','Exact 6 Jan CFS release and 9 Apr tour described; September source is not an exact match.')
add('star-catcher-laser-power-beaming-kennedy-protostar-native-2',False,H,'historical-partial','SPFI-R85-Star-Catcher-source-brief.txt, section 2/header checked 20 Dec 2026','28 Sep orbital prototype announcement and launch on 1 Oct described; cannot prove every source in plotted sequence was checked.')
# New checks, separately marked, all displayed plotted numbers, not claimed as original historical access date.
add('pakistan-solar-boom-behind-the-meter-native-1',True,N,'new-source-recheck','https://ember-energy.org/latest-insights/the-solarisation-of-pakistans-energy-economy/ — Executive summary and chapter 1','Publisher source confirms FY2023 15 TWh/10% and FY2025 51 TWh/28%, modeled distributed generation.')
add('pakistan-solar-boom-behind-the-meter-native-2',True,N,'new-source-recheck','https://ember-energy.org/latest-insights/the-solarisation-of-pakistans-energy-economy/ — Ch. 1, Renewables First fills the void','Publisher confirms 47 GW cumulative exports and 38 GW estimated deployment as June 2025.')
add('eki-labs-vertical-agripv-public-loan-native-1',True,N,'new-source-recheck','https://www.cofides.es/noticias/notas-de-prensa/cofides-concede-prestamo-3-millones-euros-eki-labs-para-combinar-energia','Issuer confirms €3.04m, three projects, 7 MW with batteries, vertical bifacial and morning/afternoon output.')
add('clean-investment-h1-2026',True,N,'new-source-recheck','https://rhg.com/research/clean-investment-monitor-global-h1-2026/ — executive summary & Figure 5 discussion','Publisher confirms H1 2026 vs H1 2025 clean investment –17%, solar –33%, wind –10%.')
add('regace-greenhouse-vs-open-field',True,N,'new-source-recheck','https://israelagri.com/evaluating-the-sustainability-of-agrovoltaic-systems/ — Results, Fig. 2','Author Liron Amdur confirms steel 48/103 kg per kW, capital investment €921/€1,200 per kW, comparison scope.')
add('tomato-yield-loss-by-shade',True,N,'new-source-recheck','https://tomatonews.com/research-growing-processing-tomatoes-under-solar-panels/ — Key Results','Cited secondary source explicitly supports 40–55%, 10–20%, little/no loss; primary paper not independently rechecked here.')
add('google-minnesota-iron-air-battery-100-hours-native-1',True,N,'new-source-recheck','https://www.energy-storage.news/google-minnesota-data-centre-energy-deal-includes-30gwh-multi-day-iron-air-batteries-from-form-energy/ ; https://newsroom.xcelenergy.com/news/xcel-energy-to-power-new-google-data-center-in-minnesota','Cited article and issuer release confirm 1,400 MW wind, 200 MW PV and 300 MW/30 GWh storage, announced not operational.')
add('smartflower-solar-tracker-what-you-buy-native-1',True,N,'new-source-recheck','https://smartflower.com/tech-specs/ ; https://www.conncoll.edu/news/news-archive/2023/smartflower/','Maker specifies 2.5 kWp, 4,000–6,500 kWh, 703 kg; college estimates 5,000 kWh/40%, $35,000 financing.')
add('bar-ilan-wheat-measurement-setup',True,N,'new-source-recheck','https://www.mdpi.com/2073-4395/16/16/1530 — Methods §§2.1,2.2 and Figure 1','Peer-reviewed source confirms 19 rows, 19 sensors, 8 m separation, 1.7 m height, 17 containers/row, 5 m reference sensor, 5.5 t/ha external benchmark.')
add('battery-storage-additions-2025-2026',True,N,'new-source-recheck','https://www.energy-storage.news/global-energy-storage-deployments-will-see-45-year-on-year-growth-surge-in-2026-bloombergnef/ — opening figures','Cited BNEF H2 2026 report summary confirms 112 GW/307 GWh in 2025; forecast 188 GW/535 GWh in 2026. Recheck only plotted values, not accompanying pack price commentary.')
add('japan-power-gx-perovskite-20000-sites-native-1',True,N,'new-source-recheck','SPFI-R91-source-and-photo-credits.txt, Part 1 and Osaka/Fukuoka evidence; source checks 25 Dec 2026; https://www.cas.go.jp/jp/seisaku/gx_jikkou_kaigi/pdf/powergx_senryaku_honbun.pdf','Government policy §III 2(1)(2) p.11, targets 20,000/5 GW/20 GW; TEPCO 39 panels and unknown MW; AEON 10.56 kW and start schedule corroboration.')
add('california-solar-curtailment-april-2026',True,N,'new-source-recheck','https://www.caiso.com/library/daily-renewable-reports ; CAISO 30 daily HTML reports 1–30 April 2026','All 24 hourly medians calculated directly from original daily solar curtailment MWh arrays, six categories per day/hour; no SVG inference.')
# Preserve existing archive check precision. Record date scope separately.
updated={}
for p in sorted(P.glob('*.json')):
 d=json.loads(p.read_text());i=d['id']
 if i not in records:continue
 original=d.get('checkedDate')
 es=[x for _,x in records[i]]
 full=[x for ok,x in records[i] if ok]
 d['originalSourceCheckDate']=original
 if full:
  v=full[-1];d['checkedDate']=v['date'];d['sourceCheckType']=v['kind']
  if v['kind']=='archived-source-check':d['originalSourceCheckDate']=v['date']
 else:d['sourceCheckType']='partial-only'
 d['sourceCheckEvidence']=es;updated[i]=d
 if i=='california-solar-curtailment-april-2026':
  rows=list(csv.DictReader(open('../round106-caiso-hourly-solar-median-april-2026.csv')))
  assert len(rows)==24 and all(x['days']=='30' and x['checked_date']==N for x in rows)
  vals=[[r['hour_start_pacific'],float(r['median_solar_curtailed_mwh'])] for r in rows]
  d['dataset']={'headers':{'en':['Hour start, Pacific daylight time','Median curtailed solar (MWh)'],'he':['תחילת שעה, שעון קיץ פסיפי','חציון קיטום סולארי (מגה־ואט־שעה)']},'rows':{'en':vals,'he':vals}}
  d['spec']={'mode':'columns','series':[1]}
  d['alt']={'en':'24 hourly medians of solar curtailment, April 2026, peaks at 14:00 Pacific daylight time (5,045.3218275 MWh). Exact values in the data table.','he':'24 חציוני קיטום סולארי לפי שעה באפריל 2026; שיא בשעה 14:00 לפי שעון קיץ פסיפי (5,045.3218275 מגה־ואט־שעה). הערכים המדויקים בטבלת הנתונים.'}
  d['note']={'en':'Hour-start Pacific daylight time. Sum the six solar curtailment categories in each daily report before taking the median across 30 dates. Daily totals: 1,348,695.25453834 MWh solar; 111,302.77766 MWh wind for April. Values derived from issuer series; not read from an image.','he':'תחילת שעה לפי שעון קיץ פסיפי. בכל דוח יומי סוכמו שש קטגוריות הקיטום הסולארי, ואז חושב חציון על פני 30 תאריכים. סך אפריל: 1,348,695.25453834 מגה־ואט־שעה סולארי ו־111,302.77766 מגה־ואט־שעה רוח. ערכים מסדרות המפרסם, לא מתמונה.'}
  d['sources']=[{'label':{'en':'California ISO daily renewable reports, April 1–30, 2026 (Curtailment of VER Resources—System Level)','he':'דוחות יומיים של California ISO, 1–30 באפריל 2026 (קיטום משאבי אנרגיה מתחדשת ברמת המערכת)'},'url':'https://www.caiso.com/library/daily-renewable-reports'}]
  d['dailySourceUrls']=['https://www.caiso.com/documents/daily-renewable-report-apr-%02d-2026.html'%i for i in range(1,31)]
  d['provenance']='Round 106: original CAISO daily HTML 24-value MWh arrays (sum six categories for each date/hour, then median across 30 dates); source manifest separately supplied. Original SVG retained as static copy.'
  d['exactSourceCsv']='assets/chart-data/california-solar-curtailment-april-2026-source.csv'
 if i=='solar-panel-evolution-history-native-2':
  # Preserve original log geometry, but do not expose log10 as dollar price.
  t=Path('../SPFI-R88-Evolution-of-the-solar-panel.txt').read_text()
  src=t.split('BEGIN CSV B — SOLAR PV MODULE PRICE, CONSTANT 2025 USD PER WATT\n',1)[1].split('END CSV B',1)[0]
  vals={int(r['year']):float(r['constant_2025_usd_per_watt']) for r in csv.DictReader(src.splitlines()) if r.get('year','').isdigit()}
  for panel in d.get('panels',[]):
   for series in panel.get('series',[]):
    for q in series.get('points',[]):
     v=vals[q['x']];assert abs(math.log10(v)-q['v'])<.0002,(q,v)
     q['rawValue']=v;q['rawUnit']={'en':'USD/W (2025 prices)','he':'דולר לוואט (מחירי 2025)'}
 p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
# Inventory maintains original historical check date separate from verified source recheck.
inv=P/'inventory.csv'
with inv.open(encoding='utf-8-sig') as f:r=csv.DictReader(f);fieldnames=r.fieldnames;lines=list(r)
fields=fieldnames+['last_verified_source_check_date','source_check_type','source_check_evidence']
for r in lines:
 path=r['data_file']
 if not path:continue
 i=Path(path).stem
 if i not in updated:continue
 d=updated[i]
 r['original_source_check_date']=d.get('originalSourceCheckDate') or ''
 r['last_verified_source_check_date']=d.get('checkedDate') or ''
 r['source_check_type']=d['sourceCheckType']
 r['source_check_evidence']=' | '.join(x['date']+' '+x['kind']+': '+x['source']+' — '+x['scope'] for x in d['sourceCheckEvidence'])
 if i=='california-solar-curtailment-april-2026':
  r['migration_status']='migrated';r['numbers_source']=d['sources'][0]['label'][r['language']]+' — '+d['sources'][0]['url'];r['provenance']=d['provenance']
with inv.open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(lines)
remaining=[];evidence=[]
for p in sorted(P.glob('*.json')):
 d=json.loads(p.read_text());i=d['id']
 if not d.get('checkedDate'):
  remaining.append([i,d['title']['en'], '; '.join(x.get('url','') for x in d.get('sources',[])), '; '.join(x.get('label',{}).get('en','') for x in d.get('sources',[])), 'Full source-check date still unknown; '+('; '.join(x['scope'] for x in d.get('sourceCheckEvidence',[])) or 'No documented exact date or complete new verification.')])
 for v in d.get('sourceCheckEvidence',[]):evidence.append([i,d.get('checkedDate') or '',v['date'],v['kind'],v['source'],v['scope']])
for fname,header,rows in [('round106-remaining-unknown.csv',['chart_id','title','source_urls','source_labels','why_date_unknown'],remaining),('round106-date-evidence.csv',['chart_id','complete_source_check_date','evidence_date','evidence_type','source','scope'],evidence)]:
 with (P/fname).open('w',encoding='utf-8-sig',newline='') as f:w=csv.writer(f);w.writerow(header);w.writerows(rows)
print('Updated manifests',len(updated),'complete dates recovered',sum(bool(d.get('checkedDate')) for d in updated.values()),'remaining unknown',len(remaining))
