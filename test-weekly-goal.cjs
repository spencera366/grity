const fs=require('node:fs'),vm=require('node:vm');
const script=fs.readFileSync(__dirname+'/dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const listeners={},nodes={},store={};
const context={FormData:class{},assert:require('node:assert/strict'),console,document:{querySelector(s){return nodes[s]??={innerHTML:''}},querySelectorAll(){return []},addEventListener(n,f){listeners[n]=f}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store[k],setItem:(k,v)=>store[k]=v},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},listeners};
vm.runInNewContext(script+'\n'+`(async()=>{
await loadPhotos();data.welcome=true;
const act=action=>listeners.click({target:{dataset:{},closest:()=>({dataset:{action}})}});
data.sessions=[];
const sunday=new Date(2026,11,27,23,59),monday=new Date(2026,11,28,0,0);
const session={date:'2026-12-21',exercises:[],summaryOnly:true};
data.sessions=[{...session,demo:true},{...session,date:'2026-12-20'},{...session,summaryOnly:false,cardio:[{minutes:15}]}];
for(let i=0;i<=9;i++){
 const html=weeklyGoal(sunday);
 assert(html.includes(i+' out of 4 workouts'));
 assert(html.includes('<span style="width:'+Math.min(i*25,100)+'%"'));
 assert(html.includes('class="extra" style="width:'+Math.min(100,Math.max(0,(i-4)*25))+'%"'));
 data.sessions.push(i===0?session:{date:'2026-12-27',exercises:[{sets:[{done:true}]}]});
}
assert(weeklyGoal(monday).includes('0 out of 4'));
data.sessions=[{...session,date:'2026-12-28'}];assert(weeklyGoal(monday).includes('1 out of 4'));
assert(weeklyGoal(new Date(2027,0,3)).includes('1 out of 4'));
data.sessions=[];assert(weeklyGoal(monday).includes('0 out of 4'));
assert.equal(home().split('class="weekly-goal"').length,2);assert(!home().includes('Weekly target (demo)'));
assert(home().indexOf('weekly-goal')<home().indexOf('class="hero"'));
console.log('PASS weekly goal, both layers 0–9, Monday reset, year boundary, manual and deleted workouts, single home line');
})()`,context);
