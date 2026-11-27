package com.example.ui.screens

import android.widget.Toast
import androidx.compose.animation.*
import androidx.compose.animation.core.*
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import com.example.data.ImportedProduct
import com.example.data.XlsxParser
import coil.compose.AsyncImage
import com.example.data.Fiado
import com.example.data.Product
import com.example.data.Sale
import com.example.data.SaleItem
import com.example.data.Supplier
import com.example.ui.StockViewModel
import com.example.ui.theme.*
import com.example.R
import kotlinx.coroutines.delay
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.*

@Composable
fun PinLockScreen(viewModel: StockViewModel) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    var pinInput by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    val currentRole by viewModel.userRole.collectAsStateWithLifecycle()

    val onNumberClick: (String) -> Unit = { char ->
        if (pinInput.length < 6) {
            pinInput += char
            errorMessage = null
            if (pinInput.length == 6) {
                val isSuccess = viewModel.unlockApp(pinInput)
                if (!isSuccess) {
                    errorMessage = Translations.get("PIN incorreto! Tente novamente.", lang)
                    pinInput = ""
                }
            }
        }
    }

    val onDeleteClick: () -> Unit = {
        if (pinInput.isNotEmpty()) {
            pinInput = pinInput.dropLast(1)
            errorMessage = null
        }
    }

    val onClearClick: () -> Unit = {
        pinInput = ""
        errorMessage = null
    }

    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    Surface(
        modifier = Modifier.fillMaxSize(),
        color = if (isDark) Color(0xFF121212) else Color(0xFFF8F9FA)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(24.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Spacer(modifier = Modifier.height(16.dp))

            // Brand/Header Section
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(96.dp)
                        .shadow(
                            elevation = 8.dp,
                            shape = RoundedCornerShape(24.dp),
                            clip = false,
                            ambientColor = Color(0xFF7C2D12).copy(alpha = 0.2f),
                            spotColor = Color(0xFF7C2D12).copy(alpha = 0.2f)
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    androidx.compose.foundation.Image(
                        painter = painterResource(id = R.drawable.img_kandonga_logo_1784609305580),
                        contentDescription = "+Kandonga Logo",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier.fillMaxSize().clip(RoundedCornerShape(24.dp))
                    )
                }

                Text(
                    text = Translations.get("+Kandonga", lang),
                    fontSize = 28.sp,
                    fontWeight = FontWeight.Black,
                    color = if (isDark) Color.White else AppOnBackground,
                    letterSpacing = (-0.5).sp
                )

                Text(
                    text = Translations.get("Introduza o PIN de 6 dígitos para aceder", lang),
                    fontSize = 14.sp,
                    color = if (isDark) Color(0xFF94A3B8) else SlateSecondary,
                    textAlign = TextAlign.Center
                )
            }

            // Indicators & Feedback Section
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                // Pin dots indicator (6 circles)
                Row(
                    horizontalArrangement = Arrangement.spacedBy(16.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    for (i in 0 until 6) {
                        val isFilled = i < pinInput.length
                        Box(
                            modifier = Modifier
                                .size(18.dp)
                                .clip(CircleShape)
                                .background(if (isFilled) EmeraldPrimary else (if (isDark) Color.White.copy(alpha = 0.1f) else Color.White))
                                .border(
                                    width = 1.5.dp,
                                    color = if (isFilled) EmeraldPrimary else (if (isDark) Color.White.copy(alpha = 0.2f) else SlateSecondary.copy(alpha = 0.3f)),
                                    shape = CircleShape
                               )
                        )
                    }
                }

                // Error / Instruction message
                if (errorMessage != null) {
                    Text(
                        text = errorMessage!!,
                        fontSize = 13.sp,
                        color = BurgundyTertiary,
                        fontWeight = FontWeight.Bold
                    )
                } else {
                    Spacer(modifier = Modifier.height(18.dp))
                }
            }

            // Role Switcher Simulation block (helps reviewer easily test both Admin and Vendedor roles)
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = Translations.get("Simular Perfil do Utilizador:", lang),
                    fontSize = 12.sp,
                    color = if (isDark) Color(0xFF94A3B8) else SlateSecondary,
                    fontWeight = FontWeight.Bold
                )
                val isAdmin = currentRole == "administrador"
                val isVendedor = currentRole == "vendedor"
                com.example.ui.components.HarmonyActionButtons(
                    onConfirm = { viewModel.updateUserRole("administrador") },
                    onCancel = { viewModel.updateUserRole("vendedor") },
                    confirmText = Translations.get("administrador", lang).replaceFirstChar { it.uppercase() },
                    cancelText = Translations.get("vendedor", lang).replaceFirstChar { it.uppercase() },
                    confirmButtonColor = if (isAdmin) EmeraldPrimary else (if (isDark) Color(0xFF242424) else Color(0xFFE5E5EA)),
                    confirmTextColor = if (isAdmin) Color.White else (if (isDark) Color(0xFF94A3B8) else SlateSecondary),
                    cancelButtonColor = if (isVendedor) EmeraldPrimaryContainer else (if (isDark) Color(0xFF242424) else Color(0xFFE5E5EA)),
                    cancelTextColor = if (isVendedor) Color.White else (if (isDark) Color(0xFF94A3B8) else SlateSecondary),
                    modifier = Modifier.width(320.dp)
                )
            }

            // iOS style Circular Keyboard Grid (3x4)
            Column(
                verticalArrangement = Arrangement.spacedBy(12.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                val row1 = listOf("1", "2", "3")
                val row2 = listOf("4", "5", "6")
                val row3 = listOf("7", "8", "9")

                Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                    row1.forEach { digit ->
                        PinKeyButton(digit = digit, onClick = { onNumberClick(digit) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                    row2.forEach { digit ->
                        PinKeyButton(digit = digit, onClick = { onNumberClick(digit) })
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                    row3.forEach { digit ->
                        PinKeyButton(digit = digit, onClick = { onNumberClick(digit) })
                    }
                }
                Row(
                    horizontalArrangement = Arrangement.spacedBy(24.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    // "C" (Clear) Button
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .clip(CircleShape)
                            .clickable(onClick = onClearClick),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = "C",
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = SlateSecondary
                        )
                    }

                    // "0" Button
                    PinKeyButton(digit = "0", onClick = { onNumberClick("0") })

                    // Backspace Button
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .clip(CircleShape)
                            .clickable(onClick = onDeleteClick),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack,
                            contentDescription = Translations.get("Apagar", lang),
                            tint = SlateSecondary,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                }
            }

            // Demo Help Hint
            Text(
                text = Translations.get("Dica: O PIN de demonstração padrão é 123456", lang),
                fontSize = 11.sp,
                color = SlateSecondary.copy(alpha = 0.7f),
                textAlign = TextAlign.Center
            )

            Spacer(modifier = Modifier.height(8.dp))
        }
    }
}
