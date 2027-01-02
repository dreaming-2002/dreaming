package io.github.dreaming2002.home;

import android.app.Notification;
import android.os.Bundle;
import android.os.Parcelable;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;

/**
 * 휴대폰 알림을 보고 카드 문자·삼성카드 카톡·KB스타뱅킹 입금(+보험료 출금)만 골라 가계부로 보냄.
 * (문자 앱 알림을 읽으므로 일반 문자·RCS 문자 모두 됨. 다른 알림은 읽기만 하고 보내지 않음)
 */
public class NotiService extends NotificationListenerService {
    static final Set<String> MSG_APPS = new HashSet<>(Arrays.asList(
            "com.samsung.android.messaging", "com.google.android.apps.messaging", "com.android.mms"));
    static final Set<String> KAKAO = new HashSet<>(Arrays.asList("com.kakao.talk"));
    /** 카드 앱 푸시로 볼 결제 글: 금액 + 승인·결제·취소 (+ 결제예정 청구·대금·명세서, 10.67) */
    static final java.util.regex.Pattern PAY = java.util.regex.Pattern.compile("\\d[\\d,]*\\s*원[\\s\\S]*?(승인|결제|취소|사용|청구|대금|명세서|자동납부)|(승인|결제|취소|사용|청구|대금|명세서|자동납부)[\\s\\S]*?\\d[\\d,]*\\s*원");
    /** 해외결제(웹 11.59): 원화 금액이 없는 외화 승인·취소 글 — "USD 12.99", "12.99달러", "US$ 20" */
    static final java.util.regex.Pattern FRN = java.util.regex.Pattern.compile("(?=[\\s\\S]*(승인|결제|취소|사용|이용))[\\s\\S]*?((US\\$|HK\\$|\\$|¥|€|£|(?<![A-Za-z])(USD|JPY|EUR|GBP|CNY|RMB|HKD|TWD|THB|VND|SGD|AUD|CAD|PHP|IDR|MYR|CHF|NZD))\\s*\\d|\\d\\s*(USD|JPY|EUR|GBP|CNY|RMB|HKD|TWD|THB|VND|SGD|AUD|CAD|PHP|IDR|MYR|CHF|NZD|달러|엔|유로|위안)(?![가-힣A-Za-z]))");
    /** 11.70 목록에 없는 카드사도: '[OO카드]' 머리말 + 승인·취소 + 일시불·N개월이 다 있으면 카드 승인 글로 봄(가게·결제대행 안내의 '[신용카드]' 같은 말은 뺌) */
    static final java.util.regex.Pattern ANY = java.util.regex.Pattern.compile("(?=[\\s\\S]*\\[\\s*(?!신용|체크|법인|선불|교통|기프트|멤버십|포인트)[가-힣A-Za-z0-9 ]{2,14}카드\\s*\\])(?=[\\s\\S]*(승인|취소))(?=[\\s\\S]*(일시불|\\d\\s*개월))");
    /** 광고 문자(11.1): (광고)·수신거부·080 번호가 있으면 보내지 않음 */
    static final java.util.regex.Pattern AD = java.util.regex.Pattern.compile("[(\\[]\\s*광고\\s*[)\\]]|^\\s*광고|수신\\s*거부|무료\\s*거부|080[\\s-]?\\d{3,4}[\\s-]?\\d{4}", java.util.regex.Pattern.MULTILINE);

    /** 은행 앱이 보낸 체크카드 결제 글(통장 입출금이 아님) → 카드 알림으로 */
    static final java.util.regex.Pattern CARDPAY = java.util.regex.Pattern.compile("승인|체크\\s*카드|결제\\s*(완료|취소|되었)");

    /** 웹 13.4: 회사가 보낸 문자('[Web발신]'·'[OO카드]' 머리말). 사람이 보낸 문자는 '처음 보는 카드 알림'에 모으지 않음 */
    static final java.util.regex.Pattern COMPANY = java.util.regex.Pattern.compile("발신\\s*\\]|\\[[^\\]\\n]{1,14}(카드|페이)\\s*\\]");

