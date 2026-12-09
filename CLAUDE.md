# 우리집 관리 (home management PWA) — Claude Code 인수인계

이 파일은 저장소 루트에 `CLAUDE.md`로 두면 Claude Code가 자동으로 읽습니다.
사용자는 한국어 사용자이며, 설명은 **쉬운 한국어**로 짧게 해 주세요. (휴대폰 Samsung Galaxy + PC 겸용, 시간대 Asia/Seoul)

## 1. 한눈에 보기
- 가정용 일정·가계부·차계부·가입현황·자산/대출 관리 앱. 바닐라 JS + CSS, 외부 프레임워크·빌드 없음.
- v9.5부터 `index.html`은 화면 틀(HTML)만 두고, 스타일은 `css/`, 코드는 `js/`에 기능별로 나눔 (아래 §1-1).
- 백엔드: Firebase compat 10.12.2 (Auth + Firestore), 프로젝트 `dreaming-2002`, 허용된 Google 계정만 로그인.
- 배포: GitHub Pages — https://dreaming-2002.github.io/dreaming/ , 저장소 `dreaming-2002/dreaming`. 파일명은 반드시 `index.html`.
- 현재 버전: **10.0** (`js/config.js`의 `APP_VERSION` 상수, 설정 탭 하단에 표시). 수정할 때마다 올릴 것. 사용자가 버전으로 "올라갔는지" 확인함.
- 함께 있는 파일: `manifest.json`, `sw.js`(서비스워커, 캐시명은 `home-<APP_VERSION>` 자동 — `APP_VERSION`만 올리면 휴대폰에 자동 반영), 아이콘 `icon-192-v2.png`/`icon-512-v2.png`, `push-alarm.gs.txt`(★주요 일정 알림 발송 Apps Script, v9.6~), `README.md`(한국어 소개), `stub.js`(테스트용 Firestore 스텁), `tests/smoke.js` + `.github/workflows/smoke.yml`(기본 점검), `firestore-rules.txt`(참고용, 수정 금지), `sms-relay.gs.txt`(Apps Script 중계).
- 안 쓰던 `manifest.webmanifest`, `icon-192.png`, `icon-512.png`는 v9.5에서 삭제함.
- 탭: 일정 / 가계부(가계부·세부내역) / 차계부 / 가입현황(보험·통신·구독 + 카드 자동결제 + 자산·대출) / 설정.

### 1-1. 파일 구성 (v9.5~)
- `css/` — **불러오는 순서가 곧 덮어쓰기 순서**라서 순서를 바꾸면 화면이 달라짐. 새 스타일은 맨 뒤 파일(또는 해당 파일 끝)에 추가.
  `base.css`(기본·공통 부품) → `theme.css`(v7 디자인) → `report.css`(보고서) → `misc.css`(빠른 분류·PC 일정·연동 타일) → `sheet.css`(입력창) → `monthpicker.css`(월 선택 달력·반짝임)
- `js/` — 모두 일반 `<script>`(모듈 아님)라서 `const`/`function`은 파일끼리 그대로 공유됨. 순서:
  `config`(버전·Firebase 설정) → `core`(`$`, `mk`, `persist`, `render`, `toast`, `setView`, 날짜·금액 도우미) → `schedule`(일정) → `ledger`(가계부·고정/변동·세부내역·카드 문자 해석·빠른 분류) → `car`(차계부) → `sub`(가입현황·보험·카드 자동결제·자산대출·연동 규칙) → `sheet`(입력창 열기/저장/삭제·월 선택·`goTo`) → `settings`(백업·복원·데이터 이전·문자 수신·.ics) → `notify`(★주요 일정 알림 설정·기기 등록, v9.6~) → `report`(월간/연간 보고서) → `main`(탭 버튼 연결·Firebase 시작·`init()`, **반드시 마지막**)
- 주의: 파일을 불러오는 순간 바로 실행되는 코드(예: `$('#x').onchange=함수이름`)는 그 함수가 **앞 파일 또는 같은 파일**에 있어야 함. 헷갈리면 `main.js`에 두기.
- 새 파일을 추가하면 `index.html`의 `<link>`/`<script>`와 `sw.js`의 사전 캐시 목록(`addAll`)에도 추가.

