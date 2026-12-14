// Performance das Etapas: contagens, percentuais e médias.
import fs from 'node:fs'; import vm from 'node:vm'; import assert from 'node:assert/strict';
const h = fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const cut = (a, b) => h.slice(h.indexOf(a), h.indexOf(b));
const src = [cut('// Número no formato brasileiro','// Default blind structure'), cut('// Add-on só entra em jogo','// ── LOGO (vetorial)'), cut('// PERF-START','// PERF-END')].join('\n');
const ctx = { DB:{players:[]}, ACTIVE_SEASON:'2026', DATA_SEASON:'2026', console }; vm.createContext(ctx);
vm.runInContext(src+';this.f={perfStageRow,perfRows,perfSummary,perfTiers,perfPlayers,perfSegments,perfSuggest}', ctx);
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
// faixas de preço
const b2 = mk('7','2026-03-24','nlholdem',10,[{uid:'u0',addon:true}],{buyin:'R$ 200 (20k)'});
const r2 = ctx.f.perfRows([b2,a,a],'2026');
const tiers = ctx.f.perfTiers(r2,'buyin'); assert.equal(tiers.length,2); assert.equal(tiers[0].value,100); assert.equal(tiers[0].sum.k,2); assert.equal(tiers[1].value,200); assert.equal(tiers[1].sum.k,1);
assert.equal(ctx.f.perfTiers(r2,'rd').length,1);
// perfil dos jogadores
const sa = mk('10','2026-04-07','nlholdem',4,[{uid:'u0',rs:1},{uid:'u1'}]);
const sb = mk('11','2026-04-21','knockout',4,[{uid:'u0',addon:2},{uid:'u2',rs:1,rd:1}],{addon:'R$ 50 (20k)',inscriptions:['u0','u2']});
const sc = mk('12','2026-05-05','nlholdem',2,[{uid:'u0'}]);
const pls = ctx.f.perfPlayers([sa,sb,sc],'2026'); assert.equal(pls.length,4);
const u0 = pls.find(q=>q.uid==='u0'); assert.equal(u0.nlh.n,2); assert.equal(u0.pko.n,1); assert.equal(u0.nlh.spent,100+100+100); assert.equal(u0.pko.spent,100+2*50); assert.equal(u0.pko.ad,1); assert.equal(u0.nlh.rb,1);
const G = ctx.f.perfSegments(pls); assert.equal(G.total,4);
assert.equal(G.seg.both.k,2); assert.equal(G.seg.nlh.k,2); assert.equal(G.seg.pko.k,0);   // u0 e u2 jogam os dois; u1,u3 só NLH
assert.equal(G.seg.both.moreNlh,0); assert.equal(G.seg.both.morePko,2); assert.equal(G.seg.both.same,0);
assert.equal(G.hist.reduce((a,b)=>a+b,0),4);
assert.equal(ctx.f.perfSegments([]).total,0);
// sugestões automáticas
const mkN = (i,type,n,over={},recs=[]) => mk(String(100+i),'2026-06-'+String(1+i).padStart(2,'0'),type,n,recs.length?recs:[{uid:'u0'}],over);
const nl = [20,20,20,20,20,10,10,10].map((n,i)=>mkN(i,'nlholdem',n));             // queda de participação
const pk = [8,8,8,8,8,16,16,16].map((n,i)=>mkN(i+10,'knockout',n));               // alta
const R1 = ctx.f.perfRows([...nl,...pk],'2026');
const sg = ctx.f.perfSuggest(R1,[]);
assert.ok(sg.nlh.some(x=>x.title==='Participação em queda'&&x.lvl==='warn'));
assert.ok(sg.pko.some(x=>x.title==='Participação em alta'&&x.lvl==='ok'));
assert.ok(sg.nlh.some(x=>x.title==='Add-on com pouca adesão'));                    // só u0 com add-on? (recs sem add-on => 0%)
assert.ok(sg.nlh[0].lvl==='warn');                                               // alertas primeiro
// poucos dados
const few = ctx.f.perfSuggest(ctx.f.perfRows([nl[0],nl[1]],'2026'),[]); assert.equal(few.nlh.length,1); assert.equal(few.nlh[0].lvl,'info'); assert.equal(few.pko.length,0);
// vazio não quebra
const emp = ctx.f.perfSuggest([],[]); assert.equal(emp.nlh.length+emp.pko.length+emp.geral.length,0);
// sensibilidade a preço: buy-in 100 com 20 jogadores, buy-in 200 com 10
const pa = [0,1,2].map(i=>mkN(20+i,'nlholdem',20)), pb = [0,1,2].map(i=>mkN(30+i,'nlholdem',10,{buyin:'R$ 200 (20k)'}));
const sp = ctx.f.perfSuggest(ctx.f.perfRows([...pa,...pb],'2026'),[]);
assert.ok(sp.nlh.some(x=>x.title==='Sensível ao valor do buy-in'&&/menos/.test(x.text)));
// jogadores: muitos só NLH => sugestão no PKO; muitas pessoas de 1 etapa => geral
const mkP = (uid,nn,pp)=>({uid,nlh:{n:nn,spent:100*nn,rb:0,ad:0},pko:{n:pp,spent:100*pp,rb:0,ad:0}});
const pls2 = [...Array.from({length:6},(_,i)=>mkP('a'+i,1,0)),mkP('b',3,2),mkP('c',2,2),mkP('d',1,1),mkP('e',4,4)];
const sp2 = ctx.f.perfSuggest(ctx.f.perfRows([...pa,...pk],'2026'),pls2);
assert.ok(sp2.pko.some(x=>x.title==='Muitos jogadores só jogam NLH')); assert.ok(sp2.geral.some(x=>x.title==='Muita gente joga só uma vez'));
for(const g of Object.values(sp2)) for(const x of g){ assert.ok(x.title&&x.text&&!/NaN|undefined|Infinity/.test(x.text)); }
console.log('perf ok');
