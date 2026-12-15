const inputs = [...document.querySelectorAll('input')];
function syncControls() {
  const enabled = document.querySelector('#enabled').checked;
  document.querySelector('fieldset').disabled = !enabled;
}
chrome.storage.local.get({enabled:true,pace:false,rate:false}).then(prefs => {
  for (const input of inputs) {
    input.checked = prefs[input.id];
    input.addEventListener('change', () => {
      syncControls();
      chrome.storage.local.set({[input.id]:input.checked});
    });
  }
  syncControls();
});
