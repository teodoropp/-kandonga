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

// Dialog to Add a Product
@Composable
fun AddProductDialog(
    viewModel: StockViewModel,
    onDismiss: () -> Unit,
    onSave: (name: String, category: String, qty: Double, unit: String, cost: Double, sell: Double, minThreshold: Double) -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    var name by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("Alimentação") }
    var quantity by remember { mutableStateOf("") }
    var unit by remember { mutableStateOf("un") }
    var costPrice by remember { mutableStateOf("") }
    var sellPrice by remember { mutableStateOf("") }
    var minStockThreshold by remember { mutableStateOf("5") }

    var isError by remember { mutableStateOf(false) }
    var showCategorySheet by remember { mutableStateOf(false) }
    var showUnitSheet by remember { mutableStateOf(false) }
    var showScanner by remember { mutableStateOf(false) }

    val context = LocalContext.current

    val categories = listOf(
        "Alimentação", "Animais", "Bebé", "Bebidas", "Carnes", "Congelados", "Cosméticos", "Electrodomésticos", "Escritório",
        "Frutas", "Higiene Pessoal", "Lacticínios", "Legumes", "Limpeza", "Padaria", "Peixaria", "Produtos Regionais PALOP",
        "Snacks e Cantina", "Tabacaria", "Utilidades Domésticas", "Outros"
    )
    val units = listOf("UN", "un", "Kg", "kg", "g", "L", "ml", "Pacote", "pacote", "Caixa", "caixa", "Frasco", "Lata", "Saco", "Rolo", "Resma", "Maço", "Porção", "Fatia", "Chávena", "Copo", "Garrafa")

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier
                .fillMaxSize()
                .background(Color(0xFFF7F8FC))
        ) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xFFF7F8FC))
                    .statusBarsPadding()
                    .navigationBarsPadding()
            ) {
                Column(
                    modifier = Modifier
                        .fillMaxSize()
                        .padding(16.dp)
                ) {
                    // Header Row
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.weight(1f)
                        ) {
                            IconButton(
                                onClick = onDismiss,
                                modifier = Modifier
                                    .padding(end = 12.dp)
                                    .size(48.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.ArrowBack,
                                    contentDescription = Translations.get("Voltar", lang),
                                    tint = Color(0xFF1E2134),
                                    modifier = Modifier.size(28.dp)
                                )
                            }
                            Column {
                                Text(
                                    text = Translations.get("Novo Produto", lang),
                                    fontSize = 28.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    color = Color(0xFF1E2134)
                                )
                                Text(
                                    text = Translations.get("Adicionar ao estoque", lang),
                                    fontSize = 14.sp,
                                    color = Color(0xFF75799C),
                                    fontWeight = FontWeight.Medium
                                )
                            }
                        }

                        // Ler Código Button
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(20.dp))
                                .background(Color(0xFFE6F4EA))
                                .border(1.5.dp, Color(0xFF009665).copy(alpha = 0.5f), RoundedCornerShape(20.dp))
                                .clickable { showScanner = true }
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                BarcodeIcon(tint = Color(0xFF009665))
                                Spacer(modifier = Modifier.width(6.dp))
                                Text(
                                    text = Translations.get("Ler Código", lang),
                                    color = Color(0xFF009665),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp
                                )
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(16.dp))

                    // Form Fields (Scrollable)
                    Column(
                        modifier = Modifier
                            .weight(1f)
                            .verticalScroll(rememberScrollState())
                            .padding(bottom = 16.dp),
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        // Nome do Produto *
                        Column(modifier = Modifier.fillMaxWidth()) {
                            Text(
                                text = Translations.get("Nome do Produto *", lang),
                                fontWeight = FontWeight.Bold,
                                fontSize = 15.sp,
                                color = Color(0xFF5E627E)
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            OutlinedTextField(
                                value = name,
                                onValueChange = { name = it },
                                placeholder = { Text(Translations.get("Ex: Arroz Luxo 5kg", lang), color = Color(0xFF75799C), fontSize = 16.sp) },
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Outlined.Inventory2,
                                        contentDescription = Translations.get("Produto", lang),
                                        tint = Color(0xFF75799C)
                                    )
                                },
                                isError = isError && name.isBlank(),
                                shape = RoundedCornerShape(16.dp),
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(56.dp)
                                    .testTag("produto_nome_input"),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedContainerColor = Color(0xFFF1F2FC),
                                    unfocusedContainerColor = Color(0xFFF1F2FC),
                                    focusedBorderColor = if (isError && name.isBlank()) Color(0xFFBA1A1A) else Color(0xFFE2E4FA),
                                    unfocusedBorderColor = if (isError && name.isBlank()) Color(0xFFBA1A1A) else Color(0xFFE2E4FA),
                                    focusedTextColor = Color(0xFF1E2134),
                                    unfocusedTextColor = Color(0xFF1E2134),
                                    cursorColor = Color(0xFF009665)
                                ),
                                singleLine = true
                            )
                        }

                        // Categoria
                        ProductSelectorField(
                            label = Translations.get("Categoria", lang),
                            value = Translations.get(category, lang),
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Category,
                                    contentDescription = Translations.get("Categoria", lang),
                                    tint = Color(0xFF75799C)
                                )
                            },
                            onClick = { showCategorySheet = true }
                        )

                        // Prices Row
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            ProductInputField(
                                label = Translations.get("Preço de Venda (Kz) *", lang),
                                value = sellPrice,
                                onValueChange = { sellPrice = it },
                                placeholder = "0",
                                keyboardType = KeyboardType.Number,
                                modifier = Modifier.weight(1f),
                                isError = isError && sellPrice.isBlank()
                            )

                            ProductInputField(
                                label = Translations.get("Preço de Custo (Kz)", lang),
                                value = costPrice,
                                onValueChange = { costPrice = it },
                                placeholder = "0",
                                keyboardType = KeyboardType.Number,
                                modifier = Modifier.weight(1f)
                            )
                        }

                        // Stock Row
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(12.dp)
                        ) {
                            ProductInputField(
                                label = Translations.get("Stock Inicial *", lang),
                                value = quantity,
                                onValueChange = { quantity = it },
                                placeholder = "0",
                                keyboardType = KeyboardType.Number,
                                modifier = Modifier.weight(1f),
                                isError = isError && quantity.isBlank()
                            )

                            ProductInputField(
                                label = Translations.get("Stock Mínimo", lang),
                                value = minStockThreshold,
                                onValueChange = { minStockThreshold = it },
                                placeholder = "5",
                                keyboardType = KeyboardType.Number,
                                modifier = Modifier.weight(1f)
                            )
                        }

                        // Unidade de Medida
                        ProductSelectorField(
                            label = Translations.get("Unidade de Medida", lang),
                            value = Translations.get(unit, lang),
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Layers,
                                    contentDescription = Translations.get("Unidade de Medida", lang),
                                    tint = Color(0xFF75799C)
                                )
                            },
                            onClick = { showUnitSheet = true }
                        )
                    }

                    // Bottom Action Button
                    Button(
                        onClick = {
                            val qtyVal = quantity.toDoubleOrNull() ?: 0.0
                            val costVal = costPrice.toDoubleOrNull() ?: 0.0
                            val sellVal = sellPrice.toDoubleOrNull() ?: 0.0
                            val minVal = minStockThreshold.toDoubleOrNull() ?: 5.0
                            if (name.isNotBlank() && sellPrice.isNotBlank() && quantity.isNotBlank()) {
                                onSave(name, category, qtyVal, unit, costVal, sellVal, minVal)
                            } else {
                                isError = true
                                Toast.makeText(context, Translations.get("Por favor, preencha todos os campos obrigatórios (*)", lang), Toast.LENGTH_SHORT).show()
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary),
                        shape = RoundedCornerShape(9999.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                            .testTag("guardar_produto_button")
                    ) {
                        Text(
                            text = Translations.get("Salvar Produto", lang),
                            fontSize = 18.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }
                }

                // Custom bottom sheets & overlays inside Dialog Box
                
                // Categoria Bottom Sheet
                AnimatedVisibility(
                    visible = showCategorySheet,
                    enter = slideInVertically(initialOffsetY = { it }) + fadeIn(),
                    exit = slideOutVertically(targetOffsetY = { it }) + fadeOut(),
                    modifier = Modifier.align(Alignment.BottomCenter)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color.Black.copy(alpha = 0.5f))
                            .clickable { showCategorySheet = false }
                    ) {
                        Card(
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .clickable(enabled = false) {},
                            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
                            colors = CardDefaults.cardColors(containerColor = Color.White)
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 32.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .align(Alignment.CenterHorizontally)
                                        .padding(top = 12.dp, bottom = 16.dp)
                                        .width(40.dp)
                                        .height(4.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFE2E4FA))
                                )

                                Text(
                                    text = "Categoria",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF1E2134),
                                    modifier = Modifier.padding(horizontal = 24.dp, vertical = 8.dp)
                                )

                                Spacer(modifier = Modifier.height(8.dp))

                                categories.forEach { cat ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable {
                                                category = cat
                                                showCategorySheet = false
                                            }
                                            .padding(horizontal = 24.dp, vertical = 18.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = cat,
                                            fontSize = 16.sp,
                                            fontWeight = if (category == cat) FontWeight.Bold else FontWeight.Normal,
                                            color = if (category == cat) Color(0xFF1E2134) else Color(0xFF5E627E)
                                        )
                                        if (category == cat) {
                                            Icon(
                                                imageVector = Icons.Default.Check,
                                                contentDescription = "Selecionado",
                                                tint = Color(0xFF009665)
                                            )
                                        }
                                    }
                                    HorizontalDivider(
                                        modifier = Modifier.padding(horizontal = 24.dp),
                                        thickness = 1.dp,
                                        color = Color(0xFFF0F1FB)
                                    )
                                }
                            }
                        }
                    }
                }

                // Unidade de Medida Bottom Sheet
                AnimatedVisibility(
                    visible = showUnitSheet,
                    enter = slideInVertically(initialOffsetY = { it }) + fadeIn(),
                    exit = slideOutVertically(targetOffsetY = { it }) + fadeOut(),
                    modifier = Modifier.align(Alignment.BottomCenter)
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color.Black.copy(alpha = 0.5f))
                            .clickable { showUnitSheet = false }
                    ) {
                        Card(
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .clickable(enabled = false) {},
                            shape = RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp),
                            colors = CardDefaults.cardColors(containerColor = Color.White)
                        ) {
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(bottom = 32.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .align(Alignment.CenterHorizontally)
                                        .padding(top = 12.dp, bottom = 16.dp)
                                        .width(40.dp)
                                        .height(4.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFE2E4FA))
                                )

                                Text(
                                    text = "Unidade de Medida",
                                    fontSize = 24.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF1E2134),
                                    modifier = Modifier.padding(horizontal = 24.dp, vertical = 8.dp)
                                )

                                Spacer(modifier = Modifier.height(8.dp))

                                units.forEach { u ->
                                    Row(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .clickable {
                                                unit = u
                                                showUnitSheet = false
                                            }
                                            .padding(horizontal = 24.dp, vertical = 18.dp),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Text(
                                            text = u,
                                            fontSize = 16.sp,
                                            fontWeight = if (unit == u) FontWeight.Bold else FontWeight.Normal,
                                            color = if (unit == u) Color(0xFF1E2134) else Color(0xFF5E627E)
                                        )
                                        if (unit == u) {
                                            Icon(
                                                imageVector = Icons.Default.Check,
                                                contentDescription = "Selecionado",
                                                tint = Color(0xFF009665)
                                            )
                                        }
                                    }
                                    HorizontalDivider(
                                        modifier = Modifier.padding(horizontal = 24.dp),
                                        thickness = 1.dp,
                                        color = Color(0xFFF0F1FB)
                                    )
                                }
                            }
                        }
                    }
                }

                // Code Scanner Overlay
                AnimatedVisibility(
                    visible = showScanner,
                    enter = fadeIn(),
                    exit = fadeOut()
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(Color.Black.copy(alpha = 0.9f))
                            .clickable { showScanner = false },
                        contentAlignment = Alignment.Center
                    ) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(24.dp)
                                .clickable(enabled = false) {}
                        ) {
                            Text(
                                text = "Escanear Código de Barras",
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = Color.White
                            )
                            Spacer(modifier = Modifier.height(8.dp))
                            Text(
                                text = "Aponte a câmera para o código de barras do produto",
                                fontSize = 14.sp,
                                color = Color.Gray,
                                textAlign = TextAlign.Center
                            )

                            Spacer(modifier = Modifier.height(32.dp))

                            // Scanner framing animation
                            val infiniteTransition = rememberInfiniteTransition(label = "laser")
                            val laserOffset by infiniteTransition.animateFloat(
                                initialValue = 0f,
                                targetValue = 1f,
                                animationSpec = infiniteRepeatable(
                                    animation = tween(1500),
                                    repeatMode = RepeatMode.Reverse
                                ),
                                label = "laserOffset"
                            )

                            Box(
                                modifier = Modifier
                                    .size(260.dp)
                                    .border(2.dp, Color(0xFF009665), RoundedCornerShape(16.dp))
                                    .background(Color.White.copy(alpha = 0.05f)),
                                contentAlignment = Alignment.Center
                            ) {
                                // Draw mock laser line
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(2.5.dp)
                                        .offset(y = (-130.dp + 1.25.dp) + 260.dp * laserOffset)
                                        .background(Color(0xFF00FF87))
                                )
                                // Corner brackets overlay or decorative barcode bars
                                Row(
                                    modifier = Modifier.size(120.dp),
                                    horizontalArrangement = Arrangement.Center,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    val barWidths = listOf(3.dp, 6.dp, 2.dp, 4.dp, 2.dp, 6.dp, 3.dp)
                                    barWidths.forEach { w ->
                                        Box(
                                            modifier = Modifier
                                                .width(w)
                                                .fillMaxHeight(0.35f)
                                                .background(Color.White.copy(alpha = 0.6f))
                                        )
                                        Spacer(modifier = Modifier.width(3.dp))
                                    }
                                }
                            }

                            Spacer(modifier = Modifier.height(32.dp))

                            Text(
                                text = "Ou simule leituras rápidas para teste:",
                                fontSize = 13.sp,
                                color = Color.LightGray,
                                modifier = Modifier.padding(bottom = 12.dp)
                            )

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Button(
                                    onClick = {
                                        name = "Arroz Luxo 5kg"
                                        category = "Alimentação"
                                        unit = "un"
                                        costPrice = "1500"
                                        sellPrice = "2500"
                                        quantity = "50"
                                        minStockThreshold = "10"
                                        showScanner = false
                                        Toast.makeText(context, "Arroz Luxo 5kg lido com sucesso!", Toast.LENGTH_SHORT).show()
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF006C49)),
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Text("Arroz 5kg", fontSize = 12.sp)
                                }

                                Button(
                                    onClick = {
                                        name = "Coca-Cola 2L"
                                        category = "Bebidas"
                                        unit = "un"
                                        costPrice = "800"
                                        sellPrice = "1200"
                                        quantity = "100"
                                        minStockThreshold = "15"
                                        showScanner = false
                                        Toast.makeText(context, "Coca-Cola 2L lido com sucesso!", Toast.LENGTH_SHORT).show()
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF006C49)),
                                    modifier = Modifier.weight(1f),
                                    shape = RoundedCornerShape(12.dp)
                                ) {
                                    Text("Coca-Cola", fontSize = 12.sp)
                                }
                            }

                            Spacer(modifier = Modifier.height(16.dp))

                            TextButton(onClick = { showScanner = false }) {
                                Text("Cancelar", color = Color.White, fontSize = 16.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}


@Composable
fun ProductInputField(
    label: String,
    value: String,
    onValueChange: (String) -> Unit,
    placeholder: String = "",
    keyboardType: KeyboardType = KeyboardType.Text,
    isError: Boolean = false,
    modifier: Modifier = Modifier
) {
    Column(modifier = modifier) {
        Text(
            text = label,
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp,
            color = Color(0xFF5E627E)
        )
        Spacer(modifier = Modifier.height(8.dp))
        OutlinedTextField(
            value = value,
            onValueChange = onValueChange,
            placeholder = { Text(placeholder, color = Color(0xFF75799C), fontSize = 16.sp) },
            keyboardOptions = KeyboardOptions(keyboardType = keyboardType),
            shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth().height(56.dp),
            isError = isError,
            colors = OutlinedTextFieldDefaults.colors(
                focusedContainerColor = Color(0xFFF1F2FC),
                unfocusedContainerColor = Color(0xFFF1F2FC),
                focusedBorderColor = if (isError) Color(0xFFBA1A1A) else Color(0xFFE2E4FA),
                unfocusedBorderColor = if (isError) Color(0xFFBA1A1A) else Color(0xFFE2E4FA),
                focusedTextColor = Color(0xFF1E2134),
                unfocusedTextColor = Color(0xFF1E2134),
                cursorColor = Color(0xFF009665)
            ),
            singleLine = true
        )
    }
}


@Composable
fun ProductSelectorField(
    label: String,
    value: String,
    leadingIcon: @Composable (() -> Unit)?,
    onClick: () -> Unit
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = label,
            fontWeight = FontWeight.Bold,
            fontSize = 15.sp,
            color = Color(0xFF5E627E)
        )
        Spacer(modifier = Modifier.height(8.dp))
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(56.dp)
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFFF1F2FC))
                .border(1.5.dp, Color(0xFFE2E4FA), RoundedCornerShape(16.dp))
                .clickable { onClick() }
                .padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (leadingIcon != null) {
                    leadingIcon()
                    Spacer(modifier = Modifier.width(12.dp))
                }
                Text(
                    text = value,
                    fontSize = 16.sp,
                    color = Color(0xFF1E2134),
                    fontWeight = FontWeight.Bold
                )
            }
            Icon(
                imageVector = Icons.Default.KeyboardArrowDown,
                contentDescription = "Selecionar",
                tint = Color(0xFF5E627E),
                modifier = Modifier.size(24.dp)
            )
        }
    }
}


