package iq.haqibat.almumin

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import androidx.core.content.ContextCompat

class AdhanAlarmReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        val action = intent.action
        val config = PrayerPrefs.load(context)

        if (config.persistentBarEnabled) {
            PersistentTimesService.startOrUpdate(context)
        }

        if (action == AdhanScheduler.ACTION_PRAYER_ALARM) {
            val svcIntent = Intent(context, AdhanPlaybackService::class.java).apply {
                putExtra(
                    AdhanScheduler.EXTRA_PRAYER_KEY,
                    intent.getStringExtra(AdhanScheduler.EXTRA_PRAYER_KEY)
                )
                putExtra(
                    AdhanScheduler.EXTRA_PRAYER_LABEL,
                    intent.getStringExtra(AdhanScheduler.EXTRA_PRAYER_LABEL)
                )
                putExtra(
                    AdhanScheduler.EXTRA_PRAYER_TIME_MS,
                    intent.getLongExtra(AdhanScheduler.EXTRA_PRAYER_TIME_MS, System.currentTimeMillis())
                )
            }
            ContextCompat.startForegroundService(context, svcIntent)
        }

        // Always re-arm upcoming prayers so Adhan repeats every day offline
        AdhanScheduler.scheduleAll(context)
    }
}
