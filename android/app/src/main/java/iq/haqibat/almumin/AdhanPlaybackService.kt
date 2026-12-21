package iq.haqibat.almumin

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.RingtoneManager
import android.os.Build
import android.os.Handler
import android.os.IBinder
import android.os.Looper
import android.os.PowerManager
import androidx.core.app.NotificationCompat

class AdhanPlaybackService : Service() {
    companion object {
        const val CHANNEL_ID = "haqibat_adhan_channel"
        const val NOTIF_ID = 2002
        const val ACTION_STOP = "iq.haqibat.almumin.STOP_ADHAN"
    }

    private var mediaPlayer: MediaPlayer? = null
    private var wakeLock: PowerManager.WakeLock? = null
    private val stopHandler = Handler(Looper.getMainLooper())
    private val autoStopRunnable = Runnable { stopSelfCleanly() }

    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        if (intent?.action == ACTION_STOP) {
            stopSelfCleanly()
            return START_NOT_STICKY
        }

        ensureChannel()

        val config = PrayerPrefs.load(this)
        val prayerKey = intent?.getStringExtra(AdhanScheduler.EXTRA_PRAYER_KEY) ?: "fajr"
        val prayerLabel = intent?.getStringExtra(AdhanScheduler.EXTRA_PRAYER_LABEL)
            ?: config.labelFor(prayerKey)
        val timeMs = intent?.getLongExtra(AdhanScheduler.EXTRA_PRAYER_TIME_MS, System.currentTimeMillis())
            ?: System.currentTimeMillis()
        val timeText = PrayerCalculator.formatClock(timeMs, config.timezone, config.useArabicDigits)

        val bannerRes = when (prayerKey) {
            "fajr", "sunrise" -> R.drawable.notif_fajr
            "dhuhr" -> R.drawable.notif_dhuhr
            else -> R.drawable.notif_maghrib
        }
        val bannerBmp = BitmapFactory.decodeResource(resources, bannerRes)
        val largeIcon = BitmapFactory.decodeResource(resources, R.drawable.ic_app_logo)

        val openPi = PendingIntent.getActivity(
            this,
            0,
            Intent(this, MainActivity::class.java).apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val stopPi = PendingIntent.getService(
            this,
            1,
            Intent(this, AdhanPlaybackService::class.java).apply { action = ACTION_STOP },
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        val notification = NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.drawable.ic_stat_haqibat)
            .setLargeIcon(largeIcon)
            .setContentTitle("حان الآن وقت $prayerLabel")
            .setContentText("${config.cityName} · $timeText — الله أكبر")
            .setStyle(NotificationCompat.BigPictureStyle().bigPicture(bannerBmp).bigLargeIcon(null as android.graphics.Bitmap?))
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setAutoCancel(false)
            .setContentIntent(openPi)
            .setVibrate(longArrayOf(0, 300, 150, 300, 150, 500))
            .addAction(0, getString(R.string.action_stop_adhan), stopPi)
            .build()

        startForeground(NOTIF_ID, notification)

        // Acquire brief WakeLock so audio plays smoothly even when screen is off
        val pm = getSystemService(Context.POWER_SERVICE) as PowerManager
        wakeLock?.let { if (it.isHeld) it.release() }
        wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "HaqibatAlMumin::AdhanWakeLock")
        wakeLock?.acquire(90_000L)

        if (config.playAdhanAudio) {
            playAdhanSound()
        }

        stopHandler.removeCallbacks(autoStopRunnable)
        stopHandler.postDelayed(autoStopRunnable, 60_000L)

        return START_NOT_STICKY
    }

    private fun playAdhanSound() {
        releasePlayer()
        try {
            val attrs = AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build()

            // Optional bundled recording: android/app/src/main/res/raw/adhan.mp3
            val rawId = resources.getIdentifier("adhan", "raw", packageName)
            val player = MediaPlayer().apply {
                setAudioAttributes(attrs)
                if (rawId != 0) {
                    val afd = resources.openRawResourceFd(rawId)
                    setDataSource(afd.fileDescriptor, afd.startOffset, afd.length)
                    afd.close()
                } else {
                    val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM)
                        ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
                    setDataSource(this@AdhanPlaybackService, uri)
                }
                setOnCompletionListener { stopSelfCleanly() }
                prepare()
                start()
            }
            mediaPlayer = player
        } catch (_: Exception) {
            // Keep notification visible even if audio device is unavailable
        }
    }

    private fun releasePlayer() {
        try {
            mediaPlayer?.let {
                if (it.isPlaying) it.stop()
                it.release()
            }
        } catch (_: Exception) {
        } finally {
            mediaPlayer = null
        }
    }

    private fun stopSelfCleanly() {
        stopHandler.removeCallbacks(autoStopRunnable)
        releasePlayer()
        try {
            wakeLock?.let { if (it.isHeld) it.release() }
        } catch (_: Exception) {
        }
        wakeLock = null
        stopForeground(STOP_FOREGROUND_REMOVE)
        stopSelf()
    }

    override fun onDestroy() {
        releasePlayer()
        try {
            wakeLock?.let { if (it.isHeld) it.release() }
        } catch (_: Exception) {
        }
        super.onDestroy()
    }

    private fun ensureChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            val ch = NotificationChannel(
                CHANNEL_ID,
                getString(R.string.channel_adhan_name),
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = getString(R.string.channel_adhan_desc)
                enableVibration(true)
                setSound(null, null) // Audio handled explicitly via USAGE_ALARM MediaPlayer
            }
            nm.createNotificationChannel(ch)
        }
    }
}
