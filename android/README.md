# 우리집 관리 — 안드로이드 앱 (개인용, 스토어 X)

- 아이콘을 누르면 크롬으로 지금 웹앱(https://dreaming-2002.github.io/dreaming/)을 전체 화면으로 엽니다(TWA). 화면·메뉴는 웹 배포만으로 바뀝니다(재설치 불필요).
- `NotiService`: 휴대폰 알림 중 카드 문자(문자 앱)·카드 카톡·KB스타뱅킹 입금·출금(고정비 확인용)만 골라 기존 Apps Script 중계로 보냅니다(MacroDroid 대신). 그 밖의 알림은 보내지 않습니다.
- `Relay`·`RetryJob`: 못 보낸 알림은 폰에 모아 두고(200건) 인터넷이 되면 바로 다시 보냅니다(JobScheduler, 실패하면 간격을 늘려 가며).
- `PushService`(11.82): 일정·보고서·가족 결제 알림을 앱이 직접 받음(FCM). 토큰은 일정 알림 Apps Script(`op:'app'`)가 `zNtf.tk`에 등록하고, 이 폰의 브라우저로는 안 보냄. 연결 정보는 `res/values/firebase.xml`(비어 있으면 꺼짐).
- `SetupActivity`(자동 입력 설정): 연결 상태, 알림 읽기 허용, 배터리 제한 없음, 이 폰에서 읽을/뺄 카드, 처음 보는 카드 알림(가계부에 넣기·복사, 토스 앱의 카드 결제 알림은 모으지 않음), 최근 보낸 기록. 웹 설정의 "이 폰 앱에 연결" 버튼이 `dreamhome://setup?r=중계주소&k=수신키`로 엽니다. 앱 아이콘을 길게 눌러도 열립니다.
- 빌드: `.github/workflows/android.yml` → 받는 주소 https://github.com/dreaming-2002/dreaming/releases/download/android/home-app.apk
- 서명 키는 저장소에 없음: GitHub 비밀값 `ANDROID_SIGNING`(= `비밀번호:키파일base64`)을 빌드 때만 풀어 씀. 원본은 프로젝트 파일 android-app/(home.keystore, android-signing-secret.txt). 키가 바뀌면 덮어 설치가 안 되므로 바꾸지 말 것.
- 보안: 연결 링크는 항상 확인 창. 보내는 곳은 `https://script.google.com/macros/s/…/exec`만, http 차단, 백업 끔.
- 위쪽 주소 막대 없애기(선택): `assetlinks.json`을 `https://dreaming-2002.github.io/.well-known/assetlinks.json`에 올려야 함(= `dreaming-2002.github.io` 저장소 필요).
