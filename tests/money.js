// 돈 계산 점검: 가짜 카드·청주페이 알림을 앱의 문자 처리(handleInbox)에 차례로 넣어 보고, 가계부 사용금액이 맞게 바뀌는지 확인합니다.
// 실제 Firebase에는 접속하지 않습니다. 가게·금액·문자는 모두 지어낸 것입니다(저장소가 공개라 실제 자료를 넣지 말 것).
// 실행: node tests/money.js [무작위로 만들어 볼 달 수, 기본 6]
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const MONTHS = +process.argv[2] || 6;

// stub.js의 가짜 저장소에 고치기·지우기·트랜잭션을 더함
function fakeStore() {
  const S = window.__S, copy = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o)), DEL = { del: 1 };
  const write = {
    set(p, d, o) { S[p] = o && o.merge ? { ...S[p], ...copy(d) } : copy(d); },
    delete(p) { delete S[p]; },
    update(p, d) { // 'cf.2027-01'처럼 점이 있는 이름은 안쪽 값
      if (!S[p]) throw new Error('없는 문서: ' + p);
      const doc = copy(S[p]);
      Object.entries(d).forEach(([name, v]) => {
        const ks = name.split('.'), last = ks.pop(), at = ks.reduce((o, k) => o[k] = o[k] || {}, doc);
        if (v === DEL) delete at[last]; else at[last] = copy(v);
      });
      S[p] = doc;
    },
  };
  const Doc = p => ({
    id: p.split('/').pop(), path: p, collection: n => Coll(p + '/' + n),
    get: async () => ({ id: p.split('/').pop(), exists: p in S, data: () => copy(S[p]), ref: Doc(p) }),
    set: async (d, o) => write.set(p, d, o), update: async d => write.update(p, d), delete: async () => write.delete(p),
    onSnapshot(cb) { setTimeout(async () => cb(await Doc(p).get()), 0); return () => {}; },
  });
  const Coll = p => {
    const list = () => Object.keys(S).filter(k => k.startsWith(p + '/') && !k.slice(p.length + 1).includes('/'))
      .map(k => ({ id: k.slice(p.length + 1), exists: true, data: () => copy(S[k]), ref: Doc(k) }));
    const snap = () => { const docs = list(); return { docs, size: docs.length, empty: !docs.length, forEach: f => docs.forEach(f), docChanges: () => [], metadata: { hasPendingWrites: false } }; };
    const c = { doc: id => Doc(p + '/' + (id || 'x' + Math.random().toString(36).slice(2))), limit: () => c, orderBy: () => c, where: () => c, get: async () => snap(), onSnapshot(o, f) { const cb = typeof o === 'function' ? o : f; setTimeout(() => cb(snap()), 0); return () => {}; } };
    return c;
  };
  const queue = () => { const ops = [], tx = { get: r => r.get() }; Object.keys(write).forEach(k => tx[k] = (r, ...a) => { ops.push(() => write[k](r.path, ...a)); return tx; }); return { tx, run: () => ops.forEach(f => f()) }; };
  const db = {
    collection: Coll, enablePersistence: async () => {},
    runTransaction: async f => { const q = queue(), v = await f(q.tx); q.run(); return v; },
    batch: () => { const q = queue(); return { ...q.tx, commit: async () => q.run() }; },
  };
  window.firebase.firestore = Object.assign(() => db, { FieldValue: { delete: () => DEL, serverTimestamp: () => Date.now() } });

  // 가짜 가계부: 카드 4장, 고정비 6개(카드·청주페이로 냄), 손으로 적은 현금 3건
  const P = 'households/main/data/', put = (id, o) => S[P + id] = o;
  Object.keys(S).filter(k => k.startsWith(P)).forEach(k => delete S[k]);
  [['kb', 'KB국민카드'], ['ss', '삼성카드'], ['hd', '현대카드'], ['nh', 'NH농협카드']].forEach(([k, nm]) => put('fc' + k, { nm, g: 'card', co: k, st: '2026-12', en: '', h: [{ f: '2026-12', d: 14, a: 0 }] }));
  [['fp1', '휴대폰', 'tel', 'fcss', 21, 68000], ['fp2', '휴대폰', 'tel', 'fckb', 21, 55000], ['fs1', '영상구독', 'sub', 'fchd', 3, 17000],
    ['fs2', '학습지', 'edu', 'fckb', 5, 99000], ['fa1', '영어학원', 'edu', 'lp', 1, 250000], ['fa2', '음악학원', 'edu', 'lp', 1, 170000]]
    .forEach(([id, nm, kd, pc, d, a]) => put(id, { nm, kd, pc, g: '', st: '2026-12', en: '', h: [{ f: '2026-12', d, a }] }));
  [['떡집', 30000, 9], ['축의금', 100000, 15], ['과일가게', 20000, 22]].forEach(([nm, a, d], i) => put('mz' + i, { nm, ym: '2027-01', d, a, cat: '식비' }));
}

