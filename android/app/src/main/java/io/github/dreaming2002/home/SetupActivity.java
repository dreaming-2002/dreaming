package io.github.dreaming2002.home;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ComponentName;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.text.InputType;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.Switch;
import android.widget.TextView;
import android.widget.Toast;

import java.util.HashMap;
import java.util.Map;

/** 이 폰의 자동 입력 설정: 연결 상태 · 알림 읽기 허용 · 읽을 카드 */
public class SetupActivity extends Activity {
    private static final int NAVY = 0xFF1A2358, GRAY = 0xFF6B7280, OK = 0xFF15803D, WARN = 0xFFB45309;
    private LinearLayout root;
    private Intent pending;

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        pending = getIntent();
        if (b != null) for (String k : b.keySet()) if (k.startsWith("d:")) kept.put(k.substring(2), b.get(k));
    }

    // v11.76 '저장'을 누르기 전에 다른 앱에 다녀오거나 화면을 돌려도 적던 글자·켠 스위치가 남게
    private final Map<String, View> inputs = new HashMap<>();
    private final Map<String, Object> saved = new HashMap<>(), kept = new HashMap<>();

    private static Object val(View v) {
        return v instanceof Switch ? (Object) ((Switch) v).isChecked() : ((TextView) v).getText().toString();
    }

    /** 저장 안 한 칸만 모음 */
    private Map<String, Object> unsaved() {
        Map<String, Object> m = new HashMap<>();
        for (Map.Entry<String, View> e : inputs.entrySet()) {
            Object now = val(e.getValue());
            if (!now.equals(saved.get(e.getKey()))) m.put(e.getKey(), now);
        }
        return m;
    }

    /** 설정 칸 등록: 저장된 값을 기억하고, 적던 값이 있으면 되돌려 넣음 */
    private void track(String k, View v) {
        inputs.put(k, v);
        saved.put(k, val(v));
        Object d = kept.remove(k);
        if (v instanceof Switch) {
            if (d instanceof Boolean) ((Switch) v).setChecked((Boolean) d);
        } else if (d instanceof String) ((TextView) v).setText((String) d);
    }

    @Override
    protected void onSaveInstanceState(Bundle b) {
        super.onSaveInstanceState(b);
        for (Map.Entry<String, Object> e : unsaved().entrySet()) {
            if (e.getValue() instanceof Boolean) b.putBoolean("d:" + e.getKey(), (Boolean) e.getValue());
            else b.putString("d:" + e.getKey(), (String) e.getValue());
        }
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        pending = i;
    }

    @Override
    protected void onResume() {
        super.onResume();
        proceed();
    }

    private void proceed() {
        Intent i = pending;
        pending = null;
        build();
        handleLink(i);
        register();
        int n = Relay.waiting(this).size();
        if (n > 0) {
            waitV.setText("⚠️ 아직 못 보낸 알림 " + n + "건 · 보내는 중…");
            Relay.retry(this, left -> {
                if (left > 0) RetryJob.plan(getApplicationContext());
                runOnUiThread(() -> waitV.setText(left > 0 ? "⚠️ 아직 못 보낸 알림 " + left + "건 · 인터넷이 되면 저절로 보내요" : "✅ 밀린 알림 " + n + "건을 모두 보냈어요"));
            });
        }
    }

    /** 11.82 일정·가족 알림을 앱으로 받는지 */
    private TextView pushV;

    /** '최근 보낸 기록' 위 한 줄(밀린 알림이 있을 때만 글씨가 있음) */
    private TextView waitV;

    private void register() {
        PushService.register(this, true, () -> runOnUiThread(() -> { if (pushV != null) pushV.setText(PushService.status(this)); }));
    }

    /** 웹 설정의 '이 폰 앱에 연결' → dreamhome://setup?r=중계주소&k=수신키 */
    private void handleLink(Intent i) {
        Uri u = i == null ? null : i.getData();
        if (u == null) return;
        final String r = u.getQueryParameter("r"), k = u.getQueryParameter("k");
        if (r == null || k == null || k.isEmpty()) return;
        if (!r.matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$")) {
            toast("연결 주소 모양이 이상해서 저장하지 않았어요.");
            return;
        }
        // v10.90 가족 폰 알림 주소(p)·이 폰 웹 알림 id(d) — 없으면 빈칸(가족 폰 알림 안 보냄)
        String p0 = u.getQueryParameter("p"), d0 = u.getQueryParameter("d");
        final String p = p0 != null && p0.matches("^https://script\\.google\\.com/macros/s/[\\w-]+/exec$") ? p0 : "";
        final String dv = d0 != null && d0.matches("^[\\w-]{1,40}$") ? d0 : "";
        if (r.equals(Prefs.relay(this)) && k.equals(Prefs.key(this)) && p.equals(Prefs.push(this)) && dv.equals(Prefs.dev(this))) { toast("이미 연결되어 있어요."); return; }
        Runnable save = () -> {
            Prefs.sp(this).edit().putString("relay", r).putString("key", k).putString("push", p).putString("dev", dv).apply();
            toast("가계부와 연결했어요.");
            build();
            register();
        };
        // 다른 웹페이지가 몰래 연결을 바꾸지 못하게 항상 한 번 물어봄
        new AlertDialog.Builder(this)
                .setTitle(Prefs.linked(this) ? "연결을 바꿀까요?" : "가계부와 연결할까요?")
                .setMessage("우리집 관리 설정에서 '이 폰 앱에 연결'을 직접 누른 게 맞을 때만 눌러 주세요.")
                .setPositiveButton(Prefs.linked(this) ? "바꾸기" : "연결", (d, w) -> save.run())
                .setNegativeButton("취소", null).show();
    }

    private void build() {
        kept.putAll(unsaved());
        inputs.clear();
        saved.clear();
        ScrollView sv = new ScrollView(this);
        sv.setBackgroundColor(0xFFEEF1FB);
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        int p = dp(16);
        root.setPadding(p, dp(24), p, dp(32));
        sv.addView(root);
        setContentView(sv);

        TextView h = text("자동 입력 설정", 22, NAVY);
        h.setTypeface(Typeface.DEFAULT_BOLD);
        root.addView(h);
        root.addView(text("카드 문자·카톡·입금 알림을 읽어서 가계부에 자동으로 넣어요. 그 밖의 알림은 보내지 않아요.", 14, GRAY));

        // 1. 연결
        LinearLayout c1 = card("① 가계부 연결");
        boolean linked = Prefs.linked(this);
        c1.addView(status(linked, linked ? "연결됨" : "아직 안 됨"));
        if (linked) c1.addView(text(Prefs.push(this).isEmpty() ? "가족 폰 알림: 꺼짐 (웹 설정에 '가족 폰 알림 주소'를 넣고 다시 연결하면 켜져요)" : "가족 폰 알림: 켜짐 (다른 휴대폰에도 같은 알림이 떠요)", 13, GRAY));
        if (!linked) c1.addView(text("가계부 열기 → 설정 → 문자·알림 자동입력 → '이 폰 앱에 연결'을 눌러 주세요.", 14, GRAY));
        if (linked) {
            pushV = text(PushService.status(this), 13, GRAY);
            c1.addView(pushV);
        }
        c1.addView(button("가계부 열기", v -> openWeb()));

        // 2. 알림 읽기 허용
        LinearLayout c2 = card("② 알림 읽기 허용");
        boolean nl = listenerOn();
        c2.addView(status(nl, nl ? "허용됨" : "꺼짐"));
        if (!nl) {
            c2.addView(text("'제한된 설정' 창이 뜨면: 아래 '앱 정보' → 오른쪽 위 ⋮ → '제한된 설정 허용' → 다시 '허용하러 가기'.", 14, GRAY));
            c2.addView(button("허용하러 가기", v -> startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS))));
            c2.addView(button("앱 정보", v -> startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
                    Uri.parse("package:" + getPackageName())))));
        }
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        boolean bat = pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
        c2.addView(status(bat, bat ? "배터리 제한 없음" : "배터리 절전 대상 (알림을 놓칠 수 있어요)"));
        if (!bat) c2.addView(button("제한 없음으로 바꾸기", v -> {
            try {
                startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                        Uri.parse("package:" + getPackageName())));
            } catch (Exception e) {
                startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
            }
        }));

        // 보낸 뒤 알림
        final Switch sNtf = sw("보낼 때마다 휴대폰 알림 (예: KB카드 · 5,000원)", Notify.on(this));
        c2.addView(sNtf);
        sNtf.setOnCheckedChangeListener((v, on) -> {
            Prefs.sp(this).edit().putBoolean("ntf", on).apply();
            if (on) askNotiPermission();
        });
        askNotiPermission(); // 11.82 일정·가족 알림도 이 앱이 띄우므로 늘 필요

        // 3. 이 폰에서 읽을 것
        LinearLayout c3 = card("③ 이 폰에서 읽을 것");
        final Switch sSms = sw("카드 문자", Prefs.on(this, "sms"));
        c3.addView(sSms);
        c3.addView(text("이 글자가 들어간 문자만 (쉼표로 여러 개)", 13, GRAY));
        final EditText eSms = edit(Prefs.smsWords(this), "예: KB국민카드, 현대카드");
        c3.addView(eSms);
        final Switch sKakao = sw("카드 카톡 알림", Prefs.on(this, "kakao"));
        c3.addView(sKakao);
        final EditText eKakao = edit(Prefs.kakaoWords(this), "예: 삼성카드");
        c3.addView(eKakao);
        final Switch sPush = sw("카드·페이 앱 알림 (모든 카드사·청주페이)", Prefs.on(this, "push"));
        c3.addView(sPush);
        final EditText ePush = edit(Prefs.pushWords(this), "예: 현대카드, 신한카드, 청주페이");
        c3.addView(ePush);
        final Switch sBank = sw("은행 앱 입금·출금 알림 (KB스타뱅킹 · 고정비 확인)", Prefs.on(this, "bank"));
        c3.addView(sBank);
        c3.addView(text("KB 말고 읽을 은행 앱 이름 (폰에 보이는 앱 이름, 쉼표로 여러 개)", 13, GRAY));
        final EditText eBank = edit(Prefs.bankApps(this), "예: 신한, 하나원큐");
        c3.addView(eBank);
        c3.addView(text("이 폰에서 뺄 카드 (가족카드처럼 두 폰에 다 오는 문자는 한 폰에서만 읽게)", 13, GRAY));
        final EditText eSkip = edit(Prefs.skipWords(this), "예: 가족, 1234");
        c3.addView(eSkip);
        track("on_sms", sSms); track("on_kakao", sKakao); track("on_push", sPush); track("on_bank", sBank);
        track("w_sms", eSms); track("w_kakao", eKakao); track("w_push", ePush); track("w_skip", eSkip); track("w_bank", eBank);
        c3.addView(button("저장", v -> {
            Prefs.sp(this).edit()
                    .putBoolean("on_sms", sSms.isChecked())
                    .putBoolean("on_kakao", sKakao.isChecked())
                    .putBoolean("on_bank", sBank.isChecked())
                    .putBoolean("on_push", sPush.isChecked())
                    .putString("w_bank", Prefs.tidy(eBank.getText().toString()))
                    .putString("w_push", Prefs.tidy(ePush.getText().toString()))
                    .putString("w_sms", Prefs.tidy(eSms.getText().toString()))
                    .putString("w_kakao", Prefs.tidy(eKakao.getText().toString()))
                    .putString("w_skip", Prefs.tidy(eSkip.getText().toString()))
                    .apply();
            eBank.setText(Prefs.bankApps(this)); ePush.setText(Prefs.pushWords(this)); eSms.setText(Prefs.smsWords(this));
            eKakao.setText(Prefs.kakaoWords(this)); eSkip.setText(Prefs.skipWords(this));
            for (Map.Entry<String, View> e : inputs.entrySet()) saved.put(e.getKey(), val(e.getValue()));
            toast("저장했어요.");
        }));

        // 처음 보는 카드 알림
        String unk = Prefs.sp(this).getString("unk", "");
        if (!unk.isEmpty()) {
            LinearLayout cu = card("처음 보는 카드 알림");
            cu.addView(text("읽을 카드에 없는 결제 알림이에요. '가계부에 넣기'를 누르면 바로 들어가고, 원문을 복사해서 Claude에게 보내 주면 다음부터 저절로 읽게 맞춰요. (이 폰에만 저장)", 13, GRAY));
            for (String it : unk.split("\u0002")) {
                int i = it.indexOf('\u0001');
                if (i < 0) continue;
                final String head = it.substring(0, i), body = it.substring(i + 1);
                TextView t = text(head + "\n" + body, 13, 0xFF111827);
                t.setTextIsSelectable(true);
                cu.addView(t);
                cu.addView(button("가계부에 넣기", v -> {
                    if (!Prefs.linked(this)) { toast("먼저 가계부와 연결해 주세요."); return; }
                    Relay.send(this, "push", body);
                    Prefs.unknownDrop(this, it);
                    toast("가계부로 보냈어요.");
                    build();
                }));
                cu.addView(button("복사", v -> copy(body)));
            }
            cu.addView(button("모두 지우기", v -> { Prefs.sp(this).edit().remove("unk").apply(); build(); }));
        }

        // 4. 기록
        LinearLayout c4 = card("최근 보낸 기록");
        waitV = text("", 13, WARN);
        c4.addView(waitV);
        String log = Prefs.sp(this).getString("log", "");
        c4.addView(text(log.isEmpty() ? "아직 없어요." : log, 13, GRAY));
        c4.addView(button("연결 테스트 보내기", v -> {
            if (!Prefs.linked(this)) { toast("먼저 가계부와 연결해 주세요."); return; }
            Relay.send(this, "test", "연결 테스트");
            toast("보냈어요. 가계부 설정 화면이 열려 있으면 '연결 테스트 성공'이 떠요.");
            root.postDelayed(this::build, 2500);
        }));
        try {
            String ver = getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            TextView vt = text("앱 버전 " + ver, 12, GRAY);
            vt.setGravity(Gravity.CENTER);
            root.addView(vt);
        } catch (Exception ignored) { }
    }

    private boolean askedNoti;

    private void askNotiPermission() {
        if (askedNoti) return; // 한 번만 (거절해도 계속 묻지 않게)
        askedNoti = true;
        if (Build.VERSION.SDK_INT >= 33
                && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) != android.content.pm.PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 7);
    }

    private void copy(String s) {
        android.content.ClipboardManager cm = (android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE);
        if (cm != null) cm.setPrimaryClip(android.content.ClipData.newPlainText("카드 알림", s));
        toast("복사했어요.");
    }

    private boolean listenerOn() {
        String flat = Settings.Secure.getString(getContentResolver(), "enabled_notification_listeners");
        if (flat == null) return false;
        String me = new ComponentName(this, NotiService.class).flattenToString();
        for (String s : flat.split(":")) if (s.equals(me)) return true;
        return false;
    }

    private void openWeb() {
        Intent i = new Intent(Intent.ACTION_MAIN);
        i.setClassName(this, "com.google.androidbrowserhelper.trusted.LauncherActivity");
        startActivity(i);
    }

    // ---- 작은 화면 부품 ----
    private int dp(int v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    private TextView text(String s, int sp, int color) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(sp);
        t.setTextColor(color);
        t.setPadding(0, dp(4), 0, dp(4));
        t.setLineSpacing(0, 1.15f);
        return t;
    }

    private LinearLayout card(String title) {
        LinearLayout c = new LinearLayout(this);
        c.setOrientation(LinearLayout.VERTICAL);
        GradientDrawable g = new GradientDrawable();
        g.setColor(Color.WHITE);
        g.setCornerRadius(dp(14));
        c.setBackground(g);
        c.setPadding(dp(16), dp(12), dp(16), dp(14));
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, -2);
        lp.topMargin = dp(12);
        root.addView(c, lp);
        TextView t = text(title, 16, NAVY);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        c.addView(t);
        return c;
    }

    private TextView status(boolean ok, String s) {
        TextView t = text((ok ? "✅ " : "⚠️ ") + s, 15, ok ? OK : WARN);
        t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private Button button(String s, View.OnClickListener l) {
        Button b = new Button(this);
        b.setText(s);
        b.setAllCaps(false);
        b.setTextSize(15);
        b.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(-1, dp(48));
        lp.topMargin = dp(6);
        b.setLayoutParams(lp);
        return b;
    }

    private Switch sw(String s, boolean on) {
        Switch w = new Switch(this);
        w.setText(s);
        w.setTextSize(15);
        w.setTextColor(0xFF111827);
        w.setChecked(on);
        w.setPadding(0, dp(10), 0, dp(4));
        return w;
    }

    private EditText edit(String v, String hint) {
        EditText e = new EditText(this);
        e.setText(v);
        e.setHint(hint);
        e.setTextSize(15);
        e.setSingleLine(true);
        e.setInputType(InputType.TYPE_CLASS_TEXT);
        return e;
    }

    private void toast(String s) { Toast.makeText(this, s, Toast.LENGTH_LONG).show(); }
}
