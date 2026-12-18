package io.github.dreaming2002.home;

import android.content.Context;
import android.content.SharedPreferences;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** 읽은 글을 지금 쓰는 Apps Script 중계로 보냄 (MacroDroid의 HTTP 요청과 같은 모양) */
final class Relay {
    private static final ExecutorService EX = Executors.newSingleThreadExecutor();

    static void send(Context ctx, String src, String text) {
        final Context c = ctx.getApplicationContext();
        EX.execute(() -> {
            flush(c);
            boolean ok = post(c, src, text);
            if (!ok) queue(c, src, text);
            else { Notify.sent(c, src, text); family(c, src, text); }
            Prefs.log(c, time() + " " + name(src) + (ok ? " 보냄 · " : " 실패(나중에 다시) · ") + head(text));
        });
    }

    /** 인터넷이 없어 못 보낸 것 다시 보내기 */
    static void retryLater(Context ctx) {
        final Context c = ctx.getApplicationContext();
        EX.execute(() -> flush(c));
    }

    static String name(String src) {
        switch (src) {
            case "sms": return "카드 문자";
            case "kakao": return "삼성카드 카톡";
            case "bank": return "입금";
            case "push": return "카드 앱";
            case "test": return "테스트";
            default: return src;
        }
    }

    private static String head(String t) {
        String s = t.replaceAll("\\s+", " ").trim();
        return s.length() > 34 ? s.substring(0, 34) + "…" : s;
    }

    private static String time() {
        return new SimpleDateFormat("MM/dd HH:mm", Locale.KOREA).format(new Date());
    }

    private static boolean post(Context c, String src, String text) {
        if (!Prefs.linked(c)) return false;
        // 정해진 구글 중계 주소(https://script.google.com/…/exec)로만 보냄
        if (!Prefs.relay(c).matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$")) return false;
        HttpURLConnection h = null;
        try {
            String r = Prefs.relay(c);
            String from = "sms".equals(src) ? "1588-1688" : ("test".equals(src) ? "test" : "");
            String u = r + (r.contains("?") ? "&" : "?") + "key=" + URLEncoder.encode(Prefs.key(c), "UTF-8")
                    + "&src=" + src + "&from=" + from;
            h = (HttpURLConnection) new URL(u).openConnection();
            h.setRequestMethod("POST");
            h.setConnectTimeout(15000);
            h.setReadTimeout(20000);
            h.setInstanceFollowRedirects(false);
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "text/plain; charset=utf-8");
            byte[] b = text.getBytes(StandardCharsets.UTF_8);
            try (OutputStream o = h.getOutputStream()) { o.write(b); }
            int code = h.getResponseCode();
            // Apps Script는 처리한 뒤 302(결과 주소로 이동)를 돌려줌 → 200·302 모두 성공
            return code == 200 || code == 302 || code == 303;
        } catch (Exception e) {
            return false;
        } finally {
            if (h != null) h.disconnect();
        }
    }

    /** v10.90 가족 폰 알림: 일정 알림 Apps Script(웹 앱)에 알림 글만 보냄 → 일정 알림을 등록한 다른 휴대폰에 뜸.
     *  주소가 없거나 실패하면 조용히 넘어감(가계부 입력과는 상관없음) */
    private static void family(Context c, String src, String text) {
        if ("test".equals(src)) return;
        String u = Prefs.push(c);
        if (!u.matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$")) return;
        HttpURLConnection h = null;
        try {
            org.json.JSONObject j = new org.json.JSONObject();
            j.put("key", Prefs.key(c)).put("dev", Prefs.dev(c)).put("title", Notify.head(src, text))
                    .put("body", "bank".equals(src) ? "가족 폰에 온 입금 알림이에요 · 가계부에 들어가요" : "가족 폰에 온 카드 알림이에요 · 가계부에 들어가요");
            h = (HttpURLConnection) new URL(u).openConnection();
            h.setRequestMethod("POST");
            h.setConnectTimeout(15000);
            h.setReadTimeout(20000);
            h.setInstanceFollowRedirects(false);
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "text/plain; charset=utf-8");
            try (OutputStream o = h.getOutputStream()) { o.write(j.toString().getBytes(StandardCharsets.UTF_8)); }
            h.getResponseCode();
        } catch (Exception ignored) {
        } finally {
            if (h != null) h.disconnect();
        }
    }

    private static synchronized void queue(Context c, String src, String text) {
        SharedPreferences sp = Prefs.sp(c);
        String q = sp.getString("queue", "");
        String item = src + "\u0001" + text.replace("\u0002", " ");
        String[] L = q.isEmpty() ? new String[0] : q.split("\u0002");
        if (L.length >= 30) return;
        sp.edit().putString("queue", q.isEmpty() ? item : q + "\u0002" + item).apply();
    }

    private static synchronized void flush(Context c) {
        SharedPreferences sp = Prefs.sp(c);
        String q = sp.getString("queue", "");
        if (q.isEmpty() || !Prefs.linked(c)) return;
        StringBuilder left = new StringBuilder();
        for (String it : q.split("\u0002")) {
            int i = it.indexOf('\u0001');
            if (i < 0) continue;
            String s0 = it.substring(0, i), t0 = it.substring(i + 1);
            if (post(c, s0, t0)) family(c, s0, t0);
            else {
                if (left.length() > 0) left.append('\u0002');
                left.append(it);
            }
        }
        sp.edit().putString("queue", left.toString()).apply();
    }
}
