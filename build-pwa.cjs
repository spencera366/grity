'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=__dirname,src=path.join(root,'src'),dist=path.join(root,'dist');fs.mkdirSync(dist,{recursive:true});
// The tracked src/index.html is the authoritative hosted application.
const source=fs.readFileSync(path.join(src,'index.html'),'utf8');
// Copy the user-supplied app icon, pre-sized for iOS and PWA installers.
const iconFiles=['grity-192-v2.png','grity-512-v2.png','grity-touch-v2.png'];
for(const name of iconFiles)fs.copyFileSync(path.join(src,'icons',name),path.join(dist,name));
// iOS may fall back to the root apple-touch-icon.png path.
fs.copyFileSync(path.join(src,'icons','grity-touch-v2.png'),path.join(dist,'apple-touch-icon.png'));
for(const name of ['manifest.webmanifest','pwa.js'])fs.copyFileSync(path.join(src,name),path.join(dist,name));
const style='<style>.pwa-update-notice{position:fixed;z-index:28;bottom:calc(80px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(calc(100% - 24px),436px);display:flex;align-items:center;gap:8px;padding:12px;border:1px solid #675088;border-radius:15px;background:#252031;box-shadow:0 8px 30px #0008}.pwa-update-notice strong{font-size:13px}.pwa-update-notice .small{margin-top:5px}</style>';
const pre=`<link rel="manifest" href="./manifest.webmanifest">\n<link rel="apple-touch-icon" sizes="180x180" href="./grity-touch-v2.png">\n<link rel="icon" type="image/png" sizes="192x192" href="./grity-192-v2.png">\n<meta property="og:image" content="./grity-512-v2.png">\n<meta name="description" content="GRITY personal strength training">\n`;
const hash=crypto.createHash('sha256').update(source).update(style).update(pre).update(fs.readFileSync(path.join(src,'sw-template.js'))).update(fs.readFileSync(path.join(src,'pwa.js'))).update(fs.readFileSync(path.join(src,'manifest.webmanifest'))).update(Buffer.concat(iconFiles.map(name=>fs.readFileSync(path.join(dist,name))))).digest('hex').slice(0,16);
const html=source.replace('</title>',`</title>\n${pre}<meta name="grity-pwa-version" content="${hash}">\n`).replace('</head>',`${style}\n</head>`).replace('</body>','<script src="./pwa.js" defer></script>\n</body>');
fs.writeFileSync(path.join(dist,'index.html'),html);
// A fresh install URL bypasses old service-worker navigation caches, but uses the same app and storage.
fs.writeFileSync(path.join(dist,'install-grity.html'),html);
fs.writeFileSync(path.join(dist,'iphone.html'),html);
fs.writeFileSync(path.join(dist,'sw.js'),fs.readFileSync(path.join(src,'sw-template.js'),'utf8').replaceAll('__GRITY_VERSION__',hash));
console.log('Built GRITY PWA '+hash+' in '+dist);
fs.copyFileSync(path.join(src,'icon-install.html'),path.join(dist,'icon-install.html'));
fs.writeFileSync(path.join(dist,'.nojekyll'),'');
const {writeWebclip}=require('./build-webclip.cjs');
for(const name of ['GRITY.mobileconfig','GRITY-Icon.mobileconfig','_headers'])fs.rmSync(path.join(dist,name),{force:true});
if(process.env.GRITY_SITE_URL){
  writeWebclip(process.env.GRITY_SITE_URL,path.join(dist,'GRITY.mobileconfig'));
  fs.copyFileSync(path.join(dist,'GRITY.mobileconfig'),path.join(dist,'GRITY-Icon.mobileconfig'));
  const install=fs.readFileSync(path.join(dist,'icon-install.html'),'utf8').replace('<!-- OPTIONAL_WEBCLIP -->','<p><a class="primary" href="./GRITY-Icon.mobileconfig">Download optional GRITY Web Clip</a></p><p>Install only if the profile contains a single removable Web Clip for this exact website. If iOS rejects the profile, use Safari’s standard Add to Home Screen instead; do not change security settings.</p>');
  fs.writeFileSync(path.join(dist,'icon-install.html'),install);
}
