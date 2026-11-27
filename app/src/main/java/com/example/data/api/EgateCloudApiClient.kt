package com.example.data.api

import android.content.Context
import android.content.SharedPreferences
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL

/**
 * Cliente HTTP Nativo para Android / EGATE CLOUD
 * Gerencia a comunicação com api.nomeapp.ao, com suporte a troca dinâmica de URL,
 * persistência segura de Token JWT em SharedPreferences e gestão de conectividade.
 */
class EgateCloudApiClient(context: Context) {

    private val prefs: SharedPreferences =
        context.getSharedPreferences("egate_cloud_api_prefs", Context.MODE_PRIVATE)

    companion object {
        const val DEFAULT_BASE_URL = "https://api.nomeapp.ao"
        private const val KEY_BASE_URL = "key_api_base_url"
        private const val KEY_AUTH_TOKEN = "key_jwt_token"
        private const val TIMEOUT_MS = 15000

        @Volatile
        private var INSTANCE: EgateCloudApiClient? = null

        fun getInstance(context: Context): EgateCloudApiClient {
            return INSTANCE ?: synchronized(this) {
                INSTANCE ?: EgateCloudApiClient(context.applicationContext).also { INSTANCE = it }
            }
        }
    }

    var baseUrl: String
        get() = prefs.getString(KEY_BASE_URL, DEFAULT_BASE_URL) ?: DEFAULT_BASE_URL
        set(value) {
            val sanitized = if (value.endsWith("/")) value.dropLast(1) else value
            prefs.edit().putString(KEY_BASE_URL, sanitized).apply()
        }

    var authToken: String?
        get() = prefs.getString(KEY_AUTH_TOKEN, null)
        set(value) {
            prefs.edit().putString(KEY_AUTH_TOKEN, value).apply()
        }

    fun clearAuthToken() {
        prefs.edit().remove(KEY_AUTH_TOKEN).apply()
    }

    /**
     * Executa requisições GET autenticadas
     */
    suspend fun get(endpoint: String): Result<String> = withContext(Dispatchers.IO) {
        val targetUrl = "$baseUrl$endpoint"
        try {
            val url = URL(targetUrl)
            val connection = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
                setRequestProperty("Accept", "application/json")
                authToken?.let { setRequestProperty("Authorization", "Bearer $it") }
            }

            val responseCode = connection.responseCode
            if (responseCode in 200..299) {
                val reader = BufferedReader(InputStreamReader(connection.inputStream))
                val response = reader.readText()
                reader.close()
                Result.success(response)
            } else {
                val errorReader = BufferedReader(InputStreamReader(connection.errorStream ?: connection.inputStream))
                val errorResponse = errorReader.readText()
                errorReader.close()
                Result.failure(Exception("HTTP $responseCode: $errorResponse"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Executa requisições POST autenticadas com payload JSON
     */
    suspend fun post(endpoint: String, jsonPayload: String): Result<String> = withContext(Dispatchers.IO) {
        val targetUrl = "$baseUrl$endpoint"
        try {
            val url = URL(targetUrl)
            val connection = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = TIMEOUT_MS
                readTimeout = TIMEOUT_MS
                doOutput = true
                setRequestProperty("Content-Type", "application/json; charset=UTF-8")
                setRequestProperty("Accept", "application/json")
                authToken?.let { setRequestProperty("Authorization", "Bearer $it") }
            }

            OutputStreamWriter(connection.outputStream, "UTF-8").use { writer ->
                writer.write(jsonPayload)
                writer.flush()
            }

            val responseCode = connection.responseCode
            if (responseCode in 200..299) {
                val reader = BufferedReader(InputStreamReader(connection.inputStream))
                val response = reader.readText()
                reader.close()
                Result.success(response)
            } else {
                val errorReader = BufferedReader(InputStreamReader(connection.errorStream ?: connection.inputStream))
                val errorResponse = errorReader.readText()
                errorReader.close()
                Result.failure(Exception("HTTP $responseCode: $errorResponse"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    /**
     * Verificação de saúde da API remota
     */
    suspend fun checkHealth(): Boolean = withContext(Dispatchers.IO) {
        try {
            val result = get("/health")
            result.isSuccess
        } catch (e: Exception) {
            false
        }
    }
}
