'use strict';
const fs=require('node:fs'),path=require('node:path');
function writeWebclip(siteURL,profile){
const target=new URL(siteURL);
if(target.protocol!=='https:'||target.username||target.password||target.search||target.hash)throw new Error('Use the final HTTPS app URL without credentials, query, or fragment.');
if(!target.pathname.endsWith('/'))target.pathname+='/';
const url=target.href.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const icon=fs.readFileSync(path.join(__dirname,'src','icons','grity-192-v2.png'));
const base64=icon.toString('base64');
const xml=`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "https://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>PayloadType</key><string>Configuration</string>
  <key>PayloadVersion</key><integer>1</integer>
  <key>PayloadIdentifier</key><string>app.grity.webclip-profile</string>
  <key>PayloadUUID</key><string>0A251F20-4534-44F9-B441-B3D260E3D203</string>
  <key>PayloadDisplayName</key><string>GRITY Home Screen Icon</string>
  <key>PayloadDescription</key><string>Adds a removable GRITY Home Screen Web Clip with your custom icon. No device management, certificates, VPN, or security settings.</string>
  <key>PayloadOrganization</key><string>GRITY</string>
  <key>PayloadRemovalDisallowed</key><false/>
  <key>PayloadContent</key>
  <array>
    <dict>
      <key>PayloadType</key><string>com.apple.webClip.managed</string>
      <key>PayloadVersion</key><integer>1</integer>
      <key>PayloadIdentifier</key><string>app.grity.webclip-profile.icon</string>
      <key>PayloadUUID</key><string>ADC77452-F183-42C1-B5FD-1B09128F063E</string>
      <key>PayloadDisplayName</key><string>GRITY</string>
      <key>Label</key><string>GRITY</string>
      <key>URL</key><string>${url}</string>
      <key>Icon</key><data>${base64}</data>
      <key>FullScreen</key><true/>
      <key>IsRemovable</key><true/>
      <key>Precomposed</key><true/>
    </dict>
  </array>
</dict>
</plist>
`;
fs.writeFileSync(profile,xml);
console.log('Created GRITY custom-icon Web Clip ('+icon.length+' byte embedded PNG)');
}
module.exports={writeWebclip};
