// Checks for OPERATION 80.0. Run: node test/op-tests.js
const R = require('../src/core.js'); let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
const fresh = () => { const s = R.defaultState ? R.defaultState() : R.migrate({}); s.duels.start = '2026-10-08'; return s; };

const s = fresh();
s.days['2026-11-20'] = Object.assign(R.emptyDay(), { weight: 85.9 });
s.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
ok(R.ensureOp(s, '2026-11-28') && s.op.v === 4 && s.op.name === 'OPERATION 80.0', 'season starts');
ok(R.inOp(s, '2026-11-13') && !R.inOp(s, '2026-11-12') && R.inOp(s, '2026-12-31') && R.opTracker(s, '2026-11-28').startKg === 85.4, 'judged from 13 Nov, tracked from 28 Nov');
ok(s.targets.protein === 150 && s.targets.calDay.every(c => c === 1450), 'targets: 1,450 kcal, 150g protein');
ok(s.tdee.footballPerHour === 700 && s.tdee.inclinePerMin === 10 && R.GYM_LEVELS.moderate + 25 * s.tdee.inclinePerMin === 450, 'weights ~200 plus 25 min incline at 10 a minute is 450');
ok(s.targets.stepsDay[3] === 16000 && s.targets.stepsDay[5] === 10000 && s.targets.stepsDay[1] === 4000, 'rest days 16k, football 10k, gym days 4k');
ok(R.dayType(s, '2026-12-15') === 'gym' && R.dayType(s, '2026-12-18') === 'football' && R.dayType(s, '2026-12-16') === 'rest', 'football Fridays only; Wed and Thu rest');
ok(R.opMode(s, '2026-12-21') === 'diet', '21 Dec is a normal diet day');
ok(R.opMode(s, '2026-12-25') === 'off' && R.opCap('2026-12-25') === 2200, 'Christmas Day is the only cheat day');
ok(R.opMode(s, '2026-12-08') === 'iceland' && R.opMode(s, '2026-12-13') === 'iceland' && R.opMode(s, '2026-12-14') === 'diet', 'Iceland 8–13 Dec');
ok(R.opNoWeigh('2026-12-09') && !R.opNoWeigh('2026-12-08') && !R.opNoWeigh('2026-12-14'), 'weigh-in on 8 Dec, none until home');
const bank = R.opBank(s, '2026-11-28');
ok(bank.need === 41580 && bank.iceLeft === 6 && bank.perDay > 1000 && bank.perDay < 2000, 'bank 41,580 with the holiday credited: ' + bank.perDay + '/day');
const t = R.opTracker(s, '2026-11-28');
ok(t.cur === 85.4 && t.target === 80 && t.toGo === 5.4, 'tracker reads the logged weight');
s.days['2026-12-05'] = Object.assign(R.emptyDay(), { weight: 84.2 });
ok(R.opTracker(s, '2026-12-05').state === 'red', 'red when more than 0.3 behind');
s.days['2026-12-05'].weight = 83;
ok(R.opTracker(s, '2026-12-05').state === 'amber', 'amber up to 0.3 above the line');
s.days['2026-12-31'] = Object.assign(R.emptyDay(), { weight: 80.1 });
ok(R.opFinish(s, '2026-12-31').done === false, '80.1 is not done');
s.days['2026-12-31'].weight = 80;
ok(R.opFinish(s, '2026-12-31').done === true, '80.0 is done');
const q = R.opQuests(s, '2026-12-02');
ok(q.length === 7 && /football days only/.test(q.filter(x => x.id === 'treat')[0].label), 'no treat on a Wednesday');
ok(!/football days only/.test(R.opQuests(s, '2026-12-18').filter(x => x.id === 'treat')[0].label), 'treat allowed on football day');
ok(R.opMotive('2026-11-28') !== R.opMotive('2026-11-29') && /Football/.test(R.opMotive('2026-12-01')), 'a line a day, lined up with the week');
ok(R.OP_VERSES.length === 5 && /^No discipline seems pleasant/.test(R.opVerse('2026-11-28').line) && R.opVerse('2026-12-03').ref === 'Hebrews 12:11' && /NIV/.test(R.opVerse('2026-12-01').url), 'his five NIV verses, one a day, with the NIV link');

