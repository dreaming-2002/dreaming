# 버전 기록 (HISTORY)

버전이 오를 때마다 **무엇이 바뀌었는지 + 바뀐 파일**을 1~3줄로 남깁니다.
**새 항목은 맨 위에** 추가합니다. 다음 작업은 이 파일 맨 위 몇 개만 보고 시작하면 됩니다.
(더 자세한 옛 설명이 필요하면 `git log -p CLAUDE.md` 또는 해당 PR을 보세요. 2026-12-13 이전의 긴 설명은 그 시점 CLAUDE.md §9에 있었음.)

쓰는 형식:
```

## 11.38 · 2026-12-20
- 가계부 결제금액을 일정 달력과 같은 기준으로(사용자 2026-12-20): 카드로 내는 고정비는 사용월엔 사용금액, 결제는 다음 달 카드 출금 때(`payOf`에 `pcNow`·`pcPrev`). 통장·청주페이 고정비는 그대로 같은 달. 카드 줄(카드사별)엔 안 합치고 '카드·청주페이로 내는 고정비' 칸에 지난달분으로 따로(지난달에만 있던 연간·끝난 항목은 'N월분' 줄, `ledCalc().EX`). 명세서·출금 비교(`expOf`·`cardPays`)는 예전처럼 합산. 월간 보고서도 같은 기준. 실제 백업으로 12월·1월 가계부 결제 = 달력 결제 확인.
- 파일: js/ledger.js, js/schedule.js, js/report.js, js/config.js, CLAUDE.md

## 11.37 · 2026-12-20
- 위쪽 '보험료가 바뀌었어요' → '🔁 고정비 금액이 바뀌었어요'(`rInsChgAl`): 통장 자동이체뿐 아니라 카드·청주페이로 낸 고정비도, 결제 확인(`cf[ym]`) 실제 금액이 그 달 고정비 금액과 다르면 '가격이 올랐어요 · 새 금액으로 바꿀까요?'. '새 금액으로' = 그 달부터 가격 이력 추가(지난 달 그대로, 연결된 가입현황 금액도), '이번 달만' = `cf.ok:1`. 갱신형 보험은 예전처럼 1·3·5년 묻기. 카드 항목·대출 연동·직접 확인은 뺌.
- 파일: js/cards.js, js/config.js, CLAUDE.md

## 11.36 · 2026-12-20
- 가계부 결제 확인 글씨 색: 테스트 기간 달(2026-12까지)은 오늘보다 앞 날짜 줄을 확인된 것처럼 진하게(`tstPast`, 화면만·저장 안 함). 사용자: 지난 건 시험할 수 없으니 오늘 이후가 제대로 되는지 보려고.
- 별도 관리 칸(관리비·현금·청주페이)은 이미 오간 돈이라 연한 글씨 없이 늘 진하게(사용자).
- 파일: js/ledger.js, js/config.js, CLAUDE.md

## 11.35 · 2026-12-20
- 가계부 칸(고정비·카드·청주페이 고정비·별도 관리) 줄의 '✓' 표시를 없애고 글씨 색으로: 결제 확인 전은 연한 회색(`.tli.wait`), 확인되면 진한 글씨 + 금액 굵게(사용자: 체크 표시가 지저분). 카드 '사용분' 보기의 카드 줄과 '그 밖의 지출'·'청주페이 합계' 줄은 늘 진하게.
- 파일: js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.34 · 2026-12-20
- 일정 달력 칸 높이를 11.32 그대로 되돌림(사용자: 달력이 작아 보임 — 일정 많은 줄이 88px → 64px로 줄었었음). 하루 2개 일정 글씨 축소·'+N' 숫자 옆 이동은 뺌, 날짜 숫자 맨 위 맞춤은 유지(`.n` 여백·`.more` 줄로 예전 높이와 같게).
- 파일: css/monthpicker.css, js/config.js, CLAUDE.md

## 11.33 · 2026-12-20
- 지난 일정 '확인·완료' 알림은 만료·갱신 같은 것만(`needCk`: 분류 통신·카드·보험·차량 또는 제목에 만료·만기·갱신·마감·납부·제출·신청·해지·검사). 생일·모임·병원 등은 지나면 저절로 끝(위쪽 알림·달력 빨간 표시 없음).
- 일정 달력 날짜 숫자를 늘 맨 위 같은 높이로(`.cal:not(.money) .day` flex), 하루 2개 이상이면 휴대폰에서 일정 글씨를 조금 줄이고 '+N'은 숫자 오른쪽 위로. '+ 추가' 떠 있는 버튼을 작게(`#add`).
- 파일: js/schedule.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.32 · 2026-12-20
- 세부내역 '분류별' 지난달 비교: 줄마다 '지난달 +2만원 / -5.9만원 / 없음'(빨강=늘어남, 초록=줄어듦), 막대 뒤에 지난달 길이를 회색으로 겹침(`.dcb b`), 맨 아래 '회색 막대는 지난달 금액 · 지난달에만 있던 분류'(`.dcg`).
- 이 비교만 2026-12부터 씀(`DCMP0`, 사용자: 12월 사용내역은 제대로 입력함) → 2027년 1월에 12월과 비교. 보고서·자금 흐름의 `isTest` 규칙은 그대로.
- 파일: js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.31 · 2026-12-20
- 차계부 정비 이력: 진한 색 배지 대신 작은 색 점 + 회색 글자(`.ddc`, 세부내역과 같게), 타일 바탕 흰색·왼쪽 색 띠 없앰(`#cl .tile`). '다음 정비 예상' 타일은 그대로.
- 파란 카드 주행거리 'km'를 작은 글씨로(`#cm i`, 10만 km 넘어도 안 잘림). '타이어 연식' 칸을 '타이어' 칸 안 한 줄('타이어 제조 N년 지남', 5년 넘으면 빨간 '점검 권장')로 합침 — 타이어 칸이 없을 때만 따로.
- 파일: js/car.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.30 · 2026-12-20
- 세부내역(분류별 펼친 목록·일자별·금액순·검색 결과)에서 자동 입력 표시 📩를 뺌(사용자: 없이 보는 게 깔끔). 원문은 내역을 눌러 연 입력창 '📩 자동 입력 정보'에서만.
- 파일: js/ledger.js, js/config.js, CLAUDE.md

## 11.29 · 2026-12-20
- 세부내역 '일자별': 날짜마다 흰 타일 하나(‘12월 19일 토요일’ + 그날 합계, 안에 내역 줄). 분류는 진한 색 배지 대신 작은 색 점 + 회색 글자(`.ddc`, 금액순도 같음). PC는 타일 두 칸.
- 세부내역 '분류별': 색깔 타일·여러 색 막대 대신 월간 보고서 '분야별 지출'처럼 한 목록(색 점 · 이름 · 건수 · 금액, 아래 얇은 비중 막대 · % · 지난달 대비). 누르면 그 줄 바로 아래에 사용처별 내역(`rDetTiles`, `.dcl/.dcr/.dcx`). 기간(연·범위) 보기도 같은 목록.
- 파일: js/ledger.js, css/monthpicker.css, css/pc.css, js/config.js, CLAUDE.md

## 11.28 · 2026-12-20 · PR 136
- 가계부와 세부내역의 '사용' 합계가 다르던 문제: 세부내역엔 있는데 가계부 '사용'엔 안 잡히던 지출 — ① 카드 체크가 꺼진 지출(청주페이 아님) ② 카드 지출인데 그 달 가계부 카드 항목에 안 잡힌 것(카드 항목 시작월이 다음 달 등) → 보라색 별도 관리 칸 '그 밖의 지출 · N건' 한 줄(`cashTx`·`cashSum`·`cashRow`, `vxView`에 포함). 펼치면 줄마다 이유('카드 체크 꺼짐'/'이 달 카드 항목 없음'), 누르면 내역 입력창. 달력·월간 보고서도 같은 기준.
- 파일: js/ledger.js, js/schedule.js, js/report.js, js/config.js, CLAUDE.md

## 11.27 · 2026-12-20 · PR 135
- 11.25의 별도 항목 '청주페이로 냈어요' 체크를 뺌(사용자: 육거리떡집은 온누리상품권이라 청주페이가 아니었음 — 착각). '낸 것으로 표시는 고정비만'·금액 한 줄 고정은 그대로.
- 파일: index.html, js/sheet.js, js/config.js, CLAUDE.md

## 11.26 · 2026-12-20
- 같은 카드사 결제예정 문자가 두 폰에서 와도 따로 셈: 문자에 적힌 받는 사람('김*해님')이 다르면 따로 저장해 합침(`f.bl[ym].P`={'김*해#':300,…}, 청구액 `a`=합계), 같은 사람·똑같은 글(가족카드)이면 한 번만. 이름이 없으면 글 지문으로 구분(`billKey`). 삼성카드 알림서비스 300원+배우자 300원=600원.
- 카드 입력창에 '문자 합계: 김*해 300원 + 이*희 300원' 표시, 알림에 '문자 2건 합계'.
- 파일: js/cards.js, js/config.js, CLAUDE.md

## 11.25 · 2026-12-20 · PR 133
- 별도 항목(`m`) 입력창에 '청주페이로 냈어요' 체크(`#vlp` → `m.au='lp'`): 체크한 항목은 보라색 칸에서 따로 안 보이고 '청주페이 합계' 한 줄에 들어감(세부내역엔 그대로 한 건씩). 보라색 칸 '+ 추가'로 넣은 청주페이 결제(예: 육거리떡집)를 합계로 옮길 때 사용.
- '✓ N월 낸 것으로 표시'는 고정비(`f`)에만(사용자: 별도 항목은 변동이라 필요 없음).
- 가계부 칸 줄의 금액은 한 줄로 오른쪽 고정(이름이 남은 자리를 씀).
- 파일: index.html, js/sheet.js, js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.24 · 2026-12-20 · PR 132
- 청주페이(고정비 아닌 결제)는 세부내역 거래로(`t`, `card:false`, `lp:true`, 사용처·분류 그대로 — 예 'A떡집 · 식비'). 가계부 별도 관리 칸엔 '청주페이 합계 · N건' 한 줄(`vxView`·`lpSum`, 눌러서 펼침 `lpRow`). 11.23의 별도 항목(`m`, `au:'lp'`)은 합계에 넣고 칸에선 숨김(데이터는 그대로). 거래 입력창에 '청주페이' 체크(`#lpk`). 달력·월간 보고서도 같은 합계.
- '카드로 내는 고정비' → '카드·청주페이로 내는 고정비'(`fxGk`에 `lpOf`). 납부 방법을 달마다(`f.ph=[{f,pc}]`, `pcRaw`/`pcOf(it,ym)`/`lpOf(it,ym)`): 입력창 '변경 적용 시작월'부터 바뀌고 지난 달은 그대로.
- 고정비·별도 항목 입력창에 '✓ N월 낸 것으로 표시'(직접 확인 `cf[ym]={d,a,s:'직접 확인',m:1}`, `cfMan`) — 무통장입금처럼 알림으로 못 알아보는 것.
- 파일: js/ledger.js, js/settings.js, js/sheet.js, js/schedule.js, js/report.js, index.html, js/config.js, CLAUDE.md

