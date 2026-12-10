let dip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('#pwaBox').style.display='block'});
addEventListener('appinstalled',()=>{closeModal('installModal');toast('অ্যাপ ইনস্টল হয়েছে ✓')});
async function pwaInstall(){if(!dip)return;dip.prompt();try{await dip.userChoice}catch(e){}dip=null;$('#pwaBox').style.display='none'}
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
$('#mon').value=S.month;monSync();msSync();go('dash');init();
