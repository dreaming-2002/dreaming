// 보안 점검(11.77): 카드 문자·직접 입력한 글자에 숨긴 코드가 화면에서 실행되지 않는지 확인합니다.
// 모든 글자 칸(사용처·이름·메모·분류·차 이름 등)에 "<img onerror=...>" 같은 가짜 코드를 넣고
// 탭·보기·보고서·입력창을 모두 열어 봅니다. 코드가 한 번이라도 실행되거나 <img>가 생기면 실패.
// 실제 Firebase에는 접속하지 않습니다(stub.js). 실행: node tests/xss.js
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..');
const IGNORE = /hasPendingWrites|docChanges/;

// 브라우저 안에서 실행: 가짜 코드를 넣은 자료 만들기
function seed() {
  const N = [];
  // 따옴표·꺾쇠를 모두 넣어 글 안·속성 안 어디에 들어가도 터지게
  const X = f => { N.push(f); return `"'><img src=x data-xss="${f}" onerror="__x('${f}')">${f}`; };
  window.__hit = []; window.__x = f => window.__hit.push(f); window.__names = N;
  const S = window.__S, P = 'households/main/data/';
  const put = (id, d) => { S[P + id] = d; };
  const ym = new Date().toISOString().slice(0, 7);
  const day = ym + '-05';
  put('ex1', { title: X('일정 제목'), type: 'once', start: day, cat: X('일정 분류'), memo: X('일정 메모'), tm: '14:30', done: {} });
  put('ex2', { title: X('음력 일정'), type: 'repeat', unit: 'lyear', lm: 1, ld: 1, start: '2027-02-17', n: 1, cat: '기타', done: {} });
  put('ex3', { title: X('기간 일정'), type: 'range', start: day, end: ym + '-09', cat: '기타', done: {} });
  put('tx1', { type: 'out', amt: 12000, cat: X('지출 분류'), date: day, memo: X('지출 메모'), shop: X('사용처'), card: true, cn: X('카드사 키'), src: 'sms', raw: X('문자 원문'), pv: X('처리 버전') });
  put('tx2', { type: 'out', amt: 5000, cat: '미분류', date: day, shop: X('미분류 사용처'), card: true });
  put('tx3', { type: 'in', amt: 30000, cat: X('수입 분류'), date: day, shop: X('준 사람'), rel: X('관계'), to: X('받은 사람'), why: X('준 이유'), memo: X('수입 메모') });
  put('tx4', { type: 'in', amt: 50000, cat: '용돈', date: day, shop: X('딸 준 사람'), rel: '외할머니', to: '큰딸', why: X('딸 이유') });
  put('tx5', { type: 'out', amt: 7000, cat: '식비', date: day, shop: X('청주페이 사용처'), card: false, lp: true });
  put('fx1', { nm: X('카드 이름'), st: '2025-01', en: '', h: [{ f: '2025-01', d: 14, a: 0 }], g: 'card', co: X('카드사'), memo: X('카드 메모') });
  put('fx2', { nm: X('고정비 이름'), st: '2025-01', en: '', h: [{ f: '2025-01', d: 10, a: 20000 }], g: 'ins', who: X('누구 것'), kw: X('결제 알림 사용처'), cat: X('고정비 분류'), memo: X('고정비 메모'), pc: 'fx1' });
  put('fx3', { nm: X('보험 고정비'), st: '2025-01', en: '', h: [{ f: '2025-01', d: 25, a: 30000 }], g: 'ins', gs: 'gx1' });
  put('mx1', { nm: X('별도 항목'), ym, amt: 9000, d: 3, memo: X('별도 메모'), cat: X('별도 분류') });
  put('cx1', { veh: X('차 키'), date: day, km: 12000, items: [X('정비 항목'), '타이어'], amt: 80000, memo: X('정비 메모'), shop: X('정비소'), dot: '0124' });
  put('gx1', { nm: X('가입 이름'), cat: X('가입 분류'), co: X('업체'), amt: 30000, pd: 25, st: '2024-01', en: '', memo: X('가입 메모'), fx: 'fx3', who: X('피보험자'), ins: { k: X('보험 세부분류'), r: '갱신', ry: 1 } });
  put('gx2', { nm: X('구독 이름'), cat: '구독', co: X('구독 업체'), amt: 120000, pd: 3, cy: 'y', pm: 1, st: '2024-01', en: '', memo: '' });
  put('lx1', { nm: X('대출 이름'), k: 'loan', amt: 10000000, bal: 5000000, rate: 4, pay: 200000, pd: 15, s: '2024-01-01', e: '2030-01-01', memo: X('대출 메모'), co: X('은행') });
  put('kx1', { nm: X('자동결제 카드'), co: X('자동결제 카드사'), exp: '2027-05', items: [X('자동결제 항목')], memo: X('자동결제 메모') });
  put('zCfg', { cars: [{ k: 'n1', nm: X('차 이름'), s: X('차 그림') }], ask: [X('매번 확인 사용처')], items: [{ n: X('정비 주기 이름'), km: 1000, mo: 6 }], hid: [], bnum: { kb: X('KB 글자') },
    fam: [{ k: '아빠', nm: X('가족 이름'), r: 'a' }, { k: X('새 가족'), nm: X('새 가족 이름'), r: 'c' }], cats: { out: [{ k: '식비', nm: X('지출 분류 이름'), ic: X('분류 그림') }, { k: X('새 분류'), nm: X('새 분류 이름'), ic: '🏷️' }], in: [{ k: '용돈', nm: X('수입 분류 이름') }] },
    sr: [{ w: X('규칙 가게'), c: '식비' }], nmx: { card: [{ w: X('카드 글자'), k: 'x1', nm: X('카드 이름') }], ins: [{ w: X('보험사 글자') }], lp: [X('지역화폐 글자')], lpn: X('지역화폐 이름'), bk: [X('은행 이름')] }, inc: [{ w: X('보낸 사람 등록'), c: '용돈', to: '아빠' }] });
  S['households/main/backups/zt' + Date.now() + '_x'] = { at: Date.now(), nm: X('지운 것'), k: 't', n: 2, s: '{}' };
  S['households/main/inbox/ix1'] = { text: X('확인 필요 문자'), st: 'review', src: 'sms', at: Date.now() };
}