## 11.23 · 2026-12-20 · PR 131
- 고정비 납부 방법에 '청주페이' 추가(`f.pc='lp'`, `lpOf` — 카드가 아니라 `pcOf`는 ''). 비고에 '청주페이'가 적힌 예전 항목도 청주페이로 보임(저장 안 함). '학원비 추가' 안내도 납부 방법을 청주페이로 채움.
- 청주페이 결제 알림은 금액만 맞을 때 납부 방법이 청주페이인 항목을 먼저(있으면 그것만) 확인(`fxHit`). 이름이 맞으면 예전처럼 납부 방법과 상관없이 확인(카드로 낸 학원비 포함). 카드 알림은 카드 고정비, 청주페이 알림은 카드 아닌 고정비.
- 고정비가 아닌 청주페이 결제(장보기 등)는 '관리비·현금·청주페이 (별도 관리)'에 자동으로 한 줄(`m`, `au:'lp'`, 이름 '청주페이 · 사용처', id `'m'+txId`라 두 폰에서 와도 1건). 취소 알림이면 그 줄을 지움. 이런 자동 줄은 결제 확인 대상에서 뺌.
- 파일: js/ledger.js, js/settings.js, js/sub.js, js/sheet.js, js/config.js, CLAUDE.md

## 11.22 · 2026-12-20
- 카드값 통장 출금 인식: KB스타뱅킹 출금 알림에 'OO카드'(현대카드·KB카드 등)가 있으면 그 카드의 그 달 실제 결제금액으로 저장(`parseCdW`·`applyWd`, `f.wd[ym]={a,d,at,L}`). 청구액 우선순위 직접 입력 > 통장 출금 > 결제예정 문자(`billOf`), 출금일도 달력에 반영(`cDay`). 체크카드 출금은 뺌. 가계부 카드 줄에 ✓.
- 차이 맞추기: 통장 출금이 들어오면 19일을 기다리지 않고 바로 위쪽 알림. '청구할인'(차액 전부 카드할인) / '다른 이유'(보정 ± 금액 직접, `cl.a`, 이름 '카드 보정')(`clPick`). 지난달 청구할인과 차이가 ±1,000원 안이면 자동으로 청구할인 마감(`clAuto`). 카드 입력창에 '마감 취소'·'통장 출금 기록 지우기'.
- 안드로이드 앱: 출금 알림은 '카드' 글자가 있어도 보냄(APK 다시 설치 필요).
- 파일: js/cards.js, js/settings.js, js/ledger.js, js/report.js, css/monthpicker.css, js/config.js, android/…/NotiService.java, CLAUDE.md

## 11.21 · 2026-12-20
- 실제 KB 거래내역(사용자 화면)에 맞춤: 줄임말 '현대해'·'DB손'·'우체 0 0 2건' 인식(`INSCO`, 앱 `INS`). 거래 이름(`lb`, 예 '메리츠통합001')을 결제 확인 `cf.n`에 남기고, 금액이 같은 보험끼리는 지난번과 같은 이름 쪽 먼저(`insLastN`).
- 합산 출금: 한 건과 안 맞으면 같은 보험사 몇 건의 합계와 같은지 보고 모두 확인(`insHitW` multi, `insUpd`).
- 파일: js/cards.js, js/settings.js, js/ledger.js, js/config.js, android/…/NotiService.java, CLAUDE.md

## 11.20 · 2026-12-20
- 보험료 통장 자동이체 인식: KB스타뱅킹 **출금** 알림에 보험사 이름(메리츠·현대해상·우체국 등 `INSCO`, 뒤 숫자 '1101'은 무시)이 있으면 그 보험 고정비에 '✓ 결제 확인'(`cf[ym]`, `b:1`=통장)만 — 새 지출은 안 만듦(`parseWdr`·`insHitW`, js/cards.js). 비갱신형은 금액이 같아야, 갱신형은 ±10%(갱신 달이면 ±30%). 맞는 보험이 없으면 '확인이 필요한 문자'.
- 갱신형 금액이 다르면 위쪽 '🔁 보험료가 바뀌었어요'(`rInsChgAl`): 주기를 모르면 1년/3년/5년/이번 달만, 알면 새 금액으로/이번 달만, 갱신 달이 아니면 '갱신 달이 아닌데 바뀌었어요'. 고르면 그 달부터 가격 이력 추가 + `ins.ry`·`ins.rm`(마지막 갱신 달) 저장 → 다음 갱신 달 자동 계산(`renIs`/`renNext`), 가입현황에 '다음 갱신 YYYY.MM'·'✓ 12월 통장 출금 확인'.
- 안드로이드 앱: KB스타뱅킹 출금 알림은 보험 글자가 있을 때만 보냄(APK 다시 설치 필요).
- 파일: js/cards.js, js/settings.js, js/ledger.js, js/sub.js, js/sheet.js, js/core.js, css/monthpicker.css, index.html, js/config.js, android/…/NotiService.java, android/…/SetupActivity.java, CLAUDE.md

## 11.19 · 2026-12-19
- 카드 자동결제 타일 글자가 비정상적으로 크던 것 고침: 타일 클래스 `big`에 파란 화면용 공통 `.big`(36px·자간 -1.4px)이 같이 걸려 카드 이름·'수정' 버튼이 커지고 작은 글씨 띄어쓰기가 붙어 보였음 → `.tile.big`에서 되돌림. PC에선 '안 정한 자동이체' 안내를 한 줄 전체로.
- 파일: css/monthpicker.css, css/pc.css, js/config.js, CLAUDE.md

