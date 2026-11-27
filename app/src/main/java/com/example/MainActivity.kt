package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import com.example.ui.StockViewModel
import com.example.ui.screens.MainStockAppContent
import com.example.ui.theme.MyApplicationTheme

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    FirebaseInitializer.initialize(this)
    enableEdgeToEdge()
    setContent {
      val viewModel: StockViewModel = viewModel()
      val appTheme by viewModel.appTheme.collectAsState()
      val followSystem by viewModel.followSystem.collectAsState()
      val isDarkTheme = if (followSystem) {
        androidx.compose.foundation.isSystemInDarkTheme()
      } else {
        appTheme == "escuro"
      }
      MyApplicationTheme(darkTheme = isDarkTheme) {
        Surface(
          modifier = Modifier.fillMaxSize(),
          color = MaterialTheme.colorScheme.background
        ) {
          MainStockAppContent(viewModel = viewModel)
        }
      }
    }
  }
}
