// Run from the repository root: node scripts/check-content.cjs
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const {projects,identity}=vm.runInNewContext(fs.readFileSync(path.join(root,'projects.js'),'utf8')+';({projects,identity:portfolioIdentity})');
const keys=new Set(projects.map(p=>p.key));
assert.equal(keys.size,projects.length,'Project keys must be unique');
assert.equal(new Set(identity.order).size,projects.length,'Every project needs one order entry');
for(const key of [...identity.order,...identity.featured])assert(keys.has(key),'Unknown project: '+key);
const verifyAsset=file=>{assert.equal(path.basename(file),file,'Asset must be a filename');assert(fs.existsSync(path.join(root,'assets',file)),'Missing asset: '+file);};
for(const p of projects){
 assert(p.presentation.name&&p.presentation.tagline&&p.scan.value,p.key+' needs presentation and result metadata');
 const order=p.order||p.story.map((_,i)=>i+1);
 assert.equal(new Set(order).size,order.length,p.key+' has a duplicate section');
 for(const n of order){
  const s=p.sections[n];assert(s&&p.headings[n-1]&&p.story[n-1],p.key+' missing section '+n);
  assert(s.body.length&&s.body.every(t=>typeof t==='string'&&t.trim()),p.key+' missing narrative');
  if(s.evidence){assert(Array.isArray(s.evidence.notes));for(const shot of s.evidence.shots){verifyAsset(shot.file);assert(shot.width>0&&shot.height>0,'Image dimensions required');}}
 }
 if(p.hero)assert(p.hero.title&&p.hero.text&&p.hero.fact.length===2,p.key+' incomplete hero');
 if(p.repository)assert(new URL(p.repository).hostname==='github.com','Unexpected repository host');
}
console.log(projects.length+' projects: narrative, presentation, scene references and screen assets verified.');
