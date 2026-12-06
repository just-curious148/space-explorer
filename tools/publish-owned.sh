#!/bin/bash
# Update the OWNED here.now site (same slug, new version) with the key in ~/.herenow/credentials. Never prints the key.
# Same flow as /workspace/marble-explorer/tools/publish.sh: PUT /api/v1/publish/{slug} -> upload files -> POST finalizeUrl {versionId}.
set -e; cd "$(dirname "$0")/.."; SLUG=${1:-onyx-sonnet-y283}; rm -rf site; mkdir site
cp index.html concepts.js physics.js planet-data.js photos-data.js textures.js voice-data.js voice-data-more.js voice-data-b1.js voice-data-b2.js voice-data-b3.js voice.js lab.js lab.css spacetime.js milankovitch-data.js milankovitch.js milankovitch-notes.js milankovitch-scene.js milankovitch-ui.js milankovitch.css goldilocks-data.js goldilocks.js goldilocks-notes.js goldilocks-scene.js goldilocks-ui.js goldilocks.css m3d-core.js m3d.css m3d-notes.js m3d-say.js m3d-eve-data.js moon3d.js moon3d-b.js moon-walk.js seasons3d.js atoms3d.js atoms-notes.js quantum3d.js quantum-notes.js heat3d.js heat-notes.js water3d.js water-notes.js site/
cp -r vendor textures photos voice site/; cd site
SLUG=$SLUG python3 - <<'PY'
import os,json,subprocess
key=open(os.path.expanduser('~/.herenow/credentials')).read().strip()
if key.startswith('{'): key=json.loads(key).get('apiKey') or json.loads(key).get('key')
if '=' in key and not key.startswith('hnk_'): key=key.split('=',1)[1].strip()
slug=os.environ['SLUG'];ct={'html':'text/html; charset=utf-8','json':'application/json','js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','jpg':'image/jpeg','webp':'image/webp','txt':'text/plain; charset=utf-8','mp3':'audio/mpeg','png':'image/png'}
req={"files":[{"path":f,"size":os.path.getsize(f),"contentType":ct[f.split('.')[-1]]} for f in sorted(os.path.relpath(os.path.join(d,n),'.') for d,_,fs in os.walk('.') for n in fs)]}
cfg=f'header = "Authorization: Bearer {key}"\nheader = "X-HereNow-Client: cursor/direct-api"\nheader = "content-type: application/json"\n'
def api(m,url,body):
  r=subprocess.run(['curl','-sS','-K','-','-X',m,url,'-d',json.dumps(body)],input=cfg,capture_output=True,text=True)
  j=json.loads(r.stdout)
  if 'error' in j: raise SystemExit('here.now: '+json.dumps(j))
  return j
j=api('PUT',f'https://here.now/api/v1/publish/{slug}',req)
for u in j['upload']['uploads']:
  subprocess.check_call(['curl','-sS','-f','-o','/dev/null','-X','PUT','-H','Content-Type: '+u['headers']['Content-Type'],'--data-binary','@'+u['path'],u['url']])
f=api('POST',j['upload']['finalizeUrl'],{"versionId":j['upload']['versionId']})
json.dump({"publish":j,"finalize":f},open('../herenow-update.json','w'),indent=1)
print(f['siteUrl'],f.get('currentVersionId'),f.get('previousVersionId'),f['publishStatus'])
PY
