package io.github.dreaming2002.home;

import android.content.Context;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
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

    /** 11.75 서버가 안 받은 글은 이만큼 지난 뒤에 다시: 옛 중계 코드는 저장에 실패해도 2분 동안 같은 글을 '중복'이라며 버림 */
    private static final long HOLD = 130_000L;
    /** 서버가 안 받은 글 → 그때 시각 */
    private static final Map<String, Long> REFUSED_AT = new HashMap<>();
    private static final Object LOCK = new Object();

    static void send(Context ctx, String src, String text) { send(ctx, src, text, System.currentTimeMillis()); }

    /** 11.75 보내기 전에 먼저 이 폰에 적어 두고, 가계부가 받은 것을 확인한 뒤에 지움 → 보내는 중에 앱이 꺼져도 다음에 다시 보냄. when = 알림이 온 때 */
    static void send(Context ctx, String src, String text, long when) {
        final Context c = ctx.getApplicationContext();
        final String it = src + "\u0001" + text.replace("\u0001", " ").replace("\u0002", " ") + "\u0001" + when;
        synchronized (LOCK) {
            List<String> q = waiting(c);
            if (q.size() >= KEEP) q.remove(0);
            q.add(it);
            save(c, q);
        }
        EX.execute(() -> {
            flush(c, it);
            if (!waiting(c).contains(it)) return;
            Prefs.log(c, time() + " " + name(src) + (REFUSED_AT.containsKey(it) ? " 가계부가 못 받음(잠시 뒤 다시) · " : " 아직 못 보냄(인터넷이 되면 다시) · ") + head(text));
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
        EX.execute(() -> then.accept(flush(c, null)));
    }

    private static void done(Context c, String src, String text, String how) {
        Prefs.log(c, time() + " " + (Notify.out(src, text) ? "출금" : name(src)) + how + head(text));
        if (Notify.quiet(src, text)) return;
        if (!"test".equals(src)) {
            Prefs.mine(c, Notify.title(src, text) + Notify.famBody(src, text)); // 13.2 제목엔 결제처가 없어서 아랫줄까지 같아야 같은 결제
            Prefs.mine(c, Notify.head(src, text)); // 13.1까지의 앱이 보낸 가족 폰 알림 제목도 알아보게
            Prefs.mine(c, Notify.old(src, text)); // 11.84까지의 앱
            NotiService.dropTwins();
        }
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

    private static int post(Context c, String src, String text, String when) {
        if (!Prefs.linked(c)) return REFUSED;
        // 정해진 구글 중계 주소(https://script.google.com/…/exec)로만 보냄
        if (!Prefs.relay(c).matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$")) return REFUSED;
        HttpURLConnection h = null;
        try {
            String r = Prefs.relay(c);
            String from = "sms".equals(src) ? "1588-1688" : ("test".equals(src) ? "test" : "");
            String u = r + (r.contains("?") ? "&" : "?") + "key=" + URLEncoder.encode(Prefs.key(c), "UTF-8")
                    + "&src=" + src + "&from=" + from + (when.isEmpty() ? "" : "&t=" + when);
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
            if (code == 200) return took(read(h)) ? SENT : REFUSED;
            if (code != 302 && code != 303) return REFUSED;
            return to == null || !to.startsWith("https://script.googleusercontent.com/") || took(answer(to)) ? SENT : REFUSED;
        } catch (Exception e) {
            return OFFLINE;
        } finally {
            if (h != null) h.disconnect();
        }
    }

    /** 11.75 중계의 답 글: 저장하지 못했으면 'error …', 키가 틀리면 'forbidden', 스크립트가 멈췄으면 오류 화면(HTML). 그 밖(ok·duplicate 등)은 받은 것 */
    static boolean took(String answer) {
        String s = answer.trim().toLowerCase(Locale.ROOT);
        return !(s.startsWith("error") || s.startsWith("forbidden") || s.startsWith("<!doctype") || s.startsWith("<html"));
    }

    /** 결과 주소를 열어 답 글을 읽음. 못 읽으면(연결 끊김) 예외 → 다시 보냄(같은 글이 두 번 가도 가계부엔 한 번만 들어감) */
    private static String answer(String url) throws java.io.IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setConnectTimeout(15000);
            h.setReadTimeout(20000);
            return h.getResponseCode() == 200 ? read(h) : "";
        } finally {
            h.disconnect();
        }
    }

    private static String read(HttpURLConnection h) throws java.io.IOException {
        try (InputStream in = h.getInputStream()) {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[512];
            for (int n; o.size() < 2048 && (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return new String(o.toByteArray(), StandardCharsets.UTF_8);
        }
    }

    /** v10.90 가족 폰 알림: 일정 알림 Apps Script(웹 앱)에 알림 글만 보냄 → 일정 알림을 등록한 다른 휴대폰에 뜸.
     *  주소가 없거나 실패하면 조용히 넘어감(가계부 입력과는 상관없음) */
    private static void family(Context c, String src, String text) {
        if ("test".equals(src)) return;
        if (!isExec(Prefs.push(c))) return;
        try {
            org.json.JSONObject j = new org.json.JSONObject();
            j.put("key", Prefs.key(c)).put("dev", Prefs.dev(c)).put("app", Prefs.appId(c)).put("title", Notify.title(src, text))
                    .put("body", Notify.famBody(src, text));
            ask(Prefs.push(c), j.toString());
        } catch (Exception ignored) { }
        PushService.register(c, false, null);
    }

    static boolean isExec(String u) { return u.matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$"); }

    /** 일정 알림 Apps Script에 보내고 답 글을 읽음 */
    static String ask(String url, String json) throws java.io.IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        try {
            h.setRequestMethod("POST");
            h.setConnectTimeout(15000);
            h.setReadTimeout(20000);
            h.setInstanceFollowRedirects(false);
            h.setDoOutput(true);
            h.setRequestProperty("Content-Type", "text/plain; charset=utf-8");
            try (OutputStream o = h.getOutputStream()) { o.write(json.getBytes(StandardCharsets.UTF_8)); }
            int code = h.getResponseCode();
            String to = h.getHeaderField("Location");
            if (code == 200) return read(h);
            return to != null && to.startsWith("https://script.googleusercontent.com/") ? answer(to) : "";
        } finally {
            h.disconnect();
        }
    }

    /** 아직 못 보낸 것: "종류\u0001글\u0001온 때"(11.75 전에 적은 것은 온 때가 없음)를 \u0002로 이어 이 폰에만 저장 */
    static List<String> waiting(Context c) {
        String q = Prefs.sp(c).getString("queue", "");
        return q.isEmpty() ? new ArrayList<>() : new ArrayList<>(Arrays.asList(q.split("\u0002")));
    }

    private static void save(Context c, List<String> q) {
        Prefs.sp(c).edit().putString("queue", String.join("\u0002", q)).commit();
    }

    /** 밀린 것을 온 순서대로 보냄. 받은 것을 확인할 때마다 목록에서 지우고, 연결이 안 되면 멈춤 → 남은 건수. now = 방금 온 것(기록에 '다시 보냄' 대신 '보냄') */
    private static int flush(Context c, String now) {
        if (!Prefs.linked(c)) return 0;
        for (String it : waiting(c)) {
            Long no = REFUSED_AT.get(it);
            if (no != null && System.currentTimeMillis() - no < HOLD) continue;
            String[] p = it.split("\u0001", -1);
            boolean ok = p.length > 1;
            int r = ok ? post(c, p[0], p[1], p.length > 2 ? p[2] : "") : SENT;
            if (r == OFFLINE) break;
            if (r != SENT) { REFUSED_AT.put(it, System.currentTimeMillis()); continue; }
            REFUSED_AT.remove(it);
            synchronized (LOCK) {
                List<String> q = waiting(c);
                q.remove(it);
                save(c, q);
            }
            if (ok) done(c, p[0], p[1], it.equals(now) ? " 보냄 · " : " 다시 보냄 · ");
        }
        return waiting(c).size();
    }
}