@Composable
fun ProductDetailsDialog(
    product: Product,
    viewModel: StockViewModel,
    onDismiss: () -> Unit,
    onConfirm: (Product) -> Unit
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    var name by remember { mutableStateOf(product.name) }
    var category by remember { mutableStateOf(product.category) }
    var quantity by remember { mutableStateOf(product.quantity.toString()) }
    var unit by remember { mutableStateOf(product.unit) }
    var costPrice by remember { mutableStateOf(product.costPrice.toString()) }
    var sellPrice by remember { mutableStateOf(product.sellPrice.toString()) }
    var minStockThreshold by remember { mutableStateOf(product.minStockThreshold.toString()) }

    val categories = listOf(
        "Alimentação", "Animais", "Bebé", "Bebidas", "Carnes", "Congelados", "Cosméticos", "Electrodomésticos", "Escritório",
        "Frutas", "Higiene Pessoal", "Lacticínios", "Legumes", "Limpeza", "Padaria", "Peixaria", "Produtos Regionais PALOP",
        "Snacks e Cantina", "Tabacaria", "Utilidades Domésticas", "Outros"
    )
    val units = listOf("UN", "un", "Kg", "kg", "g", "L", "ml", "Pacote", "pacote", "Caixa", "caixa", "Frasco", "Lata", "Saco", "Rolo", "Resma", "Maço", "Porção", "Fatia", "Chávena", "Copo", "Garrafa")

    var isError by remember { mutableStateOf(false) }
    val isDark = MaterialTheme.colorScheme.background == Color(0xFF121212)

    val costVal = costPrice.toDoubleOrNull() ?: 0.0
    val sellVal = sellPrice.toDoubleOrNull() ?: 0.0
    val profit = sellVal - costVal
    val marginPercentage = if (costVal > 0) (profit / costVal * 100) else 0.0
    val currentQty = quantity.toDoubleOrNull() ?: 0.0
    val threshold = minStockThreshold.toDoubleOrNull() ?: 0.0
    val isLowStock = currentQty <= threshold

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
                            text = Translations.get("Detalhes do Produto", lang),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = MaterialTheme.colorScheme.onBackground
                        )
                        Text(
                            text = Translations.get("Visualizar e editar informações", lang),
                            fontSize = 12.sp,
                            color = SlateSecondary
                        )
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(100.dp))
                            .background(if (isLowStock) Color(0xFFFCE8E6) else Color(0xFFE6F4EA))
                            .padding(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = if (isLowStock) Translations.get("Stock Baixo", lang) else Translations.get("Stock OK", lang),
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Bold,
                            color = if (isLowStock) Color(0xFFC5221F) else Color(0xFF137333)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Scrollable content
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // Big visual header card
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color(0xFF059669).copy(alpha = 0.05f)),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(56.dp)
                                    .clip(CircleShape)
                                    .background(Color(0xFF059669)),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = name.firstOrNull()?.uppercase() ?: "P",
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 24.sp
                                )
                            }
                            Spacer(modifier = Modifier.width(16.dp))
                            Column {
                                Text(
                                    text = name.ifBlank { Translations.get("Sem nome", lang) },
                                    fontSize = 18.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                                Text(
                                    text = "${Translations.get("Categoria", lang)}: ${Translations.get(category, lang)}",
                                    fontSize = 13.sp,
                                    color = SlateSecondary
                                )
                            }
                        }
                    }

                    // Core Information Grid
                    Text(Translations.get("Indicadores Principais", lang), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        // Card A: Venda
                        Card(
                            colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                            border = BorderStroke(1.dp, OutlineVariantBorder),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(Translations.get("Venda", lang), fontSize = 11.sp, color = SlateSecondary)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(formatKz(sellVal), fontSize = 15.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                            }
                        }

                        // Card B: Margem
                        Card(
                            colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                            border = BorderStroke(1.dp, OutlineVariantBorder),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(translate("margin", viewModel), fontSize = 11.sp, color = SlateSecondary)
                                Spacer(modifier = Modifier.height(4.dp))
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(
                                        text = "${marginPercentage.toInt()}%",
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (marginPercentage >= 0) Color(0xFF059669) else Color(0xFFEF4444)
                                    )
                                    Spacer(modifier = Modifier.width(4.dp))
                                    Icon(
                                        imageVector = if (marginPercentage >= 0) Icons.Default.TrendingUp else Icons.Default.TrendingDown,
                                        contentDescription = null,
                                        tint = if (marginPercentage >= 0) Color(0xFF059669) else Color(0xFFEF4444),
                                        modifier = Modifier.size(16.dp)
                                    )
                                }
                            }
                        }

                        // Card C: Stock
                        Card(
                            colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                            border = BorderStroke(1.dp, OutlineVariantBorder),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.weight(1f)
                        ) {
                            Column(modifier = Modifier.padding(12.dp)) {
                                Text(Translations.get("Stock", lang), fontSize = 11.sp, color = SlateSecondary)
                                Spacer(modifier = Modifier.height(4.dp))
                                Text(
                                    text = "$currentQty ${Translations.get(unit, lang)}",
                                    fontSize = 15.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = if (isLowStock) Color(0xFFEF4444) else MaterialTheme.colorScheme.onBackground
                                )
                            }
                        }
                    }

                    // Supplier Card
                    Text(Translations.get("Informações do Fornecedor", lang), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.LocalShipping,
                                contentDescription = null,
                                tint = Color(0xFF059669),
                                modifier = Modifier.size(24.dp)
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Column {
                                Text(Translations.get("Fornecedor Principal", lang), fontSize = 13.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                                Text(Translations.get("Distribuidor Geral / Importador Local", lang), fontSize = 11.sp, color = SlateSecondary)
                                Text("+244 923 000 000 — Luanda, AO", fontSize = 11.sp, color = SlateSecondary)
                            }
                        }
                    }

                    // Editable Fields Section
                    Text(Translations.get("Editar Cadastro", lang), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = MaterialTheme.colorScheme.onBackground)
                    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        OutlinedTextField(
                            value = name,
                            onValueChange = { name = it },
                            label = { Text(Translations.get("Nome do Produto *", lang)) },
                            placeholder = { Text(Translations.get("Nome do Produto", lang)) },
                            isError = isError && name.isBlank(),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = Color(0xFF059669),
                                unfocusedBorderColor = if (isDark) Color.White.copy(alpha = 0.15f) else OutlineVariantBorder,
                                focusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                unfocusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                focusedLabelColor = Color(0xFF059669),
                                unfocusedLabelColor = if (isDark) Color.White.copy(alpha = 0.5f) else SlateSecondary
                            )
                        )

                        Text(Translations.get("Categoria *", lang), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color(0xFF94A3B8) else SlateSecondary)
                        LazyRow(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            items(categories) { cat ->
                                FilterChip(
                                    selected = category == cat,
                                    onClick = { category = cat },
                                    label = { Text(Translations.get(cat, lang)) },
                                    colors = FilterChipDefaults.filterChipColors(
                                        selectedContainerColor = Color(0xFF059669),
                                        selectedLabelColor = Color.White,
                                        containerColor = if (isDark) Color.White.copy(alpha = 0.08f) else Color(0xFFF1F2FC),
                                        labelColor = if (isDark) Color.White.copy(alpha = 0.7f) else Color(0xFF5E627E)
                                    )
                                )
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            OutlinedTextField(
                                value = quantity,
                                onValueChange = { quantity = it },
                                label = { Text(Translations.get("Quantidade *", lang)) },
                                placeholder = { Text("0") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = Color(0xFF059669),
                                    unfocusedBorderColor = if (isDark) Color.White.copy(alpha = 0.15f) else OutlineVariantBorder,
                                    focusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                    unfocusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                    focusedLabelColor = Color(0xFF059669),
                                    unfocusedLabelColor = if (isDark) Color.White.copy(alpha = 0.5f) else SlateSecondary
                                )
                            )

                            Column(modifier = Modifier.weight(1f)) {
                                Text(Translations.get("Unidade", lang), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = if (isDark) Color(0xFF94A3B8) else SlateSecondary)
                                Spacer(modifier = Modifier.height(4.dp))
                                LazyRow(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                    items(units) { u ->
                                        FilterChip(
                                            selected = unit == u,
                                            onClick = { unit = u },
                                            label = { Text(Translations.get(u, lang)) },
                                            colors = FilterChipDefaults.filterChipColors(
                                                selectedContainerColor = Color(0xFF059669),
                                                selectedLabelColor = Color.White,
                                                containerColor = if (isDark) Color.White.copy(alpha = 0.08f) else Color(0xFFF1F2FC),
                                                labelColor = if (isDark) Color.White.copy(alpha = 0.7f) else Color(0xFF5E627E)
                                            )
                                        )
                                    }
                                }
                            }
                        }

                        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            OutlinedTextField(
                                value = costPrice,
                                onValueChange = { costPrice = it },
                                label = { Text(Translations.get("Custo (Kz) *", lang)) },
                                placeholder = { Text("0") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = Color(0xFF059669),
                                    unfocusedBorderColor = if (isDark) Color.White.copy(alpha = 0.15f) else OutlineVariantBorder,
                                    focusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                    unfocusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                    focusedLabelColor = Color(0xFF059669),
                                    unfocusedLabelColor = if (isDark) Color.White.copy(alpha = 0.5f) else SlateSecondary
                                )
                            )

                            OutlinedTextField(
                                value = sellPrice,
                                onValueChange = { sellPrice = it },
                                label = { Text(Translations.get("Venda (Kz) *", lang)) },
                                placeholder = { Text("0") },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.weight(1f),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = Color(0xFF059669),
                                    unfocusedBorderColor = if (isDark) Color.White.copy(alpha = 0.15f) else OutlineVariantBorder,
                                    focusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                    unfocusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                    focusedLabelColor = Color(0xFF059669),
                                    unfocusedLabelColor = if (isDark) Color.White.copy(alpha = 0.5f) else SlateSecondary
                                )
                            )
                        }

                        OutlinedTextField(
                            value = minStockThreshold,
                            onValueChange = { minStockThreshold = it },
                            label = { Text(Translations.get("Limite de Alerta de Stock Baixo", lang)) },
                            placeholder = { Text("5.0") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth(),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = Color(0xFF059669),
                                unfocusedBorderColor = if (isDark) Color.White.copy(alpha = 0.15f) else OutlineVariantBorder,
                                focusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                unfocusedTextColor = if (isDark) Color.White else Color(0xFF1E2134),
                                focusedLabelColor = Color(0xFF059669),
                                unfocusedLabelColor = if (isDark) Color.White.copy(alpha = 0.5f) else SlateSecondary
                            )
                        )
                    }

                    Spacer(modifier = Modifier.height(24.dp))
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
                            .height(50.dp),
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
                        onClick = {
                            val qtyVal = quantity.toDoubleOrNull() ?: product.quantity
                            val costValParsed = costPrice.toDoubleOrNull() ?: product.costPrice
                            val sellValParsed = sellPrice.toDoubleOrNull() ?: product.sellPrice
                            val minVal = minStockThreshold.toDoubleOrNull() ?: product.minStockThreshold

                            if (name.isNotBlank()) {
                                onConfirm(
                                    product.copy(
                                        name = name,
                                        category = category,
                                        quantity = qtyVal,
                                        unit = unit,
                                        costPrice = costValParsed,
                                        sellPrice = sellValParsed,
                                        minStockThreshold = minVal
                                    )
                                )
                            } else {
                                isError = true
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                        shape = RoundedCornerShape(9999.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(50.dp)
                            .testTag("detalhe_produto_confirmar")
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
}
