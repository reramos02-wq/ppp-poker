// Performance das Etapas: contagens, percentuais e médias.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const h = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const cut = (a, b) => h.slice(h.indexOf(a), h.indexOf(b));
const src = [cut('// Número no formato brasileiro','// Default blind structure'), cut('// Add-on só entra em jogo','// ── LOGO (vetorial)'), cut('// PERF-START','// PERF-END')].join('\n');
const ctx = { DB:{players:[]}, ACTIVE_SEASON:'2026', DATA_SEASON:'2026', console }; vm.createContext(ctx);
vm.runInContext(src+';this.f={perfStageRow,perfRows,perfSummary,perfTiers}', ctx);
const mk = (id,date,type,n,recs,over={}) => ({id,name:'Etapa '+id,date,type,status:'finished',season:'2026',buyin:'R$ 100 (20k)',rebuy:'R$ 100 (20k) / R$ 180 (40k)',addon:'R$ 50 (20k)',inscriptions:Array.from({length:n},(_,i)=>'u'+i),buyinData:recs,...over});
const a = mk('1','2026-01-13','nlholdem',10,[{uid:'u0',rs:2,rd:1,addon:true},{uid:'u1',rs:1},{uid:'u2',addon:true}]);
const r = ctx.f.perfStageRow(a);
assert.equal(r.n,10); assert.equal(r.rs,3); assert.equal(r.rd,1); assert.equal(r.ad,2); assert.equal(r.adP,2); assert.equal(r.rbP,2);
assert.equal(r.total, 1000+300+180+100); assert.equal(r.rsPct,30); assert.equal(r.adPct,20); assert.equal(r.ticket,158);
const b = mk('2','2026-01-27','knockout',20,[{uid:'u0',rs:1,addon:3}]);
const c = mk('3','2026-02-10','nlholdem',8,[]);                       // sem lançamento: fora
const d = mk('4','2026-02-24','nlholdem',8,[{uid:'u0'}],{status:'cancelled'}); // cancelada: fora
const e = mk('5','2025-02-24','nlholdem',8,[{uid:'u0'}],{season:'2025'});             // outra temporada: fora
const rows = ctx.f.perfRows([b,a,c,d,e],'2026'); assert.equal(rows.length,2); assert.equal(rows[0].name,'Etapa 1');
const S = ctx.f.perfSummary(rows);
assert.equal(S.k,2); assert.equal(S.avgN,15); assert.equal(S.N,30); assert.equal(S.rs,4); assert.equal(S.ad,5);
assert.equal(S.T, r.total + ctx.f.perfStageRow(b).total); assert.ok(Math.abs(S.avgTotal-S.T/2)<1e-9);
assert.equal(S.best.name,'Etapa 2'); assert.equal(S.adP,3); assert.ok(isFinite(S.adPct) && isFinite(S.extraShare));
const z = ctx.f.perfSummary([]); assert.equal(z.k,0); assert.ok(!Object.values(z).some(v=>typeof v==='number' && !isFinite(v)));
// comparecimento (resultado lançado) e faixas de preço
const a2 = mk('6','2026-03-10','nlholdem',10,[{uid:'u0',rs:1}],{results:Array.from({length:8},(_,i)=>({playerId:'u'+i,position:i+1}))});
const b2 = mk('7','2026-03-24','nlholdem',10,[{uid:'u0',addon:true}],{buyin:'R$ 200 (20k)',results:Array.from({length:10},(_,i)=>({playerId:'u'+i,position:i+1}))});
const r2 = ctx.f.perfRows([a2,b2,a],'2026'); const S2 = ctx.f.perfSummary(r2);
assert.equal(S2.attK,2); assert.equal(S2.attN,20); assert.equal(S2.attPlayed,18); assert.equal(Math.round(S2.attPct),90);
assert.equal(ctx.f.perfSummary(ctx.f.perfRows([a],'2026')).attPct,null);
const tiers = ctx.f.perfTiers(r2,'buyin'); assert.equal(tiers.length,2); assert.equal(tiers[0].value,100); assert.equal(tiers[0].sum.k,2); assert.equal(tiers[1].value,200); assert.equal(tiers[1].sum.k,1);
assert.equal(ctx.f.perfTiers(r2,'rd').length,1);
console.log('perf ok');
