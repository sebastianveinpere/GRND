'use strict';
(() => {
  /* ---------- helpers ---------- */
  const KEY = 'grnd-v1';
  const app = document.getElementById('app');
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-5);
  const pad = n => String(n).padStart(2, '0');
  const keyOf = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = parse(k); d.setDate(d.getDate() + n); return keyOf(d); };
  const todayKey = () => keyOf(new Date());
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON = MONTHS.map(m => m.slice(0, 3));
  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const fmt = n => Math.round(n).toLocaleString('en-US');
  const r1 = n => Math.round(n * 10) / 10;
  const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return Number.isFinite(n) ? n : NaN; };
  const short = k => { const d = parse(k); return MON[d.getMonth()] + ' ' + d.getDate(); };
  const long = k => { const d = parse(k); return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate(); };
  const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

  const ICON = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
    next: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#06140B" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
    trash: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
    gear: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    flame: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-4-1-6 1-9z"/></svg>',
    photo: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    t_today: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    t_weight: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 10a3 3 0 0 1 6 0M12 10l1-2"/>',
    t_plan: '<path d="M4 7l2 2 3-3M4 15l2 2 3-3M12 8h8M12 16h8"/>',
    t_history: '<path d="M5 20V11M10 20V5M15 20v-7M20 20V8"/>',
    t_more: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    gift: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H8a2.5 2.5 0 1 1 0-5c3 0 4 5 4 5zM12 7h4a2.5 2.5 0 1 0 0-5c-3 0-4 5-4 5z"/>',
    grid: '<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
  };
  const svg = (p, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;

  const ACT = { gym: ['Gym', '#22C55E', '#06140B'], run: ['Run', '#2563EB', '#FFFFFF'], walk: ['Walk', '#F5B83D', '#1A1200'], other: ['Other', '#A78BFA', '#140A2E'], rest: ['Rest day', '#64748B', '#FFFFFF'] };
  const PAL = [['#A78BFA', '#140A2E', 'purple'], ['#F472B6', '#1F0612', 'pink'], ['#22D3EE', '#04191D', 'turquoise'], ['#EF4444', '#1F0505', 'red'], ['#FB923C', '#1F0D02', 'orange'], ['#A3E635', '#121A02', 'lime'], ['#2DD4BF', '#031A17', 'teal'], ['#E5E7EB', '#0A0A0C', 'white']];
  const TINTS = [['#12301E', '#4ADE80'], ['#0F2140', '#93C5FD'], ['#2A1530', '#F9A8D4'], ['#2A2110', '#FCD34D']];

  /* ---------- state ---------- */
  const DEF = () => ({ v: 1, onboarded: false, goals: { kcal: 2100, protein: 140, weight: null }, days: {}, saved: [], goalsList: { month: [], quarter: [], half: [], year: [] }, wishes: [], vision: [], lastBackup: null });
  const load = () => {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) { const d = DEF(); return { ...d, ...s, goals: { ...d.goals, ...s.goals }, goalsList: { ...d.goalsList, ...s.goalsList } }; } } catch (e) { }
    return DEF();
  };
  let S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Phone storage is full. Remove some photos or make a backup.'); } };
  const blank = () => ({ foods: [], acts: [], other: null, weight: null, bad: false, plan: [] });
  const peek = k => S.days[k] || blank();
  const day = k => (S.days[k] = { ...blank(), ...(S.days[k] || {}) });

  const U = {
    route: 'today', date: todayKey(), calOpen: false, calMonth: null, foodOpen: true, workOpen: true,
    otherOpen: false, otherDraft: '', otherColor: 0, tw: '',
    addTab: 'saved', q: '', pick: null, mult: 1, nf: { name: '', kcal: '', p: '', c: '', f: '', fav: true },
    logOpen: false, newKg: '', kgErr: false, wPer: 'month', insOpen: true,
    planDay: todayKey(), newTask: '', newTime: '',
    hPer: 'week', gPer: 'month', openGoals: {}, stepDraft: {}, newGoal: '',
    newWish: { name: '', price: '', img: '' }, ob: { kcal: '2100', protein: '140', weight: '', now: '' },
    modal: null, sg: null, jo: null, popId: null, enterNow: true
  };
  const rv = k => U.jo === k ? ' reveal' : '';
  const buzz = () => { try { navigator.vibrate && navigator.vibrate(8); } catch (e) { } };

  /* ---------- toast ---------- */
  const toastEl = document.getElementById('toast');
  let toastTimer, toastUndo = null;
  function toast(text, undo) {
    toastUndo = undo || null;
    toastEl.innerHTML = `<span style="font-size:15px;font-weight:600">${esc(text)}</span>${undo ? '<button class="btn sm primary" data-a="undo">Undo</button>' : ''}`;
    toastEl.className = 'show';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.className = ''; toastUndo = null; }, undo ? 6000 : 2600);
  }

  /* ---------- derived ---------- */
  const totals = k => peek(k).foods.reduce((a, f) => ({ kcal: a.kcal + f.kcal, p: a.p + f.p, c: a.c + f.c, f: a.f + f.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  const streak = () => { let k = todayKey(); if (!peek(k).foods.length) k = addDays(k, -1); let n = 0; while (peek(k).foods.length && n < 3650) { n++; k = addDays(k, -1); } return n; };
  const col = (k, a) => a === 'other' && peek(k).other ? [PAL[peek(k).other.c][0], PAL[peek(k).other.c][1]] : [ACT[a][1], ACT[a][2]];
  const nm = (k, a) => a === 'other' && peek(k).other ? peek(k).other.t : ACT[a][0];
  const weights = () => Object.keys(S.days).filter(k => S.days[k].weight != null).sort().map(k => ({ k, w: S.days[k].weight }));
  const dayLabel = k => { const t = todayKey(); if (k === t) return 'Today'; if (k === addDays(t, -1)) return 'Yesterday'; if (k === addDays(t, 1)) return 'Tomorrow'; return DAYS[parse(k).getDay()]; };

  /* ---------- views ---------- */
  const back = href => `<a href="${href}" class="icon-btn" aria-label="Back">${ICON.back}</a>`;
  const nav = () => {
    const tabFor = { today: 'today', add: 'today', weight: 'weight', plan: 'plan', history: 'history' };
    const cur = tabFor[U.route] || 'more';
    const t = [['today', 'Today'], ['weight', 'Weight'], ['plan', 'Plan'], ['history', 'History'], ['more', 'More']];
    return `<nav class="tabs" aria-label="Main"><div class="in">${t.map(([k, l]) => `<a href="#${k}" ${cur === k ? 'aria-current="page"' : ''}>${svg(ICON['t_' + k], 24)}${l}</a>`).join('')}</div></nav>`;
  };

  function calendar() {
    const m = U.calMonth || U.date.slice(0, 7);
    const [y, mo] = m.split('-').map(Number);
    const first = new Date(y, mo - 1, 1), lead = (first.getDay() + 6) % 7, n = new Date(y, mo, 0).getDate();
    let cells = '';
    for (let i = 0; i < lead; i++) cells += '<span></span>';
    const counts = {}, customs = {};
    for (let d = 1; d <= n; d++) {
      const k = y + '-' + pad(mo) + '-' + pad(d), a = peek(k).acts || [];
      a.forEach(x => { if (x === 'other' && peek(k).other) { const o = peek(k).other; customs[o.t] = customs[o.t] || { n: 0, c: PAL[o.c][0] }; customs[o.t].n++; } else counts[x] = (counts[x] || 0) + 1; });
      let st = a.length ? `background:${col(k, a[0])[0]};color:${col(k, a[0])[1]}` : '';
      if (k === U.date) st += ';box-shadow:inset 0 0 0 3px #F5F5F7'; else if (k === todayKey() && !a.length) st += ';box-shadow:inset 0 0 0 2px #8B8D97';
      const dots = a.length > 1 ? `<span class="dots">${a.map((x, i) => `<i style="background:${i === 0 ? col(k, a[0])[1] : col(k, x)[0]}"></i>`).join('')}</span>` : '';
      cells += `<button data-a="pickDate" data-k="${k}" style="${st}" aria-label="${MONTHS[mo - 1]} ${d}${a.length ? ', ' + esc(a.map(x => nm(k, x)).join(' and ')) : ''}"><span>${d}</span>${dots}</button>`;
    }
    const sum = ['gym', 'run', 'walk', 'rest'].filter(x => counts[x]).map(x => ACT[x][0] + ' ' + counts[x]).concat(Object.keys(customs).map(t => t + ' ' + customs[t].n)).join(' · ');
    const leg = ['gym', 'run', 'walk', 'rest'].map(x => `<span><i style="background:${ACT[x][1]}"></i>${ACT[x][0]}</span>`).join('') + Object.keys(customs).map(t => `<span><i style="background:${customs[t].c}"></i>${esc(t)}</span>`).join('');
    return `<section class="card sec${rv('cal')}" style="margin-top:0;margin-bottom:12px">
      <div class="between" style="margin-bottom:10px"><button class="icon-btn" style="background:var(--field)" data-a="calMonth" data-d="-1" aria-label="Previous month">${ICON.back}</button>
      <span class="b">${MONTHS[mo - 1]} ${y}</span><button class="icon-btn" style="background:var(--field)" data-a="calMonth" data-d="1" aria-label="Next month">${ICON.next}</button></div>
      <div class="cal" style="margin-bottom:6px">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<span class="wd">${w}</span>`).join('')}</div>
      <div class="cal">${cells}</div>
      <div class="legend" style="margin-top:14px">${leg}</div>
      <p class="small mute" style="text-align:center;margin:10px 0 0">${sum ? MONTHS[mo - 1] + ': ' + esc(sum) : 'No workouts logged this month'}</p>
      <div style="text-align:center;margin-top:8px"><button class="btn sm ghost" data-a="goToday">Go to today</button></div>
    </section>`;
  }

  function vToday() {
    const k = U.date, d = peek(k), t = totals(k), g = S.goals;
    const pct = g.kcal ? Math.round(t.kcal / g.kcal * 100) : 0, over = t.kcal > g.kcal;
    const C = 2 * Math.PI * 52, len = Math.min(t.kcal / (g.kcal || 1), 1) * C;
    const ring = over ? '#F97316' : '#22C55E';
    const share = x => t.kcal ? Math.round(x / t.kcal * 100) : 0;
    const cur = d.acts || [];
    const st = streak();
    const actNote = cur.includes('rest') ? 'rest day' : cur.length ? cur.map(a => nm(k, a)).join(', ') : 'not logged yet';
    const chips = Object.keys(ACT).map(a => {
      const on = cur.includes(a), c = col(k, a);
      const style = (on ? `background:${c[0]};color:${c[1]};box-shadow:none` : '') + (a === 'rest' ? ';grid-column:span 2' : '');
      return `<button class="chip" data-a="toggleAct" data-act="${a}" aria-pressed="${on}" style="${style}"><span class="dot" style="background:${on ? c[0] : ACT[a][1]};${on ? 'box-shadow:0 0 0 2px ' + c[1] : ''}"></span><span>${esc(on ? nm(k, a) : ACT[a][0])}</span></button>`;
    }).join('');
    const other = U.otherOpen ? `<div class="col${rv('other')}" style="background:var(--field);border-radius:16px;padding:14px">
        <label class="lbl" for="other-name" style="margin:0;color:var(--ink);font-size:14px">What workout?</label>
        <input id="other-name" class="field" style="background:var(--card)" data-in="otherDraft" value="${esc(U.otherDraft)}" placeholder="e.g. padel, tennis, golf, swimming" maxlength="40">
        <span class="small b mute">Pick a color</span>
        <div class="swatches" role="group" aria-label="Pick a color">${PAL.map((p, i) => `<button data-a="otherColor" data-i="${i}" aria-label="Color: ${p[2]}" aria-pressed="${i === U.otherColor}" style="background:${p[0]}"></button>`).join('')}</div>
        <button class="btn" data-a="saveOther" style="background:${PAL[U.otherColor][0]};color:${PAL[U.otherColor][1]}">Save workout</button>
      </div>` : '';
    const foods = d.foods.map((f, i) => `<button class="item" data-a="editFood" data-i="${i}">
        <span class="grow col" style="gap:2px"><span class="b" style="font-weight:700">${esc(f.name)}</span><span class="small mute" style="font-weight:600">P ${r1(f.p)} g · C ${r1(f.c)} g · F ${r1(f.f)} g</span></span>
        <span class="b" style="white-space:nowrap">${fmt(f.kcal)} kcal</span></button>`).join('');
    const plan = d.plan || [], pd = plan.filter(x => x.done).length;
    return `
      <header class="col" style="gap:14px">
        <div class="between">
          <span class="pill" style="background:#132A1C;color:#4ADE80">${ICON.flame}${st}-day streak</span>
          <a href="#settings" class="icon-btn" aria-label="Settings">${ICON.gear}</a>
        </div>
        <div class="between">
          <button class="icon-btn" data-a="shiftDay" data-d="-1" aria-label="Previous day">${ICON.back}</button>
          <button data-a="toggleCal" aria-expanded="${U.calOpen}" style="flex:1;border:0;background:none;color:var(--ink);display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px">
            <span style="font-size:26px;font-weight:800;letter-spacing:-.02em">${dayLabel(k)}</span>
            <span class="small mute b" style="font-size:14px;font-weight:600">${long(k)}</span>
          </button>
          <button class="icon-btn" data-a="shiftDay" data-d="1" aria-label="Next day">${ICON.next}</button>
        </div>
      </header>
      <div style="margin-top:14px">${U.calOpen ? calendar() : ''}</div>
      <section class="card between" style="border-radius:28px;padding:24px 22px">
        <div class="col" style="gap:2px">
          <span class="small b mute" style="font-size:14px">Calories ${k === todayKey() ? 'today' : ''}</span>
          <span style="font-size:52px;font-weight:800;letter-spacing:-.03em;line-height:1.05">${fmt(t.kcal)}</span>
          <span class="mute" style="font-size:15px;font-weight:600">of ${fmt(g.kcal)} kcal goal</span>
          <span style="font-size:15px;font-weight:700;color:${over ? '#FB923C' : '#22C55E'}">${over ? fmt(t.kcal - g.kcal) + ' kcal over goal' : fmt(g.kcal - t.kcal) + ' kcal left'}</span>
        </div>
        <div class="ring"><svg width="128" height="128" viewBox="0 0 128 128" role="img" aria-label="${pct}% of calorie goal">
          <circle cx="64" cy="64" r="52" fill="none" stroke="#2A2B31" stroke-width="14"/>
          <circle class="ring-arc" cx="64" cy="64" r="52" fill="none" stroke="${ring}" stroke-width="14" stroke-linecap="round" stroke-dasharray="${len.toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 64 64)"/></svg>
          <div class="in"><span style="font-size:26px;font-weight:800;color:${ring}">${pct}%</span><span class="small mute b" style="font-weight:600">of goal</span></div></div>
      </section>
      <section class="grid3" style="margin-top:12px">
        <div class="macro"><span class="small b mute">Protein</span><span style="font-size:22px;font-weight:800">${fmt(t.p)} g</span><div class="bar"><span style="width:${Math.min(t.p / (g.protein || 1) * 100, 100)}%;background:#3B82F6"></span></div><span class="small mute">goal ${fmt(g.protein)} g</span></div>
        <div class="macro"><span class="small b mute">Carbs</span><span style="font-size:22px;font-weight:800">${fmt(t.c)} g</span><div class="bar"><span style="width:${share(t.c * 4)}%;background:#A78BFA"></span></div><span class="small mute">${share(t.c * 4)}% of calories</span></div>
        <div class="macro"><span class="small b mute">Fat</span><span style="font-size:22px;font-weight:800">${fmt(t.f)} g</span><div class="bar"><span style="width:${share(t.f * 9)}%;background:#F5B83D"></span></div><span class="small mute">${share(t.f * 9)}% of calories</span></div>
      </section>
      <section class="card col" style="margin-top:12px;padding:16px;gap:12px">
        <button data-a="toggleWork" aria-expanded="${U.workOpen}" class="between" style="border:0;background:none;color:var(--ink);padding:0;min-height:44px;width:100%;text-align:left">
          <span class="eyebrow">${k === todayKey() ? 'Today’s workout' : 'Workout'}</span>
          <span class="row" style="gap:8px"><span class="small b" style="color:${cur.includes('rest') ? '#CBD5E1' : cur.length ? '#22C55E' : '#8B8D97'}">${esc(actNote)}</span><span class="chev ${U.workOpen ? 'up' : ''}" style="background:var(--field)">${ICON.chev}</span></span>
        </button>
        ${U.workOpen ? `<div class="chips${rv('work')}">${chips}</div>${other}` : ''}
      </section>
      <section class="sec col">
        <div class="between">
          <button class="toggle-head" data-a="toggleFood" aria-expanded="${U.foodOpen}"><h2>Food</h2><span class="chev ${U.foodOpen ? 'up' : ''}">${ICON.chev}</span></button>
          <a href="#add" class="btn sm primary">${ICON.plus}Add food</a>
        </div>
        ${U.foodOpen ? `<div class="list${rv('food')}">${foods || '<div class="empty">No food logged for this day yet.</div>'}</div>`
          : `<button data-a="toggleFood" class="card between" style="border:0;color:var(--soft);padding:16px;font-weight:700;font-size:15px;width:100%"><span>${d.foods.length} ${d.foods.length === 1 ? 'item' : 'items'} · ${fmt(t.kcal)} kcal</span><span class="mute" style="font-weight:600">Show</span></button>`}
      </section>
      <section class="grid2 sec">
        <a href="#plan" class="card col" style="gap:6px;color:var(--ink);padding:16px"><span class="small b mute">Daily plan</span><span style="font-size:24px;font-weight:800">${pd}/${plan.length}</span><span class="small mute">tasks done</span></a>
        <div class="card col" style="gap:8px;padding:16px">
          <label for="tw" class="small b mute">Weight</label>
          <div class="row" style="gap:6px"><input id="tw" class="field" inputmode="decimal" data-in="tw" value="${esc(U.tw)}" placeholder="${d.weight != null ? d.weight.toFixed(1) : 'kg'}" style="height:44px;padding:0 10px;font-weight:700">
          <button class="icon-btn" style="background:#24252B" data-a="saveTodayWeight" aria-label="Save weight">${ICON.check.replace('#06140B', 'currentColor')}</button></div>
          <span class="small b" style="color:#22C55E">${d.weight != null ? 'Saved ' + d.weight.toFixed(1) + ' kg' : (weights().length ? 'Last ' + weights().slice(-1)[0].w.toFixed(1) + ' kg' : 'Not logged')}</span>
        </div>
      </section>
      <p class="note">Swipe left or right to change the day.</p>`;
  }

  function vAdd() {
    const k = U.date;
    const q = U.q.trim().toLowerCase();
    const list = S.saved.filter(f => !q || f.name.toLowerCase().includes(q));
    const P = S.saved.find(f => f.id === U.pick);
    const m = U.mult;
    let body;
    if (U.addTab === 'saved') {
      body = `<label class="row" style="position:relative;display:block;margin-top:14px"><span style="position:absolute;left:14px;top:15px;color:var(--mute)">${ICON.search}</span>
        <input id="search" type="search" class="field" data-in="q" value="${esc(U.q)}" placeholder="Search by name" aria-label="Search saved foods" style="padding-left:42px"></label>
        <div class="list" style="margin-top:12px">${list.map(f => `<button class="item" data-a="pickSaved" data-id="${f.id}" style="${f.id === U.pick ? 'background:#12301E' : ''}">
          <span class="grow col" style="gap:2px"><span style="font-weight:700">${esc(f.name)}</span><span class="small mute" style="font-weight:600">P ${r1(f.p)} g · C ${r1(f.c)} g · F ${r1(f.f)} g</span></span><span class="b">${fmt(f.kcal)} kcal</span></button>`).join('')
          || `<div class="empty">${S.saved.length ? 'No saved food with that name.' : 'No saved foods yet. Add a new food and tick “Save to frequent foods”.'}</div>`}</div>
        ${P ? `<div class="col" style="margin-top:12px;background:#24252B;border-radius:24px;padding:18px;gap:14px">
          <div class="between"><span style="font-size:18px;font-weight:800">${esc(P.name)}</span><span class="small mute">amount</span></div>
          <div class="grid3" style="grid-template-columns:repeat(4,minmax(0,1fr));gap:6px">${[0.5, 1, 1.5, 2].map(v => `<button class="btn sm" data-a="mult" data-v="${v}" style="${v === m ? 'background:#22C55E;color:#06140B' : 'background:#2E2F36'}">${v}×</button>`).join('')}</div>
          <div class="grid3" style="grid-template-columns:repeat(4,minmax(0,1fr));text-align:center">
            <div><div style="font-size:20px;font-weight:800">${fmt(P.kcal * m)}</div><div class="small mute">kcal</div></div>
            <div><div style="font-size:20px;font-weight:800">${r1(P.p * m)}</div><div class="small mute">protein g</div></div>
            <div><div style="font-size:20px;font-weight:800">${r1(P.c * m)}</div><div class="small mute">carbs g</div></div>
            <div><div style="font-size:20px;font-weight:800">${r1(P.f * m)}</div><div class="small mute">fat g</div></div></div>
          <button class="btn primary" data-a="addSaved">Add to ${dayLabel(k).toLowerCase() === 'today' ? 'today' : short(k)}</button>
          <button class="btn sm danger" data-a="removeSaved">Remove from saved</button>
        </div>` : ''}`;
    } else {
      const nf = U.nf;
      body = `<section class="card col" style="margin-top:14px;gap:14px">
        <div><label class="lbl" for="nf-name">Name</label><input id="nf-name" class="field" data-in="nf.name" value="${esc(nf.name)}" placeholder="e.g. Chicken salad" maxlength="60"></div>
        <div class="grid2">
          <div><label class="lbl" for="nf-kcal">Calories (kcal)</label><input id="nf-kcal" class="field" inputmode="numeric" data-in="nf.kcal" value="${esc(nf.kcal)}" placeholder="0"></div>
          <div><label class="lbl" for="nf-p">Protein (g)</label><input id="nf-p" class="field" inputmode="decimal" data-in="nf.p" value="${esc(nf.p)}" placeholder="0"></div>
          <div><label class="lbl" for="nf-c">Carbs (g)</label><input id="nf-c" class="field" inputmode="decimal" data-in="nf.c" value="${esc(nf.c)}" placeholder="0"></div>
          <div><label class="lbl" for="nf-f">Fat (g)</label><input id="nf-f" class="field" inputmode="decimal" data-in="nf.f" value="${esc(nf.f)}" placeholder="0"></div>
        </div>
        <label class="row" style="min-height:44px;font-weight:700;cursor:pointer"><input type="checkbox" data-a="favToggle" ${nf.fav ? 'checked' : ''} style="width:22px;height:22px;accent-color:#22C55E">Save to frequent foods</label>
        <button class="btn primary" data-a="addNew">Add to ${dayLabel(k).toLowerCase() === 'today' ? 'today' : short(k)}</button>
      </section>`;
    }
    return `<header class="row" style="gap:12px">${back('#today')}<h1>Add food</h1></header>
      <p class="small mute" style="margin:8px 0 0">Adding to ${dayLabel(k) === 'Today' ? 'today' : long(k)}</p>
      <div class="seg" style="margin-top:12px;border-radius:16px"><button data-a="addTab" data-t="saved" aria-pressed="${U.addTab === 'saved'}" style="border-radius:12px">Saved</button><button data-a="addTab" data-t="new" aria-pressed="${U.addTab === 'new'}" style="border-radius:12px">New food</button></div>
      ${body}`;
  }

  function niceStep(r) { const c = [0.5, 1, 2, 5, 10, 20]; return c.find(s => r / s <= 5) || 20; }

  function vWeight() {
    const all = weights(), t = todayKey(), g = S.goals.weight;
    const span = { week: 6, month: 29, year: 364 }[U.wPer];
    const start = addDays(t, -span);
    const pts = all.filter(x => x.k >= start);
    const latest = all.length ? all[all.length - 1].w : null;
    const diff = pts.length > 1 ? pts[pts.length - 1].w - pts[0].w : null;
    const per = { week: 'week', month: 'month', year: 'year' }[U.wPer];
    let chart;
    if (pts.length < 2) chart = `<div class="empty" style="padding:40px 10px">Log at least two weights in this ${per} to see the chart.</div>`;
    else {
      const vals = pts.map(p => p.w), useGoal = g != null && Math.abs(g - Math.min(...vals)) < 15;
      const mn = Math.min(...vals, ...(useGoal ? [g] : [])), mx = Math.max(...vals, ...(useGoal ? [g] : []));
      const step = niceStep(Math.max(mx - mn, 1)); let lo = Math.floor(mn / step) * step, hi = Math.ceil(mx / step) * step; if (hi === lo) hi = lo + step;
      const H = 170, fx = k => daysBetween(start, k) / span, fy = w => (hi - w) / (hi - lo) * H;
      const ticks = []; for (let v = lo; v <= hi + 1e-9; v += step) ticks.push(v);
      const poly = pts.map(p => (fx(p.k) * 1000).toFixed(1) + ',' + fy(p.w).toFixed(1)).join(' ');
      const area = poly + ` ${(fx(pts[pts.length - 1].k) * 1000).toFixed(1)},${H} ${(fx(pts[0].k) * 1000).toFixed(1)},${H}`;
      const X = f => `calc(40px + (100% - 48px) * ${f.toFixed(4)})`;
      const xt = [0, 1 / 3, 2 / 3, 1].map(f => { const k = addDays(start, Math.round(span * f)); return { f, l: f === 1 ? 'Today' : U.wPer === 'year' ? MON[parse(k).getMonth()] : short(k) }; });
      chart = `<div class="chart" role="img" aria-label="Weight chart, ${diff <= 0 ? 'down' : 'up'} ${Math.abs(r1(diff))} kg this ${per}" style="height:214px">
        ${ticks.map(v => `<div style="position:absolute;left:40px;right:8px;top:${8 + fy(v)}px;border-top:1px solid #26272D"></div><span class="yl" style="top:${8 + fy(v)}px">${step < 1 ? v.toFixed(1) : v}</span>`).join('')}
        <svg viewBox="0 0 1000 ${H}" preserveAspectRatio="none" style="position:absolute;left:40px;right:8px;top:8px;width:calc(100% - 48px);height:${H}px;overflow:visible" aria-hidden="true">
          ${useGoal ? `<line x1="0" x2="1000" y1="${fy(g)}" y2="${fy(g)}" stroke="#3B82F6" stroke-width="1.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>` : ''}
          <polygon points="${area}" fill="#22C55E" fill-opacity="0.10"/>
          <polyline points="${poly}" fill="none" stroke="#22C55E" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
        ${pts.map((p, i) => { const last = i === pts.length - 1; return `<span style="position:absolute;left:${X(fx(p.k))};top:${8 + fy(p.w)}px;width:${last ? 14 : 8}px;height:${last ? 14 : 8}px;border-radius:50%;transform:translate(-50%,-50%);${last ? 'background:#0A0A0C;border:3px solid #22C55E' : 'background:#22C55E'}"></span>`; }).join('')}
        <div style="position:absolute;left:40px;right:8px;top:178px;border-top:1px solid #3A3B42"></div>
        ${xt.map(x => `<span class="xl" style="top:186px;left:${X(x.f)};${x.f === 0 ? 'transform:none' : x.f === 1 ? 'transform:translateX(-100%)' : ''}">${x.l}</span>`).join('')}
      </div>
      <div class="legend"><span><i style="width:8px;height:8px;border-radius:50%;background:#22C55E"></i>weigh-in</span>${useGoal ? `<span><i style="width:16px;height:0;border-top:2px dashed #3B82F6;border-radius:0"></i>goal ${g} kg</span>` : ''}</div>`;
    }
    const log = all.slice().reverse();
    return `<header class="between"><h1>Weight</h1><button class="btn sm primary" data-a="toggleLog" aria-expanded="${U.logOpen}">${ICON.plus}Log weight</button></header>
      ${U.logOpen ? `<section class="card col${rv('log')}" style="margin-top:12px;padding:14px">
        <label for="newkg" class="b" style="font-size:14px">Weight for ${dayLabel(U.date) === 'Today' ? 'today' : long(U.date)}</label>
        <div class="row" style="gap:8px"><input id="newkg" class="field" inputmode="decimal" data-in="newKg" value="${esc(U.newKg)}" placeholder="e.g. 78.2" style="font-size:18px;font-weight:700"><span class="mute b">kg</span><button class="btn primary" data-a="saveKg">Save</button></div>
        <span class="small" style="color:${U.kgErr ? '#F87171' : '#8B8D97'}">${U.kgErr ? 'Enter a weight between 30 and 300 kg.' : 'Saving again the same day replaces that day’s entry.'}</span></section>` : ''}
      <div class="seg" style="margin-top:14px">${[['week', 'Week'], ['month', 'Month'], ['year', 'Year']].map(([k, l]) => `<button data-a="wPer" data-p="${k}" aria-pressed="${U.wPer === k}">${l}</button>`).join('')}</div>
      <section class="grid2" style="margin-top:12px">
        <div class="card col" style="gap:6px;border-radius:26px"><span class="eyebrow">Latest weight</span><span class="row" style="gap:6px;align-items:baseline"><span class="big">${latest != null ? latest.toFixed(1) : '—'}</span><span class="unit">kg</span></span><span class="small b" style="color:#22C55E">${diff != null ? (diff <= 0 ? '−' : '+') + Math.abs(diff).toFixed(1) + ' kg this ' + per : '&nbsp;'}</span></div>
        <div class="card col" style="gap:6px;border-radius:26px"><span class="eyebrow">To goal</span><span class="row" style="gap:6px;align-items:baseline"><span class="big">${latest != null && g != null ? Math.abs(latest - g).toFixed(1) : '—'}</span><span class="unit">kg</span></span>${g != null ? `<span class="small mute">goal ${g.toFixed(1)} kg</span>` : '<a class="small b" href="#settings">Set a goal</a>'}</div>
      </section>
      <section class="card col" style="margin-top:12px;border-radius:28px;padding:20px 16px 14px">
        <div class="between" style="padding:0 4px"><span class="b" style="font-size:17px">${per[0].toUpperCase() + per.slice(1)}${diff != null ? ': ' + (diff <= 0 ? '−' : '+') + Math.abs(diff).toFixed(1) + ' kg' : ''}</span><span class="small mute b" style="font-size:14px">${pts.length ? Math.min(...pts.map(p => p.w)).toFixed(1) + '–' + Math.max(...pts.map(p => p.w)).toFixed(1) + ' kg' : ''}</span></div>
        ${chart}
      </section>
      <section class="sec col">
        <button class="toggle-head" data-a="toggleIns" aria-expanded="${U.insOpen}" style="align-self:flex-start"><h2>Weigh-ins</h2><span class="chev ${U.insOpen ? 'up' : ''}">${ICON.chev}</span></button>
        ${U.insOpen ? `<div class="list${rv('ins')}">${log.map(x => `<div class="item"><span class="grow mute" style="font-weight:600">${short(x.k)}${x.k.slice(0, 4) !== t.slice(0, 4) ? ', ' + x.k.slice(0, 4) : ''}</span><span class="b" style="font-size:17px">${x.w.toFixed(1)} kg</span><button class="icon-btn clear" data-a="delWeight" data-k="${x.k}" aria-label="Delete weigh-in ${short(x.k)}">${ICON.trash}</button></div>`).join('') || '<div class="empty">No weigh-ins yet.</div>'}</div>`
          : `<button data-a="toggleIns" class="card between" style="border:0;color:var(--soft);padding:16px;font-weight:700;font-size:15px;width:100%"><span>${log.length} ${log.length === 1 ? 'weigh-in' : 'weigh-ins'}${log.length ? ' · latest ' + short(log[0].k) : ''}</span><span class="mute" style="font-weight:600">Show</span></button>`}
      </section>`;
  }

  function vPlan() {
    const k = U.planDay, d = peek(k), t = todayKey();
    const mon = addDays(k, -((parse(k).getDay() + 6) % 7));
    const week = Array.from({ length: 7 }, (_, i) => addDays(mon, i));
    const plan = (d.plan || []).slice().sort((a, b) => a.time && b.time ? a.time.localeCompare(b.time) : a.time ? -1 : b.time ? 1 : 0);
    const done = plan.filter(x => x.done).length, pct = plan.length ? Math.round(done / plan.length * 100) : 0;
    return `<header class="between"><h1>Daily plan</h1><span class="pill" style="background:var(--card)">${done} / ${plan.length}</span></header>
      <div class="row" style="margin-top:16px;gap:6px">
        <button class="icon-btn" data-a="planWeek" data-d="-7" aria-label="Previous week" style="width:32px">${ICON.back}</button>
        <div class="grow" style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px">${week.map(w => { const dd = parse(w), sel = w === k, isT = w === t; return `<button data-a="planDay" data-k="${w}" aria-label="${long(w)}" style="height:62px;border:0;border-radius:14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;${sel ? 'background:#22C55E;color:#06140B' : 'background:var(--card);color:var(--ink)'};${isT && !sel ? 'box-shadow:inset 0 0 0 2px #F5F5F7' : ''}"><span class="small b" style="opacity:.8">${'MTWTFSS'[(dd.getDay() + 6) % 7]}</span><span style="font-size:18px;font-weight:800">${dd.getDate()}</span></button>`; }).join('')}</div>
        <button class="icon-btn" data-a="planWeek" data-d="7" aria-label="Next week" style="width:32px">${ICON.next}</button>
      </div>
      <section class="card col" style="margin-top:12px">
        <div class="between"><span class="eyebrow">${k === t ? 'Today, ' : ''}${MONTHS[parse(k).getMonth()]} ${parse(k).getDate()}</span><span class="small b" style="color:#22C55E">${pct}% done</span></div>
        <div class="bar" style="height:10px"><span style="width:${pct}%;background:#22C55E"></span></div>
        ${plan.length && done === plan.length ? '<span class="b" style="color:#4ADE80">All done. Great job!</span>' : ''}
      </section>
      <section class="col" style="margin-top:12px;gap:8px">
        ${plan.map(p => `<div class="card row" style="padding:6px;border-radius:20px;gap:4px">
          <button data-a="toggleTask" data-id="${p.id}" aria-pressed="${p.done}" aria-label="${p.done ? 'Mark as not done' : 'Mark as done'}: ${esc(p.name)}" style="width:48px;height:48px;border:0;background:none;display:flex;align-items:center;justify-content:center"><span class="check ${p.done ? 'on' : ''}${U.popId === p.id ? ' pop' : ''}">${p.done ? ICON.check : ''}</span></button>
          <span class="grow col" style="gap:2px"><span style="font-weight:700" class="${p.done ? 'done-text' : ''}">${esc(p.name)}</span><span class="small mute" style="font-weight:600">${p.time ? 'at ' + p.time : 'no time'}</span></span>
          <button class="icon-btn clear" data-a="delTask" data-id="${p.id}" aria-label="Remove ${esc(p.name)}">${ICON.x}</button></div>`).join('') || '<div class="card empty">No plans for this day.</div>'}
      </section>
      <section class="card col" style="margin-top:14px;padding:14px">
        <label for="task" class="eyebrow">New task</label>
        <input id="task" class="field" data-in="newTask" value="${esc(U.newTask)}" placeholder="e.g. Gym" maxlength="80">
        <div class="row" style="gap:8px"><label for="ttime" class="vh">Time (optional)</label><input id="ttime" type="time" class="field" data-in="newTime" value="${esc(U.newTime)}" style="flex:1"><button class="btn primary" data-a="addTask">Add</button></div>
        <span class="small mute">Time is optional. Tasks with a time sort themselves.</span>
      </section>`;
  }

  function vHistory() {
    const t = todayKey(), g = S.goals;
    let rows = [], bars = [], first, last;
    if (U.hPer === 'year') {
      const now = parse(t);
      for (let i = 11; i >= 0; i--) {
        const m = new Date(now.getFullYear(), now.getMonth() - i, 1), y = m.getFullYear(), mo = m.getMonth();
        const ks = Object.keys(S.days).filter(k => k.startsWith(y + '-' + pad(mo + 1)) && S.days[k].foods.length && !S.days[k].bad);
        const avg = ks.length ? ks.reduce((a, k) => a + totals(k).kcal, 0) / ks.length : 0;
        bars.push({ v: avg, bad: false, empty: !ks.length, label: MON[mo] });
      }
      first = bars[0].label; last = bars[11].label;
    } else {
      const n = U.hPer === 'week' ? 7 : 30;
      for (let i = n - 1; i >= 0; i--) { const k = addDays(t, -i), d = peek(k); rows.push({ k, d, tt: totals(k) }); }
      bars = rows.map(r => ({ v: r.tt.kcal, bad: r.d.bad, empty: !r.d.foods.length }));
      first = short(rows[0].k); last = 'Today';
    }
    const ks = U.hPer === 'year' ? Object.keys(S.days).filter(k => daysBetween(k, t) < 365 && daysBetween(k, t) >= 0) : rows.map(r => r.k);
    const good = ks.filter(k => peek(k).foods.length && !peek(k).bad);
    const avgK = good.length ? good.reduce((a, k) => a + totals(k).kcal, 0) / good.length : 0;
    const avgP = good.length ? good.reduce((a, k) => a + totals(k).p, 0) / good.length : 0;
    const planKs = ks.filter(k => !peek(k).bad && (peek(k).plan || []).length);
    const planPct = planKs.length ? Math.round(planKs.reduce((a, k) => a + peek(k).plan.filter(x => x.done).length / peek(k).plan.length, 0) / planKs.length * 100) : 0;
    const badN = ks.filter(k => peek(k).bad).length;
    const max = Math.max(g.kcal * 1.3, ...bars.map(b => b.v));
    const diff = Math.round(avgK - g.kcal);
    const list = rows.slice().reverse().map(r => {
      const tag = r.d.bad ? ['Bad day', 'background:#24252B;color:#8B8D97'] : !r.d.foods.length ? ['No food logged', 'background:#1C1D22;color:#6E707A'] : r.tt.kcal > g.kcal ? ['Over calories', 'background:#3A1E0B;color:#FB923C'] : r.tt.p < g.protein - 10 ? ['Low protein', 'background:#0F2140;color:#93C5FD'] : ['On target', 'background:#12301E;color:#4ADE80'];
      return `<div class="item" style="padding:10px 10px 10px 16px"><span class="grow col" style="gap:4px"><span style="font-weight:700;${r.d.bad ? 'color:#8B8D97' : ''}">${DAYS[parse(r.k).getDay()].slice(0, 3)}, ${short(r.k)} · ${fmt(r.tt.kcal)} kcal</span><span class="tag" style="${tag[1]}">${tag[0]}</span></span>
        <button class="btn sm ${r.d.bad ? '' : 'ghost'}" data-a="toggleBad" data-k="${r.k}" aria-pressed="${!!r.d.bad}" style="font-size:13px">${r.d.bad ? 'Restore' : 'Bad day'}</button></div>`;
    }).join('');
    return `<h1>History</h1>
      <div class="seg" style="margin-top:16px">${[['week', 'Week'], ['month', 'Month'], ['year', 'Year']].map(([k, l]) => `<button data-a="hPer" data-p="${k}" aria-pressed="${U.hPer === k}">${l}</button>`).join('')}</div>
      <section class="grid2" style="margin-top:12px">
        <div class="card col" style="grid-column:span 2;gap:6px;border-radius:26px;padding:20px 18px"><span class="eyebrow">Average calories per day</span><span class="row" style="gap:8px;align-items:baseline"><span style="font-size:52px;font-weight:800;letter-spacing:-.03em;line-height:1.05">${good.length ? fmt(avgK) : '—'}</span><span class="unit">kcal</span></span>
          <span class="small b" style="color:${diff > 0 ? '#FB923C' : '#22C55E'}">${good.length ? (diff > 0 ? fmt(diff) + ' kcal over goal' : fmt(-diff) + ' kcal under goal') : 'No food logged in this period'}</span></div>
        <div class="card col" style="gap:6px;border-radius:26px"><span class="eyebrow">Protein per day</span><span class="row" style="gap:6px;align-items:baseline"><span style="font-size:34px;font-weight:800">${good.length ? fmt(avgP) : '—'}</span><span class="unit" style="font-size:16px">g</span></span><span class="small mute">goal ${fmt(g.protein)} g</span></div>
        <div class="card col" style="gap:6px;border-radius:26px"><span class="eyebrow">Plan completed</span><span class="row" style="gap:6px;align-items:baseline"><span style="font-size:34px;font-weight:800">${planKs.length ? planPct : '—'}</span><span class="unit" style="font-size:16px">%</span></span><span class="small mute">${badN} ${badN === 1 ? 'bad day' : 'bad days'} excluded</span></div>
      </section>
      <section class="card col" style="margin-top:12px;border-radius:28px">
        <span class="b" style="font-size:17px">${U.hPer === 'year' ? 'Average calories by month' : 'Calories by day'}</span>
        <div class="bars" role="img" aria-label="Bar chart of calories, average ${fmt(avgK)} kcal" style="gap:${U.hPer === 'month' ? 3 : U.hPer === 'year' ? 6 : 10}px">
          <div class="goal-line" style="bottom:${g.kcal / max * 100}%"></div>
          ${bars.map(b => `<i style="height:${b.empty ? 2 : Math.max(b.v / max * 100, 2)}%;background:${b.empty ? '#2A2B31' : b.bad ? '#3A3B42' : b.v > g.kcal ? '#F97316' : '#22C55E'}"></i>`).join('')}
        </div>
        <div class="between small mute b" style="font-size:12px"><span>${first}</span><span class="row" style="gap:6px"><i style="width:16px;border-top:2px dashed #3B82F6;display:inline-block"></i>goal ${fmt(g.kcal)} kcal</span><span>${last}</span></div>
        <div class="legend" style="justify-content:flex-start;font-size:12px"><span><i style="background:#22C55E;width:10px;height:10px"></i>on target</span><span><i style="background:#F97316;width:10px;height:10px"></i>over goal</span><span><i style="background:#3A3B42;width:10px;height:10px"></i>bad day</span></div>
      </section>
      ${U.hPer !== 'year' ? `<section class="sec col"><h2>Days</h2><div class="list">${list}</div></section>` : ''}
      <p class="note">A day marked bad stays in the list but is left out of averages.</p>`;
  }

  function vMore() {
    const g = S.goalsList.month, steps = g.reduce((a, x) => a + x.steps.length, 0), done = g.reduce((a, x) => a + x.steps.filter(s => s.done).length, 0);
    const sum = S.wishes.reduce((a, w) => a + (w.price || 0), 0);
    const row = (href, ic, bg, fg, t, s) => `<a href="${href}" class="item" style="color:var(--ink);padding:14px 16px;gap:14px"><span style="width:40px;height:40px;flex:none;border-radius:12px;background:${bg};color:${fg};display:flex;align-items:center;justify-content:center">${svg(ic, 20)}</span><span class="grow col" style="gap:2px"><span style="font-weight:700">${t}</span><span class="small mute">${s}</span></span><span style="color:#6E707A">${ICON.next}</span></a>`;
    return `<h1 style="font-size:32px">More</h1>
      <div class="list" style="margin-top:16px;border-radius:24px">
        ${row('#goals', ICON.flag, '#12301E', '#4ADE80', 'Goals', steps ? `${done} / ${steps} steps this month` : 'Monthly, quarterly and yearly goals')}
        ${row('#wishlist', ICON.gift, '#2A1530', '#F472B6', 'Wishlist', S.wishes.length ? `${S.wishes.length} ${S.wishes.length === 1 ? 'wish' : 'wishes'} · €${fmt(sum)} total` : 'Things you’re saving for')}
        ${row('#vision', ICON.grid, '#211A3A', '#C4B5FD', 'Vision board', 'Photos and comments')}
        ${row('#settings', ICON.target, '#24252B', '#F5F5F7', 'Settings', `${fmt(S.goals.kcal)} kcal · ${fmt(S.goals.protein)} g protein${S.goals.weight != null ? ' · ' + S.goals.weight + ' kg' : ''}`)}
        ${row('#settings', ICON.download, '#12301E', '#4ADE80', 'Backup', S.lastBackup ? 'Last: ' + MONTHS[parse(S.lastBackup).getMonth()] + ' ' + parse(S.lastBackup).getDate() : 'No backup yet')}
      </div>`;
  }

  function periodRange(p) {
    const d = parse(todayKey()), y = d.getFullYear(), m = d.getMonth();
    if (p === 'month') return MONTHS[m] + ' ' + y;
    if (p === 'quarter') { const q = Math.floor(m / 3) * 3; return MONTHS[q] + '–' + MONTHS[q + 2] + ' ' + y; }
    if (p === 'half') return (m < 6 ? 'January–June ' : 'July–December ') + y;
    return 'Year ' + y;
  }

  function vGoals() {
    const list = S.goalsList[U.gPer];
    return `<header class="row" style="gap:12px">${back('#more')}<h1>Goals</h1></header>
      <div class="seg" style="margin-top:16px">${[['month', 'Month'], ['quarter', 'Quarter'], ['half', '6 months'], ['year', 'Year']].map(([k, l]) => `<button data-a="gPer" data-p="${k}" aria-pressed="${U.gPer === k}" style="font-size:14px">${l}</button>`).join('')}</div>
      <p class="eyebrow" style="margin:16px 0 10px">${periodRange(U.gPer)}</p>
      <div class="col" style="gap:12px">${list.map(g => {
        const done = g.steps.filter(s => s.done).length, pct = g.steps.length ? Math.round(done / g.steps.length * 100) : 0, open = !!U.openGoals[g.id];
        return `<div class="card col" style="gap:12px;border-radius:26px">
          <button data-a="openGoal" data-id="${g.id}" aria-expanded="${open}" style="border:0;background:none;color:var(--ink);padding:0;text-align:left;display:flex;flex-direction:column;gap:10px">
            <span class="between" style="width:100%"><span style="font-size:18px;font-weight:800">${esc(g.name)}</span><span style="font-size:22px;font-weight:800;color:#22C55E">${pct}%</span></span>
            <span class="bar" style="height:10px;width:100%;display:block"><span style="width:${pct}%;background:#22C55E"></span></span>
            <span class="small mute b" style="font-weight:600">${done} / ${g.steps.length} steps done</span></button>
          ${open ? `<div class="col${rv('g' + g.id)}" style="gap:0;border-top:1px solid var(--line);padding-top:6px">
            ${g.steps.map(s => `<button data-a="toggleStep" data-g="${g.id}" data-s="${s.id}" aria-pressed="${s.done}" style="border:0;background:none;color:var(--ink);display:flex;align-items:center;gap:12px;min-height:44px;text-align:left;padding:4px 0"><span class="check ${s.done ? 'on' : ''}${U.popId === s.id ? ' pop' : ''}" style="width:24px;height:24px;border-radius:8px">${s.done ? ICON.check : ''}</span><span style="font-weight:600" class="${s.done ? 'done-text' : ''}">${esc(s.name)}</span></button>`).join('')}
            <div class="row" style="gap:8px;margin-top:6px"><input class="field" style="height:44px" aria-label="New step for ${esc(g.name)}" data-in="step" data-g="${g.id}" value="${esc(U.stepDraft[g.id] || '')}" placeholder="New step" maxlength="80"><button class="btn sm" data-a="addStep" data-g="${g.id}">Add</button></div>
            <button class="btn sm danger" data-a="delGoal" data-g="${g.id}" style="margin-top:10px;align-self:flex-start">Delete goal</button>
          </div>` : ''}
        </div>`;
      }).join('') || '<div class="card empty">No goals for this period yet.</div>'}</div>
      <section class="card col" style="margin-top:14px;padding:14px"><label for="newgoal" class="eyebrow">New goal</label>
        <div class="row" style="gap:8px"><input id="newgoal" class="field" data-in="newGoal" value="${esc(U.newGoal)}" placeholder="e.g. Run 10 km" maxlength="80"><button class="btn primary" data-a="addGoal">Add</button></div></section>
      <p class="note">Tap a goal to see and tick off its steps.</p>`;
  }

  function vWishlist() {
    const sum = S.wishes.reduce((a, w) => a + (w.price || 0), 0), nw = U.newWish;
    return `<header class="row" style="gap:12px">${back('#more')}<h1>Wishlist</h1></header>
      <p class="mute b" style="margin:10px 0 0;font-weight:600">${S.wishes.length} ${S.wishes.length === 1 ? 'wish' : 'wishes'} · €${fmt(sum)} total</p>
      <section class="grid2" style="margin-top:12px">${S.wishes.map((w, i) => {
        const tn = TINTS[i % 4];
        return `<div class="card" style="padding:0;overflow:hidden;border-radius:24px"><div class="tile" style="aspect-ratio:1/1;border-radius:0;background:${tn[0]}">
          ${w.img ? `<img src="${w.img}" alt="${esc(w.name)}">` : ''}
          <label class="pick" style="color:${w.img ? 'transparent' : tn[1]}"><input type="file" accept="image/*" class="vh" data-file="wishImg" data-id="${w.id}" aria-label="${w.img ? 'Change' : 'Add'} photo: ${esc(w.name)}">${w.img ? '' : ICON.photo + '<span>Add photo</span>'}</label>
          <button class="x" data-a="delWish" data-id="${w.id}" aria-label="Remove ${esc(w.name)}">${ICON.x}</button></div>
          <div class="col" style="padding:12px 14px 14px;gap:2px"><span style="font-weight:700;line-height:1.3">${esc(w.name)}</span><span style="font-size:20px;font-weight:800">€${fmt(w.price || 0)}</span></div></div>`;
      }).join('')}</section>
      ${S.wishes.length ? '' : '<div class="card empty">Your wishlist is empty.</div>'}
      <section class="card col" style="margin-top:14px;padding:14px"><span class="eyebrow">New wish</span>
        <div class="row" style="gap:10px;align-items:stretch">
          <label class="tile" style="width:96px;height:96px;flex:none;border:1.5px dashed #3A3B42;background:var(--field);border-radius:16px;cursor:pointer">
            <input type="file" accept="image/*" class="vh" data-file="newWishImg" aria-label="Photo for new wish">${nw.img ? `<img src="${nw.img}" alt="Selected photo">` : `<span class="pick mute">${ICON.photo}<span>Photo</span></span>`}</label>
          <div class="grow col" style="gap:8px"><label for="wn" class="vh">Name</label><input id="wn" class="field" style="height:44px" data-in="newWish.name" value="${esc(nw.name)}" placeholder="Name" maxlength="60">
            <label for="wp" class="vh">Price in euros</label><input id="wp" class="field" style="height:44px" inputmode="decimal" data-in="newWish.price" value="${esc(nw.price)}" placeholder="Price €"></div>
        </div>
        <button class="btn pink" data-a="addWish">Add wish</button></section>`;
  }

  function vVision() {
    return `<header class="row" style="gap:12px">${back('#more')}<h1>Vision board</h1></header>
      <p class="mute b" style="margin:10px 0 0;font-weight:600">${S.vision.length} ${S.vision.length === 1 ? 'photo' : 'photos'} · what you’re working toward</p>
      <section class="grid2" style="margin-top:12px">${S.vision.map((v, i) => `<div class="col" style="gap:6px">
        <div class="tile" style="aspect-ratio:3/4">${v.img ? `<img src="${v.img}" alt="${esc(v.note || 'Vision board photo ' + (i + 1))}">` : ''}
          <label class="pick mute" style="${v.img ? 'color:transparent' : ''}"><input type="file" accept="image/*" class="vh" data-file="visionImg" data-id="${v.id}" aria-label="${v.img ? 'Change' : 'Choose'} photo ${i + 1}">${v.img ? '' : ICON.photo + '<span>Choose photo</span>'}</label>
          <button class="x" data-a="delVision" data-id="${v.id}" aria-label="Remove photo ${i + 1}">${ICON.x}</button></div>
        <textarea class="field" rows="2" data-in="visionNote" data-id="${v.id}" aria-label="Comment for photo ${i + 1}" placeholder="Add a comment" style="background:var(--card)">${esc(v.note)}</textarea></div>`).join('')}</section>
      <label class="btn dashed full" style="margin-top:12px;position:relative;cursor:pointer"><input type="file" accept="image/*" class="vh" data-file="addVision" aria-label="Add photo to vision board">+ Add photo</label>
      <p class="note">Tap a tile to choose or change its photo.</p>`;
  }

  function vSettings() {
    const sg = U.sg || (U.sg = { kcal: String(S.goals.kcal), protein: String(S.goals.protein), weight: S.goals.weight != null ? String(S.goals.weight) : '' });
    return `<header class="row" style="gap:12px">${back('#more')}<h1>Settings</h1></header>
      <section class="card col" style="margin-top:16px;gap:14px;border-radius:26px"><span class="eyebrow">My goals</span>
        <div class="grid3">
          <div><label class="lbl" for="g-k">Calories</label><input id="g-k" class="field" inputmode="numeric" data-in="sg.kcal" value="${esc(sg.kcal)}" style="font-weight:800;font-size:18px;padding:0 10px"><span class="small mute">kcal per day</span></div>
          <div><label class="lbl" for="g-p">Protein</label><input id="g-p" class="field" inputmode="numeric" data-in="sg.protein" value="${esc(sg.protein)}" style="font-weight:800;font-size:18px;padding:0 10px"><span class="small mute">g per day</span></div>
          <div><label class="lbl" for="g-w">Weight</label><input id="g-w" class="field" inputmode="decimal" data-in="sg.weight" value="${esc(sg.weight)}" placeholder="—" style="font-weight:800;font-size:18px;padding:0 10px"><span class="small mute">kg</span></div>
        </div>
        <button class="btn primary" data-a="saveGoals">Save goals</button></section>
      <section class="card col" style="margin-top:12px;gap:12px;border-radius:26px"><span class="eyebrow">Data</span>
        <div class="row" style="gap:12px"><span style="width:40px;height:40px;flex:none;border-radius:12px;background:#12301E;color:#4ADE80;display:flex;align-items:center;justify-content:center">${svg(ICON.lock, 20)}</span><span class="small" style="color:var(--soft);font-size:14px">Your data stays on this phone. The app works offline too. Make a backup now and then, so nothing is lost if you change phones.</span></div>
        <button class="btn primary" data-a="backup">Back up now</button>
        <label class="btn" style="cursor:pointer;position:relative"><input type="file" accept="application/json,.json" class="vh" data-file="restore" aria-label="Restore from backup file">Restore from backup</label>
        <span class="small mute">${S.lastBackup ? 'Last backup: ' + long(S.lastBackup) : 'No backup yet'}</span>
        <button class="btn sm danger" data-a="wipe" style="align-self:flex-start">Delete all data</button></section>
      <p class="note">GRND · version 1.1</p>`;
  }

  function vOnboard() {
    const o = U.ob;
    return `<div class="col" style="gap:18px;padding-top:30px">
      <div style="font-size:56px;font-weight:900;letter-spacing:-.04em;line-height:1">GRND<span style="color:#22C55E">.</span></div>
      <p style="margin:0;font-size:18px;color:var(--soft)">Calories, protein, weight, workouts and your daily plan, in one place. Everything stays on your phone.</p>
      <section class="card col" style="gap:14px;margin-top:6px"><span class="eyebrow">Set your goals</span>
        <div class="grid2">
          <div><label class="lbl" for="o-k">Calories per day</label><input id="o-k" class="field" inputmode="numeric" data-in="ob.kcal" value="${esc(o.kcal)}"></div>
          <div><label class="lbl" for="o-p">Protein per day (g)</label><input id="o-p" class="field" inputmode="numeric" data-in="ob.protein" value="${esc(o.protein)}"></div>
          <div><label class="lbl" for="o-n">Weight now (kg)</label><input id="o-n" class="field" inputmode="decimal" data-in="ob.now" value="${esc(o.now)}" placeholder="optional"></div>
          <div><label class="lbl" for="o-w">Goal weight (kg)</label><input id="o-w" class="field" inputmode="decimal" data-in="ob.weight" value="${esc(o.weight)}" placeholder="optional"></div>
        </div>
        <span class="small mute">You can change these any time in Settings.</span>
        <button class="btn primary" data-a="start">Start</button>
      </section>
      <button class="btn ghost" data-a="sample">Explore with sample data first</button>
      <p class="small mute" style="margin:0">Tip: on iPhone, tap Share → “Add to Home Screen” to use GRND like an app.</p>
    </div>`;
  }

  function vModal() {
    const m = U.modal; if (!m) return '';
    if (m.type === 'food') {
      return `<div class="backdrop" data-a="closeModal"><div class="sheet col" role="dialog" aria-modal="true" aria-label="Edit food" data-stop="1" style="gap:12px">
        <div class="between"><h2>Edit food</h2><button class="icon-btn" data-a="closeModal" aria-label="Close">${ICON.x}</button></div>
        <div><label class="lbl" for="ef-n">Name</label><input id="ef-n" class="field" data-in="modal.name" value="${esc(m.name)}"></div>
        <div class="grid2">${[['kcal', 'Calories (kcal)'], ['p', 'Protein (g)'], ['c', 'Carbs (g)'], ['f', 'Fat (g)']].map(([k, l]) => `<div><label class="lbl" for="ef-${k}">${l}</label><input id="ef-${k}" class="field" inputmode="decimal" data-in="modal.${k}" value="${esc(m[k])}"></div>`).join('')}</div>
        <button class="btn primary" data-a="saveFood">Save changes</button>
        <button class="btn danger" data-a="delFood">Delete</button></div></div>`;
    }
    if (m.type === 'confirm') {
      return `<div class="backdrop" data-a="closeModal"><div class="sheet col" role="alertdialog" aria-modal="true" data-stop="1" style="gap:14px">
        <h2>${esc(m.title)}</h2><p style="margin:0;color:var(--soft)">${esc(m.text)}</p>
        <button class="btn ${m.danger ? 'danger' : 'primary'}" data-a="confirmYes">${esc(m.yes)}</button><button class="btn" data-a="closeModal">Cancel</button></div></div>`;
    }
    return '';
  }

  /* ---------- render ---------- */
  const VIEWS = { today: vToday, add: vAdd, weight: vWeight, plan: vPlan, history: vHistory, more: vMore, goals: vGoals, wishlist: vWishlist, vision: vVision, settings: vSettings };
  function render() {
    const a = document.activeElement, fid = a && a.id, sel = a && 'selectionStart' in a ? [a.selectionStart, a.selectionEnd] : null;
    const onb = !S.onboarded;
    document.body.classList.toggle('no-nav', onb);
    if (U.modal && toastEl.className === 'show' && !toastUndo) toastEl.className = '';
    app.innerHTML = (onb ? vOnboard() : (VIEWS[U.route] || vToday)() + nav()) + vModal();
    if (U.enterNow) { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); clearTimeout(render.t); render.t = setTimeout(() => app.classList.remove('enter'), 900); }
    U.enterNow = false; U.jo = null; U.popId = null;
    if (fid) { const el = document.getElementById(fid); if (el) { el.focus({ preventScroll: true }); if (sel && el.setSelectionRange && el.type !== 'number') try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
  }
  function go() {
    const r = (location.hash || '#today').slice(1);
    const nr = VIEWS[r] ? r : 'today';
    if (nr !== U.route) { U.route = nr; U.enterNow = true; window.scrollTo(0, 0); }
    if (nr === 'settings') U.sg = null;
    render();
  }

  /* ---------- actions ---------- */
  const setPath = (path, v) => { const p = path.split('.'); let o = U; while (p.length > 1) o = o[p.shift()]; o[p[0]] = v; };
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = document.createElement('div'); c.className = 'confetti'; const cs = ['#22C55E', '#3B82F6', '#F5B83D', '#A78BFA', '#F5F5F7', '#F472B6'];
    c.innerHTML = Array.from({ length: 40 }, (_, i) => `<i style="left:${(i * 37) % 100}%;background:${cs[i % 6]};animation-delay:${(i % 8) * 0.08}s;animation-duration:${1.8 + (i % 5) * 0.3}s"></i>`).join('');
    document.body.appendChild(c); setTimeout(() => c.remove(), 3600);
  }
  function readImg(file, max = 1000) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file), im = new Image();
      im.onload = () => { const sc = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.8)); };
      im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('bad image')); };
      im.src = url;
    });
  }
  const commit = () => { save(); render(); };
  const removeWithUndo = (arr, i, label, after) => { const [it] = arr.splice(i, 1); commit(); toast(label + ' removed', () => { arr.splice(Math.min(i, arr.length), 0, it); after && after(); commit(); }); };

  const A = {
    undo() { const f = toastUndo; toastEl.className = ''; toastUndo = null; f && f(); },
    closeModal() { U.modal = null; render(); },
    shiftDay(d) { U.enterNow = true; U.date = addDays(U.date, +d.d); U.otherOpen = false; U.tw = ''; render(); },
    toggleCal() { U.calOpen = !U.calOpen; if (U.calOpen) U.jo = 'cal'; U.calMonth = U.date.slice(0, 7); render(); },
    calMonth(d) { const [y, m] = (U.calMonth || U.date.slice(0, 7)).split('-').map(Number); const n = new Date(y, m - 1 + +d.d, 1); U.calMonth = n.getFullYear() + '-' + pad(n.getMonth() + 1); render(); },
    pickDate(d) { U.enterNow = true; U.date = d.k; U.calOpen = false; U.otherOpen = false; render(); },
    goToday() { U.date = todayKey(); U.calOpen = false; render(); },
    toggleWork() { U.workOpen = !U.workOpen; if (U.workOpen) U.jo = 'work'; render(); },
    toggleFood() { U.foodOpen = !U.foodOpen; if (U.foodOpen) U.jo = 'food'; render(); },
    toggleAct(d) {
      const k = U.date, dd = day(k), a = d.act, on = dd.acts.includes(a);
      buzz();
      if (a === 'other' && !on) { U.otherOpen = !U.otherOpen; if (U.otherOpen) U.jo = 'other'; U.otherDraft = ''; U.otherColor = 0; render(); return; }
      dd.acts = on ? dd.acts.filter(x => x !== a) : a === 'rest' ? ['rest'] : [...dd.acts.filter(x => x !== 'rest'), a];
      if (a === 'rest' && !on) dd.other = null;
      if (a === 'other' && on) dd.other = null;
      U.otherOpen = false; commit();
    },
    otherColor(d) { U.otherColor = +d.i; render(); },
    saveOther() { const t = U.otherDraft.trim(); if (!t) { document.getElementById('other-name')?.focus(); return; } const dd = day(U.date); dd.acts = [...dd.acts.filter(x => x !== 'other' && x !== 'rest'), 'other']; dd.other = { t, c: U.otherColor }; U.otherOpen = false; commit(); },
    editFood(d) { const f = peek(U.date).foods[+d.i]; U.modal = { type: 'food', i: +d.i, name: f.name, kcal: String(f.kcal), p: String(f.p), c: String(f.c), f: String(f.f) }; render(); },
    saveFood() { const m = U.modal, f = day(U.date).foods[m.i]; const kc = num(m.kcal); if (!m.name.trim() || !(kc >= 0)) { toast('Name and calories are needed'); return; } Object.assign(f, { name: m.name.trim(), kcal: Math.round(kc), p: num(m.p) || 0, c: num(m.c) || 0, f: num(m.f) || 0 }); U.modal = null; commit(); },
    delFood() { const i = U.modal.i, k = U.date; U.modal = null; removeWithUndo(day(k).foods, i, peek(k).foods[i].name); },
    saveTodayWeight() { const v = num(U.tw); if (!(v >= 30 && v <= 300)) { toast('Enter a weight between 30 and 300 kg'); return; } day(U.date).weight = r1(v); U.tw = ''; commit(); toast('Weight saved'); },
    addTab(d) { U.addTab = d.t; render(); },
    pickSaved(d) { U.pick = U.pick === d.id ? null : d.id; U.mult = 1; render(); },
    mult(d) { U.mult = +d.v; render(); },
    addSaved() { const P = S.saved.find(f => f.id === U.pick); if (!P) return; const m = U.mult; day(U.date).foods.push({ id: uid(), name: P.name, kcal: Math.round(P.kcal * m), p: r1(P.p * m), c: r1(P.c * m), f: r1(P.f * m) }); U.pick = null; U.q = ''; save(); toast(P.name + ' added'); location.hash = '#today'; },
    removeSaved() { const i = S.saved.findIndex(f => f.id === U.pick); if (i < 0) return; U.pick = null; removeWithUndo(S.saved, i, S.saved[i].name); },
    favToggle(d, el) { U.nf.fav = el.checked; },
    addNew() {
      const nf = U.nf, kc = num(nf.kcal);
      if (!nf.name.trim()) { toast('Give the food a name'); document.getElementById('nf-name')?.focus(); return; }
      if (!(kc >= 0)) { toast('Enter the calories'); document.getElementById('nf-kcal')?.focus(); return; }
      const f = { name: nf.name.trim(), kcal: Math.round(kc), p: num(nf.p) || 0, c: num(nf.c) || 0, f: num(nf.f) || 0 };
      day(U.date).foods.push({ id: uid(), ...f });
      if (nf.fav && !S.saved.some(s => s.name.toLowerCase() === f.name.toLowerCase())) S.saved.unshift({ id: uid(), ...f });
      U.nf = { name: '', kcal: '', p: '', c: '', f: '', fav: true }; U.addTab = 'saved'; save(); toast(f.name + ' added'); location.hash = '#today';
    },
    toggleLog() { U.logOpen = !U.logOpen; if (U.logOpen) U.jo = 'log'; U.kgErr = false; render(); if (U.logOpen) document.getElementById('newkg')?.focus(); },
    saveKg() { const v = num(U.newKg); if (!(v >= 30 && v <= 300)) { U.kgErr = true; render(); return; } day(U.date).weight = r1(v); U.newKg = ''; U.logOpen = false; U.kgErr = false; commit(); toast('Weight saved'); },
    wPer(d) { U.wPer = d.p; U.enterNow = true; render(); },
    toggleIns() { U.insOpen = !U.insOpen; if (U.insOpen) U.jo = 'ins'; render(); },
    delWeight(d) { const dd = day(d.k), w = dd.weight; dd.weight = null; commit(); toast('Weigh-in ' + short(d.k) + ' removed', () => { day(d.k).weight = w; commit(); }); },
    planDay(d) { U.planDay = d.k; U.enterNow = true; render(); },
    planWeek(d) { U.planDay = addDays(U.planDay, +d.d); render(); },
    toggleTask(d) { const p = day(U.planDay).plan, t = p.find(x => x.id === d.id); t.done = !t.done; U.popId = t.id; buzz(); commit(); if (t.done && p.every(x => x.done)) confetti(); },
    delTask(d) { const p = day(U.planDay).plan, i = p.findIndex(x => x.id === d.id); removeWithUndo(p, i, p[i].name); },
    addTask() { const n = U.newTask.trim(); if (!n) { document.getElementById('task')?.focus(); return; } day(U.planDay).plan.push({ id: uid(), name: n, time: U.newTime || '', done: false }); U.newTask = ''; U.newTime = ''; commit(); },
    hPer(d) { U.hPer = d.p; U.enterNow = true; render(); },
    toggleBad(d) { const dd = day(d.k); dd.bad = !dd.bad; commit(); },
    gPer(d) { U.gPer = d.p; render(); },
    openGoal(d) { U.openGoals[d.id] = !U.openGoals[d.id]; if (U.openGoals[d.id]) U.jo = 'g' + d.id; render(); },
    toggleStep(d) { const g = S.goalsList[U.gPer].find(x => x.id === d.g), s = g.steps.find(x => x.id === d.s); s.done = !s.done; U.popId = s.id; buzz(); commit(); if (s.done && g.steps.every(x => x.done)) confetti(); },
    addStep(d) { const t = (U.stepDraft[d.g] || '').trim(); if (!t) return; S.goalsList[U.gPer].find(x => x.id === d.g).steps.push({ id: uid(), name: t, done: false }); U.stepDraft[d.g] = ''; commit(); },
    delGoal(d) { const l = S.goalsList[U.gPer], i = l.findIndex(x => x.id === d.g); removeWithUndo(l, i, l[i].name); },
    addGoal() { const t = U.newGoal.trim(); if (!t) { document.getElementById('newgoal')?.focus(); return; } const id = uid(); S.goalsList[U.gPer].push({ id, name: t, steps: [] }); U.openGoals[id] = true; U.newGoal = ''; commit(); },
    delWish(d) { const i = S.wishes.findIndex(w => w.id === d.id); removeWithUndo(S.wishes, i, S.wishes[i].name); },
    addWish() { const n = U.newWish.name.trim(); if (!n) { document.getElementById('wn')?.focus(); return; } S.wishes.push({ id: uid(), name: n, price: num(U.newWish.price) || 0, img: U.newWish.img }); U.newWish = { name: '', price: '', img: '' }; commit(); },
    delVision(d) { const i = S.vision.findIndex(v => v.id === d.id); removeWithUndo(S.vision, i, 'Photo'); },
    saveGoals() {
      const k = num(U.sg.kcal), p = num(U.sg.protein), w = U.sg.weight.trim() ? num(U.sg.weight) : null;
      if (!(k >= 800 && k <= 8000)) { toast('Calories should be between 800 and 8000'); return; }
      if (!(p >= 0 && p <= 500)) { toast('Protein should be between 0 and 500 g'); return; }
      if (w !== null && !(w >= 30 && w <= 300)) { toast('Goal weight should be between 30 and 300 kg'); return; }
      S.goals = { kcal: Math.round(k), protein: Math.round(p), weight: w === null ? null : r1(w) }; commit(); toast('Goals saved');
    },
    backup() {
      try {
        const blob = new Blob([JSON.stringify(S)], { type: 'application/json' }), a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = 'grnd-backup-' + todayKey() + '.json'; document.body.appendChild(a); a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        S.lastBackup = todayKey(); commit(); toast('Backup file saved');
      } catch (e) { toast('Could not make the backup file'); }
    },
    wipe() { U.modal = { type: 'confirm', title: 'Delete all data?', text: 'This removes all food, weights, workouts, plans, goals, wishes and photos from this phone. It cannot be undone. Make a backup first if you might want them back.', yes: 'Delete everything', danger: true, run: () => { S = DEF(); save(); location.hash = '#today'; } }; render(); },
    confirmYes() { const f = U.modal.run; U.modal = null; f(); render(); },
    start() {
      const o = U.ob, k = num(o.kcal), p = num(o.protein), w = o.weight.trim() ? num(o.weight) : null, n = o.now.trim() ? num(o.now) : null;
      if (!(k >= 800 && k <= 8000)) { toast('Calories should be between 800 and 8000'); return; }
      if (!(p >= 0 && p <= 500)) { toast('Protein should be between 0 and 500 g'); return; }
      if (w !== null && !(w >= 30 && w <= 300)) { toast('Goal weight should be between 30 and 300 kg'); return; }
      if (n !== null && !(n >= 30 && n <= 300)) { toast('Weight should be between 30 and 300 kg'); return; }
      S.goals = { kcal: Math.round(k), protein: Math.round(p), weight: w === null ? null : r1(w) };
      if (n !== null) day(todayKey()).weight = r1(n);
      S.onboarded = true; commit();
    },
    sample() { seed(); S.onboarded = true; commit(); toast('Sample data loaded. Delete it any time in Settings.'); }
  };

  const FILES = {
    async wishImg(el) { const w = S.wishes.find(x => x.id === el.dataset.id); w.img = await readImg(el.files[0], 900); commit(); },
    async newWishImg(el) { U.newWish.img = await readImg(el.files[0], 900); render(); },
    async visionImg(el) { const v = S.vision.find(x => x.id === el.dataset.id); v.img = await readImg(el.files[0], 1200); commit(); },
    async addVision(el) { S.vision.push({ id: uid(), img: await readImg(el.files[0], 1200), note: '' }); commit(); },
    async restore(el) {
      const txt = await el.files[0].text(); let data;
      try { data = JSON.parse(txt); } catch (e) { toast('That file is not a GRND backup'); return; }
      if (!data || data.v !== 1 || typeof data.days !== 'object') { toast('That file is not a GRND backup'); return; }
      U.modal = { type: 'confirm', title: 'Restore this backup?', text: 'Everything on this phone will be replaced with the backup' + (data.lastBackup ? ' from ' + long(data.lastBackup) : '') + '.', yes: 'Restore', run: () => { const d = DEF(); S = { ...d, ...data, goals: { ...d.goals, ...data.goals }, goalsList: { ...d.goalsList, ...data.goalsList }, onboarded: true }; save(); toast('Backup restored'); } };
      render();
    }
  };

  /* ---------- events ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]'); if (!el) return;
    if (el.dataset.a === 'closeModal' && e.target.closest('[data-stop]') && !e.target.closest('button[data-a="closeModal"]')) return;
    const fn = A[el.dataset.a]; if (!fn) return;
    if (el.tagName !== 'INPUT') e.preventDefault();
    fn(el.dataset, el, e);
  });
  document.addEventListener('input', e => {
    const el = e.target, k = el.dataset.in; if (!k) return;
    if (k === 'visionNote') { const v = S.vision.find(x => x.id === el.dataset.id); if (v) { v.note = el.value; save(); } return; }
    if (k === 'step') { U.stepDraft[el.dataset.g] = el.value; return; }
    setPath(k, el.value);
    if (k === 'q') { U.pick = null; render(); }
  });
  document.addEventListener('change', async e => {
    const el = e.target, k = el.dataset.file; if (!k || !el.files || !el.files[0]) return;
    try { await FILES[k](el); } catch (err) { toast('Could not read that file'); }
    el.value = '';
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && U.modal) { U.modal = null; render(); }
    if (e.key === 'Enter' && e.target.matches('input[data-in]')) {
      const map = { newTask: 'addTask', newGoal: 'addGoal', newKg: 'saveKg', tw: 'saveTodayWeight', otherDraft: 'saveOther' };
      const a = map[e.target.dataset.in] || (e.target.dataset.in === 'step' ? 'addStep' : null);
      if (a) { e.preventDefault(); A[a](e.target.dataset, e.target); }
    }
  });
  let tx = null, ty = null;
  document.addEventListener('touchstart', e => { if (U.route !== 'today' || U.modal || e.target.closest('input,textarea,.cal')) { tx = null; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  document.addEventListener('touchend', e => {
    if (tx == null) return; const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) A.shiftDay({ d: dx < 0 ? 1 : -1 });
  }, { passive: true });
  window.addEventListener('hashchange', go);
  window.addEventListener('storage', e => { if (e.key === KEY) { S = load(); render(); } });

  /* ---------- sample data ---------- */
  function seed() {
    const t = todayKey(), foods = [['Oatmeal with berries', 350, 12, 55, 8], ['Cottage cheese', 180, 24, 8, 5], ['Chicken salad', 520, 42, 30, 24], ['Banana', 105, 1, 27, 0], ['Salmon with rice', 640, 38, 62, 22], ['Protein bar', 210, 20, 22, 7], ['Omelette', 420, 28, 4, 32], ['Pasta bolognese', 780, 36, 92, 26], ['Yogurt with muesli', 380, 18, 52, 10], ['Wholegrain bread with cheese', 260, 12, 28, 11]];
    S = DEF(); S.goals = { kcal: 2100, protein: 140, weight: 72 };
    S.saved = foods.map(f => ({ id: uid(), name: f[0], kcal: f[1], p: f[2], c: f[3], f: f[4] }));
    const acts = [['gym'], ['run'], ['gym'], ['walk'], ['gym'], ['rest'], ['run', 'walk']];
    for (let i = 29; i >= 0; i--) {
      const k = addDays(t, -i), d = day(k), n = 4 + (i % 3);
      for (let j = 0; j < n; j++) { const f = foods[(i * 3 + j * 2) % foods.length]; d.foods.push({ id: uid(), name: f[0], kcal: f[1], p: f[2], c: f[3], f: f[4] }); }
      if (i > 0) d.acts = acts[i % 7].slice();
      if (i % 5 === 3) { d.acts = ['other']; d.other = { t: i % 2 ? 'Padel' : 'Swimming', c: i % 2 ? 1 : 2 }; }
      if (i % 3 === 0 || i < 3) d.weight = r1(80.9 - (29 - i) * 0.085 + ((i * 7) % 5 - 2) * 0.08);
      if (i > 0) d.plan = [{ id: uid(), name: 'Morning walk', time: '07:30', done: i % 4 !== 0 }, { id: uid(), name: 'Drink 2 liters of water', time: '', done: i % 3 !== 0 }];
    }
    day(addDays(t, -4)).bad = true;
    day(t).plan = [{ id: uid(), name: 'Morning walk', time: '07:30', done: true }, { id: uid(), name: 'Gym', time: '18:00', done: false }, { id: uid(), name: 'Prep tomorrow’s lunch', time: '20:30', done: false }, { id: uid(), name: 'Drink 2 liters of water', time: '', done: true }, { id: uid(), name: 'Stretching', time: '', done: true }];
    const st = (name, done) => ({ id: uid(), name, done });
    S.goalsList.month = [{ id: uid(), name: 'Lose 2 kg', steps: [st('Weigh in 3× a week', true), st('Stay on calorie goal 20 days', true), st('No soda', false), st('Walk 8,000 steps a day', false)] }, { id: uid(), name: 'Eat enough protein', steps: [st('Add protein to breakfast', true), st('Save high-protein foods', true), st('Hit protein goal 25 days', false)] }];
    S.goalsList.quarter = [{ id: uid(), name: 'Run 10 km nonstop', steps: [st('5 km under 30 min', true), st('7 km', false), st('10 km', false)] }];
    S.goalsList.year = [{ id: uid(), name: 'Healthy habits', steps: [st('Log food 300 days', false), st('Complete 80% of daily plans', false)] }];
    S.wishes = [{ id: uid(), name: 'New running shoes', price: 140, img: '' }, { id: uid(), name: 'Heart rate watch', price: 180, img: '' }, { id: uid(), name: 'Spa day', price: 60, img: '' }];
    S.vision = [{ id: uid(), img: '', note: 'Summer run by the sea' }, { id: uid(), img: '', note: 'Energy all day' }];
  }

  /* ---------- boot ---------- */
  go();
  const splash = document.getElementById('splash');
  if (splash) { const wait = Math.max(0, 750 - performance.now()); setTimeout(() => { splash.classList.add('hide'); U.enterNow = true; render(); setTimeout(() => splash.remove(), 500); }, wait); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && U.route === 'today' && U.date !== todayKey() && !U.calOpen) { /* keep chosen day */ } });
})();
