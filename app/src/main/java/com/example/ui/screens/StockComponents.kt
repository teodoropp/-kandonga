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
fun GlobalHeader(
    viewModel: StockViewModel,
    fiados: List<Fiado>,
    products: List<Product>,
    isOnlineMode: Boolean,
    onOnlineModeChange: (Boolean) -> Unit,
    onProfileClick: () -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    
    val greetingKey = remember {
        val hour = java.util.Calendar.getInstance().get(java.util.Calendar.HOUR_OF_DAY)
        when {
            hour < 12 -> "greeting_morning"
            hour < 18 -> "greeting_afternoon"
            else -> "greeting_evening"
        }
    }
    val greetingText = Translations.get(greetingKey, lang)
    val appTitle = Translations.get("app_title", lang)
    
    val lowStockItems = products.filter { it.quantity > 0.0 && it.quantity <= it.minStockThreshold }
    val activeAlertsCount = lowStockItems.size + fiados.filter { isFiadoOverdue(it) }.size

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .statusBarsPadding()
            .padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 8.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = appTitle,
                    fontSize = 22.sp,
                    fontWeight = FontWeight.Black,
                    color = if (isDark) Color.White else AppOnBackground
                )
                Text(
                    text = greetingText,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Medium,
                    color = if (isDark) Color.White.copy(alpha = 0.7f) else SlateSecondary
                )
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(if (isDark) Color.White.copy(alpha = 0.08f) else SurfaceLow)
                        .clickable { /* Notifications click action */ },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Notifications,
                        contentDescription = "Notificações",
                        tint = if (activeAlertsCount > 0) BurgundyTertiary else (if (isDark) Color.White else EmeraldPrimary),
                        modifier = Modifier.size(24.dp)
                    )
                    if (activeAlertsCount > 0) {
                        Box(
                            modifier = Modifier
                                .size(8.dp)
                                .clip(CircleShape)
                                .background(BurgundyTertiary)
                                .align(Alignment.TopEnd)
                                .offset(x = (-2).dp, y = 2.dp)
                        )
                    }
                }
                
                AsyncImage(
                    model = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=120",
                    contentDescription = "Foto de perfil",
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .border(1.5.dp, if (isDark) Color.White.copy(alpha = 0.3f) else EmeraldPrimary.copy(alpha = 0.15f), CircleShape)
                        .clickable { onProfileClick() },
                    contentScale = ContentScale.Crop,
                    error = rememberVectorPainter(image = Icons.Default.Person),
                    placeholder = rememberVectorPainter(image = Icons.Default.Person)
                )
            }
        }
        
        Spacer(modifier = Modifier.height(10.dp))
        
        val statusTextKey = if (isOnlineMode) "online_status" else "offline_status"
        val statusText = Translations.get(statusTextKey, lang)
        val pillBgColor = if (isOnlineMode) EmeraldPrimary.copy(alpha = 0.08f) else BurgundyTertiary.copy(alpha = 0.08f)
        val pillBorderColor = if (isOnlineMode) EmeraldPrimary.copy(alpha = 0.2f) else BurgundyTertiary.copy(alpha = 0.2f)
        val pillTextColor = if (isOnlineMode) EmeraldPrimary else BurgundyTertiary
        val pillDotColor = if (isOnlineMode) EmeraldPrimary else BurgundyTertiary

        Card(
            colors = CardDefaults.cardColors(containerColor = pillBgColor),
            shape = RoundedCornerShape(100.dp),
            border = BorderStroke(1.dp, pillBorderColor),
            modifier = Modifier
                .fillMaxWidth()
                .clickable { onOnlineModeChange(!isOnlineMode) }
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.Center,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Box(
                    modifier = Modifier
                        .size(8.dp)
                        .clip(CircleShape)
                        .background(pillDotColor)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = statusText,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = pillTextColor,
                    letterSpacing = 0.3.sp
                )
            }
        }
    }
}


