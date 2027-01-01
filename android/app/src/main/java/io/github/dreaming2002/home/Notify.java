package io.github.dreaming2002.home;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** 가계부로 보낸 뒤 휴대폰 알림. 웹 13.2(사용자 2027-01-01 '한 줄로 뜰 때 금액이 안 보여'): 윗줄 "💳 KB카드 · 5,000원", 아랫줄 "스타벅스 · 가계부로 보냈어요" */
final class Notify {
    /** 웹 11.85(사용자 2026-12-28 '둘 다 소리 나게'): 결제한 폰 알림도 소리 → 중요도는 이미 만든 채널에서 못 올려서 새 채널 id */
    private static final String CH = "sent2";
    private static final Pattern AMT = Pattern.compile("(\\d{1,3}(,\\d{3})+|\\d+)\\s*원");
    private static final Pattern WON = Pattern.compile("\\d\\s*원");
    private static final Pattern NOT_AMT = Pattern.compile("(누적|잔액|한도|잔여|수수료|총)[^\\n\\d]{0,8}[\\d,]+\\s*원");
    private static final Pattern FAMT = Pattern.compile("((US\\$|HK\\$|\\$|¥|€|£|(?<![A-Za-z])[A-Z]{3})\\s*\\d[\\d,]*(\\.\\d+)?)|(\\d[\\d,]*(\\.\\d+)?\\s*(USD|JPY|EUR|GBP|CNY|달러|엔|유로|위안))");
    private static int id = 1000;

    static boolean on(Context c) { return Prefs.sp(c).getBoolean("ntf", true); }

    static void sent(Context c, String src, String text) {
        if (!on(c) || "test".equals(src)) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null) return;
        if (nm.getNotificationChannel(CH) == null) {
            try { nm.deleteNotificationChannel("sent"); } catch (Exception ignored) { } // 소리 없던 옛 채널
            NotificationChannel ch = new NotificationChannel(CH, "가계부로 보냄", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("카드 문자·입금 알림을 가계부로 보냈을 때");
            nm.createNotificationChannel(ch);
        }
        String where = place(src, text), body = (where.isEmpty() ? "" : where + " · ") + "가계부로 보냈어요";
        Intent open = new Intent(Intent.ACTION_MAIN);
        open.setClassName(c, "com.google.androidbrowserhelper.trusted.LauncherActivity");
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new Notification.Builder(c, CH)
                .setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(title(src, text))
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(pi)
                .setAutoCancel(true)
                .setGroup("sent")
                .build();
        try { nm.notify(id++, n); } catch (SecurityException ignored) { } // 알림 권한이 없으면 조용히 넘어감
    }

    /** 11.82 앱이 직접 받은 알림의 꼬리표 앞머리 */
    static final String PUSH = "push:";
    private static final String HOME = "https://dreaming-2002.github.io/dreaming/?app=1";

