#!/bin/bash
# v15 PREVIEW: anonymous here.now publish (no key, expires in 24 h) of the same file set as publish-owned.sh. Writes herenow-preview.json. Never touches the owned slug.
set -e; cd "$(dirname "$0")/.."; rm -rf site; mkdir site
cp index.html concepts.js physics.js planet-data.js photos-data.js textures.js voice-data.js voice-data-more.js voice-data-b1.js voice-data-b2.js voice-data-b3.js voice.js lab.js lab.css spacetime.js milankovitch-data.js milankovitch.js milankovitch-notes.js milankovitch-scene.js milankovitch-ui.js milankovitch.css goldilocks-data.js goldilocks.js goldilocks-notes.js goldilocks-scene.js goldilocks-ui.js goldilocks.css m3d-core.js m3d.css m3d-notes.js m3d-say.js m3d-eve-data.js moon3d.js moon3d-b.js moon-walk.js seasons3d.js atoms3d.js atoms-notes.js quantum3d.js quantum-notes.js heat3d.js heat-notes.js water3d.js water-notes.js site/
cp -r vendor textures photos voice site/; cd site
python3 - <<'PY'
import os,json,subprocess
ct={'html':'text/html; charset=utf-8','json':'application/json','js':'text/javascript; charset=utf-8','css':'text/css; charset=utf-8','jpg':'image/jpeg','webp':'image/webp','txt':'text/plain; charset=utf-8','mp3':'audio/mpeg','png':'image/png'}
fs=sorted(os.path.relpath(os.path.join(d,n),'.') for d,_,ns in os.walk('.') for n in ns)
assert not any('_sources' in f for f in fs), '_sources must never be published'
req={"files":[{"path":f,"size":os.path.getsize(f),"contentType":ct[f.split('.')[-1]]} for f in fs]}
H=['-H','X-HereNow-Client: cursor/direct-api','-H','content-type: application/json']
j=json.loads(subprocess.check_output(['curl','-sS','https://here.now/api/v1/publish',*H,'-d',json.dumps(req)]))
if 'error' in j: raise SystemExit('here.now: '+json.dumps(j)[:500])
for u in j['upload']['uploads']:
  subprocess.check_call(['curl','-sS','-f','-o','/dev/null','-X','PUT','-H','Content-Type: '+u['headers']['Content-Type'],'--data-binary','@'+u['path'],u['url']])
f=json.loads(subprocess.check_output(['curl','-sS','-X','POST',j['upload']['finalizeUrl'],*H,'-d',json.dumps({"versionId":j['upload']['versionId']})]))
json.dump({"publish":j,"finalize":f},open('../herenow-preview.json','w'),indent=1)
print(len(fs),'files', f.get('siteUrl'), j.get('expiresAt'))
PY