## 2. 작업 원칙 (사용자 선호)
- 쉬운 한국어, 결과 중심으로 짧게. 변경하면 "무엇이 어떻게 바뀌었는지"를 항목별로 설명.
- 수정한 뒤 `APP_VERSION` 올리기. 이전 버전 백업은 git 커밋으로 대체.
- 작업이 끝날 때마다 이 파일의 §9 현재 상태/남은 할 일, §11 버전 이력을 같이 업데이트(사용자 요청).
- 수정 후 반드시 문법 검사(`js/*.js`를 `node --check` 또는 `new Function`으로 파싱)와 화면 테스트(아래 §10).
- 무한쓰기(runaway write) 방지: Firestore Spark 무료 한도 쓰기 20,000건/일(한국시간 약 17:00 리셋). 렌더 중 `persist`를 반복 호출하는 코드(자동 연동 등)는 재진입 가드(`AUTOK`) 필수. 불필요한 쓰기를 만들지 말 것.
- 기존 데이터 삭제 금지: 레거시 `items` 컬렉션(59건)은 지우지 말 것.
- 디자인: 심플하고 정돈된 느낌. 입력칸은 작고 균형 있게, 항목 카드는 짧게(버튼 최소화, 상세는 세부내역 입력창에서).
- 사용자는 GitHub에 직접 파일 업로드 후 Commit 해 왔음. v9.5부터 파일이 여러 개라 직접 올릴 땐 `css/`·`js/` 폴더도 함께 올려야 함. Claude Code가 브랜치 푸시·PR로 올리는 방식 권장.

## 3. Firestore 데이터 구조
컬렉션 `households/main/...`
- `data/{id}` — 모든 앱 데이터. id 첫 글자가 종류:
  - `e` 일정, `t` 거래(가계부), `f` 고정 항목(가계부 고정비), `m` 별도(변동 항목), `c` 차계부, `g` 가입현황, `k` 카드 자동결제, `l` 자산·대출, `zCfg` 설정, `zNtf` 주요 일정 알림 설정(`{on, days:[7,1], hr:8, tk:{기기id:{t:FCM토큰,nm,at}}}`)
- `backups` — 자동/수동 백업, `meta/*`, `inbox`(카드 알림 수신함)
- 레거시 `items` (읽기 호환 유지)
- 앱 상태 `D`(id→doc), `by(prefix)`로 id 목록, `persist(id, doc|null)`로 저장/삭제(로컬 `D` 즉시 갱신 + Firestore).

### 연동 필드 (서로 연결된 항목)
- 가입현황 `g.fx` ↔ 가계부 고정비 `f.gs` (보험 연동)
- 자산·대출 `l.fx` ↔ 가계부 고정비 `f.ls` (대출 상환/적금 납입 연동), `l.ev` = 만기 일정 id
- `f.nl = true` → 사용자가 명시적으로 연동 해제함 (자동 재연동 금지)
- 자동 생성된 g: memo `'가계부에서 자동 연동'`, id `'g'+fid.slice(1)+'a'`
- 일정 ev: `sub:id` / `evFrom`(가입현황에서 생성) / memo 마커 `'일정에서 등록'`, `'자산·대출 연동'`, `'가입현황 연동'`, `'카드 자동결제 연동'` → 화면에서는 `mShow()`로 숨김, 저장 시 `memoKeep`으로 마커 보존
- 가격 이력: 고정비 `f.h = [{f:'YYYY-MM', d:납부일, a:금액}]` (적용 시작월 기준 버전). `curV(f, ym)`이 해당 월의 유효 버전 반환 → 과거 달 금액은 보존됨(실비 인상 등).
- 보험 부가정보 `g.ins = {k:세부분류, r:'갱신'|'비갱신'|'mix', ry, pe:'YYYY-MM'(납입만기), age:보장만기나이, done:납입완료}`

## 4. 핵심 헬퍼 (`js/` — 위치는 §1-1 참고)
`persist, by, D, curV, fxFromG, gSyncF, fSyncG, endFx, endFxPaid, endFxL, lnToF, insDone, insRen, insPe, peFb, insTx, insPh, readIns, insVis, gAmt, linkOn/linkOff, markPaid, prevYm, ymAdd, TD(), toast, mk, $, $$, lnOpen, lnCalc, setLn, lnYN, openSheet(mod,id), closeSheet, goTo(m,id), lkList, lkPills, lkRender, lkHist, hintify, mpOpen/mpDraw(월 선택 달력), handleInbox/isCardMsg/parseCard/CHANNELS`
- `openSheet` 저장 핸들러는 `mod`별 분기: sub / fx / ln / cd / vx / car / led / sch.
- `autoInsLink`, `rInsAl`, `fSyncG`는 `f.ls`(대출/적금 연동 고정비)를 보험으로 오인하지 않도록 `!f.ls` 가드가 있음.
- `AUTOK` Set = `autoInsLink` 재진입 방지.

