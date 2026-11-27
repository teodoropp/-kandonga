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

// SCREEN 4: Vendas Tracker & Checkout Flow
@Composable
fun SalesScreen(
    viewModel: StockViewModel,
    sales: List<Sale>,
    onStartSale: () -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val userRole by viewModel.userRole.collectAsStateWithLifecycle()
    val isAdmin = userRole == "administrador"
    var selectedFilter by remember { mutableStateOf("Todos") }
    var showExportDialog by remember { mutableStateOf(false) }
    val filters = listOf("Todos", "Hoje", "Semana", "Mês")

    var selectedSaleDetail by remember { mutableStateOf<Sale?>(null) }

    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    val backgroundBrush = if (isDark) {
        Brush.linearGradient(
            colors = listOf(
                Color(0xFF060919), // Dark cobalt blue
                Color(0xFF11071F), // Violet deep
                Color(0xFF030303)  // Deep black
            )
        )
    } else {
        Brush.linearGradient(
            colors = listOf(
                Color(0xFFF1F3F9), // Crisp soft slate blue
                Color(0xFFF6F2FC), // Crisp violet light
                Color(0xFFFFFFFF)  // Pure white
            )
        )
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(backgroundBrush)
    ) {

    // Filtered sales
    val filteredSales = remember(sales, selectedFilter) {
        val now = System.currentTimeMillis()
        sales.filter { sale ->
            when (selectedFilter) {
                "Hoje" -> {
                    val cal = Calendar.getInstance()
                    val todayStr = "${cal.get(Calendar.YEAR)}-${cal.get(Calendar.MONTH)}-${cal.get(Calendar.DAY_OF_MONTH)}"
                    val saleCal = Calendar.getInstance().apply { timeInMillis = sale.timestamp }
                    val saleStr = "${saleCal.get(Calendar.YEAR)}-${saleCal.get(Calendar.MONTH)}-${saleCal.get(Calendar.DAY_OF_MONTH)}"
                    todayStr == saleStr
                }
                "Semana" -> {
                    now - sale.timestamp < 7 * 24 * 60 * 60 * 1000L
                }
                "Mês" -> {
                    now - sale.timestamp < 30 * 24 * 60 * 60 * 1000L
                }
                else -> true
            }
        }
    }

    val totalRevenue = filteredSales.sumOf { it.totalAmount }
    val totalProfit = filteredSales.sumOf { it.profit }
    val dineroCount = filteredSales.filter { it.paymentMethod == "Dinheiro" || it.paymentMethod == "Multicaixa" }.size
    val fiadoCount = filteredSales.filter { it.paymentMethod == "Fiado" }.size
    val dineroAmount = filteredSales.filter { it.paymentMethod == "Dinheiro" || it.paymentMethod == "Multicaixa" }.sumOf { it.totalAmount }
    val fiadoAmount = filteredSales.filter { it.paymentMethod == "Fiado" }.sumOf { it.totalAmount }

    val context = LocalContext.current
    val allProductsList by viewModel.allProducts.collectAsStateWithLifecycle()
    val fiados by viewModel.allFiados.collectAsStateWithLifecycle()

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 100.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // HEADER: TITLE + COUNT BADGE + ADD BUTTON
        item {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = Translations.get("Vendas", lang),
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isDark) Color.White else AppOnBackground
                    )
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(100.dp))
                            .background(if (isDark) Color.White.copy(alpha = 0.08f) else Color(0xFFEEF2F6))
                            .padding(horizontal = 10.dp, vertical = 4.dp),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = filteredSales.size.toString(),
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isDark) Color.White else Color(0xFF515F74)
                        )
                    }
                }

                IconButton(
                    onClick = onStartSale,
                    modifier = Modifier
                        .size(44.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF00C896)) // Premium emerald neon green
                ) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = Translations.get("Nova Venda", lang),
                        tint = Color.White,
                        modifier = Modifier.size(24.dp)
                    )
                }
            }
        }

        // SMART NOTIFICATIONS PANEL (Glassmorphic)
        item {
            var isExpanded by remember { mutableStateOf(false) }
            val lowStockProducts = allProductsList.filter { it.quantity <= it.minStockThreshold }
            val overdueFiados = fiados.filter { isFiadoOverdue(it) && !it.isPaid }
            val activeFiadosNotOverdue = fiados.filter { !it.isPaid && !isFiadoOverdue(it) }

            val notices = remember(lowStockProducts, overdueFiados, activeFiadosNotOverdue) {
                val list = mutableListOf<Triple<String, String, Color>>() // Title, Desc, Color
                
                // Red - Stock Crítico
                if (lowStockProducts.isNotEmpty()) {
                    val p = lowStockProducts.first()
                    list.add(
                        Triple(
                            "Stock Crítico",
                            "${p.name} tem apenas ${p.quantity.toInt()} ${p.unit} restantes.",
                            Color(0xFFFF453A) // Ruby Red
                        )
                    )
                }
                
                // Orange - Faturas/Cobrança
                if (activeFiadosNotOverdue.isNotEmpty()) {
                    val f = activeFiadosNotOverdue.first()
                    list.add(
                        Triple(
                            "Fatura Pendente",
                            "Cliente ${f.clientName} tem cobrança ativa de ${formatKzNoDecimals(f.amount - f.paidAmount)}.",
                            Color(0xFFFF9F0A) // Neon Orange
                        )
                    )
                }

                // Purple - Inadimplências / Atrasos
                if (overdueFiados.isNotEmpty()) {
                    val f = overdueFiados.first()
                    list.add(
                        Triple(
                            "Fiado Atrasado",
                            "Vencimento ultrapassado para ${f.clientName} (${formatKzNoDecimals(f.amount - f.paidAmount)}).",
                            Color(0xFFBF5AF2) // Amethyst Purple
                        )
                    )
                }

                list
            }

            if (notices.isNotEmpty()) {
                val bgColors = if (isDark) Color(0xFF1E293B) else Color.White
                val borderColor = if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)

                Card(
                    colors = CardDefaults.cardColors(containerColor = bgColors),
                    shape = RoundedCornerShape(24.dp), // HarmonyOS 6 Squircle Corner Radius
                    border = BorderStroke(1.dp, borderColor),
                    modifier = Modifier
                        .fillMaxWidth()
                        .animateContentSize(),
                    elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clip(CircleShape)
                                        .background(Color(0x1A00C896)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Outlined.NotificationsActive,
                                        contentDescription = null,
                                        tint = Color(0xFF00C896),
                                        modifier = Modifier.size(18.dp)
                                    )
                                }
                                Text(
                                    text = Translations.get("Notificações Inteligentes", lang),
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isDark) Color.White else AppOnBackground
                                )
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(100.dp))
                                        .background(Color(0xFFFF453A))
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text(
                                        text = notices.size.toString(),
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color.White
                                    )
                                }
                            }

                            Text(
                                text = Translations.get(if (isExpanded) "Recolher" else "Expandir", lang),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF00C896),
                                modifier = Modifier
                                    .clickable { isExpanded = !isExpanded }
                                    .padding(4.dp)
                            )
                        }

                        AnimatedVisibility(
                            visible = isExpanded,
                            enter = expandVertically(animationSpec = tween(250)) + fadeIn(animationSpec = tween(250)),
                            exit = shrinkVertically(animationSpec = tween(250)) + fadeOut(animationSpec = tween(250))
                        ) {
                            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                notices.forEach { notice ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clip(RoundedCornerShape(16.dp))
                                            .background(if (isDark) Color.White.copy(alpha = 0.03f) else Color(0x08000000))
                                            .padding(12.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                                    ) {
                                        // Colored neon indicator line on the left side
                                        Box(
                                            modifier = Modifier
                                                .width(4.dp)
                                                .height(36.dp)
                                                .clip(RoundedCornerShape(100.dp))
                                                .background(notice.third)
                                        )

                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = notice.first,
                                                fontSize = 13.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = if (isDark) Color.White else AppOnBackground
                                            )
                                            Text(
                                                text = notice.second,
                                                fontSize = 11.sp,
                                                color = if (isDark) Color(0xFF94A3B8) else SlateSecondary,
                                                maxLines = 2,
                                                overflow = TextOverflow.Ellipsis
                                            )
                                        }
                                    }
                                }

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.End
                                ) {
                                    Text(
                                        text = Translations.get("Dispensar tudo", lang),
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF00C896).copy(alpha = 0.8f),
                                        modifier = Modifier
                                            .clickable {
                                                Toast.makeText(context, Translations.get("Notificações dispensadas temporariamente", lang), Toast.LENGTH_SHORT).show()
                                                isExpanded = false
                                            }
                                            .padding(8.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        // FILTERS & ACTIONS ROW
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                // Time Segmented Control (Sliding glass capsule selector with inner glow effect)
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(100.dp))
                        .background(if (isDark) Color.White.copy(alpha = 0.05f) else Color(0x0C000000))
                        .border(
                            width = 1.dp,
                            color = if (isDark) Color.White.copy(alpha = 0.12f) else Color.Black.copy(alpha = 0.05f),
                            shape = RoundedCornerShape(100.dp)
                        )
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    filters.forEach { filterName ->
                        val isSelected = selectedFilter == filterName
                        val buttonBgColor by animateColorAsState(
                            targetValue = if (isSelected) Color(0xFF00C896) else Color.Transparent,
                            animationSpec = tween(220),
                            label = "FilterButtonBg_${filterName}"
                        )
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(100.dp))
                                .background(buttonBgColor)
                                .then(
                                    if (isSelected) {
                                        Modifier.border(
                                            width = 1.dp,
                                            color = Color.White.copy(alpha = 0.4f),
                                            shape = RoundedCornerShape(100.dp)
                                        )
                                    } else Modifier
                                )
                                .clickable { selectedFilter = filterName }
                                .padding(horizontal = 16.dp, vertical = 8.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = Translations.get(filterName, lang),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isSelected) Color.White else (if (isDark) Color(0xFF94A3B8) else Color(0xFF515F74))
                            )
                        }
                    }
                }

                // Exportar Button on the right
                Button(
                    onClick = {
                        showExportDialog = true
                    },
                    colors = ButtonDefaults.buttonColors(
                        containerColor = if (isDark) Color.White.copy(alpha = 0.08f) else Color(0xFFF2F3FF),
                        contentColor = Color(0xFF00C896)
                    ),
                    shape = RoundedCornerShape(100.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                    modifier = Modifier.height(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Share,
                        contentDescription = Translations.get("Exportar", lang),
                        tint = Color(0xFF00C896),
                        modifier = Modifier.size(14.dp)
                    )
                    Spacer(modifier = Modifier.width(4.dp))
                    Text(
                        text = Translations.get("Exportar", lang),
                        fontWeight = FontWeight.Bold,
                        fontSize = 12.sp,
                        color = Color(0xFF00C896)
                    )
                }
            }
        }

        // FINANCIAL SUMMARY GRID - Horizontal scroll
        item {
            LazyRow(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                // Card 1: Receita
                item {
                    MetricCard(
                        value = formatCompactKz(totalRevenue),
                        label = Translations.get("Receita", lang),
                        icon = Icons.Default.TrendingUp,
                        iconColor = Color(0xFF00C896),
                        testTag = "receita_total_card"
                    )
                }
                // Card 2: Lucro
                item {
                    MetricCard(
                        value = if (isAdmin) formatCompactKz(totalProfit) else Translations.get("Restrito", lang),
                        label = Translations.get("Lucro", lang),
                        icon = Icons.Default.MonetizationOn,
                        iconColor = Color(0xFFBF5AF2),
                        testTag = "lucro_total_card"
                    )
                }
                // Card 3: Dinheiro
                item {
                    MetricCard(
                        value = formatCompactKz(dineroAmount),
                        label = Translations.get("Dinheiro", lang),
                        icon = Icons.Default.Wallet,
                        iconColor = Color(0xFFFF9F0A),
                        testTag = "dinheiro_vendas_card"
                    )
                }
                // Card 4: Fiado
                item {
                    MetricCard(
                        value = formatCompactKz(fiadoAmount),
                        label = Translations.get("Fiado", lang),
                        icon = Icons.Default.Description,
                        iconColor = Color(0xFFFF453A),
                        testTag = "fiado_vendas_card"
                    )
                }
            }
        }

        // LIST OF SALES / EMPTY STATE
        if (filteredSales.isEmpty()) {
            item {
                val bgColors = if (isDark) Color(0xFF1E293B) else Color.White
                val borderColor = if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)

                Card(
                    colors = CardDefaults.cardColors(containerColor = bgColors),
                    shape = RoundedCornerShape(32.dp),
                    border = BorderStroke(1.dp, borderColor),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 12.dp)
                ) {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 48.dp, horizontal = 24.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Box(
                            modifier = Modifier
                                .size(80.dp)
                                .clip(CircleShape)
                                .background(if (isDark) Color.White.copy(alpha = 0.05f) else SurfaceLow),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.ShoppingBag,
                                contentDescription = null,
                                tint = if (isDark) Color(0xFF94A3B8) else SlateSecondary,
                                modifier = Modifier.size(48.dp)
                            )
                        }
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = Translations.get("Sem vendas neste período", lang),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isDark) Color.White else SlateSecondary,
                            textAlign = TextAlign.Center
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .clickable { onStartSale() }
                                .padding(horizontal = 12.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center
                        ) {
                            Text(
                                text = Translations.get("Registrar venda", lang),
                                color = Color(0xFF00C896),
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp
                            )
                            Spacer(modifier = Modifier.width(6.dp))
                            Icon(
                                imageVector = Icons.Default.ArrowForward,
                                contentDescription = null,
                                tint = Color(0xFF00C896),
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }
                }
            }
        } else {
            items(filteredSales) { sale ->
                SaleCard(
                    sale = sale,
                    viewModel = viewModel,
                    isAdmin = isAdmin,
                    onClick = { selectedSaleDetail = sale }
                )
            }
        }
    }

        if (selectedSaleDetail != null) {
            SaleDetailsDialog(
                sale = selectedSaleDetail!!,
                viewModel = viewModel,
                onDismiss = { selectedSaleDetail = null }
            )
        }

        if (showExportDialog) {
            val context = LocalContext.current
            com.example.ui.components.ExportSelectionDialog(
                title = "Exportar Vendas",
                lang = lang,
                onDismiss = { showExportDialog = false },
                onExportExcel = {
                    com.example.ui.utils.ExportHelper.exportSalesToExcel(context, filteredSales, selectedFilter)
                },
                onExportPdf = {
                    com.example.ui.utils.ExportHelper.exportSalesToPdf(context, filteredSales, selectedFilter)
                },
                onExportSms = {
                    com.example.ui.utils.ExportHelper.exportSalesToSms(context, filteredSales, selectedFilter)
                }
            )
        }
    }
}