// Bottom Navigation Bar with centered spacer for FAB
@Composable
fun BottomNavigationBar(
    currentTab: String,
    onTabSelected: (String) -> Unit,
    viewModel: StockViewModel
) {
    val tabs = listOf(
        TabItem("Início", Icons.Outlined.Home, Icons.Filled.Home),
        TabItem("Vendas", Icons.Outlined.ShoppingCart, Icons.Filled.ShoppingCart),
        null, // Spacer for floating action button
        TabItem("Produtos", Icons.Outlined.Inventory2, Icons.Filled.Inventory2),
        TabItem("Relatórios", Icons.Outlined.BarChart, Icons.Filled.BarChart)
    )

    Surface(
        color = MaterialTheme.colorScheme.surface,
        tonalElevation = 8.dp,
        border = BorderStroke(1.dp, OutlineVariantBorder),
        modifier = Modifier
            .fillMaxWidth()
            .windowInsetsPadding(WindowInsets.navigationBars)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(64.dp)
                .padding(horizontal = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceAround
        ) {
            tabs.forEach { tab ->
                if (tab == null) {
                    Spacer(modifier = Modifier.width(64.dp))
                } else {
                    val isSelected = currentTab == tab.name
                    val icon = if (isSelected) tab.selectedIcon else tab.unselectedIcon
                    val tint = if (isSelected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.onSurface.copy(alpha = 0.6f)

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .clickable(
                                onClick = { onTabSelected(tab.name) },
                                indication = null,
                                interactionSource = remember { MutableInteractionSource() }
                            )
                            .padding(vertical = 4.dp)
                            .testTag("nav_tab_${tab.name.lowercase()}"),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = tab.name,
                            tint = tint,
                            modifier = Modifier.size(24.dp)
                        )
                        Spacer(modifier = Modifier.height(2.dp))
                        val key = when (tab.name) {
                            "Início" -> "home"
                            "Vendas" -> "sales"
                            "Produtos" -> "products"
                            "Relatórios" -> "reports"
                            else -> tab.name.lowercase()
                        }
                        Text(
                            text = translate(key, viewModel),
                            fontSize = 11.sp,
                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Normal,
                            color = tint,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                }
            }
        }
    }
}


data class TabItem(val name: String, val unselectedIcon: ImageVector, val selectedIcon: ImageVector)


// SCREEN 2: Quick Actions Overlay
@Composable
fun QuickActionsOverlay(
    onDismiss: () -> Unit,
    onActionClick: (String) -> Unit
) {
    // Backdrop shadow with on-background at 40% opacity (0x66131B2E) and dismiss trigger
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0x66131B2E))
            .clickable(
                onClick = onDismiss,
                indication = null,
                interactionSource = remember { MutableInteractionSource() }
            )
    ) {
        Column(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .widthIn(max = 440.dp)
                .fillMaxWidth()
                .padding(bottom = 120.dp, start = 24.dp, end = 24.dp)
                .clickable(enabled = false) {}, // Consume clicks on content area
            verticalArrangement = Arrangement.spacedBy(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            // Action 1: Registrar Fiado
            ActionOverlayCard(
                title = "Registrar Fiado",
                subtitle = "Controle de contas a receber",
                icon = Icons.Outlined.PersonAdd,
                cardBgColor = Color.White,
                circleBgColor = Color(0xFFFFDAD7), // tertiary-fixed
                iconColor = Color(0xFF842225), // on-tertiary-fixed-variant
                titleColor = AppOnBackground,
                subtitleColor = SlateSecondary,
                border = BorderStroke(1.dp, OutlineVariantBorder),
                onClick = { onActionClick("Fiado") }
            )

            // Action 2: Adicionar Produto
            ActionOverlayCard(
                title = "Adicionar Produto",
                subtitle = "Cadastro rápido de estoque",
                icon = Icons.Outlined.AddBox,
                cardBgColor = Color.White,
                circleBgColor = Color(0xFFD5E3FD), // secondary-fixed
                iconColor = Color(0xFF3A485C), // on-secondary-fixed-variant
                titleColor = AppOnBackground,
                subtitleColor = SlateSecondary,
                border = BorderStroke(1.dp, OutlineVariantBorder),
                onClick = { onActionClick("Produto") }
            )

            // Action 3: Nova Venda (Primary action)
            ActionOverlayCard(
                title = "Nova Venda",
                subtitle = "Iniciar checkout agora",
                icon = Icons.Outlined.ShoppingCart,
                cardBgColor = EmeraldPrimaryContainer,
                circleBgColor = Color(0xFF00422B), // on-primary-container
                iconColor = Color(0xFF6FFBBE), // primary-fixed
                titleColor = Color.White,
                subtitleColor = Color(0xFF00422B).copy(alpha = 0.8f),
                border = BorderStroke(1.dp, Color(0xFF6FFBBE)), // primary-fixed border
                onClick = { onActionClick("Venda") }
            )
        }
    }
}


