const fs=require('fs'),p=require('path');const D=p.join(__dirname,'../_marble/data');
const T=JSON.parse(fs.readFileSync(D+'/topics.json')).topics,E=JSON.parse(fs.readFileSync(D+'/dependencies.json')).dependencies;
const ids=["mt_PiWZA8Z0ZJ","mt_XlyF294bPR","mt_u3Y3Tb-G_n","mt_AVk2EmSULC","mt_w2xiMNkyyX","mt_q15w--Fb5H","mt_lFiDFPkVmH","mt_ByXgbTld6R","mt_15FduGRf5c","mt_Y2WcY2lOTK","mt_1nl396BaVa","mt_aulwq39aj8","mt_TlGhXAqC4p"];
const set=new Set(ids);const concepts=ids.map(id=>{const t=T.find(x=>x.id===id);if(!t)throw Error('missing '+id);return{id,name:t.name,ages:t.ageRangeStart+'-'+t.ageRangeEnd}});
const edges=E.filter(d=>set.has(d.topicId)&&set.has(d.prerequisiteId)).map(d=>({from:d.prerequisiteId,to:d.topicId,strength:d.strength}));
const outside=E.filter(d=>set.has(d.topicId)&&!set.has(d.prerequisiteId)).map(d=>({from:d.prerequisiteId,fromName:(T.find(x=>x.id===d.prerequisiteId)||{}).name,to:d.topicId}));
fs.writeFileSync(p.join(__dirname,'../concepts.js'),'// Generated from Marble Skill Taxonomy v1 (ODbL). IDs and edges are real.\nwindow.MARBLE='+JSON.stringify({concepts,edges},null,1)+';\n');
fs.writeFileSync(p.join(__dirname,'../concepts-used.json'),JSON.stringify({concepts,edges,prereqsOutsideSet:outside},null,1));
console.log(concepts.length,'concepts',edges.length,'edges',outside.length,'outside prereqs');
