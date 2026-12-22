const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function onceVisible(element, threshold, callback) {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    callback();
  }, { threshold });
  observer.observe(element);
}

// Reset time: both bars run on a real clock, so "before" takes its actual 14.16 seconds.
// Plays once when the panel comes into view. The button skips to the end or runs it again.
const reset = document.querySelector('[data-reset]');
if (reset) {
  const times = { after: 0.74, before: 14.16 };
  const button = reset.querySelector('[data-race]');
  const running = reset.querySelector('[data-running]');
  const lanes = Object.entries(times).map(([name, seconds]) => ({
    seconds,
    share: seconds / times.before * 100,
    clock: reset.querySelector(`[data-clock="${name}"]`),
    bar: reset.querySelector(`[data-bar="${name}"]`)
  }));
  let frame = 0;

  const draw = elapsed => {
    for (const { seconds, share, clock, bar } of lanes) {
      const time = Math.min(elapsed, seconds);
      clock.textContent = time.toFixed(2);
      bar.style.width = `${time / seconds * share}%`;
    }
  };
  const finish = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    draw(times.before);
    running.hidden = true;
    button.textContent = 'Run in real time';
  };
  const run = () => {
    const start = performance.now();
    running.hidden = false;
    button.textContent = 'Skip to the end';
    const tick = now => {
      const elapsed = Math.max(0, now - start) / 1000;
      if (elapsed >= times.before) return finish();
      draw(elapsed);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };

  button.hidden = false;
  button.addEventListener('click', () => (frame ? finish() : run()));
  if (!reducedMotion) onceVisible(reset, .4, () => { if (!frame) run(); });
}

// Team replacement: one state name drives the whole diagram through CSS.
const demo = document.querySelector('[data-demo]');
if (demo) {
  const sequences = {
    without: ['queued', 'blocked'],
    with: ['queued', 'flushed', 'saved']
  };
  const messages = {
    queued: 'Hibernate is holding the deletes. MySQL still has the old rows.',
    blocked: 'Blocked: these student IDs already have a row.',
    flushed: 'The old rows are gone. Every student ID is free.',
    saved: 'Saved. Every student has one assignment.'
  };
  const modes = demo.querySelectorAll('[data-mode]');
  const status = demo.querySelector('[data-status]');
  let mode = 'without';
  let timer = 0;

  const show = state => {
    demo.dataset.state = state;
    status.textContent = messages[state];
    const reached = sequences[mode].indexOf(state);
    for (const list of demo.querySelectorAll('[data-steps]')) {
      list.hidden = list.dataset.steps !== mode;
      list.querySelectorAll('[data-go]').forEach((item, index) => {
        item.toggleAttribute('data-done', index <= reached);
        const step = item.querySelector('button');
        if (index === reached) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
      });
    }
  };
  const play = (index = 0) => {
    clearTimeout(timer);
    show(sequences[mode][index]);
    if (index + 1 < sequences[mode].length) timer = setTimeout(play, 1500, index + 1);
  };

  demo.querySelectorAll('.slots li').forEach((slot, index) => slot.style.setProperty('--n', index));
  for (const item of demo.querySelectorAll('[data-go]')) {
    const step = document.createElement('button');
    step.type = 'button';
    step.append(...item.childNodes);
    item.append(step);
    step.addEventListener('click', () => {
      clearTimeout(timer);
      show(item.dataset.go);
    });
  }
  for (const button of modes) {
    button.addEventListener('click', () => {
      mode = button.dataset.mode;
      modes.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      play();
    });
  }

  demo.classList.add('has-demo');
  demo.querySelector('[data-modes]').hidden = false;
  show('blocked');
}
