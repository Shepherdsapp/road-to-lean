// Checks for OPERATION 80.0. Run: node test/op-tests.js
const R = require('../src/core.js'); let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
const fresh = () => { const s = R.defaultState ? R.defaultState() : R.migrate({}); s.duels.start = '2026-10-08'; return s; };

const s = fresh();
s.days['2026-11-20'] = Object.assign(R.emptyDay(), { weight: 85.9 });
s.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
ok(R.ensureOp(s, '2026-11-28') && s.op.v === 3 && s.op.name === 'OPERATION 80.0', 'season starts');
ok(R.inOp(s, '2026-11-13') && !R.inOp(s, '2026-11-12') && R.inOp(s, '2026-12-31') && R.opTracker(s, '2026-11-28').startKg === 85.4, 'judged from 13 Nov, tracked from 28 Nov');
ok(s.targets.protein === 170 && s.targets.calDay.every(c => c === 1450), 'targets: 1,450 kcal, 170g protein');
ok(s.tdee.footballPerHour === 700 && R.GYM_LEVELS.moderate + 30 * 7 === 450, 'gym session plus 30 min incline is 450');
ok(s.targets.stepsDay[3] === 18000 && s.targets.stepsDay[2] === 10000, 'rest days 18k, football days 10k');
ok(R.dayType(s, '2026-12-01') === 'football' && R.dayType(s, '2026-12-04') === 'football', 'football Tue and Fri');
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
s.days['2026-12-05'].weight = 83.9;
ok(R.opTracker(s, '2026-12-05').state === 'amber', 'amber 0.1–0.3 behind');
s.days['2026-12-31'] = Object.assign(R.emptyDay(), { weight: 80.1 });
ok(R.opFinish(s, '2026-12-31').done === false, '80.1 is not done');
s.days['2026-12-31'].weight = 80;
ok(R.opFinish(s, '2026-12-31').done === true, '80.0 is done');
const q = R.opQuests(s, '2026-12-02');
ok(q.length === 7 && /football days only/.test(q.filter(x => x.id === 'treat')[0].label), 'no treat on a Wednesday');
ok(!/football days only/.test(R.opQuests(s, '2026-12-01').filter(x => x.id === 'treat')[0].label), 'treat allowed on football day');
ok(R.opMotive('2026-11-28') !== R.opMotive('2026-11-29') && /Football/.test(R.opMotive('2026-12-01')), 'a line a day, lined up with the week');
ok(R.opVerse('2026-12-01').line === '' && /NIV/.test(R.opVerse('2026-12-01').url), 'verse is a reference plus the NIV link');

// replacing OPERATION 79.9 in place
const u = fresh();
u.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
R.ensureOp(u, '2026-11-13'); u.op.v = 1; u.duels.op.easy = false;        // as his phone has it
for (let i = 0; i < 62; i++) u.duels.won[i] = '2026-11-20';
const kept = JSON.stringify(u.duels.won);
ok(R.ensureOp(u, '2026-12-01') === true && u.op.v === 3, 'the old season upgrades');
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
ok(rl.op.v === 3 && rl.duels.op.easy === true && rl.duels.op.ice === true && rl.op.bank && rl.op.bank.need > 0, 'it survives a save and reload');

// Agent: Ice — from OPERATION 80.0 (v2) on his phone, today
const w = fresh();
w.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
R.ensureOp(w, '2026-11-28'); w.op.v = 2; delete w.op.bank; w.duels.op.ice = false; w.targets.protein = 150; Object.keys(w.days).forEach(k => delete w.days[k].tg);
for (let i = 0; i < 45; i++) w.duels.won[i] = '2026-11-20';
w.days['2026-12-01'] = Object.assign(R.emptyDay(), { weight: 84.7 });
w.days['2026-12-01'].foods.push({ id: 'f1', name: 'chicken', cal: 1500, p: 150, c: 100, f: 40, fib: 20, meal: 'lunch' });
const strip = days => JSON.stringify(Object.keys(days).sort().map(k => { const d = Object.assign({}, days[k]); delete d.tg; return [k, d]; }));
const daysBefore = strip(w.days), wonBefore = JSON.stringify(w.duels.won);
const pBefore = R.player(w, '2026-12-02'), qBefore = ['2026-11-20', '2026-11-29', '2026-12-01'].map(k => R.questStatus(w, k).map(x => x.done).join());
ok(R.ensureOp(w, '2026-12-02') === true && w.op.v === 3, 'Agent: Ice upgrade runs once');
ok(R.ensureOp(w, '2026-12-03') === false, 'and never again');
ok(JSON.parse(daysBefore).every(([k, d]) => { const n = Object.assign({}, w.days[k]); delete n.tg; return JSON.stringify(n) === JSON.stringify(d); }) && JSON.stringify(w.duels.won) === wonBefore, 'no logged day and no beaten boss is touched (empty gap days may be added, as every open does)');
const pAfter = R.player(w, '2026-12-02');
ok(pAfter.xp === pBefore.xp && pAfter.level === pBefore.level, 'XP and level unchanged by the upgrade: ' + pBefore.xp + ' → ' + pAfter.xp);
ok(['2026-11-20', '2026-11-29', '2026-12-01'].map(k => R.questStatus(w, k).map(x => x.done).join()).join('|') === qBefore.join('|'), 'past days keep their ticks');
ok(R.dayRules(w, '2026-12-02').protein === 170 && R.dayRules(w, '2026-12-01').protein === 150, 'new targets from today, old ones kept for yesterday');
const wb = R.opBank(w, '2026-12-02');
ok(wb.from === '2026-12-02' && wb.banked === 0 && wb.fromKg === 84.7 && wb.need === 36190, 'bank restarts at 0 from the latest weigh-in: ' + wb.need);
ok(wb.perDay >= 1200 && wb.perDay <= 1700, 'what each diet day owes is realistic: ' + wb.perDay);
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
ok(R.ensureOp(v, '2026-12-02') === true && v.op.v === 3, 'OPERATION 79.9 upgrades straight to Agent: Ice');
ok(R.player(v, '2026-12-02').xp === vx, 'XP unchanged from 79.9: ' + vx);
ok(Object.keys(v.duels.op.hard).length === 0 && v.duels.op.ice === true, 'the harder returns are gone');
ok(v.overrides['2026-12-08'] === 'rest' && v.targets.protein === 170 && v.tdee.footballPerHour === 700, 'new targets, Iceland from 8 Dec');
ok(v.op.bank.kg === 84.9 && v.op.bank.need === Math.round((84.9 - 80) * 7700), 'bank from his last weigh-in: ' + v.op.bank.kg);
console.log('Operation tests: ' + (n - bad) + '/' + n + ' passed'); process.exit(bad ? 1 : 0);
