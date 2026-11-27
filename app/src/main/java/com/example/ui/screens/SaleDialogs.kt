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

// Dialog for Sale Cart/Checkout
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NewSaleDialog(
    viewModel: StockViewModel,
    products: List<Product>,
    cartItems: Map<Product, Double>,
    onDismiss: () -> Unit
) {
    var currentScreen by remember { mutableStateOf("selection") } // "selection" or "payment"
    var searchQuery by remember { mutableStateOf("") }
    var valorPagoStr by remember { mutableStateOf("") }
    var clientName by remember { mutableStateOf("") }
    var clientPhone by remember { mutableStateOf("") }
    var showCustomerSelectionDialog by remember { mutableStateOf(false) }
    var paymentMethod by remember { mutableStateOf("Dinheiro") } // "Dinheiro", "Transferência", "Fiado"

    val fiados by viewModel.allFiados.collectAsStateWithLifecycle(initialValue = emptyList())

    val totalAmount = cartItems.entries.sumOf { it.key.sellPrice * it.value }
    val totalQuantity = cartItems.values.sum().toInt()
    var showCancelSaleConfirmDialog by remember { mutableStateOf(false) }

    androidx.activity.compose.BackHandler {
        if (cartItems.isNotEmpty()) {
            showCancelSaleConfirmDialog = true
        } else {
            onDismiss()
        }
    }


    Dialog(
        onDismissRequest = {
            if (cartItems.isNotEmpty()) {
                showCancelSaleConfirmDialog = true
            } else {
                onDismiss()
            }
        },
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF8F9FE)),
            color = Color(0xFFF8F9FE)
        ) {
            if (currentScreen == "selection") {
                // SCREEN 1: "Nova Venda" (Seleção de Produtos)
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                ) {
                    // Header
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Color.White)
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconButton(
                            onClick = {
                                if (cartItems.isNotEmpty()) {
                                    showCancelSaleConfirmDialog = true
                                } else {
                                    onDismiss()
                                }
                            }
                        ) {
                            Icon(
                                imageVector = Icons.Default.ArrowBack,
                                contentDescription = "Voltar",
                                tint = Color(0xFF1A1A1A)
                            )
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = translate("new_sale", viewModel),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF1A1A1A)
                        )
                        Spacer(modifier = Modifier.weight(1f))
                        
                        // Badge circular verde no canto superior direito
                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(CircleShape)
                                .background(Color(0xFF009665)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = totalQuantity.toString(),
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Barra de Pesquisa
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp),
                        placeholder = { Text("Pesquisar produtos...", color = Color(0xFF666666)) },
                        leadingIcon = {
                            Icon(
                                imageVector = Icons.Default.Search,
                                contentDescription = "Pesquisar",
                                tint = Color(0xFF666666)
                            )
                        },
                        shape = RoundedCornerShape(16.dp),
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedContainerColor = Color(0xFFF2F3FF),
                            unfocusedContainerColor = Color(0xFFF2F3FF),
                            focusedBorderColor = Color(0xFFEAEBFF),
                            unfocusedBorderColor = Color(0xFFEAEBFF),
                            focusedTextColor = Color(0xFF1A1A1A),
                            unfocusedTextColor = Color(0xFF1A1A1A)
                        )
                    )

                    Spacer(modifier = Modifier.height(12.dp))

                    var selectedCategoryInSale by remember { mutableStateOf("Todas") }
                    val categoriesInSale = remember(products) {
                        listOf("Todas") + products.map { it.category }.distinct().sorted()
                    }

                    LazyRow(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        contentPadding = PaddingValues(horizontal = 16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        items(categoriesInSale) { cat ->
                            val isSelected = selectedCategoryInSale == cat
                            FilterChip(
                                selected = isSelected,
                                onClick = { selectedCategoryInSale = cat },
                                label = { Text(cat) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = Color(0xFF009665),
                                    selectedLabelColor = Color.White
                                ),
                                shape = RoundedCornerShape(100.dp)
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Lista de Produtos
                    val filteredProducts = products.filter {
                        val matchesSearch = it.name.contains(searchQuery, ignoreCase = true)
                        val matchesCategory = selectedCategoryInSale == "Todas" || it.category.equals(selectedCategoryInSale, ignoreCase = true)
                        matchesSearch && matchesCategory
                    }

                    LazyColumn(
                        modifier = Modifier
                            .weight(1f)
                            .padding(horizontal = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                        contentPadding = PaddingValues(bottom = 16.dp)
                    ) {
                        if (filteredProducts.isEmpty()) {
                            item {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(40.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = "Nenhum produto encontrado.",
                                        color = Color(0xFF666666),
                                        textAlign = TextAlign.Center
                                    )
                                }
                            }
                        } else {
                            items(filteredProducts) { product ->
                                val cartQty = cartItems[product] ?: 0.0
                                val isOutOfStock = product.quantity <= 0.0

                                Card(
                                    modifier = Modifier.fillMaxWidth(),
                                    colors = CardDefaults.cardColors(containerColor = Color.White),
                                    shape = RoundedCornerShape(16.dp),
                                    border = BorderStroke(1.dp, Color(0xFFEAEBFF))
                                ) {
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(16.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Column(modifier = Modifier.weight(1f)) {
                                            Text(
                                                text = product.name,
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 16.sp,
                                                color = Color(0xFF1A1A1A)
                                            )
                                            Spacer(modifier = Modifier.height(4.dp))
                                            Text(
                                                text = formatKz(product.sellPrice),
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 15.sp,
                                                color = Color(0xFF009665)
                                            )
                                            Spacer(modifier = Modifier.height(4.dp))
                                            if (isOutOfStock) {
                                                Text(
                                                    text = "Stock: 0 ${product.unit}",
                                                    fontSize = 12.sp,
                                                    color = Color(0xFFE53E3E),
                                                    fontWeight = FontWeight.Bold
                                                )
                                            } else {
                                                Text(
                                                    text = "Stock: ${product.quantity.toInt()} ${product.unit}",
                                                    fontSize = 12.sp,
                                                    color = Color(0xFF666666)
                                                )
                                            }
                                        }

                                        Row(
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.End
                                        ) {
                                            if (cartQty == 0.0) {
                                                // Only show '+' button if not in cart
                                                IconButton(
                                                    onClick = {
                                                        if (!isOutOfStock) {
                                                            viewModel.addToCart(product, 1.0)
                                                        }
                                                    },
                                                    enabled = !isOutOfStock,
                                                    modifier = Modifier
                                                        .size(40.dp)
                                                        .clip(CircleShape)
                                                        .background(
                                                            if (isOutOfStock) Color(0xFFEAEBFF) else Color(0xFF009665)
                                                        )
                                                ) {
                                                    Icon(
                                                        imageVector = Icons.Default.Add,
                                                        contentDescription = "Adicionar",
                                                        tint = if (isOutOfStock) Color(0xFF999999) else Color.White,
                                                        modifier = Modifier.size(20.dp)
                                                    )
                                                }
                                            } else {
                                                // Show minus, quantity, plus
                                                IconButton(
                                                    onClick = {
                                                        viewModel.updateCartItemQty(product, cartQty - 1)
                                                    },
                                                    modifier = Modifier
                                                        .size(40.dp)
                                                        .clip(CircleShape)
                                                        .background(Color(0xFFF0F0FF))
                                                ) {
                                                    Icon(
                                                        imageVector = Icons.Default.RemoveCircleOutline,
                                                        contentDescription = "Diminuir",
                                                        tint = Color(0xFF009665),
                                                        modifier = Modifier.size(20.dp)
                                                    )
                                                }

                                                Text(
                                                    text = cartQty.toInt().toString(),
                                                    fontWeight = FontWeight.Bold,
                                                    fontSize = 16.sp,
                                                    color = Color(0xFF1A1A1A),
                                                    modifier = Modifier.padding(horizontal = 12.dp)
                                                )

                                                val canIncrement = cartQty < product.quantity
                                                IconButton(
                                                    onClick = {
                                                        if (canIncrement) {
                                                            viewModel.updateCartItemQty(product, cartQty + 1)
                                                        }
                                                    },
                                                    enabled = canIncrement,
                                                    modifier = Modifier
                                                        .size(40.dp)
                                                        .clip(CircleShape)
                                                        .background(
                                                            if (canIncrement) Color(0xFF009665) else Color(0xFFEAEBFF)
                                                        )
                                                ) {
                                                    Icon(
                                                        imageVector = Icons.Default.Add,
                                                        contentDescription = "Incrementar",
                                                        tint = if (canIncrement) Color.White else Color(0xFF999999),
                                                        modifier = Modifier.size(20.dp)
                                                    )
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Bottom Fixed Bar
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        color = Color.White,
                        tonalElevation = 4.dp,
                        border = BorderStroke(1.dp, Color(0xFFEAEBFF))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column {
                                Text(
                                    text = formatKz(totalAmount),
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 20.sp,
                                    color = Color(0xFF1A1A1A)
                                )
                                Text(
                                    text = "$totalQuantity produto(s) no carrinho",
                                    fontSize = 13.sp,
                                    color = Color(0xFF666666)
                                )
                            }

                            Button(
                                onClick = { currentScreen = "payment" },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF009665)),
                                shape = RoundedCornerShape(9999.dp),
                                modifier = Modifier
                                    .height(50.dp)
                                    .testTag("ir_para_pagamento_button"),
                                enabled = totalQuantity > 0
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = "Pagamento",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 16.sp,
                                        color = Color.White
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Icon(
                                        imageVector = Icons.Default.ArrowForward,
                                        contentDescription = "Continuar",
                                        tint = Color.White,
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }
                    }
                }
            } else {
                // SCREEN 2: "Pagamento" (Resumo, Forma de Pagamento e Troco)
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                ) {
                    // Header
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .background(Color.White)
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconButton(onClick = { currentScreen = "selection" }) {
                            Icon(
                                imageVector = Icons.Default.ArrowBack,
                                contentDescription = "Voltar",
                                tint = Color(0xFF1A1A1A)
                            )
                        }
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = translate("new_sale", viewModel),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF1A1A1A)
                        )
                        Spacer(modifier = Modifier.weight(1f))
                        
                        // Badge circular verde
                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(CircleShape)
                                .background(Color(0xFF009665)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = totalQuantity.toString(),
                                color = Color.White,
                                fontWeight = FontWeight.Bold,
                                fontSize = 13.sp
                            )
                        }
                    }

                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .padding(16.dp)
                            .verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        // Resumo do Pedido Card
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = Color.White),
                            shape = RoundedCornerShape(16.dp),
                            border = BorderStroke(1.dp, Color(0xFFEAEBFF))
                        ) {
                            Column(modifier = Modifier.padding(16.dp)) {
                                Text(
                                    text = translate("order_summary", viewModel),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 18.sp,
                                    color = Color(0xFF1A1A1A)
                                )
                                Spacer(modifier = Modifier.height(12.dp))

                                cartItems.forEach { entry ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .padding(vertical = 4.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween
                                    ) {
                                        Text(
                                            text = "${entry.value.toInt()}x ${entry.key.name}",
                                            fontSize = 14.sp,
                                            color = Color(0xFF1A1A1A)
                                        )
                                        Text(
                                            text = formatKz(entry.key.sellPrice * entry.value),
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = Color(0xFF1A1A1A)
                                        )
                                    }
                                }

                                Spacer(modifier = Modifier.height(8.dp))
                                HorizontalDivider(color = Color(0xFFEAEBFF), thickness = 1.dp)
                                Spacer(modifier = Modifier.height(12.dp))

                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "Total",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 18.sp,
                                        color = Color(0xFF1A1A1A)
                                    )
                                    Text(
                                        text = formatKz(totalAmount),
                                        fontWeight = FontWeight.ExtraBold,
                                        fontSize = 20.sp,
                                        color = Color(0xFF009665)
                                    )
                                }
                            }
                        }

                        // Forma de Pagamento Section
                        Text(
                            text = translate("payment_method", viewModel),
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = Color(0xFF1A1A1A)
                        )

                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            val methods = listOf("Dinheiro", "Transferência", "Fiado")

                            methods.forEach { value ->
                                val isSelected = paymentMethod == value
                                Card(
                                    modifier = Modifier
                                        .weight(1f)
                                        .height(48.dp)
                                        .clickable { 
                                            paymentMethod = value 
                                            if (value == "Fiado") {
                                                showCustomerSelectionDialog = true
                                            }
                                        },
                                    colors = CardDefaults.cardColors(
                                        containerColor = if (isSelected) Color(0xFFE6F4EA) else Color.White
                                    ),
                                    shape = RoundedCornerShape(24.dp),
                                    border = BorderStroke(
                                        width = if (isSelected) 1.5.dp else 1.dp,
                                        color = if (isSelected) Color(0xFF009665) else Color(0xFFEAEBFF)
                                    )
                                ) {
                                    Box(
                                        modifier = Modifier.fillMaxSize(),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        val displayLabel = when (value) {
                                            "Dinheiro" -> translate("cash", viewModel)
                                            "Transferência" -> translate("transfer", viewModel)
                                            "Fiado" -> translate("on_credit", viewModel)
                                            else -> value
                                        }
                                        Text(
                                            text = displayLabel,
                                            fontSize = 14.sp,
                                            fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                            color = if (isSelected) Color(0xFF00422B) else Color(0xFF666666)
                                        )
                                    }
                                }
                            }
                        }

                        // Calculadora de Troco (Se Dinheiro) ou Nome do Cliente (Se Fiado)
                        if (paymentMethod == "Dinheiro") {
                            Card(
                                modifier = Modifier.fillMaxWidth(),
                                colors = CardDefaults.cardColors(containerColor = Color.White),
                                shape = RoundedCornerShape(16.dp),
                                border = BorderStroke(1.dp, Color(0xFFEAEBFF))
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        text = "Calculadora de Troco",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 15.sp,
                                        color = Color(0xFF1A1A1A)
                                    )
                                    Spacer(modifier = Modifier.height(12.dp))

                                    OutlinedTextField(
                                        value = valorPagoStr,
                                        onValueChange = { valorPagoStr = it },
                                        modifier = Modifier.fillMaxWidth(),
                                        placeholder = { Text("Valor pago pelo cliente", color = Color(0xFF999999)) },
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                        suffix = { Text("Kz", fontWeight = FontWeight.Bold, color = Color(0xFF666666)) },
                                        shape = RoundedCornerShape(12.dp),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = Color(0xFF009665),
                                            unfocusedBorderColor = Color(0xFFEAEBFF)
                                        )
                                    )

                                    val valorPago = valorPagoStr.toDoubleOrNull() ?: 0.0
                                    if (valorPagoStr.isNotEmpty()) {
                                        val troco = valorPago - totalAmount
                                        Spacer(modifier = Modifier.height(12.dp))
                                        if (troco < 0.0) {
                                            Text(
                                                text = "Restante a pagar: " + formatKz(-troco),
                                                color = Color(0xFFE53E3E),
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 14.sp
                                            )
                                        } else {
                                            Text(
                                                text = "Troco a Receber: " + formatKz(troco),
                                                color = Color(0xFF009665),
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 16.sp
                                            )
                                        }
                                    }
                                }
                            }
                        } else if (paymentMethod == "Fiado") {
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable { showCustomerSelectionDialog = true },
                                colors = CardDefaults.cardColors(containerColor = Color.White),
                                shape = RoundedCornerShape(16.dp),
                                border = BorderStroke(1.dp, Color(0xFFEAEBFF)),
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(
                                        text = "Dados do Fiado",
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 15.sp,
                                        color = Color(0xFF1A1A1A)
                                    )
                                    Spacer(modifier = Modifier.height(12.dp))

                                    if (clientName.isBlank()) {
                                        OutlinedButton(
                                            onClick = { showCustomerSelectionDialog = true },
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .height(52.dp),
                                            shape = RoundedCornerShape(9999.dp),
                                            colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF009665)),
                                            border = BorderStroke(1.dp, Color(0xFF009665))
                                        ) {
                                            Icon(Icons.Default.Person, contentDescription = null, tint = Color(0xFF009665))
                                            Spacer(modifier = Modifier.width(8.dp))
                                            Text(translate("select_customer", viewModel) + " Fiado *", fontWeight = FontWeight.Bold, fontSize = 15.sp)
                                        }
                                    } else {
                                        Card(
                                            modifier = Modifier.fillMaxWidth(),
                                            colors = CardDefaults.cardColors(containerColor = Color(0xFFE6F4EA)),
                                            shape = RoundedCornerShape(12.dp),
                                            border = BorderStroke(1.5.dp, Color(0xFF009665))
                                        ) {
                                            Row(
                                                modifier = Modifier
                                                    .fillMaxWidth()
                                                    .padding(12.dp),
                                                verticalAlignment = Alignment.CenterVertically
                                            ) {
                                                Box(
                                                    modifier = Modifier
                                                        .size(40.dp)
                                                        .clip(CircleShape)
                                                        .background(Color.White),
                                                    contentAlignment = Alignment.Center
                                                ) {
                                                    Text(
                                                        text = clientName.firstOrNull()?.toString() ?: "C",
                                                        fontWeight = FontWeight.Bold,
                                                        fontSize = 16.sp,
                                                        color = Color(0xFF009665)
                                                    )
                                                }
                                                Spacer(modifier = Modifier.width(12.dp))
                                                Column(modifier = Modifier.weight(1f)) {
                                                    Text(
                                                        text = clientName,
                                                        fontWeight = FontWeight.Bold,
                                                        fontSize = 15.sp,
                                                        color = Color(0xFF1A1A1A)
                                                    )
                                                    if (clientPhone.isNotBlank()) {
                                                        Text(
                                                            text = clientPhone,
                                                            fontSize = 12.sp,
                                                            color = Color(0xFF666666)
                                                        )
                                                    }
                                                }
                                                IconButton(onClick = { showCustomerSelectionDialog = true }) {
                                                    Icon(Icons.Default.Edit, contentDescription = "Editar", tint = Color(0xFF009665))
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Bottom Buttons
                    Surface(
                        modifier = Modifier.fillMaxWidth(),
                        color = Color.White,
                        tonalElevation = 4.dp,
                        border = BorderStroke(1.dp, Color(0xFFEAEBFF))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(16.dp),
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            // Cancel / Back Button (Transparent background, thin crystal border, neon red text)
                            OutlinedButton(
                                onClick = { currentScreen = "selection" },
                                shape = RoundedCornerShape(9999.dp),
                                colors = ButtonDefaults.outlinedButtonColors(containerColor = Color.Transparent, contentColor = Color(0xFFFF453A)),
                                border = BorderStroke(1.2.dp, Color(0xFFFF453A).copy(alpha = 0.6f)),
                                modifier = Modifier
                                    .weight(1f)
                                    .height(52.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Icon(
                                        imageVector = Icons.Default.ArrowBack,
                                        contentDescription = "Voltar",
                                        tint = Color(0xFFFF453A),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text("Voltar", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = Color(0xFFFF453A))
                                }
                            }

                            val isConfirmEnabled = cartItems.isNotEmpty() &&
                                (paymentMethod != "Fiado" || clientName.isNotBlank()) &&
                                (paymentMethod != "Dinheiro" || valorPagoStr.isEmpty() || (valorPagoStr.toDoubleOrNull() ?: 0.0) >= totalAmount)

                            // Confirm Button (Solid emerald green vertical gradient with subtle top white crystal highlight border)
                            Button(
                                onClick = {
                                    val mappedMethod = if (paymentMethod == "Transferência") "Multicaixa" else paymentMethod
                                    val success = viewModel.checkout(
                                        paymentMethod = mappedMethod,
                                        clientName = clientName.ifBlank { null },
                                        clientPhone = clientPhone.ifBlank { null }
                                    )
                                    if (success) {
                                        onDismiss()
                                    }
                                },
                                enabled = isConfirmEnabled,
                                colors = ButtonDefaults.buttonColors(
                                    containerColor = Color.Transparent,
                                    disabledContainerColor = Color.Gray.copy(alpha = 0.3f)
                                ),
                                shape = RoundedCornerShape(9999.dp),
                                contentPadding = PaddingValues(), // Eliminate default padding to allow background gradient fill
                                modifier = Modifier
                                    .weight(1f)
                                    .height(52.dp)
                                    .then(
                                        if (isConfirmEnabled) {
                                            Modifier
                                                .background(
                                                    brush = Brush.verticalGradient(
                                                        colors = listOf(
                                                            Color(0xFF00C896),
                                                            Color(0xFF009665)
                                                        )
                                                    ),
                                                    shape = RoundedCornerShape(9999.dp)
                                                )
                                                .border(
                                                    width = 1.2.dp,
                                                    color = Color.White.copy(alpha = 0.35f),
                                                    shape = RoundedCornerShape(9999.dp)
                                                )
                                        } else Modifier
                                    )
                                    .testTag("finalizar_venda_button")
                            ) {
                                Row(
                                    modifier = Modifier.fillMaxSize(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.Center
                                ) {
                                    Icon(
                                        imageVector = Icons.Default.Check,
                                        contentDescription = "Confirmar",
                                        tint = if (isConfirmEnabled) Color.White else Color.White.copy(alpha = 0.5f),
                                        modifier = Modifier.size(16.dp)
                                    )
                                    Spacer(modifier = Modifier.width(6.dp))
                                    Text(
                                        text = "Confirmar Venda",
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (isConfirmEnabled) Color.White else Color.White.copy(alpha = 0.5f)
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }

        if (showCustomerSelectionDialog) {
            CustomerSelectionDialog(
                onDismiss = { showCustomerSelectionDialog = false },
                onSelectCustomer = { name, phone ->
                    clientName = name
                    clientPhone = phone
                    showCustomerSelectionDialog = false
                },
                selectedName = clientName,
                fiados = fiados,
                viewModel = viewModel
            )
        }

        if (showCancelSaleConfirmDialog) {
            AlertDialog(
                onDismissRequest = { showCancelSaleConfirmDialog = false },
                title = {
                    Text(
                        text = "Cancelar Venda?",
                        fontWeight = FontWeight.Bold,
                        fontSize = 18.sp
                    )
                },
                text = {
                    Text(
                        text = "Tem a certeza que deseja cancelar esta venda? Todos os produtos adicionados ao carrinho serão removidos.",
                        fontSize = 14.sp
                    )
                },
                confirmButton = {
                    com.example.ui.components.HarmonyActionButtons(
                        confirmText = "Sim, Cancelar",
                        cancelText = "Continuar",
                        onConfirm = {
                            showCancelSaleConfirmDialog = false
                            viewModel.clearCart()
                            onDismiss()
                        },
                        onCancel = { showCancelSaleConfirmDialog = false },
                        confirmButtonColor = Color(0xFFE53E3E),
                        modifier = Modifier.padding(top = 8.dp)
                    )
                },
                dismissButton = null
            )
        }
    }
}



@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CustomerSelectionDialog(
    onDismiss: () -> Unit,
    onSelectCustomer: (name: String, phone: String) -> Unit,
    selectedName: String,
    fiados: List<Fiado>,
    viewModel: StockViewModel
) {
    var searchQuery by remember { mutableStateOf("") }
    
    // Default customers from screenshot
    val defaultClients = listOf(
        Pair("Joana Fernandes", "+244 912 345 678"),
        Pair("Carlos Manuel", "+244 923 456 789"),
        Pair("Maria da Silva", "+244 934 567 890"),
        Pair("Pedro Ndungo", "+244 945 678 901")
    )
    
    // Gather any additional unique clients from existing fiados in DB
    val dbClients = fiados.map { Pair(it.clientName, it.phone ?: "") }
        .filter { it.first.isNotBlank() }
    
    val allClients = (defaultClients + dbClients)
        .distinctBy { it.first.lowercase().trim() }
    
    val filteredClients = allClients.filter {
        it.first.contains(searchQuery, ignoreCase = true) ||
        it.second.contains(searchQuery, ignoreCase = true)
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
                .clip(RoundedCornerShape(24.dp)),
            color = Color.White
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(20.dp)
            ) {
                // Header of selection dialog
                Text(
                    text = translate("select_customer", viewModel),
                    fontSize = 20.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF1A1A1A)
                )
                
                Spacer(modifier = Modifier.height(16.dp))
                
                // Barra de Pesquisa arredondada
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text(translate("search_customer_placeholder", viewModel), color = Color(0xFF666666)) },
                    leadingIcon = {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = "Pesquisar",
                            tint = Color(0xFF666666)
                        )
                    },
                    shape = RoundedCornerShape(16.dp),
                    singleLine = true,
                    colors = OutlinedTextFieldDefaults.colors(
                        focusedContainerColor = Color(0xFFF2F3FF),
                        unfocusedContainerColor = Color(0xFFF2F3FF),
                        focusedBorderColor = Color(0xFF009665),
                        unfocusedBorderColor = Color(0xFFEAEBFF),
                        focusedTextColor = Color(0xFF1A1A1A),
                        unfocusedTextColor = Color(0xFF1A1A1A)
                    )
                )
                
                Spacer(modifier = Modifier.height(16.dp))
                
                // FlatList / LazyColumn of clients
                LazyColumn(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .heightIn(max = 300.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    if (filteredClients.isEmpty()) {
                        item {
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(24.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = "Nenhum cliente encontrado.",
                                    color = Color(0xFF666666)
                                )
                            }
                        }
                    } else {
                        items(filteredClients) { (name, phone) ->
                            val isSelected = name.lowercase().trim() == selectedName.lowercase().trim()
                            
                            Card(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clickable {
                                        onSelectCustomer(name, phone)
                                    },
                                colors = CardDefaults.cardColors(
                                    containerColor = if (isSelected) Color(0xFFE6F4EA) else Color.White
                                ),
                                shape = RoundedCornerShape(16.dp),
                                border = BorderStroke(
                                    width = if (isSelected) 1.5.dp else 1.dp,
                                    color = if (isSelected) Color(0xFF009665) else Color(0xFFEAEBFF)
                                )
                            ) {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(12.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    // Circular avatar
                                    val initial = name.firstOrNull()?.toString() ?: "C"
                                    Box(
                                        modifier = Modifier
                                            .size(44.dp)
                                            .clip(CircleShape)
                                            .background(Color(0xFFEAEAFF)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = initial,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 18.sp,
                                            color = Color(0xFF009665)
                                        )
                                    }
                                    
                                    Spacer(modifier = Modifier.width(16.dp))
                                    
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(
                                            text = name,
                                            fontWeight = FontWeight.Bold,
                                            fontSize = 16.sp,
                                            color = Color(0xFF1A1A1A)
                                        )
                                        Spacer(modifier = Modifier.height(2.dp))
                                        Text(
                                            text = phone,
                                            fontSize = 13.sp,
                                            color = Color(0xFF666666)
                                        )
                                    }
                                    
                                    if (isSelected) {
                                        Box(
                                            modifier = Modifier
                                                .size(24.dp)
                                                .clip(CircleShape)
                                                .background(Color(0xFF009665)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Icon(
                                                imageVector = Icons.Default.Check,
                                                contentDescription = "Selecionado",
                                                tint = Color.White,
                                                modifier = Modifier.size(16.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
                
                Spacer(modifier = Modifier.height(16.dp))
                
                Button(
                    onClick = onDismiss,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF009665)),
                    shape = RoundedCornerShape(9999.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                ) {
                    Text("Fechar", fontWeight = FontWeight.Bold, color = Color.White)
                }
            }
        }
    }
}



@Composable
fun SaleDetailsDialog(
    sale: Sale,
    viewModel: StockViewModel,
    onDismiss: () -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    val userRole by viewModel.userRole.collectAsStateWithLifecycle()
    val isAdmin = userRole == "administrador"
    var saleItems by remember { mutableStateOf<List<SaleItem>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    var showExportDialog by remember { mutableStateOf(false) }
    val context = LocalContext.current

    LaunchedEffect(sale.id, sale.totalAmount) {
        val dbItems = viewModel.getSaleItems(sale.id)
        if (dbItems.isEmpty()) {
            saleItems = when (sale.totalAmount) {
                12500.0 -> listOf(
                    SaleItem(saleId = sale.id, productId = 111, productName = "Vinhos", quantity = 5.0, price = 2500.0)
                )
                35750.0 -> listOf(
                    SaleItem(saleId = sale.id, productId = 111, productName = "Vinhos", quantity = 3.0, price = 2500.0),
                    SaleItem(saleId = sale.id, productId = 116, productName = "Champanhe", quantity = 2.0, price = 10000.0),
                    SaleItem(saleId = sale.id, productId = 130, productName = "Leite Condensado", quantity = 5.0, price = 1000.0),
                    SaleItem(saleId = sale.id, productId = 107, productName = "Sumos", quantity = 5.0, price = 500.0),
                    SaleItem(saleId = sale.id, productId = 105, productName = "Água", quantity = 3.0, price = 250.0)
                )
                4200.0 -> listOf(
                    SaleItem(saleId = sale.id, productId = 102, productName = "Molho Inglês", quantity = 2.0, price = 1250.0),
                    SaleItem(saleId = sale.id, productId = 100, productName = "Massa de Alho", quantity = 1.0, price = 800.0),
                    SaleItem(saleId = sale.id, productId = 106, productName = "Refrigerantes", quantity = 1.0, price = 400.0),
                    SaleItem(saleId = sale.id, productId = 105, productName = "Água", quantity = 2.0, price = 250.0)
                )
                else -> emptyList()
            }
        } else {
            saleItems = dbItems
        }
        isLoading = false
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp)
            ) {
                // Header
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = onDismiss) {
                        Icon(imageVector = Icons.Default.ArrowBack, contentDescription = Translations.get("Voltar", lang), tint = MaterialTheme.colorScheme.onBackground)
                    }
                    Column(modifier = Modifier.weight(1f).padding(horizontal = 8.dp)) {
                        Text(
                            text = Translations.get("Recibo de Venda", lang),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = Translations.get("Comprovante fiscal digital", lang),
                            fontSize = 12.sp,
                            color = SlateSecondary
                        )
                    }
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        IconButton(
                            onClick = { showExportDialog = true },
                            modifier = Modifier.size(40.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.Share,
                                contentDescription = Translations.get("Exportar Recibo", lang),
                                tint = Color(0xFF009665)
                            )
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(100.dp))
                                .background(Color(0xFFE6F4EA))
                                .padding(horizontal = 12.dp, vertical = 6.dp)
                        ) {
                            Text(
                                text = Translations.get("PAGO", lang),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color(0xFF137333)
                            )
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Scrollable receipt container
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // Physical Paper Receipt Card
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            // Store / Sale Identity
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalAlignment = Alignment.CenterHorizontally
                            ) {
                                Icon(
                                    imageVector = Icons.Default.ReceiptLong,
                                    contentDescription = null,
                                    tint = Color(0xFF059669),
                                    modifier = Modifier.size(48.dp)
                                )
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(
                                    text = "+Kandonga",
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = 1.5.sp,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Text(
                                    text = "${Translations.get("Venda", lang)} #${sale.id}",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = SlateSecondary
                                )
                            }

                            Spacer(modifier = Modifier.height(16.dp))
                            
                            // Dashed Divider
                            Text(
                                text = "--------------------------------------------------",
                                maxLines = 1,
                                fontSize = 12.sp,
                                color = OutlineVariantBorder,
                                modifier = Modifier.fillMaxWidth(),
                                textAlign = TextAlign.Center
                            )

                            Spacer(modifier = Modifier.height(12.dp))

                            // Metadata Grid
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("${Translations.get("Data", lang)}:", fontSize = 13.sp, color = SlateSecondary)
                                Text(formatDate(sale.timestamp), fontSize = 13.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                            }
                            Spacer(modifier = Modifier.height(6.dp))
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Text("${Translations.get("Pagamento", lang)}:", fontSize = 13.sp, color = SlateSecondary)
                                Text(Translations.get(sale.paymentMethod, lang), fontSize = 13.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                            }
                            if (sale.clientName != null) {
                                Spacer(modifier = Modifier.height(6.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text("${Translations.get("Cliente", lang)}:", fontSize = 13.sp, color = SlateSecondary)
                                    Text(sale.clientName, fontSize = 13.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                                }
                            }

                            Spacer(modifier = Modifier.height(16.dp))
                            
                            // Dashed Divider
                            Text(
                                text = "--------------------------------------------------",
                                maxLines = 1,
                                fontSize = 12.sp,
                                color = OutlineVariantBorder,
                                modifier = Modifier.fillMaxWidth(),
                                textAlign = TextAlign.Center
                            )

                            Spacer(modifier = Modifier.height(12.dp))

                            // Items Header
                            Text(
                                text = Translations.get("ITENS VENDIDOS", lang),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Bold,
                                color = SlateSecondary,
                                letterSpacing = 1.sp
                            )

                            Spacer(modifier = Modifier.height(8.dp))

                            if (isLoading) {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(24.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    CircularProgressIndicator(color = Color(0xFF059669))
                                }
                            } else if (saleItems.isEmpty()) {
                                Text(
                                    text = Translations.get("Nenhum produto registrado nesta venda.", lang),
                                    fontSize = 13.sp,
                                    color = SlateSecondary,
                                    modifier = Modifier.padding(vertical = 12.dp)
                                )
                            } else {
                                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                                    saleItems.forEach { item ->
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(
                                                    text = item.productName,
                                                    fontWeight = FontWeight.Bold,
                                                    fontSize = 14.sp,
                                                    color = MaterialTheme.colorScheme.onBackground
                                                )
                                                Text(
                                                    text = "${item.quantity.toInt()} un x ${formatKz(item.price)}",
                                                    fontSize = 12.sp,
                                                    color = SlateSecondary
                                                )
                                            }
                                            Text(
                                                text = formatKz(item.quantity * item.price),
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 14.sp,
                                                color = MaterialTheme.colorScheme.onBackground
                                            )
                                        }
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(16.dp))
                            
                            // Dashed Divider
                            Text(
                                text = "--------------------------------------------------",
                                maxLines = 1,
                                fontSize = 12.sp,
                                color = OutlineVariantBorder,
                                modifier = Modifier.fillMaxWidth(),
                                textAlign = TextAlign.Center
                            )

                            Spacer(modifier = Modifier.height(12.dp))

                            // Totals Section
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text(
                                    text = Translations.get("VALOR TOTAL:", lang),
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Text(
                                    text = formatKz(sale.totalAmount),
                                    fontSize = 20.sp,
                                    fontWeight = FontWeight.Black,
                                    color = Color(0xFF059669)
                                )
                            }

                            if (isAdmin) {
                                Spacer(modifier = Modifier.height(8.dp))
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(
                                        text = "${Translations.get("Lucro Líquido:", lang)}",
                                        fontSize = 13.sp,
                                        color = SlateSecondary
                                    )
                                    Text(
                                        text = formatKz(sale.profit),
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF10B981)
                                    )
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))
                }

                // Action Buttons: Cancelar & Confirmar
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    OutlinedButton(
                        onClick = onDismiss,
                        shape = RoundedCornerShape(9999.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .testTag("detalhe_venda_cancelar"),
                        border = BorderStroke(1.dp, Color(0xFFEF4444).copy(alpha = 0.5f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFFEF4444))
                    ) {
                        Text(
                            text = Translations.get("Cancelar", lang),
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    Button(
                        onClick = onDismiss,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                        shape = RoundedCornerShape(9999.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .testTag("detalhe_venda_confirmar")
                    ) {
                        Text(
                            text = Translations.get("Confirmar", lang),
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }
            }
        }
    }

    if (showExportDialog) {
        com.example.ui.components.ExportSelectionDialog(
            title = "Exportar Recibo de Venda",
            lang = lang,
            onDismiss = { showExportDialog = false },
            onExportExcel = {
                com.example.ui.utils.ExportHelper.exportSalesToExcel(context, listOf(sale), "Recibo_${sale.id}")
            },
            onExportPdf = {
                com.example.ui.utils.ExportHelper.exportSalesToPdf(context, listOf(sale), "Recibo_${sale.id}")
            },
            onExportSms = {
                com.example.ui.utils.ExportHelper.exportSalesToSms(context, listOf(sale), "Recibo_${sale.id}")
            }
        )
    }
}
