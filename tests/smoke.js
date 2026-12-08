// 기본 점검: 앱을 열어 5개 탭(일정·가계부·차계부·가입현황·설정)이 모두 열리는지 확인합니다.
// 실제 Firebase에는 접속하지 않습니다. (stub.js 가짜 저장소 사용 → 실제 데이터 읽기/쓰기 0건)
// 실행: node tests/smoke.js
const path = require('path');
const fs = require('fs');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const TABS = [
  ['sch', '일정'], ['led', '가계부'], ['car', '차계부'], ['sub', '가입현황'], ['set', '설정'],
];
// 스텁 한계로 생기는 오류는 무시 (CLAUDE.md §10)
const IGNORE = /hasPendingWrites|docChanges/;

// 인라인 script 블록과, index.html이 불러오는 로컬 .js 파일(js/*.js 등)을 모두 파싱
function syntaxCheck() {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let m, n = 0;
  while ((m = re.exec(html))) {
    const src = (m[1].match(/\bsrc=["']([^"']+)["']/) || [])[1];
    if (!src) { new Function(m[2]); n++; continue; }
    if (/^(https?:)?\/\//.test(src)) continue; // 외부 CDN은 건너뜀
    const file = path.join(ROOT, src.split(/[?#]/)[0]);
    try { new Function(fs.readFileSync(file, 'utf8')); }
    catch (e) { throw new Error(`${src}: ${e.message}`); }
    n++;
  }
  return n;
}

(async () => {
  const fails = [];
  try { console.log(`✓ 문법 검사: 스크립트 ${syntaxCheck()}개 정상`); }
  catch (e) { console.error('✗ 문법 오류:', e.message); process.exit(1); }

  const browser = await chromium.launch();
  for (const [vw, label] of [[390, '휴대폰'], [1280, 'PC']]) {
    const page = await browser.newPage({ viewport: { width: vw, height: 844 } });
    const errors = [];
    page.on('pageerror', e => { if (!IGNORE.test(e.message)) errors.push(e.message); });
    // 외부 요청(Firebase CDN, 폰트 등)은 모두 빈 응답으로 막음
    await page.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await page.addInitScript({ path: path.join(ROOT, 'stub.js') });
    await page.goto('file://' + path.join(ROOT, 'index.html'));
    await page.waitForFunction(() => document.querySelector('section.on'), null, { timeout: 10000 })
      .catch(() => fails.push(`[${label}] 앱 첫 화면이 안 열림`));

    for (const [id, name] of TABS) {
      await page.click(`#nv [data-v="${id}"]`);
      await page.waitForTimeout(300);
      const r = await page.evaluate(id => {
        const s = document.getElementById(id);
        return { on: !!s && s.classList.contains('on') && s.offsetHeight > 0,
                 len: s ? s.innerText.trim().length : 0 };
      }, id);
      if (!r.on) fails.push(`[${label}] ${name} 탭이 안 보임`);
      else if (!r.len) fails.push(`[${label}] ${name} 탭 내용이 비어 있음`);
      else console.log(`✓ [${label}] ${name} 탭 열림`);
    }
    const ver = await page.evaluate(() => typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?').catch(() => '?');
    if (label === 'PC') console.log(`  (앱 버전 ${ver})`);
    errors.forEach(e => fails.push(`[${label}] 자바스크립트 오류: ${e}`));
    await page.close();
  }
  await browser.close();

  if (fails.length) { console.error('\n✗ 점검 실패'); fails.forEach(f => console.error('  - ' + f)); process.exit(1); }
  console.log('\n✓ 모든 점검 통과');
})().catch(e => { console.error(e); process.exit(1); });
