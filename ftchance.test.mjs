// Corrida pela mesa final: quem ainda alcança o top 9 e quanto precisa.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const h = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const cut = (a, b) => h.slice(h.indexOf(a), h.indexOf(b));
const ctx = { console }; vm.createContext(ctx);
vm.runInContext(cut('const POINTS_TABLE','// ── APP STATE') + cut('// FTCHANCE-START','// FTCHANCE-END') + ';this.f=ftChanceCalc', ctx);
const f = ctx.f;
const mk = tot => tot.map((t,i)=>({uid:'u'+i,total:t}));
// 12 jogadores; 9º=50, 10º=45, 11º=30, 12º=10
const r = mk([120,110,100,90,80,70,60,55,50,45,30,10]);
let d = f(r,1);
assert.equal(d.T9,50); assert.equal(d.chasing.length,2,'10º e 11º ainda alcançam (45+25, 30+25=55>=50); 12º: 35<50 não');
assert.equal(d.chasing[0].need,8,'9º (50) + 2 de participação - 45 + 1'); assert.equal(d.chasing[0].perStagePos,6,'8 pts = 6º lugar');
assert.equal(d.chasing[0].gap,5);
assert.equal(d.chasing[1].need,23); assert.equal(d.chasing[1].perStagePos,1,'23 pts só com 1º (25)');
assert.equal(d.inside.filter(x=>x.safe).length>0,true); assert.equal(d.inside[0].safe,true,'1º garantido (120 > 45+25)'); assert.equal(d.inside[8].safe,false,'9º ameaçado');
d=f(r,2); assert.equal(d.chasing.length,3,'com 2 etapas o 12º (10+50=60) também alcança'); assert.equal(d.chasing[0].need,10,'50+4-45+1');
assert.equal(f(mk([5,4,3,2,1]),1),null,'<=9 jogadores: sem corrida');
console.log('ftchance ok');
