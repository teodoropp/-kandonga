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

// SCREEN 1 & 3: Products Management Screen
@Composable
fun ProductsScreen(
    viewModel: StockViewModel,
    products: List<Product>,
    allProducts: List<Product>,
    searchQuery: String,
    selectedCategory: String,
    onAddToCart: (Product) -> Unit,
    onDeleteProduct: (Product) -> Unit,
    onAddProduct: () -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val userRole by viewModel.userRole.collectAsStateWithLifecycle()
    val isAdmin = userRole == "administrador"
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)
    val totalValuation = allProducts.sumOf { it.quantity * it.sellPrice }
    val lowStockCount = allProducts.count { it.quantity <= it.minStockThreshold }

    val categories = remember(allProducts) {
        listOf("Todas") + allProducts.map { it.category }.distinct().sorted()
    }

    var selectedProductDetail by remember { mutableStateOf<Product?>(null) }
    var productToDelete by remember { mutableStateOf<Product?>(null) }

    Box(modifier = Modifier.fillMaxSize()) {

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 100.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        // Header
        item {
            val uniqueProductsCount = allProducts.size
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text(
                        text = Translations.get("Produtos", lang),
                        fontSize = 28.sp,
                        fontWeight = FontWeight.Bold,
                        color = if (isDark) Color.White else Color(0xFF1A1A1A)
                    )
                    Spacer(modifier = Modifier.height(4.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "$uniqueProductsCount " + Translations.get("itens", lang) + " · ${formatKzNoDecimals(totalValuation)}",
                            fontSize = 14.sp,
                            color = SlateSecondary,
                            fontWeight = FontWeight.Medium
                        )
                        if (lowStockCount > 0) {
                            Spacer(modifier = Modifier.width(8.dp))
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(Color(0xFFFFECEC))
                                    .padding(horizontal = 8.dp, vertical = 4.dp)
                            ) {
                                Text(
                                    text = "⚠️ $lowStockCount " + Translations.get("baixo", lang),
                                    color = Color(0xFFE53E3E),
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }
                    }
                }

                IconButton(
                    onClick = { onAddProduct() },
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF009665))
                ) {
                    Icon(
                        imageVector = Icons.Default.Add,
                        contentDescription = Translations.get("Adicionar Produto", lang),
                        tint = Color.White,
                        modifier = Modifier.size(28.dp)
                    )
                }
            }
        }

        // Barra de Pesquisa e Scanner
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { viewModel.updateSearchQuery(it) },
                    placeholder = { Text(Translations.get("Pesquisar nome ou categoria...", lang), color = Color(0xFF666666)) },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = Translations.get("Pesquisar", lang),
                            tint = Color(0xFF666666)
                        )
                    },
                    trailingIcon = {
                        if (searchQuery.isNotEmpty()) {
                            IconButton(onClick = { viewModel.updateSearchQuery("") }) {
                                Icon(
                                    imageVector = Icons.Default.Close,
                                    contentDescription = Translations.get("Limpar pesquisa", lang),
                                    tint = Color(0xFF666666)
                                )
                            }
                        }
                    },
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier
                        .weight(1f)
                        .height(56.dp)
                        .testTag("product_search_input"),
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFFF2F3FF),
                        unfocusedContainerColor = Color(0xFFF2F3FF),
                        focusedBorderColor = Color(0xFFEAEBFF),
                        unfocusedBorderColor = Color(0xFFEAEBFF),
                        focusedTextColor = Color(0xFF1A1A1A),
                        unfocusedTextColor = Color(0xFF1A1A1A)
                    ),
                    singleLine = true
                )

                Box(
                    modifier = Modifier
                        .size(56.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(0xFFE6F4EA))
                        .clickable { /* Trigger Scanner */ },
                    contentAlignment = Alignment.Center
                ) {
                    BarcodeIcon(tint = Color(0xFF009665))
                }
            }
        }

        // Status do Stock Geral
        item {
            val totalStockUnits = allProducts.sumOf { it.quantity }.toInt()
            val uniqueProductsCount = allProducts.size
            Text(
                text = "$uniqueProductsCount " + Translations.get("produto(s)", lang) + " · $totalStockUnits " + Translations.get("unidades em stock", lang),
                fontSize = 13.sp,
                color = Color(0xFF666666),
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(vertical = 2.dp)
            )
        }

        // Horizontal scrolling categories
        item {
            LazyRow(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                items(categories) { cat ->
                    val isSelected = selectedCategory == cat
                    FilterChip(
                        selected = isSelected,
                        onClick = { viewModel.selectCategory(cat) },
                        label = { Text(Translations.get(cat, lang)) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = Color(0xFF009665),
                            selectedLabelColor = Color.White
                        ),
                        shape = RoundedCornerShape(100.dp)
                    )
                }
            }
        }

        // Products Card List
        if (products.isEmpty()) {
            item {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(48.dp),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(
                            imageVector = Icons.Outlined.Inventory2,
                            contentDescription = null,
                            tint = SlateSecondary,
                            modifier = Modifier.size(56.dp)
                        )
                        Spacer(modifier = Modifier.height(16.dp))
                        Text(
                            text = Translations.get("Nenhum produto encontrado", lang),
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = AppOnBackground
                        )
                    }
                }
            }
        } else {
            items(products) { product ->
                val isOutOfStock = product.quantity <= 0.0

                Card(
                    colors = CardDefaults.cardColors(containerColor = if (isDark) Color.White.copy(alpha = 0.08f) else Color.White),
                    shape = RoundedCornerShape(16.dp),
                    border = BorderStroke(1.dp, if (isDark) Color.White.copy(alpha = 0.12f) else Color(0xFFEAEBFF)),
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(vertical = 4.dp)
                        .clickable { selectedProductDetail = product }
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(16.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        val boxBgColor = when (product.category.lowercase().trim()) {
                            "alimentação" -> if (isDark) Color(0xFF1E1B4B) else Color(0xFFF2F0FF)
                            "bebidas" -> if (isDark) Color(0xFF451A03) else Color(0xFFFFF0F0)
                            else -> if (isDark) Color(0xFF064E3B) else Color(0xFFF0FDF4)
                        }
                        val boxIconColor = when (product.category.lowercase().trim()) {
                            "alimentação" -> Color(0xFF009665)
                            "bebidas" -> Color(0xFFE53E3E)
                            else -> Color(0xFF3182CE)
                        }

                        Box(
                            modifier = Modifier
                                .size(56.dp)
                                .clip(RoundedCornerShape(16.dp))
                                .background(boxBgColor),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Outlined.Inventory2,
                                contentDescription = product.category,
                                tint = boxIconColor,
                                modifier = Modifier.size(28.dp)
                            )
                        }

                        Spacer(modifier = Modifier.width(16.dp))

                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = product.name,
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp,
                                color = if (isDark) Color.White else Color(0xFF1A1A1A)
                            )
                            Spacer(modifier = Modifier.height(2.dp))
                            Text(
                                text = "${product.category} · ${product.unit}",
                                fontSize = 13.sp,
                                color = if (isDark) Color(0xFF94A3B8) else Color(0xFF666666)
                            )
                            Spacer(modifier = Modifier.height(6.dp))

                            if (isOutOfStock) {
                                Text(
                                    text = translate("sem_stock", viewModel),
                                    fontSize = 13.sp,
                                    color = Color(0xFFE53E3E),
                                    fontWeight = FontWeight.Bold
                                )
                            } else {
                                Text(
                                    text = "${product.quantity.toInt()} " + translate("em_stock_suffix", viewModel),
                                    fontSize = 13.sp,
                                    color = Color(0xFF009665),
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }

                        Spacer(modifier = Modifier.width(16.dp))

                        Column(
                            horizontalAlignment = Alignment.End,
                            verticalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.align(Alignment.CenterVertically)
                        ) {
                            Text(
                                text = formatKzNoDecimals(product.sellPrice),
                                fontWeight = FontWeight.Bold,
                                fontSize = 16.sp,
                                color = if (isDark) Color.White else Color(0xFF1A1A1A)
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            Text(
                                text = "Custo: ${formatKzNoDecimals(product.costPrice)}",
                                fontSize = 12.sp,
                                color = if (isDark) Color(0xFF94A3B8) else Color(0xFF666666)
                            )
                            Spacer(modifier = Modifier.height(12.dp))

                            Row(
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                IconButton(
                                    onClick = { selectedProductDetail = product },
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clip(CircleShape)
                                        .background(if (isDark) Color(0xFF064E3B) else Color(0xFFE6F4EA))
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.Edit,
                                        contentDescription = "Editar",
                                        tint = Color(0xFF009665),
                                        modifier = Modifier.size(16.dp)
                                    )
                                }

                                IconButton(
                                    onClick = { productToDelete = product },
                                    modifier = Modifier
                                        .size(32.dp)
                                        .clip(CircleShape)
                                        .background(if (isDark) Color(0xFF451A03) else Color(0xFFFFF0F0))
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.Delete,
                                        contentDescription = "Apagar",
                                        tint = Color(0xFFE53E3E),
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
    }

        if (selectedProductDetail != null) {
            ProductDetailsDialog(
                product = selectedProductDetail!!,
                viewModel = viewModel,
                onDismiss = { selectedProductDetail = null },
                onConfirm = { updatedProduct ->
                    viewModel.updateProduct(updatedProduct)
                    selectedProductDetail = null
                }
            )
        }

        if (productToDelete != null) {
            AlertDialog(
                onDismissRequest = { productToDelete = null },
                title = {
                    Text(
                        text = "Eliminar Produto?",
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp
                    )
                },
                text = {
                    Text(
                        text = "Tem a certeza que deseja eliminar o produto \"${productToDelete?.name}\"? Esta ação não pode ser desfeita.",
                        fontSize = 14.sp
                    )
                },
                confirmButton = {
                    com.example.ui.components.HarmonyActionButtons(
                        confirmText = "Eliminar",
                        cancelText = "Cancelar",
                        onConfirm = {
                            productToDelete?.let { onDeleteProduct(it) }
                            productToDelete = null
                        },
                        onCancel = { productToDelete = null },
                        confirmButtonColor = Color(0xFFE53E3E),
                        modifier = Modifier.padding(top = 8.dp)
                    )
                },
                dismissButton = null
            )
        }

    }
}
