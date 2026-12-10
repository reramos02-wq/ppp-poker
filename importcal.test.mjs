import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const h = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const ctx={}; vm.createContext(ctx);
vm.runInContext(h.slice(h.indexOf('// IMPORTCAL-START'),h.indexOf('// IMPORTCAL-END'))+';this.f=parseCalendarImport',ctx);
const r = ctx.f(`1  12/01 TER NLH
2  26/01 TER PKO
25 18/12 SÁB FINAL TABLE
31/02 NLH
15/03 
7/4/2027 pko 20:30
09/11 NLH PKO`, 2027, '19:00');
assert.equal(r[0].date,'2027-01-12'); assert.equal(r[0].type,'nlholdem'); assert.equal(r[0].time,'19:00'); assert.equal(r[0].name,'Etapa 1');
assert.equal(r[1].type,'knockout'); assert.equal(r[2].isFinal,true); assert.equal(r[2].name,'Final Table');
assert.equal(r[3].err,'data inválida'); assert.match(r[4].err,/formato/); assert.equal(r[5].time,'20:30'); assert.equal(r[5].date,'2027-04-07'); assert.equal(r[6].err,'formato ambíguo');
assert.equal(ctx.f('12/01 NLH',2027)[0].name,'Etapa 1'); assert.equal(ctx.f('12/01 NLH',2027)[0].num,null);
console.log('importcal ok');
