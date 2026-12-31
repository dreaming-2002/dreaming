// 보고서(A4) 점검: 월간은 달마다 칸(01~08) 자리가 같고 한 장, 준 사람 이름이 빠지지 않는지. 연간은 두 장, 적금=저축, 특이사항·평균.
// 이름·금액은 모두 지어낸 것. 실행: node tests/report.js
const path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
let bad = 0;
const is = (n, a, b) => { const x = JSON.stringify(a), y = JSON.stringify(b); if (x === y) console.log('✓', n); else { bad++; console.log('✗', n, '\n   나온 값:', x, '\n   맞는 값:', y); } };
const P = n => String(n).padStart(2, '0');
const NM = ['이모할머니', '고모', '큰아버지', '작은아버지', '이모', '고모할머니', '외숙모', '큰이모', '작은고모', '이모부', '당숙', '사촌오빠', '사촌언니', '큰고모', '막내이모', '외당숙'];
const YMS = ['2026-12', ...Array.from({ length: 12 }, (_, i) => '2027-' + P(i + 1)), '2028-01'];

function base() {
  const d = {
    fk1: { nm: '예시카드', g: 'card', co: 'kb', st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }] },
    fs1: { nm: '예시적금', kd: 'sv', g: 'ins', st: '2026-12', en: '', h: [{ f: '2026-12', d: 10, a: 100000 }] },
    fl1: { nm: '예시대출', kd: 'ln', g: 'ins', st: '2026-12', en: '', h: [{ f: '2026-12', d: 15, a: 300000 }] },
  };
  YMS.forEach((ym, i) => {
    d['tw' + i] = { type: 'in', amt: 3000000, cat: '급여', to: '아빠', shop: '예시회사', date: ym + '-20', memo: '' };
    ['식비', '교통·차량', '의료', '생활·쇼핑'].forEach((c, k) => { d['tx' + i + k] = { type: 'out', amt: 200000 + k * 10000, cat: c, shop: '예시가게' + k, date: ym + '-0' + (k + 2), memo: '', card: true, cn: 'kb' }; });
  });
  return d;
}
const gifts = (d, ym, n) => { for (let i = 0; i < n; i++) ['엄마', '큰딸', '작은딸'].forEach((to, k) => { if (k || i < 3) d['tg' + i + k] = { type: 'in', amt: 20000 + i * 5000 + k * 10000, cat: '용돈', to, rel: '외가 기타', shop: NM[i], date: ym + '-' + P(1 + i), memo: '' }; }); return d; };

