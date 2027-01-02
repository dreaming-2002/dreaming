package io.github.dreaming2002.home;

import android.content.Context;
import android.content.SharedPreferences;

/** 이 폰에만 저장되는 설정 (폰마다 읽을 카드가 다를 수 있음) */
final class Prefs {
    /** 11.70에 더한 카드: 현대백화점카드는 현대카드와 다른 회사라 '현대카드' 글자로는 안 걸림(사용자 2026-12-25) */
    private static final String NEW5 = "현대백화점카드";
    /** 국내 카드사 모두(11.1, 사용자: 가진 카드만 말고 모든 카드사 공통 — 문자·카톡·앱 푸시 어느 쪽이든).
     *  가게 이름일 수 있는 은행 이름만은(우체국·신협 등) 뒤에 체크/카드가 붙은 글자로 */
    static final String ALL_CARDS = "KB국민, 삼성카드, 현대카드, 신한카드, 신한체크, 롯데카드, 하나카드, 하나체크, 우리카드, 우리체크, "
            + "NH카드, 농협카드, NH농협, BC카드, 비씨카드, 씨티카드, IBK, 카카오뱅크, 토스뱅크, 케이뱅크, "
            + "수협카드, 광주카드, 전북카드, 제주카드, BNK, 경남카드, 부산카드, iM카드, iM뱅크, DGB, 대구카드, SC제일, "
            + "우체국체크, MG체크, 새마을금고체크, 신협카드, 신협체크, " + NEW5;
    static final String DEF_SMS = ALL_CARDS;
    static final String DEF_KAKAO = ALL_CARDS;
    static final String DEF_PUSH = "농협, " + ALL_CARDS + ", 청주페이";

    /** 기본 글자를 바꿀 때마다 1씩 올림 → 예전에 저장한 폰도 앱을 열면 알아서 맞춤 */
    static final int DEF_VER = 6;
    private static boolean migrated;

    static SharedPreferences sp(Context c) {
        SharedPreferences p = c.getSharedPreferences("home", Context.MODE_PRIVATE);
        if (!migrated) { migrated = true; migrate(p); }
        return p;
    }

    /** 예전 저장값 고치기 (앱을 열 때 한 번)
     *  2: 앱 푸시 칸에 새 기본 글자(농협·청주페이 등) 더하기, 농협은 카드 문자 칸에서 빼기(두 번 방지), 쉼표·공백 정리
     *  3: 삼성카드 알림이 카톡 → 문자로 바뀜(사용자 2026-12-17) → 카드 문자 칸에 삼성카드 더하기
     *  4: 모든 카드사(11.1) → 문자·카톡·앱 푸시 칸에 ALL_CARDS 더하기(적어 둔 글자는 그대로 둠)
     *  5: 11.70에 더한 카드(NEW5)만 더하기
     *  6: '처음 보는 카드 알림'에 남은 옛 기록 중 이제 저절로 읽거나(ALL_CARDS) 안 읽기로 한 것(토스 카드 결제, 카톡 대화) 치우기(웹 13.4) */
    private static void migrate(SharedPreferences p) {
        int v = p.getInt("defv", 0);
        if (v >= DEF_VER) return;
        SharedPreferences.Editor e = p.edit();
        String sms = p.contains("w_sms") ? p.getString("w_sms", "") : null;
        if (v < 2) {
            if (p.contains("w_push")) e.putString("w_push", tidy(p.getString("w_push", "") + "," + DEF_PUSH));
            if (sms != null) {
                StringBuilder b = new StringBuilder();
                for (String w : words(sms)) if (!squash(w).contains("농협")) b.append(w).append(',');
                sms = tidy(b.toString());
                if (sms.isEmpty()) sms = DEF_SMS;
            }
            if (p.contains("w_kakao")) e.putString("w_kakao", tidy(p.getString("w_kakao", "")));
            if (p.contains("w_skip")) e.putString("w_skip", tidy(p.getString("w_skip", "")));
            e.putBoolean("on_push", true);
        }
        if (v < 3 && sms != null) sms = tidy(sms + ",삼성카드");
        if (v < 4) {
            if (sms != null) sms = tidy(sms + "," + ALL_CARDS);
            if (p.contains("w_kakao")) e.putString("w_kakao", tidy(p.getString("w_kakao", "") + "," + ALL_CARDS));
            if (p.contains("w_push")) e.putString("w_push", tidy(p.getString("w_push", "") + "," + ALL_CARDS));
            e.putBoolean("on_kakao", true);
            e.putBoolean("on_push", true);
            e.putBoolean("on_sms", true);
        }
        if (v == 4) {
            if (sms != null) sms = tidy(sms + "," + NEW5);
            if (p.contains("w_kakao")) e.putString("w_kakao", tidy(p.getString("w_kakao", "") + "," + NEW5));
            if (p.contains("w_push")) e.putString("w_push", tidy(p.getString("w_push", "") + "," + NEW5));
        }
        if (sms != null) e.putString("w_sms", sms);
        if (p.contains("unk")) e.putString("unk", stillUnknown(p.getString("unk", "")));
        e.putInt("defv", DEF_VER).apply();
    }

