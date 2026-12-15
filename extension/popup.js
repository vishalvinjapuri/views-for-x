const inputs = [...document.querySelectorAll('input')];
function preview() {
  const enabled = document.querySelector('#enabled').checked;
  document.querySelector('fieldset').disabled = !enabled;
  document.body.classList.toggle('off', !enabled);
  const details = [];
  if (document.querySelector('#pace').checked) details.push('12K/h');
  if (document.querySelector('#rate').checked) details.push('1.92%');
  document.querySelector('#extra').textContent = enabled ? details.join('  ·  ') : 'Counts hidden';
}
chrome.storage.local.get({enabled:true,pace:false,rate:false}).then(prefs => {
  for (const input of inputs) {
    input.checked = prefs[input.id];
    input.addEventListener('change', () => {
      preview();
      chrome.storage.local.set({[input.id]:input.checked});
    });
  }
  preview();
});
