package com.example.ui.theme

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.dynamicDarkColorScheme
import androidx.compose.material3.dynamicLightColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.platform.LocalContext

import androidx.compose.ui.graphics.Color

private val DarkColorScheme =
  darkColorScheme(
    primary = Color(0xFF009665),
    onPrimary = Color.White,
    primaryContainer = Color(0xFF009665),
    secondary = Color(0xFFA0A0A0),
    secondaryContainer = Color(0xFF1E1E1E),
    onSecondary = Color.White,
    background = Color(0xFF121212),
    onBackground = Color.White,
    surface = Color(0xFF1E1E1E),
    onSurface = Color.White,
    error = AppError,
    onError = AppOnError,
    surfaceVariant = Color(0xFF1E1E1E),
    onSurfaceVariant = Color(0xFFA0A0A0)
  )

private val LightColorScheme =
  lightColorScheme(
    primary = Color(0xFF009665),
    onPrimary = Color.White,
    primaryContainer = Color(0xFFE6F4EA),
    secondary = Color(0xFF666666),
    secondaryContainer = AppBackground,
    onSecondary = AppOnBackground,
    background = AppBackground,
    onBackground = AppOnBackground,
    surface = Color.White,
    onSurface = AppOnBackground,
    error = AppError,
    onError = AppOnError,
    surfaceVariant = Color(0xFFF2F3FF),
    onSurfaceVariant = Color(0xFF666666),
    outline = OutlineBorder
  )

@Composable
fun MyApplicationTheme(
  darkTheme: Boolean = false,
  // Dynamic color is disabled to enforce our custom branding palette
  dynamicColor: Boolean = false,
  content: @Composable () -> Unit,
) {
  val colorScheme = if (darkTheme) DarkColorScheme else LightColorScheme

  MaterialTheme(colorScheme = colorScheme, typography = Typography, content = content)
}
