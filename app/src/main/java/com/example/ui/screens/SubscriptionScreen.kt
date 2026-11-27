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
fun SubscriptionScreen(
    viewModel: com.example.ui.StockViewModel,
    onBack: () -> Unit
) {
    val context = LocalContext.current
    val currentLang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val isDark = androidx.compose.foundation.isSystemInDarkTheme() || viewModel.appTheme.collectAsStateWithLifecycle().value == "escuro"

    // Local states
    var selectedPlan by remember { mutableStateOf("profissional") } // basico, profissional
    var selectedPeriod by remember { mutableStateOf("mensal") } // mensal, trimestral, semestral, anual
    var showPaymentDialog by remember { mutableStateOf(false) }
    var simulatedReceiptAttached by remember { mutableStateOf(false) }
    var showSuccessDialog by remember { mutableStateOf(false) }

    // Dynamic price calculation
    val prices = remember(selectedPlan) {
        if (selectedPlan == "basico") {
            mapOf(
                "mensal" to 7400.0,
                "trimestral" to 21090.0,
                "semestral" to 39960.0,
                "anual" to 71040.0
            )
        } else {
            mapOf(
                "mensal" to 9680.0,
                "trimestral" to 27588.0,
                "semestral" to 52272.0,
                "anual" to 92928.0
            )
        }
    }

    val currentPrice = prices[selectedPeriod] ?: 0.0

    // Theme color constants
    val emeraldPrimary = Color(0xFF006C49)
    val emeraldContainer = Color(0xFF10B981)
    val backgroundThemeColor = if (isDark) Color(0xFF0F172A) else Color(0xFFF8FAFC)
    val cardBgColor = if (isDark) Color(0xFF1E293B) else Color.White
    val textColor = if (isDark) Color.White else Color(0xFF1E293B)
    val textSecondaryColor = if (isDark) Color(0xFF94A3B8) else Color(0xFF64748B)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(backgroundThemeColor)
    ) {
        // Top Bar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(
                    imageVector = Icons.Default.ArrowBack,
                    contentDescription = "Voltar",
                    tint = textColor,
                    modifier = Modifier.size(24.dp)
                )
            }
            Spacer(modifier = Modifier.width(12.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = "Finalizar Assinatura",
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = textColor
                )
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Lock,
                        contentDescription = null,
                        tint = emeraldPrimary,
                        modifier = Modifier.size(14.dp)
                    )
                    Text(
                        text = "Pagamento seguro",
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = emeraldPrimary
                    )
                }
            }
        }

        // Scrollable content
        Column(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Section 1: ESCOLHA O SEU PLANO
            Text(
                text = "ESCOLHA O SEU PLANO",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = textSecondaryColor,
                letterSpacing = 1.sp
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Plano Básico Card
                val isBasicoSelected = selectedPlan == "basico"
                Card(
                    colors = CardDefaults.cardColors(containerColor = cardBgColor),
                    border = BorderStroke(
                        width = if (isBasicoSelected) 2.dp else 1.dp,
                        color = if (isBasicoSelected) emeraldContainer else if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)
                    ),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .weight(1f)
                        .clickable { selectedPlan = "basico" }
                ) {
                    Column(
                        modifier = Modifier
                            .padding(12.dp)
                            .fillMaxWidth()
                    ) {
                        Text(
                            text = "Plano Básico\nMensal",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor,
                            lineHeight = 20.sp
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Gestão essencial para o teu negócio.",
                            fontSize = 11.sp,
                            color = textSecondaryColor,
                            lineHeight = 15.sp,
                            minLines = 3
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(verticalAlignment = Alignment.Bottom) {
                            Text(
                                text = "7 400 Kz",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold,
                                color = emeraldContainer
                            )
                            Text(
                                text = " /mês",
                                fontSize = 11.sp,
                                color = textSecondaryColor
                            )
                        }
                        Spacer(modifier = Modifier.height(16.dp))
                        val featuresBasico = listOf(
                            "Vendas e stock ilimitados",
                            "Controlo de fiado dos clientes",
                            "Relatório diário de caixa",
                            "1 utilizador"
                        )
                        featuresBasico.forEach { feat ->
                            Row(
                                modifier = Modifier.padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Check,
                                    contentDescription = null,
                                    tint = emeraldContainer,
                                    modifier = Modifier.size(14.dp)
                                )
                                Text(
                                    text = feat,
                                    fontSize = 10.sp,
                                    color = textColor,
                                    lineHeight = 13.sp
                                )
                            }
                        }
                    }
                }

                // Plano Profissional Card
                val isProfSelected = selectedPlan == "profissional"
                Card(
                    colors = CardDefaults.cardColors(containerColor = cardBgColor),
                    border = BorderStroke(
                        width = if (isProfSelected) 2.dp else 1.dp,
                        color = if (isProfSelected) emeraldContainer else if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)
                    ),
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .weight(1f)
                        .clickable { selectedPlan = "profissional" }
                ) {
                    Column(
                        modifier = Modifier
                            .padding(12.dp)
                            .fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Popular tag
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(100.dp))
                                    .background(emeraldPrimary)
                                    .padding(horizontal = 8.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    text = "Popular",
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White
                                )
                            }
                            // Check icon
                            if (isProfSelected) {
                                Icon(
                                    imageVector = Icons.Default.CheckCircle,
                                    contentDescription = null,
                                    tint = emeraldContainer,
                                    modifier = Modifier.size(16.dp)
                                )
                            }
                        }
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Plano Profissional\nMensal",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor,
                            lineHeight = 20.sp
                        )
                        Spacer(modifier = Modifier.height(6.dp))
                        Text(
                            text = "Tudo do Básico, com mais poder e relatórios.",
                            fontSize = 11.sp,
                            color = textSecondaryColor,
                            lineHeight = 15.sp,
                            minLines = 3
                        )
                        Spacer(modifier = Modifier.height(12.dp))
                        Row(verticalAlignment = Alignment.Bottom) {
                            Text(
                                text = "9 680 Kz",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold,
                                color = emeraldContainer
                            )
                            Text(
                                text = " /mês",
                                fontSize = 11.sp,
                                color = textSecondaryColor
                            )
                        }
                        Spacer(modifier = Modifier.height(16.dp))
                        val featuresProf = listOf(
                            "Tudo do plano Básico",
                            "Relatórios avançados de lucro",
                            "Fornecedores ilimitados",
                            "Alertas de stock baixo",
                            "Suporte prioritário"
                        )
                        featuresProf.forEach { feat ->
                            Row(
                                modifier = Modifier.padding(vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.Check,
                                    contentDescription = null,
                                    tint = emeraldContainer,
                                    modifier = Modifier.size(14.dp)
                                )
                                Text(
                                    text = feat,
                                    fontSize = 10.sp,
                                    color = textColor,
                                    lineHeight = 13.sp
                                )
                            }
                        }
                    }
                }
            }

            // Section 2: ESCOLHA O PERÍODO
            Text(
                text = "ESCOLHA O PERÍODO",
                fontSize = 12.sp,
                fontWeight = FontWeight.Bold,
                color = textSecondaryColor,
                letterSpacing = 1.sp,
                modifier = Modifier.padding(top = 8.dp)
            )

            Column(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                val periods = listOf(
                    "mensal" to "Mensal",
                    "trimestral" to "Trimestral",
                    "semestral" to "Semestral",
                    "anual" to "Anual"
                )
                periods.forEach { (key, label) ->
                    val isPeriodSelected = selectedPeriod == key
                    val periodPrice = prices[key] ?: 0.0
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = if (isPeriodSelected) Color.Transparent else cardBgColor
                        ),
                        border = BorderStroke(
                            width = if (isPeriodSelected) 2.dp else 1.dp,
                            color = if (isPeriodSelected) emeraldContainer else if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)
                        ),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { selectedPeriod = key }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 16.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                androidx.compose.material3.RadioButton(
                                    selected = isPeriodSelected,
                                    onClick = { selectedPeriod = key },
                                    colors = androidx.compose.material3.RadioButtonDefaults.colors(
                                        selectedColor = emeraldContainer,
                                        unselectedColor = textSecondaryColor
                                    )
                                )
                                Text(
                                    text = label,
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = textColor
                                )
                            }
                            Text(
                                text = "${formatKz(periodPrice)}",
                                fontSize = 16.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isPeriodSelected) emeraldContainer else textColor
                            )
                        }
                    }
                }
            }

            // Section 3: Resumo do pedido
            Card(
                colors = CardDefaults.cardColors(containerColor = cardBgColor),
                border = BorderStroke(1.dp, if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)),
                shape = RoundedCornerShape(16.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(top = 8.dp)
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(
                        text = "Resumo do pedido",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.Bold,
                        color = textColor
                    )
                    androidx.compose.material3.HorizontalDivider(color = if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Plano",
                            fontSize = 14.sp,
                            color = textSecondaryColor
                        )
                        Text(
                            text = if (selectedPlan == "basico") "Plano Básico" else "Plano Profissional",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = "Período",
                            fontSize = 14.sp,
                            color = textSecondaryColor
                        )
                        Text(
                            text = selectedPeriod.replaceFirstChar { it.uppercase() },
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor
                        )
                    }

                    androidx.compose.material3.HorizontalDivider(color = if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = "Total a Pagar",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = textColor
                        )
                        Text(
                            text = "${formatKz(currentPrice)}",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.ExtraBold,
                            color = emeraldContainer
                        )
                    }

                    Spacer(modifier = Modifier.height(4.dp))

                    Button(
                        onClick = { showPaymentDialog = true },
                        colors = ButtonDefaults.buttonColors(containerColor = emeraldPrimary),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp)
                    ) {
                        Text(
                            text = "Finalizar Pagamento",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }
            }
        }
    }

    // Secure Payment / Bank Transfer Dialogue Modal
    if (showPaymentDialog) {
        AlertDialog(
            onDismissRequest = { showPaymentDialog = false },
            title = {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Lock,
                        contentDescription = null,
                        tint = emeraldContainer
                    )
                    Text(
                        text = "Efectuar Pagamento Seguro",
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            },
            text = {
                Column(
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(
                        text = "Para ativar a subscrição do " +
                                (if (selectedPlan == "basico") "Plano Básico" else "Plano Profissional") +
                                " (${selectedPeriod.replaceFirstChar { it.uppercase() }}), efectue uma transferência bancária ou pagamento por Multicaixa Express:",
                        fontSize = 13.sp,
                        color = MaterialTheme.colorScheme.onSurface
                    )

                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = MaterialTheme.colorScheme.surfaceVariant.copy(alpha = 0.5f)
                        ),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            Row {
                                Text("Banco: ", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Banco BFA", fontSize = 12.sp)
                            }
                            Row {
                                Text("Titular: ", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("Weza Labs Comércio Geral", fontSize = 12.sp)
                            }
                            Column {
                                Text("IBAN: ", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text(
                                    text = "AO06.0040.0000.1234.5678.9012.3",
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = emeraldPrimary
                                )
                            }
                            Row {
                                Text("Montante: ", fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text("${formatKz(currentPrice)}", fontSize = 12.sp, fontWeight = FontWeight.ExtraBold, color = emeraldContainer)
                            }
                        }
                    }

                    // Simulation slip attachment
                    Card(
                        colors = CardDefaults.cardColors(
                            containerColor = if (simulatedReceiptAttached) emeraldContainer.copy(alpha = 0.1f) else MaterialTheme.colorScheme.surface
                        ),
                        border = BorderStroke(
                            1.dp,
                            if (simulatedReceiptAttached) emeraldContainer else MaterialTheme.colorScheme.outline.copy(alpha = 0.5f)
                        ),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable {
                                simulatedReceiptAttached = true
                            }
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(12.dp),
                            horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = if (simulatedReceiptAttached) Icons.Default.CheckCircle else Icons.Default.CardGiftcard,
                                contentDescription = null,
                                tint = if (simulatedReceiptAttached) emeraldContainer else textSecondaryColor,
                                modifier = Modifier.size(20.dp)
                            )
                            Spacer(modifier = Modifier.width(8.dp))
                            Text(
                                text = if (simulatedReceiptAttached) "comprovativo_pagamento.pdf (Adicionado)" else "Anexar Comprovativo de Pagamento",
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Medium,
                                color = if (simulatedReceiptAttached) emeraldContainer else textColor
                            )
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (!simulatedReceiptAttached) {
                            Toast.makeText(context, "Por favor, anexe o comprovativo primeiro!", Toast.LENGTH_SHORT).show()
                        } else {
                            showPaymentDialog = false
                            showSuccessDialog = true
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = emeraldPrimary)
                ) {
                    Text("Confirmar Pagamento", color = Color.White)
                }
            },
            dismissButton = {
                TextButton(onClick = { showPaymentDialog = false }) {
                    Text("Cancelar", color = textSecondaryColor)
                }
            }
        )
    }

    // Success Screen Modal
    if (showSuccessDialog) {
        AlertDialog(
            onDismissRequest = {
                showSuccessDialog = false
                viewModel.updateSubscription(selectedPlan, selectedPeriod)
                onBack()
            },
            title = {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Icon(
                        imageVector = Icons.Default.CheckCircle,
                        contentDescription = null,
                        tint = emeraldContainer,
                        modifier = Modifier.size(56.dp)
                    )
                    Spacer(modifier = Modifier.height(12.dp))
                    Text(
                        text = "Assinatura Ativada! 🎉",
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        textAlign = TextAlign.Center
                    )
                }
            },
            text = {
                Text(
                    text = "Obrigado! O seu pagamento foi processado e validado com sucesso. O plano " +
                            (if (selectedPlan == "basico") "Plano Básico" else "Plano Profissional") +
                            " está agora totalmente ativo no seu estabelecimento.",
                    fontSize = 14.sp,
                    textAlign = TextAlign.Center,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                Box(
                    modifier = Modifier.fillMaxWidth(),
                    contentAlignment = Alignment.Center
                ) {
                    Button(
                        onClick = {
                            showSuccessDialog = false
                            viewModel.updateSubscription(selectedPlan, selectedPeriod)
                            onBack()
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = emeraldPrimary)
                    ) {
                        Text("Começar a Utilizar", color = Color.White)
                    }
                }
            }
        )
    }
}