@Composable
fun ActionOverlayCard(
    title: String,
    subtitle: String,
    icon: ImageVector,
    cardBgColor: Color,
    circleBgColor: Color,
    iconColor: Color,
    titleColor: Color,
    subtitleColor: Color,
    border: BorderStroke? = null,
    onClick: () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(
            containerColor = cardBgColor
        ),
        shape = RoundedCornerShape(100.dp), // Full rounded card like the prototype
        border = border,
        modifier = Modifier
            .fillMaxWidth()
            .height(84.dp)
            .clickable { onClick() }
            .testTag("action_card_${title.lowercase().replace(" ", "_")}"),
        elevation = CardDefaults.cardElevation(defaultElevation = 8.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.Start
        ) {
            Box(
                modifier = Modifier
                    .size(56.dp)
                    .clip(CircleShape)
                    .background(circleBgColor),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = iconColor,
                    modifier = Modifier.size(28.dp)
                )
            }
            Spacer(modifier = Modifier.width(16.dp))
            Column {
                Text(
                    text = title,
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = titleColor
                )
                Text(
                    text = subtitle,
                    fontSize = 12.sp,
                    color = subtitleColor
                )
            }
        }
    }
}


@Composable
fun MetricCard(
    value: String,
    label: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    iconColor: Color,
    testTag: String
) {
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    val bgColors = if (isDark) Color(0xFF1E293B) else Color.White
    val borderColor = if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)
    
    Card(
        colors = CardDefaults.cardColors(containerColor = bgColors),
        shape = RoundedCornerShape(24.dp), // HarmonyOS 6 Squircle softness
        border = BorderStroke(1.dp, borderColor),
        modifier = Modifier
            .width(145.dp) // Slightly wider for high legibility
            .height(120.dp)
            .testTag(testTag),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text(
                    text = label,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (isDark) Color(0xFFE2E8F0) else Color(0xFF515F74),
                    letterSpacing = 0.2.sp
                )
                
                // Redesigned volumetric 3D-like icon with dual gradient layer and bright border glow
                Box(
                    modifier = Modifier
                        .size(34.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(
                            Brush.verticalGradient(
                                colors = listOf(
                                    iconColor.copy(alpha = 0.35f),
                                    iconColor.copy(alpha = 0.08f)
                                )
                            )
                        )
                        .border(
                            width = 1.dp,
                            color = if (isDark) Color.White.copy(alpha = 0.25f) else iconColor.copy(alpha = 0.3f),
                            shape = RoundedCornerShape(10.dp)
                        ),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = iconColor,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }
            
            Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                AnimatedContent(
                    targetState = value,
                    transitionSpec = {
                        (fadeIn(animationSpec = tween(220)) + slideInVertically(animationSpec = tween(220)) { it / 2 })
                            .togetherWith(fadeOut(animationSpec = tween(220)) + slideOutVertically(animationSpec = tween(220)) { -it / 2 })
                    },
                    label = "MetricValueAnimation"
                ) { targetValue ->
                    Text(
                        text = targetValue,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isDark) Color.White else Color(0xFF131B2E),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
            }
        }
    }
}


