// Feed de calendário (assinatura .ics) das etapas do PPP Poker.
// Lê só a coleção pública `publicCalendar` (nome, tipo, local, data e horário) — nada de jogadores ou financeiro.
const PROJECT = 'pppoker-c5f0d';
const TYPE_SHORT = { knockout: 'PKO', nlholdem: 'NLH' };
const TYPE = { knockout: 'Progressive Knockout (PKO)', nlholdem: "NL Hold'em" };

const esc = t => String(t == null ? '' : t).replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = l => { let out = '', cur = '', n = 0; for (const ch of l) { const b = Buffer.byteLength(ch); if (n + b > 74) { out += cur + '\r\n '; cur = ''; n = 1; } cur += ch; n += b; } return out + cur; };
const pad = n => String(n).padStart(2, '0');

function buildIcs(events, now) {
  now = now || new Date();
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//PPP Poker//Etapas//PT-BR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'X-WR-CALNAME:PPP Poker', 'X-WR-TIMEZONE:America/Sao_Paulo', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', 'X-PUBLISHED-TTL:PT6H',
    'BEGIN:VTIMEZONE', 'TZID:America/Sao_Paulo', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:-0300', 'TZOFFSETTO:-0300', 'TZNAME:-03', 'END:STANDARD', 'END:VTIMEZONE'];
  events.filter(e => e && /^\d{4}-\d{2}-\d{2}$/.test(e.date || '') && e.id).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).forEach(e => {
    const d = e.date.replace(/-/g, '');
    L.push('BEGIN:VEVENT', 'UID:' + e.id + '@ppp-poker', 'DTSTAMP:' + stamp);
    const tm = /^(\d{1,2}):(\d{2})/.exec(e.time || '');
    if (tm) {
      const sh = +tm[1], sm = +tm[2], eh = sh + 6;
      const end = eh >= 24 ? 'T235900' : 'T' + pad(eh) + pad(sm) + '00';
      L.push('DTSTART;TZID=America/Sao_Paulo:' + d + 'T' + pad(sh) + pad(sm) + '00', 'DTEND;TZID=America/Sao_Paulo:' + d + end);
    } else {
      const nx = new Date(e.date + 'T12:00:00Z'); nx.setUTCDate(nx.getUTCDate() + 1);
      L.push('DTSTART;VALUE=DATE:' + d, 'DTEND;VALUE=DATE:' + nx.getUTCFullYear() + pad(nx.getUTCMonth() + 1) + pad(nx.getUTCDate()));
    }
    if (e.status === 'cancelled') L.push('STATUS:CANCELLED', 'SEQUENCE:1');
    L.push('SUMMARY:' + esc((e.status === 'cancelled' ? 'CANCELADA · ' : '') + '♠ PPP · ' + (e.name || 'Etapa') + (e.isFinal ? ' 🏆' : '') + (TYPE_SHORT[e.type] ? ' · ' + TYPE_SHORT[e.type] : '')));
    if (e.location) L.push('LOCATION:' + esc(e.location));
    L.push('DESCRIPTION:' + esc((TYPE[e.type] || '') + (e.isFinal ? ' · Mesa Final' : '')));
    L.push('END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.map(fold).join('\r\n') + '\r\n';
}

// Valor do Firestore REST -> JS
function fv(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fv);
  if ('mapValue' in v) { const o = {}; for (const k of Object.keys(v.mapValue.fields || {})) o[k] = fv(v.mapValue.fields[k]); return o; }
  return null;
}
function eventsFromDocs(json) {
  const out = [];
  (json.documents || []).forEach(d => { const ev = fv(d.fields && d.fields.events); if (Array.isArray(ev)) ev.forEach(e => e && out.push(e)); });
  return out;
}

async function handler(req, res) {
  try {
    const r = await fetch('https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/publicCalendar?pageSize=20');
    if (!r.ok) throw new Error('firestore ' + r.status);
    const ics = buildIcs(eventsFromDocs(await r.json()));
    res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
    res.setHeader('Content-Disposition', 'inline; filename="ppp-poker.ics"');
    res.setHeader('Cache-Control', 'public, s-maxage=120, stale-while-revalidate=300');
    res.status(200).send(ics);
  } catch (e) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).send('Calendário indisponível no momento');
  }
}
module.exports = handler;
module.exports.buildIcs = buildIcs;
module.exports.eventsFromDocs = eventsFromDocs;
