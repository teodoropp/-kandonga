package com.example

import android.app.Application

class MeuStockApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        // Inicializa o Firebase e a proteção App Check com reCAPTCHA
        FirebaseInitializer.initialize(this)
    }
}
