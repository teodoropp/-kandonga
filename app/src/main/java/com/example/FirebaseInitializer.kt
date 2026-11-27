package com.example

import android.content.Context
import android.util.Log
import com.google.firebase.FirebaseApp
import com.google.firebase.appcheck.FirebaseAppCheck
import com.google.firebase.appcheck.recaptcha.RecaptchaAppCheckProviderFactory
import java.util.concurrent.atomic.AtomicBoolean

/**
 * Utilitário responsável pela inicialização do Firebase e pela configuração do
 * Firebase App Check com reCAPTCHA para proteger as chamadas de API e backend contra requisições não autorizadas.
 */
object FirebaseInitializer {
    private const val TAG = "FirebaseInitializer"
    private val isInitialized = AtomicBoolean(false)

    fun initialize(context: Context) {
        if (isInitialized.getAndSet(true)) {
            return
        }

        try {
            val appContext = context.applicationContext ?: context
            // Garante a inicialização do FirebaseApp
            val firebaseApp = if (FirebaseApp.getApps(appContext).isEmpty()) {
                FirebaseApp.initializeApp(appContext)
            } else {
                FirebaseApp.getInstance()
            }

            if (firebaseApp != null) {
                // Instala o provedor reCAPTCHA para o Firebase App Check
                val firebaseAppCheck = FirebaseAppCheck.getInstance(firebaseApp)
                firebaseAppCheck.installAppCheckProviderFactory(
                    RecaptchaAppCheckProviderFactory.getInstance()
                )
                firebaseAppCheck.setTokenAutoRefreshEnabled(true)
                Log.d(TAG, "Firebase App Check configurado com sucesso usando reCAPTCHA.")
            } else {
                Log.w(TAG, "Não foi possível obter a instância do FirebaseApp.")
            }
        } catch (e: Exception) {
            Log.e(TAG, "Falha na inicialização do Firebase App Check com reCAPTCHA: ${e.message}", e)
        }
    }
}
