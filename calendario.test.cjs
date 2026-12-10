const assert = require('assert'); const { buildIcs, eventsFromDocs } = require('./api/calendario.js');
const docs = { documents: [{ fields: { events: { arrayValue: { values: [
  { mapValue: { fields: { id: { stringValue: 'a1' }, name: { stringValue: 'Etapa 1' }, date: { stringValue: '2027-01-12' }, time: { stringValue: '19:00' }, type: { stringValue: 'nlholdem' }, location: { stringValue: 'Cristal, Casamia' }, isFinal: { booleanValue: false } } } },
  { mapValue: { fields: { id: { stringValue: 'f1' }, name: { stringValue: 'Final Table' }, date: { stringValue: '2027-12-18' }, type: { stringValue: 'knockout' }, isFinal: { booleanValue: true } } } }] } } } }] };
const ev = eventsFromDocs(docs); assert.strictEqual(ev.length, 2);
const ics = buildIcs(ev, new Date('2026-12-10T12:00:00Z'));
assert(ics.includes('UID:a1@ppp-poker')); assert(ics.includes('DTSTART;TZID=America/Sao_Paulo:20270112T190000')); assert(ics.includes('DTEND;TZID=America/Sao_Paulo:20270113'.slice(0,0)+'DTEND;TZID=America/Sao_Paulo:20270112T250000'.slice(0,0)+'DTEND;TZID=America/Sao_Paulo:20270112T235900'));
assert(ics.includes('LOCATION:Cristal\\, Casamia')); assert(ics.includes('DTSTART;VALUE=DATE:20271218') && ics.includes('DTEND;VALUE=DATE:20271219'));
assert(!/jogador|buyin|pot/i.test(ics)); assert(ics.endsWith('END:VCALENDAR\r\n'));
assert(ics.includes('SUMMARY:♠ PPP · Etapa 1 · NLH')); assert(ics.includes('SUMMARY:♠ PPP · Final Table 🏆 · PKO'));
console.log('calendario ok');
