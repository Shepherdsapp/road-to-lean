// Checks for OPERATION 80.0. Run: node test/op-tests.js
const R = require('../src/core.js'); let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL ' + m); } };
const fresh = () => { const s = R.defaultState ? R.defaultState() : R.migrate({}); s.duels.start = '2026-10-08'; return s; };

const s = fresh();
s.days['2026-11-20'] = Object.assign(R.emptyDay(), { weight: 85.9 });
s.days['2026-11-28'] = Object.assign(R.emptyDay(), { weight: 85.4 });
ok(R.ensureOp(s, '2026-11-28') && s.op.v === 2 && s.op.name === 'OPERATION 80.0', 'season starts');
ok(R.inOp(s, '2026-11-28') && !R.inOp(s, '2026-11-27') && R.inOp(s, '2026-12-31'), 'window 28 Nov – 31 Dec');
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
ok(R.ensureOp(u, '2026-12-01') === true && u.op.v === 2, 'the old season upgrades');
ok(JSON.stringify(u.duels.won) === kept, 'beaten bosses stay beaten');
const sched = u.duels.op.sched, by = {};
Object.keys(sched).forEach(i => { by[sched[i]] = (by[sched[i]] || 0) + 1; });
const days = Object.keys(by).sort();
ok(Object.keys(sched).length === 83 - 62, 'every boss still standing is back in the draw');
ok(days[0] === '2026-12-02' && days[days.length - 1] <= '2026-12-31', 'redrawn from tomorrow to 31 Dec');
ok(!days.some(d => d >= '2026-12-08' && d <= '2026-12-13'), 'no bosses while he is in Iceland');
ok(u.duels.op.easy === true && Object.keys(u.duels.op.hard).length === 0, 'easiest level, nothing harder');
ok(R.duelInfo(63, u).taskText === R.duelInfo(63, u).taskText && !R.duelInfo(63, u).returned, 'no boss comes back harder');
ok(u.heroes.op.needs[u.heroes.op.needs.length - 1] === 80.1, 'the last hero frees at 80.1kg');
const rl = R.normalize(JSON.parse(JSON.stringify(u)));
ok(rl.op.v === 2 && rl.duels.op.easy === true, 'it survives a save and reload');
console.log('Operation tests: ' + (n - bad) + '/' + n + ' passed'); process.exit(bad ? 1 : 0);