(async () => {
  const b = await chromium.launch();
  const open = async (data, now) => {
    const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
    p.on('pageerror', e => { bad++; console.log('✗ 오류', e.message); });
    await p.clock.setFixedTime(new Date(now + 'T03:00:00Z'));
    await p.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await p.addInitScript({ path: path.join(ROOT, 'stub.js') });
    await p.addInitScript(d => { const H = 'households/main/data/'; for (const k in __S) if (k.startsWith(H)) delete __S[k]; for (const k in d) __S[H + k] = d[k]; }, data);
    await p.goto('file://' + path.join(ROOT, 'index.html'));
    await p.waitForFunction(() => document.querySelector('section.on')); await p.waitForTimeout(400);
    return p;
  };
  const show = (p, mode, ym) => p.evaluate(([m, y]) => { rpOpen(m); rpYm = y; rpDraw(); }, [mode, ym]);
  const pages = async p => ((await p.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  // 월간
  let first = null;
  for (const [n, ym, now, g] of [['첫 달', '2026-12', '2027-01-20', 0], ['선물 3명', '2027-06', '2027-07-20', 3], ['선물 10명', '2028-01', '2028-02-20', 10], ['선물 16명', '2027-06', '2027-07-20', 16]]) {
    const p = await open(gifts(base(), ym, g), now); await show(p, 'm', ym);
    const r = await p.evaluate(() => {
      dispatchEvent(new Event('beforeprint'));
      const pg = document.querySelector('#rpt-pg'), B = e => e.getBoundingClientRect(), t = B(pg).top;
      const o = { y: [...pg.querySelectorAll('.slot')].map(e => Math.round(B(e).top - t)), no: [...pg.querySelectorAll('.ms h3 i')].map(e => e.textContent).join(' '),
        over: [...pg.querySelectorAll('.slot')].filter(s => [...s.querySelectorAll('tr,li,.mnote')].some(e => B(e).bottom > B(s).bottom + 1)).length, tx: document.querySelector('#rptw').textContent, sv: /저축 \(적금\)/.test(pg.textContent) };
      dispatchEvent(new Event('afterprint')); return o;
    });
    first = first || r.y;
    is(`월간 ${n}: 칸 자리가 첫 달과 같음`, r.y, first);
    is(`월간 ${n}: 01~08 모두`, r.no, '01 02 03 04 05 06 07 08');
    is(`월간 ${n}: 잘린 줄 없음`, r.over, 0);
    is(`월간 ${n}: 준 사람 이름 모두`, NM.slice(0, g).filter(x => !r.tx.includes(x)), []);
    is(`월간 ${n}: 적금은 저축`, r.sv, true);
    is(`월간 ${n}: 쪽수`, await pages(p), g > 10 ? 2 : 1);
    is(`월간 ${n}: 인쇄 뒤 화면 되돌림`, await p.evaluate(() => [document.querySelectorAll('.slot,.p2').length, document.querySelector('#rpt-pg').className]), [0, 'rpt-pg mo']);
    await p.close();
  }
  // 연간: 차 구입 한 건이 평균을 흔들지 않음, 할부는 한 건, 메모 = 이유
  const d = gifts(base(), '2027-05', 10);
  d.mcar = { ym: '2027-09', d: 14, nm: '자동차 구입', a: 20000000, cat: '교통·차량', memo: '오래된 차를 바꿈' };
  d.mbd = { ym: '2027-07', d: 25, nm: '어머니 생신', a: 150000, cat: '경조사', memo: '' };
  for (let i = 0; i < 6; i++) d['tf' + i] = { type: 'out', amt: 300000, cat: '가전·가구', shop: '예시전자', date: '2027-' + P(4 + i) + '-19', memo: (i + 1) + '/6회 할부 냉장고', card: true, cn: 'kb', hb: { g: 'tf', i: i + 1, n: 6, t: 1800000, d: '2027-04-19' } };
  for (const [n, now, avg] of [['끝난 해', '2028-01-20', 1260000], ['진행 중(10월)', '2027-10-05', Math.round((1260000 * 9 + 150000) / 9)]]) {
    const p = await open(d, now); await show(p, 'y', '2027-12');
    const r = await p.evaluate(() => ({ pg: [...document.querySelectorAll('.rpt-pg')].map(e => e.scrollHeight <= e.clientHeight + 1), big: [...document.querySelectorAll('.bg tr')].map(e => [...e.children].map(x => x.textContent).join('|')), t: document.querySelector('#rptw').textContent }));
    is(`연간 ${n}: 두 장에 맞음`, [r.pg, await pages(p)], [[true, true], 2]);
    is(`연간 ${n}: 특이사항`, r.big, ['4.19|예시전자 6개월 할부냉장고|1,800,000원', '9.14|자동차 구입오래된 차를 바꿈|20,000,000원']);
    is(`연간 ${n}: 평소에 없던 지출`, [r.t.includes('어머니 생신 15만'), r.t.includes('자동차 구입 2,000만')], [true, true]);
    is(`연간 ${n}: 평균`, (r.t.match(/한 달 평균 ([\d,]+)원/) || [])[1], (n === '끝난 해' ? Math.round((1260000 * 12 + 150000) / 12) : avg).toLocaleString('ko-KR'));
    is(`연간 ${n}: 준 사람 이름 모두`, NM.slice(0, 10).filter(x => !r.t.includes(x)), []);
    await p.close();
  }
  // 세부내역도 적금 = 저축, 직접 고른 분류는 그대로
  const p = await open(base(), '2027-07-20');
  is('세부내역: 적금', await p.evaluate(() => fxTx('2027-06').map(x => x.shop + ':' + x.cat).sort()), ['예시대출:대출', '예시적금:저축']);
  is('분류를 직접 고른 적금', await p.evaluate(() => fxCatS({ nm: '예시적금', kd: 'sv', cat: '교육' })), '교육');
  await b.close();
  console.log(bad ? `\n${bad}건 틀림` : '\n모두 맞음'); process.exit(bad ? 1 : 0);
})();
