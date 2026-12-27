'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const script=fs.readFileSync(__dirname+'/dist/index.html','utf8').split('<script>')[1].split('</script>')[0];
const syntheticImage='data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAAEAAQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDz+iiivRPqz//Z';
function boot(extra={}){
 const nodes={},store={},listeners={};
 const ctx=vm.createContext({FormData:class{},assert,console,document:{querySelector(s){return nodes[s]??={innerHTML:''}},querySelectorAll(){return []},addEventListener(n,f){listeners[n]=f}},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]},setInterval(){},setTimeout(){},clearTimeout(){},requestAnimationFrame(){},syntheticImage,...extra});
 vm.runInContext(script,ctx);return s=>vm.runInContext(s,ctx);
}
(async()=>{
 const old=boot();
 const backup=await old(`(async()=>{
  await loadPhotos();data.welcome=true;data.sessions=[];data.body=[];
  beginWorkout('push');data.active.start=Date.now()-120000;data.active.exercises[0].sets[0].weight=85;data.active.exercises[0].sets[0].reps=9;data.active.exercises[0].sets[0].done=true;finish();
  data.body.push({date:today(),weight:145});
  await writePhoto({id:'synthetic-photo',date:today(),created:Date.now(),pose:'Front',note:'synthetic only',image:syntheticImage});
  return JSON.stringify(backupPayload());
 })()`);
 const fresh=boot({incoming:backup});
 await fresh(`(async()=>{
  await loadPhotos();
  const b=validateBackup(JSON.parse(incoming));assert.equal(b.format,'grity-backup');assert.equal(b.version,1);await restoreBackup(b);
  assert.equal(data.sessions.length,1);assert.equal(data.sessions[0].exercises[0].sets[0].weight,85);assert.equal(data.sessions[0].exercises[0].sets[0].reps,9);assert.equal(data.body[0].weight,145);
  assert.equal(photoCache.length,1);assert.equal(photoCache[0].image,syntheticImage);
  assert.equal(JSON.stringify(data),JSON.stringify(b.training));assert.equal(JSON.stringify(photoCache),JSON.stringify(b.photos));
  assert.equal(JSON.stringify(JSON.parse(localStorage.getItem(KEY))),JSON.stringify(b.training));
  assert.equal(JSON.stringify(JSON.parse(localStorage.getItem(PHOTO_KEY))),JSON.stringify(b.photos));
  assert.throws(()=>validateBackup({...b,version:999}));
 })()`);
 console.log('PASS: synthetic workout, weigh-in, routines and JPEG photo round-trip in fresh simulated local storage; invalid format rejected.');
})().catch(e=>{console.error(e);process.exit(1)});