// replacing OPERATION 79.9 in place
const u = fresh();
u.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
R.ensureOp(u, '2026-11-13'); u.op.v = 1; u.duels.op.easy = false;        // as his phone has it
for (let i = 0; i < 62; i++) u.duels.won[i] = '2026-11-20';
const kept = JSON.stringify(u.duels.won);
ok(R.ensureOp(u, '2026-12-01') === true && u.op.v === 4, 'the old season upgrades');
ok(JSON.stringify(u.duels.won) === kept, 'beaten bosses stay beaten');
const sched = u.duels.op.sched, by = {};
Object.keys(sched).forEach(i => { by[sched[i]] = (by[sched[i]] || 0) + 1; });
const days = Object.keys(by).sort();
ok(Object.keys(sched).length === 83 - 62, 'every boss still standing is back in the draw');
ok(days[0] === '2026-12-01' && days[days.length - 1] <= '2026-12-31', 'redrawn from today to 31 Dec');
ok(!days.some(d => d >= '2026-12-08' && d <= '2026-12-13'), 'no bosses while he is in Iceland');
ok(u.duels.op.easy === true && Object.keys(u.duels.op.hard).length === 0, 'easiest level, nothing harder');
ok(R.duelInfo(63, u).taskText === R.duelInfo(63, u).taskText && !R.duelInfo(63, u).returned, 'no boss comes back harder');
ok(u.heroes.op.needs[u.heroes.op.needs.length - 1] === 80.1, 'the last hero frees at 80.1kg');
const rl = R.normalize(JSON.parse(JSON.stringify(u)));
ok(rl.op.v === 4 && rl.duels.op.easy === true && rl.duels.op.ice === true && rl.op.bank && rl.op.bank.need > 0, 'it survives a save and reload');

// Agent: Ice — from OPERATION 80.0 (v2) on his phone, today
const w = fresh();
w.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
R.ensureOp(w, '2026-11-28'); w.op.v = 2; delete w.op.bank; w.duels.op.ice = false; w.targets.protein = 140; Object.keys(w.days).forEach(k => delete w.days[k].tg);
for (let i = 0; i < 45; i++) w.duels.won[i] = '2026-11-20';
w.days['2026-12-01'] = Object.assign(R.emptyDay(), { weight: 84.7 });
w.days['2026-12-01'].foods.push({ id: 'f1', name: 'chicken', cal: 1500, p: 150, c: 100, f: 40, fib: 20, meal: 'lunch' });
const strip = days => JSON.stringify(Object.keys(days).sort().map(k => { const d = Object.assign({}, days[k]); delete d.tg; return [k, d]; }));
const daysBefore = strip(w.days), wonBefore = JSON.stringify(w.duels.won);
const pBefore = R.player(w, '2026-12-02'), qBefore = ['2026-11-20', '2026-11-29', '2026-12-01'].map(k => R.questStatus(w, k).map(x => x.done).join());
ok(R.ensureOp(w, '2026-12-02') === true && w.op.v === 4, 'the upgrade runs once');
ok(R.ensureOp(w, '2026-12-03') === false, 'and never again');
ok(JSON.parse(daysBefore).every(([k, d]) => { const n = Object.assign({}, w.days[k]); delete n.tg; return JSON.stringify(n) === JSON.stringify(d); }) && JSON.stringify(w.duels.won) === wonBefore, 'no logged day and no beaten boss is touched (empty gap days may be added, as every open does)');
const pAfter = R.player(w, '2026-12-02');
ok(pAfter.xp === pBefore.xp && pAfter.level === pBefore.level, 'XP and level unchanged by the upgrade: ' + pBefore.xp + ' → ' + pAfter.xp);
ok(['2026-11-20', '2026-11-29', '2026-12-01'].map(k => R.questStatus(w, k).map(x => x.done).join()).join('|') === qBefore.join('|'), 'past days keep their ticks');
ok(R.dayRules(w, '2026-12-02').protein === 150 && R.dayRules(w, '2026-12-01').protein === 140, 'new targets from today, old ones kept for yesterday');
const wb = R.opBank(w, '2026-12-02');
ok(wb.from === '2026-12-02' && wb.banked === 0 && wb.fromKg === 84.7 && wb.need === 36190, 'bank restarts at 0 from the latest weigh-in: ' + wb.need);
ok(wb.perDay >= 900 && wb.perDay <= 1700, 'what each diet day owes is realistic: ' + wb.perDay);
const ws = w.duels.op.sched, wd = Object.keys(ws).map(i => ws[i]);
ok(Object.keys(ws).length === 83 - 45, 'every boss not beaten is back, escaped or upcoming');
ok(!wd.some(d => d >= '2026-12-08' && d <= '2026-12-13') && wd.every(d => d >= '2026-12-02' && d <= '2026-12-31'), 'none in Iceland, all by 31 Dec');
const firstI = +Object.keys(ws).find(i => ws[i] === '2026-12-02');
ok(R.duelStatus(w, firstI, '2026-12-20') === 'active', 'a boss waits instead of escaping');
ok(R.duelStatus(w, firstI, '2027-01-01') === 'escaped', 'until the year ends');
ok(R.defeatDuel(w, firstI, '2026-12-20') && w.duels.won[firstI] === '2026-12-20', 'a waiting boss can still be beaten');
const it = R.duelInfo(firstI + 1, w).taskText; ok(it && it.length < 80 && !/Then /.test(it), 'Ice-level challenge: ' + it);