    /** 웹 13.4(사용자 2027-01-02 '토스 알람은 필요없어'): 토스로 결제하면 카드사 알림도 따로 옴 → 토스 앱 알림은 보내지도 모아 두지도 않음.
     *  카드사 알림이 없는 것만 예전처럼 읽음: 은행 이름·토스머니로 낸 결제('은행 ・ 가게', 웹 11.83), 토스뱅크 */
    static final String TOSS = "viva.republica.toss";
    private static final java.util.regex.Pattern TOSSWAY = java.util.regex.Pattern.compile("^[ \\t]*([^\\n・·•ㆍ･]{2,20}?)[ \\t]*[・·•ㆍ･]", java.util.regex.Pattern.MULTILINE);

    static boolean tossSkip(String all) {
        if (Prefs.squash(all).contains("토스뱅크")) return false;
        java.util.regex.Matcher m = TOSSWAY.matcher(all);
        String way = m.find() ? m.group(1) : all;
        return !all.matches("(?s).*결제\\s*(완료|취소).*") || way.contains("카드") || way.contains("체크");
    }

    /** 같은 알림이 다시 올라와도(묶음·고침) 한 번만 보내기: 글 → 받은 시각 */
    private static final Map<String, Long> SEEN = new LinkedHashMap<String, Long>() {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Long> e) { return size() > 60; }
    };

    /** 11.82 다른 폰이 보낸 '가족 폰 알림'글의 앞머리 */
    static final String FAMILY = "가족 폰에 온 ";
    private static volatile NotiService live;

    @Override
    public void onListenerDisconnected() { live = null; }

    @Override
    public void onDestroy() {
        live = null;
        super.onDestroy();
    }

    /** 11.82 웹 알림 꼬리표 끝에 붙는 브라우저 id("…~d1abc") → 그 브라우저가 이 폰에 있음을 앎 */
    private static final java.util.regex.Pattern WEBID = java.util.regex.Pattern.compile("~(d[0-9a-z]{6,20})(?![0-9a-z])");

    /** 11.82 같은 알림이 두 번 뜨면 하나를 지움(사용자 2026-12-28 '중복되면 하나는 없애기').
     *  ① 앱이 이미 받아 띄운 알림이 브라우저로도 옴 → 브라우저 것을 지우고, 다음부터 그 브라우저로는 안 보내게 알려 줌
     *  ② 이 폰도 읽어서 보낸 결제의 '가족 폰 알림'(가족카드 문자는 두 폰에 다 옴)
     *  그 밖의 일정 알림·가족만 결제한 알림은 그대로 둠. 우리집 알림이면 true */
    private boolean dropTwin(StatusBarNotification s) {
        Bundle ex = s.getNotification().extras;
        String title = str(ex.getCharSequence(Notification.EXTRA_TITLE)), body = body(ex), tag = String.valueOf(s.getTag());
        boolean ours = s.getPackageName().equals(getPackageName()) && tag.startsWith(Notify.PUSH);
        boolean twin = !ours && Prefs.isPushed(this, title + body, s.getPostTime()), fam = body.startsWith(FAMILY);
        if (!ours && (twin || fam)) {
            java.util.regex.Matcher m = WEBID.matcher(tag);
            if (m.find() && Prefs.addWebId(this, m.group(1))) PushService.register(this, true, null);
        }
        if (twin) { cancelNotification(s.getKey()); return true; }
        if (!fam) return ours;
        if (Prefs.isMine(this, title, body, s.getPostTime())) cancelNotification(s.getKey());
        return true;
    }

    /** 겹칠 알림이 먼저 와 있던 경우: 이 폰이 보내거나 받은 직후 한 번 훑음 */
    static void dropTwins() {
        NotiService me = live;
        if (me == null) return;
        try {
            StatusBarNotification[] L = me.getActiveNotifications();
            if (L != null) for (StatusBarNotification s : L) me.dropTwin(s);
        } catch (Exception ignored) { } // 그 사이 알림 읽기가 끊긴 경우
    }

    @Override
    public void onListenerConnected() {
        live = this;
        Relay.retryLater(this);
        PushService.register(this, false, null);
        try { catchUp(); } catch (Exception ignored) { }
    }

    /** 11.75 폰을 껐다 켜는 등 알림 읽기가 끊긴 동안 온 카드 알림: 알림창에 남아 있는 것 중 아직 안 본 것(이틀 안)만 보냄.
     *  앱을 새로 깔거나 업데이트한 뒤 처음 한 번은 '본 것'으로 적기만 함(이미 들어간 것을 또 보내지 않게) */
    private void catchUp() {
        boolean send = Prefs.seenReady(this);
        if (!send) Prefs.firstSeen(this, "0");
        StatusBarNotification[] L = getActiveNotifications();
        if (L == null) return;
        Arrays.sort(L, (a, b) -> Long.compare(a.getPostTime(), b.getPostTime()));
        long from = System.currentTimeMillis() - 2 * 24 * 60 * 60 * 1000L;
        for (StatusBarNotification s : L) {
            try { handle(s, send ? from : Long.MAX_VALUE); } catch (Exception ignored) { }
        }
    }

    @Override
    public void onNotificationPosted(StatusBarNotification sbn) {
        try { handle(sbn, 0); } catch (Exception ignored) { }
    }

    /** 보험료(웹 11.20)·카드값(웹 11.22) 출금인지 — 이 모양이면 '가계부로 보냈어요'와 가족 폰 알림을 띄움.
     *  웹 11.86(사용자 2026-12-29 '고정비 전체로'): 그 밖의 출금도 가계부로 보내지만(고정비와 맞춰 보고, 안 맞으면 웹이 지움) 알림은 띄우지 않음.
     *  웹 11.85: KB 지로출금은 보험사 이름 없이 '숫자+우+월'(넓은 숫자)로만 찍히는 곳이 있어 그 모양도 보냄 */
    static final java.util.regex.Pattern INS = java.util.regex.Pattern.compile("메리츠|해상|현대해|현대백화|DB손|우체|화재|손해|손보|생명|라이프|보험|공제|라이나|AIA|처브|카드"
            + "|(?<![가-힣0-9０-９])[0-9０-９][\\s\u3000]*[0-9０-９]?[\\s\u3000]*[0-9０-９]?[\\s\u3000]*[0-9０-９][\\s\u3000]*우[\\s\u3000]*[0-9０-９]", java.util.regex.Pattern.CASE_INSENSITIVE);

    /** from: 0 = 방금 온 알림(마지막 글만), 그 밖 = 놓친 것 찾기(남아 있는 글 모두, 이때 뒤에 온 것만 보냄) */
    private void handle(StatusBarNotification sbn, long from) {
        Notification n = sbn.getNotification();
        if (n == null || (n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return;
        String pkg = sbn.getPackageName();
        if (dropTwin(sbn) || pkg.equals(getPackageName())) return; // 우리집 알림은 결제 알림으로 다시 읽지 않음
        boolean msg = MSG_APPS.contains(pkg), kakao = KAKAO.contains(pkg), kb = pkg.startsWith("com.kbstar.");
        // 웹 11.88: KB 말고도 설정 화면 '읽을 은행 앱'에 적은 이름의 앱(카드 결제 알림도 보내는 앱이 많아 other도 같이 true)
        boolean bank = kb || !msg && !kakao && !Prefs.bankApps(this).trim().isEmpty() && Prefs.hasAny(appName(pkg), Prefs.bankApps(this));
        boolean other = !msg && !kakao && !kb && !pkg.equals(getPackageName()) && !pkg.startsWith("com.android.");
        if (!Prefs.linked(this)) return;

        Bundle ex = n.extras;
        String title = str(ex.getCharSequence(Notification.EXTRA_TITLE));
        Parcelable[] ms = ex.getParcelableArray(Notification.EXTRA_MESSAGES);
        int size = ms == null ? 0 : ms.length;
        // 웹 13.4(사용자 2027-01-02): 문자·카톡 말고 다른 메신저의 대화는 아예 안 봄(카드사 앱 알림은 대화 모양이 아님)
        if (size > 0 && !msg && !kakao) return;
        boolean read = false;
        for (int i = from == 0 ? Math.max(0, size - 1) : 0; i < size; i++) {
            if (!(ms[i] instanceof Bundle)) continue;
            String t = str(((Bundle) ms[i]).getCharSequence("text"));
            if (t.isEmpty()) continue;
            long at = ((Bundle) ms[i]).getLong("time", 0);
            take(pkg, title, t, at > 0 ? at : sbn.getPostTime(), from, msg, kakao, bank, other);
            read = true;
        }
        if (!read) take(pkg, title, body(ex), sbn.getPostTime(), from, msg, kakao, bank, other);
    }

    private void take(String pkg, String title, String text, long when, long from, boolean msg, boolean kakao, boolean bank, boolean other) {
        if (text.isEmpty()) return;
        String all = (title + "\n" + text).trim();
        if (pkg.equals(TOSS) && tossSkip(all)) return;

        String src = null;
        // 11.1 모든 카드사를 읽게 되면서: 카드 글은 금액+결제 말이 있어야 하고, 광고는 안 보냄
        boolean pay = (PAY.matcher(all).find() || FRN.matcher(all).find()) && !AD.matcher(all).find();
        boolean any = pay && ANY.matcher(all).find();
        if (msg && Prefs.on(this, "sms") && pay && (any || Prefs.hasAny(all, Prefs.smsWords(this)))) src = "sms";
        // 카톡은 보낸 곳(알림 제목)이 카드사일 때만 — 친구 대화에 카드 이름이 나와도 안 넣음
        else if (kakao && Prefs.on(this, "kakao") && pay && Prefs.hasAny(title, Prefs.kakaoWords(this))) src = "kakao";
        else if (bank && Prefs.on(this, "bank") && !(other && CARDPAY.matcher(all).find()) && (all.contains("입금") || Notify.out("bank", all) && Notify.won(all) && !AD.matcher(all).find())) src = "bank";
        // 카드사 앱 푸시(현대·농협 등): 앱 이름은 따지지 않고, 적어 둔 카드 이름 + 결제 글일 때만
        else if (other && Prefs.on(this, "push") && pay && (any || Prefs.hasAny(all, Prefs.pushWords(this)))) src = "push";
        if (src == null) {
            if (from != 0) return;
            // 처음 보는 카드 알림 모아 두기(읽을 카드에 없는 것): 설정 화면에서 원문 복사 → 규칙 맞추기
            // 웹 13.4: 카톡은 모으지 않음, 문자는 회사가 보낸 모양일 때만
            if (!pkg.equals(getPackageName()) && !kakao && (!msg || COMPANY.matcher(all).find()) && (all.contains("카드") || all.contains("페이")) && pay
                    && !Prefs.hasAny(all, Prefs.skipWords(this).trim().isEmpty() ? "\u0000" : Prefs.skipWords(this))) {
                String k = "unk|" + Prefs.squash(all);
                long now = System.currentTimeMillis();
                synchronized (SEEN) {
                    Long t = SEEN.get(k);
                    if (t != null && now - t < 10 * 60 * 1000L) return;
                    SEEN.put(k, now);
                }
                Prefs.unknown(this, appName(pkg), all);
            }
            return;
        }
        // 이 폰에서 빼기로 한 카드(예: 가족카드는 아빠 폰에서만) — 카드 글에만 적용
        if (!"bank".equals(src) && !Prefs.skipWords(this).trim().isEmpty() && Prefs.hasAny(all, Prefs.skipWords(this))) return;

        String k = src + "|" + Prefs.squash(all);
        boolean first = Prefs.firstSeen(this, Integer.toHexString(k.hashCode()) + "@" + Long.toString(when, 36));
        if (from != 0 && (!first || when < from)) return;
        long now = System.currentTimeMillis();
        synchronized (SEEN) {
            Long t = SEEN.get(k);
            if (t != null && now - t < 10 * 60 * 1000L) return;
            SEEN.put(k, now);
        }
        Relay.send(this, src, all, when);
    }

    private String appName(String pkg) {
        try {
            return getPackageManager().getApplicationLabel(getPackageManager().getApplicationInfo(pkg, 0)).toString();
        } catch (Exception e) { return pkg; }
    }

    /** 대화형(문자 앱)이 아닌 알림 본문: 긴 글 → 짧은 글 */
    private static String body(Bundle ex) {
        String big = str(ex.getCharSequence(Notification.EXTRA_BIG_TEXT));
        String txt = str(ex.getCharSequence(Notification.EXTRA_TEXT));
        return big.length() >= txt.length() ? big : txt;
    }

    private static String str(CharSequence s) { return s == null ? "" : s.toString().trim(); }
}
