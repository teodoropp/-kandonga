package com.example.data

import android.util.Log
import com.example.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONArray
import org.json.JSONObject
import java.util.concurrent.TimeUnit

object GeminiService {
    private const val TAG = "GeminiService"
    
    private val client = OkHttpClient.Builder()
        .connectTimeout(60, TimeUnit.SECONDS)
        .readTimeout(60, TimeUnit.SECONDS)
        .writeTimeout(60, TimeUnit.SECONDS)
        .build()

    suspend fun generateBusinessAdvice(
        products: List<Product>,
        sales: List<Sale>,
        fiados: List<Fiado>,
        customQuestion: String? = null
    ): String = withContext(Dispatchers.IO) {
        val apiKey = BuildConfig.GEMINI_API_KEY
        if (apiKey.isEmpty() || apiKey == "MY_GEMINI_API_KEY") {
            return@withContext "Para activar o IA Conselheiro, configure a sua chave API do Gemini no painel de Secrets do AI Studio."
        }

        // Construct a contextual business summary to feed as context
        val lowStock = products.filter { it.quantity > 0.0 && it.quantity <= it.minStockThreshold }
        val outOfStock = products.filter { it.quantity == 0.0 }
        val totalRevenue = sales.sumOf { it.totalAmount }
        val totalProfit = sales.sumOf { it.profit }
        val totalFiadosAmount = fiados.sumOf { it.amount }

        val contextPrompt = """
            Você é o "IA Conselheiro", um consultor de negócios especialista em micro e pequenas empresas (PMEs) em Angola, muito simpático, pragmático e estratégico.
            Seu objetivo é ajudar o lojista do "+Kandonga" a otimizar as vendas, controlar fiados e reabastecer produtos.
            Fale em português de Angola, use expressões simpáticas e profissionais como "Kamba", "Bro", "Pois é", "Força aí".
            Seja muito prático e direto ao ponto.

            Aqui estão os dados reais do negócio hoje:
            - Produtos Totais no Inventário: ${products.size}
            - Produtos com Stock Baixo: ${lowStock.size} (${lowStock.joinToString { "${it.name} (${it.quantity.toInt()} ${it.unit})" }})
            - Produtos Esgotados: ${outOfStock.size} (${outOfStock.take(5).joinToString { it.name }}...)
            - Receita total registrada: ${totalRevenue} Kz
            - Lucro estimado: ${totalProfit} Kz
            - Fiados Pendentes (Contas a receber): ${totalFiadosAmount} Kz com ${fiados.size} clientes.
            
            Meta diária de vendas atual: 60.000 Kz (Meta alcançada: ${if (totalRevenue >= 60000) "Sim" else "Não"}).

            ${if (customQuestion != null) "O utilizador fez a seguinte pergunta específica: \"$customQuestion\"" else "Gere um relatório executivo estratégico inicial de 3-4 pontos, curto e muito focado em acções práticas imediatas para melhorar os lucros, reabastecer o stock crítico e reduzir fiados hoje."}
        """.trimIndent()

        try {
            val url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=$apiKey"

            val requestJson = JSONObject().apply {
                val contentsArray = JSONArray().apply {
                    val contentObj = JSONObject().apply {
                        val partsArray = JSONArray().apply {
                            val partObj = JSONObject().apply {
                                put("text", contextPrompt)
                            }
                            put(partObj)
                        }
                        put("parts", partsArray)
                    }
                    put(contentObj)
                }
                put("contents", contentsArray)
            }

            val requestBody = requestJson.toString().toRequestBody("application/json".toMediaType())
            
            val request = Request.Builder()
                .url(url)
                .post(requestBody)
                .build()

            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) {
                    val errBody = response.body?.string() ?: ""
                    Log.e(TAG, "API Error response: $errBody")
                    return@withContext "Lamentamos, ocorreu um erro de comunicação com o servidor Gemini. Código: ${response.code}. Por favor, certifique-se de configurar uma chave de API válida nos Secrets."
                }

                val responseBody = response.body?.string() ?: ""
                val responseJson = JSONObject(responseBody)
                val candidates = responseJson.getJSONArray("candidates")
                if (candidates.length() > 0) {
                    val firstCandidate = candidates.getJSONObject(0)
                    val content = firstCandidate.getJSONObject("content")
                    val parts = content.getJSONArray("parts")
                    if (parts.length() > 0) {
                        return@withContext parts.getJSONObject(0).getString("text")
                    }
                }
                return@withContext "Não foi possível extrair uma resposta do IA Conselheiro."
            }
        } catch (e: Exception) {
            Log.e(TAG, "Exception during call", e)
            return@withContext "Erro de ligação: certifique-se de que está ligado à Internet. Detalhe: ${e.localizedMessage}"
        }
    }

    suspend fun translateText(text: String, targetLang: String): String = withContext(Dispatchers.IO) {
        val apiKey = BuildConfig.GEMINI_API_KEY
        if (apiKey.isEmpty() || apiKey == "MY_GEMINI_API_KEY" || text.isBlank()) {
            return@withContext text
        }
        
        val targetLangName = when (targetLang) {
            "en" -> "English"
            "fr" -> "French"
            else -> "Portuguese"
        }
        
        val prompt = "Translate the following short product name or category into $targetLangName. Only return the final translated text, nothing else, no quotes, no explanations: \"$text\""
        
        try {
            val apiURL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=$apiKey"

            val requestJson = JSONObject().apply {
                val contentsArray = JSONArray().apply {
                    val contentObj = JSONObject().apply {
                        val partsArray = JSONArray().apply {
                            val partObj = JSONObject().apply {
                                put("text", prompt)
                            }
                            put(partObj)
                        }
                        put("parts", partsArray)
                    }
                    put(contentObj)
                }
                put("contents", contentsArray)
            }

            val requestBody = requestJson.toString().toRequestBody("application/json".toMediaType())
            
            val request = Request.Builder()
                .url(apiURL)
                .post(requestBody)
                .build()

            client.newCall(request).execute().use { response ->
                if (!response.isSuccessful) return@withContext text
                val responseBody = response.body?.string() ?: ""
                val responseJson = JSONObject(responseBody)
                val candidates = responseJson.getJSONArray("candidates")
                if (candidates.length() > 0) {
                    val firstCandidate = candidates.getJSONObject(0)
                    val content = firstCandidate.getJSONObject("content")
                    val parts = content.getJSONArray("parts")
                    if (parts.length() > 0) {
                        return@withContext parts.getJSONObject(0).getString("text").trim()
                    }
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Error in translateText", e)
        }
        return@withContext text
    }
}
