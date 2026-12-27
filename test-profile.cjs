const fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(__dirname+'/dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const listeners={},nodes={},store={};
const context={FormData:class{constructor(form){this.get=k=>form[k]}},assert:require('node:assert/strict'),console,document:{querySelector(s){return nodes[s]??={innerHTML:''}},querySelectorAll(){return []},addEventListener(n,f){listeners[n]=f}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},listeners};
vm.runInNewContext(script+'\n'+`(async()=>{
await loadPhotos();data.welcome=true;
const act=action=>listeners.click({target:{dataset:{},closest:()=>({dataset:{action}})}});
data.sessions=[];
const old=backupPayload();
const submit=(first,last)=>listeners.submit({preventDefault(){},target:{id:'profile-form',first,last}});
assert.equal(initials(),'G');assert.equal(greeting(),'Welcome back.');
act('settings');assert($('#modal-root').innerHTML.includes('Edit profile'));act('editProfile');
assert($('#modal-root').innerHTML.includes('profile-form'));
submit(' Sam ',' Avery ');data=JSON.parse(localStorage.getItem(KEY));
assert.equal(initials(),'SA');const at=(d,h,m=0)=>greeting(new Date(2026,0,d,h,m));
for(const [period,start,end] of [['early',3,8],['morning',8,12],['afternoon',12,17],['evening',17,21],['late',21,24]]){
 const seen=new Set();
 for(let d=1;d<=400;d++){
  const line=at(d,start);
  assert(greetings[period].includes(line.replace('Sam','@')));
  assert.equal(line,at(d,end-1,59));
  assert.notEqual(line,at(d+1,start));
  if(period==='late'){assert.equal(line,at(d+1,0));assert.equal(line,at(d+1,1,59));if(new Date(2026,0,d+1,2,59).getHours()===2)assert.equal(line,at(d+1,2,59))}
  seen.add(line)
 }
 assert.equal(seen.size,period==='late'||period==='early'?6:3)
}
assert(home().includes('Sam'));assert(welcome().includes('Sam.'));assert($('#app').innerHTML.includes('>SA</button>'));
const fresh=backupPayload();await restoreBackup(old);assert.equal(initials(),'SA');
submit('Lee','');assert.equal(initials(),'L');await restoreBackup(fresh);assert.equal(initials(),'SA');
submit('<test>','');assert(home().includes('&lt;test&gt;'));submit('','');assert.equal(initials(),'G');
fresh.training.profile.first=3;assert.throws(()=>validateBackup(fresh));
console.log('PASS profile editing, initials, time, escaping, backup compatibility and clearing');
})()`,context);