    /** '처음 보는 카드 알림' 목록("온 때 · 앱\u0001글"을 \u0002로 이음)에서 아직도 모르는 것만 남김 */
    static String stillUnknown(String unk) {
        java.util.List<String> L = new java.util.ArrayList<>();
        for (String it : unk.split("\u0002")) {
            int i = it.indexOf('\u0001');
            if (i < 0) continue;
            String app = it.substring(0, i), text = it.substring(i + 1);
            if (app.endsWith("· 카카오톡") || app.endsWith("· 메시지") && !NotiService.COMPANY.matcher(text).find()) continue; // 사람들과 나눈 대화
            if (app.endsWith("· 토스") && NotiService.tossSkip(text) || hasAny(text, ALL_CARDS)) continue;
            L.add(it);
        }
        return String.join("\u0002", L);
    }

    /** 쉼표·띄어쓰기 실수를 정리하고 같은 글자는 한 번만: "현대카드,,신한카드 , 현대카드" → "현대카드, 신한카드" */
    static String tidy(String s) {
        java.util.LinkedHashMap<String, String> m = new java.util.LinkedHashMap<>();
        for (String w : words(s)) { String k = squash(w); if (!k.isEmpty() && !m.containsKey(k)) m.put(k, w.replaceAll("\\s+", " ")); }
        return android.text.TextUtils.join(", ", m.values());
    }

    static String relay(Context c) { return sp(c).getString("relay", ""); }
    static String key(Context c) { return sp(c).getString("key", ""); }
    /** 가족 폰 알림(v10.90): 일정 알림 Apps Script 웹 앱 주소 + 이 폰 웹 알림 id(그 폰에는 다시 안 보냄) */
    static String push(Context c) { return sp(c).getString("push", ""); }
    static String dev(Context c) { return sp(c).getString("dev", ""); }
    static boolean linked(Context c) { return !relay(c).isEmpty() && !key(c).isEmpty(); }

    static boolean on(Context c, String ch) {
        return sp(c).getBoolean("on_" + ch, true);
    }
    static String smsWords(Context c) { return sp(c).getString("w_sms", DEF_SMS); }
    static String kakaoWords(Context c) { return sp(c).getString("w_kakao", DEF_KAKAO); }
    static String pushWords(Context c) { return sp(c).getString("w_push", DEF_PUSH); }
    /** 웹 11.88: KB스타뱅킹 말고 입금·출금 알림을 읽을 은행 앱 이름(쉼표, 폰에 보이는 앱 이름 일부) */
    static String bankApps(Context c) { return sp(c).getString("w_bank", ""); }
    static String skipWords(Context c) { return sp(c).getString("w_skip", ""); }

    /** 쉼표·줄바꿈으로 나눈 글자 목록 */
    static String[] words(String s) {
        String[] a = s.split("[,，、;；/\\n]");
        java.util.ArrayList<String> out = new java.util.ArrayList<>();
        for (String w : a) { w = w.trim(); if (!w.isEmpty()) out.add(w); }
        return out.toArray(new String[0]);
    }

    static boolean hasAny(String text, String list) {
        String t = squash(text);
        for (String w : words(list)) if (t.contains(squash(w))) return true;
        return false;
    }

    /** 띄어쓰기·보이지 않는 글자 무시하고 비교 */
    static String squash(String s) {
        return s.replaceAll("[\\s\\u200B-\\u200F\\u2060\\uFEFF]", "");
    }

    /** 처음 보는 카드 알림(이 폰에서 읽지 않은 것) — 이 폰에만 최근 10개 */
    static void unknown(Context c, String app, String text) {
        String item = new java.text.SimpleDateFormat("MM/dd HH:mm", java.util.Locale.KOREA).format(new java.util.Date())
                + " · " + app + "\u0001" + text.replace("\u0002", " ");
        String old = sp(c).getString("unk", "");
        String[] L = old.isEmpty() ? new String[0] : old.split("\u0002");
        StringBuilder b = new StringBuilder(item);
        for (int i = 0; i < L.length && i < 9; i++) b.append('\u0002').append(L[i]);
        sp(c).edit().putString("unk", b.toString()).apply();
    }