    /** 11.82 앱이 직접 받은 일정·보고서·가족 결제 알림(소리 남). 못 띄우면 false */
    static boolean push(Context c, String title, String body, String tag, String url) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        if (nm == null || !nm.areNotificationsEnabled()) return false;
        boolean fam = tag.startsWith("pay-");
        String ch = fam ? "family" : "sched";
        if (nm.getNotificationChannel(ch) == null)
            nm.createNotificationChannel(new NotificationChannel(ch, fam ? "가족 폰 결제·입금" : "일정·보고서", NotificationManager.IMPORTANCE_HIGH));
        // 보고서 알림(./?rp=2026-12)은 누르면 그 달 보고서로
        String go = url.matches("^\\./\\?rp=\\d{4}-\\d{2}$") ? HOME + "&" + url.substring(3) : HOME;
        Intent open = new Intent(Intent.ACTION_VIEW, android.net.Uri.parse(go));
        open.setClassName(c, "com.google.androidbrowserhelper.trusted.LauncherActivity");
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        Notification n = new Notification.Builder(c, ch)
                .setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(PendingIntent.getActivity(c, 1, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT))
                .setAutoCancel(true)
                .build();
        try { nm.notify(PUSH + tag, 1, n); return true; } catch (SecurityException e) { return false; }
    }

    /** 알림 윗줄: 종류와 금액만(결제처가 길어도 금액이 잘리지 않게). "💳 KB카드 · 5,000원" / "↩ KB카드 취소 · 5,000원" / "💰 입금 · 1,000,000원" / "🏦 출금 · 9,150원". 가족 폰 알림 제목에도 씀 */
    static String title(String src, String text) {
        String amt = amount(text), card = "bank".equals(src) ? "" : card(text);
        String kind = out(src, text) ? "🏦 출금" : "bank".equals(src) ? "💰 입금" : card.isEmpty() ? "📩 " + Relay.name(src) : cancel(text) ? "↩ " + card + " 취소" : "💳 " + card;
        return kind + (amt.isEmpty() ? "" : " · " + amt);
    }

    /** 알림 아랫줄 앞: 결제처·보낸 사람·보험료/카드값 이름(모르면 빈칸) */
    static String place(String src, String text) { return out(src, text) ? payee(text) : shop(text); }

    /** 가족 폰 알림 아랫줄: "가족 폰에 온 결제 · 스타벅스". 앞머리(FAMILY)는 앱이 알아보는 표시라 바꾸지 말 것 */
    static String famBody(String src, String text) {
        String where = place(src, text);
        return NotiService.FAMILY + (out(src, text) ? "출금" : "bank".equals(src) ? "입금" : cancel(text) ? "취소" : "결제") + " · " + (where.isEmpty() ? "가계부에 들어가요" : where);
    }

    /** 11.85~13.1 앱의 제목(결제처가 금액 앞). 이제 보이진 않고, 한 폰만 새 앱일 때 겹침 알림을 지우려고 기억만 해 둠 */
    static String head(String src, String text) {
        String amt = amount(text);
        if (out(src, text)) { // 웹 11.85: 통장 출금(보험료·카드값)은 '입금'이라 하지 않음
            String who = payee(text);
            return "🏦 " + (who.isEmpty() ? "" : who + " ") + "출금" + (amt.isEmpty() ? "" : " " + amt);
        }
        String shop = shop(text), card = "bank".equals(src) ? "" : card(text);
        if (!card.isEmpty()) // 웹 11.85: "💳 KB카드 · 스타벅스 5,000원" / "↩ KB카드 취소 · 스타벅스 5,000원"
            return (cancel(text) ? "↩ " + card + " 취소" : "💳 " + card) + (shop.isEmpty() ? "" : " · " + shop) + (amt.isEmpty() ? "" : " " + amt);
        return old(src, text);
    }

    /** 11.84까지의 제목(카드 이름 없이). 한 폰만 새 앱일 때도 가족카드 겹침 알림을 지우려고 같이 기억해 둠 */
    static String old(String src, String text) {
        String amt = amount(text), shop = shop(text);
        return ("bank".equals(src) ? "💰 " : "📩 ") + (shop.isEmpty() ? Relay.name(src) : shop) + (amt.isEmpty() ? "" : " " + amt);
    }

    private static final String[][] CARD = {
            {"현대\\s*백화점\\s*카드", "현대백화점카드"}, {"KB|국민", "KB카드"}, {"삼성", "삼성카드"}, {"현대", "현대카드"}, {"신한", "신한카드"}, {"롯데", "롯데카드"},
            {"하나", "하나카드"}, {"우리", "우리카드"}, {"NH|농협", "농협카드"}, {"BC|비씨", "BC카드"}, {"씨티", "씨티카드"}, {"IBK|기업", "IBK카드"},
            {"카카오\\s*뱅크", "카카오뱅크"}, {"토스\\s*뱅크", "토스뱅크"}, {"케이\\s*뱅크", "케이뱅크"}, {"청주페이", "청주페이"}};
    /** 알림 첫머리(카드사 이름이 오는 곳)에서 카드 이름. 모르면 빈칸 → 예전 제목 */
    static String card(String text) {
        String t = text.replace("\u200b", "");
        Matcher b = Pattern.compile("\\[([^\\]]{1,12})\\]").matcher(t);
        String headPart = "";
        while (b.find()) if (!b.group(1).contains("발신")) { headPart = b.group(1); break; }
        String first = headPart.isEmpty() ? t.substring(0, Math.min(t.length(), 40)) : headPart;
        for (String[] c : CARD) if (Pattern.compile(c[0], Pattern.CASE_INSENSITIVE).matcher(first).find() && (headPart.isEmpty() ? first.matches("(?s).*(카드|체크|페이|뱅크|KB|NH).*") : true)) return c[1];
        if (headPart.matches(".{1,8}(카드|체크)")) return headPart;
        return "";
    }

    static boolean cancel(String text) { return text.contains("취소"); }

    /** 통장 알림 중 출금(입금이 아닌 것) */
    static boolean out(String src, String text) {
        String t = text.replace("입출금", "");
        return "bank".equals(src) && (t.contains("출금") || t.contains("이체")) && !t.contains("입금");
    }

    static boolean won(String text) { return AMT.matcher(text).find() || Pattern.compile("\\d{1,3},\\d{3}").matcher(text).find(); }

    /** 웹 11.86: 보험료·카드값이 아닌 통장 출금 → 가계부로 조용히 보냄(고정비인지는 웹만 앎, 개인 이체가 가족 폰에 뜨지 않게) */
    static boolean quiet(String src, String text) { return out(src, text) && !NotiService.INS.matcher(text).find(); }

    /** 출금 알림에 찍힌 보험사 이름(KB 줄임말 포함) → "OO 보험료", 카드값이면 "OO카드". 어느 보험인지는 웹(가계부)에서만 앎 */
    private static final String[][] PAYEE = {
            {"현대\\s*해상|현대해", "현대해상"}, {"메리츠", "메리츠"}, {"DB\\s*손|동부\\s*화재", "DB손해보험"}, {"DB\\s*생명", "DB생명"},
            {"우체국|우정사업|우체|(?<![가-힣0-9０-９])[0-9０-９][\\s\u3000]*[0-9０-９]?[\\s\u3000]*[0-9０-９]?[\\s\u3000]*[0-9０-９][\\s\u3000]*우[\\s\u3000]*[0-9０-９]", "우체국"},
            {"삼성\\s*화재", "삼성화재"}, {"삼성\\s*생명", "삼성생명"}, {"KB\\s*손", "KB손해보험"}, {"KB\\s*(라이프|생명)", "KB라이프"},
            {"한화\\s*(손|화재)", "한화손해보험"}, {"한화\\s*생명", "한화생명"}, {"흥국", "흥국"}, {"교보", "교보"}, {"롯데\\s*손", "롯데손해보험"},
            {"라이나|처브", "라이나"}, {"AIA", "AIA"}, {"농협\\s*(생명|손)|NH\\s*(생명|손)", "농협"}, {"신한\\s*(라이프|생명)", "신한라이프"}, {"동양\\s*생명", "동양생명"},
            {"미래에셋", "미래에셋"}, {"메트\\s*라이프|MetLife", "메트라이프"}, {"공제", "공제"}};
    static String payee(String text) {
        for (String[] p : PAYEE) if (Pattern.compile(p[0], Pattern.CASE_INSENSITIVE).matcher(text).find()) return p[1] + " 보험료";
        Matcher m = Pattern.compile("([가-힣A-Za-z]{1,6})카드").matcher(text);
        if (m.find()) return m.group(1) + "카드";
        return Pattern.compile("보험|생명|라이프|화재|손해|손보|해상").matcher(text).find() ? "보험료" : "";
    }

    /** 승인 금액(잔액·누적 말고 첫 금액) */
    static String amount(String t) {
        // 해외결제(웹 11.59): 누적 말고 원화 금액이 없으면 외화 금액 그대로 "USD 12.99"
        if (!WON.matcher(NOT_AMT.matcher(t).replaceAll("")).find()) {
            Matcher f = FAMT.matcher(t);
            if (f.find()) return f.group().trim();
        }
        Matcher m = AMT.matcher(t.replace("잔액", "\n잔액"));
        return m.find() ? m.group(1) + "원" : "";
    }

    /** 사용처 짐작: 금액 뒤쪽 줄에서 날짜·숫자·카드 이름이 아닌 마지막 낱말 (못 찾으면 빈칸) */
    static String shop(String t) {
        String best = "";
        for (String line : t.split("\n")) {
            String s = line.replaceAll("\\[[^\\]]*\\]", " ").trim()
                    .replaceAll("^\\d{1,2}/\\d{1,2}\\s+\\d{1,2}:\\d{2}\\s*", "");
            if (s.isEmpty() || s.endsWith("님") || s.contains("카드") || s.contains("누적") || s.contains("잔액") || s.contains("승인")) continue;
            if (s.matches(".*\\d\\s*원.*") || s.matches("[\\d\\s/:*\\-.,()]+")) continue;
            if (s.length() <= 20) best = s;
        }
        return best;
    }
}
