package io.github.dreaming2002.home;

import android.content.Context;
import android.content.SharedPreferences;

/** 이 폰에만 저장되는 설정 (폰마다 읽을 카드가 다를 수 있음) */
final class Prefs {
    static final String DEF_SMS = "KB국민카드, 농협";
    static final String DEF_KAKAO = "삼성카드";
    static final String DEF_PUSH = "현대카드, 신한카드, 청주페이";

    static SharedPreferences sp(Context c) {
        return c.getSharedPreferences("home", Context.MODE_PRIVATE);
    }

    static String relay(Context c) { return sp(c).getString("relay", ""); }
    static String key(Context c) { return sp(c).getString("key", ""); }
    static boolean linked(Context c) { return !relay(c).isEmpty() && !key(c).isEmpty(); }

    static boolean on(Context c, String ch) {
        return sp(c).getBoolean("on_" + ch, !"push".equals(ch));
    }
    static String smsWords(Context c) { return sp(c).getString("w_sms", DEF_SMS); }
    static String kakaoWords(Context c) { return sp(c).getString("w_kakao", DEF_KAKAO); }
    static String pushWords(Context c) { return sp(c).getString("w_push", DEF_PUSH); }
    static String skipWords(Context c) { return sp(c).getString("w_skip", ""); }

    /** 쉼표·줄바꿈으로 나눈 글자 목록 */
    static String[] words(String s) {
        String[] a = s.split("[,，\\n]");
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

    static void log(Context c, String line) {
        String old = sp(c).getString("log", "");
        String[] L = old.isEmpty() ? new String[0] : old.split("\n");
        StringBuilder b = new StringBuilder(line);
        for (int i = 0; i < L.length && i < 7; i++) b.append('\n').append(L[i]);
        sp(c).edit().putString("log", b.toString()).apply();
    }
}
