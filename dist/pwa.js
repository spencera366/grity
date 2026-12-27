'use strict';
(()=>{
  const status={ready:false,version:document.querySelector('meta[name="grity-pwa-version"]')?.content||'',message:'Preparing offline app…',registration:null};
  window.GRITY_PWA=status;
  let requested=false,lastCheck=0;
  function activeWorkout(){try{return !!data.active}catch{return false}}
  function announce(message){try{toast(message)}catch{}}
  function removeUpdateNotice(){document.getElementById('grity-update-notice')?.remove()}
  function showUpdateNotice(){
    if(!status.registration?.waiting||document.getElementById('grity-update-notice'))return;
    const notice=document.createElement('div');notice.id='grity-update-notice';notice.className='pwa-update-notice';notice.setAttribute('role','status');
    const text=document.createElement('div');text.className='grow';const h=document.createElement('strong');h.textContent='GRITY update available';const p=document.createElement('div');p.className='small';p.textContent='Your saved data will stay on this device.';text.append(h,p);
    const update=document.createElement('button');update.type='button';update.className='btn smallbtn';update.textContent='Update';update.addEventListener('click',()=>{if(activeWorkout()){announce('Finish your workout before applying this update.');return}requested=true;status.registration.waiting?.postMessage({type:'GRITY_APPLY_UPDATE'});update.disabled=true;update.textContent='Updating…'});
    const later=document.createElement('button');later.type='button';later.className='icon-button';later.textContent='×';later.setAttribute('aria-label','Dismiss update notice');later.addEventListener('click',removeUpdateNotice);notice.append(text,update,later);document.body.appendChild(notice);
  }
  status.checkUpdate=async(manual=false)=>{if(!status.registration){if(manual)announce(status.message);return}if(status.registration.waiting){showUpdateNotice();return}if(!navigator.onLine){if(manual)announce('You’re offline. Updates are checked when you reconnect.');return}if(!manual&&Date.now()-lastCheck<15*60*1000)return;lastCheck=Date.now();try{await status.registration.update();if(status.registration.waiting)showUpdateNotice();else if(manual)announce('Update check completed. If a new version is ready, GRITY will offer it here.')}catch(e){if(manual)announce('Could not check for updates. Offline features still work if already installed.')}};
  if(!window.isSecureContext||!('serviceWorker' in navigator)){status.message='Offline installation requires a supported HTTPS website.';return}
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(requested)location.reload()});
  navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
    status.registration=reg;if(reg.waiting)showUpdateNotice();reg.addEventListener('updatefound',()=>{const worker=reg.installing;if(!worker)return;worker.addEventListener('statechange',()=>{if(worker.state==='installed'&&navigator.serviceWorker.controller)showUpdateNotice();if(worker.state==='redundant'&&!status.ready)status.message='Offline setup could not complete. Open GRITY online and try again.'})});
    status.checkUpdate();return navigator.serviceWorker.ready;
  }).then(reg=>{if(reg){status.ready=true;status.message='App shell is ready for offline use on this device.';if(reg.waiting)showUpdateNotice()}}).catch(()=>{status.message='Offline setup could not complete. Open GRITY online and try again.'});
  window.addEventListener('online',()=>status.checkUpdate());document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')status.checkUpdate()});
})();