// 화면을 하나씩 열어 보기
async function walk(page, label, fails) {
  const names = await page.evaluate(() => window.__STEPS.map(s => s[0]));
  for (const nm of names) {
    const err = await page.evaluate(nm => {
      try { window.__STEPS.find(s => s[0] === nm)[1](); return ''; } catch (e) { return e.message; }
    }, nm).catch(e => e.message);
    if (err && !IGNORE.test(err)) console.log(`  (참고) [${label}] ${nm}: ${err}`);
    await page.waitForTimeout(120);
  }
  // 설정 타일 모두 펼치기
  await page.evaluate(() => { try { $('#rptw').classList.remove('on'); } catch (e) {} setView('set'); });
  const tiles = await page.$$eval('#stg [data-p]', b => b.map(x => x.dataset.p));
  for (const p of tiles) {
    await page.evaluate(p => { const b = document.querySelector(`#stg [data-p="${p}"]`); b.click(); }, p).catch(() => {});
    await page.waitForTimeout(150);
    await page.evaluate(p => { const b = document.querySelector(`#stg [data-p="${p}"]`); b.click(); }, p).catch(() => {});
  }
  // 입력창 모두 열기
  const sheets = [['sch', 'ex1'], ['sch', 'ex2'], ['led', 'tx1'], ['led', 'tx3'], ['fx', 'fx1'], ['fx', 'fx2'], ['vx', 'mx1'],
    ['car', 'cx1'], ['sub', 'gx1'], ['sub', 'gx2'], ['ln', 'lx1'], ['cd', 'kx1']];
  for (const [m, id] of sheets) {
    const err = await page.evaluate(([m, id]) => {
      try { setView({ sch: 'sch', led: 'led', fx: 'led', vx: 'led', car: 'car', sub: 'sub', ln: 'sub', cd: 'sub' }[m]); openSheet(m, id); return ''; }
      catch (e) { return e.message; } finally { try { closeSheet(); } catch (e) {} }
    }, [m, id]).catch(e => e.message);
    if (err && !IGNORE.test(err)) console.log(`  (참고) [${label}] 입력창 ${m}/${id}: ${err}`);
    await page.waitForTimeout(80);
  }
  // 입력창은 닫기 전에 그려지므로, 열어 둔 채로 한 번 더 확인
  for (const [m, id] of sheets) {
    await page.evaluate(([m, id]) => { try { openSheet(m, id); } catch (e) {} }, [m, id]).catch(() => {});
    await page.waitForTimeout(60);
    const n = await page.evaluate(() => document.querySelectorAll('img[data-xss]').length);
    if (n) fails.push(`[${label}] 입력창 ${m}/${id}에 가짜 그림 ${n}개`);
    await page.evaluate(() => { try { closeSheet(); } catch (e) {} });
  }
}

