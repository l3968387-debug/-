package iq.haqibat.almumin

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.Build
import android.os.IBinder
import android.widget.RemoteViews
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat

class PersistentTimesService : Service() {
    companion object {
        const val CHANNEL_ID = "haqibat_persistent_times_channel"
        const val NOTIF_ID = 1001

        fun startOrUpdate(context: Context) {
            val intent = Intent(context, PersistentTimesService::class.java)
            ContextCompat.startForegroundService(context, intent)
        }

        fun stop(context: Context) {
            context.stopService(Intent(context, PersistentTimesService::class.java))
        }
    }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        ensureChannel()
        val config = PrayerPrefs.load(this)
        if (!config.persistentBarEnabled) {
            stopForeground(STOP_FOREGROUND_REMOVE)
            stopSelf()
            return START_NOT_STICKY
        }
        startForeground(NOTIF_ID, buildNotification(config))
        return START_STICKY
    }

    private fun buildNotification(config: PrayerConfig): Notification {
        val today = PrayerCalculator.calculate(config, 0)
        val views = RemoteViews(packageName, R.layout.notification_times_bar).apply {
            setTextViewText(R.id.bar_header, "حقيبة المؤمن · ${config.cityName}")
            setTextViewText(R.id.lbl_fajr, config.labelFajr)
            setTextViewText(R.id.lbl_sunrise, config.labelSunrise)
            setTextViewText(R.id.lbl_dhuhr, config.labelDhuhr)
            setTextViewText(R.id.lbl_maghrib, config.labelMaghrib)
            setTextViewText(
                R.id.time_fajr,
                PrayerCalculator.formatClock(today.fajr, config.timezone, config.useArabicDigits)
            )
            setTextViewText(
                R.id.time_sunrise,
                PrayerCalculator.formatClock(today.sunrise, config.timezone, config.useArabicDigits)
            )
            setTextViewText(
                R.id.time_dhuhr,
                PrayerCalculator.formatClock(today.dhuhr, config.timezone, config.useArabicDigits)
            )
            setTextViewText(
                R.id.time_maghrib,
                PrayerCalculator.formatClock(today.maghrib, config.timezone, config.useArabicDigits)
            )
        }

        val openPi = PendingIntent.getActivity(
            this,
            10,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        return NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_haqibat)
            .setCustomContentView(views)
            .setCustomBigContentView(views)
            .setStyle(NotificationCompat.DecoratedCustomViewStyle())
            .setOngoing(true)
            .setAutoCancel(false)
            .setSilent(true)
            .setOnlyAlertOnce(true)
            .setPriority(NotificationCompat.PRIORITY_LOW)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setContentIntent(openPi)
            .build()
    }

    private fun ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val ch = NotificationChannel(
                CHANNEL_ID,
                getString(R.string.channel_times_name),
                NotificationManager.IMPORTANCE_LOW
            ).apply {
                description = getString(R.string.channel_times_desc)
                setShowBadge(false)
                setSound(null, null)
            }
            nm.createNotificationChannel(ch)
        }
    }
}
