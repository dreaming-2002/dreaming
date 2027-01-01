package io.github.dreaming2002.home;

import android.app.NotificationManager;
import android.content.Context;
import android.os.Build;

import com.google.firebase.FirebaseApp;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * 11.82 일정·보고서·가족 결제 알림을 브라우저 대신 이 앱이 직접 받음(사용자 2026-12-28).
 * 이 폰의 알림 주소(토큰)를 일정 알림 Apps Script에 등록하면, 그 폰의 브라우저로는 보내지 않음.
 * 등록이 안 됐거나 앱으로 보내기가 실패하면 Apps Script가 예전처럼 브라우저로 보냄 → 알림이 끊기지 않음
 */
public class PushService extends FirebaseMessagingService {
    private static final ExecutorService EX = Executors.newSingleThreadExecutor();
    private static final long DAY = 24 * 60 * 60 * 1000L;

    @Override
    public void onNewToken(String token) { register(this, true, null); }

    @Override
    public void onMessageReceived(RemoteMessage m) {
        Map<String, String> d = m.getData();
        String title = or(d.get("title"), "우리집 관리"), body = or(d.get("body"), "");
        // 가족카드처럼 이 폰도 같은 문자를 읽어 이미 알린 결제는 또 띄우지 않음
        if (body.startsWith(NotiService.FAMILY) && Prefs.isMine(this, title, body, System.currentTimeMillis())) return;
        if (!Notify.push(this, title, body, or(d.get("tag"), "nt"), or(d.get("url"), "./"))) return;
        Prefs.pushed(this, title + body);
        NotiService.dropTwins();
    }

    private static String or(String s, String def) { return s == null || s.isEmpty() ? def : s; }

    /** 이 폰을 알림 받을 기기로 등록. 하루 한 번(now면 바로). 앱 알림을 꺼 두었으면 등록을 지워 브라우저로 다시 오게 함 */
    static void register(Context ctx, boolean now, Runnable then) {
        final Context c = ctx.getApplicationContext();
        if (!Relay.isExec(Prefs.push(c)) || Prefs.key(c).isEmpty() || FirebaseApp.getApps(c).isEmpty()) return;
        if (!now && "ok".equals(Prefs.regState(c)) && System.currentTimeMillis() - Prefs.sp(c).getLong("regAt", 0) < DAY) return;
        FirebaseMessaging.getInstance().getToken().addOnCompleteListener(k -> EX.execute(() -> {
            String s;
            try {
                NotificationManager nm = c.getSystemService(NotificationManager.class);
                boolean on = nm != null && nm.areNotificationsEnabled();
                if (on && !k.isSuccessful()) s = "token";
                else {
                    JSONObject j = new JSONObject().put("op", "app").put("key", Prefs.key(c)).put("app", Prefs.appId(c))
                            .put("w", new JSONArray(Prefs.webIds(c))).put("t", on ? k.getResult() : "")
                            .put("nm", ("samsung".equalsIgnoreCase(Build.MANUFACTURER) ? "갤럭시" : "안드로이드") + " 앱");
                    String a = Relay.ask(Prefs.push(c), j.toString()).trim();
                    s = !on ? "off" : a.startsWith("ok app") ? "ok" : "bad".equals(a) ? "old" : "fail";
                }
            } catch (Exception e) { s = "fail"; }
            Prefs.sp(c).edit().putString("reg", s).putLong("regAt", System.currentTimeMillis()).apply();
            if (then != null) then.run();
        }));
    }

    /** 설정 화면에 보일 글 */
    static String status(Context c) {
        if (FirebaseApp.getApps(c).isEmpty() || Prefs.push(c).isEmpty()) return "일정·가족 알림: 브라우저로 받아요";
        switch (Prefs.regState(c)) {
            case "ok": return "✅ 일정·보고서·가족 알림: 이 앱으로 받아요";
            case "off": return "⚠️ 이 앱의 알림이 꺼져 있어서 일정·가족 알림은 브라우저로 와요";
            case "old": return "⚠️ 일정·가족 알림: 아직 브라우저로 와요 ('우리집 알림' Apps Script에 새 코드를 넣고 새 버전으로 배포해 주세요)";
            case "": return "일정·가족 알림: 앱으로 받도록 등록하는 중…";
            default: return "⚠️ 일정·가족 알림: 앱 등록이 안 돼서 브라우저로 와요 (인터넷을 확인하고 이 화면을 다시 열어 주세요)";
        }
    }
}
