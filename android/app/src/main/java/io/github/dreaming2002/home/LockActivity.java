package io.github.dreaming2002.home;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;

/** 아이콘을 누르면 먼저 여기: 잠금을 풀면 가계부(웹 화면)를 엶 */
public class LockActivity extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (!Lock.need(this)) { go(); return; }
        Lock.ask(this, this::go, this::finish);
    }

    private void go() {
        Intent i = new Intent(Intent.ACTION_MAIN);
        i.setClassName(this, "com.google.androidbrowserhelper.trusted.LauncherActivity");
        startActivity(i);
        finish();
    }
}
