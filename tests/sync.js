// 두 폰 저장 점검(11.84): 바뀐 칸만 저장하는지, 다른 폰이 고친 칸을 지우지 않는지, 같이 바뀌는 항목이 한 묶음으로 가는지.
// 실제 Firebase에는 접속하지 않습니다(stub.js). 실행: node tests/sync.js
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.addInitScript({ path: path.join(ROOT, 'stub.js') });
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForFunction(() => typeof loaded !== 'undefined' && loaded, null, { timeout: 15000 });
  const { ok, bad } = await page.evaluate(async () => {
    const ok = [], bad = [], P = 'households/main/data/', wait = ms => new Promise(r => setTimeout(r, ms)), cp = x => JSON.parse(JSON.stringify(x));
    const is = (name, a, b) => same(a, b) ? ok.push(name) : bad.push(name + '\n      기대: ' + JSON.stringify(b) + '\n      실제: ' + JSON.stringify(a));
    const other = (id, f) => { const o = cp(__S[P + id]); f(o); __S[P + id] = o; }; // 다른 폰이 서버에 저장(이 폰은 아직 모름)
    const put = async (id, o) => { __S[P + id] = o; __fire('households/main/data'); await wait(5); };

    await put('f1', { nm: '구독', h: [{ f: '2026-12', d: 3, a: 1000 }], cf: { '2026-12': { a: 1000 } }, nt: '' });
    other('f1', o => { o.h.push({ f: '2027-01', d: 3, a: 1500 }); o.cf['2027-01'] = { a: 1500 }; });
    persist('f1', { ...D.f1, nt: '메모', cf: { ...D.f1.cf, '2027-02': { a: 1500 } } }); await wait(5);
    is('다른 폰이 고친 금액·결제 확인이 남음', __S[P + 'f1'], { nm: '구독', h: [{ f: '2026-12', d: 3, a: 1000 }, { f: '2027-01', d: 3, a: 1500 }], cf: { '2026-12': { a: 1000 }, '2027-01': { a: 1500 }, '2027-02': { a: 1500 } }, nt: '메모' });

    await put('f2', { nm: '통신비' });
    other('f2', o => { o.cf = { '2026-12': { a: 1 } }; });
    persist('f2', { ...D.f2, cf: { '2027-01': { a: 2 } } }); await wait(5);
    is('두 폰이 처음으로 결제 확인을 넣어도 둘 다 남음', __S[P + 'f2'].cf, { '2026-12': { a: 1 }, '2027-01': { a: 2 } });

    // 입력창을 연 사이 다른 폰이 금액을 고침 → 메모만 고쳐 저장해도 새 금액 그대로
    await put('m1', { nm: '떡', a: 5000, d: 3, ym: '2027-01', memo: '' });
    openSheet('vx', 'm1'); await put('m1', { nm: '떡', a: 7000, d: 3, ym: '2027-01', memo: '' });
    $('#m').value = '비고'; $('#sv').click(); await wait(5);
    is('입력창을 연 사이 바뀐 금액이 안 돌아감', __S[P + 'm1'], { nm: '떡', a: 7000, d: 3, ym: '2027-01', memo: '비고' });

    { const d = cp(D.m1); delete d.memo; persist('m1', d); await wait(5); is('지운 칸은 지워짐', 'memo' in __S[P + 'm1'], false); }
    persist('x1', { a: 1 }); persist('x1', { a: 2, o: { b: 1 } }); persist('x1', { a: 1, o: { 'b.c': 1 } }); await wait(5);
    is('바로 이어서 여러 번 저장해도 마지막 내용', __S[P + 'x1'], { a: 1, o: { 'b.c': 1 } });

    let n = 0; const bt = fdb.batch; fdb.batch = () => { n++; return bt.call(fdb); };
    persist('g9', { nm: 'ㄱ', fx: 'f9' }); persist('f9', { nm: 'ㄱ', gs: 'g9' }); await wait(5);
    is('같이 바뀌는 항목은 한 묶음으로', [n, !!__S[P + 'g9'], !!__S[P + 'f9']], [1, true, true]);
    persist('g9', { ...D.g9 }); await wait(5); is('바뀐 것이 없으면 저장하지 않음', n, 1);
    persist('g9', null); await wait(5); is('삭제', [P + 'g9' in __S, 'g9' in D], [false, false]);
    is('입금 구분 기준이 앱 자료로 옮겨짐', !!(D.zCfg && D.zCfg.ir), true);

    // 0원 카드: 접혀 있다가 결제 내역이 생기면 보임
    const ym = TD().slice(0, 7);
    Object.keys(D).filter(k => 'ft'.includes(k[0])).forEach(k => delete D[k]);
    [['kb', 'KB국민카드'], ['ss', '삼성카드'], ['hd', '현대카드']].forEach(([k, nm]) => D['fc' + k] = { nm, g: 'card', co: k, st: ym, en: '', h: [{ f: ym, d: 14, a: 0 }] });
    D.t1 = { type: 'out', card: true, cn: 'ss', amt: 5000, date: ym + '-01', cat: '식비', shop: '예시' };
    lvw = 's'; lbasis = 'use'; lmo = prs(ym + '-01'); setView('led');
    const rows = () => [...document.querySelectorAll('#ft .tile:first-child .tls>.tli')].map(x => x.textContent);
    is('0원 카드는 한 줄로 접힘', [rows().length, /삼성/.test(rows()[0]), /2장/.test(rows()[1])], [2, true, true]);
    const tog = () => [...document.querySelectorAll('#ft .tli')].find(x => /사용 안 한 카드/.test(x.textContent)).click();
    tog(); is('펼치면 누른 줄은 제자리, 카드는 그 아래', [rows().length, /삼성/.test(rows()[0]), /2장 ▴/.test(rows()[1]), /KB|현대/.test(rows()[2])], [4, true, true, true]);
    tog(); is('다시 누르면 접힘', rows().length, 2);
    D.t2 = { ...D.t1, cn: 'hd' }; render();
    is('쓰는 순간 목록에 나타남', [rows().length, rows().some(x => /현대/.test(x)), /1장/.test(rows()[2])], [3, true, true]);
    return { ok, bad };
  });
  await browser.close();
  ok.forEach(x => console.log('✓ ' + x));
  if (bad.length) { console.error('\n✗ 저장 점검 실패'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
  console.log('\n✓ 저장 점검 통과');
})().catch(e => { console.error(e); process.exit(1); });