(async () => {
  const fails = [];
  const browser = await chromium.launch();
  for (const [vw, label] of [[390, '휴대폰'], [1280, 'PC']]) {
    const page = await browser.newPage({ viewport: { width: vw, height: 844 } });
    page.on('pageerror', e => { if (!IGNORE.test(e.message)) console.log(`  (참고) [${label}] JS 오류: ${e.message}`); });
    page.on('dialog', d => d.dismiss());
    await page.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await page.addInitScript({ path: path.join(ROOT, 'stub.js') });
    await page.addInitScript(seed);
    await page.goto('file://' + path.join(ROOT, 'index.html'));
    await page.waitForFunction(() => document.querySelector('section.on'), null, { timeout: 10000 });
    await page.waitForTimeout(500);
    // 화면 단계 목록을 브라우저에 심기 (함수라서 문자열로 보냄)
    await page.evaluate(src => { window.__STEPS = eval(src); }, `[
      ['일정 탭', () => { setView('sch'); }],
      ['일정 결제 보기', () => { calv = 'pay'; render(); }],
      ['일정 사용 보기', () => { calv = 'use'; render(); }],
      ['일정 전체 목록', () => { calAll = true; render(); }],
      ['주요 일정 펼침', () => { calAll = false; calv = 'ev'; kmode = 'k'; render(); }],
      ['가계부', () => { setView('led'); lvw = 's'; render(); }],
      ['세부내역 분류별', () => { lvw = 'd'; dsv = 'c'; render(); }],
      ['세부내역 일자별', () => { dsv = 'd'; render(); }],
      ['세부내역 금액순', () => { dsv = 'a'; render(); }],
      ['자금 흐름', () => { lvw = 'y'; render(); }],
      ['가족통장', () => { lvw = 'k'; render(); }],
      ['가족통장 준 사람별', () => { lvw = 'k'; kdV = 'w'; render(); }],
      ['가족통장 전체', () => { lvw = 'k'; kdV = 'l'; kdY = 'all'; render(); }],
      ['빠른 분류', () => { lvw = 's'; render(); openUncat(); }],
      ['차계부', () => { setView('car'); }],
      ['차계부 새 차', () => { cvh = 'n1'; render(); }],
      ['가입현황 한눈에', () => { setView('sub'); sgv = 'all'; render(); }],
      ['가입현황 ins', () => { sgv = 'ins'; render(); }],
      ['가입현황 tel', () => { sgv = 'tel'; render(); }],
      ['가입현황 ln', () => { sgv = 'ln'; render(); }],
      ['가입현황 cd', () => { sgv = 'cd'; render(); }],
      ['설정', () => { setView('set'); }],
      ['월간 보고서', () => { rpOpen('m'); }],
      ['연간 보고서', () => { rpOpen('y'); }],
    ]`);
    await walk(page, label, fails);
    const r = await page.evaluate(() => ({ hit: [...new Set(window.__hit)], img: document.querySelectorAll('img[data-xss]').length, n: window.__names.length}));
    // 보안 설정(CSP)이 앱 자신의 코드를 막았으면 실패 (가짜 코드는 글자로만 보여야 하므로 막을 일도 없어야 함)
    if (r.hit.length) fails.push(`[${label}] 숨긴 코드가 실행됨: ${r.hit.join(', ')}`);
    if (r.img) fails.push(`[${label}] 화면에 가짜 그림 ${r.img}개`);
    if (!r.hit.length && !r.img) console.log(`✓ [${label}] 글자 칸 ${r.n}곳에 숨긴 코드 — 실행 0건`);
    await page.close();
  }
  await browser.close();
  if (fails.length) { console.error('✗ 보안 점검 실패:\n  ' + fails.join('\n  ')); process.exit(1); }
  console.log('✓ 보안 점검 통과');
})();
