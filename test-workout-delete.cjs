const fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(__dirname+'/dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const listeners={},nodes={},store={};
const context={assert:require('node:assert/strict'),console,document:{querySelector(s){return nodes[s]??={innerHTML:''}},querySelectorAll(){return []},addEventListener(n,f){listeners[n]=f}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},listeners};
vm.runInNewContext(script+'\n'+`(async()=>{
await loadPhotos();data.welcome=true;
const act=action=>listeners.click({target:{dataset:{},closest:()=>({dataset:{action}})}});
data.sessions=[];
const before=JSON.stringify(data.routines),body=JSON.stringify(data.body);
function log(weight){
 beginWorkout('push');data.active.start=Date.now()-65000;
 data.active.exercises[0].sets[0].weight=weight;
 act('complete:0:0');assert(!('restUntil' in data.active));assert(!activeWorkout().includes('Skip rest'));
 assert.match(document.querySelector('#elapsed').textContent,/1:0[56] elapsed/);
 finish();return data.sessions.at(-1).id
}
const one=log(100),two=log(150);
assert(dayHistory().includes('session:'+two));assert.equal(weekReview().current.workouts,2);
act('session:'+two);const modal=()=>document.querySelector('#modal-root').innerHTML;
assert(modal().includes('deleteSession:'+two));act('deleteSession:'+two);assert(modal().includes('confirmDeleteSession:'+two));
act('session:'+two);assert.equal(data.sessions.length,2);
beginWorkout('pull');const active=JSON.stringify(data.active);
act('deleteSession:'+two);act('confirmDeleteSession:'+two);
data=JSON.parse(localStorage.getItem(KEY));
assert.equal(data.sessions.length,1);assert.equal(data.sessions[0].id,one);assert.equal(weekReview().current.workouts,1);
assert.equal(maxHistory('bench').at(-1).value,100);assert.equal(lastSets('bench')[0].weight,100);
assert(calendar().includes(today()+', workout logged'));
act('confirmDeleteSession:'+one);assert.equal(data.sessions.length,0);assert(!calendar().includes(today()+', workout logged'));
assert.equal(maxHistory('bench').length,0);assert.equal(JSON.stringify(data.routines),before);assert.equal(JSON.stringify(data.active),active);assert.equal(JSON.stringify(data.body),body);
validateBackup(backupPayload());console.log('PASS elapsed only, cancellation, same-day deletion, persistence, calendar, weekly review, charts, active workout and routines');
})()`,context);