@Composable
fun SaleCard(
    sale: Sale,
    viewModel: StockViewModel,
    isAdmin: Boolean,
    onClick: () -> Unit
) {
    val allSaleItems by viewModel.allSaleItems.collectAsStateWithLifecycle()
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val saleItems = remember(allSaleItems, sale.id) {
        allSaleItems.filter { it.saleId == sale.id }
    }
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)

    val itemsSummary = remember(saleItems, sale.totalAmount) {
        if (saleItems.isEmpty()) {
            when (sale.totalAmount) {
                12500.0 -> "5x Vinhos"
                35750.0 -> "3x Vinhos, 2x Champanhe, 5x Leite Condensado, 5x Sumos, 3x Água"
                4200.0 -> "2x Molho Inglês, 1x Massa de Alho, 1x Refrigerantes, 2x Água"
                else -> "Venda Geral"
            }
        } else {
            saleItems.joinToString(", ") { item ->
                val qtyStr = if (item.quantity % 1.0 == 0.0) {
                    item.quantity.toInt().toString()
                } else {
                    item.quantity.toString()
                }
                "${qtyStr}x ${item.productName}"
            }
        }
    }

    val bgColors = if (isDark) Color(0xFF1E293B) else Color.White
    val borderColor = if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)

    Card(
        colors = CardDefaults.cardColors(containerColor = bgColors),
        shape = RoundedCornerShape(24.dp), // HarmonyOS 6 Squircle Softness
        border = BorderStroke(1.dp, borderColor),
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // High quality visual glass icon container for sale items
            Box(
                modifier = Modifier
                    .size(52.dp)
                    .clip(RoundedCornerShape(16.dp))
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(
                                Color(0xFF00C896).copy(alpha = 0.25f),
                                Color(0xFF00C896).copy(alpha = 0.05f)
                            )
                        )
                    )
                    .border(
                        width = 1.dp,
                        color = if (isDark) Color.White.copy(alpha = 0.25f) else Color(0xFF00C896).copy(alpha = 0.3f),
                        shape = RoundedCornerShape(16.dp)
                    ),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Outlined.ShoppingBag,
                    contentDescription = null,
                    tint = Color(0xFF00C896), // Premium emerald neon green
                    modifier = Modifier.size(24.dp)
                )
            }

            // Central details column
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = itemsSummary,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp,
                    color = if (isDark) Color.White else AppOnBackground,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis
                )

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    // Payment Method Badge Pill
                    val isFiado = sale.paymentMethod == "Fiado"
                    val isDinheiro = sale.paymentMethod == "Dinheiro"
                    val bgBadgeColor = when {
                        isFiado -> Color(0x26FF453A) // Ruby red transparent
                        isDinheiro -> Color(0x2600C896) // Emerald green transparent
                        else -> Color(0x26BF5AF2) // Amethyst purple transparent
                    }
                    val textBadgeColor = when {
                        isFiado -> Color(0xFFFF453A)
                        isDinheiro -> Color(0xFF00C896)
                        else -> Color(0xFFBF5AF2)
                    }

                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(100.dp))
                            .background(bgBadgeColor)
                            .padding(horizontal = 10.dp, vertical = 2.dp)
                    ) {
                        Text(
                            text = Translations.get(sale.paymentMethod, lang),
                            color = textBadgeColor,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    // Client Name
                    Text(
                        text = sale.clientName ?: Translations.get("Consumidor Geral", lang),
                        fontSize = 13.sp,
                        color = if (isDark) Color(0xFF94A3B8) else SlateSecondary,
                        fontWeight = FontWeight.SemiBold,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                // Date
                val sdf = remember { SimpleDateFormat("dd/MM/yyyy", Locale.getDefault()) }
                val dateStr = remember(sale.timestamp) { sdf.format(Date(sale.timestamp)) }
                Text(
                    text = dateStr,
                    fontSize = 11.sp,
                    color = if (isDark) Color(0xFF64748B) else SlateSecondary
                )
            }

            // Right side amounts column
            Column(
                horizontalAlignment = Alignment.End,
                verticalArrangement = Arrangement.spacedBy(2.dp)
            ) {
                Text(
                    text = formatKzNoDecimals(sale.totalAmount),
                    fontWeight = FontWeight.Black,
                    fontSize = 16.sp,
                    color = if (isDark) Color.White else AppOnBackground
                )
                if (isAdmin) {
                    Text(
                        text = "+${formatKzNoDecimals(sale.profit)}",
                        fontWeight = FontWeight.Bold,
                        fontSize = 13.sp,
                        color = Color(0xFF00C896) // premium neon green
                    )
                }
            }
        }
    }
}


