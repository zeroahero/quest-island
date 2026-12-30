# python3 style.py trace.json : every restyle over 6 ms, how many elements, and which function asked for it
import json,sys
e=json.load(open(sys.argv[1]));b=[x for x in e if x['name']=='begin' and 'user_timing' in x['cat']][0]
for x in sorted([x for x in e if x['pid']==b['pid'] and x['tid']==b['tid'] and x['ts']>b['ts'] and x['name'] in('UpdateLayoutTree','RecalculateStyles') and x.get('dur',0)>1200],key=lambda x:x['ts']):
    st=x['args'].get('beginData',{}).get('stackTrace') or []
    print(round((x['ts']-b['ts'])/1e3),'dur',round(x['dur']/1e3),'n',x['args'].get('elementCount'),' < '.join(f"{s['functionName']}:{s['lineNumber']}:{s['columnNumber']}" for s in st[:5]))
