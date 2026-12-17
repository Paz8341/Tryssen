(() => {
  'use strict';
  const header = document.querySelector('header');
  const brand = header?.querySelector('.brand');
  if (!brand || !window.ResizeObserver) return;

  const motifs = {
    christmas: `
      <path fill="#316346" d="M20 6 11 20h4L7 31h6L5 41h30l-8-10h6l-8-11h4Z"/>
      <path fill="#779978" d="M42 15 34 28h4l-8 12h24l-8-12h4Z"/>
      <path fill="#d49b37" d="m20 0 1.6 4 4.4.3-3.5 3 1 4.2L20 9l-3.5 2.5 1-4.2-3.5-3 4.4-.3Z"/>
      <path d="M13 18q6 5 13 3M11 28q10 6 19 1" stroke="#e8be79" fill="none"/>
      <g fill="#fff0bd"><circle cx="16" cy="20" r="2"/><circle cx="24" cy="21" r="2"/>
      <circle cx="14" cy="30" r="2"/><circle cx="22" cy="31" r="2"/><circle cx="28" cy="30" r="2"/></g>
      <path stroke="#87a9ad" stroke-width="1.5" d="M54 4v14m-6-10 12 6m-12 0 12-6M35 6v6m-3-3h6"/>`,
    easter: `
      <path stroke="#60924d" fill="none" stroke-width="2" d="M48 40Q59 25 54 11M52 32l11-8"/>
      <path fill="#efb84d" d="M54 8c-8-11-14 3-5 4-10 6 3 13 5 4 4 10 15 0 5-4 10-4 0-15-5-4"/>
      <circle fill="#fff8d5" cx="54" cy="12" r="3"/>
      <path fill="#94c4bc" d="M7 30C7 20 15 8 20 8s13 12 13 22c0 16-26 16-26 0"/>
      <path fill="none" stroke="#fff9dd" stroke-width="3" d="m9 23 5 4 6-5 6 5 5-4M9 33q11 4 22 0"/>
      <path fill="#eaa19a" d="M27 33c0-8 6-17 11-17s11 9 11 17c0 13-22 13-22 0"/>
      <path stroke="#fff4cc" stroke-width="4" stroke-linecap="round" d="M34 28h0m8 0h0m-4 7h0"/>`,
    halloween: `
      <path fill="#a95427" d="M16 21Q3 21 3 5q16 4 13 16"/>
      <path fill="#df9c38" d="M46 19Q46 5 63 4q-3 16-17 15"/>
      <path stroke="#566f39" stroke-width="4" fill="none" d="M29 20Q25 9 34 6M51 30q-3-8 4-9"/>
      <ellipse fill="#ce6327" cx="28" cy="29" rx="21" ry="13"/>
      <ellipse fill="#ed8736" cx="28" cy="29" rx="14" ry="14"/>
      <ellipse fill="#ffad52" cx="28" cy="29" rx="7" ry="14"/>
      <ellipse fill="#789259" cx="52" cy="35" rx="12" ry="8"/>
      <ellipse fill="#a1b47b" cx="52" cy="35" rx="6" ry="8"/>`
  };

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
    if (month === 12 || (month === 1 && day <= 6)) return 'christmas';
    if (month === 10 && day >= 20) return 'halloween';
    const offset = (Date.UTC(year, month - 1, day) - easter(year)) / 86400000;
    return offset >= -3 && offset <= 1 ? 'easter' : 'none';
  }

  const preview = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)
    && new URLSearchParams(location.search).get('season');
  const clock = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Stockholm', dateStyle: 'short', timeStyle: 'medium'
  });
  const art = document.createElement('span');
  art.className = 'seasonal';
  art.setAttribute('aria-hidden', 'true');
  art.hidden = true;
  let timer;

  function position() {
    art.hidden = true;
    if (getComputedStyle(art).position !== 'absolute') return;
    const box = header.getBoundingClientRect();
    const start = brand.getBoundingClientRect().right;
    const end = Math.min(box.right, ...Array.from(header.children)
      .filter(node => node !== brand && node !== art && node.offsetWidth)
      .map(node => node.getBoundingClientRect().left));
    if (end - start < 100 || box.height < 66) return;
    art.style.left = (start - box.left + 16) + 'px';
    art.hidden = false;
  }

  const observer = new ResizeObserver(position);
  function refresh() {
    clearTimeout(timer);
    const parts = Object.fromEntries(clock.formatToParts().map(p => [p.type, Number(p.value)]));
    const {year, month, day, hour, minute, second} = parts;
    const mode = preview === 'none' || Object.hasOwn(motifs, preview)
      ? preview : season(year, month, day);
    observer.disconnect();
    art.remove();
    if (motifs[mode]) {
      art.innerHTML = '<svg width="68" height="46" viewBox="0 0 68 46" focusable="false">'
        + motifs[mode] + '</svg>';
      art.hidden = true;
      header.append(art);
      for (const node of [header, ...header.children]) {
        if (node !== art) observer.observe(node);
      }
      position();
    }
    // Recheck after the Stockholm clock change on DST transition days.
    const seconds = 86400 - hour*3600 - minute*60 - second;
    const transition = (month === 3 || month === 10) && day >= 25 &&
      new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 0;
    const wait = transition && hour < 3 ? Math.min(seconds, 3600 - minute*60 - second) : seconds;
    timer = setTimeout(refresh, wait*1000 - Date.now()%1000 + 10);
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refresh();
  });
  refresh();
})();
