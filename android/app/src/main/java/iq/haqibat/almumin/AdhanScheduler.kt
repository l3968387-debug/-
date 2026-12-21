package iq.haqibat.almumin

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import java.util.Calendar
import java.util.TimeZone

object AdhanScheduler {
    private const val REQ_FAJR = 1001
    private const val REQ_SUNRISE = 1002
    private const val REQ_DHUHR = 1003
    private const val REQ_MAGHRIB = 1004
    private const val REQ_ROLLOVER = 1099

    const val ACTION_PRAYER_ALARM = "iq.haqibat.almumin.ACTION_PRAYER_ALARM"
    const val ACTION_DAILY_ROLLOVER = "iq.haqibat.almumin.ACTION_DAILY_ROLLOVER"
    const val EXTRA_PRAYER_KEY = "prayer_key"
    const val EXTRA_PRAYER_LABEL = "prayer_label"
    const val EXTRA_PRAYER_TIME_MS = "prayer_time_ms"

    fun scheduleAll(context: Context) {
        val config = PrayerPrefs.load(context)
        val alarmManager = context.getSystemService(Context.ALARM_SERVICE) as AlarmManager
        val now = System.currentTimeMillis()
        val today = PrayerCalculator.calculate(config, 0)
        val tomorrow = PrayerCalculator.calculate(config, 1)

        val entries = listOf(
            Triple("fajr", REQ_FAJR, if (today.fajr > now + 1000L) today.fajr else tomorrow.fajr),
            Triple("sunrise", REQ_SUNRISE, if (today.sunrise > now + 1000L) today.sunrise else tomorrow.sunrise),
            Triple("dhuhr", REQ_DHUHR, if (today.dhuhr > now + 1000L) today.dhuhr else tomorrow.dhuhr),
            Triple("maghrib", REQ_MAGHRIB, if (today.maghrib > now + 1000L) today.maghrib else tomorrow.maghrib)
        )

        for ((key, reqCode, triggerMs) in entries) {
            val intent = Intent(context, AdhanAlarmReceiver::class.java).apply {
                action = ACTION_PRAYER_ALARM
                putExtra(EXTRA_PRAYER_KEY, key)
                putExtra(EXTRA_PRAYER_LABEL, config.labelFor(key))
                putExtra(EXTRA_PRAYER_TIME_MS, triggerMs)
            }
            val pi = PendingIntent.getBroadcast(
                context,
                reqCode,
                intent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )

            if (config.isAlertEnabled(key)) {
                setExactCompat(alarmManager, triggerMs, pi)
            } else {
                alarmManager.cancel(pi)
            }
        }

        // Schedule a daily rollover refresh at 00:02 local time so the ongoing bar stays updated
        val tz = TimeZone.getTimeZone(config.timezone)
        val nextRollover = Calendar.getInstance(tz).apply {
            add(Calendar.DAY_OF_YEAR, 1)
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 2)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }.timeInMillis

        val rolloverPi = PendingIntent.getBroadcast(
            context,
            REQ_ROLLOVER,
            Intent(context, AdhanAlarmReceiver::class.java).apply {
                action = ACTION_DAILY_ROLLOVER
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        setExactCompat(alarmManager, nextRollover, rolloverPi)
    }

    private fun setExactCompat(alarmManager: AlarmManager, triggerMs: Long, pi: PendingIntent) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            if (alarmManager.canScheduleExactAlarms()) {
                alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerMs, pi)
            } else {
                alarmManager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerMs, pi)
            }
        } else {
            alarmManager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerMs, pi)
        }
    }
}
