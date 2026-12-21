package iq.haqibat.almumin

import android.content.Context
import org.json.JSONObject

data class PrayerConfig(
    val cityName: String = "قضاء الزبير",
    val latitude: Double = 30.3921,
    val longitude: Double = 47.7018,
    val timezone: String = "Asia/Baghdad",
    val method: String = "iraq",
    val customFajrAngle: Double = 18.0,
    val customMaghribAngle: Double = 4.0,
    val customIshaAngle: Double = 14.0,
    val offsetFajr: Int = 0,
    val offsetSunrise: Int = 1,
    val offsetDhuhr: Int = 0,
    val offsetMaghrib: Int = -1,
    val alertFajr: Boolean = true,
    val alertSunrise: Boolean = false,
    val alertDhuhr: Boolean = true,
    val alertMaghrib: Boolean = true,
    val labelFajr: String = "الصبح",
    val labelSunrise: String = "الشروق",
    val labelDhuhr: String = "الظهر",
    val labelMaghrib: String = "المغرب",
    val playAdhanAudio: Boolean = true,
    val useArabicDigits: Boolean = true,
    val persistentBarEnabled: Boolean = true
) {
    fun labelFor(key: String): String = when (key) {
        "fajr" -> labelFajr
        "sunrise" -> labelSunrise
        "dhuhr" -> labelDhuhr
        "maghrib" -> labelMaghrib
        else -> key
    }

    fun isAlertEnabled(key: String): Boolean = when (key) {
        "fajr" -> alertFajr
        "sunrise" -> alertSunrise
        "dhuhr" -> alertDhuhr
        "maghrib" -> alertMaghrib
        else -> false
    }
}

object PrayerPrefs {
    private const val PREF_NAME = "haqibat_almumin_prefs"
    private const val KEY_JSON = "config_json"

    fun load(context: Context): PrayerConfig {
        val raw = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .getString(KEY_JSON, null) ?: return PrayerConfig()
        return try {
            val j = JSONObject(raw)
            PrayerConfig(
                cityName = j.optString("cityName", "قضاء الزبير").ifBlank { "قضاء الزبير" },
                latitude = j.optDouble("latitude", 30.3921),
                longitude = j.optDouble("longitude", 47.7018),
                timezone = j.optString("timezone", "Asia/Baghdad").ifBlank { "Asia/Baghdad" },
                method = j.optString("method", "iraq"),
                customFajrAngle = j.optDouble("customFajrAngle", 18.0),
                customMaghribAngle = j.optDouble("customMaghribAngle", 4.0),
                customIshaAngle = j.optDouble("customIshaAngle", 14.0),
                offsetFajr = j.optInt("offsetFajr", 0),
                offsetSunrise = j.optInt("offsetSunrise", 1),
                offsetDhuhr = j.optInt("offsetDhuhr", 0),
                offsetMaghrib = j.optInt("offsetMaghrib", -1),
                alertFajr = j.optBoolean("alertFajr", true),
                alertSunrise = j.optBoolean("alertSunrise", false),
                alertDhuhr = j.optBoolean("alertDhuhr", true),
                alertMaghrib = j.optBoolean("alertMaghrib", true),
                labelFajr = j.optString("labelFajr", "الصبح").ifBlank { "الصبح" },
                labelSunrise = j.optString("labelSunrise", "الشروق").ifBlank { "الشروق" },
                labelDhuhr = j.optString("labelDhuhr", "الظهر").ifBlank { "الظهر" },
                labelMaghrib = j.optString("labelMaghrib", "المغرب").ifBlank { "المغرب" },
                playAdhanAudio = j.optBoolean("playAdhanAudio", true),
                useArabicDigits = j.optBoolean("useArabicDigits", true),
                persistentBarEnabled = j.optBoolean("persistentBarEnabled", true)
            )
        } catch (_: Exception) {
            PrayerConfig()
        }
    }

    fun saveJson(context: Context, json: String) {
        context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
            .edit()
            .putString(KEY_JSON, json)
            .apply()
    }
}