## 11.18 · 2026-12-19
- 카드 자동결제를 고정비 건별로 연결(`k.fx`=고정비 id 목록): 입력창 순서 카드 이름 → 유효기간 → 가계부 카드 → 그 카드 고정비 체크 목록(`cdAuto`, `#cdfl`) → 그 밖의 자동결제. 같은 KB 청구라도 내 카드·가족카드를 따로 등록해 나눠 고름. `k.fx`가 없는 11.16 저장분은 다른 카드가 고르지 않은 것 전부(`kLinked`).
- 어느 카드에도 안 고른 고정비는 '어느 카드인지 안 정한 자동이체' 줄(`kSug`/`kUsed`)로 남음. (11.17은 입력칸 정리 PR이 씀)
- 파일: index.html, js/sub.js, js/sheet.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.17 · 2026-12-19 · PR 125
- 입력창 짧은 칸 두 개를 한 줄에(`.row.r2`, css/monthpicker.css 끝): 고정·변동·가입 '금액|납부일'(`#fdr`, 연간이면 금액 한 줄 + '결제 월|결제일'), 고정비 '시작월|종료월'(`#fer`), 가계부·차계부 '금액|날짜'(`#awled`·`#adr`로 `#dr`을 옮김), 대출 '원금|잔액'·'월 상환액|납부일', 보험 '납입 만기|보장 만기 나이'. 긴 예시가 있는 칸(구분·비고·사용처 등)은 그대로 한 줄.
- `openSheet`가 모드마다 `#aw`·`#dr` 위치를 옮김(led→#awled, car→#adr, fx/vx/sub→#fdr 맨 앞, 그 밖은 `#dh` 앞으로 `#dr` 되돌림).
- 파일: index.html, js/sheet.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.16 · 2026-12-19
- 가입현황 카드 자동결제(k)에 '가계부 카드 연결'(`k.fc`, 없으면 카드사 이름으로 짐작 `kGuess`, '-'=연결 안 함). 가계부에서 그 카드로 내는 고정비(`f.pc`)가 자동결제 사용처에 '가계부' 표시로 자동으로 보이고(저장 안 함, `kItems`/`kAuto`), 유효기간 알림·변경 완료 개수에도 들어감.
- 카드로 내는 고정비가 있는데 등록 안 된 카드는 카드 자동결제 목록·한눈에 보기에 '등록' 줄(`kSug`/`kAdd` → 이름·연결 채운 입력창, 유효기간만 넣으면 됨).
- 파일: index.html, js/sub.js, js/sheet.js, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.15 · 2026-12-19
- 연간 결제에 '다음 해 갱신: 자동 갱신 / 갱신 안 함(해지 예정)'(`g.ar='off'`, `g.ae`=가계부에 남는 마지막 달). 해지 예정이면 연동 고정비 `f.en=g.ae` → 다음 결제부터 가계부에 안 나감, 목록은 '12월 25일 갱신 안 함 · D-6', 날짜가 지나면 '해지됨'(합계 밖).
- 자동 갱신 14일 전부터 위쪽 알림 '🔁 곧 자동 갱신되는 연간 결제' — '계속'(`g.ak`=그 결제일, 알림 끔) / '해지'(`yrSetOff`). `rYrAl`(render에서 호출).
- 파일: index.html, js/sub.js, js/sheet.js, js/core.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.14 · 2026-12-19 · PR 122
- 가입현황 입력창에 '결제 주기' 월간/연간 버튼(`g.cy='y'`, `g.pm`=결제 월 1~12). 연간이면 금액은 '연 결제액', 가계부 고정비(`f.cy`/`f.pm`)는 결제 월에만 나옴(`fxList`). 월로 나눈 금액은 안 씀(사용자: 가계부와 헷갈림) — 목록은 '연 59,400원 · 3월 결제(가까우면 D-n)', '월 납부' 합계엔 월간만, 연간은 '연간 결제 N건 · 연 X원' 줄로 따로(`sumTx`·`yrTx`·`yrPayTx`).
- 파일: index.html, js/sheet.js, js/sub.js, js/ledger.js, js/config.js, CLAUDE.md

## 11.13 · 2026-12-19
- 일정 입력창 '★ 주요 일정' 체크 없앰(숨은 칸으로 예전 값만 보존), 설정 일정 알림 '어떤 일정?'(전체/★만)·.ics '★만 내보내기' 없앰 → 늘 모든 일정. 예전에 '★만'으로 저장돼 있으면 설정 화면이 한 번 `all:true`로 저장(`ntAllFix`).
- 파일: index.html, js/notify.js, js/settings.js, js/config.js, CLAUDE.md

## 11.12 · 2026-12-19 · PR 120
- 일정 탭 '★ 주요 일정 / 전체 일정' 두 버튼을 '주요 일정' 하나로 합침 → 모든 일정이 보임(★ 거르기 없앰, 목록의 ★ 표시도 뺌). 접힌 버튼은 한 줄 전체: 왼쪽 '주요 일정 N건', 오른쪽 가장 가까운 일정 'D-1 · 제목'(`rKey`, `.kmt`/`.kmn`). 펼치면 '일정 한눈에' 제목 숨기고 버튼이 제목 역할(▴).
- 일정 입력창 '★ 주요 일정' 체크와 알림·.ics '★만' 설정은 그대로 둠(→ 11.13에서 없앰).
- 파일: index.html, js/schedule.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.11 · 2026-12-18 · PR 119
- 카드사 모름뿐 아니라 모든 카드 줄(삼성·KB 등)을 누르면 그 카드 내역이 펼쳐짐(`unkO` Set, 카드별). 다른 카드로 '옮기기' 가능, 카드 입력창은 펼친 안쪽 '카드 설정' 버튼.
- 파일: js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.10 · 2026-12-18 · PR 118
- 가계부 카드 칸 '카드사 모름' 줄을 누르면 그 안 내역(날짜·사용처·금액)이 펼쳐짐(`unkList`). 줄마다 카드사를 고르면 `t.cn` 저장 → 그 카드로 옮겨짐(할부는 묶음 전체). 내역을 누르면 입력창.
- 파일: js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 버전 · 날짜 · PR
- 바뀐 점 (핵심 함수/필드)
- 파일: 바뀐 파일들
```

---

## 11.9 · 2026-12-18
- 가계부 카드 칸 단순화: 설명 줄(건수·결제·📩 문자 인식·📌 고정비·'+고정 따로') 빼고 제목·합계·카드별 줄만. 카드사 없는 옛 항목은 '카드사 모름'.
- 명세서가 내역보다 1,000원 이하로 많으면(알림서비스 300원 등) 마감 질문 없이 사용월에 '알림서비스' 줄을 자동으로(`clAdj`, `clWhy`) → 사용 = 결제.
- 수입 칸 '💰 임금 ⇄' → '임금 | +기타' 두 칸 스위치 모양(`incTg`, 고른 쪽이 흰 바탕). 누르면 바뀌는 건 그대로.
- 파일: js/ledger.js, js/cards.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.8 · 2026-12-18
- 고정비와 겹친 카드 내역 정리: 납부 방법을 정하기 전에 들어온 카드 내역(예: SK텔레콤 2건)이 카드로 내는 고정비와 같은 돈이면 가계부 위쪽 알림 → '합치기'(고정비 결제 확인으로 바꾸고 카드 내역 삭제, 삭제 전 백업) / '아니에요'(`t.ovNo`). `fxOvList`·`rFxOvAl`.
- 통신비 인식 넓힘: 이름에 '약정·요금제'가 있거나 가입현황 분류가 통신이면 통신사 이름으로 알아봄. 같은 이름 항목이 여럿이면 금액이 같거나 가까운 것부터(아빠·엄마 선택약정).
- 카드 타일: 카드사 없는 카드 항목은 '카드사 모름 (이름)'으로, 카드 줄 옆에 '(+고정 ○원 따로)'.
- 파일: js/ledger.js, js/settings.js, js/core.js, js/config.js, CLAUDE.md

## 11.7 · 2026-12-18
- 가계부 '자금 흐름'에 2026년 12월(테스트 기간 마지막 달)도 결제·사용·수입 금액이 보임(`rYr`, `x.sh`). 줄에 '테스트' 표시·빗금 배경, 합계·다른 달 비교(맨 아래 합계·위쪽 칸)엔 그대로 안 넣음. 1~11월은 전처럼 '테스트 –'.
- 파일: js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md, HISTORY.md

## 11.6 · 2026-12-18 · PR 114
- 가입현황(통신·구독 등) 입력창 '가계부 고정비로 넣기' 아래에 **납부 방법**(계좌이체·통장 / 카드 · 카드 이름) 추가 → `g.pc`, 연동 고정비 `f.pc`와 서로 맞춤(`fxFromG`·`fSyncG`). 카드로 고르면 결제 알림 겹침 막기·'카드로 내는 고정비' 대상, 계좌이체는 인식 안 함.
- 파일: js/sheet.js, js/sub.js, js/ledger.js, js/config.js, CLAUDE.md

## 11.5 · 2026-12-18
- 명세서 금액으로 마감하면 사용월(결제 전달)에 '카드할인'(−)·'연회비·이자 등'(+) 줄이 생겨 사용 합계 = 결제금액(`clAdj`, `useOf`·`fxTx` 화면 계산만, 저장 안 함, 분류 이름도 '카드할인'). 포인트 현금화는 사용자가 다음 달 기타수입으로 직접 입력.
- 파일: js/cards.js, js/ledger.js, js/report.js, js/config.js, CLAUDE.md, HISTORY.md

## 11.4 · 2026-12-18
- 카드 결제 마감: 결제월 19일(카드 대금이 다 빠진 뒤)부터, 결제예정 문자와 내역 합계가 1,000원 넘게 다른 카드만 위쪽 알림 '○월 사용분 카드 결제, 얼마로 마감할까요?' → '명세서 금액'(차이는 청구할인 등) / '내역 합계' 중 고름. 지난달 결제분이 안 끝났으면 계속 뜸. 예전 '결제예정금액이 달라요' 알림(19일 전에도 뜨던 것)은 이걸로 바뀜.
- 저장 `f.cl[결제월]={k:'b'|'t',df,at}`(`setCl`, `clRows`, `CLDAY`=19). 'b'면 결제금액=명세서, 't'면 `payOf`가 내역 합계 사용. 사용 내역은 안 고침. 카드 입력창 '결제 마감'에서 다시 바꿀 수 있음('차이 그대로 두기' 버튼 대신). 옛 `bl.ok`(알림 끔)는 그대로 존중.
- 파일: js/cards.js, js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md, HISTORY.md

## 11.3 · 2026-12-18
- 카드 결제예정금액과 앱 계산 차이가 1,000원 이하면 '✓ 거의 같음'으로 봄(카드 문자 알림 이용료 월 300원 안팎 등, 명세서에만 찍힘): `BILLTOL`·`billNear`·`billOff`. 위쪽 차이 알림(`rBillAl`)·말일 내역 옮기기 제안·'차이 그대로 두기' 버튼은 1,000원 넘을 때만.
- 결제금액은 예전처럼 명세서(결제예정 문자) 금액 그대로(`payOf`) → 쓴 게 없어도 300원이 오면 가계부·달력 결제금액에 300원.
- 파일: js/cards.js, js/config.js, CLAUDE.md, HISTORY.md

## 11.2 · 2026-12-18
- 설정에 '차량 관리' 타일(`#stp-car`, `rCarm`): 새 차 추가(이름·지금 km·그림 세단/해치백/SUV), 이름 바꾸기, ↑ 순서, '보관'(차 선택에서만 숨김, 기록 그대로, '꺼내기'로 복귀). 기록 0건인 보관 차만 '삭제'. 저장은 `zCfg.cars=[{k,nm,s,h}]`(없으면 옛 3대 `CARS0`).
- 차 선택(`#vs`)·입력창 차량 칸(`#v`, `carOpts`)을 목록으로 만듦. 기록의 `veh`는 그대로 키(옛 차는 이름, 새 차 'n…') → 이름을 바꿔도 기록은 안 고침. 주행거리 문서 `vidOf`, 사진 `photoId`.
- 파일: index.html, js/car.js, js/sheet.js, js/main.js, js/core.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 11.1 · 2026-12-18
- 모든 국내 카드사 결제 알림 인식(사용자: 가진 카드만 말고 다 — 문자·카톡·앱 푸시 공통): 카드사 이름 목록 `CNM`/`CNM1`(js/ledger.js)로 `parseCard`·`CARDNM`·`CNOISE`·`splitMsgs`를 묶음(롯데·하나·우리·BC·씨티·IBK·카카오뱅크·토스뱅크·케이뱅크·지방은행 카드 등). `CARDCO`에 카드사 추가(설정 '다른 카드사'), `txCo`는 원문의 카드사를 먼저 봄.
- 광고 거르기: `adHard`((광고)·수신거부·080 → 버림), `adSoft`(이벤트·캐시백·카드론 등 + 승인·시각 없음 → '확인이 필요한 문자'). `parseBill`은 시각이 있는 결제 알림·광고를 결제예정으로 안 읽음.
- 안드로이드 앱: 기본 글자 `ALL_CARDS`(문자·카톡·앱 푸시), `DEF_VER` 4로 예전 저장값에 자동으로 더함. 카드 글은 금액+결제 말(`PAY`)이 있어야, 광고(`AD`)는 안 보냄, 카톡은 알림 제목(보낸 곳)이 카드사일 때만. **앱 업데이트(APK 다시 설치) 필요.**
- 파일: js/ledger.js, js/cards.js, js/settings.js, js/config.js, android/…/Prefs.java, NotiService.java, SetupActivity.java, CLAUDE.md

## 11.0 · 2026-12-18
- 세부내역 '고정비 빼기'는 고정비만 뺌: 별도 항목(현금·청주페이·관리비·경조사 현금 등)은 남고 위 '사용' 금액에서도 안 빠짐(`detFx`, `fxTxSum(ym,nf)`). 별도 줄 표시는 '📌 별도' → '💵 별도'. 일정 탭 목록은 원래부터 별도를 안 뺌(확인).
- 버전 번호: 10.99 다음이라 11.0(`vCmp`는 점으로 나눈 숫자 비교라 문제없음).
- 파일: js/ledger.js, js/config.js, CLAUDE.md

## 10.99 · 2026-12-18
- 세부내역 정리(사용자 시안 확인): '고정비 빼기'(`#dnf`)를 🔍 밖 보기 버튼(분류별·일자별·금액순) 옆으로. 평소엔 제목 '12월' 숨김(달은 위 파란 카드). 🔍 창은 작은 검색칸·정렬·'기간' 버튼(`#dpb`) 한 줄, 기간 칸(`#dqpw`)은 버튼을 눌러야 펼침.
- 파일: index.html, js/ledger.js, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.98 · 2026-12-18
- 고정비·별도(현금 사용·관리비·청주페이 등) 입력창에 '분류' 칸(`#fcat`, `fcatFill`) → `f.cat`/`m.cat` 저장. 빈 값은 '자동 (추측 분류)'(이름으로 `fxCat`). 세부내역은 고른 분류로 묶음. 카드 항목엔 저장 안 함.
- 세부내역 🔍 안 '고정비 빼기'(`#dnf`): 일정 탭 결제·사용 목록과 같은 설정(`calnf`)을 같이 씀. 켜면 고정비·별도 줄을 빼고 위 '사용'도 그만큼 뺌, 파란 카드 아래에 '고정비 뺌' 표시.
- 파일: index.html, js/ledger.js, js/sheet.js, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.97 · 2026-12-18
- 세부내역에 고정비·별도 항목(학원비·통신비·관리비·현금·청주페이 등)도 넣음(사용자: 카드 내역만 나옴). 저장 안 하는 화면용 줄(`fxTx`, '📌 고정비/별도', 결제 확인된 달은 ✓·실제 금액 `cfAmt`), 분류는 이름으로 추정(`fxCat`), 누르면 그 항목 입력창(`detOpen`). 카드 항목 자체는 뺌(내용이 카드 내역이라 겹침). 위 파란 카드 '사용'도 포함.
- 카드 합계·결제예정 비교(`cardSum`·`payOf`)는 그대로. 일자별·금액순 제목은 '12월'만.
- 파일: js/ledger.js, js/config.js, CLAUDE.md

## 10.96 · 2026-12-18
- 세부내역 '선택한 달·올해' 버튼 줄 없앰(사용자: 위 파란 화면 달과 같음, 칸 아끼기). 늘 위에서 고른 달(`dper`='m'), 다른 기간은 🔍 안 '기간'(시작~끝 달, 'r'). 🔍는 분류별·일자별·금액순 옆으로 옮김, 제목은 '12월'처럼 짧게.
- 🔍를 펼치고 정렬(최신·오래된·금액 높은·낮은순)을 바꾸면 검색어 없이도 그 기간 내역을 정렬해 보여 줌(`rDetFind`). 자료는 그대로.
- 파일: index.html, js/ledger.js, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.95 · 2026-12-18
- 가계부 탭 '표 보기' 없앰(사용자: 화면 단순하게). 고정 항목은 늘 타일 보기(`rFx`→`rFxTiles`). 타일/표 전환 버튼(`#fv`)·`fview`·표 그리기·`rInTbl`·표 전용 CSS(.fg/.fr/.fsum) 삭제. 저장된 자료는 그대로.
- 파일: js/ledger.js, js/main.js, js/core.js, index.html, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.94 · 2026-12-18
- 고정비·별도 항목 이름 앞에 사람 표시('아빠 · 실비보험', '큰딸 · 영어학원'). 입력창 '누구 것'(아빠·엄마·큰딸·작은딸)으로 고름 → `f.who`/`m.who`, 없으면 연결된 보험의 피보험자(`fxWho`, `fxNm`, `fwDraw`). 예전엔 보험만 이름 뒤에 붙였음.
- 결제 알림 이름 맞추기는 원래 이름으로(`rawNm`, js/settings.js).
- 파일: js/ledger.js, js/sheet.js, js/settings.js, index.html, js/config.js, CLAUDE.md

## 10.93 · 2026-12-18
- 고정비 결제 알림 날짜 어긋남 허용: 출금일이 납부일과 ±며칠 달라도(달을 넘어가도) 앞뒤 달 항목까지 보고 납부일이 가장 가까운 항목에 결제 확인(`fxHit`, 이름 일치 ±10일·금액만 일치 ±5일). 1일 학원비를 전달 29일에 내도 이번 달 학원비로 확인. 취소도 앞뒤 달에서 찾음(`cfUndo`).
- 통신비 항목은 통신사 이름(SK텔레콤·KT·LG U+, 카드 내역 'SK텔레콤-자동납부')으로 알아봄. 확인된 달은 고정비를 실제 결제 금액으로 셈(`cfAmt` → payOf·useOf·pcSum·달력).
- 파일: js/settings.js, js/ledger.js, js/cards.js, js/schedule.js, js/config.js, CLAUDE.md

## 10.92 · 2026-12-18
- 고정비 카드결제 겹침 막기: 결제 알림(청주페이·모든 카드)이 고정비·별도 항목이면 새 지출 대신 그 항목 `cf[YYYY-MM]={d,a,s,c}`에 결제 확인만(`fxHit`·`nmHit`, js/settings.js). 사용처 이름(항목 `kw` '결제 알림 사용처' 또는 '영어학원'→'영어') 우선, 금액은 청주페이=같은 금액 / 신용카드=납부 방법이 그 카드인 고정비 ±5일. 신용카드로 낸 달은 그 카드 청구에 포함(`pcAt`, `pcSum`). 취소 알림은 확인을 지움(`cfUndo`), 같은 날·금액 중복 알림은 버림.
- 가계부 '카드로 내는 고정비' 묶음(타일·표, `fxGk(it,ym)`='pcd'), 카드 줄에 '📌 고정비 따로'. 입력창에 결제 확인 표시 + '확인 지우기'(`cfFill`). 별도 항목 수정 때 cf가 지워지던 문제도 고침.
- 파일: js/settings.js, js/ledger.js, js/cards.js, js/schedule.js, js/sheet.js, index.html, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.91 · 2026-12-18
- 가족카드 결제가 두 폰에서 거의 동시에 들어와 2건이 되던 문제: 자동 입력 문서 id를 '날짜·금액·사용처'로 정함(`txId`) → 서버 트랜잭션이 이미 있으면 건너뜀. 입금도 같음. 문자+카톡 동시 도착도 1건.
- 파일: js/settings.js, js/config.js, CLAUDE.md

## 10.90 · 2026-12-18
- 카드 문자·입금 알림을 **가족 폰에도**: 휴대폰 앱이 가계부로 보낸 뒤 일정 알림 Apps Script(웹 앱 `doPost`)로 알림 글을 보내면, 수신 키 확인 후 일정 알림에 등록된 다른 휴대폰(보낸 폰·PC 제외)에 FCM 알림. 하루 300건 한도(`PAYCNT`).
- 웹 설정 '중계 설정'에 '가족 폰 알림 주소'(`meta/inbox.push`), '이 폰 앱에 연결' 주소에 `&p=주소&d=ntDev()` 추가. 앱은 `Prefs.push/dev`, `Relay.family`, `Notify.head`.
- 파일: push-alarm.gs.txt, android/…/(Relay·Notify·Prefs·SetupActivity).java, index.html, js/settings.js, js/config.js, CLAUDE.md

## 10.89 · 2026-12-18
- 은행 입금 알림에 '아동수당'이 있으면 정한 보낸 사람이 아니어도 수입 분류 **아동수당**으로 넣고 기타수입(생활비, `hh:true`)으로 셈(`isKidAlw`, `depDoc`). 붙여넣기도 같음. 수입 분류 목록에 '아동수당' 추가, 입력창에서 고르면 수입 구분 기본 '기타수입'.
- 파일: js/cards.js, js/settings.js, js/ledger.js, js/sheet.js, js/core.js, js/config.js, CLAUDE.md

## 10.88 · 2026-12-17
- 삼성카드 알림이 카톡 → 문자로 바뀜(사용자): 휴대폰 앱 '카드 문자' 기본 글자에 삼성카드 추가, 예전 저장값도 열 때 자동으로 더함(`Prefs.DEF_VER`=3). 카톡 칸은 그대로(두 번 와도 중복 막기로 한 번만).
- 웹: 문자(sms)로 온 삼성 결제·결제예정은 카드사를 KB가 아니라 삼성으로 봄(`txCo`, 결제예정 `bl.co`).
- 파일: android/…/Prefs.java, js/cards.js, js/settings.js, js/config.js, CLAUDE.md

## 10.87 · 2026-12-17
- 수입 입력창 '준 사람' 목록에 **친가 기타·외가 기타** 추가(사용자 안). 이름 칸은 준 사람 바로 아래로 옮기고, 목록에서 할머니 등을 고르면 숨김(이미 적힌 이름이 있으면 보임), 기타를 고르면 '준 사람 이름', 안 고르면 '보낸 곳(회사 등)'으로 보임(`spVis`, `relEtc`).
- 화면 표시·자녀통장 준 사람별 합계는 기타일 때 '외가 이모'처럼 이름으로 묶음(`fromOf`).
- 파일: index.html, js/sheet.js, js/ledger.js, js/main.js, js/config.js, CLAUDE.md

## 10.86 · 2026-12-17
- 차계부 위 파란 카드의 '현재 주행거리 입력·저장·사진' 줄 삭제 → 다른 탭 카드와 높이가 같아짐. 주행거리는 ＋추가 창 항목 맨 앞 '🚗 주행거리'(새로 넣을 때만)를 고르면 금액·날짜·메모·DOT 칸이 숨고 주행거리만 입력, 저장하면 예전처럼 `VID` 문서(vS/vI/vT)에 오늘 날짜로 저장(`kmVis`, 상자 클래스 `.ko`). 차 사진은 카드의 차 그림을 누르면 바꿈.
- 파일: index.html, js/car.js, js/sheet.js, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.85 · 2026-12-17
- 자녀통장 목록을 **연도 → 월**로 묶음(새 것이 위). 연도 줄에 그 해 건수·합계(누르면 접기/펴기, 올해·가장 최근 해만 펼침, `KDO`), 월 줄에 그 달 합계(2건 이상일 때), 줄에는 '일'만. 누적은 처음부터 날짜순 그대로. 버튼은 늘리지 않음.
- 목록 맨 아래 '👪 준 사람별 합계'(처음부터 전체, 준 사람(`fromOf`)마다 건수·합계, 큰 금액 순, 제목 줄 누르면 접힘).
- 파일: js/ledger.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.84 · 2026-12-17
- 세부내역 '＋문자'(거래 추가와 중복)·'전체' 기간·'사용처 있는 내역 카드 반영' 버튼(`rCardMk`) 삭제. 기간은 '선택한 달 | 올해' + 🔍.
- 🔍 검색: 검색창 하나(사용처·메모·분류·금액 숫자) + 정렬 ▾(최신·오래된·금액 높은·낮은, `#dqs`), 금액 이상/이하 칸 삭제. 아래 '기간' 시작~끝 달(`#dr1`/`#dr2`, `dper='r'`, `perOk`/`perNm`/`dqRng`/`dqClear`) → 모든 세부내역 보기에 적용, 🔍 닫으면 '선택한 달'로.
- 파일: index.html, js/ledger.js, js/main.js, css/monthpicker.css, css/pc.css, js/config.js

## 10.83 · 2026-12-17
- 차계부·가입현황(한눈에·보험·통신·대출·카드) 위 파란 카드도 가계부와 같은 모양(제목 + 세 칸 + 한 줄, `.hero.h3`)으로 통일. 큰 숫자(`.big`)·작은 줄(`.hs`) 대신 세 칸, 기존 id는 그대로 둬서 JS는 거의 안 바뀜(`#smt` 분야 이름만 추가). 차계부는 주행거리 입력 줄이 있어 조금 더 높음. 일정 탭은 파란 카드가 없어 그대로(달력 한 화면 유지).
- 세부내역 수입 칸도 누를 때마다 임금 ↔ 임금+기타(`incv`), 칸 제목에 기준 표시(전엔 임금+기타 고정).
- 파일: index.html, js/ledger.js, js/sub.js, css/monthpicker.css, css/pc.css, js/config.js, CLAUDE.md

## 10.82 · 2026-12-17
- 가계부 탭 네 보기(가계부·세부내역·자녀통장·자금 흐름) 위 파란 카드를 같은 높이·모양(제목 + 세 칸 + 한 줄)으로 통일. 세부내역은 사용·수입·수입−지출, 자녀통장은 큰딸·작은딸·올해 합계(칸을 누르면 그 아이로 바뀜). 공통 함수 `hbGen`·`#lhg`, 큰 숫자 카드(`#lo`·`#lhs`)는 안 씀. 세부내역 위 회색 안내 글은 카드 아래 줄로 옮김.
- 파일: index.html, js/ledger.js, css/monthpicker.css, css/pc.css, js/config.js, CLAUDE.md

## 10.81 · 2026-12-17
- 가계부 '월별 비교' → **'자금 흐름'**으로 이름 바꿈. 네 보기 줄 옆 '📄 월간·📑 연간' 버튼을 빼서 자금 흐름 화면 맨 위 '월간 보고서·연간 보고서' 버튼으로 옮김(사용자: 보고서인지 알기 어렵고 줄이 꽉 참). 그 해의 이번 달(지난 해면 12월) 보고서가 열림.
- 자금 흐름 위쪽도 가계부처럼 결제·사용·수입 세 칸(`#lhb` 재사용, 수입 칸은 누를 때마다 임금 ↔ 임금+기타) + '수입 − 결제 ±금액' 줄. 목록 안 임금만/임금+기타 버튼·합계 글은 뺌.
- 파일: index.html, js/ledger.js, js/report.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.80 · 2026-12-17
- 2026년 12월까지는 테스트 기간(사용자): 그 달들은 가계부·달력·월간 보고서에서 그대로 보이되 '테스트 기간 자료라 안 맞을 수 있어요' 표시, **다른 달과 비교에는 안 넣음** — 월간 보고서 전월·3개월 평균·추이(`rpNone`), 가계부 위 '전월 대비', 세부내역 전월 대비, 월별 비교(테스트 달은 '테스트'로 빼고 합계 제외), 2026년 연간 보고서는 안 만듦. 기준 `LIVE0='2027-01'`·`isTest`(js/core.js). 자료는 지우지 않음.
- 파일: js/core.js, js/report.js, js/ledger.js, css/report.css, js/config.js, CLAUDE.md

## 10.79 · 2026-12-17
- 가계부 위 수입 칸: 누르면 펼치지 않고 **누를 때마다 임금 ↔ 임금+기타**로 바뀜(사용자 요청, `hbInc`, 칸 제목에 지금 기준 '💰 임금 ⇄'/'💰 임금+기타 ⇄'). 펼친 곳의 임금만/임금+기타 버튼은 빼고 금액 내역·설명만 남김.
- 파일: index.html, js/ledger.js, js/main.js, js/config.js, CLAUDE.md

## 10.78 · 2026-12-17
- 가계부 위 큰 칸 3개(결제·사용·수입)를 **세 칸 한 줄**로 줄임(`#lhb .hb3`, 금액의 '원'은 작게 `hbW`). 결제/사용 칸은 예전처럼 기준 바꾸기, 수입 칸 또는 '전월 대비 ▾' 줄을 누르면 임금만/임금+기타·임금·기타·별도수입·기준 설명이 펼쳐짐(`lhdT`, 기기별 `lhd`).
- 가계부 보기 위 안내 글(`#lbn`)은 펼친 곳으로 옮김. PC도 같은 세 칸 모양(pc.css).
- 파일: index.html, js/ledger.js, js/main.js, css/monthpicker.css, css/pc.css, js/config.js, CLAUDE.md

## 10.77 · 2026-12-17
- 일정 달력: 위 화살표(‹ ›)를 크게(46×42px), '2026년 12월'을 누르면 연·월 고르기 창(기존 월 선택 달력 `mpOpen` 재사용, 숨은 `#calmp`), 달력을 옆으로 밀면 이전/다음 달(`#cal` touchstart/touchend, 50px 이상 가로로 밀 때만).
- 파일: index.html, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.76 · 2026-12-17
- 휴대폰 알림을 ★ 주요 일정만이 아니라 **전체 일정**도 받게 함: `zNtf.all`(없으면 전체), 설정 '일정 알림'에 '어떤 일정? 전체 일정 / ★ 주요 일정만'(`#ntk`). `ntDue`도 같은 기준.
- Apps Script(push-alarm.gs.txt): 전체면 id `e…` 문서만 범위로 읽음, ★ 일정은 제목에 ★, 같은 날 4건 이상은 한 알림으로 묶음.
- 파일: js/notify.js, index.html, push-alarm.gs.txt, js/config.js, CLAUDE.md

## 10.75 · 2026-12-17
- 휴대폰 달력 '일정' 보기에서 일정 이름이 '엄…'처럼 한 글자만 보이던 문제: report.css `.chip`(좌우 11px·12px 글씨)이 달력 칩을 덮어쓰던 것 → 달력 칩 여백·테두리를 줄이고 … 대신 잘라서 3~4글자 보이게, 그날 일정이 1개면 2줄까지(`.day .n+.chip:last-child`).
- 파일: css/monthpicker.css, js/config.js, CLAUDE.md

## 10.73 · 2026-12-17
- '새 버전이 있어요 → 지금 업데이트'를 눌러도 안 바뀌던 문제: GitHub Pages 앞단 캐시가 배포 뒤 최대 10분 옛 파일을 줘서 새로고침해도 옛 버전이 열림. 서비스워커가 파일 주소 뒤에 매번 다른 글자(`?_=시각`, `fresh`)를 붙여 항상 원본에서 받음(사전 저장도 같음).
- 업데이트 버튼은 서버에 새 버전이 실제로 있는지 먼저 확인(`verNet`) → 있으면 바로 업데이트, 아직 배포 중이면 '2~3분 뒤 다시' 안내.
- 파일: sw.js, js/core.js, js/config.js, CLAUDE.md

## 10.72 · 2026-12-17
- 접힌 '★ 주요 일정 / 전체 일정'이 누르는 버튼으로 보이게: 흰 배경·파란 테두리·파란 글씨 + 오른쪽 ▾ (`.kmin` CSS만). 달력 위 수입 줄 글자 간격을 좁혀 휴대폰(360px)에서도 한 줄 유지.
- 파일: css/monthpicker.css, js/config.js, CLAUDE.md

## 10.71 · 2026-12-17
- 일정 탭이 휴대폰 한 화면에 들어오게 정리: 접힌 '일정 한눈에'는 버튼 한 줄(★ 주요 일정 N, `kmin`), 달력 결제/사용 합계 4줄 → 2줄(합계 / `임금+기타 ↔` 수입·차이), '통장에서 빠져나가는 날 기준' 글 삭제. 임금·기타·별도 내역은 '전체 목록' 위로 옮김.
- 달력에서 다음 달 날짜만 있는 줄은 그리지 않음(`nC`, 5주인 달은 5줄).
- 파일: js/schedule.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.70 · 2026-12-17
- 수입 보기 전환 '임금만 / 임금+기타'(`incv`, `incSw`, localStorage `incv`): 달력 결제·사용 보기, 가계부 맨 위 수입 줄, 월별 비교에 같이 적용(연간 보고서는 그대로 임금+기타).
- 이름 정리(사용자): '개인수입' → '별도수입', 입력창 수입 구분 버튼 '기타수입 / 별도수입', 가계부 보기 '12개월' → '월별 비교'.
- 파일: js/ledger.js, js/schedule.js, js/sheet.js, js/config.js, index.html, css/monthpicker.css, CLAUDE.md

## 10.69 · 2026-12-17
- 수입 세 가지로 나눔(`inKind`, `inSum`, js/ledger.js): 임금(급여·수당 등 `WAGE`) / 기타수입(생활비로 들어온 돈) / 개인수입(자녀·배우자가 받은 용돈·선물, 합계 밖). 수입 입력창 '수입 구분'(생활비로 씀 / 개인 용돈) → `t.hh`. `hhIn`도 이 기준(엄마 용돈은 기본 개인).
- 가계부 맨 위 'N월 수입'(임금·기타·개인 따로, `rHin`), 표·타일 수입 칸도 같은 구분. 새 보기 '12개월'(`rYr`): 달마다 결제·사용·수입·수입−결제 + 합계, ‹ ›는 1년씩.
- 일정 달력 결제/사용 합계를 누르면 그 달 전체 목록(`rCalAll`, 금액순·날짜순, '고정비 빼기'), 위에 수입(임금·기타) 표시. 세부내역에 '금액순' 정렬(`rDetAmt`, 검색 결과도 금액순).
- 파일: js/ledger.js, js/schedule.js, js/sheet.js, js/core.js, js/main.js, js/config.js, index.html, css/monthpicker.css, css/pc.css, CLAUDE.md

## 10.68 · 2026-12-17
- 음력 반복 일정: 반복 주기에 '년마다 (음력)'·버튼 '매년 음력 (생신·제사)' 추가. 음력 월·일을 고르면 기준일이 다음 양력 날짜로 맞춰지고, 달력·주요 일정·알림에 해마다 양력으로 바뀌어 나옴. 일정 `e.unit='lyear'`, `e.lm`·`e.ld`(음력 월·일, 윤달은 평달 기준, 30일 없는 해는 29일).
- 음력 표 2000~2070년(한국천문연구원 기준, `LUN`·`lun2sol`·`sol2lun`·`stepE`, js/schedule.js). .ics 내보내기는 음력 일정을 앞으로 39년 날짜(RDATE)로 넣음. push-alarm.gs.txt도 같은 표로 계산(Apps Script에 새로 붙여넣어야 ★ 음력 일정 알림이 맞게 옴).
- 파일: js/schedule.js, js/sheet.js, js/settings.js, js/config.js, index.html, push-alarm.gs.txt, CLAUDE.md

## 10.67 · 2026-12-17
- 일정 달력 결제금액·사용금액 보기: 들어온 돈(초록) 옆에 '수입 − 결제/사용' 차이를 +초록/−빨강으로 표시. 달력·비교의 수입은 아이들(큰딸·작은딸) 몫을 뺀 집 살림 수입(`hhIn`).
- 연간 보고서 2쪽 추가 '수입 · 지출 비교'(`rpYear2`, `rpHh`, `rpBal`): 연간 수입 총액 vs 결제금액, 플러스·마이너스 달, 상여(명절보너스·평가급·소급분) 빼고 본 차이, 월별 비교표·누적, 수입 분류별. 1쪽 4번째 칸은 '수입 − 결제금액'. 인쇄는 A4 2장.
- 카드 결제예정 알림 비교: 가계부 카드 줄에 '청구액 ✓ 내역과 같음' / '청구액 · 내역과 N원 차이' 표시(차이 알림 `rBillAl`·입력창 비교는 10.12~ 그대로). KB 승인 문자의 '누적' 금액은 계산에 안 씀(확인). 휴대폰 앱이 카드 앱 푸시 중 청구·대금·명세서 알림도 보냄(`NotiService.PAY`).
- 수입 분류에 '복지포인트' 추가(직접 입력용). 12·1월 월초/월말 큰 입금은 최근 초과근무수당의 2배가 넘으면 소급분(`otRef`).
- 파일: js/ledger.js, js/schedule.js, js/report.js, js/cards.js, js/core.js, js/config.js, css/monthpicker.css, css/report.css, android/…/NotiService.java, CLAUDE.md

## 10.66 · 2026-12-17
- 휴대폰 앱: 예전에 저장한 읽을 글자도 앱이 알아서 맞춤(`Prefs.migrate`, `DEF_VER`) — 앱 푸시 칸에 새 기본 글자(농협·청주페이) 더하기, 카드 문자 칸의 '농협'은 빼기(앱 푸시와 두 번 방지), 앱 푸시 켜기. 저장할 때 쉼표·띄어쓰기 실수 정리·같은 글자 하나로(`Prefs.tidy`, 구분자 , ; 、 / 줄바꿈).
- 파일: android/…(Prefs, SetupActivity), js/config.js, CLAUDE.md

## 10.65 · 2026-12-16
- 휴대폰 앱 기본값을 사용자 카드 방식에 맞춤: 카드 문자=KB국민카드, 카톡=삼성카드, 카드·페이 앱 알림(이제 기본 켜짐)=현대카드·농협·신한카드·청주페이(이미 저장한 폰은 앱에서 직접 고침). '처음 보는 알림'에 '페이' 알림도 모음.
- 웹: 청주페이 등 지역화폐 결제는 `card:false`로 저장(`LOCALPAY`) → 카드 결제금액에 안 섞임. 이번 달 고정비·별도 항목(학원비 17만·25만 등)과 금액이 같으면 새 지출로 안 넣고 그 항목에 결제 확인만(`f.cf`/`m.cf`={YYYY-MM:날짜}, 표·타일에 '✓ 결제 확인', `cfOf`).
- 파일: android/…(Prefs, NotiService, SetupActivity), js/settings.js, js/ledger.js, js/config.js, CLAUDE.md

## 10.64 · 2026-12-16
- 웹 설정 '문자·알림 자동입력'의 '받을 종류' 켜짐/꺼짐을 없앰: 무엇을 읽을지는 폰마다 휴대폰 앱에서만 고름. 웹은 들어온 것을 모두 처리(`ALLON`, 예전 `on2` 값은 저장된 채로 둠, 꺼져서 보류됐던 문자도 이어서 처리).
- 파일: index.html, js/settings.js, js/config.js, CLAUDE.md

## 10.63 · 2026-12-16
- 개인용 안드로이드 앱 시작(`android/`, 스토어 X): 아이콘 → 크롬 전체 화면으로 지금 웹앱(TWA, 화면은 웹 배포로 반영). `NotiService`가 카드 문자·카드 카톡·KB스타뱅킹 입금 알림만 골라 기존 Apps Script 중계로 보냄(MacroDroid 대체). `SetupActivity`(자동 입력 설정)에서 알림 읽기 허용·배터리·폰마다 읽을/뺄 카드. 카드사 앱 푸시(현대·신한 등, src=push)는 앱 종류 상관없이 적어 둔 카드 이름+금액·승인 글일 때만(기본 꺼짐). APK는 Actions `android.yml` → releases/download/android/home-app.apk.
- 웹 설정 '문자 자동수신' → '문자·알림 자동입력': 맨 위 '📱 휴대폰 앱'(이 폰 앱에 연결 = `dreamhome://setup?r=&k=`, 앱 설정 열기, APK 받기 / PC는 안내만, `rAppBox`), 중계 설정·MacroDroid 주소는 맨 아래 접기(`#inurls`).
- 앱 보안: 서명 키를 저장소에서 빼고 새 키로(GitHub 비밀값 `ANDROID_SIGNING`), 연결 링크 항상 확인, 보내는 주소 script.google.com만.
- 앱 기능: 보낼 때마다 휴대폰 알림(`Notify`, "스타벅스 5,000원 → 가계부로 보냈어요", 끌 수 있음), 처음 보는 카드 결제 알림 원문을 이 폰에 최근 10개 모아 복사(`Prefs.unknown`, 설정 화면 '처음 보는 카드 알림').
- 파일: android/*(새), .github/workflows/android.yml(새), index.html, js/settings.js, js/config.js, CLAUDE.md

## 백업 · 2026-12-16 · (코드 변경 없음)
- 안드로이드 앱 전환 전 웹앱 백업 지점 기록: v10.62 = 커밋 `88a0f80`. 되돌리는 방법은 CLAUDE.md §9.
- 파일: CLAUDE.md, HISTORY.md

## 10.62 · 2026-12-16
- 디자인 되돌림: 금융앱 디자인(10.60 `css/fin.css`, 10.61 타일 색)을 사용자 요청('가독성이 나빠졌어')으로 빼고 10.59 모양으로 복귀. 남긴 것은 달력 일정 이름이 흰 글씨라 안 보이던 버그 수정 하나(`.day .chip` 글씨색, css/monthpicker.css 끝).
- 파일: css/fin.css(삭제), index.html, sw.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.61 · 2026-12-16
- 타일이 눈에 안 띈다는 의견: 가계부 등 타일(`.tile`)에 원래 색(`--c`)을 연하게 깔고 왼쪽에 색 띠를 다시 넣음(밝은 화면 10~13%, 어두운 화면 16~20%).
- 파일: css/fin.css, js/config.js, CLAUDE.md

## 10.60 · 2026-12-16
- 디자인 바꿈(금융앱 '인터넷은행형', UI UX Pro Max 스킬로 고른 방향): 연회색 바탕 + 테두리 없는 흰 카드, 맨 위 요약도 흰 카드에 큰 검정 숫자, 강조색은 파랑(#2F6BFF) 하나, 아래 탭 바는 흰 막대(PC는 왼쪽 메뉴 그대로), 금액 숫자 너비 맞춤(tabular-nums), 다크모드 색 따로, 움직임 줄이기 설정 존중. 달력 일정 칩이 report.css의 `.chip`(흰 글씨) 때문에 안 보이던 것도 고침.
- 새 파일 `css/fin.css`(맨 마지막에 불러옴, 색은 맨 위 변수만 바꾸면 됨). 이 파일만 빼면 예전 디자인으로 돌아감.
- 파일: css/fin.css(새), index.html, sw.js, js/config.js, CLAUDE.md

## 10.59 · 2026-12-16
- 가계부 '표 보기' 정리: 칸마다 있던 세로줄·소계 줄을 없애고 카드 / 고정비 / 관리비·현금 / 들어온 돈을 색 있는 묶음 상자로(제목 줄 오른쪽에 소계). 맨 아래 '이번 달 결제금액·사용금액' 합계 상자는 수입 위로. '사용 0원' 같은 0원 보조 글씨는 숨김. 입력창용 `.sec`(sheet.css의 display:none) 때문에 안 보이던 '관리비·현금'·'들어온 돈' 제목과 '+ 추가' 버튼이 다시 보임(새 클래스 `.fg`/`.fgh`/`.fr`/`.fsum`).
- 파일: js/ledger.js(rFx 표 부분, rInTbl), css/monthpicker.css, js/config.js, CLAUDE.md

## 10.58 · 2026-12-16
- 접속 전 최신 버전 확인(`verGate`/`verNet`/`verUpd`, js/core.js): 앱을 열면 로그인·데이터 연결 전에 서버의 `js/config.js` 버전을 먼저 봄 → 더 새 버전이면 '최신 버전으로 업데이트 중…' 화면(`#upw`) + 저장된 화면 파일 삭제 + 새로고침 후 접속. 켜 둔 채 다시 화면으로 돌아올 때·30분마다도 확인(입력창이 열려 있으면 닫힌 뒤). 인터넷 없음/4초 무응답이면 그냥 접속, 같은 버전 재시도는 2분 안에 1번만(무한 새로고침 방지). sw.js는 `?vc=` 요청을 저장하지 않음.
- 파일: js/core.js, js/main.js, sw.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.57 · 2026-12-16
- 세부내역 검색칸을 평소엔 숨기고 🔍 버튼(`#dqb`)을 눌렀을 때만 펼침(`#dqw`). 다시 누르거나 '검색 지우기'를 누르면 검색어를 지우고 접음. '분류별·일자별' 버튼을 크게, 금액칸 글자가 다 보이게.
- 파일: index.html, js/main.js, js/ledger.js, css/monthpicker.css, css/pc.css, js/config.js, CLAUDE.md

## 10.56 · 2026-12-16
- 다른 기기에서 고른 분류가 또 '미분류'로 돌아가던 문제: 기기가 앱을 열 때 휴대폰에 저장된 옛 내용(캐시)을 보고 자동 수리(`fixCardTx`)를 해서 서버의 새 분류를 덮어씀. 이제 트랜잭션으로 서버의 지금 내용을 읽고, 사용처가 아직 카드 이름일 때만 사용처(+'의료'·'미분류'인 분류)만 고침(`tx.update`).
- 파일: js/cards.js, js/config.js

## 10.55 · 2026-12-16
- 자동 수리(`fixCardTx`)가 사람이 이미 고른 분류를 '미분류'로 되돌려서 다른 기기에서 분류를 또 묻던 문제 수정: 사용처만 고치고, 분류는 잘못 배운 '의료'·'미분류'일 때만 다시 고름.
- 파일: js/cards.js, js/config.js

## 10.54 · 2026-12-16
- 가계부 탭에 '자녀통장' 보기 추가(`#lv` 세 번째 버튼, `lvw='k'`, `rKid` js/ledger.js). 수입 중 받은 사람이 큰딸·작은딸인 내역을 자동으로 모아 연월·준 사람·준 이유·금액·누적으로 보여 줌(따로 저장 안 함 → 쓰기 0건). '+ 큰딸 입금 추가'는 수입 입력창을 받은 사람·용돈으로 채워 엶(`kidAdd`).
- 수입 입력창에 '준 이유'(`t.why`, 세뱃돈·생일 등 추천 목록 `whyFill`) 추가. 가계부 수입 목록·월간 리포트에도 표시.
- 파일: index.html, js/ledger.js, js/sheet.js, js/core.js, js/main.js, js/report.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.53 · 2026-12-15
- **진짜 원인 수정**: KB 알림 원문에 보이지 않는 글자(폭 0 공백·방향 표시)가 섞여 'KB국민카드'가 카드 이름으로 안 걸러지고 사용처로 저장됨, 분류는 같은 이름의 예전 '의료'를 따라감. `unInv`로 먼저 지움(parseCard·guessCat·shopMap). 12/13~ '옛 화면' 추정은 틀렸음.
- 자동 수리 `fixCardTx`: 원문(raw)이 있는데 사용처가 카드 이름인 내역은 앱을 열 때 원문을 다시 읽어 사용처·분류를 고침(`fx2`). 원문 없는 것만 위쪽 알림으로 남김.
- 파일: js/ledger.js, js/cards.js, js/config.js

## 10.52 · 2026-12-15
- 진단: 가계부 입력창 '📩 자동 입력 정보'를 카드 내역 전체에 보여 줌 — 처리 버전, 기록 번호(id), 저장된 칸 목록. 10.50 뒤에도 'KB국민카드·의료' 내역이 생겨서 누가 만든 내역인지(앱/옛 앱/앱 밖) 가리려고.
- 파일: js/sheet.js, js/config.js

## 10.51 · 2026-12-15
- 가계부 세부내역에 '분류별 / 일자별' 전환 버튼(`#dsv`, `dsv`, localStorage `dsv`). 일자별은 고른 기간(선택한 달·올해·전체)의 지출+수입을 날짜별로 묶어 최신 날짜부터 보여 줌(`rDetDays` js/ledger.js) — 날짜마다 건수·지출 합계, 줄마다 분류 색 칩·📩 자동 입력 표시. 검색어가 있으면 예전처럼 검색 결과가 우선.
- 파일: index.html, js/ledger.js, js/main.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.50 · 2026-12-15
- 옛 화면 차단: 새로고침 안 한 옛 버전 화면이 카드 문자를 먼저 처리해 사용처 'KB국민카드'·'의료'로 넣던 문제. meta/inbox의 `on`(옛 버전이 봄)은 모두 꺼 두고 새 버전은 `on2`를 봄(처음 여는 새 버전이 한 번 옮김). 옛 화면은 '채널 꺼짐'으로 보류만 하고, 새 버전이 그 보류 문자(`offHeld`, `OFFWHY`)를 이어서 처리.
- 파일: js/settings.js, js/config.js

## 10.49 · 2026-12-14
- 지출 분류 16개 → 12개(`LC.out` js/core.js): 식비(+카페·간식), 교통·차량(교통+주유·차량), 주거·통신(+관리비), 생활·쇼핑(쇼핑+생활용품), 가전·가구(새로), 여가·여행(문화·여가), 기타(+현금), 보험·대출·의료·교육·경조사는 그대로.
- 예전 내역은 한꺼번에 다시 저장하지 않고, 불러올 때 `CATMAP`/`catFix`로 새 이름으로 바꿔 보여 줌(고쳐 저장하면 새 이름 저장, Firestore 쓰기 0건). 자동 분류 `CAT_RULES`에 가전·가구 매장 추가, '하이마트'가 '이마트'(매번 확인)로 잘못 걸리던 것 고침.
- 파일: js/core.js, js/main.js, js/ledger.js, js/config.js, CLAUDE.md

## 10.48 · 2026-12-14
- 가입현황 '가계부와 아직 연결 안 된 보험' 알림이 지운 보험을 계속 띄우던 문제: 가입현황에서 보험을 지우면 가계부 고정비는 지난달까지만 남는데(`endFx`), 이 끝난 고정비까지 알림에 넣고 있었음 → 끝난 고정비(`f.en` < 이번 달)는 알림에서 뺌(`rInsAl` js/sub.js). 지난달까지 가계부 기록은 그대로.
- 알림 줄마다 '안 보기' 버튼: 가계부 쪽은 `f.nl=true`, 가입현황 쪽은 `g.nf=true`(다시 자동 연결도 안 함).
- 파일: js/sub.js, js/config.js, CLAUDE.md

## 10.47 · 2026-12-14
- 차계부 타이어 제조연식: 정비 기록에서 '타이어'를 고르면 'DOT 끝 4자리'(예: 5225=2025년 52주) 입력칸이 나오고 제조 연월·지난 기간을 바로 보여 줌(`c.dot`, `dotInfo`, `dotVis` js/car.js). 차마다 가장 최근 DOT 기록이 '다음 정비 예상' 맨 위 '타이어 연식' 타일로 표시, 5년 넘으면 빨간 글씨 '점검 권장'. 정비 이력 타일에도 DOT 표시.
- 앞뒤 구분 없이 한 번에 1개(타이어 교체 기록 1건 = DOT 1개).
- 파일: index.html, js/car.js, js/sheet.js, js/main.js, js/config.js, CLAUDE.md

## 10.46 · 2026-12-14
- 수입 '준 사람' 관계 목록 줄임(사용자 요청): 친가 할머니·삼촌·아빠 친척 / 외가 외할머니·외삼촌·엄마 친척만. 목록에 없는 옛 값은 그 내역을 열 때만 보여 줘서 지워지지 않음(`trelSet`).
- 파일: index.html, js/sheet.js, js/config.js, CLAUDE.md

## 10.45 · 2026-12-14 · PR 55
- 들어온 돈(수입)을 가계부에도 표시(v10.34 결정 변경): 가계부 탭 맨 아래 '들어온 돈 (수입)' 타일/표 + '+ 수입 추가'(`rInTbl`, `inList`, `inLbl`, `inAdd` js/ledger.js). 지출 합계엔 안 들어감.
- 수입 입력창: 받은 사람(아빠·엄마·큰딸·작은딸, `t.to`) + 준 사람 관계(자녀 기준 친가·외가, `t.rel`) + 이름(`shop`). 은행 자동 입금은 `to:'아빠'`. 수입 분류에 용돈·경조사 추가. 월간 리포트 맨 아래 '들어온 돈' 표 + 받은 사람별 합계(`rpInc`).
- 파일: index.html, js/sheet.js, js/ledger.js, js/report.js, js/cards.js, js/core.js, css/report.css, js/config.js, CLAUDE.md

## 10.44 · 2026-12-14 · PR 54
- 카드 문자 사용처 읽기 강화(`cardShop`, `CNOISE`, `CSTOP`): ① '날짜 시각' 뒤 → ② 금액 뒤 → ③ 머리말·카드 이름·'신한카드(1234)승인'·'현대카드 M 승인'·'[삼성카드] 김*해님 승인'·'NH카드1*2*승인'·'우리(1234)승인'·이름·금액·날짜 줄을 뺀 첫 줄. 한 줄로 붙은 알림은 고객명·승인시각·(총)누적에서 자름. KB·신한·현대·삼성·농협·하나·롯데·우리·BC 15가지 형식 × 줄바꿈 3종 + 옛 KB/삼성 13가지 확인.
- `isCardMsg`에 '자동납부' 추가.
- 파일: js/ledger.js, js/settings.js, js/config.js

## 10.43 · 2026-12-14
- 원인 확정: 12/14 LG전자 KB 승인 원문을 10.42 코드에 넣으면 사용처 'LG전자'·미분류 — 10.42는 'KB국민카드'를 사용처로 저장할 수 없음 → 업데이트 안 된 다른 기기(켜 둔 창 등)가 처리한 것.
- 더 새 버전(`zVer`)이 있으면 그 기기는 수신함을 처리하지 않음(`verOld`, `handleInbox`) + 입력창이 닫혀 있으면 스스로 업데이트·새로고침(`verAuto`, 세션당 버전별 1번). 최근 60일 `pv` 없는 자동 카드 내역 중 사용처가 카드사 이름인 것은 '⚠️ 옛 버전 앱이 처리한 카드 내역' 알림 + 고치기(`rOldTxAl`).
- 파일: js/core.js, js/settings.js, js/cards.js, js/config.js, CLAUDE.md

## 10.42 · 2026-12-13
- 자동 입력 카드·입금 내역에 처리한 앱 버전(`pv`)과 받은 알림 원문(`raw`, 카드만, 400자) 저장 → 가계부 입력창 메모 아래 '📩 자동 입력 정보'에 표시(`pv`가 없으면 '옛 버전 앱이 처리'). 사용처가 'KB국민카드'처럼 카드사 이름뿐이면 '(사용처 미확인)'·미분류로(`CARDNM`, `guessCat`이 카드사 이름으로 분류 학습 안 함).
- 원인 조사 중: 12/13 KB RCS 승인 2건이 사용처 'KB국민카드'·'의료'로 들어감. 현재 파서는 원문(전체)을 바르게 읽음 → 옛 버전 기기 처리 또는 알림 글이 잘려 들어오는 것 중 하나. 다음 건의 '자동 입력 정보'로 확정할 것.
- 파일: js/settings.js, js/cards.js, js/ledger.js, js/sheet.js, index.html, js/config.js, CLAUDE.md

## 10.41 · 2026-12-13
- 카드 문자 사용처 다듬기(`shopClean`, `SHOP_FULL` js/ledger.js): '주식회사 '·'(주)'·'㈜' 떼고 잘린 이름 채움(홈플러스익 → 홈플러스익스프레스). 홈플러스는 원래 '매번 확인' 목록이라 미분류로 들어옴 — 사용자 화면의 '의료'는 옛 버전 기기가 처리한 탓(앱 규칙으로는 의료가 나올 수 없음).
- 파일: js/ledger.js, js/config.js, CLAUDE.md

## 10.40 · 2026-12-13
- 애매해서 '기타'로 들어간 청주도시공사 입금은 거래에 `ic:true` → 가계부·일정 탭 위쪽 '💰 애매한 입금 N건' 알림(`rIncAl`)에서 분류를 고르면 바로 저장하고 `ic` 지움(입력창에서 저장해도 지워짐).
- 긴 알림 제목이 휴대폰 화면을 옆으로 밀던 문제 수정(`#app>main{min-width:0}` 등).
- 파일: js/cards.js, js/core.js, css/monthpicker.css, js/config.js, CLAUDE.md

## 10.39 · 2026-12-13
- 청주도시공사 입금 구분 확장(`incCat`, `salRef`, `holiNear`, `HOLI` 2025~2031 설·추석): 최근 '급여' 3건으로 기준 월급을 배우고 ±5%면 급여, 설·추석 25일 전 큰 금액=명절보너스, 10~11월=평가급, 12·1월 30만원 이상=소급분, 1일 무렵 20만원 이상=초과근무수당, 6만원 이하=출장비, 애매하면 '기타'. `LC.in`에 명절보너스·평가급·소급분 추가.
- 파일: js/cards.js, js/core.js, index.html, js/config.js, CLAUDE.md

## 10.38 · 2026-12-13
- '급여'로 등록한 보낸 사람(청주도시공사)은 금액·날짜로 자동 구분(`incCat`): 6만원 이하=출장비, 1~7일·26일~말일 20만원 이상=초과근무수당, 그 외=급여. 수입 분류에 초과근무수당·출장비 추가(`LC.in`).
- 파일: js/cards.js, js/core.js, js/settings.js, js/ledger.js, index.html, js/config.js, CLAUDE.md

## 10.37 · 2026-12-13 · PR 48
- KB스타뱅킹 입금 알림 실제 형식에 맞춤(`parseDep`): `스마트폰입금`·`타행입금` 같은 입금 방식 글자를 보낸 사람에서 뺌(→ '김진해'), `잔액-33,127,533` 처리, 한 자리 금액도 읽음.
- 파일: js/cards.js, js/config.js, CLAUDE.md

## (문서만) · 2026-12-13
- 버전 기록을 CLAUDE.md에서 이 파일(HISTORY.md)로 옮기고 CLAUDE.md를 짧게 정리. 앱 코드 변경 없음(버전 그대로 10.36).
- 파일: HISTORY.md(새로), CLAUDE.md

## 10.36 · 2026-12-12 · PR 46
- 삭제 직전 자동 백업(`delBackup`, id `bdelYYYYMMDD`, 하루 1개 덮어쓰기, 목록에 '삭제 전').
- 옛 버전 기기에 '⬆️ 새 버전 있어요' 안내(`data/zVer`, `rVerAl`/`vCmp`). 버전 번호를 1.0.1 등으로 초기화하면 `vCmp` 비교 방식도 바꿀 것.
- 파일: js/settings.js, js/sheet.js, js/core.js, css/monthpicker.css, js/config.js

## 10.35 · 2026-12-12 · PR 45
- 월간 리포트를 A4 한 장으로(수입·수지 칸 뺌, PC 두 칸 배치, 인쇄 시 `rpPrint`로 항상 1장).
- 파일: js/report.js, css/report.css, js/config.js

## 10.34 · 2026-12-12 · PR 44
- 들어온 돈(수입)은 가계부 맨 위 줄 대신 결제·사용금액 달력에만 표시(`incDays`, 합계 줄·날짜 칸 초록 '+320만').
- 파일: js/schedule.js, js/ledger.js, js/cards.js, index.html, css/monthpicker.css, js/config.js

## 10.33 · 2026-12-12 · PR 42·43
- 월간 보고서 오류('fx is not defined', 10.31 영향) 수정 + 전문 리포트 형식(요약·추이·분야별·분야별 월별 변화·고정비·카드별·사용처). `rpData`/`rpMonth`/`rpTrend`.
- 파일: js/report.js, css/report.css, js/config.js

## 10.32 · 2026-12-12 · PR 42
- KB스타뱅킹 입금 알림 → 정한 보낸 사람만 가계부 수입(채널 `bank`, `parseDep`, `zCfg.inc`). 설정에 보낸 사람 목록. 실제 알림 원문은 아직 못 봄.
- 파일: js/cards.js, js/ledger.js, js/settings.js, js/core.js, index.html, css/monthpicker.css, js/config.js

## 10.31 · 2026-12-12 · PR 41
- 가계부 '확정 고정비'·'기타 고정 항목'을 '고정비' 하나로(카드만 따로, `fxGk`). 저장 데이터는 그대로.
- 파일: js/ledger.js, js/report.js, js/schedule.js, js/sheet.js, js/sub.js, index.html, js/config.js

## 10.30 · 2026-12-12 · PR 40
- 보험 고정비 이름 뒤에 피보험자 표시('3대질병 · 아빠', `fxNm`). 화면만.
- 파일: js/ledger.js, js/config.js

## 10.29 · 2026-12-12 · PR 39
- 보험 목록 묶기·정렬 버튼(`insBar`) 삭제 → 항상 사람별 묶기 + 종류 순.
- 파일: js/sub.js, js/config.js

## 10.28 · 2026-12-12 · PR 38
- 보험 카드 앞 상태 색줄 없앰(`.tile.nost`, 가족 색 띠만).
- 파일: js/sub.js, css/monthpicker.css, js/config.js

## 10.27 · 2026-12-12 · PR 37
- 예전 위치 `items` 자료를 더 이상 불러오지 않음(`pickCol`, 합치기 알림 삭제, items 자체는 보존).
- '연결 안 된 보험' 알림에서 납입 완료·고정비 끈 보험(`g.nf`) 제외.
- 파일: js/core.js, js/sub.js, js/settings.js, js/config.js

## 10.26 · 2026-12-12 · PR 36
- 보험 '보험 종류' 입력 삭제(상품명으로 짐작 `insKind`), 사람별 색(`WHOC`, `.whog`/`.whoh`/`.whot`).
- 파일: js/sub.js, js/sheet.js, js/main.js, index.html, css/monthpicker.css, js/config.js

## 10.25 · 2026-12-12 · PR 36
- 예전 위치 알림 '숨기기'를 `zCfg.oldOff`로 영구 기억 + 1회용 '보험 가입현황 모두 지우기' 메뉴 삭제.
- 파일: js/settings.js, index.html, js/config.js

## 10.24 · 2026-12-12 · PR 35
- 보험 입력창 정리(피보험자 가족 버튼 `whoDraw`, 라벨 한 줄). 새 보험 저장 시 숨은 중복 보험 생기던 버그 수정(`autoInsLink`가 `gs` 있으면 건너뜀).
- 파일: js/sheet.js, js/sub.js, js/main.js, index.html, js/config.js

## 10.23 · 2026-12-12 · PR 34
- 가입현황 자동 정렬: 보험은 피보험자(`g.who`, `whoOf`)별 → 종류 순, 통신·구독은 종류 → 금액 순(`telSort`).
- 파일: js/sub.js, js/sheet.js, index.html, css/monthpicker.css, js/config.js

## 10.22 · 2026-12-12 · PR 32
- 설정 → 백업·복원에 1회용 '보험 가입현황 모두 지우기'(자동 백업 후 삭제). 10.25에서 다시 뺌.
- 파일: js/settings.js, index.html, js/config.js

## 10.21 · 2026-12-12 · PR 33
- 가입현황 모든 분야에 '💰 가계부 고정비로 넣기' 체크(`#g-lkx`, 보험 기본 켜짐·그 외 꺼짐).
- 파일: js/sheet.js, js/sub.js, js/main.js, index.html, css/monthpicker.css, js/config.js

## 10.20 · 2026-12-12 · PR 31
- PC(가로 1024px 이상) 전용 넓은 배치 새 파일 `css/pc.css`. 휴대폰 화면은 그대로.
- 파일: css/pc.css(새로), index.html, sw.js, js/config.js

## 10.19 · 2026-12-12 · PR 30
- 가입 항목을 지우면 연결된 가계부 고정비도 이번 달부터 항상 뺌(`endFx`).
- 파일: js/sheet.js, js/config.js

## 10.18 · 2026-12-12 · PR 29
- 가입현황 '한눈에 보기 / 분야별 보기'(`FLD`, `rOv`) + 자산·대출과 가입내역 중복(디딤돌대출) 알림·합치기(`dupList`/`dupMerge`)·재발 방지.
- 파일: js/sub.js, js/sheet.js, js/schedule.js, js/core.js, js/main.js, index.html, css/monthpicker.css, README.md, js/config.js

## 10.17 · 2026-12-12 · PR 28
- 카드 문자 사용처가 카드사 이름(KB국민카드)으로 들어가던 문제 수정(`parseCard`). 자동납부형 문자·시간 없는 날짜도 인식.
- 파일: js/ledger.js, js/config.js

## 10.16 · 2026-12-12 · PR 27
- 고정비 입력창에서 보험 납입 만기일을 바꾸면 종료월도 따라감 + 안내 문구.
- 파일: js/sheet.js, index.html, js/config.js

## 10.15 · 2026-12-11 · PR 26
- 인터넷 없이 켜기(sw.js가 Firebase·글꼴을 `home-ext-1`에 저장) + 위쪽 알림 '확인할 것 N건' 한 줄 묶기(`alFold`) + 가계부 입력창 순서(금액 먼저) + '12월 가계부' 제목.
- 파일: sw.js, js/core.js, js/main.js, js/ledger.js, js/sheet.js, js/settings.js, index.html, css/monthpicker.css, js/config.js

## 10.14 · 2026-12-11 · PR 25
- 농협 명세서·삼성 결제금액 문자 인식 + 문자에 적힌 출금일(`bl[ym].d`)로 달력 표시(`cDay`).
- 파일: js/cards.js, js/schedule.js, js/config.js

## 10.13 · 2026-12-11 · PR 24
- KB 결제예정 문자('카드대금') 실제 형식 인식, 들어온 채널로 카드사 판단(sms→KB, kakao→삼성), 번호 설정은 선택.
- 파일: js/cards.js, js/settings.js, index.html, js/config.js

## 10.12 · 2026-12-11 · PR 23
- 카드사별 결제일(설정 타일) + 결제예정금액 문자로 실제 청구액(`f.bl`) 맞추기·미매입 내역 다음 달로 넘기기(`t.bm`). 새 파일 `js/cards.js`.
- 파일: js/cards.js(새로), js/ledger.js, js/schedule.js, js/sheet.js, js/settings.js, js/core.js, index.html, sw.js, css/monthpicker.css, js/config.js

## 10.11 · 2026-12-10 · PR 22
- 고정비 납부 방법(통장/카드, `f.pc`) → 카드 납부분은 결제금액 달력에서 다음 달 카드 납입일에 합산.
- 파일: js/ledger.js, js/schedule.js, js/sheet.js, index.html, js/config.js

## 10.10 · 2026-12-10 · PR 20·21
- 일정 달력 3가지 보기(일정 / 결제금액 / 사용금액, `moneyDays`).
- 파일: js/schedule.js, js/main.js, index.html, css/monthpicker.css, js/config.js

## 10.9 · 2026-12-10
- 세부내역 '선택한 달'은 분류별 타일(`rDetTiles`), 월별 추이는 올해·전체에서만.
- 파일: js/ledger.js, css/monthpicker.css, js/config.js

## 10.8 · 2026-12-10 · PR 19
- 세부내역 검색(검색어+금액 범위, `rDetFind`) + 카드 할부 나눠 넣기(`t.hb`) + 보험 갱신일 ★ 일정(`g.rv`).
- 파일: js/ledger.js, js/sheet.js, js/sub.js, js/schedule.js, js/notify.js, js/settings.js, js/main.js, index.html, css/monthpicker.css, js/config.js

## 10.7 · 2026-12-09 · PR 17
- 수신 키 새로 만들 때 RELAY_KEY·MacroDroid 주소도 바꾸라는 확인 창(`KEY_WARN`).
- 파일: js/settings.js, js/config.js

## 10.6 · 2026-12-09 · PR 16
- 차계부 정비 항목 이름을 글자로만 표시(보안: innerHTML → `mk`).
- 파일: js/sheet.js, js/config.js

## 10.5 · 2026-12-09 · PR 15
- 설정 펼친 카드 안쪽 정리(버튼·스위치 통일 클래스, 긴 중계 주소 한 줄 `shortUrl`).
- 파일: js/settings.js, index.html, css/monthpicker.css, js/config.js

## 10.4 · 2026-12-09 · PR 13
- 설정 탭을 타일 메뉴(`#stg`)로, 누르면 그 카드(`.stp`)만 펼침.
- 파일: js/settings.js, index.html, css/monthpicker.css, js/config.js

## 10.3 · 2026-12-09 · PR 12
- 10.2 실험 실패 → manifest `display`를 `standalone`으로 되돌림.
- 파일: manifest.json, js/config.js

## 10.2 · 2026-12-09
- manifest `display` minimal-ui 실험(삼성 웹앱 알림). 실패.
- 파일: manifest.json, js/notify.js, js/config.js

## 10.1 · 2026-12-09 · PR 7 (원래 9.9)
- 삼성 인터넷이면 알림 칸에 안내 + '크롬에서 열어 등록하기' 버튼 + '알림 진단' 버튼.
- 파일: js/notify.js, js/main.js, sw.js, index.html, css/monthpicker.css, js/config.js

## 10.0 · 2026-12-09 · PR 8
- 쿠팡 등 쇼핑몰 결제는 분류 학습 없이 매번 확인(`askShop`, `zCfg.ask`).
- 파일: js/ledger.js, js/settings.js, js/core.js, js/car.js, js/main.js, index.html, js/config.js

## 9.8 · 2026-12-08
- 테스트 알림: 권한 재요청 없이 바로 표시 + 결과 안내.
- 파일: js/notify.js, js/config.js

## 9.7 · 2026-12-08
- 알림 기기 등록 단계 표시(1/3~3/3)·제한 시간·차단 시 안내.
- 파일: js/notify.js, js/config.js

## 9.6 · 2026-12-08 · PR 4
- ★주요 일정 휴대폰 알림(FCM 푸시 + Apps Script 발송, `data/zNtf`).
- 파일: js/notify.js(새로), push-alarm.gs.txt(새로), sw.js, js/core.js, js/main.js, index.html, README.md, css/monthpicker.css, js/config.js

## 9.5 · 2026-12-08 · PR 3
- `index.html`을 `css/`·`js/` 기능별 파일로 분리(화면·동작 그대로). 안 쓰는 manifest.webmanifest·icon-192/512.png 삭제.
- 파일: css/*(새로), js/*(새로), index.html, sw.js

## 9.4 · 2026-12-08
- 서비스워커 캐시를 앱 버전에 연동, 새 버전 자동 새로고침. + 한국어 README, 기본 점검(tests/smoke.js, Actions).
- 파일: index.html, sw.js, README.md, tests/smoke.js, .github/workflows/smoke.yml

## 9.3 이전 (요약)
- 8.2 빠른 분류 팝업 / 8.3 삼성카드 알림톡 파싱 / 8.4 '다가오는 일정' 제거 / 8.5 PC 일정 배치
- 8.6 보험 납입완료·만기나이 / 8.7 보험 연동 Y/N·금액 적용 시작월 / 8.8 자산·대출 ↔ 일정 ↔ 가계부 연동 / 8.9 금액 이력·연동 타일
- 9.0 목록 버튼 제거 + 스위치 / 9.1 입력창 리디자인 / 9.2 칸 축소 / 9.3 달력형 월 선택 + 연동 타일 누르면 해당 화면 이동
- (이때는 파일이 index.html 하나뿐)