## 5. 자산·대출 ↔ 일정 ↔ 가계부 연동 규칙 (v8.8~)
| 종류 | 일정(만기일) | 가계부(월 출금) |
|---|---|---|
| 대출 | Y | Y (월 상환액, 납부일) |
| 적금 | Y | Y (월 납입액) |
| 정기예금 | Y | N |
| 기타 자산 | N | N |
- 입력창 스위치: `#lnev`(일정 연동), `#lnfx`(가계부 연동), `#lnpd`(납부일).
- 가계부 반영은 **이번 달부터**(과거 달 출금 기록은 만들지 않음).
- 가계부 고정비를 고치면 자산·대출의 월 상환액·납부일로 역동기화(`fSyncG`). 자산·대출 삭제/연동 해제 → 고정비는 지난달까지만 남김(`endFxL`), 이번 달 시작분이면 삭제. 고정비 삭제 → 자산·대출은 유지하고 연결만 해제.
- 일정의 만기일을 일정에서 직접 고쳐도 자산·대출 만기일은 안 바뀜(자산·대출이 기준).

## 6. 보험(가입현황) 규칙
- 가입일/만기일은 **모두 선택**. 만기일은 자동차보험처럼 매년 만기가 있을 때 확인용. "80세 만기"는 `보장 만기 나이`(age)에 숫자만 입력.
- 납입 완료(`ins.done`) 스위치 → 가계부 연동 자동 종료(`endFxPaid`), 갱신형은 완료 처리 불가.
- 갱신형(실비 등)은 만기 없이 계속. 금액 인상은 `금액 적용 시작월`(#gfm)로 입력 → 이전 달 금액 보존.
- 목록 카드에는 버튼을 두지 않음(연동 스위치/납입완료는 세부내역에서).

## 7. 카드 문자·알림 자동 입력 파이프라인 (작동 중)
```
카드 알림(폰) → MacroDroid(알림 트리거) → HTTP POST → Google Apps Script 중계(sms-relay.gs)
  → Firestore households/main/inbox → 앱(handleInbox/parseCard) → 세부내역에 자동 추가
```
- 확인된 채널: KB국민카드(삼성 메시지 앱 알림, 앱 "메시지", 텍스트 포함 `KB국민카드`), 삼성카드(카카오톡 알림톡, 제목 포함 `삼성카드`).
- MacroDroid: 트리거 "알림을 받으면", Body = `{not_title}` + `{notification}` (text/plain), 배터리 "제한 없음"·알림 접근 허용 필요. (RCS/장문 MMS는 SMS 트리거로 안 잡혀서 알림 트리거 방식 채택)
- 중계는 120초 내 중복 제거(md5). 채널이 꺼져 있으면 보류했다가 켜면 처리. 분류 불명 문자는 "확인이 필요한 문자"(st:'review').
- 앱 설정의 채널: sms / kakao / push (카카오·푸시 채널은 사용자가 켜야 "꺼짐"에서 동작).
- 쇼핑몰 등 '매번 확인' 사용처(v10.0~): `askShop(shop)`이 참이면 `guessCat`은 빈 값 → 자동 입력은 '미분류'. 고른 분류를 학습하지 않음(빠른 분류에서 같은 이름 일괄 적용도 안 함, 직접 입력 시 사용처 자동 분류도 안 함). 목록은 `zCfg.ask`(없으면 기본 `ASK_DEF`: 쿠팡·네이버·카카오페이·토스·11번가·G마켓·SSG·이마트·다이소 등), 설정 탭 '문자 자동수신 → 매번 분류를 확인할 사용처'에서 추가/삭제. `쿠팡이츠`는 예외(식비 자동). `cfgGet`은 `zCfg`의 다른 필드를 보존함.
- 승인/취소 파싱: `parseCard`(삼성카드 알림톡 형식 포함). 미분류는 "분류 확인이 필요한 내역" 알림 → 빠른 분류 팝업(`openUncat`)에서 바로 수정.
- 설정 매뉴얼 문서: https://claude.ai/artifact/Q1LfPmFZb2idfJ9v3tbyCy ("카드 문자·알림 자동 입력 설정 매뉴얼")

## 7-1. ★주요 일정 알림 (v9.6~)
```
앱 설정 탭(언제·몇 시·기기 등록) → data/zNtf 저장 → Apps Script(push-alarm.gs) 매시간 확인
  → 알림 시각이 지나면 하루 1번, key:true 일정 중 남은 날이 days에 맞는 것 → FCM v1 → sw.js 'push' → 휴대폰 알림창
```
- 앱: `firebase-messaging-compat.js`(10.12.2) + `getToken({serviceWorkerRegistration})`(기본 VAPID 키 사용, 콘솔 설정 불필요). 별도 `firebase-messaging-sw.js` 없이 `sw.js`가 직접 push/notificationclick 처리.
- 기기 id는 localStorage `ntdev`. 앱을 열 때 토큰이 바뀌었으면 1번만 갱신(`ntRefresh`). "테스트 알림" 버튼은 서버 없이 이 기기에서만 표시.
- Apps Script: 서비스 계정 키(.json)를 스크립트 속성 `SA_JSON`에 저장 → JWT로 토큰 발급(datastore + firebase.messaging). `setup`(매시간 트리거) / `hourly` / `testPush`. 하루 1번 보냈는지 스크립트 속성 `LAST`로 기억. 없는 기기(UNREGISTERED)는 `zNtf.tk`에서 자동 삭제.
- 쓰기량: 앱은 설정을 바꿀 때만 저장. Apps Script 읽기 하루 약 25건.
- 아이폰은 홈 화면에 추가한 앱(iOS 16.4+)에서만 가능. 사용자는 갤럭시.

## 8. UI 메모
- 입력창(`#sheet .box`)은 v9.1~9.2에서 리디자인: 구역 제목(`.sec`), 스위치(`.tg2`), 작은 입력칸(높이 42px), 하단 고정 버튼(취소/저장/삭제). 상단 삭제 버튼 없음(`#del2` 숨김, 하단 `#del`만 사용 → 실수 방지).
- 월 선택은 네이티브 `type=month` 대신 커스텀 달력(`#mpw`, `input[data-mp]` 클릭 시 열림, 값 형식 `YYYY-MM`).
- 연동 타일(`.lkp`)을 누르면 입력창이 아니라 **해당 탭/목록으로 이동**하고 항목이 2초간 반짝임(`goTo`, `.flash`). 이름 텍스트 매칭으로 대상 요소를 찾음.
- 일정 탭: "다가오는 일정" 카드 삭제됨. PC에서는 전체일정/주요일정이 달력 오른쪽에 배치.
- 라벨의 괄호 부분은 `hintify()`가 작은 회색 글씨(`.hint`)로 변환.

## 9. 현재 상태 / 미완료
- 2026-12-08: 한국어 `README.md` + 기본 점검(`tests/smoke.js`, GitHub Actions `.github/workflows/smoke.yml`) 추가(앱 코드 변경 없음).
- 작업이 끝날 때마다 이 파일의 §9 현재 상태 / §11 버전 이력 / 남은 할 일을 같은 커밋에 갱신할 것(사용자 요청).
- v9.4: 서비스워커가 버전별로 설치되고 새 버전이면 자동 새로고침(입력창이 열려 있으면 닫힌 뒤). 기존 휴대폰은 첫 업데이트 때만 앱을 껐다 켜야 할 수 있음.
- v9.5: `index.html`을 `css/`·`js/` 기능별 파일로 분리(동작·화면 변화 없음, 분리 전후 스크린샷 38장 동일 확인). GitHub Pages 반영 후 휴대폰에서 버전 9.5 표시 확인 필요.
- 사용자가 v8.x~9.3 파일을 GitHub에 올렸는지 확인 필요(과거에 설정에서 5.0으로 보인 적 있음 → 옛 파일/Commit 누락).
- 카톡/푸시 채널 활성화, 삼성카드 실결제 파싱 확인 필요.
- 현대카드 등 카드사 앱 푸시 연결(승인·취소 알림 캡처 필요).
- 데이터 중복 점검(데이터 89건 vs 과거 66/79건) — 사용자 백업 .json로 분석 예정.
- 테스트 데이터 정리: "확인이 필요한 문자"의 `test message`, 가계부의 스타벅스/테스트 3,000원, 청주도시공사 1,500원 등.
- 메리츠 분리출금 통합관리 기능은 **하지 않기로 함**.
- v9.6: ★주요 일정 알림 추가(설정 탭에서 당일/1일/3일/1주/2주/1달 전 + 알림 시각 선택, 기기 등록). **사용자가 할 일**: Apps Script 설정(push-alarm.gs.txt 맨 위 1~5단계) → 휴대폰에서 "이 기기에서 알림 받기" → testPush로 확인. 실제 휴대폰 알림 수신은 아직 확인 전.
- v9.7: 사용자 휴대폰에서 "알림 권한을 요청하는 중…"에서 멈춤(Apps Script setup은 성공) → 등록 과정을 1/3 권한·2/3 앱 준비·3/3 서버 등록으로 나눠 표시하고 단계별 제한 시간(20~30초) 후 어디서 막혔는지 안내, 이미 차단된 경우 바로 설정 방법 안내. → 원인: 사용자 브라우저는 **삼성 인터넷**, 알림 허용 요청이 막혀 있었음. 설정에서 직접 허용 후 기기 등록 성공.
- v9.8: "테스트 알림"이 반응 없던 문제 → 이미 허용됐으면 권한을 다시 묻지 않고 바로 표시, 성공/실패를 토스트로 안내. 실제 서버 알림(testPush) 수신은 확인 필요.
- v10.0: 쿠팡 같은 쇼핑몰 결제는 한 번 고른 분류를 기억하지 않고 매번 '분류 확인'으로 들어오게 함. 목록은 설정에서 고칠 수 있음. (PR 7의 v9.9와 별개 — 어느 쪽이 먼저 병합되든 버전은 10.0 유지)
- 아이디어(미구현, 우선순위 순): ① 아침 푸시 알림 확장(주요 일정 외 만기·결제 예정까지, v9.6 알림 구조 재사용) ② 월 결산·분류별 예산 ③ 자산 현황판(순자산·월별 추이) ④ 카드사 앱 푸시 연결 ⑤ 차계부 집계(연비·월별 비용·소모품 주기) ⑥ 쓰기 폭주 안전장치 + 연동 중복/누락 점검.

## 10. 테스트 방법 (네트워크 없이)
- Playwright + 크롬 + Firestore 스텁(`stub.js`)로 `index.html`을 `file://`로 열어(상대 경로 `css/`·`js/` 그대로 읽힘) `page.evaluate`로 함수 호출/스크린샷. Firebase CDN 요청은 빈 JS로 대체(route fulfill), `stub.js`를 `add_init_script`로 주입.
- 문법 검사: `for f in js/*.js; do node --check $f; done`
- 테스트 중 나오는 `hasPendingWrites`/`docChanges` 오류는 스텁 한계로 무시 가능.
- 시나리오 예: 대출/적금/예금 생성 → 일정·가계부 연동 확인; 가계부 고정비 금액 수정 → 대출 월 상환액 역반영; 연동 스위치 해제 → 고정비 종료; 보험 금액 인상(적용 시작월) → 이전 달 금액 보존.
- Claude Code 환경에서는 가능하면 같은 방식으로 스텁을 만들어 테스트하거나 로컬 서버로 열어 확인.
- **기본 점검 스크립트**: `node tests/smoke.js` → 문법 검사 + 휴대폰(390px)/PC(1280px)에서 5개 탭(sch/led/car/sub/set)이 열리는지, JS 오류가 없는지 확인. `stub.js` 사용, 외부 요청 차단. GitHub에 푸시/PR 때마다 Actions "기본 점검"이 자동 실행. 탭·섹션 id를 바꾸면 `tests/smoke.js`의 `TABS`도 같이 고칠 것.

## 11. 버전 이력 (요약)
- 8.2 빠른 분류 팝업 / 8.3 삼성카드 알림톡 파싱 / 8.4 "다가오는 일정" 제거 / 8.5 PC 일정 레이아웃
- 8.6 보험 납입완료·만기나이·가입일 라벨 수정 / 8.7 보험 연동 Y/N·금액 적용 시작월
- 8.8 자산·대출 ↔ 일정 ↔ 가계부 연동 / 8.9 금액 이력 표시·연동 타일
- 9.0 목록 버튼 제거 + 스위치 UI / 9.1 입력창 리디자인 / 9.2 칸 축소·가입일/만기일 정렬·상단 삭제 제거
- 9.3 달력형 월 선택 + 연동 타일 클릭 시 해당 화면 이동
- 9.4 서비스워커 캐시를 앱 버전에 연동(`sw.js?v=버전`), HTTP 캐시 무시 네트워크 우선, 새 버전 자동 새로고침
- (9.4, 앱 변경 없음) 한국어 README + 기본 점검(탭 열림) 자동화 추가
- 9.5 `index.html`을 `css/`·`js/` 기능별 파일로 분리, 안 쓰는 `manifest.webmanifest`·`icon-192.png`·`icon-512.png` 삭제
- 9.6 ★주요 일정 알림(설정에서 며칠 전·시각 선택, 앱이 꺼져 있어도 FCM 푸시) + `push-alarm.gs.txt`
- 9.7 알림 기기 등록이 멈추지 않도록 단계 표시·제한 시간·차단 시 안내 추가
- 9.8 테스트 알림 버튼: 권한 재요청 없이 바로 표시 + 결과 안내
- 10.0 쇼핑몰(쿠팡 등) 결제는 분류 학습 없이 매번 확인 + 설정에서 '매번 확인할 사용처' 목록 편집
