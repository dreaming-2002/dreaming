package io.github.dreaming2002.home;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** 가계부로 보낸 뒤 휴대폰 알림 한 줄: "스타벅스 5,000원 → 가계부로 보냈어요" */
final class Notify {
    private static final String CH = "sent";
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
            NotificationChannel ch = new NotificationChannel(CH, "가계부로 보냄", NotificationManager.IMPORTANCE_LOW);
            ch.setDescription("카드 문자·입금 알림을 가계부로 보냈을 때");
            nm.createNotificationChannel(ch);
        }
        String title = head(src, text) + " → 가계부로 보냈어요";
        Intent open = new Intent(Intent.ACTION_MAIN);
        open.setClassName(c, "com.google.androidbrowserhelper.trusted.LauncherActivity");
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        PendingIntent pi = PendingIntent.getActivity(c, 0, open, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification n = new Notification.Builder(c, CH)
                .setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(title)
                .setContentText("앱을 열면 분류까지 들어가요")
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

    /** "📩 스타벅스 5,000원" / "💰 청주도시공사 3,000,000원" (가족 폰 알림 제목에도 씀) */
    static String head(String src, String text) {
        String amt = amount(text), shop = shop(text);
        return ("bank".equals(src) ? "💰 " : "📩 ") + (shop.isEmpty() ? Relay.name(src) : shop) + (amt.isEmpty() ? "" : " " + amt);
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
