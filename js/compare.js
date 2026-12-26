// Keep the original watch players as an accessible fallback and for audio.
(() => {
  const origin = 'https://player.vimeo.com';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ar = document.documentElement.lang === 'ar';
  document.querySelectorAll('.sh').forEach(box => {
    const stage = box.querySelector('.sh-stage');
    const range = box.querySelector('.sh-range');
    const play = box.querySelector('.sh-play');
    const toggle = box.querySelector('.sh-stages-btn');
    const steps = [...box.querySelectorAll('.sh-step-btn')];
    const layers = [...box.querySelectorAll('.sh-v')];
    const mode = box.closest('.monitor')?.querySelector('.sh-mode');
    let visible = false, playing = !reduced, step = -1, manual = false, timer;
    const active = () => visible && !document.hidden && !box.hidden && playing;
    function paint() {
      const x = Number(range.value);
      stage.style.setProperty('--x', x+'%');
      box.querySelector('.sh-lab-b').style.opacity = x < 18 ? 0 : 1;
      box.querySelector('.sh-lab-a').style.opacity = x > 82 ? 0 : 1;
      range.setAttribute('aria-valuetext',ar ? 'قبل '+x+'٪، بعد '+(100-x)+'٪' : x+'% before, '+(100-x)+'% after');
    }
    range.addEventListener('input',paint);
    paint();

    const send = (frame,method,value) => frame?.contentWindow?.postMessage(JSON.stringify({method,value}),origin);
    const players = new Map();
    function load(layer) {
      if (players.has(layer)) return;
      const frame = document.createElement('iframe');
      frame.tabIndex = -1;
      frame.allow = 'autoplay; fullscreen; picture-in-picture';
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.title = range.getAttribute('aria-label');
      frame.src = origin+'/video/'+layer.dataset.id+'?background=1&autoplay=1&loop=1&muted=1&playsinline=1&quality=720p&autopause=0&transparent=0&api=1&dnt=1';
      frame.addEventListener('load',()=>send(frame,'ping'));
      players.set(layer,frame);
      layer.append(frame);
    }
    // Listen only to our own Vimeo windows. Keep the poster until playback starts.
    const ready = new Set();
    window.addEventListener('message',event => {
      if (event.origin !== origin) return;
      const layer = layers.find(l=>players.get(l)?.contentWindow === event.source);
      if (!layer) return;
      let msg = event.data;
      if (typeof msg === 'string') {
        try { msg = JSON.parse(msg); } catch { return; }
      }
      const frame = players.get(layer);
      if (msg?.event === 'playing' || msg?.event === 'timeupdate') {
        layer.classList.add('ready');
        if (!active()) send(frame,'pause');
      }
      if ((msg?.event === 'ready' || msg?.method === 'ping') && !ready.has(layer)) {
        ready.add(layer);
        send(frame,'addEventListener','playing');
        send(frame,'addEventListener','timeupdate');
        // Start the pair together. A later third layer joins the same timeline.
        if (ready.size === players.size) {
          for (const f of players.values()) send(f,'setCurrentTime',0);
        }
        for (const f of players.values()) send(f,active()?'play':'pause');
      }
    });

    function update() {
      clearTimeout(timer);
      play.classList.toggle('paused', !playing);
      play.setAttribute('aria-label',playing ? play.dataset.pause : play.dataset.play);
      if (active()) {
        for (const layer of layers) {
          if (!layer.classList.contains('sh-middle') || step >= 0) load(layer);
        }
        if (step >= 0 && !manual && !reduced)
          timer = setTimeout(()=>select((step+1)%steps.length),4000);
      }
      for (const frame of players.values()) send(frame,active()?'play':'pause');
    }
    function select(index) {
      step = index;
      box.classList.toggle('sh-staging',step >= 0);
      toggle.setAttribute('aria-pressed',String(step >= 0));
      toggle.querySelector('span').textContent = step >= 0 ? toggle.dataset.close : toggle.dataset.open;
      steps.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===step)));
      layers.forEach(layer=>layer.classList.toggle('sh-layer-on',step >= 0 && layer.classList.contains('sh-'+steps[step].dataset.layer)));
      update();
    }
    play.addEventListener('click',()=>{ playing = !playing; update(); });
    toggle?.addEventListener('click',()=>{
      manual = false;
      if (step < 0 && !reduced) playing = true;
      select(step < 0 ? 0 : -1);
    });
    steps.forEach((button,i)=>button.addEventListener('click',()=>{
      manual = true;
      select(i);
    }));
    function showComparison(show) {
      box.hidden = !show;
      if (mode) {
        mode.hidden = false;
        mode.textContent = show ? mode.dataset.single : mode.dataset.compare;
        box.closest('main').classList.toggle('is-comparing',show);
        if (show) document.querySelectorAll('.player iframe,.stages iframe').forEach(frame=>send(frame,'pause'));
      }
      update();
    }
    mode?.addEventListener('click',()=>showComparison(box.hidden));
    const observer = new IntersectionObserver(([entry])=>{
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(stage);
    document.addEventListener('visibilitychange',update);
    showComparison(true);
  });
})();
