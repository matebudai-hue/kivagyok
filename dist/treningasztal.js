// The same anchors and sections remain usable if this enhancement does not run.
(() => {
  const list = document.querySelector('#lapok');
  if (!list) return;
  const tabs = [...list.querySelectorAll('a[href^="#"]')];
  const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
  if (!tabs.length || panels.some(panel => !panel)) return;
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-labelledby', 'desk-title');
  panels[0].parentElement.classList.add('is-enhanced');
  tabs.forEach((tab, i) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[i].id);
    panels[i].setAttribute('role', 'tabpanel');
    panels[i].setAttribute('aria-labelledby', tab.id);
    panels[i].tabIndex = 0;
  });
  let active = -1;
  function show(index, {animate = false, focus = false} = {}) {
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
      panels[i].classList.toggle('is-turned', animate && i === index && active !== index);
    });
    active = index;
    if (focus) tabs[index].focus({preventScroll: true});
  }
  function select(index, focus = false) {
    if (location.hash !== tabs[index].hash) history.pushState(null, '', tabs[index].hash);
    show(index, {animate: true, focus});
  }
  function sync() {
    const index = tabs.findIndex(tab => tab.hash === location.hash);
    show(index === -1 ? 0 : index);
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      select(i);
      if (panels[i].getBoundingClientRect().top > innerHeight - 80) {
        const board = list.closest('.table-board');
        board.scrollIntoView({block: 'start'});
      }
    });
    tab.addEventListener('keydown', event => {
      const shifts = {ArrowRight: 1, ArrowLeft: -1};
      let next;
      if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else if (event.key === ' ') next = i;
      else if (event.key in shifts) next = (i + shifts[event.key] + tabs.length) % tabs.length;
      else return;
      event.preventDefault();
      select(next, true);
    });
  });
  window.addEventListener('hashchange', sync);
  sync();
})();