@Composable
fun FiadoMetricCard(
    containerColor: Color,
    borderColor: Color,
    icon: ImageVector,
    iconColor: Color,
    valueText: String,
    labelText: String
) {
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    Card(
        colors = CardDefaults.cardColors(
            containerColor = if (isDark) Color(0xFF1E293B) else Color.White
        ),
        border = BorderStroke(
            1.dp,
            if (isDark) Color(0xFF334155) else Color(0xFFE2E8F0)
        ),
        shape = RoundedCornerShape(20.dp),
        modifier = Modifier
            .width(115.dp)
            .height(115.dp)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(14.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Box(
                modifier = Modifier
                    .size(32.dp)
                    .clip(CircleShape)
                    .background(iconColor.copy(alpha = 0.15f)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = iconColor,
                    modifier = Modifier.size(18.dp)
                )
            }
            Column {
                AnimatedContent(
                    targetState = valueText,
                    transitionSpec = {
                        (fadeIn(animationSpec = tween(220)) + slideInVertically(animationSpec = tween(220)) { it / 2 })
                            .togetherWith(fadeOut(animationSpec = tween(220)) + slideOutVertically(animationSpec = tween(220)) { -it / 2 })
                    },
                    label = "FiadoMetricValueAnimation"
                ) { targetValue ->
                    Text(
                        text = targetValue,
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Black,
                        color = if (isDark) Color.White else Color(0xFF1E293B),
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = labelText,
                    fontSize = 11.sp,
                    fontWeight = FontWeight.Bold,
                    color = if (isDark) Color(0xFF94A3B8) else SlateSecondary,
                    lineHeight = 14.sp
                )
            }
        }
    }
}


// Helper data class for Carousel Items - high-fidelity photorealistic IA specials
data class SpecialsCarouselItem(
    val title: String,
    val subtitle: String,
    val imageResId: Int,
    val buttonText: String,
    val badgeText: String
)


// Automated horizontal BannerCarousel component using HorizontalPager (paging/snap behavior)
@Composable
fun BannerCarousel() {
    val items = remember {
        listOf(
            SpecialsCarouselItem(
                title = "Frescos de Angola",
                subtitle = "Mangas, abacates e limões frescos colhidos no dia sob luz natural.",
                imageResId = R.drawable.img_frescos_angola_1784264165300,
                buttonText = "Comprar Agora ➔",
                badgeText = "Patrocinado"
            ),
            SpecialsCarouselItem(
                title = "Mercearia Premium",
                subtitle = "Seleção exclusiva de grãos, massas e azeites finos na prateleira.",
                imageResId = R.drawable.img_mercearia_premium_1784264176635,
                buttonText = "Saber Mais ➔",
                badgeText = "Especiais do Dia"
            ),
            SpecialsCarouselItem(
                title = "Pagamentos por TPA",
                subtitle = "Aproxime o seu smartphone e pague por Multicaixa Express de forma segura.",
                imageResId = R.drawable.img_pagamentos_tecnologia_1784264187463,
                buttonText = "Saber Mais ➔",
                badgeText = "Tecnologia"
            )
        )
    }

    val pagerState = rememberPagerState(pageCount = { items.size })

    // Auto-rotate every 5 seconds
    LaunchedEffect(pagerState) {
        while (true) {
            delay(5000)
            if (items.isNotEmpty()) {
                val nextPage = (pagerState.currentPage + 1) % items.size
                pagerState.animateScrollToPage(nextPage)
            }
        }
    }

    val context = LocalContext.current

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .testTag("banner_carousel"),
        verticalArrangement = Arrangement.spacedBy(10.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        HorizontalPager(
            state = pagerState,
            modifier = Modifier.fillMaxWidth(),
            userScrollEnabled = true,
            contentPadding = PaddingValues(horizontal = 16.dp),
            pageSpacing = 12.dp
        ) { page ->
            val item = items[page]
            Card(
                colors = CardDefaults.cardColors(containerColor = Color.Transparent),
                shape = RoundedCornerShape(24.dp), // Generous rounded corners matching reference
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(1.6f) // Strict aspect ratio for perfect dimensioning
            ) {
                Box(
                    modifier = Modifier.fillMaxSize()
                ) {
                    // Ultra-realistic background image
                    Image(
                        painter = painterResource(id = item.imageResId),
                        contentDescription = item.title,
                        modifier = Modifier.fillMaxSize(),
                        contentScale = ContentScale.Crop
                    )

                    // Readability gradient overlay from 40% to 100% of height
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(
                                Brush.verticalGradient(
                                    colorStops = arrayOf(
                                        0.4f to Color.Transparent,
                                        1.0f to Color.Black.copy(alpha = 0.85f)
                                    )
                                )
                            )
                    )

                    // Content details on top of gradient overlay
                    Column(
                        modifier = Modifier
                            .fillMaxSize()
                            .padding(16.dp),
                        verticalArrangement = Arrangement.Bottom
                    ) {
                        // Title and subtitle positioned at bottom-left
                        Column(
                            verticalArrangement = Arrangement.spacedBy(4.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                text = item.title,
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                            Text(
                                text = item.subtitle,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Medium,
                                color = Color.White.copy(alpha = 0.85f),
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis
                            )
                        }

                        Spacer(modifier = Modifier.height(12.dp))

                        // Bottom Actions Row (Left: Quick Button, Right: Discrete Support Tag)
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Symmetrical Action Button (código limpo, translucido, borda fina)
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(100.dp))
                                    .background(Color.White.copy(alpha = 0.25f))
                                    .border(1.dp, Color.White.copy(alpha = 0.5f), RoundedCornerShape(100.dp))
                                    .clickable {
                                        Toast.makeText(context, "${item.title}: Detalhes em breve!", Toast.LENGTH_SHORT).show()
                                    }
                                    .padding(horizontal = 16.dp, vertical = 8.dp)
                            ) {
                                Text(
                                    text = item.buttonText,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 13.sp,
                                    color = Color.White
                                )
                            }

                            // Discrete aligned support tag at bottom right
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(100.dp))
                                    .background(Color.Black.copy(alpha = 0.4f))
                                    .padding(horizontal = 10.dp, vertical = 4.dp)
                            ) {
                                Text(
                                    text = item.badgeText,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color.White.copy(alpha = 0.85f)
                                )
                            }
                        }
                    }
                }
            }
        }

        // Modern dynamic pagination indicator (selected dot expands horizontally and turns green #009665)
        Row(
            modifier = Modifier.align(Alignment.CenterHorizontally),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            items.forEachIndexed { idx, _ ->
                val isSelected = idx == pagerState.currentPage
                Box(
                    modifier = Modifier
                        .size(if (isSelected) 18.dp else 6.dp, 6.dp)
                        .clip(CircleShape)
                        .background(if (isSelected) Color(0xFF009665) else OutlineVariantBorder.copy(alpha = 0.6f))
                )
            }
        }
    }
}


