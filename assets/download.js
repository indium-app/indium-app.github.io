// The first page's downloads: which system this is, asked of the browser alone. Without it the page shows all of them.
'use strict';

function visitorSystem() {
  const text = navigator.userAgent, touch = navigator.maxTouchPoints > 1;
  if (/iPhone|iPod|iPad/.test(text)) return 'ios';
  if (/Android/.test(text)) return 'android';
  // An iPad says that it is a Mac, but no Mac has a screen to touch.
  if (/Macintosh/.test(text)) return touch ? 'ios' : 'macos';
  if (/Windows/.test(text)) return 'windows';
  return /Linux|X11/.test(text) && !/CrOS/.test(text) ? 'linux' : null;
}

// Windows on ARM calls itself x64 where the browser (Firefox) cannot be asked; the x64 version runs there, too.
async function visitorCPU() {
  if (/aarch64|arm64/i.test(navigator.userAgent)) return 'arm64';
  try {
    const { architecture } = await navigator.userAgentData.getHighEntropyValues(['architecture']);
    return architecture === 'arm' ? 'arm64' : 'x64';
  } catch { return 'x64'; }
}

// null: there are files, but none for this one.
function pickCPU(cpu, there, system) {
  if (there.includes('any')) return 'any';
  if (there.includes(cpu)) return cpu;
  if (system === 'windows' && there.includes('x64')) return 'x64';
  return system === 'macos' || system === 'android' ? there[0] : null;
}

(async () => {
  const tabs = [...document.querySelectorAll('.systems button')], panels = [...document.querySelectorAll('.system')];
  const list = document.querySelector('.systems'), own = visitorSystem();
  const show = (id) => {
    for (const tab of tabs) {
      tab.setAttribute('aria-selected', String(tab.dataset.system === id));
      // On a phone they are in a row that is wider than the screen.
      if (tab.dataset.system === id) list.scrollLeft = tab.offsetLeft - (list.clientWidth - tab.offsetWidth) / 2;
    }
    for (const panel of panels) panel.hidden = panel.dataset.system !== id;
  };
  list.hidden = false;
  document.querySelector('.downloads').classList.add('tabbed');
  for (const [i, tab] of tabs.entries()) {
    tab.addEventListener('click', () => show(tab.dataset.system));
    tab.addEventListener('keydown', (event) => {
      const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      show(next.dataset.system);
    });
  }
  show(own || tabs[0].dataset.system);
  if (!own) return;

  const panel = panels.find((one) => one.dataset.system === own), files = [...panel.querySelectorAll('a[data-cpu]')], main = document.getElementById('download');
  if (!files.length) {
    main.classList.add('soon');
    main.lastChild.textContent = panel.dataset.soon;
    return;
  }
  // The first is the one for most. Safari does not say which Mac it is on; where there is one CPU only, it is that one.
  const cpu = pickCPU(await visitorCPU(), files.map((one) => one.dataset.cpu), own);
  if (!cpu) return;
  for (const one of files) one.classList.toggle('own', one.dataset.cpu === cpu);
  main.href = files.find((one) => one.dataset.cpu === cpu).href;
  main.lastChild.textContent = panel.dataset.get;
})();
