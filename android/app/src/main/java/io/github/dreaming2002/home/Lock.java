package io.github.dreaming2002.home;

import android.app.Activity;
import android.content.Context;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.os.Build;
import android.os.CancellationSignal;

/** 앱 잠금: 지문·얼굴 또는 휴대폰 화면 잠금(PIN·패턴)으로 열기. 한 번 풀면 5분 동안은 다시 안 물음 */
final class Lock {
    private static long okUntil = 0;
    private static final int AUTH = BiometricManager.Authenticators.BIOMETRIC_WEAK
            | BiometricManager.Authenticators.DEVICE_CREDENTIAL;

    static boolean on(Context c) { return Prefs.sp(c).getBoolean("lock", true); }

    /** 이 휴대폰에서 쓸 수 있는지(안드로이드 11 이상 + 화면 잠금이 설정돼 있어야 함) */
    static boolean available(Context c) {
        if (Build.VERSION.SDK_INT < 30) return false;
        BiometricManager bm = c.getSystemService(BiometricManager.class);
        return bm != null && bm.canAuthenticate(AUTH) == BiometricManager.BIOMETRIC_SUCCESS;
    }

    static boolean need(Context c) {
        return on(c) && System.currentTimeMillis() > okUntil && available(c);
    }

    static void ask(Activity a, Runnable ok, Runnable fail) {
        if (Build.VERSION.SDK_INT < 30) { ok.run(); return; }
        new BiometricPrompt.Builder(a)
                .setTitle("우리집 관리")
                .setSubtitle("지문·얼굴 또는 화면 잠금으로 열어요")
                .setAllowedAuthenticators(AUTH)
                .build()
                .authenticate(new CancellationSignal(), a.getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                    @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                        okUntil = System.currentTimeMillis() + 5 * 60 * 1000L;
                        ok.run();
                    }
                    @Override public void onAuthenticationError(int code, CharSequence msg) { fail.run(); }
                });
    }
}