@Composable
fun PinKeyButton(digit: String, onClick: () -> Unit) {
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    Box(
        modifier = Modifier
            .size(72.dp)
            .clip(CircleShape)
            .background(if (isDark) Color.White.copy(alpha = 0.08f) else SurfaceLow)
            .clickable(onClick = onClick)
            .testTag("pin_key_$digit"),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = digit,
            fontSize = 24.sp,
            fontWeight = FontWeight.Bold,
            color = if (isDark) Color.White else AppOnBackground
        )
    }
}


@Composable
fun SupplierCard(
    supplier: Supplier,
    onDelete: () -> Unit,
    lang: String = "pt"
) {
    val context = androidx.compose.ui.platform.LocalContext.current

    // Pastel backgrounds & specific icons for categories
    val (logoBg, logoText, logoIcon) = remember(supplier.category) {
        when (supplier.category) {
            "Alimentação" -> Triple(Color(0xFFE6F4EA), Color(0xFF137333), "🌾")
            "Bebidas" -> Triple(Color(0xFFE8F0FE), Color(0xFF1A73E8), "🥤")
            else -> Triple(Color(0xFFF3E8FF), Color(0xFF7C3AED), "📦")
        }
    }

    Card(
        modifier = Modifier
            .fillMaxWidth(),
        shape = RoundedCornerShape(20.dp),
        border = BorderStroke(1.dp, Color.Black.copy(alpha = 0.05f)),
        colors = CardDefaults.cardColors(containerColor = Color.White)
    ) {
        Column(
            modifier = Modifier
                .padding(20.dp)
                .fillMaxWidth(),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Header Row: Logo + Info + Delete button
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.Top
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier.weight(1f)
                ) {
                    // Logo box
                    Box(
                        modifier = Modifier
                            .size(56.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(logoBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(text = logoIcon, fontSize = 28.sp)
                    }

                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = supplier.name,
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF1C1C1E)
                        )

                        // Category Badge
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(logoBg)
                                .padding(horizontal = 8.dp, vertical = 4.dp)
                        ) {
                            Text(
                                text = Translations.get(supplier.category, lang),
                                fontSize = 11.sp,
                                fontWeight = FontWeight.Bold,
                                color = logoText
                            )
                        }
                    }
                }

                IconButton(
                    onClick = onDelete,
                    modifier = Modifier.size(24.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Delete,
                        contentDescription = Translations.get("Remover Fornecedor", lang),
                        tint = Color(0xFFFF453A),
                        modifier = Modifier.size(18.dp)
                    )
                }
            }

            // Description
            Text(
                text = supplier.description,
                fontSize = 14.sp,
                color = Color(0xFF515F74),
                lineHeight = 20.sp
            )

            // Info Details Section (Address, Phone, Hours)
            Column(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                // Address Row
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Place,
                        contentDescription = null,
                        tint = SlateSecondary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = supplier.address,
                        fontSize = 14.sp,
                        color = Color(0xFF1C1C1E)
                    )
                }

                // Phone Row
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Phone,
                        contentDescription = null,
                        tint = SlateSecondary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = supplier.phone,
                        fontSize = 14.sp,
                        color = Color(0xFF1C1C1E)
                    )
                }

                // Hours Row
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.Schedule,
                        contentDescription = null,
                        tint = SlateSecondary,
                        modifier = Modifier.size(16.dp)
                    )
                    Text(
                        text = supplier.workingHours,
                        fontSize = 14.sp,
                        color = Color(0xFF1C1C1E)
                    )
                }
            }

            // Call to Action Button: "Entrar em Contacto"
            Button(
                onClick = {
                    val intent = android.content.Intent(
                        android.content.Intent.ACTION_DIAL,
                        android.net.Uri.parse("tel:${supplier.phone}")
                    )
                    context.startActivity(intent)
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp),
                shape = RoundedCornerShape(9999.dp),
                colors = ButtonDefaults.buttonColors(
                    containerColor = Color(0xFF006C49) // matches EmeraldPrimary
                )
            ) {
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(
                        imageVector = Icons.Default.Chat,
                        contentDescription = null,
                        tint = Color.White,
                        modifier = Modifier.size(18.dp)
                    )
                    Text(
                        text = Translations.get("Entrar em Contacto", lang),
                        fontSize = 15.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color.White
                    )
                }
            }
        }
    }
}


