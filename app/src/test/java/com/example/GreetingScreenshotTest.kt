package com.example

import android.app.Application
import androidx.compose.ui.test.junit4.createComposeRule
import androidx.compose.ui.test.onRoot
import androidx.test.core.app.ApplicationProvider
import com.example.data.Product
import com.example.ui.StockViewModel
import com.example.ui.screens.HomeScreen
import com.example.ui.theme.MyApplicationTheme
import com.github.takahirom.roborazzi.RobolectricDeviceQualifiers
import com.github.takahirom.roborazzi.captureRoboImage
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config
import org.robolectric.annotation.GraphicsMode

@RunWith(RobolectricTestRunner::class)
@GraphicsMode(GraphicsMode.Mode.NATIVE)
@Config(qualifiers = RobolectricDeviceQualifiers.Pixel8, sdk = [36])
class GreetingScreenshotTest {

  @get:Rule val composeTestRule = createComposeRule()

  @Test
  fun greeting_screenshot() {
    val app = ApplicationProvider.getApplicationContext<Application>()
    val sampleProducts = listOf(
      Product(name = "Abacate", category = "Alimentação", quantity = 0.0, unit = "kg", costPrice = 0.0, sellPrice = 0.0),
      Product(name = "Açúcar 2kg", category = "Alimentação", quantity = 7.0, unit = "pacote", costPrice = 900.0, sellPrice = 1200.0),
      Product(name = "Arroz 5kg", category = "Alimentação", quantity = 15.0, unit = "un", costPrice = 3800.0, sellPrice = 4500.0)
    )

    composeTestRule.setContent {
      MyApplicationTheme {
        HomeScreen(
          viewModel = StockViewModel(app),
          products = sampleProducts,
          sales = emptyList(),
          fiados = emptyList(),
          supplierList = androidx.compose.runtime.mutableStateListOf(),
          onAddSale = {},
          onAddProduct = {},
          onAddFiado = {},
          onNavigateToProducts = {},
          onNavigateToSales = {},
          onNavigateToReports = {},
          onNavigateToSuppliers = {},
          onProfileClick = {}
        )
      }
    }

    composeTestRule.onRoot().captureRoboImage(filePath = "src/test/screenshots/greeting.png")
  }
}
