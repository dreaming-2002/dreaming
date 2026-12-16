# 우리집 관리 — 안드로이드 앱 (개인용, 스토어 X)

- 아이콘을 누르면 크롬으로 지금 웹앱(https://dreaming-2002.github.io/dreaming/)을 전체 화면으로 엽니다(TWA). 화면·메뉴는 웹 배포만으로 바뀝니다(재설치 불필요).
- `NotiService`: 휴대폰 알림 중 카드 문자(문자 앱)·카드 카톡·KB스타뱅킹 입금만 골라 기존 Apps Script 중계로 보냅니다(MacroDroid 대신). 그 밖의 알림은 보내지 않습니다.
- `SetupActivity`(자동 입력 설정): 연결 상태, 알림 읽기 허용, 배터리 제한 없음, 이 폰에서 읽을/뺄 카드, 최근 보낸 기록. 웹 설정의 "이 폰 앱에 연결" 버튼이 `dreamhome://setup?r=중계주소&k=수신키`로 엽니다. 앱 아이콘을 길게 눌러도 열립니다.
- 빌드: `.github/workflows/android.yml` → 받는 주소 https://github.com/dreaming-2002/dreaming/releases/download/android/home-app.apk
- 서명 키 `home.keystore`(개인용). 키가 바뀌면 덮어 설치가 안 되므로 바꾸지 말 것.
- 위쪽 주소 막대 없애기(선택): `assetlinks.json`을 `https://dreaming-2002.github.io/.well-known/assetlinks.json`에 올려야 함(= `dreaming-2002.github.io` 저장소 필요).
