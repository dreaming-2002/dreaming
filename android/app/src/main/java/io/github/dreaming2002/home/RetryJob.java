package io.github.dreaming2002.home;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/** 못 보낸 카드 알림을 인터넷이 되면 바로 다시 보냄(웹 11.70). 전에는 다음 카드 알림이 오거나 설정 화면을 열어야 보냈음 */
public class RetryJob extends JobService {
    private static final int ID = 1570;

    /** 15초 뒤, 인터넷이 될 때 한 번. 또 안 되면 30초·1분·2분… 간격을 늘려 가며 다시 */
    static void plan(Context c) {
        JobScheduler js = c.getSystemService(JobScheduler.class);
        if (js == null) return;
        try {
            js.schedule(new JobInfo.Builder(ID, new ComponentName(c, RetryJob.class))
                    .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
                    .setMinimumLatency(15_000L)
                    .setBackoffCriteria(30_000L, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
                    .build());
        } catch (RuntimeException ignored) { } // 예약이 안 되는 폰이어도 알림 읽기는 멈추지 않게(다음 알림 때 다시 보냄)
    }

    @Override
    public boolean onStartJob(JobParameters p) {
        Relay.retry(this, left -> jobFinished(p, left > 0));
        return true;
    }

    /** 보내는 중에 인터넷이 끊기면 다음에 다시 */
    @Override
    public boolean onStopJob(JobParameters p) {
        return true;
    }
}
