package iq.haqibat.almumin

import java.util.Calendar
import java.util.TimeZone
import kotlin.math.PI
import kotlin.math.acos
import kotlin.math.asin
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.sin

data class DailyPrayerMillis(
    val fajr: Long,
    val sunrise: Long,
    val dhuhr: Long,
    val maghrib: Long
)

object PrayerCalculator {
    private const val DEG = PI / 180.0
    private const val RAD = 180.0 / PI

    private fun fixAngle(a: Double): Double {
        var r = a - 360.0 * floor(a / 360.0)
        if (r < 0) r += 360.0
        return r
    }

    private fun fixHour(h: Double): Double {
        var r = h - 24.0 * floor(h / 24.0)
        if (r < 0) r += 24.0
        return r
    }

    private fun julianDay(year: Int, month: Int, day: Int): Double {
        var y = year
        var m = month
        if (m <= 2) {
            y -= 1
            m += 12
        }
        val a = floor(y / 100.0)
        val b = 2 - a + floor(a / 4.0)
        return floor(365.25 * (y + 4716)) + floor(30.6001 * (m + 1)) + day + b - 1524.5
    }

    private fun sunPosition(jd: Double): Pair<Double, Double> {
        val d = jd - 2451545.0
        val g = fixAngle(357.529 + 0.98560028 * d)
        val q = fixAngle(280.459 + 0.98564736 * d)
        val l = fixAngle(q + 1.915 * sin(g * DEG) + 0.02 * sin(2 * g * DEG))
        val e = 23.439 - 0.00000036 * d
        val ra = (atan2(cos(e * DEG) * sin(l * DEG), cos(l * DEG)) * RAD) / 15.0
        val decl = asin(sin(e * DEG) * sin(l * DEG)) * RAD
        var eqt = q / 15.0 - fixHour(ra)
        while (eqt > 12.0) eqt -= 24.0
        while (eqt < -12.0) eqt += 24.0
        return decl to eqt
    }

    private fun hourAngleForAltitude(lat: Double, decl: Double, angleDeg: Double): Double {
        val num = -sin(angleDeg * DEG) - sin(lat * DEG) * sin(decl * DEG)
        val den = cos(lat * DEG) * cos(decl * DEG)
        val cosH = (num / den).coerceIn(-1.0, 1.0)
        return (acos(cosH) * RAD) / 15.0
    }

    fun calculate(config: PrayerConfig, dayOffset: Int = 0): DailyPrayerMillis {
        val tz = TimeZone.getTimeZone(config.timezone)
        val cal = Calendar.getInstance(tz).apply {
            add(Calendar.DAY_OF_YEAR, dayOffset)
        }
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        val day = cal.get(Calendar.DAY_OF_MONTH)
        val tzOffsetHours = tz.getOffset(cal.timeInMillis) / 3600000.0

        val (fajrAngle, maghribAngle) = when (config.method) {
            "tehran" -> 17.7 to 4.5
            "sistani" -> 16.0 to 4.0
            "custom" -> config.customFajrAngle to config.customMaghribAngle
            else -> 18.0 to 4.0 // Iraq / Najaf / Sistani official (18° / 4°)
        }

        val jdBase = julianDay(year, month, day) - config.longitude / (15.0 * 24.0)

        fun iterative(initialHour: Double, fn: (Double, Double) -> Double): Double {
            var h = initialHour
            repeat(2) {
                val (decl, eqt) = sunPosition(jdBase + h / 24.0)
                val midday = fixHour(12.0 - eqt)
                h = fn(decl, midday)
            }
            return h
        }

        val fajrH = iterative(5.0) { d, m -> m - hourAngleForAltitude(config.latitude, d, fajrAngle) }
        val sunriseH = iterative(6.0) { d, m -> m - hourAngleForAltitude(config.latitude, d, 0.833) }
        val dhuhrH = iterative(12.0) { _, m -> m }
        val maghribH = iterative(18.0) { d, m -> m + hourAngleForAltitude(config.latitude, d, maghribAngle) }

        val midnightCal = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            set(year, month - 1, day, 0, 0, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val midnightUtcMs = midnightCal.timeInMillis

        // Align to start of minute (:00 seconds), exact match to prayerTimes.ts
        fun toMinuteMs(localSolarHour: Double, offsetMinutes: Int): Long {
            val localClockHour = localSolarHour + tzOffsetHours - config.longitude / 15.0
            val rawMs = midnightUtcMs + ((localClockHour - tzOffsetHours) * 3600000.0).toLong()
            return (floor(rawMs / 60000.0) * 60000.0).toLong() + offsetMinutes * 60000L
        }

        return DailyPrayerMillis(
            fajr = toMinuteMs(fajrH, config.offsetFajr),
            sunrise = toMinuteMs(sunriseH, config.offsetSunrise),
            dhuhr = toMinuteMs(dhuhrH, config.offsetDhuhr),
            maghrib = toMinuteMs(maghribH, config.offsetMaghrib)
        )
    }

    fun formatClock(epochMs: Long, timezone: String, arabicDigits: Boolean): String {
        val cal = Calendar.getInstance(TimeZone.getTimeZone(timezone)).apply {
            timeInMillis = epochMs
        }
        val h24 = cal.get(Calendar.HOUR_OF_DAY)
        val h12 = if (h24 % 12 == 0) 12 else h24 % 12
        val min = cal.get(Calendar.MINUTE)
        val period = if (h24 < 12) "ص" else "م"
        val raw = String.format("%02d:%02d", h12, min)
        val digits = if (arabicDigits) toArabicDigits(raw) else raw
        return "$digits $period"
    }

    private fun toArabicDigits(input: String): String {
        val map = charArrayOf('٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩')
        val sb = StringBuilder(input.length)
        for (ch in input) {
            if (ch in '0'..'9') sb.append(map[ch - '0']) else sb.append(ch)
        }
        return sb.toString()
    }
}