// his phone may still hold OPERATION 79.9 (version 1): the V25 upgrade never ran, because the app only started a season
const v = fresh();
v.days['2026-11-13'] = Object.assign(R.emptyDay(), { weight: 86.5 });
R.ensureOp(v, '2026-11-13');
v.op = { v: 1, at: '2026-11-13' }; v.targets.protein = 150; v.tdee.footballPerHour = 670; v.targets.stepsDay = [13000, 13000, 13000, 15000, 15000, 10000, 13000];
v.duels.op.easy = false; v.duels.op.ice = false; v.duels.op.hard = { 50: 1, 51: 1 }; ['2026-12-09','2026-12-10','2026-12-11','2026-12-12','2026-12-13'].forEach(k => { v.overrides[k] = 'rest'; });
for (let i = 0; i < 30; i++) v.duels.won[i] = R.addDays('2026-10-08', i);
['2026-11-14','2026-11-20','2026-11-27','2026-11-30'].forEach((k, n) => { v.days[k] = Object.assign(R.emptyDay(), { weight: 86.1 - n * 0.4, steps: 13000 }); v.days[k].foods.push({ id: 'x' + n, name: 'meal', cal: 1400, p: 152, c: 90, f: 40, fib: 26, meal: 'lunch' }); });
R.freezeDays(v, '2026-12-02');   // what every open did on his phone
const vx = R.player(v, '2026-12-02').xp;
ok(R.ensureOp(v, '2026-12-02') === true && v.op.v === 4, 'OPERATION 79.9 upgrades straight to the latest season');
ok(R.player(v, '2026-12-02').xp === vx, 'XP unchanged from 79.9: ' + vx);
ok(Object.keys(v.duels.op.hard).length === 0 && v.duels.op.ice === true, 'the harder returns are gone');
ok(v.overrides['2026-12-08'] === 'rest' && v.targets.protein === 150 && v.tdee.footballPerHour === 700, 'new targets, Iceland from 8 Dec');
ok(v.op.bank.kg === 84.9 && v.op.bank.need === Math.round((84.9 - 80) * 7700), 'bank from his last weigh-in: ' + v.op.bank.kg);