    /** 처음 보는 카드 알림 하나를 목록에서 뺌(가계부로 보낸 뒤) */
    static void unknownDrop(Context c, String item) {
        java.util.List<String> L = new java.util.ArrayList<>(java.util.Arrays.asList(sp(c).getString("unk", "").split("\u0002")));
        L.remove(item);
        sp(c).edit().putString("unk", String.join("\u0002", L)).apply();
    }

    /** 11.75 이미 본 카드 알림 표시(최근 300개): 알림 읽기가 끊겼다 이어질 때 놓친 것만 골라 보내려고.
     *  본 적 없으면 적고 true. 'seen'이 아직 없으면(앱을 새로 설치·업데이트한 직후) seenReady가 false */
    static boolean seenReady(Context c) { return sp(c).contains("seen"); }

    static synchronized boolean firstSeen(Context c, String mark) {
        String old = sp(c).getString("seen", "");
        java.util.List<String> L = new java.util.ArrayList<>(java.util.Arrays.asList(old.split(",")));
        if (L.contains(mark)) return false;
        L.add(mark);
        if (L.size() > 300) L = L.subList(L.size() - 300, L.size());
        sp(c).edit().putString("seen", String.join(",", L)).commit();
        return true;
    }

    /** 11.82 겹친 알림 찾기: 최근 30개의 글과 시각. "mine" = 이 폰이 직접 보낸 결제의 제목+아랫줄(13.2)과 옛 앱 제목, "pushed" = 앱이 받아 띄운 알림(제목+내용) */
    private static final long TWIN = 30 * 60 * 1000L;

    static void mine(Context c, String title) { note(c, "mine", title); }
    static boolean isMine(Context c, String title, String body, long at) { return noted(c, "mine", title + body, at) || noted(c, "mine", title, at); }
    static void pushed(Context c, String text) { note(c, "pushed", text); }
    static boolean isPushed(Context c, String text, long at) { return noted(c, "pushed", text, at); }

    private static synchronized void note(Context c, String k, String text) {
        String old = sp(c).getString(k, "");
        String[] L = old.isEmpty() ? new String[0] : old.split("\u0002");
        StringBuilder b = new StringBuilder(System.currentTimeMillis() + "\u0001" + squash(text));
        for (int i = 0; i < L.length && i < 29; i++) b.append('\u0002').append(L[i]);
        sp(c).edit().putString(k, b.toString()).commit();
    }

    /** 그 알림이 온 때(at)의 앞뒤 30분 안에 같은 글이 있었는지 */
    private static synchronized boolean noted(Context c, String k, String text, long at) {
        String t = squash(text);
        for (String it : sp(c).getString(k, "").split("\u0002")) {
            int i = it.indexOf('\u0001');
            if (i > 0 && it.substring(i + 1).equals(t) && Math.abs(at - Long.parseLong(it.substring(0, i))) < TWIN) return true;
        }
        return false;
    }

    /** 11.82 앱 알림 등록: 이 앱의 id(처음 한 번 만듦)·등록 상태·이 폰에 있는 브라우저 id들(앱이 받으면 이쪽으로는 안 보냄) */
    static synchronized String appId(Context c) {
        String a = sp(c).getString("aid", "");
        if (a.isEmpty()) {
            a = "a" + java.util.UUID.randomUUID().toString().replace("-", "").substring(0, 14);
            sp(c).edit().putString("aid", a).commit();
        }
        return a;
    }
    static String regState(Context c) { return sp(c).getString("reg", ""); }

    static synchronized java.util.List<String> webIds(Context c) {
        java.util.LinkedHashSet<String> s = new java.util.LinkedHashSet<>(java.util.Arrays.asList(words(sp(c).getString("webs", ""))));
        if (!dev(c).isEmpty()) s.add(dev(c));
        return new java.util.ArrayList<>(s);
    }

    /** 처음 보는 브라우저면 적고 true */
    static synchronized boolean addWebId(Context c, String id) {
        java.util.List<String> L = webIds(c);
        if (L.contains(id)) return false;
        L.add(id);
        sp(c).edit().putString("webs", String.join(",", L)).commit();
        return true;
    }

    static void log(Context c, String line) {
        String old = sp(c).getString("log", "");
        String[] L = old.isEmpty() ? new String[0] : old.split("\n");
        StringBuilder b = new StringBuilder(line);
        for (int i = 0; i < L.length && i < 7; i++) b.append('\n').append(L[i]);
        sp(c).edit().putString("log", b.toString()).apply();
    }
}
