// 설정에서 바꾸는 목록 점검(11.88): 가족·분류·가게 규칙·이름 추가·월급 기준·카드 마감 기준을 바꾸면 그대로 적용되고, 지난 기록은 안 바뀌는지.
// 실제 Firebase에는 접속하지 않습니다(stub.js). 이름·금액은 모두 지어낸 것입니다. 실행: node tests/settings.js
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on('pageerror', e => { if (!/hasPendingWrites|docChanges/.test(e.message)) errors.push(e.message); });
  page.on('dialog', d => d.accept());
  await page.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.addInitScript({ path: path.join(ROOT, 'stub.js') });
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForFunction(() => typeof loaded !== 'undefined' && loaded, null, { timeout: 15000 });
  const { ok, bad } = await page.evaluate(async () => {
    const ok = [], bad = [], is = (name, a, b) => JSON.stringify(a) === JSON.stringify(b) ? ok.push(name) : bad.push(`${name}\n      기대: ${JSON.stringify(b)}\n      실제: ${JSON.stringify(a)}`);
    const btn = (W, t) => [...$(W).querySelectorAll('button')].filter(b => b.textContent === t), type = (el, v) => { el.value = v; el.onchange && el.onchange(); };
    const opts = S => [...$(S).options].map(o => o.textContent), T = q => [...$$(q)].map(b => b.textContent);
    const ym = TD().slice(0, 7), day = ym + '-01';
    persist('t1', { type: 'in', to: '아빠', cat: '용돈', amt: 1000, date: day, shop: '' });
    persist('t2', { type: 'out', cat: '식비', amt: 2000, date: day, shop: '예시분식', card: true });
    persist('t3', { type: 'in', to: '큰딸', cat: '용돈', amt: 3000, date: day, shop: '' });

    // 가족
    setView('set'); const rows = () => [...$$('#faml .carw:not(.cadd)')];
    type(rows()[0].querySelector('input'), '예시남편');
    is('이름을 바꿔도 기록은 그대로', [D.t1.to, whoNm('아빠'), WHO[0]], ['아빠', '예시남편', '아빠']);
    { const a = $('#faml .cadd'); a.querySelector('input').value = '막내'; a.querySelector('select').value = 'c'; a.querySelector('button').click(); }
    is('새 아이 추가', [KIDS, OWN_TO], [['큰딸', '작은딸', '막내'], ['엄마', '큰딸', '작은딸', '막내']]);
    [...rows()[3].querySelectorAll('button')].find(b => b.textContent === '숨기기').click();
    openSheet('led'); setLt('in'); is('받은 사람 버튼', T('#tto button'), ['예시남편', '엄마', '큰딸', '막내', '가족']); closeSheet();
    openSheet('led', 't1'); is('지난 내역을 열어도 받은 사람 그대로', toVal(), '아빠'); $('#sv').click(); is('다시 저장해도 그대로', D.t1.to, '아빠');
    setView('led'); lvw = 'k'; render(); is('가족통장 버튼', T('#kdc button'), ['전체', '가족', '예시남편', '엄마', '큰딸', '막내']);
    setKdc('막내'); is('막내가', $('#kdl').textContent.startsWith('막내가 받은'), true); setKdc('전체');
    is('숨긴 사람 이름으로 된 보험도 그 사람 것', [whoOf({ nm: '작은딸 어린이보험' }), whoOf({ nm: '예시남편 암보험' }), whoOf({ nm: '아빠 실비' })], ['작은딸', '아빠', '아빠']);
    lvw = 's'; setView('set'); is('기본 가족·기록이 있는 사람은 못 지움', rows().map(r => !!r.querySelector('.cdel')), [false, false, false, false, true]);
    { const x = rows()[4].querySelector('.cdel'); if (x) x.click(); } is('기록 없는 새 사람은 뺄 수 있음', WHO.length, 4);

    // 분류
    const cr = () => [...$$('#catl .carw:not(.cadd)')];
    type(cr()[0].querySelectorAll('input')[1], '먹는 것');
    is('분류 이름만 바뀜', [D.t2.cat, catNm('식비'), rpMonth(ym).includes('먹는 것')], ['식비', '먹는 것', true]);
    { const a = $('#catl .cadd'); a.querySelectorAll('input')[1].value = '쇼핑'; a.querySelector('button').click(); }
    { const n = CATS.out.find(x => x.nm === '쇼핑'), k = n && n.k; is('옛 분류 이름으로 만들어도 다른 분류로 안 바뀜', catFix('t9', { type: 'out', cat: k, date: day, amt: 1 }).cat, k); }
    [...cr()[7].querySelectorAll('button')].find(b => b.textContent === '숨기기').click();
    is('숨긴 분류로 저절로 안 들어감', [guessCat('예시약국'), guessCat('예시약국', true), opts('#src').includes('의료')], ['', '의료', false]);
    persist('t4', { type: 'out', cat: '의료', amt: 500, date: day, shop: '예시약국' });
    openSheet('led', 't4'); is('숨긴 분류의 옛 내역', $('#c').value, '의료'); $('#sv').click(); is('저장해도 그대로', D.t4.cat, '의료');
    [...$$('#catt button')].find(b => /수입/.test(b.textContent)).click();
    { const a = $('#catl .cadd'); a.querySelector('input').value = '당직비'; a.querySelector('select').value = 'w'; a.querySelector('button').click(); }
    is('새 임금 분류', [WAGE.includes('당직비'), inKind({ type: 'in', to: '엄마', cat: '당직비' })], [true, 'wage']);

    // 가게 규칙
    is('규칙이 없으면 매번 확인', guessCat('쿠팡'), '');
    $('#srn').value = '쿠팡'; $('#src').value = '생활·쇼핑'; $('#sra').click();
    is('규칙을 정하면 묻지 않음', [guessCat('쿠팡(주)'), catOf('쿠팡')], ['생활·쇼핑', '생활·쇼핑']);
    is('지난 내역은 그대로', D.t2.cat, '식비');

    // 이름 추가
    is('모르는 카드', coKey('[한빛예시카드] 승인'), '');
    cfgSet({ nmx: { card: [{ w: '한빛예시', k: 'x1', nm: '한빛예시카드', d: 20 }, { w: '쏠예시', k: 'sh' }], ins: [{ w: '한빛보험' }, { w: '흥예시', to: '흥국' }], lp: ['예시페이'], lpn: '예시페이', bk: ['한빛'] } });
    is('새 카드사·다른 이름', [coKey('한빛예시카드 승인'), coNm('x1'), coDef('x1'), coKey('쏠예시체크카드'), coKey('한빛예시 식당'), coKey('신한카드')], ['x1', '한빛예시카드', 20, 'sh', '', 'sh']);
    { const r = parseCard('[Web발신]\n한빛예시카드1234승인\n김*수님\n12,900원 일시불\n01/23 19:20\n예시김밥\n누적12,900원'); is('새 카드사 문자 읽기', [r.amt, r.shop, coKey(r.card)], [12900, '예시김밥', 'x1']); }
    { const r = parseCard('[예시페이] 결제 23,000원 01/23 19:20 전통시장 잔액 1,000원'); is('새 지역화폐', [LOCALPAY.test('[예시페이] 결제'), r.shop, LPN], [true, '전통시장', '예시페이']); }
    is('새 보험사', [insCos('한빛보험 1101'), insCos('흥예시 01'), insCos('흥국생명')], [['한빛보험'], ['흥국'], ['흥국']]);
    is('다른 은행 입금', (parseDep('한빛은행 입금 50,000원\n01/23 10:00 홍길상사') || {}).from, '홍길상사');
    openSheet('fx'); is('카드 고르는 칸', opts('#fco').includes('한빛예시카드'), true); closeSheet(); setView('set');

    // 은행 입금·월급
    cfgSet({ ir: { t: 1000, o: 2000, b: 3000, g: 9000 }, inc: [{ w: '예시회사', c: '급여', to: '엄마' }, { w: '늘월급', c: '급여', fix: 1 }] });
    const pick = (from, amt, date) => incPick({ from, amt, date }, from) || {}, dt = (m, d) => `2027-${m}-${d}`;
    is('받은 사람', [pick('예시회사', 5000, dt('05', '20')).to, depDoc({ amt: 1, from: '가' }, '기타', false, '엄마').to, depDoc({ amt: 1 }, '기타').to], ['엄마', '엄마', '아빠']);
    is('늘 급여', pick('늘월급', 500, dt('05', '01')).c, '급여');
    is('월급일 기준(처음)', [pick('예시회사', 5000, dt('05', '20')).c, pick('예시회사', 5000, dt('05', '10')).c], ['급여', '기타']);
    const f = k => $(`#iwl [data-f="${k}"]`); f('a').value = '8'; f('b').value = '12'; f('p').value = '4, 6'; f('g').value = '4,000'; $('#iwsv').click();
    is('월급일·평가급 달·금액을 바꿈', [IW.a, IW.b, IW.p, IR().g, pick('예시회사', 5000, dt('05', '10')).c, pick('예시회사', 5000, dt('06', '20')).c], [8, 12, [4, 6], 4000, '급여', '평가급']);
    f('p').value = '13'; $('#iwsv').click(); is('잘못된 달은 저장 안 함', IW.p, [4, 6]);
    // 아동수당은 받은 사람 '가족'(11.92): 자동 입력·붙여넣기·직접 입력·애매한 입금
    { const K = '입금 100,000원\n김*수님 01/25 09:10 123456-**-**1234 예시시아동수당 입금 100,000 잔액-1,000,000', to = o => [o.to, o.hh, inKind(o)], ok = ['가족', true, 'etc'], find = a => by('t').map(i => D[i]).filter(x => x.type === 'in' && x.amt === a);
      const dp = parseDep(K), r = incPick(dp, K); is('아동수당 자동 입력', [r.c, ...to(depDoc(dp, r.c, r.ask, r.to))], ['아동수당', ...ok]);
      is('아동수당 받은 사람을 따로 정한 곳', depDoc(dp, '아동수당', false, '엄마').to, '엄마');
      openSheet('led'); $('#pt').value = K; $('#prs').onclick(); is('아동수당 한 건 붙여넣기', [$('#c').value, toVal(), $('#thh .on').dataset.h], ['아동수당', '가족', '1']); closeSheet();
      openSheet('led'); $('#pt').value = K + '\n\n' + K.replace(/100,000/g, '110,000'); $('#prs').onclick(); saveBatch(); is('아동수당 여러 건 붙여넣기', [...find(100000), ...find(110000)].map(to), [ok, ok]); closeSheet();
      openSheet('led'); setLt('in'); const pk = v => { $('#c').value = v; $('#c').dispatchEvent(new Event('change')); }; pk('아동수당'); const a = toVal(); pk('부수입'); is('직접 입력: 아동수당을 골랐다가 바꿈', [a, toVal()], ['가족', '아빠']); closeSheet();
      persist('tkidalw', depDoc({ amt: 120000, from: '예시시청', date: TD() }, '기타', true)); view = 'led'; render(); const s = [...document.querySelectorAll('#alerts .arow')].find(x => x.textContent.includes('예시시청')).querySelector('select'); s.value = '아동수당'; s.onchange(); is('애매한 입금에서 아동수당을 고름', to(D.tkidalw), ok); setView('set'); }
    // 복지카드대금(11.98): 묻지 않고 기타수입. 받은 사람 기본이 엄마여도 기타수입, 결제예정 문자로 안 읽힘
    { const K = '입금 123,000원\n김*수님 01/25 09:10 123456-**-**1234 복지카드대금 전자금융입금 123,000 잔액-1,000,000', to = o => [o.cat, o.shop, o.hh, !!o.ic, inKind(o)], ok = ['기타', '복지카드대금', true, false, 'etc'], find = a => by('t').map(i => D[i]).filter(x => x.type === 'in' && x.amt === a);
      const b0 = BTO; cfgSet({ bto: '엄마' }); const dp = parseDep(K), r = incPick(dp, K); is('복지카드대금 자동 입력', to(depDoc(dp, r.c, r.ask, r.to)), ok);
      openSheet('led'); $('#pt').value = K; $('#prs').onclick(); is('복지카드대금 한 건 붙여넣기', [lt, $('#a').value, $('#c').value, $('#sp').value, $('#thh .on').dataset.h], ['in', '123000', '기타', '복지카드대금', '1']); $('#sv').click(); is('복지카드대금 저장', find(123000).map(to), [ok]); closeSheet();
      openSheet('led'); $('#pt').value = K.replace(/123,000/g, '124,000') + '\n\n' + K.replace(/123,000/g, '125,000'); $('#prs').onclick(); saveBatch(); is('복지카드대금 여러 건 붙여넣기', [...find(124000), ...find(125000)].map(to), [ok, ok]); closeSheet();
      const inc = incList(); incSave([...inc, { w: '복지카드', c: '복지포인트' }]); is('따로 등록했으면 그 분류', incPick(dp, K).c, '복지포인트'); incSave(inc);
      is('다른 입금은 그대로', [incPick({ from: '홍길동', amt: 1 }, '홍길동'), isBkMsg('[KB국민카드]김*수님 02/14 카드대금 100,000원(02/03기준)')], [null, false]); cfgSet({ bto: b0 }); setView('set'); }
    type($('#incb'), '엄마'); is('기본 받은 사람', [BTO, depDoc({ amt: 1 }, '기타').to], ['엄마', '엄마']);

    // 카드 마감
    is('마감 기준(처음)', [CLDAY, BILLTOL, billOff(1500)], [19, 1000, true]);
    $('#clod').value = '25'; $('#clot').value = '2000'; ($('#clot').onchange || $('#clod').onchange)();
    is('마감 기준을 바꿈', [CLDAY, BILLTOL, billOff(1500), billNear(1500)], [25, 2000, false, true]);
    // 망가진 설정이 있어도 앱이 멈추지 않음
    persist('zCfg', { fam: 'x', cats: { out: [null, { k: 1 }, { k: '식비' }, { k: '식비' }] }, sr: [{}, null], nmx: { card: [{ w: '(' }], lp: [1, ''] }, iw: null, clo: 3 });
    setView('set'); is('망가진 설정', [WHO.length, LC.out.length, LC.out[LC.out.length - 1], coKey('신한카드'), CLDAY], [4, 13, '미분류', 'sh', 19]);
    return { ok, bad };
  });
  await browser.close();
  ok.forEach(x => console.log('✓ ' + x));
  if (errors.length) bad.push('JS 오류: ' + errors.join(' / '));
  if (bad.length) { console.error('\n✗ 틀린 것:\n  ' + bad.join('\n  ')); process.exit(1); }
  console.log('\n✓ 설정 목록 점검 통과');
})();
