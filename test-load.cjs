const fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(__dirname+'/dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const listeners={},nodes={},store={};
const context={FormData:class{},assert:require('node:assert/strict'),console,document:{querySelector(s){return nodes[s]??={innerHTML:''}},querySelectorAll(){return []},addEventListener(n,f){listeners[n]=f}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},listeners};
vm.runInNewContext(script+'\n'+`(async()=>{
await loadPhotos();data.welcome=true;
const act=action=>listeners.click({target:{dataset:{},closest:()=>({dataset:{action}})}});
data.sessions=[];
const fields=o=>({get:k=>o[k]??null});
const track=(lift,mode,extra={})=>saveTracking(fields({lift,mode,...extra}));
const session={id:'trial',date:today(),name:'Trial',routineId:'pull',minutes:10,cardio:[],exercises:[{id:'hammer',sets:Array.from({length:3},()=>({weight:35,reps:12,done:true}))}]};
data.sessions.push(session);
assert.equal(volume(session),1260);
act('exDetail:hammer');act('tracking:hammer');assert($('#modal-root').innerHTML.includes('load-mode'));
track('hammer','pair');assert.equal(volume(session),2520);assert.equal(weekReview().current.volume,2520);assert.equal(maxHistory('hammer')[0].value,35);
assert.equal(setVolume({...pref('hammer'),alternating:true},{weight:35,reps:24}),840);
for(const [mode,weight,base,expected] of [['plates',3,0,2700],['all',6,0,2700],['side',70,0,1400],['plates',3,80,3500],['total',155,0,1550],['body',0,0,0]]){
 track('legpress',mode,{plate:45,base});assert.equal(setVolume(pref('legpress'),{weight,reps:10}),expected);
}
act('tracking:trial:0');track('hammer','total',{session:'trial',index:'0'});
assert.equal(weekReview().current.volume,1260);assert.equal(maxHistory('hammer').length,0);assert.equal(lastSets('hammer').length,0);
track('pullup','body');beginWorkout('pull');act('complete:0:0');assert(data.active.exercises[0].sets[0].done);assert.equal(volume(data.active),0);
act('logManual');listeners.change({target:{id:'ml-add',value:'pullup'}});listeners.input({target:{dataset:{mlset:'0:0:reps'},value:'9'}});saveManual();
assert.equal(maxHistory('pullup')[0].reps,9);
await restoreBackup(validateBackup(backupPayload()));assert.equal(pref('hammer').mode,'pair');assert.equal(weekReview().current.volume,1260);
console.log('PASS loads, volume, graphs, alternating, overrides, bodyweight, manual entry and backup');
})() `,context);
