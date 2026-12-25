package io.github.dreaming2002.home;

import android.content.Context;

import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.function.IntConsumer;

/** 읽은 글을 지금 쓰는 Apps Script 중계로 보냄 (MacroDroid의 HTTP 요청과 같은 모양) */
final class Relay {
    private static final ExecutorService EX = Executors.newSingleThreadExecutor();
    /** 보낸 결과: 보냄 / 서버가 안 받음 / 연결 안 됨(인터넷 없음) */
    private static final int SENT = 1, REFUSED = 0, OFFLINE = -1;
    /** 인터넷이 없는 동안 모아 두는 개수(11.70에 30 → 200) */
    private static final int KEEP = 200;

    static void send(Context ctx, String src, String text) {
        final Context c = ctx.getApplicationContext();
        EX.execute(() -> {
            flush(c);
            if (post(c, src, text) == SENT) { done(c, src, text, " 보냄 · "); return; }
            List<String> q = waiting(c);
            if (q.size() < KEEP) q.add(src + "\u0001" + text.replace("\u0002", " "));
            save(c, q);
            Prefs.log(c, time() + " " + name(src) + " 아직 못 보냄(인터넷이 되면 다시) · " + head(text));
            RetryJob.plan(c);
        });
    }

    /** 못 보낸 것 다시 보내기(알림 읽기가 켜질 때·설정 화면을 열 때). 그래도 남으면 인터넷이 될 때 다시 */
    static void retryLater(Context ctx) {
        retry(ctx, left -> { if (left > 0) RetryJob.plan(ctx.getApplicationContext()); });
    }

    /** 다시 보내고 남은 건수를 알려 줌 */
    static void retry(Context ctx, IntConsumer then) {
        final Context c = ctx.getApplicationContext();
        EX.execute(() -> then.accept(flush(c)));
    }

    private static void done(Context c, String src, String text, String how) {
        Prefs.log(c, time() + " " + name(src) + how + head(text));
        Notify.sent(c, src, text);
        family(c, src, text);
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

    private static int post(Context c, String src, String text) {
        if (!Prefs.linked(c)) return REFUSED;
        // 정해진 구글 중계 주소(https://script.google.com/…/exec)로만 보냄
        if (!Prefs.relay(c).matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$")) return REFUSED;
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
            // Apps Script는 처리한 뒤 302(결과 주소로 이동)를 돌려줌 → 200·302 모두 성공. 로그인 화면으로 보내면(공개가 풀린 경우) 처리가 안 된 것
            String to = h.getHeaderField("Location");
            if (to != null && to.contains("//accounts.google.")) return REFUSED;
            return code == 200 || code == 302 || code == 303 ? SENT : REFUSED;
        } catch (Exception e) {
            return OFFLINE;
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

    /** 아직 못 보낸 것: "종류\u0001글"을 \u0002로 이어 이 폰에만 저장 */
    static List<String> waiting(Context c) {
        String q = Prefs.sp(c).getString("queue", "");
        return q.isEmpty() ? new ArrayList<>() : new ArrayList<>(Arrays.asList(q.split("\u0002")));
    }

    private static void save(Context c, List<String> q) {
        Prefs.sp(c).edit().putString("queue", String.join("\u0002", q)).commit();
    }

    /** 밀린 것을 온 순서대로 다시 보냄. 보낼 때마다 목록에서 지우고(중간에 앱이 꺼져도 다시 안 보냄), 연결이 안 되면 멈춤 → 남은 건수 */
    private static int flush(Context c) {
        List<String> q = waiting(c);
        if (q.isEmpty() || !Prefs.linked(c)) return 0;
        for (String it : new ArrayList<>(q)) {
            int i = it.indexOf('\u0001');
            String src = i < 0 ? "" : it.substring(0, i), text = it.substring(i + 1);
            int r = i < 0 ? SENT : post(c, src, text);
            if (r == OFFLINE) break;
            if (r != SENT) continue;
            q.remove(it);
            save(c, q);
            if (i >= 0) done(c, src, text, " 다시 보냄 · ");
        }
        return q.size();
    }
}
