'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),os=require('node:os'),path=require('node:path');
const {writeWebclip}=require('./build-webclip.cjs');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'grity-webclip-test-'));
try{
 const file=path.join(folder,'test.mobileconfig');
 writeWebclip('https://example.github.io/grity/',file);
 const p=fs.readFileSync(file,'utf8');
 const keys=[...p.matchAll(/<key>PayloadType<\/key><string>([^<]+)<\/string>/g)].map(m=>m[1]);assert.deepEqual(keys,['Configuration','com.apple.webClip.managed']);
 const embedded=Buffer.from(p.match(/<key>Icon<\/key><data>([\s\S]+?)<\/data>/)[1],'base64');assert.deepEqual(embedded,fs.readFileSync(path.join(__dirname,'src','icons','grity-192-v2.png')));
 assert(p.includes('<key>FullScreen</key><true/>'));assert(p.includes('<key>IsRemovable</key><true/>'));assert(p.includes('<key>PayloadRemovalDisallowed</key><false/>'));assert(p.includes('<key>URL</key><string>https://example.github.io/grity/</string>'));
 assert.throws(()=>writeWebclip('http://example.com/',file));assert.throws(()=>writeWebclip('https://user:pass@example.com/',file));
 console.log('PASS: configurable, removable full-screen Web Clip, exact embedded icon, safe HTTPS target.');
}finally{fs.rmSync(folder,{recursive:true,force:true})}
