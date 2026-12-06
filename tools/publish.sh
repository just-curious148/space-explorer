#!/bin/bash
# Anonymous here.now publish (no token). Writes herenow-publish.json and prints siteUrl.
set -e; cd "$(dirname "$0")/.."; rm -rf site; mkdir site; cp index.html physics.js concepts.js site/; cd site
python3 - <<'PY'
import os,json,subprocess
ct={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8'}
req={"files":[{"path":f,"size":os.path.getsize(f),"contentType":ct[f.split('.')[-1]]} for f in os.listdir('.')]}
H=['-H','X-HereNow-Client: cursor/direct-api','-H','content-type: application/json']
j=json.loads(subprocess.check_output(['curl','-sS','https://here.now/api/v1/publish',*H,'-d',json.dumps(req)]))
for u in j['upload']['uploads']:
  subprocess.check_call(['curl','-sS','-f','-o','/dev/null','-X','PUT','-H','Content-Type: '+u['headers']['Content-Type'],'--data-binary','@'+u['path'],u['url']])
f=json.loads(subprocess.check_output(['curl','-sS','-X','POST',j['upload']['finalizeUrl'],*H,'-d',json.dumps({"versionId":j['upload']['versionId']})]))
json.dump({"publish":j,"finalize":f},open('../herenow-publish.json','w'),indent=1)
print(f['siteUrl'], j.get('claimUrl'), j.get('expiresAt'))
PY
