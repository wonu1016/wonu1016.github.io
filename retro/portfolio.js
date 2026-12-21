const tabList = document.querySelector('[data-tabs]');
const tabs = [...tabList.querySelectorAll('a')];
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));

function showTab(index, moveFocus = false) {
  tabs.forEach((tab, position) => {
    const selected = position === index;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[position].hidden = !selected;
  });
  if (moveFocus) tabs[index].focus();
}

function showTabFromHash() {
  const index = tabs.findIndex(tab => tab.hash === window.location.hash);
  if (index >= 0) {
    showTab(index);
    requestAnimationFrame(() => panels[index].scrollIntoView({ block: 'nearest' }));
  }
}

tabList.setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.id = panels[index].id + '-tab';
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].setAttribute('aria-labelledby', tab.id);
  panels[index].tabIndex = 0;

  tab.addEventListener('click', event => {
    event.preventDefault();
    showTab(index);
    if (window.location.hash !== tab.hash) history.replaceState(null, '', tab.hash);
  });

  tab.addEventListener('keydown', event => {
    const directions = {
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = directions[event.key];
    if (next === undefined) return;
    event.preventDefault();
    showTab(next, true);
    if (window.location.hash !== tabs[next].hash) history.replaceState(null, '', tabs[next].hash);
  });
});

showTab(0);
showTabFromHash();
window.addEventListener('hashchange', showTabFromHash);
