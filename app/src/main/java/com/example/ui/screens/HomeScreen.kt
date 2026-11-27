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

// SCREEN 1: Dashboard (Início)
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    viewModel: StockViewModel,
    products: List<Product>,
    sales: List<Sale>,
    fiados: List<Fiado>,
    supplierList: List<Supplier>,
    scrollState: LazyListState = rememberLazyListState(),
    onAddSale: () -> Unit,
    onAddProduct: () -> Unit,
    onAddFiado: () -> Unit,
    onNavigateToProducts: () -> Unit,
    onNavigateToSales: () -> Unit,
    onNavigateToReports: () -> Unit,
    onNavigateToSuppliers: () -> Unit,
    onProfileClick: () -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val lowStockItems = products.filter { it.quantity > 0.0 && it.quantity <= it.minStockThreshold }
    val todaySales = sales.filter { 
        val cal = Calendar.getInstance()
        val todayStr = "${cal.get(Calendar.YEAR)}-${cal.get(Calendar.MONTH)}-${cal.get(Calendar.DAY_OF_MONTH)}"
        val saleCal = Calendar.getInstance().apply { timeInMillis = it.timestamp }
        val saleStr = "${saleCal.get(Calendar.YEAR)}-${saleCal.get(Calendar.MONTH)}-${saleCal.get(Calendar.DAY_OF_MONTH)}"
        todayStr == saleStr
    }
    
    val totalRevenueToday = todaySales.sumOf { it.totalAmount }
    val dailyGoal by viewModel.dailySalesGoal.collectAsStateWithLifecycle()
    val userRole by viewModel.userRole.collectAsStateWithLifecycle()
    val isAdmin = userRole == "administrador"

    LazyColumn(
        state = scrollState,
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 100.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Automated horizontal BannerCarousel component
        item {
            BannerCarousel()
            Spacer(modifier = Modifier.height(16.dp))
        }

        // Critical Alerts Section
        val overdueFiadosCount = fiados.filter { isFiadoOverdue(it) }.size
        
        if (overdueFiadosCount > 0) {
            item {
                Column(
                    modifier = Modifier.fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = BurgundyTertiary.copy(alpha = 0.05f)),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, BurgundyTertiary.copy(alpha = 0.15f)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .clickable { onNavigateToReports() }
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(36.dp)
                                    .clip(CircleShape)
                                    .background(BurgundyTertiary.copy(alpha = 0.1f)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.EventBusy,
                                    contentDescription = null,
                                    tint = BurgundyTertiary,
                                    modifier = Modifier.size(18.dp)
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = Translations.get("Créditos/Fiados Vencidos", lang),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 13.sp,
                                    color = AppOnBackground
                                )
                                Text(
                                    text = "$overdueFiadosCount " + Translations.get("fiados com data de vencimento ultrapassada.", lang),
                                    fontSize = 12.sp,
                                    color = SlateSecondary
                                )
                            }
                            Icon(
                                imageVector = Icons.Default.ChevronRight,
                                contentDescription = null,
                                tint = SlateSecondary,
                                modifier = Modifier.size(16.dp)
                            )
                        }
                    }
                }
            }
        }

        // Receita de Hoje & Daily KPIs Card
        item {
            val progressFraction = if (dailyGoal > 0.0) (totalRevenueToday / dailyGoal).coerceIn(0.0, 1.0).toFloat() else 0.0f
            val percentage = if (totalRevenueToday >= dailyGoal) 100 else ((totalRevenueToday / dailyGoal) * 100).toInt()
            val isPositive = progressFraction >= 0.5f

            val cardBgColor = if (isPositive) Color(0xFFECFDF5) else Color(0xFFFFFDF0)
            val cardBorderColor = if (isPositive) Color(0xFF10B981).copy(alpha = 0.3f) else Color(0xFFFBBF24).copy(alpha = 0.4f)
            val cardTitleColor = if (isPositive) Color(0xFF065F46) else Color(0xFF92400E)
            val highlightColor = if (isPositive) EmeraldPrimary else Color(0xFFD97706)
            val barBgColor = if (isPositive) Color(0xFFD1FAE5) else Color(0xFFFEF3C7)

            Card(
                colors = CardDefaults.cardColors(containerColor = cardBgColor),
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.dp, cardBorderColor),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = Translations.get("Resultados de Hoje", lang),
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = cardTitleColor
                        )

                        // Status Badge
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(100.dp))
                                .background(if (isPositive) Color(0xFFD1FAE5) else Color(0xFFFEF3C7))
                                .padding(horizontal = 8.dp, vertical = 2.dp)
                        ) {
                            Text(
                                text = Translations.get(if (isPositive) "Positivo" else "Baixo", lang),
                                fontSize = 10.sp,
                                fontWeight = FontWeight.Bold,
                                color = if (isPositive) Color(0xFF065F46) else Color(0xFFB45309)
                            )
                        }
                    }

                    // 3-Column KPI Grid
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        // Col 1: Receita
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = Translations.get("Receita", lang), fontSize = 11.sp, color = SlateSecondary)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = formatKz(totalRevenueToday),
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Black,
                                color = highlightColor
                            )
                        }

                        // Col 2: Lucro Estimado
                        Column(modifier = Modifier.weight(1.2f), horizontalAlignment = Alignment.CenterHorizontally) {
                            Text(text = Translations.get("Lucro Est.", lang), fontSize = 11.sp, color = SlateSecondary)
                            Spacer(modifier = Modifier.height(2.dp))
                            val totalProfitToday = todaySales.sumOf { it.profit }
                            Text(
                                text = if (isAdmin) formatKz(totalProfitToday) else Translations.get("Restrito", lang),
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Black,
                                color = if (isAdmin) AppOnBackground else SlateSecondary
                            )
                        }

                        // Col 3: Vendas Concluídas
                        Column(modifier = Modifier.weight(0.8f), horizontalAlignment = Alignment.End) {
                            Text(text = Translations.get("Vendas", lang), fontSize = 11.sp, color = SlateSecondary)
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${todaySales.size}",
                                fontSize = 14.sp,
                                fontWeight = FontWeight.Black,
                                color = AppOnBackground
                            )
                        }
                    }

                    Divider(color = cardBorderColor.copy(alpha = 0.5f), thickness = 0.5.dp)

                    // Daily Goal progress
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column {
                            Text(
                                text = Translations.get("Meta Diária", lang),
                                fontSize = 11.sp,
                                color = SlateSecondary
                            )
                            Text(
                                text = formatKz(dailyGoal),
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppOnBackground
                            )
                        }
                        Text(
                            text = "$percentage%",
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Black,
                            color = highlightColor
                        )
                    }

                    // Sleek Progress Bar
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(8.dp)
                            .clip(CircleShape)
                            .background(barBgColor.copy(alpha = 0.5f))
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxHeight()
                                .fillMaxWidth(progressFraction)
                                .clip(CircleShape)
                                .background(highlightColor)
                        )
                    }
                }
            }
        }

        // Acções Rápidas (Quick Actions)
        item {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Text(
                    text = translate("quick_actions", viewModel),
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = AppOnBackground,
                    modifier = Modifier.padding(horizontal = 4.dp)
                )
                
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    // Button 1: Adicionar Venda (bg-primary, white text)
                    Card(
                        colors = CardDefaults.cardColors(containerColor = EmeraldPrimary),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(110.dp)
                            .clickable { onAddSale() }
                            .testTag("action_add_sale")
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.ShoppingCart,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(28.dp)
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = translate("quick_add_sale", viewModel),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                                textAlign = TextAlign.Center,
                                lineHeight = 14.sp
                            )
                        }
                    }
                    
                    // Button 2: Adicionar Produto (bg-primary-fixed-dim/container-like, dark text)
                    Card(
                        colors = CardDefaults.cardColors(containerColor = EmeraldPrimaryContainer),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(110.dp)
                            .clickable { onAddProduct() }
                            .testTag("action_add_product")
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.AddBox,
                                contentDescription = null,
                                tint = OnEmeraldPrimary,
                                modifier = Modifier.size(28.dp)
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = translate("quick_add_product", viewModel),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = OnEmeraldPrimary,
                                textAlign = TextAlign.Center,
                                lineHeight = 14.sp
                            )
                        }
                    }
                    
                    // Button 3: Adicionar Fiado (bg-secondary-container, dark text)
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF4D4D4D)),
                        shape = RoundedCornerShape(12.dp),
                        border = BorderStroke(1.dp, Color.White.copy(alpha = 0.15f)),
                        modifier = Modifier
                            .weight(1f)
                            .height(110.dp)
                            .clickable { onAddFiado() }
                            .testTag("action_add_fiado")
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxSize()
                                .padding(12.dp),
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.PersonAdd,
                                contentDescription = null,
                                tint = Color.White,
                                modifier = Modifier.size(28.dp)
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = translate("quick_add_loan", viewModel),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White,
                                textAlign = TextAlign.Center,
                                lineHeight = 14.sp
                            )
                        }
                    }
                }
            }
        }



        // Inventário (Bento Grid)
        item {
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(16.dp),
                border = BorderStroke(1.dp, OutlineVariantBorder),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp)
                ) {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            text = Translations.get("Inventário", lang),
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = AppOnBackground
                        )
                        TextButton(
                            onClick = { onNavigateToProducts() },
                            contentPadding = PaddingValues(0.dp),
                            modifier = Modifier.height(24.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(
                                    text = Translations.get("Ver tudo", lang),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = EmeraldPrimary
                                )
                                Icon(
                                    imageVector = Icons.Default.ArrowForward,
                                    contentDescription = null,
                                    tint = EmeraldPrimary,
                                    modifier = Modifier.size(14.dp)
                                )
                            }
                        }
                    }
                    
                    Spacer(modifier = Modifier.height(12.dp))
                    
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        // Box 1: Produtos
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(SurfaceLow)
                                .padding(vertical = 16.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                  Text(
                                    text = "${products.size}",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Black,
                                    color = AppOnBackground
                                )
                                Text(
                                    text = Translations.get("Produtos", lang),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = SlateSecondary
                                )
                            }
                        }
                        
                        // Box 2: Stock Baixo
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(BurgundyTertiary.copy(alpha = 0.08f))
                                .padding(vertical = 16.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "${lowStockItems.size}",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Black,
                                    color = BurgundyTertiary
                                )
                                Text(
                                    text = Translations.get("Stock Baixo", lang),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = BurgundyTertiary
                                )
                            }
                        }
                        
                        // Box 3: Sem Stock
                        val outOfStockItems = products.filter { it.quantity == 0.0 }
                        Box(
                            modifier = Modifier
                                .weight(1f)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color.Red.copy(alpha = 0.05f))
                                .padding(vertical = 16.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(
                                    text = "${outOfStockItems.size}",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color.Red
                                )
                                Text(
                                    text = Translations.get("Sem Stock", lang),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = Color.Red
                                )
                            }
                        }
                    }
                }
            }
        }

        // Vendas Recentes & Fiados Pendentes
        item {
            Column(
                modifier = Modifier.fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.Bottom
                ) {
                    Text(
                        text = Translations.get("Vendas Recentes", lang),
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = AppOnBackground,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    )
                    TextButton(
                        onClick = { onNavigateToSales() },
                        contentPadding = PaddingValues(0.dp),
                        modifier = Modifier.height(24.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Text(
                                text = Translations.get("Ver tudo", lang),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = EmeraldPrimary
                            )
                            Icon(
                                imageVector = Icons.Default.ArrowForward,
                                contentDescription = null,
                                tint = EmeraldPrimary,
                                modifier = Modifier.size(14.dp)
                            )
                        }
                    }
                }
                
                Card(
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, OutlineVariantBorder),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column {
                        if (sales.isEmpty()) {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(24.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = Translations.get("Nenhuma venda recente registrada.", lang),
                                    fontSize = 13.sp,
                                    color = SlateSecondary,
                                    textAlign = TextAlign.Center
                                )
                            }
                        } else {
                            sales.sortedByDescending { it.timestamp }.take(2).forEach { sale ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable { onNavigateToSales() }
                                        .padding(16.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                                    ) {
                                        // Icon based on payment method
                                        val (icon, iconBg, iconColor) = when (sale.paymentMethod) {
                                            "Dinheiro" -> Triple(Icons.Outlined.ShoppingBag, EmeraldPrimary.copy(alpha = 0.15f), EmeraldPrimary)
                                            else -> Triple(Icons.Outlined.Contactless, SurfaceLow, SlateSecondary)
                                        }
                                        
                                        Box(
                                            modifier = Modifier
                                                .size(40.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(iconBg),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = icon,
                                                contentDescription = null,
                                                tint = iconColor,
                                                modifier = Modifier.size(20.dp)
                                            )
                                        }
                                        
                                        Column {
                                            Text(
                                                text = Translations.get("Venda efetuada", lang),
                                                fontSize = 14.sp,
                                                fontWeight = FontWeight.Bold,
                                                color = AppOnBackground
                                            )
                                            Text(
                                                text = "${Translations.get(sale.paymentMethod, lang)} · ${formatDate(sale.timestamp)}",
                                                fontSize = 12.sp,
                                                color = SlateSecondary
                                            )
                                        }
                                    }
                                    
                                    Column(
                                        horizontalAlignment = Alignment.End
                                    ) {
                                        Text(
                                            text = formatKz(sale.totalAmount),
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Black,
                                            color = AppOnBackground
                                        )
                                        Text(
                                            text = "+${formatKz(sale.profit)}",
                                            fontSize = 12.sp,
                                            fontWeight = FontWeight.Bold,
                                            color = EmeraldPrimary
                                        )
                                    }
                                }
                                
                                Divider(color = OutlineVariantBorder, thickness = 0.5.dp)
                            }
                        }
                        
                        // Fiados Pendentes summary item
                        val pendingFiados = fiados.filter { !it.isPaid }
                        val pendingFiadosAmount = pendingFiados.sumOf { it.amount }
                        val pendingFiadosClients = pendingFiados.map { it.clientName }.distinct().size
                        
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onNavigateToReports() }
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(40.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(BurgundyTertiary.copy(alpha = 0.1f)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Outlined.Group,
                                        contentDescription = null,
                                        tint = BurgundyTertiary,
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                                
                                Column {
                                    Text(
                                        text = Translations.get("Fiados Pendentes", lang),
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = AppOnBackground
                                    )
                                    Text(
                                        text = "$pendingFiadosClients " + Translations.get("clientes", lang) + " · " + formatKz(pendingFiadosAmount) + " " + Translations.get("a receber", lang),
                                        fontSize = 12.sp,
                                        color = SlateSecondary
                                    )
                                }
                            }
                            
                            Icon(
                                imageVector = Icons.Default.ChevronRight,
                                contentDescription = "Ver fiados",
                                tint = SlateSecondary,
                                modifier = Modifier.size(20.dp)
                            )
                        }

                        Divider(color = OutlineVariantBorder, thickness = 0.5.dp)

                        // Fornecedores summary item (Adicionado na pagina inicial depois de Fiados)
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { onNavigateToSuppliers() }
                                .padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(40.dp)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0xFFEDE7F6)), // Light elegant purple
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Outlined.LocalShipping,
                                        contentDescription = null,
                                        tint = Color(0xFF5E35B1), // Deep purple tint
                                        modifier = Modifier.size(20.dp)
                                    )
                                }
                                
                                Column {
                                    Text(
                                        text = Translations.get("Fornecedores Cadastrados", lang),
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = AppOnBackground
                                    )
                                    Text(
                                        text = "${supplierList.size} " + Translations.get("fornecedores registados", lang),
                                        fontSize = 12.sp,
                                        color = SlateSecondary
                                    )
                                }
                            }
                            
                            Icon(
                                imageVector = Icons.Default.ChevronRight,
                                contentDescription = "Ver fornecedores",
                                tint = SlateSecondary,
                                modifier = Modifier.size(20.dp)
                            )
                        }
                    }
                }
            }
        }
    }
}