// ── the final push of 5 Dec (version 4), from Agent: Ice (version 3) as his phone has it today ──
const x = fresh();
x.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
R.ensureOp(x, '2026-12-02'); x.op.v = 3; x.targets.protein = 170; x.tdee.inclinePerMin = 7; x.targets.stepsDay = [13000, 13000, 10000, 18000, 18000, 10000, 13000]; x.week.pattern = ['gym','gym','football','rest','rest','football','gym'];
for (let i = 0; i < 50; i++) x.duels.won[i] = '2026-11-20';
x.days['2026-12-03'] = Object.assign(R.emptyDay(), { steps: 18000 });
x.days['2026-12-03'].foods.push({ id: 'a1', name: 'chicken rice', cal: 1440, p: 172, c: 110, f: 38, fib: 26, meal: 'lunch' });
x.days['2026-12-04'] = Object.assign(R.emptyDay(), { steps: 13000, weight: 83.1 });
x.days['2026-12-04'].foods.push({ id: 'a2', name: 'chicken', cal: 1430, p: 171, c: 100, f: 40, fib: 25, meal: 'dinner' });
x.days['2026-12-04'].activities.push({ id: 'g1', type: 'gym', lvl: 'moderate', min: 60 }, { id: 'i1', type: 'incline', min: 30 });
R.freezeDays(x, '2026-12-05');
x.days['2026-12-05'] = Object.assign(R.emptyDay(), { weight: 82.8 });   // this morning's weigh-in, already on his phone
const NEWLV = Object.assign({}, R.GYM_LEVELS); Object.assign(R.GYM_LEVELS, { light: 180, moderate: 240, high: 300 });   // the rates his phone ran on before today
const xs = JSON.stringify(x.duels.op.sched), xh = JSON.stringify(x.heroes.op), xw = JSON.stringify(x.duels.won);
const xp0 = R.player(x, '2026-12-05'), xq0 = ['2026-12-03', '2026-12-04'].map(k => R.questStatus(x, k).map(q => q.done).join()).join('|'), xd0 = R.deficit(x, x.days['2026-12-04']);
Object.assign(R.GYM_LEVELS, NEWLV);
ok(R.ensureOp(x, '2026-12-05') === true && x.op.v === 4 && R.ensureOp(x, '2026-12-06') === false, '5 Dec plan applies once');
{ const p1 = R.player(x, '2026-12-05'); ok(p1.xp === xp0.xp && p1.level === xp0.level, 'XP and level unchanged: ' + xp0.xp + ' → ' + p1.xp + ' L' + xp0.level + '→' + p1.level); }
ok(['2026-12-03', '2026-12-04'].map(k => R.questStatus(x, k).map(q => q.done).join()).join('|') === xq0, 'past ticks unchanged');
ok(R.deficit(x, x.days['2026-12-04']) === xd0, 'a past gym day keeps the burn it was judged by: ' + xd0);
ok(x.days['2026-12-04'].activities[0].kc === 240 && x.days['2026-12-04'].activities[1].kc === 210, 'old rates stamped on past activities');
ok(JSON.stringify(x.duels.op.sched) === xs && JSON.stringify(x.heroes.op) === xh && JSON.stringify(x.duels.won) === xw, 'bosses, their days and the heroes are left exactly as they were');
const xb = R.opBank(x, '2026-12-05');
ok(xb.from === '2026-12-05' && xb.fromKg === 82.8 && xb.need === 21560 && xb.banked === 0, 'bank restarts at 0 from 82.8kg: 21,560');
ok(xb.perDay === 990 && xb.perDay2 === 1035, 'about 990 a day for 80.0, 1,035 for 79.9: ' + xb.perDay + ' / ' + xb.perDay2);
ok(xb.iceLeft === 6 && xb.footLeft === 1 && xb.xmasLeft === 1 && xb.normalLeft === 18 && xb.planned === 3700, 'Iceland 6×400, football 1,600, Christmas +300, 18 normal days');
ok(xb.weekPlan >= 7600 && xb.weekPlan <= 7800, 'a planned week banks 7,600–7,800: ' + xb.weekPlan);
ok(x.targets.protein === 150 && R.dayRules(x, '2026-12-04').protein === 170 && x.tdee.inclinePerMin === 10, '150g protein from today; 170 kept for yesterday');
ok(R.dayType(x, '2026-12-05') === 'rest' && R.stepsTarget(x, '2026-12-05') === 16000 && R.plannedDeficit(x, '2026-12-05') === 1010, 'Sat 5 Dec is a rest day: 16k steps, ~1,010');
ok(R.dayType(x, '2026-12-06') === 'gym' && R.stepsTarget(x, '2026-12-06') === 4000 && R.opWalkNeed(x, '2026-12-06') === 25 && R.plannedDeficit(x, '2026-12-06') === 1040, 'gym day: 4k steps + 25 min incline, ~1,040');
ok(R.dayType(x, '2026-12-18') === 'football' && R.plannedDeficit(x, '2026-12-18') === 1600 && R.stepsTarget(x, '2026-12-18') === 10000, 'football Friday ~1,600');
ok(R.opCap('2026-12-09') === 1900 && R.opCap('2026-12-25') === 2200, 'Iceland ≤1,900, Christmas ≤2,200');
// catch-up rules
x.days['2026-12-20'] = Object.assign(R.emptyDay(), { weight: 81.5 });
let bo = R.opBoost(x, '2026-12-21');
ok(bo && bo.state === 'amber' && bo.walk === 0 && R.stepsTarget(x, '2026-12-21') === 6000 && R.opWalkNeed(x, '2026-12-21') === 25, 'amber: +2k steps a day');
x.days['2026-12-20'].weight = 81.8; bo = R.opBoost(x, '2026-12-23');
ok(bo && bo.state === 'red' && R.stepsTarget(x, '2026-12-23') === 18000 && R.opWalkNeed(x, '2026-12-22') === 45 && /20 min incline/.test(R.opQuests(x, '2026-12-23').find(q => q.id === 'training').label), 'red: +2k steps and +20 min incline every day');
x.days['2026-12-22'] = Object.assign(x.days['2026-12-22'] || R.emptyDay(), { weight: 80.9 });
ok(R.opBoost(x, '2026-12-23') === null, 'back on the line: the rule switches off');
x.days['2026-12-20'].weight = 81.2; ok(R.opBoost(x, '2026-12-21') === null && R.opTracker(x, '2026-12-20').state === 'green', 'green at or under the line');
x.days['2026-12-14'] = Object.assign(R.emptyDay(), { weight: 82.5 });
ok(R.opTracker(x, '2026-12-14').state === 'hold' && /82\.3–82\.6/.test(R.opTracker(x, '2026-12-14').note), 'holiday salt on 14 Dec is held, not red');
// missed day: +5k
x.days['2026-12-15'] = Object.assign(R.emptyDay(), { steps: 4000 });
x.days['2026-12-15'].foods.push({ id: 'm1', name: 'big dinner', cal: 2600, p: 150, c: 300, f: 90, fib: 20, meal: 'dinner' });
ok(R.opMissed(x, '2026-12-16') && R.stepsTarget(x, '2026-12-16') === 21000, 'a missed day puts +5k on the next day');
// breakfast quest: 30g+ protein, no yogurt
x.days['2026-12-06'] = Object.assign(R.emptyDay(), {}); x.days['2026-12-06'].foods.push({ id: 'b1', name: 'whey isolate shake', cal: 180, p: 40, c: 3, f: 1, fib: 0, meal: 'breakfast' });
ok(R.opQuests(x, '2026-12-06').find(q => q.id === 'bowl').done === true, 'protein breakfast: 30g+ ticks it');
ok(R.opQuests(x, '2026-12-06').find(q => q.id === 'bowl').label === 'Eaten' && R.OP_QUESTS.find(q => q.id === 'bowl').name === 'Protein breakfast', 'renamed to Protein breakfast');
// gym-day alternative: no incline, ~11k steps
x.days['2026-12-07'] = Object.assign(R.emptyDay(), { steps: 11200 }); x.days['2026-12-07'].activities.push({ id: 'g2', type: 'gym', lvl: 'moderate', min: 60 });
ok(R.opQuests(x, '2026-12-07').find(q => q.id === 'training').done === true, 'gym without incline counts with ~11k steps');
// rest-day alternative: 12k + 15 min incline
x.days['2026-12-17'] = Object.assign(R.emptyDay(), { steps: 12100 }); x.days['2026-12-17'].activities.push({ id: 'i2', type: 'incline', min: 15 });
ok(R.opQuests(x, '2026-12-17').find(q => q.id === 'steps').done === true, 'rest day: 12k + 15 min incline counts');
// debloat and limits
ok(R.opDebloat('2026-12-06').day === '2026-12-08' && R.opDebloat('2026-12-07').tonight && R.opDebloat('2026-12-30').tonight && !R.opDebloat('2026-12-10'), 'debloat the 3 days before each weigh-in');
ok(R.opLimits({ foods: [{ name: 'KFC zinger', cal: 600 }, { name: 'Parotta', cal: 250 }, { name: 'Parotta', cal: 250 }, { name: 'chicken biryani', cal: 700 }] }).length === 3, 'limit list warns: takeaway, biryani, parotta ×2');
ok(R.opMotive('2026-12-05').indexOf('82.8') >= 0 && /Christmas Day/.test(R.opMotive('2026-12-25')) && R.OP_MOTIVE.length === 34, 'a daily line for every day, matching the new calendar');
const rl2 = R.normalize(JSON.parse(JSON.stringify(x)));
ok(rl2.op.v === 4 && rl2.op.bank.need === 21560 && rl2.days['2026-12-04'].activities.every(a => a.kc > 0), 'the upgrade survives a save and reload, with past burn kept');
console.log('Operation tests: ' + (n - bad) + '/' + n + ' passed'); process.exit(bad ? 1 : 0);