// 여기부터는 앱 화면 안에서 돌아감
async function check(months) {
  const P = 'households/main/data/', YM = '2027-01', first = JSON.stringify(Object.fromEntries(Object.keys(__S).filter(k => k.startsWith(P)).map(k => [k, __S[k]])));
  window.render = () => {}; // 화면은 안 그리고 계산만
  const keys = () => Object.keys(__S).filter(k => k.startsWith(P));
  // 앱은 서버에서 받은 내용(base)과 비교해 바뀐 칸만 저장함 → 진짜 앱처럼 같이 맞춤
  const base0 = () => { base.clear(); keys().forEach(k => base.set(k.slice(P.length), { o: JSON.parse(JSON.stringify(__S[k])) })); };
  const sync = () => { Object.keys(D).forEach(k => delete D[k]); base0(); keys().forEach(k => D[k.slice(P.length)] = JSON.parse(JSON.stringify(__S[k]))); };
  const reset = () => { keys().forEach(k => delete __S[k]); Object.assign(__S, JSON.parse(first)); sync(); };
  const use = () => ledCalc(YM).use, P2 = n => String(n).padStart(2, '0'), won = n => n.toLocaleString('en-US') + '원';
  let seq = 0;
  const send = async ([src, text, at]) => { // 알림 1건을 받은 것처럼 처리하고, 보류된 이유를 돌려줌
    const rec = { src, text, ...(at ? { at } : {}), from: src === 'sms' ? '15881688' : '' }; let why = '';
    const ref = { path: 'households/main/inbox/m' + (++seq), get: async () => ({ exists: true, data: () => rec }), update: async v => { why = v.why || why; }, delete: async () => {} };
    await handleInbox({ id: 'm' + seq, data: () => rec, ref }); sync(); return why;
  };
  const M = (co, a, d, t, shop, o = {}) => { // 카드사별 알림 글
    const day = '01/' + P2(d), can = o.cancel ? '취소' : '', cum = won(o.cum || 1234567);
    if (co === 'kb') return ['sms', `[Web발신]\nKB국민카드1234승인${can}\n김*수님\n${won(a)} 일시불\n${day} ${t}\n${shop}\n누적${cum}${o.tail || ''}`];
    if (co === 'ss') return ['sms', `[Web발신]\n삼성1234승인${can} 김*수\n${won(a)} 일시불\n${day} ${t} ${shop}\n누적${cum}`];
    if (co === 'hd') return ['push', `[현대카드] 승인${can} ${won(a)} 일시불 ${day} ${t} ${shop} 누적 ${cum}`];
    if (co === 'nh') return ['push', `NH카드1*3*승인${can}\n김*수\n${won(a)} 일시불\n${day} ${t}\n${shop}\n총누적${cum}`];
    return ['push', `[청주페이] 결제${can ? ' 취소' : ''} ${won(a)} ${day} ${t} ${shop} 잔액 120,000원`];
  };
  const bad = [], ok = [];
  const one = async (name, msgs, want, more) => { // msgs를 차례로 넣은 뒤 사용금액이 want만큼 늘었는지
    reset(); if (more && more.before) more.before(); const u = use(), why = [];
    for (const m of msgs) why.push(typeof m === 'function' ? m() : await send(m)); // 함수 = 화면에서 직접 한 일(붙여넣기 등)
    const got = use() - u, extra = more && more.after ? more.after(why) : true;
    (got === want && extra ? ok : bad).push(name + (got === want ? extra ? '' : ' → 금액은 맞지만 다른 것이 틀림' : ` → ${won(want)} 늘어야 하는데 ${won(got)}`));
  };
  const cf = (id, ym) => cfV(id, ym || YM), kb = (a, d, t, s, o) => M('kb', a, d, t, s, o);

  await one('카드 결제', [kb(12900, 23, '19:20', '김밥나라')], 12900);
  await one('같은 문자가 두 폰에 옴', [kb(12900, 23, '19:20', '김밥나라'), kb(12900, 23, '19:20', '김밥나라', { cum: 555555 })], 12900);
  await one('승인 거절', [['sms', '[Web발신]\nKB국민카드1234승인거절\n김*수님\n12,900원 일시불\n01/23 19:20\n김밥나라\n한도초과']], 0);
  await one('거절처럼 보이는 가게 이름', [M('hd', 23000, 23, '19:20', '화로불가'), ['push', '현대카드 결제 참숯불가마 15,000원 01/24 19:20'], ['push', '[청주페이] 결제 북실패션 38,000원 01/25 11:20']], 76000);
  await one('승인 문자에 인증번호 주의 안내가 붙음', [kb(12900, 23, '19:20', '김밥나라', { tail: '\n인증번호는 타인에게 알려주지 마세요' })], 12900);
  await one('잔액이 부족해 자동충전 뒤 결제', [['push', '[청주페이] 잔액부족으로 10,000원 자동충전 후 결제완료 23,000원 전통시장 01/23 19:20']], 23000);
  await one('결제가 완료되지 않음', [['push', '[현대카드] 결제가 정상적으로 완료되지 않았습니다. 23,000원 예시마트']], 0);
  await one('인증번호', [['sms', '[Web발신]\n[삼성카드] 인증번호 123456 김밥나라 45,900원 결제']], 0);
  await one('청주페이 충전', [['push', '[청주페이] 충전 200,000원이 완료되었습니다. 사용 가능 금액 320,000원']], 0);
  await one('청주페이 결제에 남은 금액이 같이 적힘', [['push', '[청주페이] 결제완료 23,000원 전통시장 보유금액 327,000원']], 23000);
  await one('카드값 미납 안내', [['sms', '[Web발신]\n[삼성카드] 김*수님 01/13 카드대금 45,900원 미납 상태입니다.']], 0, { after: w => /미납/.test(w[0]) });
  await one('휴대폰 요금과 금액만 같은 치킨', [kb(55000, 20, '19:20', '맛나치킨')], 55000, { after: () => !cf('fp2') });
  await one('치킨 다음에 온 진짜 휴대폰 요금', [kb(55000, 20, '19:20', '맛나치킨'), kb(55000, 21, '09:20', 'SK텔레콤-자동납부')], 55000, { after: () => !!cf('fp2') });
  await one('모르는 가게가 고정비와 금액이 같으면 넣고 물어봄', [kb(99000, 5, '09:20', '한빛상사')], 99000, { after: () => fxOvList().length === 1 });
  await one('손으로 적은 현금과 금액이 같은 장보기', [M('lp', 30000, 9, '18:10', '전통시장')], 30000, { after: () => !cf('mz0') });
  await one('학원비(청주페이)', [M('lp', 250000, 2, '10:00', '예시영어원서어학원')], 0, { after: () => !!cf('fa1') });
  await one('직접 낸 것으로 표시한 뒤 사흘 뒤 온 알림', [M('hd', 17000, 6, '09:10', '영상구독')], 0,
    { before: () => { __S[P + 'fs1'].cf = { [YM]: { d: '2027-01-03', a: 17000, s: '직접 확인', m: 1 } }; sync(); }, after: () => cf('fs1').d === '2027-01-06' });
  await one('결제 뒤 취소', [kb(15000, 10, '10:00', '예시카페'), kb(15000, 11, '10:00', '예시카페', { cancel: 1 })], 0);
  await one('두 번 쓴 가게, 취소한 날과 같은 날 것을 지움', [kb(15000, 8, '10:00', '예시카페'), kb(15000, 11, '10:00', '예시카페'), kb(15000, 11, '12:00', '예시카페', { cancel: 1 })], 15000, { after: () => by('t').some(i => D[i].date === '2027-01-08') });
  // 붙여넣기(11.89): 자동으로 받을 때와 결과가 같아야 함
  const paste = (...L) => () => { openSheet('led'); $('#pt').value = L.map(m => m[1]).join('\n\n'); $('#prs').onclick(); if (L.length > 1) saveBatch(); };
  const twin = { before: () => { ['fs2', 'fp2'].forEach(k => Object.assign(__S[P + k], { nm: '예시학원', kd: 'edu', kw: '예시학원', h: [{ f: '2026-12', d: 5, a: 99000 }] })); sync(); }, after: () => !!cf('fs2') && !!cf('fp2') };
  const fee = [kb(99000, 5, '10:00', '예시학원', { cum: 1000000 }), kb(99000, 5, '10:05', '예시학원', { cum: 1099000 })], meal = kb(12900, 23, '19:20', '김밥나라');
  await one('같은 날 같은 금액 학원비 2건: 자동', fee, 0, twin);
  await one('같은 날 같은 금액 학원비 2건: 한 건씩 붙여넣기', [paste(fee[0]), paste(fee[1])], 0, twin);
  await one('같은 날 같은 금액 학원비 2건: 한꺼번에 붙여넣기', [paste(...fee)], 0, twin);
  await one('붙여넣은 학원비 알림이 자동으로도 옴', [paste(fee[0]), fee[0], paste(fee[1]), fee[1]], 0, twin);
  await one('같은 알림을 한 번에 두 번 붙여넣기', [paste(meal, meal)], 12900);
  await one('시각이 다른 같은 금액 결제를 한꺼번에 붙여넣기', [paste(meal, kb(12900, 23, '20:40', '김밥나라'))], 25800);
  await one('결제·결제·취소를 한꺼번에 붙여넣기', [paste(meal, meal, kb(12900, 23, '19:40', '김밥나라', { cancel: 1 }))], 0);
  // 통장 출금에 맞는 보험이 둘이면 고르게 함
  await one('보험 출금 붙여넣기: 어느 보험인지 고르기', [paste(['', '출금 55,000원\n김*수님 01/10 09:10 123456-**-**1234 롯데손보 FBS출금 55,000 잔액-1,000,000'])], 0, {
    before: () => { [['fi1', 30000], ['fi2', 32000]].forEach(([i, a]) => { __S[P + i] = { nm: '실비' + i, kd: 'ins', g: 'ins', st: '2027-01', en: '', h: [{ f: '2027-01', d: 10, a }], ins: { r: '갱신', ry: 1 }, gs: 'g' + i }; __S[P + 'g' + i] = { nm: '실비' + i, cat: '보험', co: '롯데손보', amt: a, pd: 10, fx: i, ins: { r: '갱신', ry: 1 } }; }); sync(); },
    after: () => { const e = $('#pbl select'); if (!e || e.options.length !== 4) return false; e.value = '1'; e.onchange(); return cf('fi2') ? cf('fi2').a === 55000 && !cf('fi1') : !!cf('fi1') && cf('fi1').a === 55000; } });
  // 11.90 붙여넣기 = 자동 수신: 통장 알림 여러 건, 취소 한 건, 고정비가 아닌 출금, 토스, 모르는 입금
  const wdr = (a, d, nm, bal = 1000000, t = '09:10') => ['bank', `출금 ${won(a)}\n김*수님 01/${P2(d)} ${t} 123456-**-**1234 ${nm} CMS출금 ${a.toLocaleString()} 잔액-${bal.toLocaleString()}`],
    depo = (a, d, nm) => ['bank', `입금 ${won(a)}\n김*수님 01/${P2(d)} 09:10 123456-**-**1234 ${nm} 스마트폰입금 ${a.toLocaleString()} 잔액-1,000,000`],
    tossP = (a, by, s) => ['push', `${won(a)} 결제 완료\n${by} ・ ${s}(토스)\n보너스 포인트 적립 가능`, '2027-01-10T03:00:00.000Z'], save = () => saveBatch(), rows = () => pbRows.map(r => r.k + (r.on ? '+' : '-')).join(' '), shut = () => { closeSheet(); $('#pbl').innerHTML = ''; return true; };
  const fixed = { before: () => { [['fb1', '예시미술학원', 'edu', 10, 200000], ['fb2', '예시통신', 'tel', 10, 33000], ['fb3', '예시통신', 'tel', 10, 33000]].forEach(([i, nm, kd, d, a]) => { __S[P + i] = { nm, kd, g: '', st: '2026-12', en: '', h: [{ f: '2026-12', d, a }] }; }); sync(); } };
  await one('통장 출금 여러 건을 한꺼번에 붙여넣기(같은 금액 2건 포함)', [paste(wdr(200000, 10, '예시미술학원'), wdr(33000, 10, '예시통신', 900000), wdr(33000, 10, '예시통신', 867000, '09:11'))], 0, { ...fixed, after: () => !!cf('fb1') && !!cf('fb2') && !!cf('fb3') });
  await one('통장 알림·카드 문자·토스를 섞어 붙여넣기', [paste(wdr(200000, 10, '예시미술학원'), meal, tossP(8000, 'KB국민은행', '예시문구'), depo(500000, 11, '예시팀 수당'), wdr(77000, 12, '홍길동'), tossP(9000, '삼성카드', '예시서점')), () => { pbRows.filter(r => r.on && !r.cat).forEach(r => r.cat = '미분류'); saveBatch(); }], 20900,
    { ...fixed, after: () => !!cf('fb1') && by('t').filter(i => D[i].type === 'in' && D[i].amt === 500000 && D[i].cat === '초과근무수당').length === 1 && by('t').some(i => D[i].amt === 8000 && !D[i].card && !D[i].lp) && !by('t').some(i => [9000, 77000].includes(D[i].amt)) });
  await one('복지카드대금 입금은 기타수입으로 바로', [depo(150000, 11, '복지카드대금')], 0, { after: () => { const L = by('t').map(i => D[i]).filter(x => x.type === 'in'); return L.length === 1 && L[0].amt === 150000 && inKind(L[0]) === 'etc' && !L[0].ic; } });
  await one('입금 여러 건 붙여넣기: 모르는 사람은 체크 해제', [paste(depo(500000, 11, '예시팀 수당'), depo(30000, 11, '홍길동'))], 0, { after: () => by('t').filter(i => D[i].type === 'in').length === 1 });
  await one('취소 문자 한 건 붙여넣기는 원래 결제를 지움', [meal, paste(kb(12900, 23, '19:40', '김밥나라', { cancel: 1 })), save], 0);
  await one('짝을 모르는 취소는 지출로 넣지 않음', [paste(kb(7000, 23, '19:40', '예시없음', { cancel: 1 }))], 0, { after: () => rows() === 'cx-' && !$('#a').value && shut() });
  await one('짝을 모르는 취소는 결제를 직접 고르게 함', [kb(15000, 8, '10:00', '예시카페'), kb(15000, 10, '10:00', '예시카페'), paste(kb(15000, 12, '12:00', '예시카페', { cancel: 1 })), () => { const e = $('#pbl select'); e.value = e.options[1].value; e.onchange(); saveBatch(); }], 15000);
  await one('고정비가 아닌 출금은 카드 지출로 안 채움', [paste(wdr(77000, 12, '홍길동'))], 0, { after: () => pkCur() === 'cash' && $('#sp').value === '홍길동' && $('#a').value === '77000' && shut() });
  await one('토스 통장 결제 붙여넣기: 카드도 현금도 아닌 지출', [paste(tossP(8000, 'KB국민은행', '예시문구')), () => { pbRows[0].cat = '생활·쇼핑'; saveBatch(); }], 8000, { after: () => by('t').some(i => D[i].amt === 8000 && !D[i].card && !D[i].lp) });
  await one('토스 카드 결제 붙여넣기는 넣지 않음', [paste(tossP(9000, '삼성카드', '예시서점'))], 0, { after: () => !pbRows.some(r => r.amt === 9000) && !$('#a').value && shut() });
  await one('모르는 사람 입금 붙여넣기는 급여가 아님', [paste(depo(30000, 11, '홍길동'))], 0, { after: () => lt === 'in' && $('#c').value === '기타' && shut() });
  await one('크게 오른 보험 출금 붙여넣기는 하나뿐이어도 물어봄', [paste(wdr(55000, 10, '롯데손보'))], 0, { before: () => { __S[P + 'fi1'] = { nm: '실비', kd: 'ins', g: 'ins', st: '2027-01', en: '', h: [{ f: '2027-01', d: 10, a: 30000 }], ins: { r: '갱신', ry: 1 }, gs: 'gi1' }; __S[P + 'gi1'] = { nm: '실비', cat: '보험', co: '롯데손보', amt: 30000, pd: 10, fx: 'fi1', ins: { r: '갱신', ry: 1 } }; sync(); }, after: () => !cf('fi1') && /결제인가요/.test($('#pbl').textContent) && shut() });
  { let del = 0; const ref = { delete: async () => { del++; } }, put = async (...L) => { reset(); del = 0; openSheet('led'); inbPend = { refs: [ref], raw: '' }; $('#pt').value = L.map(m => m[1]).join('\n\n'); $('#prs').onclick(); if (L.length > 1) saveBatch(); await null; return del; };
    const n = [await put(meal, kb(8000, 24, '10:00', '김밥나라')), await put(['', '[Web발신]\n[KB국민카드] 김*수님 02/14 결제예정금액 1,234,000원'])]; shut(); (n.join() === '1,1' ? ok : bad).push("'못 넣은 문자'에서 여러 건·결제예정으로 넣으면 알림도 지움 " + n); reset(); }
  await one("토스 통장 결제로 확인된 것을 '다른 결제'로 옮겨도 청주페이가 아님", [tossP(200000, 'KB국민은행', '예시미술학원'), () => { const c = D.fb1.cf[YM]; if (!c.bk) return; c.s = '예시상회'; view = 'led'; $('#alerts').innerHTML = ''; rCfAl(); [...$('#alerts').querySelectorAll('button')].find(x => x.textContent === '다른 결제').click(); $('#alerts').innerHTML = ''; }], 200000,
    { before: () => { fixed.before(); }, after: () => !cf('fb1') && by('t').some(i => D[i].amt === 200000 && !D[i].card && !D[i].lp) });
  await one('납부 방법을 다음 달부터 카드로 바꾼 보험: 이번 달 통장 출금 확인', [wdr(40000, 10, '교보1234')], 0, { before: () => { __S[P + 'fi1'] = { nm: '예시보험', kd: 'ins', g: 'ins', st: '2026-12', en: '', pc: 'fckb', ph: [{ f: '2026-12', pc: '' }, { f: '2027-02', pc: 'fckb' }], h: [{ f: '2026-12', d: 10, a: 40000 }], gs: 'gi1' }; __S[P + 'gi1'] = { nm: '예시보험', cat: '보험', co: '교보', amt: 40000, pd: 10, fx: 'fi1', pc: 'fckb' }; sync(); }, after: () => !!cf('fi1') });
  // 적금 만기: 고정비 금액만 고치면 그대로, 종료월을 고치면 그만큼만 옮김
  { reset(); D.lt1 = { k: 'save', nm: '예시적금', s: '2026-06-15', e: '2028-06-15', pay: 100000, pd: 15, fx: 'ft1' }; D.ft1 = { nm: '예시적금 납입', kd: 'sv', g: 'ins', ls: 'lt1', st: '2026-12', en: '2028-05', h: [{ f: '2026-12', d: 15, a: 100000 }] };
    $('#lkx').checked = true; const go = o => { const f = { ...JSON.parse(JSON.stringify(D.ft1)), ...o }; fSyncG(f, 'ft1'); D.ft1 = f; return D.lt1.e; }, a = go({ h: [{ f: '2026-12', d: 15, a: 150000 }] }), b = go({ en: '2028-08' }), c = lnEn(D.lt1);
    D.lt1 = { ...D.lt1, e: '2028-06-15', fx: '' }; const f = { nm: '예시적금', kd: 'sv', g: '', st: '2026-12', en: '', h: [{ f: '2026-12', d: 15, a: 100000 }] }; lnFromF(f, 'ft9', f.h[0]);
    const r = [a, b, c, f.en].join(); (r === '2028-06-15,2028-09-15,2028-08,2028-05' ? ok : bad).push('적금 만기일과 고정비 마지막 달 ' + r); closeSheet(); reset(); }
  await one('결제와 부분취소를 한꺼번에 붙여넣기', [paste(kb(60000, 12, '10:00', '예시옷집'), kb(20000, 13, '10:00', '예시옷집', { cancel: 1 }).map(x => x.replace('승인취소', '부분취소'))), () => { if (pbRows.length) { pbRows.forEach(r => { r.cat = r.cat || '생활·쇼핑'; }); saveBatch(); } }], 40000);
  (wdNm(wdr(33000, 10, '예시인터넷')[1], 33000) === '예시인터넷' && wdNm('출금 33,000원\n김*수님 01/10 09:10 1-**-1 예시상회 인터넷출금 33,000 잔액-1', 33000) === '예시상회' ? ok : bad).push("이름이 '인터넷'으로 끝나는 통신비 출금");
  // 가입현황에서 납부 방법을 바꿔도 지난달은 그대로(11.90), 다음 달에 바꾸기로 해 둔 것은 다시 저장해도 그대로
  { const G = { nm: '예시구독', cat: '구독', amt: 17000, pd: 3 }, o = { nm: '예시구독', gs: 'g1', pc: 'fckb', st: '2026-12', en: '', h: [{ f: '2026-12', d: 3, a: 17000 }] }, f = fxFromG({ ...G, pc: 'fcss' }, 'g1', o), n = fxFromG(G, 'g1', { ...o, cf: { [YM]: { d: '2027-01-03', a: 17000 } } }), k = fxFromG({ ...G, pc: 'fcss' }, 'g1', { ...o, pc: 'fcss', ph: [{ f: '2026-12', pc: 'fckb' }, { f: '2027-02', pc: 'fcss' }] });
    const r = [pcRaw(f, '2026-12'), pcRaw(f, YM), pcRaw(n, YM), pcRaw(n, '2027-02') || '-', pcRaw(k, YM)].join(); (r === 'fckb,fcss,fckb,-,fckb' ? ok : bad).push('가입현황에서 납부 방법 바꾸기 ' + r); }
  (addMo('2027-08-31', 6) === '2028-02-29' && addMo('2027-01-31', 1) === '2027-02-28' && addMo('2027-01-15', 12) === '2028-01-15' ? ok : bad).push('정비 예정일: 월말에서 밀리지 않음');
  // 두 분류로 나눈 결제는 어느 쪽 이름으로 찾아도 나옴
  await one('나눈 결제를 분류 이름으로 찾기', [], 0, { before: () => { __S[P + 'tz1'] = { type: 'out', amt: 10000, cat: '식비', date: '2027-01-10', shop: '예시마트', card: true, cn: 'kb', sp: { r: 7, c: ['식비', '생활·쇼핑'] } }; sync(); },
    after: () => { view = 'led'; lvw = 'd'; lmo = prs('2027-01-01'); const n = q => { $('#dq').value = q; rDet(); return $('#dl').textContent.includes('예시마트'); }, r = n('식비') && n('생활·쇼핑') && !n('의료'); $('#dq').value = ''; return r; } });
  // 옛 백업을 복원해도 알림 받을 기기는 지금 것 그대로
  await one('백업 복원', [], 0, { before: () => { __S[P + 'zNtf'] = { on: true, tk: { a1: { t: '지금' } } }; sync(); } });
  { const old = JSON.stringify({ ...D, zNtf: { on: false, tk: { a1: { t: '옛날' } } }, tz9: { type: 'out', amt: 1000, cat: '식비', date: '2027-01-10', shop: '예시가게', card: true } }), b = document.createElement('button'); b.dataset.arm = '1';
    await restoreSnap(b, { t: Date.now(), d: old, data: old }); (__S[P + 'zNtf'].tk.a1.t === '지금' && __S[P + 'zNtf'].on && __S[P + 'tz9'] ? ok : bad).push('백업 복원: 자료는 되돌리고 알림 기기는 그대로'); }
  // 체크카드(12.7): 통장에서 바로 나감 → 쓴 달에 사용·결제 둘 다, 다음 달 카드값엔 안 들어감
  { const ck = (a, shop, o = {}) => ['sms', `[Web발신]\n신한체크승인${o.can ? '취소' : ''} 김*수(1234)\n${won(a)}\n01/${P2(o.d || 23)} ${o.t || '19:20'}\n${shop}`], kbc = (a, shop, d) => ['sms', `[Web발신]\nKB국민체크(5678)\n김*수님\n01/${P2(d || 23)} 19:20\n${won(a)}\n${shop}\n승인`];
    const pay = () => [ledCalc(YM).pay, ledCalc('2027-02').pay]; reset(); const p0 = pay(), dp = (a, b) => { const p = pay(); return p[0] - p0[0] === a && p[1] - p0[1] === b; };
    const all = f => by('t').length > 0 && by('t').every(i => f(D[i])), dc = x => x.dc === true && x.card === false;
    await one('체크카드는 쓴 달에 바로 결제', [ck(8000, '예시식당'), kbc(9000, '예시문구')], 17000, { after: () => dp(17000, 0) && all(dc) && by('t').map(i => D[i].cn).sort().join() === 'kb,sh' && !coMiss().length });
    await one('신용카드는 예전처럼 다음 달 결제', [kb(8000, 23, '19:20', '예시식당')], 8000, { after: () => dp(0, 8000) && all(x => x.card && !x.dc) });
    await one('체크카드 문자가 두 번 와도 한 건', [ck(8000, '예시식당'), ck(8000, '예시식당')], 8000);
    await one('체크카드 취소', [ck(8000, '예시식당'), ck(8000, '예시식당', { t: '20:00', can: 1 })], 0);
    await one("가게 이름의 '체크'는 체크카드가 아님", [kb(90000, 23, '19:20', '체크인호텔')], 90000, { after: () => all(x => x.card && !x.dc) });
    await one('체크카드 붙여넣기: 한 건은 스위치가 켜지고 저장됨', [paste(ck(8000, '예시식당')), () => { if (!$('#dck').checked || !$('#hbw').classList.contains('hide')) throw new Error('스위치'); setC('식비'); $('#sv').click(); }], 8000, { after: () => dp(8000, 0) && all(x => dc(x) && x.cn === 'sh') });
    await one('체크카드 여러 건 붙여넣기', [paste(ck(8000, '김밥나라'), kbc(9000, '예시김밥'))], 17000, { after: () => dp(17000, 0) && all(dc) });
    await one('카드로 내기로 한 고정비를 체크카드로 냄', [kbc(99000, '학습지', 5)], 0, { after: () => { const c = cf('fs2'); return c && c.dc === 1 && !c.c && pcAt({ id: 'fs2', ...D.fs2 }, YM) === '' && dp(99000, -99000); } });
    await one('통장으로 내는 고정비를 체크카드로 냄', [ck(33000, '예시인터넷', { d: 10 })], 0, { before: () => { __S[P + 'fn1'] = { nm: '예시인터넷', kd: 'tel', g: 'ins', st: '2026-12', en: '', h: [{ f: '2026-12', d: 10, a: 33000 }] }; sync(); }, after: () => { const c = cf('fn1'); return c && c.dc === 1 && !c.c; } });
    await one('예전에 신용카드로 들어간 체크카드는 물어보고 바꿈', [() => { view = 'led'; $('#alerts').innerHTML = ''; rCfAl(); [...$('#alerts').querySelectorAll('button')].find(b => b.textContent === '체크카드로').click(); }], 0,
      { before: () => { __S[P + 'told'] = { type: 'out', amt: 8000, cat: '식비', memo: '', shop: '예시식당', date: '2027-01-23', card: true, cn: 'sh', auto: true, raw: ck(8000, '예시식당')[1] }; sync(); }, after: () => dp(8000, 0) && all(x => dc(x) && x.cn === 'sh') });
    await one('체크카드 내역을 고쳐 저장해도 그대로, 스위치를 끄면 신용카드', [ck(8000, '예시식당'), () => { const i = by('t')[0]; openSheet('led', i); $('#m').value = '메모'; $('#sv').click(); if (!D[i].dc || D[i].cn !== 'sh' || D[i].memo !== '메모') throw new Error('체크카드가 풀림'); openSheet('led', i); $('#dck').checked = false; $('#sv').click(); }], 8000, { after: () => all(x => x.card && !x.dc && x.dcNo) && !$('#sheet').classList.contains('open') }); }
  // 금액 칸(12.7): 만·천·계산식
  { openSheet('led'); const W = { '3만': 30000, '1만5천': 15000, '12000+3000': 15000, '12,000+3,000원': 15000, '2천만': 20000000, '1억2천만': 120000000, '3.5만': 35000, '3만원': 30000, '5000-1200': 3800, '4500*3': 13500, '12만3456': 123456, '35,000.00': 35000, '12,000원': 12000, '1234567': 1234567, '-5000': 5000, '12000+': 12000 };
    const read = k => { $('#a').value = k; return $('#a').value; }, r = Object.keys(W).filter(k => read(k) !== String(W[k])).map(k => k + '→' + read(k)); closeSheet(); (r.length ? bad : ok).push('금액 칸에 만·천·계산식 ' + r.join(' ')); }
  // 명절: 날짜표가 끝나던 2031년 뒤에도
  (['2032-02-01', '2040-02-10', '2050-01-20', '2050-09-20'].every(holiNear) && !['2032-03-01', '2050-02-10', '2050-10-10'].some(holiNear) ? ok : bad).push('설·추석 가까운 날(2050년까지)');
  // 현대백화점카드(11.70): 현대카드와 다른 회사. '일시(본인)' 다음에 지점·매장이 한 줄씩 오고 금액이 맨 아래
  const dept = (a, d, t, end = '일시불 승인') => ['sms', `현대백화점\n[Web발신]\n[현대백화점카드]\n01/${P2(d)} ${t}(본인)\n예시점\n예시패션\n${won(a)} ${end}`];
  const last = (shop, cn) => by('t').some(i => D[i].shop === shop && (D[i].cn || '') === cn);
  await one('현대백화점카드는 매장 이름으로, 가계부에 카드가 없다고 알려 줌', [dept(45000, 23, '19:20')], 45000, { after: () => last('예시패션', 'hdp') && JSON.stringify(coMiss().map(x => x[0])) === '["hdp"]' });
  await one('현대백화점카드 결제 뒤 취소', [dept(45000, 23, '19:20'), dept(45000, 23, '19:40', '일시불 취소')], 0);
  // 13.4: 같은 결제가 현대백화점 앱 알림과 문자로 둘 다 옴
  const deptApp = (a, d, t, end = '일시불 승인') => ['push', `결제${end.slice(-2)}\n[현대백화점카드]01/${P2(d)},${t},본인,예시점,예시패션\n${won(a)} ${end}`];
  await one('현대백화점 앱 알림과 문자는 한 건(앱이 먼저)', [deptApp(45000, 23, '19:20'), dept(45000, 23, '19:20')], 45000, { after: () => last('예시패션', 'hdp') });
  await one('현대백화점 앱 알림과 문자는 한 건(문자가 먼저)', [dept(45000, 23, '19:20'), deptApp(45000, 23, '19:20')], 45000, { after: () => last('예시패션', 'hdp') });
  await one('현대백화점 취소도 앱 알림과 문자 둘 다 와도 0원', [deptApp(45000, 23, '19:20'), dept(45000, 23, '19:20'), deptApp(45000, 23, '19:40', '일시불 취소'), dept(45000, 23, '19:40', '일시불 취소')], 0);
  await one('현대백화점에서 KB카드로 결제하면 KB카드', [kb(45000, 23, '19:20', '현대백화점 예시점')], 45000, { after: () => last('현대백화점 예시점', 'kb') && !coMiss().length });
  await one('목록에 없는 카드사 문자를 KB카드로 넣지 않음', [['sms', '[Web발신]\n[예시백화점카드]\n01/23 19:20(본인)\n예시패션\n45,000원 일시불 승인']], 45000, { after: () => last('예시패션', '') && by('t').every(i => txCo(D[i]) !== 'kb') });
  await one('어느 날 것인지 모르는 취소는 지우지 않고 물어봄', [kb(15000, 8, '10:00', '예시카페'), kb(15000, 10, '10:00', '예시카페'), kb(15000, 12, '12:00', '예시카페', { cancel: 1 })], 30000, { after: w => /취소/.test(w[2]) });

  // 11.75: 날짜 없는 알림은 받은 날로, 취소 뒤 늦게 온 승인은 되살리지 않음, 이름만 같고 금액이 크게 다르면 물어봄
  const got = '2027-01-30T14:30:00.000Z', noDay = ['push', '[현대카드] 승인 12,900원 일시불 김밥나라', got]; // 한국 시간 1월 30일 밤에 받아 31일에 처리
  await one('날짜 없는 결제는 받은 날로', [noDay], 12900, { after: () => by('t').some(i => D[i].shop === '김밥나라' && D[i].date === '2027-01-30') });
  await one('날짜 없는 입금은 받은 날로', [['bank', '[KB] 예시공사 스마트폰입금 3,000,000 잔액5,000,000', got]], 0, { after: () => by('t').every(i => D[i].type !== 'in' || D[i].date === '2027-01-30') });
  const cafe = (cum, cancel) => kb(15000, 10, '10:00', '예시카페', { cum, cancel });
  await one('취소가 끝난 뒤 다른 폰에서 늦게 온 승인·취소', [cafe(100000), cafe(100000, 1), cafe(900000), cafe(900000, 1)], 0);
  await one('취소한 뒤 같은 가게에서 다시 결제', [cafe(100000), cafe(100000, 1), kb(15000, 10, '10:20', '예시카페', { cum: 115000 })], 15000);
  await one('이름은 같고 금액이 크게 다르면 넣고 물어봄', [M('hd', 290000, 3, '09:10', '영상구독')], 290000, { after: () => !cf('fs1') && fxOvList().length === 1 });
  await one('이름이 같고 금액이 조금 오르면 바로 확인', [M('hd', 19500, 3, '09:10', '영상구독')], 2500, { after: () => !!cf('fs1') });

  // 11.83: 토스 앱 알림(통장에서 나간 결제만 받음)과 확정한 관리비
  const toss = (way, a, shop, d = 24, end = '완료') => ['push', `${won(a)} 결제 ${end}\n${way} ・ ${shop}(토스)\n보너스 포인트 적립 가능`, `2027-01-${P2(d)}T03:00:00.000Z`];
  const bill = (cf, more) => () => { __S[P + 'fv'] = { nm: '관리비', kd: 'va', va: true, vp: 10, g: 'ins', st: '2026-12', en: '', h: [{ f: '2026-12', d: 31, a: 200000 }], ...(cf ? { cf: { [YM]: cf } } : {}) }; if (more) __S[P + 'told'] = { type: 'out', cat: '미분류', memo: '', auto: true, card: true, cn: 'kb', src: 'push', ...more }; sync(); };
  const hand = (a, d = 26) => ({ d: '2027-01-' + P2(d), a, s: '직접 확인', m: 1 }), noT = () => !by('t').length, press = (fn, name) => { $('#alerts').innerHTML = ''; view = 'led'; fn(); const b = [...$('#alerts').querySelectorAll('button')].find(x => x.textContent === name); if (b) b.click(); return !!b; };
  await one('확정한 관리비의 토스 알림은 다시 더하지 않음', [toss('KB국민은행', 187650, '관리비결제')], 0, { before: bill(hand(187650)), after: () => noT() && cf('fv').m === 1 });
  await one('아직 확정 안 한 관리비는 알림 금액·날짜로 확정, 두 번 와도 한 번', [toss('KB국민은행', 187650, '관리비결제'), toss('KB국민은행', 187650, '관리비결제')], -12350, { before: bill(), after: () => noT() && cf('fv').a === 187650 && cf('fv').d === '2027-01-24' && !cf('fv').c });
  await one('확정한 관리비와 금액이 다르면 넣고 물어봄', [toss('KB국민은행', 190000, '관리비결제')], 190000, { before: bill(hand(187650)), after: () => fxOvList().length === 1 });
  await one('은행 이름이 적힌 토스 알림은 통장에서 나간 지출', [toss('KB국민은행', 23000, '예시커피')], 23000, { after: () => by('t').every(i => !D[i].card && !D[i].cn && !D[i].lp && D[i].shop === '예시커피') && ledCalc('2027-02').pay === (reset(), ledCalc('2027-02').pay) });
  await one('은행 이름이 적힌 토스 결제를 취소', [toss('카카오뱅크', 23000, '예시커피'), toss('카카오뱅크', 23000, '예시커피', 24, '취소')], 0);
  await one('카드로 낸 토스 결제는 카드사 알림만', [toss('KB국민카드', 23000, '예시상점'), kb(23000, 24, '12:00', '토스쇼핑'), toss('현대카드', 23000, '예시상점')], 23000, { after: () => by('t').length === 1 });
  await one("토스에 적어 둔 카드 별명 '(일시불)' 알림도 넣지 않음", [['push', `${won(23000)} 결제 완료\n예시T카드 ・ 토스쇼핑(일시불)\n보너스 포인트 적립 가능`, '2027-01-24T03:00:00.000Z'], kb(23000, 24, '12:00', '토스쇼핑')], 23000, { after: () => by('t').length === 1 });
  await one('토스뱅크 카드 알림은 예전처럼 카드 지출', [toss('토스뱅크 카드', 23000, '예시커피')], 23000, { after: () => by('t').every(i => D[i].card) });
  await one('가게 이름에 점이 들어간 카드 문자는 그대로', [kb(23000, 24, '12:00', '예시·상점')], 23000);
  const oldRow = (a, shop) => ({ amt: a, date: '2027-01-24', shop: 'KB국민은행 ・ ' + shop + '(토스)', raw: toss('KB국민은행', a, shop)[1] });
  await one('예전에 겹쳐 들어간 관리비는 물어본 뒤 지움', [], 0, { before: bill(hand(187650), oldRow(187650, '관리비결제')), after: () => fxOvList().length === 1 && press(rFxOvAl, '같은 결제') && !D.told && cf('fv').m === 1 });
  await one('예전에 카드로 들어간 토스 통장 결제는 물어본 뒤 바꿈', [], 0, { before: bill(hand(187650), oldRow(23000, '예시커피')), after: () => !fxOvList().length && press(rCfAl, '통장 결제로') && !D.told.card && !D.told.cn && D.told.shop === '예시커피' });

  // 쉬는 날 출금일(11.69): 공휴일 날 수는 2027년 월력요항·2028년 달력과 같아야 하고, 통장에서 저절로 빠지는 것만 다음 영업일로 옮김
  const same = (name, got, want) => (got === want ? ok : bad).push(name + (got === want ? '' : ` → ${want}이어야 하는데 ${got}`));
  const rest = y => { let hol = 0, sat = 0; for (let d = new Date(y, 0, 1); d.getFullYear() === y; d.setDate(d.getDate() + 1)) { const w = d.getDay(), h = !!holNm(ymd(d)); if (h || w === 0) hol++; if (h || w % 6 === 0) sat++; } return `공휴일 ${hol}일, 토요일 포함 ${sat}일`; };
  const payDay = (ym, d, o) => { D.fzz = { nm: '실손보험', st: '2026-12', en: '', g: 'ins', h: [{ f: '2026-12', d, a: 10000 }], ...o }; const v = fxList(ym).find(x => x.it.id === 'fzz').v; return v.nx || v.d; };
  reset();
  same('2027년 쉬는 날', rest(2027), '공휴일 72일, 토요일 포함 119일');
  same('2028년 쉬는 날', rest(2028), '공휴일 71일, 토요일 포함 123일');
  same('성탄절(금)에 빠질 보험료', payDay('2026-12', 25), 28);
  same('설 연휴와 대체공휴일에 걸린 보험료', payDay('2027-02', 6), 10);
  same('말일이 일요일이면 그 달에 두고 실제 출금일만 알려 줌', payDay('2027-01', 31), '2027-02-01');
  same('통장 알림이 온 달은 실제로 빠진 날', payDay('2026-12', 25, { cf: { '2026-12': { d: '2026-12-26', a: 10000, b: 1 } } }), 26);
  same('카드로 내는 보험료는 납부일 그대로', payDay('2026-12', 25, { pc: 'fckb' }), 25);
  same('직접 보내는 학원비는 납부일 그대로', payDay('2026-12', 25, { nm: '영어학원', kd: 'edu' }), 25);
  same('일요일인 카드 결제일', cDay(D.fckb, '2027-02', 14).d, 15);
  same('명절 당일은 이름을 따로 적음', ['2027-02-06', '2027-02-07', '2027-02-08', '2028-10-03'].map(holNm).join(), '설 연휴,설날,설 연휴,추석');
  // 세부내역 '지난달 이맘때'(11.71): 같은 날까지 나간 것만. 쉬는 날로 밀린 고정비(od=원래 납부일)는 원래 날로 셈
  const past = [{ cat: '식비', amt: 100, date: '2027-01-14' }, { cat: '식비', amt: 50, date: '2027-01-15' }, { cat: '보험', amt: 30, date: '2027-01-18', od: 14 }];
  same('지난달 이맘때까지 나간 돈', JSON.stringify([catSum(past, 14), catSum(past)]), '[{"식비":100,"보험":30},{"식비":150,"보험":30}]');

  // 11.76: 끝내기·바꾸기·여러 건 붙여넣기·카드 종료월·대출 잔액·백업 파일 확인 (오늘 = 2027-01-31)
  const js = JSON.stringify, paid = (nm, ms) => ms.map(m => fxList(m).filter(o => o.it.nm === nm).reduce((s, o) => s + o.v.a, 0)).join(), MS = ['2026-12', '2027-01', '2027-02', '2027-12'];
  const sub = (day, f, g) => { reset(); D.fz = { nm: '예시구독', kd: 'sub', g: '', gs: 'gz', pc: 'fckb', st: '2026-12', en: '', h: [{ f: '2026-12', d: day, a: 17000 }], ...f }; D.gz = { nm: '예시구독', cat: '구독', amt: 17000, pd: day, st: '2026-12-01', en: '', fx: 'fz', ...g }; openSheet('sub', 'gz'); };
  const chk = (q, v) => { $(q).checked = v; $(q).dispatchEvent(new Event('change')); }, del = () => { $('#del').click(); $('#del').click(); };
  sub(5); del();
  same('이미 낸 구독을 지우면 이번 달까지 남음', paid('예시구독', MS), '17000,17000,0,0');
  sub(5); setCy('y'); $('#fpm').value = '12'; $('#a').value = '170000'; $('#sv').click();
  same('월간 → 연간: 지난달·이번 달은 월 금액 그대로', paid('예시구독', MS), '17000,17000,0,170000');
  sub(20, { nm: '예시구독', kd: 'ins', g: 'ins', pc: '', h: [{ f: '2026-12', d: 20, a: 50000 }] }, { cat: '보험', amt: 50000, ins: { r: '비갱신' } }); chk('#ipd', true); $('#sv').click();
  same('보험 납입 완료: 낸 달은 남고 다음 달부터 빠짐', paid('예시구독', MS), '50000,50000,0,0');
  reset(); D.told = { type: 'out', amt: 7000, cat: '식비', date: '2027-01-09', shop: '예시김밥', card: true, cn: 'kb', memo: '' };
  { const had = new Set(by('t')), kb = (l, a) => `[Web발신]\n[KB국민카드]\n${l}\n${a}`;
    openSheet('led'); $('#pt').value = [kb('01/10 12:00\n예시커피', '5,000원 일시불 승인'), kb('01/10 13:00\n예시커피', '5,000원 일시불 승인취소'), '[Web발신]\n삼성카드1234승인 김*수\n60,000원 3개월\n01/11 13:00 예시가전',
      kb('01/05 12:30\n학습지', '99,000원 일시불 승인'), '[청주페이] 결제완료\n예시마트\n12,000원\n01/13 12:00', kb('01/12 19:00\n예시김밥', '7,000원 일시불 승인취소')].join('\n');
    $('#prs').click(); pbRows.forEach(r => { if (r.k === 'in' && !r.cat) r.cat = '기타'; }); [...$('#pbl').querySelectorAll('button')].pop().click();
    same('여러 건 붙여넣기: 할부 3건 + 청주페이 1건', by('t').filter(i => !had.has(i)).map(i => [D[i].date.slice(5), D[i].amt, D[i].cn || (D[i].lp ? 'lp' : '')].join(' ')).sort().join(' / '), '01-11 20000 ss / 01-13 12000 lp / 02-11 20000 ss / 03-11 20000 ss');
    same('여러 건 붙여넣기: 고정비는 결제 확인, 취소는 짝을 지움', js([!!cf('fs2'), !!D.told]), '[true,false]'); }
  reset(); D.tc = { type: 'out', amt: 40000, cat: '식비', date: '2027-01-10', shop: '예시식당', card: true, cn: 'kb', memo: '' };
  { const f = () => [ledCalc('2027-01').use, ledCalc('2027-02').pay, moneyDays('2027-02', 'pay').tot], a = f(); D.fckb.en = '2027-01'; const b = f();
    same('1월까지만 쓴 카드도 2월에 결제금액이 남음', js([b[0], b[1] === b[2], b[1] - ledCalc('2027-03').pay >= 40000 && a[0] === b[0]]), js([a[0], true, true])); }
  reset(); ['1,000,300', '1,000,000', '1,000,000'].forEach(b => applyWd(parseCdW('출금 300원\n김*수님 01/14 09:10 123-**-456 삼성카드 출금 300 잔액-' + b)));
  same('같은 금액 출금 2건은 더하고, 같은 글은 한 번만', D.fcss.wd[YM].a, 600);
  { const L = { k: 'loan', nm: '예시대출', b: 100000000, bd: '2027-02-10', r: 4, pay: 1000000, pd: 25, mt: '원리금균등' }, d = ['2027-02-24', '2027-02-25', '2027-03-25'];
    same('대출 원리금균등: 납부일마다 원금만큼 줄어듦', d.map(t => lnCalc(L, t).debt).join(), '100000000,99333333,98664444');
    same('대출 만기일시: 잔액 그대로', lnCalc({ ...L, mt: '만기일시' }, '2028-01-01').debt, 100000000); }
  reset();
  same('백업 파일 확인', js([{ hello: 'x', t1: 5 }, [], D, { ...D, t9: 5, pS: { d: 'x' } }].map(o => { const c = bkCheck(o); return [!c.err, c.bad.length]; })), '[[false,0],[false,0],[true,0],[true,1]]');

  // 보험료 통장 출금(11.85): '숫자+우+월' 지로출금, 1,000원 이하 차이, 합산 출금, 갱신 시점을 함부로 저장하지 않음, 출금은 수입이 되지 않음
  { const ins = (fid, gid, co, nm, a, r, ry) => { __S[P + gid] = { nm, cat: '보험', co, ins: { r, ...(ry ? { ry } : {}) } }; __S[P + fid] = { nm, g: 'ins', kd: 'ins', gs: gid, st: '2026-12', en: '', h: [{ f: '2026-12', d: 25, a }] }; };
    const wd = (a, nm) => ['bank', `출금 ${won(a)}\n김*수님 01/25 19:53 123-**-456 ${nm} 지로출금 ${a.toLocaleString('en-US')} 잔액-1,000,000`];
    const al = () => { const b = $('#alerts'); b.innerHTML = ''; rInsChgAl(); return b.textContent; }, nT = () => by('t').length;
    const run = async (setup, msgs) => { await null; reset(); setup(); sync(); const t0 = nT(), why = []; for (const m of msgs) why.push(await send(m)); return { why, inc: nT() !== t0 }; };
    let r = await run(() => ins('fiw', 'giw', '우체국', '예시 암보험', 33330, '갱신', 10), [wd(33330, '１２３우０１')]);
    same('넓은 숫자 \'123우01\' 지로출금 → 그 보험 확인, 이름표는 앞 번호만', js([cf('fiw') && cf('fiw').a, cf('fiw') && cf('fiw').n, !!(cf('fiw') || {}).q, r.inc]), '[33330,"123우",false,false]');
    r = await run(() => ins('fiw', 'giw', '우체국', '예시 암보험', 33360, '갱신', 10), [wd(33330, '1 2 3우0 1')]);
    same('30원 적게 빠진 갱신형 → 확인하고 물어봄(갱신 질문 아님)', js([cf('fiw') && cf('fiw').a, !!(cf('fiw') || {}).q, /30원 적게 빠졌어요/.test(al()), /갱신/.test(al())]), '[33330,true,true,false]');
    insNewAmt('fiw', YM, 33330, 0, false);
    same('작은 차이로 금액만 고치면 갱신 시점은 그대로 비어 있음', js([curV(D.fiw, YM).a, (D.giw.ins || {}).rm || '', (D.fiw.ins || {}).rm || '']), '[33330,"",""]');
    r = await run(() => ins('fiw', 'giw', '우체국', '예시 암보험', 33330, '갱신', 10), [wd(36000, '123우01')]);
    same('갱신 시점을 모르는 갱신형이 크게 바뀌면 갱신됐는지 물어봄', js([!!(cf('fiw') || {}).q, /이번에 갱신됐나요/.test(al())]), '[true,true]');
    r = await run(() => ins('fkb', 'gkb', '교보', '예시 종신보험', 21000, '비갱신'), [wd(20990, '교보1234')]);
    same('비갱신형도 10원 차이면 확인하고 물어봄', js([cf('fkb') && cf('fkb').a, !!(cf('fkb') || {}).q, /10원 적게 빠졌어요/.test(al())]), '[20990,true,true]');
    r = await run(() => { ins('fk1', 'gk1', '교보', '예시 보험1', 10000, '비갱신'); ins('fk2', 'gk2', '교보', '예시 보험2', 15000, '비갱신'); }, [wd(25010, '교보 0 0 2건')]);
    same('합산 출금 합계가 10원 다르면 두 건 모두 확인', js([cf('fk1') && cf('fk1').a, cf('fk2') && cf('fk2').a]), '[10000,15000]');
    r = await run(() => ins('fiw', 'giw', '우체국', '예시 암보험', 50000, '갱신', 10), [wd(50000, '우리상사'), wd(50000, '12/28 예시우유')]);
    same('\'우리\'·\'우유\' 출금은 보험으로 보지 않고 넣지도 않음', js([!!cf('fiw'), r.why.join(''), r.inc]), '[false,"",false]');
    r = await run(() => {}, [wd(12000, '예시손해보험')]);
    same('보험사를 모르는 보험 출금은 버리지 않고 보여 줌', js([/보험사인지 못 읽었어요/.test(r.why[0]), r.inc]), '[true,false]');
    r = await run(() => ins('fiw', 'giw', '우체국', '예시 암보험', 33330, '갱신', 10), [wd(9150, '현대해12065')]);
    same('맞는 보험이 없는 출금도 수입으로 들어가지 않음', js([/못 찾았어요/.test(r.why[0]), r.inc]), '[true,false]');
    // 11.87 갱신으로 크게 오른 실비
    const two = (n, kw) => () => { ins('fi1', 'gi1', '우체국', '예시 실비보험', 40000, '갱신', 5); ins('fi2', 'gi2', '우체국', '예시 암보험', 28000, '갱신', 10); if (n) { __S[P + 'fi1'].cf = { '2026-12': { d: '2026-12-28', a: 40000, b: 1, n: '123우' } }; __S[P + 'fi2'].cf = { '2026-12': { d: '2026-12-28', a: 28000, b: 1, n: '456우' } }; } if (kw) __S[P + 'fi1'].kw = '123우'; };
    const v = id => { const c = cf(id); return c ? c.a + (c.q ? 'q' : '') + (c.n || '') : 0; };
    r = await run(two(1), [wd(72000, '１２３우０１'), wd(28000, '456우01')]);
    same('실비가 80% 올라도 거래 이름으로 알아보고 갱신인지 물어봄', js([v('fi1'), v('fi2'), /갱신/.test(al()), r.why.join('')]), '["72000q123우","28000456우",true,""]');
    r = await run(two(1), [wd(29000, '123우01')]);
    same('이름이 실비면 금액이 암보험과 비슷해도 실비로', js([v('fi1'), v('fi2')]), '["29000q123우",0]');
    r = await run(two(0, 1), [wd(72000, '123우01')]);
    same('\'결제 알림 사용처\'에 적은 이름으로도 알아봄', js([v('fi1'), v('fi2')]), '["72000q123우",0]');
    r = await run(two(1), [wd(72000, '789우01'), wd(28000, '777우01')]);
    same('앞 번호가 달라져도: 금액이 맞으면 확인, 크게 다르면 물어봄', js([v('fi1'), v('fi2'), r.why]), js([0, '28000777우', [WDASK, '']]));
    const big = wd(72000, '123우01'); r = await run(two(0), [big, wd(28000, '456우01')]);
    revDocs = [{ data: () => ({ src: 'bank', text: big[1], why: WDASK }), ref: { delete: async () => {} } }];
    const b0 = $('#alerts'); b0.innerHTML = ''; rWdrAl(); const q0 = b0.textContent; [...b0.querySelectorAll('button')].find(b => b.textContent === '맞아요').click(); revDocs = [];
    const w2 = parseWdr(wd(73000, '123우02')[1].replace('01/25', '02/25')), h2 = insHitW(w2, '2027-02-25');
    same('이름을 처음 보는 큰 인상은 물어보고 이름을 기억', js([r.why[0] === WDASK, /실비보험/.test(q0), v('fi1'), h2.o && h2.o.id]), '[true,true,"72000q123우","fi1"]'); }

  // 통장 출금 → 고정비 전체(11.86): 추가·삭제하면 저절로, 값이 올라도, 같은 금액 2건, 애매하면 물어봄, 상관없는 이체는 버림
  { const fx = (id, nm, kd, d, a, o = {}) => __S[P + id] = { nm, kd, g: '', st: '2026-12', en: '', h: [{ f: '2026-12', d, a }], ...o };
    const wd = (a, nm, o = {}) => ['bank', `출금 ${won(a)}\n김*수님 01/25 09:10 123-**-456 ${nm} ${o.k || 'CMS출금'} ${a.toLocaleString('en-US')} 잔액${(o.b || 1000000).toLocaleString('en-US')}`];
    const al = f => { const b = $('#alerts'); b.innerHTML = ''; f(); return b.textContent; }, st = id => { const c = cf(id); return c ? c.a + (c.q ? 'q' : '') : 0; };
    const run = async (setup, msgs) => { await null; reset(); setup(); sync(); const t0 = by('t').length, why = []; for (const m of msgs) why.push(await send(m)); return [...why, by('t').length - t0]; };
    const two = (pc, a, b) => () => { fx('fk1', '큰딸 선택약정', 'tel', 25, a, pc); fx('fk2', '작은딸 선택약정', 'tel', 25, b, pc); };
    let r = await run(two({}, 31000, 29000), [wd(31000, 'SK텔레콤'), wd(29000, 'SKT01', { b: 971000 })]);
    same('통장에서 빠진 통신비 2건 확인', js([st('fk1'), st('fk2'), r]), '["31000","29000",["","",0]]');
    r = await run(two({}, 31000, 31000), [wd(31000, 'SK텔레콤'), wd(31000, 'SK텔레콤', { b: 969000 }), wd(31000, 'SK텔레콤')]);
    same('같은 금액 통신비 2건은 둘 다, 같은 알림이 또 와도 그대로', js([st('fk1'), st('fk2'), r]), '["31000","31000",["","","",0]]');
    r = await run(two({ pc: 'fckb' }, 31000, 31000), [900000, 931000, 900000].map(cum => kb(31000, 25, '09:05', 'SK텔레콤-자동납부', { cum })));
    same('카드로 낸 같은 금액 통신비 2건도 둘 다', js([st('fk1'), st('fk2'), r]), '["31000","31000",["","","",0]]');
    r = await run(() => ['fk1', 'fk2'].forEach(i => fx(i, '교보 예시보험', 'ins', 25, 21000, { g: 'ins' })), [wd(21000, '교보1234'), wd(21000, '교보1234', { b: 979000 })]);
    same('같은 금액 보험료 2건도 둘 다', js([st('fk1'), st('fk2'), r]), '["21000","21000",["","",0]]');
    r = await run(() => { fx('fk1', '예시미술학원', 'edu', 25, 87000, { g: 'ins' }); fx('fk2', '부모님 용돈', 'etc', 25, 50000, { g: 'ins' }); }, [wd(87000, '롯데손보'), wd(50000, '흥국생명', { b: 5 })]);
    same('보험사 출금은 금액이 같아도 학원비·용돈을 확인하지 않음', js([st('fk1'), st('fk2')]), '[0,0]');
    r = await run(() => fx('fk1', '예시미술학원', 'edu', 25, 200000), [wd(230000, '예시미술학원')]);
    same('통장에서 빠진 학원비가 오르면 확인하고 새 금액으로 바꿀지 물어봄', js([st('fk1'), /가격이 올랐어요.*새 금액으로 바꿀까요/.test(al(rInsChgAl)), r]), '["230000q",true,["",0]]');
    r = await run(() => fx('fk1', '미술학원비', 'edu', 25, 200000), [wd(230000, '가나다학원')]);
    same('학원 이름을 모르는데 값도 다르면 물어봄', js([st('fk1'), r]), js([0, [WDASK, 0]]));
    r = await run(() => fx('fk1', '예시미술학원', 'edu', 25, 200000, { pc: 'fckb' }), [kb(230000, 25, '10:00', '예시미술학원')]);
    same('카드로 낸 학원비가 올라도 같음', js([st('fk1'), /새 금액으로 바꿀까요/.test(al(rInsChgAl)), r]), '["230000",true,["",0]]');
    r = await run(() => fx('fk1', '미술학원비', 'edu', 25, 200000, { pc: 'fckb' }), [kb(230000, 25, '10:00', '가나다학원')]);
    same('카드: 학원 이름을 모르고 값도 오르면 지출로 넣고 같은 결제인지 물어봄', js([st('fk1'), fxOvList().map(o => o.h.o.id), r]), '[0,["fk1"],["",1]]');
    const hong = wd(50000, '홍길순', { k: '스마트폰출금' });
    r = await run(() => fx('fk1', '모임회비', 'etc', 25, 50000), [hong]);
    revDocs = [{ data: () => ({ src: 'bank', text: hong[1], why: WDASK }), ref: { delete: async () => {} } }];
    const ask = al(rWdrAl), had = st('fk1'); [...$('#alerts').querySelectorAll('button')].find(b => b.textContent === '맞아요').click(); revDocs = [];
    const next = bkHit(wd(52000, '홍길순')[1].replace('01/25', '02/25'), '2027-02-25');
    same('이름을 모르면 물어보고, 맞다고 하면 다음 달부터 금액이 달라도 알아서', js([r[0] === WDASK, /홍길순.*모임회비/.test(ask), had, st('fk1'), next && next.o && next.o.id, next && next.ym]), '[true,true,0,"50000","fk1","2027-02"]');
    r = await run(() => fx('fk1', '모임회비', 'etc', 25, 50000, { kx: ['홍길순'] }), [hong, wd(70000, '예시상사', { b: 5 })]);
    same('아니라고 한 이름·상관없는 이체는 묻지 않고 버림', js([st('fk1'), r]), '[0,["","",0]]');
    r = await run(() => fx('fk1', '큰딸 선택약정', 'tel', 25, 31000, { en: '2026-12' }), [wd(31000, 'SK텔레콤')]);
    same('끝낸 고정비는 더 이상 확인하지 않음', js([st('fk1'), r]), '[0,["",0]]');
    r = await run(() => fx('fk1', '예시 관리비', 'va', 25, 200000, { va: true }), [wd(200000, '예시 관리비')]);
    same('관리비는 예전처럼 직접 확정', js([st('fk1'), r]), '[0,["",0]]');
    r = await run(() => fx('fk1', '예시미술학원', 'edu', 25, 200000), [['bank', '예시미술학원 200,000원 01/25 출금 예정 안내']]);
    same('출금 예정 안내는 확인으로 안 봄', js([st('fk1'), r]), '[0,["",0]]'); }

  // 무작위 한 달: 결제 55건 + 두 폰 중복 + 취소 + 고정비 알림을 섞어 넣고 합계 확인
  const shops = ['맛나치킨', '이마트', '예시마트', '동네빵집', '예시커피', '다이소', '전통시장', '한빛주유소', '늘봄소아과의원', '예시시네마', '김밥나라', '올리브영', '한빛상사', '본죽', '예시문고', '미소세탁소'];
  let wrong = 0;
  for (let k = 1; k <= months; k++) {
    await null; // 앞 점검에서 저장하던 것(한 묶음으로 모아 보냄)이 끝난 뒤에 처음 상태로
    let r = k * 7919 + 17; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)], int = n => Math.floor(rnd() * n);
    reset(); const L = [], seen = new Set(); let want = use();
    for (let i = 0; i < 55; i++) {
      const co = pick(['kb', 'kb', 'kb', 'kb', 'ss', 'hd', 'nh', 'lp', 'lp']), d = 1 + int(30), h = 8 + int(13), mi = P2(int(60)), s = pick(shops);
      const a = rnd() < .3 ? pick([5000, 10000, 17000, 20000, 30000, 55000, 68000, 99000, 100000, 170000]) : 2500 + int(9000) * 10, id = d + s + a; // 고정비·현금과 같은 금액이 자주 나오게
      if (seen.has(id)) continue; seen.add(id); want += a;
      L.push([d * 24 + h, M(co, a, d, P2(h) + ':' + mi, s)]);
      if (co === 'kb' && rnd() < .4) L.push([d * 24 + h + .1, M(co, a, d, P2(h) + ':' + mi, s, { cum: 500000 + int(400000) })]);
      if (rnd() < .06) { L.push([d * 24 + h + .5, M(co, a, d, P2(h + 1) + ':' + mi, s, { cancel: 1 })]); want -= a; }
    }
    [['ss', 68000, 21, 'SK텔레콤-자동납부'], ['kb', 55000, 21, 'SK텔레콤-자동납부'], ['hd', 17000, 3, '영상구독'], ['kb', 99000, 5, '학습지교육'], ['lp', 250000, 1, '영어학원'], ['lp', 170000, 1, '음악학원']]
      .forEach(([co, a, d, s]) => { const q = Math.max(1, d + int(7) - 3), h = 9 + int(8); L.push([q * 24 + h, M(co, a, q, P2(h) + ':05', s)]); });
    for (const [, m] of L.sort((a, b) => a[0] - b[0])) await send(m);
    if (use() !== want) { wrong++; bad.push(`무작위 ${k}번째 달 합계 → ${won(want)}이어야 하는데 ${won(use())}`); }
  }
  if (!wrong) ok.push(`무작위로 만든 ${months}달 합계`);
  return { ok, bad };
}

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'Asia/Seoul', locale: 'ko-KR' });
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date('2027-01-31T21:00:00+09:00'));
  await page.route(/^https?:/, r => r.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
  await page.addInitScript({ path: path.join(ROOT, 'stub.js') });
  await page.addInitScript(fakeStore);
  await page.goto('file://' + path.join(ROOT, 'index.html'));
  await page.waitForFunction(() => typeof loaded !== 'undefined' && loaded && inbLd, null, { timeout: 15000 }); // 문자 받는 설정까지 읽은 뒤
  const { ok, bad } = await page.evaluate(check, MONTHS);
  // 12.8 해가 바뀌는 밤, 시계가 조금 늦은 기기
  await page.clock.setFixedTime(new Date('2026-12-31T23:59:30+09:00'));
  const ny = await page.evaluate(() => [mdDt(1, 1), mdDt(12, 31), mdDt(1, 2)].join()); (ny === '2027-01-01,2026-12-31,2026-01-02' ? ok : bad).push("12/31 밤에 온 '1/1' 알림은 새해로" + (ny.startsWith('2027') ? '' : ' → ' + ny));
  await browser.close();
  ok.forEach(x => console.log('✓ ' + x));
  if (bad.length) { console.error('\n✗ 돈 계산이 틀림'); bad.forEach(x => console.error('  - ' + x)); process.exit(1); }
  console.log('\n✓ 돈 계산 점검 통과');
})().catch(e => { console.error(e); process.exit(1); });
