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
    // 일정 달력(11.71): 공휴일 이름, 긴 일정은 줄로 잇고 이름은 한 주에 한 번, 그 사이 하루 일정이 가려지지 않는지. 시간은 다시 열어 저장해도 남는지
    const cal = await page.evaluate(() => {
      Object.keys(D).filter(k => k[0] === 'e').forEach(k => delete D[k]);
      D.ea = { title: '겨울방학', type: 'range', start: '2027-02-03', end: '2027-02-17', cat: '기타', done: {} };
      D.eb = { title: '병원', type: 'once', start: '2027-02-10', tm: '14:30', cat: '기타', done: {} };
      calv = 'ev'; cur = prs('2027-02-01'); sel = '2027-02-10'; setView('sch');
      const all = q => [...document.querySelectorAll('#cal .day:not(.out)' + q)].map(x => x.dataset.hf || x.textContent);
      const seen = [all('.hol'), all(' .rgs i.on').length, all(' .rgn'), all(' .chip:not(.rgn)'), $('#cvs b').textContent];
      openSheet('sch', 'eb'); const tm = $('#tm').value; $('#sv').click();
      return JSON.stringify([...seen, tm, D.eb.tm]);
    }).catch(e => e.message);
    const want = JSON.stringify([['설 연휴', '설날', '설 연휴', '대체공휴일'], 15, ['겨울방학', '겨울방학', '겨울방학'], ['병원'], '오후 2:30 병원 · 겨울방학', '14:30', '14:30']);
    if (cal === want) console.log(`✓ [${label}] 달력: 공휴일·긴 일정·시간`);
    else fails.push(`[${label}] 달력이 다름\n      기대: ${want}\n      실제: ${cal}`);

    // 가족통장(11.93): 총합계 숫자, 붙여넣기는 큰딸·작은딸일 때만 단추로 열림
    const kidT = await page.evaluate(() => {
      Object.keys(D).filter(k => k[0] === 't').forEach(k => delete D[k]);
      D.tk1 = { type: 'in', amt: 30000, cat: '용돈', date: '2025-05-05', to: '큰딸', rel: '할머니' };
      D.tk2 = { type: 'in', amt: 20000, cat: '용돈', date: '2026-05-05', to: '큰딸', rel: '삼촌' };
      const hid = q => $(q).classList.contains('hide'), out = [];
      setView('led'); [...document.querySelectorAll('#lv button')].find(b => b.textContent.includes('가족통장')).click();
      setKdc('큰딸'); out.push($('#kdta').textContent, hid('#kpo'), hid('#kpd'));
      $('#kpo').click(); out.push(hid('#kpd')); setKdc('아빠'); out.push($('#kdta').textContent, hid('#kpo'), hid('#kpd'));
      setKdc('큰딸'); $('#kpo').click();
      // 연도 넘기기·전체·준 사람별(11.94): 고른 해의 합계만, 총합계는 그대로
      const see = () => [...document.querySelectorAll('#kdl .kdy')].map(x => x.textContent.replace('▾', '')).join('/');
      kdY = '2026'; render(); out.push(see()); $('#kyp').click(); out.push(see()); $('#kdv [data-k="w"]').click(); out.push(see(), $('#kdta').textContent, $('#kyp').disabled);
      $('#kya').click(); out.push(see()); $('#kdv [data-k="l"]').click(); out.push(see()); $('#kya').click(); out.push($('#kyt').textContent);
      // 한 해 안은 1월부터(11.95), 월 이름은 한 번만
      D.tk3 = { ...D.tk1, date: '2025-02-10' }; D.tk4 = { ...D.tk1, date: '2025-05-20' }; render();
      out.push([...document.querySelectorAll('#kdl .kdmg>b, #kdl .kdm')].map(x => x.textContent).join(' '));
      // 이번 달은 맨 위에 한 칸 더(12.2), 아래 목록에도 그대로. 지난해를 볼 땐 없음
      out.push(!!$('#kdl .kdnow')); const ty = TD().slice(0, 4), tm = TD().slice(5, 7);
      D.tk5 = { ...D.tk1, date: ty + '-' + tm + '-01' }; D.tk6 = { ...D.tk1, date: ty + '-' + (tm === '01' ? '02' : '01') + '-01' }; delete D.tk2;
      kdY = ty; render(); const g = $('#kdl').firstChild; out.push(g.querySelector('.kdy b').textContent === '이번 달 · ' + +tm + '월', g.querySelectorAll('.kdr').length, document.querySelectorAll('#kdl .kdr').length);
      kdY = null; setKdc('전체'); return JSON.stringify(out);
    }).catch(e => e.message);
    const kidW = JSON.stringify(['50,000원', false, true, false, '0원', true, true,
      '2026년1건20,000원', '2025년1건30,000원', '👪 2025년 준 사람별1건30,000원', '50,000원', true, '👪 준 사람별2건50,000원', '2026년1건20,000원/2025년1건30,000원', '2025년', '2월 10일 5월 5일 20일', false, true, 1, 3]);
    if (kidT === kidW) console.log(`✓ [${label}] 가족통장 총합계·붙여넣기 단추`);
    else fails.push(`[${label}] 가족통장이 다름\n      기대: ${kidW}\n      실제: ${kidT}`);

    // 수입 받은 사람 '가족'(11.73): 누르면 용돈·기타수입이 골라지고 생활비 합계에 들어감. 큰딸은 예전처럼 별도수입
    const fam = await page.evaluate(() => {
      Object.keys(D).filter(k => k[0] === 't').forEach(k => delete D[k]);
      const add = (who, amt) => {
        openSheet('led'); setLt('in'); $('#c').value = '급여'; $(`#tto [data-to="${who}"]`).click();
        $('#a').value = amt; $('#s').value = '2027-02-10'; const c = $('#c').value; $('#sv').click(); return c;
      };
      // 가족통장(11.74): 임금은 빼고, 사람·구분을 고르면 그 돈만
      const acc = () => {
        D.tw = { type: 'in', to: '아빠', cat: '급여', amt: 900000, date: '2027-02-20' };
        D.tm = { type: 'in', to: '엄마', cat: '용돈', amt: 70000, date: '2027-02-11', rel: '외할머니' };
        setView('led'); lvw = 'k';
        const see = (who, f) => { kdf = f; setKdc(who); return [...document.querySelectorAll('#lhg3 b')].map(x => parseInt(x.textContent.replace(/,/g, ''))).join('/') + ' ' + document.querySelectorAll('#kdl .kdr').length + '건'; };
        const r = [see('전체', 'a'), see('전체', 'own'), see('아빠', 'a'), see('엄마', 'a'), see('큰딸', 'a'), see('가족', 'etc')];
        kdf = 'a'; lvw = 's'; delete D.tw; delete D.tm; render(); return r;
      };
      const c = [add('가족', 50000), add('큰딸', 30000)], o = inSum('2027-02');
      return JSON.stringify([c, o.wage, o.etc, o.own, by('t').filter(i => D[i].type === 'in').map(i => D[i].to).sort(), acc()]);
    }).catch(e => e.message);
    const famWant = JSON.stringify([['용돈', '용돈'], 0, 50000, 30000, ['가족', '큰딸'],
      ['150000/50000/100000 3건', '150000/50000/100000 2건', '0/0/0 0건', '70000/0/70000 1건', '30000/0/30000 1건', '50000/50000/0 1건']]);
    if (fam === famWant) console.log(`✓ [${label}] 수입: 받은 사람 가족·가족통장`);
    else fails.push(`[${label}] 가족 수입이 다름\n      기대: ${famWant}\n      실제: ${fam}`);

    const ver = await page.evaluate(() => typeof APP_VERSION !== 'undefined' ? APP_VERSION : '?').catch(() => '?');
    if (label === 'PC') console.log(`  (앱 버전 ${ver})`);
    errors.forEach(e => fails.push(`[${label}] 자바스크립트 오류: ${e}`));
    await page.close();
  }
  await browser.close();

  if (fails.length) { console.error('\n✗ 점검 실패'); fails.forEach(f => console.error('  - ' + f)); process.exit(1); }
  console.log('\n✓ 모든 점검 통과');
})().catch(e => { console.error(e); process.exit(1); });