@Composable
fun PrivacySectionCard(
    icon: ImageVector,
    iconBg: Color,
    iconTint: Color,
    title: String,
    content: String
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, OutlineVariantBorder),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(10.dp))
                        .background(iconBg),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = iconTint,
                        modifier = Modifier.size(20.dp)
                    )
                }
                Text(
                    text = title,
                    fontSize = 14.sp,
                    fontWeight = FontWeight.Bold,
                    color = MaterialTheme.colorScheme.onBackground
                )
            }
            Text(
                text = content,
                fontSize = 13.sp,
                color = SlateSecondary,
                lineHeight = 18.sp
            )
        }
    }
}


@Composable
fun SupportContactCard(
    icon: ImageVector,
    iconBg: Color,
    iconTint: Color,
    channelName: String,
    primaryValue: String,
    description: String,
    actionLabel: String,
    actionColor: Color,
    onActionClick: () -> Unit,
    onCopyClick: () -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        border = BorderStroke(1.dp, OutlineVariantBorder),
        shape = RoundedCornerShape(16.dp),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    Box(
                        modifier = Modifier
                            .size(42.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(iconBg),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(
                            imageVector = icon,
                            contentDescription = null,
                            tint = iconTint,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                    Column {
                        Text(
                            text = channelName,
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = primaryValue,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = actionColor
                        )
                    }
                }

                // Copy icon button
                IconButton(
                    onClick = onCopyClick,
                    modifier = Modifier.size(36.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.ContentCopy,
                        contentDescription = "Copiar",
                        tint = SlateSecondary,
                        modifier = Modifier.size(18.dp)
                    )
                }
            }

            Text(
                text = description,
                fontSize = 12.sp,
                color = SlateSecondary,
                lineHeight = 16.sp
            )

            Button(
                onClick = onActionClick,
                shape = RoundedCornerShape(12.dp),
                colors = ButtonDefaults.buttonColors(containerColor = actionColor),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(44.dp)
            ) {
                Icon(
                    imageVector = icon,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = actionLabel,
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
            }
        }
    }
}

