// 이어진 항목·저장 점검(11.91): 고정비 ↔ 가입현황 ↔ 대출·적금 ↔ 일정, 할부, 카드값처럼 서로 이어진 것을 화면의 입력창으로 저장해 보고 엉뚱한 곳이 바뀌지 않는지.
// 실제 Firebase에는 접속하지 않습니다(stub.js). 이름·금액은 모두 지어낸 것입니다. 실행: node tests/links.js
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => { if (!/hasPendingWrites|docChanges/.test(e.message)) errors.push(e.message); });
  page.on('dialog', d => d.accept());
  await page.clock.setFixedTime(new Date('2027-01-12T10:00:00+09:00'));
  await page.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.addInitScript({ path: path.join(ROOT, 'stub.js') });
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForFunction(() => typeof loaded !== 'undefined' && loaded, null, { timeout: 15000 });
  const { ok, bad } = await page.evaluate(async () => {
    const ok = [], bad = [], is = (name, a, b) => JSON.stringify(a) === JSON.stringify(b) ? ok.push(name) : bad.push(`${name}\n      기대: ${JSON.stringify(b)}\n      실제: ${JSON.stringify(a)}`);
    // 시계는 멈춰 있어도 새 항목 id는 서로 다르게
    const RD = Date, b0 = RD.now(); let tk = 0; window.Date = class extends RD { constructor(...a) { a.length ? super(...a) : super(b0); } static now() { return b0 + (++tk) * 37; } };
    // 입력창: 칸에 적기, 스위치, 저장(물어보면 한 번 더)
    const el = q => { const e = $(q); if (!e) throw new Error('칸 없음 ' + q); return e; };
    const put = (q, v) => { const e = el(q); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); };
    const sw = (q, v) => { const e = el(q); if (e.checked !== v) { e.checked = v; e.dispatchEvent(new Event('change', { bubbles: true })); } };
    const save = (n = 3) => { for (let i = 1; i <= n; i++) { el('#sv').click(); if (!$('#sheet').classList.contains('open')) return i; } closeSheet(); return 0; };
    const all = p => by(p).map(i => D[i]), id = (p, nm) => by(p).find(i => (D[i].nm || D[i].title) === nm), one = (p, nm) => D[id(p, nm)] || {};
    const fresh = o => { Object.keys(D).forEach(k => persist(k, null)); Object.entries(o || {}).forEach(([k, v]) => persist(k, v)); lmo = prs('2027-01-01'); };
    const fix = (nm, d, a, o) => ({ nm, g: 'ins', st: '2026-12', en: '', h: [{ f: '2026-12', d, a }], ...o });
    const vis = q => getComputedStyle(el(q).closest('label') || el(q)).display !== 'none' && !el(q).closest('.hide');

    // 은행 이름만 같은 대출·적금·예금은 서로 다른 것
    fresh(); setView('led');
    openSheet('fx'); put('#fkd', 'ln'); put('#fn', '예시은행 대출'); put('#fd', 25); put('#a', 610000); put('#fba', 12000000); put('#fz', '2028-06'); save();
    openSheet('fx'); put('#fkd', 'sv'); put('#fn', '예시은행 적금'); put('#fd', 10); put('#a', 300000); put('#fz', '2027-11'); is('같은 은행 적금을 넣을 때 안 물어봄', save(), 1);
    is('같은 은행 대출·적금은 따로', all('l').map(l => [l.k, l.nm, D[l.fx].nm]).sort(), [['loan', '예시은행 대출', '예시은행 대출'], ['save', '예시은행 적금', '예시은행 적금']]);
    is('대출 월 상환액은 그대로', curV(one('f', '예시은행 대출'), '2027-01').a, 610000);
    openSheet('ln'); el('#lnk [data-k=dep]').click(); put('#lnn', '예시은행 예금'); put('#lnp', 1000000); is('같은 은행 예금도 따로', [save(), all('l').length], [1, 3]);
    is('이름이 비슷하면 여전히 같은 것', [lnMatch('예시은행 대출 상환', 'ln') === id('l', '예시은행 대출'), lnMatch('예시은행 적금 납입', 'sv') === id('l', '예시은행 적금')], [true, true]);

    // 대출: 자동 계산이던 월 상환액이 저장만으로 굳지 않음, 원금균등은 지금 달 금액
    fresh({ l1: { k: 'loan', nm: '예시주택대출', b: 100000000, bd: '2027-01-05', r: 4, mt: '원리금균등', s: '2026-12-05', e: '2046-12-05', p: 100000000, d: 5, fx: 'f1' }, f1: fix('예시주택대출 상환', 5, 605980, { ls: 'l1', kd: 'ln' }) });
    openSheet('fx', 'f1'); save(); is('고정비를 저장만 하면 월 상환액은 자동 그대로', D.l1.pay || 0, 0);
    openSheet('fx', 'f1'); put('#a', 700000); save(); is('금액을 고치면 대출에도 반영', D.l1.pay, 700000);
    { const c = lnCalc({ k: 'loan', nm: '가', p: 60000000, b: 31000000, bd: '2027-01-05', r: 4.2, mt: '원금균등', s: '2022-01-05', e: '2032-01-05', d: 5 }, '2027-01-12'); is('원금균등 = 원금 + 지금 잔액의 이자', [Math.abs(c.pay - c.prin - c.intr) <= 1, c.prin, c.pay < 710000], [true, 500000, true]); }
    fresh({ l2: { k: 'save', nm: '예시적금', pay: 100000, s: '2026-12-01', e: '2027-12-01', tx: 'g', d: 1 } }); sgv = 'ln'; setView('sub');
    is('이율을 안 적은 적금엔 이자·비과세 글 없음', /이자|비과세/.test($('#lnl').textContent), false);

    // 일정: 오늘 것을 완료한 반복 일정은 다음 차례, 짧은 달의 갱신일, 말도 안 되는 주기
    fresh(); is('반복 일정 완료 → 다음 차례', [nextOcc({ type: 'repeat', start: '2026-10-12', unit: 'month', n: 1, done: {} }, '2027-01-12'), nextOcc({ type: 'repeat', start: '2026-10-12', unit: 'month', n: 1, done: { '2027-01-12': true } }, '2027-01-12')], ['2027-01-12', '2027-02-12']);
    { const i = subRv({ nm: '예시실비', cat: '보험', st: '2020-01-31', ins: { r: '갱신', ry: 1, rm: '2027-02' }, amt: 1000, pd: 5 }, ''); is('갱신일이 짧은 달이면 말일', D[i] && D[i].start, '2028-02-29'); }
    is('갱신 주기가 터무니없으면 일정 안 만듦', !!rvWant({ nm: '가', cat: '보험', st: '2020-01-31', ins: { r: '갱신', ry: 99999999 } }), false);

    // 일정에서 지운 만기 일정은 대출을 다시 저장해도 안 되살아남
    fresh({ l3: { k: 'loan', nm: '예시신용대출', b: 5000000, r: 5, s: '2026-12-01', e: '2027-12-01', d: 1, mt: '만기일시상환' } });
    openSheet('ln', 'l3'); sw('#lnev', true); save(); { const e = D.l3.ev; openSheet('sch', e); is('이어진 일정엔 "가입현황에도 등록"이 안 보임', vis('#sk'), false); el('#del').click(); if ($('#sheet').classList.contains('open')) el('#del').click(); is('일정을 지우면 대출의 연결도 비움', [!!D[e], !!D.l3.ev], [false, false]); }
    openSheet('ln', 'l3'); is('일정 연동은 꺼진 채', $('#lnev').checked, false); save(); is('다시 저장해도 일정이 안 생김', by('e').length, 0);
    { const o = {}; ['loan', 'save', 'dep', 'asset'].forEach(k => { openSheet('ln'); el(`#lnk [data-k=${k}]`).click(); o[k] = ['#lnev', '#lnfx'].map(vis); closeSheet(); }); is('예금·기타 자산엔 안 쓰는 스위치가 안 보임', o, { loan: [true, true], save: [true, true], dep: [true, false], asset: [false, false] }); }

    // 거래: '카드가 맞아요' 표시, 할부 한 건에서 바꾼 카드·사용처
    const hb = i => ({ type: 'out', amt: 10000, date: `2027-0${i}-03`, shop: '예시가전', cat: '가전·가구', card: true, cn: 'kb', hb: { g: 'tq', i, n: 3, t: 30000, d: '2027-01-03' } });
    const card = (nm, co) => ({ nm, g: 'card', co, st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }] });
    fresh({ f3: card('KB국민카드', 'kb'), f4: card('삼성카드', 'ss'), t9: { type: 'out', amt: 5000, date: '2027-01-10', shop: '예시마트', cat: '식비', card: true, cn: 'kb', bkNo: 1 }, tqh1: hb(1), tqh2: hb(2), tqh3: hb(3) });
    openSheet('led', 't9'); put('#m', '메모'); save(); is('고쳐 저장해도 "카드가 맞아요" 유지', D.t9.bkNo, 1);
    openSheet('led', 'tqh2'); put('#tcn', 'ss'); put('#sp', '예시전자'); save(); is('할부는 묶음 모두 같은 카드·사용처', [1, 2, 3].map(i => [D['tqh' + i].cn, D['tqh' + i].shop, D['tqh' + i].date]), [1, 2, 3].map(i => ['ss', '예시전자', `2027-0${i}-03`]));
    openSheet('led', 'tqh2'); sw('#cdk', false); sw('#lpk', true); save(); is('할부 결제 수단도 묶음 모두', [1, 2, 3].map(i => [D['tqh' + i].card, !!D['tqh' + i].lp]), [1, 2, 3].map(() => [false, true]));

    // 결제월 전에 온 결제예정 금액(13.0)은 확정이 아님 → 쓴 금액으로, 결제월에 온 문자부터 확정(앞의 금액에 더하지 않음)
    { const M = ymAdd(TD().slice(0, 7), 1), pm = prevYm(M), t = { type: 'out', amt: 50000, date: pm + '-03', shop: '예시마트', cat: '식비', card: true, cn: 'kb' }, pay = m => fxList(m).filter(x => x.it.id === 'f3').map(x => payOf(x.it, x.v, m))[0];
      fresh({ f3: card('KB국민카드', 'kb'), t1: t }); const o = applyBill({ amt: 4500, co: 'kb', ym: M, who: '#a' }); is('결제월 전에 온 문자는 확정으로 안 봄', [o.early, pay(M), (D.f3.bl[M] || {}).a], [true, 50000, 4500]);
      const N = TD().slice(0, 7), t2 = { ...t, date: prevYm(N) + '-03' }; fresh({ f3: { ...card('KB국민카드', 'kb'), st: prevYm(N), h: [{ f: prevYm(N), d: 14, a: 0 }], bl: { [N]: { a: 4500, at: prevYm(N) + '-28', P: { '#a': 4500 } } } }, t1: t2 }); const a = pay(N); applyBill({ amt: 48000, co: 'kb', ym: N, who: '#b' }); is('결제월에 온 문자부터 확정', [a, pay(N), D.f3.bl[N].a], [50000, 48000, 48000]); }

    // 카드사 모름(11.96): 첫 달 결제금액은 고른 카드의 결제에만, 사용에는 안 잡힘. 카드사를 골라 저장하면 내역도 그 카드로
    { const old = { nm: '카드 합계', g: 'card', st: '2026-11', en: '', u: { '2026-11': 500000, '2026-12': 500000 }, p: {}, h: [{ f: '2026-11', d: 14, a: 0 }] },
        tx = (d, a, o) => ({ type: 'out', amt: a, date: d, shop: '예시마트', cat: '식비', card: true, ...o }), F = () => fresh({ f0: old, f3: card('KB국민카드', 'kb'), f4: card('삼성카드', 'ss'), tu1: tx('2026-12-10', 7000), tu2: tx('2026-12-11', 3000, { cn: 'ss' }) });
      const sum = m => { const c = ledCalc(m); return [c.pay, c.use, moneyDays(m, 'pay').tot, moneyDays(m, 'use').tot]; }, row = () => [D.f0.u, D.f3.p, D.f3.u || {}, itCo(D.f0)];
      F(); unkMove('f0', 'f3', 480000); is('카드사 모름 결제금액을 KB로', row(), [{}, { '2026-12': 480000 }, {}, '']); is('12월 결제에만, 사용은 실제 쓴 것만', sum('2026-12'), [480000, 10000, 480000, 10000]); is('다음 달 결제', sum('2027-01')[0], 10000);
      F(); lmo = prs('2026-12-01'); openSheet('fx', 'f0'); put('#fco', 'kb'); save(); is('입력창에서 카드사를 골라 저장해도 같음', row(), [{}, { '2026-12': 500000 }, {}, '']); is('카드사 모름 내역도 KB로, 다른 카드 내역은 그대로', [D.tu1.cn, D.tu2.cn], ['kb', 'ss']);
      F(); persist('f3', { ...D.f3, bl: { '2026-12': { a: 450000 } } }); openSheet('fx', 'f0'); put('#fco', 'kb'); save(); is('KB에 이미 결제금액이 있으면 겹쳐 넣지 않음', row(), [{ '2026-11': 500000 }, {}, {}, '']);
      F(); openSheet('led', 'tu1'); put('#tcn', 'kb'); save(); is('내역의 카드사를 고쳐 저장하면 그 카드로', [cSum({ id: 'f0', ...D.f0 }, '2026-12'), cSum({ id: 'f3', ...D.f3 }, '2026-12')], [0, 7000]);
      const idle = (b, i, m) => { lbasis = b; return cardIdle(fxList(m).find(x => x.it.id === i), m); }; is('그 달 금액이 없는 카드만 접음', [idle('use', 'f3', '2026-12'), idle('pay', 'f3', '2026-12'), idle('use', 'f4', '2026-12'), idle('pay', 'f4', '2026-12'), idle('pay', 'f4', '2027-01')], [false, true, false, true, false]); }

    // 고정비: 시작월을 앞당기기, 연간 구독에 직접 넣은 종료월
    fresh({ f5: fix('예시모임', 5, 20000, { st: '2027-01', h: [{ f: '2027-01', d: 5, a: 20000 }], kd: 'etc' }) });
    openSheet('fx', 'f5'); put('#fe', '2026-12'); save(); is('적용 시작월을 앞당기면 시작도 앞당김', [D.f5.st, (curV(D.f5, '2026-12') || {}).a], ['2026-12', 20000]);
    fresh({ g6: { nm: '예시연간', cat: '구독', cy: 'y', pm: 3, amt: 120000, pd: 5, st: '2026-03-01', fx: 'f6', memo: '' }, f6: fix('예시연간', 5, 120000, { gs: 'g6', kd: 'sub', cy: 'y', pm: 3 }) });
    openSheet('fx', 'f6'); put('#fz', '2028-03'); save(); openSheet('sub', 'g6'); put('#m', '메모만'); save(); is('연간 구독의 종료월 유지', D.f6.en, '2028-03');

    // 설정: 이미 쓰는 카드의 체크를 빼면 그 카드 입력창을 엶
    fresh({ f7: card('KB국민카드', 'kb') }); setView('set'); { const b = $('#stg [data-p="stp-cco"]'); if ($('#stp-cco').classList.contains('hide')) b.click(); }
    { const c = [...$$('#stp-cco input[type=checkbox]')].filter(x => x.checked); c.forEach(x => { x.checked = false; x.dispatchEvent(new Event('change', { bubbles: true })); }); el('#ccosv').click(); is('체크를 빼면 카드 입력창이 열림', [c.length, $('#sheet').classList.contains('open'), $('#fn').value, D.f7.en], [1, true, 'KB국민카드', '']); closeSheet(); }

    // 날짜: 없는 날짜로 저장하지 않음, 연도는 네 자리
    is('없는 날짜', [mdDt('02', '28'), mdDt('02', '29'), mdDt('13', '01'), mdDt('02', '30')], ['2026-02-28', '2024-02-29', '', '']);
    // 큰 금액이 파란 카드 칸을 넘치지 않게, 소수점까지 붙여넣은 금액
    fresh({ f8: fix('예시큰돈', 5, 23456789, { kd: 'etc' }) }); lvw = 's'; setView('led');
    is('1,000만 원이 넘어도 칸 안에', [...$$('#lhb .hb b')].filter(b => { const c = b.closest('.hb'), s = getComputedStyle(c), r = document.createRange(); r.selectNodeContents(b); return r.getBoundingClientRect().width > c.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight) + 3; }).map(b => b.textContent), []);
    openSheet('led'); put('#a', '35,000.00'); is('소수점까지 붙여넣은 금액', el('#a').value, '35000'); closeSheet();
    // 중계 설정을 서버에서 받기 전(인터넷 끊김)에는 수신 키를 새로 만들거나 주소를 지우지 않음
    { const P = 'households/main/meta/inbox', at = JSON.stringify(__S[P] || null); inbLd = false; el('#inkey').click(); el('#inurl').value = ''; el('#insv').click(); await new Promise(r => setTimeout(r, 30)); is('연결 전엔 수신 키·중계 주소 그대로', JSON.stringify(__S[P] || null), at); inbLd = true; }
    // 11.99 첫 월간 보고서(2026-12): 카드 마감이 끝나야 나오고, 쓴 돈은 사용 기준(11월분 카드값은 '통장 출금'에만)
    { fresh({ fk: { nm: '예시카드', g: 'card', co: 'kb', st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }], p: { '2026-12': 900000 } }, t1: { type: 'out', card: true, cn: 'kb', amt: 400000, cat: '식비', shop: '예시마트', date: '2026-12-10' } });
      const rp = () => { rpBusy = 0; rpChk(); return (D.zNtf || {}).rp && D.zNtf.rp.ym; }, a = [rp()]; persist('fk', { ...D.fk, bl: { '2027-01': { a: 380000, at: '2027-01-09' } } }); a.push(rp()); setCl('fk', '2027-01', 'b', { w: 'dc' }); a.push(rp());
      is('12월 보고서는 카드 마감 뒤에', a.map(x => x || ''), ['', '', '2026-12']); const m = rpData('2026-12'), h = rpMonth('2026-12'); is('12월 쓴 돈·나간 돈', [m.use, m.pay], [380000, 900000]); is('12월 보고서 글', [/첫 월간 보고서예요/.test(h), /⚠/.test(h), /확인용/.test(h), /확인용/.test(rpMonth('2027-01'))], [true, false, true, false]); }
    // 12.8 보고서 '카드별 청구' 표시(통장 출금인데 '직접 입력'으로 나오던 것), 0원뿐인 달의 비율(NaN%)
    { const C = (co, o) => ({ nm: '예시' + co, g: 'card', co, st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }], ...o }), M = '2027-01', t = amt => ({ type: 'out', card: false, amt, cat: '식비', shop: '예시마트', date: M + '-05', memo: '' });
      fresh({ fa: C('kb', { wd: { [M]: { a: 1000, d: M + '-14', L: [{ d: M + '-14', a: 1000 }] } } }), fb: C('ss', { bl: { [M]: { a: 2000, at: M + '-09' } } }), fc: C('hd', { p: { [M]: 3000 } }), t1: t(5000) });
      const d = document.createElement('div'); d.innerHTML = rpMonth(M); is('보고서 카드별 청구 표시', [...d.querySelectorAll('.mk2')].map(e => e.textContent).sort(), ['문자 확인', '직접 입력', '통장 출금']);
      fresh({ t1: t(0) }); setView('led'); lvw = 'd'; dsv = 'c'; dper = 'm'; render(); const x = $('#dl').textContent; is('0원뿐인 달의 분류별 합계', [/식비/.test(x), /NaN|Infinity/.test(x)], [true, false]); lvw = 's'; }
    // 12.0 보고서: 수입(임금+기타)과 별도수입은 따로, 수입 합계는 가계부와 같음
    { const kid = KIDS[0], inn = (cat, amt, to, date, o) => ({ type: 'in', cat, amt, to, date, shop: '예시', memo: '', ...o });
      fresh({ f1: fix('예시보험', 5, 50000), t1: inn('급여', 3000000, WHO[0], '2027-01-10'), t2: inn('기타', 100000, WHO[0], '2027-01-05'), t3: inn('용돈', 70000, kid, '2027-01-06'), t4: inn('용돈', 30000, kid, '2027-01-07', { hh: true }) });
      const secs = () => { const d = document.createElement('div'); d.innerHTML = rpInc('2027-01'); return [...d.querySelectorAll('.ms')].map(x => [x.querySelector('h3').childNodes[1].textContent, x.querySelectorAll('tbody tr').length, x.querySelector('tfoot td:last-child').textContent]); };
      is('월간 보고서 수입·별도수입', secs(), [['들어온 돈 (수입)', 3, won(3130000)], ['별도수입', 1, won(70000)]]); is('수입 합계 = 가계부', inSum('2027-01').tot, 3130000);
      const y = rpYear(2027); is('연간 보고서 별도수입', [/별도수입 — 누가 얼마 <small[^>]*>수입 합계에 안 넣은 돈/.test(y), y.includes(won(70000))], [true, true]);
      persist('t3', null); is('별도수입이 없으면 칸도 없음', [secs().length, /별도수입 \(연간\)/.test(rpYear(2027))], [1, false]); }
    // 12.3 준 사람 이름·준 이유는 한 줄에 반씩, 새로 넣을 때와 고칠 때 같은 모양, 같은 사람은 합계 한 줄
    { const kid = KIDS[0], shape = () => { const a = el('#sp').getBoundingClientRect(), b = el('#twhy').getBoundingClientRect(); return [Math.abs(a.top - b.top) < 2, Math.abs(a.width - b.width) < 2, a.right < b.left, a.width > 100]; }, T4 = [true, true, true, true];
      fresh({ t1: { type: 'in', cat: '용돈', amt: 30000, to: kid, date: '2027-01-03', rel: '친가 기타', shop: '작은이모', memo: '', hh: false }, t2: { type: 'out', cat: '식비', amt: 5000, date: '2027-01-02', shop: '예시이모', memo: '', card: false } });
      openSheet('led', 't1'); is('고칠 때 이름·이유 반씩', shape(), T4); closeSheet();
      persist('t3', { ...D.t1, rel: '삼촌', shop: '예시이름' }); openSheet('led', 't3'); is('삼촌에 적힌 이름은 보임', [shape(), $('#sp').value], [T4, '예시이름']); closeSheet(); persist('t3', null);
      openSheet('led'); $('#lt [data-lt=in]').click(); $(`#tto [data-to="${kid}"]`).click(); setC('용돈'); put('#a', 20000); const R = [...$('#trel').options].map(o => o.value).filter(r => { put('#trel', r); return JSON.stringify(shape()) !== JSON.stringify(T4); }); is('정해진 사람만 이름 칸 없음, 나머지는 이름·이유 한 줄', R, ['할머니', '삼촌', '외할머니', '외삼촌']);
      put('#trel', '할머니'); is('할머니는 준 이유가 한 줄 전체', el('#twhy').getBoundingClientRect().width > 300, true);
      put('#trel', '아빠 친척'); is('전에 적은 이름 추천', [...$('#gvl').children].map(o => o.value), ['작은이모']); put('#sp', '예시이모'); is('가게와 이름이 같아도 수입 그대로', lt, 'in'); put('#sp', '작은 이모'); put('#twhy', '생일'); put('#s', '2027-01-04'); save();
      const n = all('t').find(x => x.amt === 20000) || {}; is('이름·이유 저장', [n.rel, n.shop, n.why, n.to], ['아빠 친척', '작은 이모', '생일', kid]);
      setView('led'); is('같은 사람은 한 줄', new Set(kidList(kid).map(gvKey)).size, 1);
      openSheet('led'); is('지출은 사용처가 예전 자리', [el('#sp').getAttribute('list'), $('#inw').contains($('#sp')), $('#spl').textContent], ['shl', false, '사용처']); closeSheet(); }
    // 12.5 같은 내역인지 물어보기: 수입은 받은 사람·준 사람까지 같을 때만
    { fresh(); setView('led'); const add = (to, rel, nm) => { openSheet('led'); $('#lt [data-lt=in]').click(); $(`#tto [data-to="${to}"]`).click(); setC('용돈'); put('#a', 50000); put('#trel', rel); if (nm) put('#sp', nm); put('#s', '2027-01-04'); return save(); }, [k1, k2] = KIDS;
      is('두 아이가 같은 분께 같은 금액', [add(k1, '할머니'), add(k2, '할머니'), add(k1, '외할머니'), add(k1, '아빠 친척', '작은이모'), add(k2, '아빠 친척', '작은이모')], [1, 1, 1, 1, 1]);
      is('같은 아이면 한 번 물어봄', [add(k1, '할머니'), add(k2, '아빠 친척', '작은 이모')], [2, 2]); is('모두 저장', [kidList(k1).length, kidList(k2).length], [4, 3]);
      const out = () => { openSheet('led'); $('#lt [data-lt=out]').click(); setPk('card'); put('#a', 50000); put('#sp', '예시마트'); setC('식비'); put('#s', '2027-01-04'); return save(); }; is('지출은 예전처럼', [out(), out()], [1, 2]); }
    // 12.6 가족통장 점검: 이름이 같다고 지출 ↔ 수입이 바뀌지 않음, 고른 분류·보던 달 유지, 고친 내역 다시 붙여넣기, 별도수입이 많은 달의 보고서
    { const [k1, k2] = KIDS, inn = (to, rel, shop, date, amt, o) => ({ type: 'in', cat: '용돈', amt, to, date, rel, shop, memo: '', card: false, hh: false, ...o });
      fresh({ t1: inn(k1, '아빠 친척', '작은이모', '2026-05-05', 30000), t2: { type: 'out', cat: '식비', amt: 5000, date: '2026-12-02', shop: '예시식당', memo: '', card: true }, t3: inn(WHO[0], '', '예시식당', '2026-12-05', 5000, { cat: '기타' }), t4: inn(WHO[0], '', '예시회사', '2026-12-20', 3000000, { cat: '급여' }) }); setView('led'); lvw = 's'; render();
      openSheet('led'); put('#sp', '작은이모'); is('친척에게 준 돈은 지출 그대로', [lt, pkCur()], ['out', 'cash']); put('#sp', '예시회사'); is('월급 주는 곳은 수입으로', lt, 'in'); closeSheet();
      is('환불 입금이 있어도 가게 분류 기억', guessCat('예시식당'), '식비');
      kdc = k1; lvw = 'k'; kdY = null; render(); const m0 = ymd(lmo); kidAdd(); put('#c', '경조사'); put('#sp', '예시식당'); is('가게와 이름이 같아도 수입, 고른 분류 그대로', [lt, $('#c').value], ['in', '경조사']); put('#a', 1000); put('#s', '2024-03-01'); save();
      is('지난 해 것을 넣으면 그 해를 보여 주고 가계부 달은 그대로', [$('#kyt').textContent, ymd(lmo)], ['2024년', m0]); kdY = null;
      is('준 사람을 고친 내역은 다시 붙여넣어도 빼기', kpParse('[' + whoNm(k1) + ']\n2026-05-05 | 친가 작은 이모 | 30,000 | 어린이날').ok.map(x => !!x.dup), [true]);
      lvw = 'd'; dper = 'm'; lmo = prs('2026-12-01'); dsv = 'd'; persist('t5', inn(k1, '할머니', '', '2026-12-05', 40000, { why: '생일' })); render(); is('일자별 수입 합계는 별도수입 빼고', $('#dl .cth span').textContent, '지출 · 수입 +' + won(3000000) + ' · 별도수입 +' + won(45000));
      $('#dq').value = '생일'; rDet(); is('준 이유로 찾으면 준 사람이 보임', [...$$('#dl .item b')].map(e => e.textContent), ['할머니']); dqClear(); dsv = 'c';
      const S = {}; [k1, k2].forEach((k, j) => { for (let i = 0; i < 15; i++) S['tz' + j + '_' + i] = inn(k, '아빠 친척', '예시' + i, '2027-02-07', 10000 + i) }); fresh(S);
      const d = document.createElement('div'); d.innerHTML = rpInc('2027-02'); is('별도수입이 많으면 준 사람별 한 줄(이름은 모두)', [d.querySelectorAll('tbody tr').length, d.querySelector('tfoot td:last-child').textContent, [...Array(15).keys()].every(i => d.textContent.includes('예시' + i))], [15, won(300210), true]); lvw = 's'; }
    // 휴지통(12.7): 지운 것과 같이 바뀐 것(고정비 종료·연결·일정)이 처음 그대로 돌아옴
    { const B = 'households/main/backups/', cp = x => JSON.parse(JSON.stringify(x)), bin = () => Object.keys(__S).filter(k => k.startsWith(B + 'zt')).sort(), last = () => bin().pop() || '', wait = (ms = 20) => new Promise(r => setTimeout(r, ms));
      const n0 = bin().length; /* 위 시험에서 지운 것 */
      const live = () => { const o = {}; Object.keys(D).sort().forEach(k => { if (k[0] !== 'z') o[k] = cp(D[k]); }); return o; };
      const del = async (m, i) => { openSheet(m, i); el('#del').click(); el('#del').click(); await wait(); }, back = async () => { const k = last(); if (k) trRestore(k.slice(B.length), cp(__S[k])); await wait(); };
      const g = { nm: '예시보험', cat: '보험', co: '', amt: 30000, pd: 25, st: '2024-01-05', en: '', memo: '', ev: '', evFrom: false, fx: 'f1', rv: 'e2', ins: { k: '실손', r: '갱신', ry: 1 } };
      const S = { g1: g, f1: fix('예시보험', 25, 30000, { gs: 'g1', kd: 'ins', ins: { k: '실손', r: '갱신', ry: 1 } }), e2: { title: '예시보험 갱신', type: 'repeat', unit: 'year', n: 1, start: '2025-01-05', cat: '보험', key: true, done: {}, memo: '가입현황 연동' },
        l1: { k: 'loan', nm: '예시대출', b: 5000000, bd: '2027-01-05', r: 4, mt: '원리금균등', s: '2026-12-20', e: '2028-12-20', p: 5000000, d: 20, fx: 'f2', ev: 'e3' }, f2: fix('예시대출 상환', 20, 200000, { ls: 'l1', kd: 'ln' }), e3: { title: '예시대출 만기', type: 'once', start: '2028-12-20', cat: '기타', key: true, done: {}, memo: '자산·대출 연동' } };
      for (const [m, i, n] of [['sub', 'g1', 2], ['ln', 'l1', 2], ['fx', 'f1', 1], ['sch', 'e3', 1]]) { fresh(cp(S)); await wait(); const a = live(); await del(m, i); const gone = !D[i], cnt = (__S[last()] || {}).n; await back(); is('휴지통: ' + (S[i].nm || S[i].title) + ' 지웠다 되돌리기 (' + m + ')', [gone, cnt, same(live(), a), bin().length], [true, n, true, n0]); }
      const H = Object.fromEntries(hbSplit({ type: 'out', amt: 100000, cat: '식비', date: '2027-01-05', memo: '', shop: '예시가전', card: true }, 3, 'tq')); fresh(cp(H)); { const a = live(); await del('led', Object.keys(H)[1]); const n = by('t').length, h = __S[last()] || {}; await back(); is('휴지통: 할부 묶음', [n, h.n, h.nm, same(live(), a)], [0, 3, '예시가전 ' + won(100000), true]); }
      // 되돌리기 전에 다른 것과 새로 이었으면 새 연결을 건드리지 않음
      fresh(cp(S)); await del('fx', 'f1'); persist('f9', fix('예시보험', 25, 31000, { gs: 'g1', kd: 'ins', nl: true })); persist('g1', { ...D.g1, fx: 'f9', memo: '새 메모' }); await back(); is('휴지통: 그 사이 새로 이은 것은 그대로', [D.g1.fx, D.g1.memo, !!D.f1, (D.f1 || {}).gs || ''], ['f9', '새 메모', true, '']);
      // 목록·되돌리기·비우기, 30일이 지난 것은 안 보임
      const t1 = { type: 'out', amt: 5000, cat: '식비', date: '2027-01-05', memo: '', shop: '예시마트', card: false }; fresh({ t1: cp(t1) }); await del('led', 't1'); const old = Date.now() - 31 * 864e5; __S[B + trId0(old) + '_x'] = { at: old, nm: '옛것', k: 't', n: 1, s: '{"d":{},"u":{}}' };
      const names = () => [...document.querySelectorAll('#trl .item b')].map(b => b.textContent); setView('set'); el('#stg [data-p=stp-trs]').click(); await wait(60); is('휴지통 목록', [names()[0], names().length, names().includes('옛것')], ['예시마트 ' + won(5000), n0 + 1, false]);
      el('#trl .item button').click(); await wait(60); is('목록에서 되돌리기', [D.t1, names().length], [t1, n0]);
      await del('led', 't1'); setView('set'); await wait(60); const n1 = names().length; el('#trx').click(); const n2 = names().length; el('#trx').click(); await wait(60); is('휴지통은 두 번 눌러야 비워짐', [n1, n2, names()], [n0 + 1, n0 + 1, []]); el('#stg [data-p=stp-trs]').click(); }
    // 반복 일정 창을 연 뒤에도 다른 창엔 '반복 주기'가 없음
    fresh({ e1: { title: '예시', type: 'repeat', unit: 'month', n: 1, start: '2027-01-15', cat: '기타', done: {}, memo: '' } });
    is("'반복 주기'는 일정 창에만", ['sch', 'car', 'led', 'sub'].map(m => { openSheet('sch', 'e1'); closeSheet(); openSheet(m, m === 'sch' ? 'e1' : undefined); const v = !el('#rw').classList.contains('hide'); closeSheet(); return v; }), [true, false, false, false]);
    is('날짜 칸은 모두 연도 네 자리', [...document.querySelectorAll('input[type=date]')].filter(e => e.max !== '9999-12-31').map(e => e.id), []);
    // 13.3 가계부에서는 '선택약정' 대신 '통신비'
    is('선택약정은 통신비로 보임', ['통신비(선택약정)', '선택약정', '예시통신 선택약정', '통신비 - 선택약정 할인', '선택약정(예시통신)', '통신사 선택약정 만료', '예시구독'].map(agNm), ['통신비', '통신비', '예시통신 통신비', '통신비', '통신비 (예시통신)', '통신사 통신비', '예시구독']);
    fresh({ fa: fix('통신비(선택약정)', 18, 41000, { who: '아빠' }), g1: { nm: '통신비(선택약정)', cat: '통신', amt: 41000, pd: 18, st: '2026-12-01' } }); setView('led');
    is('저장된 이름과 가입현황은 그대로', [fxNm('fa'), D.fa.nm, D.g1.nm], ['아빠 · 통신비', '통신비(선택약정)', '통신비(선택약정)']);
    // 13.3 결제 보기: 지난달에 쓴 카드 고정비에만 'N월분' 이름표
    fresh({ fk: { nm: 'KB국민카드', co: 'kb', g: 'card', st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }] }, fa: fix('예시학습지', 10, 100000, { st: '2027-01', pc: 'fk' }), fb: fix('예시학원', 1, 30000, { st: '2027-01', pc: 'lp' }), fc: fix('예시교실', 5, 50000, { st: '2027-01', pc: 'lp', ph: [{ f: '2027-01', pc: 'fk' }, { f: '2027-02', pc: 'lp' }] }), fd: fix('예시구독', 7, 9900, { st: '2027-01', en: '2027-01', pc: 'fk' }) });
    { const tags = (m, b) => { lmo = prs(m + '-01'); lbasis = b; setView('led'); render(); return [...document.querySelectorAll('#ft .tli')].filter(e => /예시/.test(e.textContent)).map(e => [e.textContent.match(/예시../)[0], (e.querySelector('.pmt') || {}).textContent || '', e.lastChild.textContent]); };
      is('2월 결제: 카드 고정비는 1월분 이름표', tags('2027-02', 'pay'), [['예시학원', '', '30,000원'], ['예시교실', '1월분 포함 ›', '100,000원'], ['예시학습', '1월분 ›', '100,000원'], ['예시구독', '1월분 ›', '9,900원']]);
      is('2월 사용·1월 결제엔 이름표 없음', [...tags('2027-02', 'use'), ...tags('2027-01', 'pay')].filter(x => x[1]), []);
      // 이름이 같은 두 사람 것도 누른 그 줄로 (뒤에 있는 엄마 것)
      fresh({ fk: { nm: 'KB국민카드', co: 'kb', g: 'card', st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }] }, fa: fix('예시통신', 18, 41000, { st: '2027-01', pc: 'fk', who: '아빠' }), fb: fix('예시통신', 18, 42000, { st: '2027-01', pc: 'fk', who: '엄마' }) }); tags('2027-02', 'pay');
      document.querySelector('#ft .tli[data-fid=fb] .pmt').click(); await new Promise(r => setTimeout(r, 400));
      is('이름표를 누르면 1월 사용 보기의 그 줄이 반짝임', [ymd(lmo).slice(0, 7), lbasis, [...document.querySelectorAll('.flash')].map(e => e.dataset.fid), $('#sheet').classList.contains('open')], ['2027-01', 'use', ['fb'], false]); }
    return { ok, bad };
  });

  // 뒤로 기록: 창을 닫고 1.5초쯤 뒤 다른 창을 닫아도 한 번씩만 뒤로(예전엔 두 번 → 앱 밖으로). 느린 폰처럼 뒤로가 0.15초 뒤에 끝나게 함
  const back = await page.evaluate(async () => {
    const w = ms => new Promise(r => setTimeout(r, ms)), g = history.go.bind(history); let n = 0; history.go = k => { n -= k; setTimeout(() => g(k), 150); };
    persist('e1', { title: '예시', type: 'once', start: '2027-01-15', cat: '기타', done: {}, memo: '' });
    for (const gap of [1350, 1350, 300]) { openSheet('sch', 'e1'); await w(60); closeSheet(); await w(gap); }
    await w(300); return JSON.stringify([n, (history.state || {}).ly || 0, lyNow().length]);
  });
  (back === '[3,0,0]' ? ok : bad).push('창을 세 번 닫으면 뒤로도 세 번' + (back === '[3,0,0]' ? '' : ' → ' + back));

  await browser.close();
  ok.forEach(x => console.log('✓ ' + x));
  if (errors.length) bad.push('JS 오류: ' + errors.join(' / '));
  if (bad.length) { console.error('\n✗ 틀린 것:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('\n✓ 이어진 항목 점검 통과');
})();
