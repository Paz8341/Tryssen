(() => {
  'use strict';
  const main = document.querySelector('#main');
  if (!main || !CSS.supports('selector(:has(*))')) return;

  // Gregorian Easter Sunday (Meeus/Jones/Butcher), expressed as a UTC calendar day.
  function easter(year) {
    const a = year % 19, b = Math.floor(year / 100), c = year % 100;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19*a + b - Math.floor(b/4) - g + 15) % 30;
    const l = (32 + 2*(b%4) + 2*Math.floor(c/4) - h - c%4) % 7;
    const m = Math.floor((a + 11*h + 22*l) / 451);
    const n = h + l - 7*m + 114;
    return Date.UTC(year, Math.floor(n/31) - 1, n%31 + 1);
  }

  function season(year, month, day) {
    if (month === 12 || (month === 1 && day <= 7)) return 'christmas';
    if (month === 10) return 'halloween';
    return new Date(easter(year)).getUTCMonth() + 1 === month ? 'easter' : 'none';
  }

  const preview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    && new URLSearchParams(location.search).get('season');
  const clock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm', year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23'
  });
  // Only local, fixed artwork is inserted. Each corner has its own SVG viewport.
  const svg = (cls, size, body) =>
    `<svg class="${cls}" viewBox="0 0 ${size}" focusable="false">${body}</svg>`;

  function egg(x, y, angle, color, stripe) {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      <path fill="${color}" d="M-25 4C-25-14-12-35 0-35S25-14 25 4C25 40-25 40-25 4"/>
      <path fill="none" stroke="${stripe}" stroke-width="6" d="M-24-5Q0 6 24-5M-23 13Q0 24 23 13"/>
      <path stroke="#fff9e6" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round" d="M-21 4Q0 14 21 4"/>
      <path fill="#fff" opacity=".45" d="M-16-13Q-9-33 2-29Q-8-24-10-13Z"/>
    </g>`;
  }

  function spring(right) {
    const flowers = [16,49,80,183,212,246].map((x,i) => {
      const y = [86,106,65,88,120,143][i];
      return `<path d="M${x} ${y}q-8 43 12 86" stroke="#699142" stroke-width="4" fill="none"/>
        <g transform="translate(${x} ${y}) scale(${i%2 ? .74 : 1})">
        ${[0,72,144,216,288].map(a=>`<ellipse cy="-9" rx="6" ry="9" transform="rotate(${a})" fill="${i%2?'#ffcfde':'#fffbea'}"/>`).join('')}
        <circle r="6" fill="#efaa27"/></g>`;
    }).join('');
    return svg('corner' + (right?' right':''), '280 210', `
      <path fill="#437644" d="M0 204V94q40 15 48 53Q32 109 51 77q26 35 25 73 36-49 90 2 0-40 48-69-3 40-29 66 44-31 80-22-21 53-95 70Z"/>
      ${flowers}
      <g transform="translate(132 100) rotate(${right?9:-6})">
        <ellipse cy="48" rx="44" ry="49" fill="#ead6bc"/>
        <g fill="#fff5df" stroke="#dec6ac" stroke-width="2">
          <ellipse cx="-21" cy="-37" rx="13" ry="44" transform="rotate(-13 -21 -37)"/>
          <ellipse cx="17" cy="-42" rx="13" ry="46" transform="rotate(12 17 -42)"/>
          <ellipse cy="3" rx="41" ry="34"/>
        </g>
        <path stroke="#eaa49e" stroke-width="9" stroke-linecap="round" d="M-26-61l9 29M22-68l-7 32"/>
        <path stroke="#49352d" stroke-width="7" stroke-linecap="round" d="M-17 1v2M17 1v2"/>
        <path fill="#dd8987" d="M-6 8Q0 5 6 8L0 14Z"/>
        <path fill="none" stroke="#704835" stroke-width="2" d="M0 13q-4 9-9 3m9-3q4 9 9 3"/>
        <path stroke="#f4bcae" stroke-width="7" stroke-linecap="round" d="M-26 12h5m42 0h5"/>
      </g>
      ${egg(37,149,-23,'#f5bb48','#fff1ac')}
      ${egg(80,144,12,right?'#96c4ed':'#df94ab','#fff2e1')}
      ${egg(181,145,-15,'#96d6c1','#fffcdf')}
      ${egg(222,161,22,right?'#ef94a1':'#c3a6e5','#fff5dc')}
      <path fill="#83a642" d="M0 210v-63l26 34-5-23 43 23 34-23-8 26 45-13 30 15 22-27 4 25 43-14-7 12 51-22-24 50Z"/>
      <g fill="#fff4dd"><ellipse cx="117" cy="147" rx="13" ry="17"/><ellipse cx="149" cy="147" rx="13" ry="17"/></g>`);
  }

  function pumpkin(x,y,scale,lit) {
    return `<g transform="translate(${x} ${y}) scale(${scale})">
      <path fill="#84904a" d="M-8-29Q-19-58 6-61L14-53Q0-51 8-29Z"/>
      <ellipse rx="62" ry="42" fill="#c14c1b"/>
      <ellipse rx="48" ry="46" fill="#ec7020"/>
      <ellipse rx="26" ry="46" fill="#ff962c"/>
      <path fill="#ffcd69" d="M-44-11Q-41-34-22-36Q-33-30-37-11Z"/>
      ${lit ? '<path fill="#552030" d="M-40-4l14-18 12 22M40-4L26-22 14 0M-40 8Q0 26 40 8Q0 60-40 8"/><path fill="#ffe584" d="M-34-6l8-10 7 12M34-6l-8-10-7 12M-29 16Q0 28 29 16Q0 44-29 16"/>' : ''}
    </g>`;
  }

  function autumn(right) {
    return svg('corner'+(right?' right':''),'280 210',`
      <ellipse cx="118" cy="183" rx="132" ry="26" fill="#25172f"/>
      ${pumpkin(112,132,1.14,true)}
      ${right ? '' : `<g transform="rotate(-12 112 90)">
        <path fill="#261b38" stroke="#775376" stroke-width="2" d="M53 88Q90-10 157 12L181 45 148 31Q142 56 166 88Z"/>
        <path fill="#9e4877" d="M65 66Q109 76 155 63L166 84H56Z"/>
        <ellipse cx="110" cy="88" rx="94" ry="12" fill="#392445"/>
        <path stroke="#ffc366" fill="none" stroke-width="5" d="M99 68h21v16H99Z"/>
      </g>`}
      ${pumpkin(40,161,.67,false)}${pumpkin(199,166,.62,false)}
      <path fill="#edac41" d="M210 180q20-48 61-40-12 39-61 40M44 120Q2 113 6 75q35 9 38 45"/>
      <path fill="#bd582d" d="M0 178q31-13 67 19-44 4-67-19M180 190q35-18 74-8-28 25-74 8"/>
    `);
  }

  const bat = '<path fill="#211935" d="M-40-12Q-22-17-6-4L-5-11 0-7 5-11 6-4Q22-17 40-12 26-7 27 5 12 0 0 17-12 0-27 5-26-7-40-12"/>';
  const sky = svg('sky','260 165',`
    <circle cx="87" cy="79" r="73" fill="#fff1b7" opacity=".14"/>
    <circle cx="87" cy="79" r="56" fill="#fff1b7" opacity=".24"/>
    <circle cx="87" cy="79" r="47" fill="#ffeab0"/>
    <g transform="translate(122 95) rotate(-17)">${bat}</g>
    <g transform="translate(184 42) rotate(12) scale(.71)">${bat}</g>
    <g transform="translate(211 112) rotate(-23) scale(.5)">${bat}</g>`);

  function lights(side) {
    return svg('lights '+side,'360 90',`
      <path d="M0 0Q180 140 360-10" fill="none" stroke="#264838" stroke-width="3"/>
      ${Array.from({length:12},(_,i)=>{
        const t=(i+.5)/12;
        return `<g transform="translate(${360*t} ${280*t-290*t*t})">
          <circle cy="10" r="15" fill="#ffe68b" opacity=".32"/>
          <path stroke="#284239" stroke-width="4" d="M0 0v7"/>
          <ellipse cy="11" rx="5" ry="7" fill="#fffde1" stroke="#ffd076" stroke-width="2"/>
        </g>`;
      }).join('')}`);
  }

  function winter() {
    const flakes = Array.from({length:112},(_,i)=>{
      const speed = 16 + i%13;
      const phase = (i*.618034)%1;
      return `<span class="flake" style="--x:${(i*37)%101}%;--y:${phase*100}%;
        --size:${i%5===0?25:14+i%12}px;--speed:${speed}s;--delay:${-phase*speed}s">${i%5===0?'❅':'•'}</span>`;
    });
    return lights('') + lights('right') + `<div class="snow">${flakes.join('')}</div>`;
  }

  const motifs = {
    christmas: winter,
    easter: () => spring(false) + spring(true),
    halloween: () => sky + autumn(false) + autumn(true)
  };
  const art = document.createElement('div');
  art.setAttribute('aria-hidden','true');
  art.inert = true;
  let timer;

  // Keep the entire text area clear, including after a language or width change.
  const resize = new ResizeObserver(() => {
    const hero = art.parentElement;
    if (!hero) return;
    const rect = hero.getBoundingClientRect();
    const bottom = hero.querySelector('p').getBoundingClientRect().bottom - rect.top + 6;
    const snow = art.querySelector('.snow');
    if (snow) {
      const range = document.createRange();
      const bounds = ['h1','p'].map(selector => {
        range.selectNodeContents(hero.querySelector(selector));
        return range.getBoundingClientRect();
      });
      const x = Math.max(0, Math.min(...bounds.map(r=>r.left)) - rect.left - 10);
      const top = bounds[0].top - rect.top - 6;
      snow.style.clipPath = `polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,
        ${x}px ${top}px,${rect.width-x}px ${top}px,${rect.width-x}px ${bottom}px,${x}px ${bottom}px,${x}px ${top}px)`;
    }
    for (const detail of art.querySelectorAll('svg')) {
      const box = detail.getBoundingClientRect();
      const textTop = hero.querySelector('h1').getBoundingClientRect().top;
      const overlaps = box.top < rect.top + bottom && box.bottom > textTop;
      detail.style.visibility = overlaps && rect.width <= 950 ? 'hidden' : 'visible';
    }
    art.style.visibility = 'visible';
  });

  function mount() {
    resize.disconnect();
    const hero = main.querySelector('.hero');
    if (!hero || !hero.style.backgroundImage) return;
    art.style.visibility = 'hidden';
    hero.prepend(art);
    if (getComputedStyle(art).position !== "absolute") { art.remove(); return; }
    for (const node of [hero, hero.querySelector('h1'), hero.querySelector('p')]) resize.observe(node);
  }

  // The app replaces main's children on navigation and language changes.
  const observer = new MutationObserver(mount);
  function refresh() {
    clearTimeout(timer);
    const now = new Date();
    const parts = Object.fromEntries(clock.formatToParts(now).map(p => [p.type, Number(p.value)]));
    const {year, month, day, hour, minute, second} = parts;
    const mode = preview === 'none' || Object.hasOwn(motifs, preview)
      ? preview : season(year, month, day);
    if (art.dataset.mode !== mode) {
      observer.disconnect();
      resize.disconnect();
      art.remove();
      art.dataset.mode = mode;
      art.className = 'seasonal ' + mode;
      art.innerHTML = motifs[mode]?.() || '';
      if (mode !== 'none') {
        observer.observe(main, {childList:true});
        mount();
      }
    }
    // Recheck after the Stockholm clock change on DST transition days.
    const seconds = 86400 - hour*3600 - minute*60 - second;
    const transition = (month === 3 || month === 10) && day >= 25 &&
      new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 0;
    const wait = transition && hour < 3 ? Math.min(seconds, 3600 - minute*60 - second) : seconds;
    timer = setTimeout(refresh, wait*1000 - now.getMilliseconds() + 10);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  refresh();
})();
