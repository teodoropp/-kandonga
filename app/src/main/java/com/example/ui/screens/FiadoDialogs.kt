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

// SCREEN 3: Register Fiado Form sheet
@Composable
fun RegisterFiadoDialog(
    viewModel: StockViewModel,
    onDismiss: () -> Unit,
    onSave: (name: String, phone: String?, amount: Double, dueDate: String, notes: String?) -> Unit
) {
    var selectedTab by remember { mutableStateOf(1) } // Default to 1 (Novo Cliente) to show the prefilled data requested!
    var clientName by remember { mutableStateOf("weza teste") }
    var clientPhone by remember { mutableStateOf("+244 9XX XXX XXX") }
    var creditLimit by remember { mutableStateOf("") } // optional
    
    var selectedCustomer by remember { mutableStateOf<CustomerSummary?>(null) }
    var customerSearchQuery by remember { mutableStateOf("") }
    var isCustomerDropdownExpanded by remember { mutableStateOf(false) }

    var manualAmount by remember { mutableStateOf("") }
    var selectedProducts by remember { mutableStateOf<List<Pair<Product, Double>>>(emptyList()) }
    var vencimento by remember { mutableStateOf("2026-08-13") }
    var nota by remember { mutableStateOf("") }

    var isError by remember { mutableStateOf(false) }
    var showProductPicker by remember { mutableStateOf(false) }

    val context = LocalContext.current
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()

    val fiadosList by viewModel.allFiados.collectAsStateWithLifecycle(emptyList())
    val customerSummaries = remember(fiadosList) {
        fiadosList.groupBy { it.clientName }
            .map { entry ->
                val name = entry.key
                val list = entry.value
                val active = list.filter { !it.isPaid }
                val outstanding = active.sumOf { it.amount - it.paidAmount }
                val phone = list.firstOrNull { it.phone != null }?.phone
                val paid = list.sumOf { it.paidAmount }
                CustomerSummary(
                    name = name,
                    phone = phone,
                    outstandingBalance = outstanding,
                    totalPaid = paid,
                    unpaidCount = active.size,
                    allFiados = list
                )
            }
    }

    val filteredCustomers = remember(customerSummaries, customerSearchQuery) {
        if (customerSearchQuery.isBlank()) {
            customerSummaries
        } else {
            customerSummaries.filter { it.name.contains(customerSearchQuery, ignoreCase = true) }
        }
    }

    val productsTotal = selectedProducts.sumOf { it.first.sellPrice * it.second }
    val totalAmount = (manualAmount.toDoubleOrNull() ?: 0.0) + productsTotal

    // Helper to update product quantities
    fun updateProductQty(product: Product, newQty: Double) {
        if (newQty <= 0.0) {
            selectedProducts = selectedProducts.filter { it.first.id != product.id }
        } else {
            selectedProducts = selectedProducts.map {
                if (it.first.id == product.id) Pair(it.first, newQty) else it
            }
        }
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = Color(0xFFF8F9FE) // Fundo geral do app solicitado
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp)
            ) {
                // Header (Symmetric & Centered layout)
                Row(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 8.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    IconButton(onClick = onDismiss) {
                        Icon(imageVector = Icons.Default.ArrowBack, contentDescription = Translations.get("Voltar", lang), tint = Color(0xFF1A1A1A))
                    }
                    
                    Text(
                        text = Translations.get("Registar Fiado", lang),
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                        color = Color(0xFF1A1A1A),
                        textAlign = TextAlign.Center,
                        modifier = Modifier.weight(1f)
                    )
                    
                    // Green rounded badge showing current total amount in the top right
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(100.dp))
                            .background(Color(0xFFE6F4EA))
                            .padding(horizontal = 12.dp, vertical = 6.dp)
                    ) {
                        Text(
                            text = formatKz(totalAmount),
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color(0xFF009665) // Verde principal
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Scrollable Form content
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .verticalScroll(rememberScrollState()),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // CARD 1: Cliente details
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.Person, contentDescription = null, tint = Color(0xFF666666), modifier = Modifier.size(20.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text("Cliente", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1A1A1A))
                            }

                            // Symmetric Toggle Tabs Side-by-Side (Both have height 52.dp & weight 1f)
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                val isTab0 = selectedTab == 0
                                Button(
                                    onClick = { selectedTab = 0 },
                                    modifier = Modifier.weight(1f).height(52.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (isTab0) Color(0xFF009665) else Color(0xFFF1F5F9),
                                        contentColor = if (isTab0) Color.White else Color(0xFF64748B)
                                    )
                                ) {
                                    Text("Cliente Existente", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                                }

                                val isTab1 = selectedTab == 1
                                Button(
                                    onClick = { selectedTab = 1 },
                                    modifier = Modifier.weight(1f).height(52.dp),
                                    shape = RoundedCornerShape(12.dp),
                                    colors = ButtonDefaults.buttonColors(
                                        containerColor = if (isTab1) Color(0xFF009665) else Color(0xFFF1F5F9),
                                        contentColor = if (isTab1) Color.White else Color(0xFF64748B)
                                    )
                                ) {
                                    Text("Novo Cliente", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                                }
                            }

                            // Content based on Active Tab
                            if (selectedTab == 0) {
                                // Tab 0: Cliente Existente
                                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    OutlinedTextField(
                                        value = customerSearchQuery,
                                        onValueChange = { 
                                            customerSearchQuery = it
                                            isCustomerDropdownExpanded = true
                                        },
                                        placeholder = { Text(selectedCustomer?.name ?: Translations.get("Selecionar cliente...", lang)) },
                                        leadingIcon = { Icon(Icons.Default.Group, null, tint = Color(0xFF666666)) },
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(12.dp),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = Color(0xFF009665),
                                            unfocusedBorderColor = OutlineVariantBorder,
                                            focusedContainerColor = Color(0xFFF8FAFC),
                                            unfocusedContainerColor = Color(0xFFF8FAFC)
                                        )
                                    )

                                    if (isCustomerDropdownExpanded || customerSearchQuery.isNotEmpty()) {
                                        Card(
                                            colors = CardDefaults.cardColors(containerColor = Color(0xFFF8FAFC)),
                                            shape = RoundedCornerShape(12.dp),
                                            modifier = Modifier.fillMaxWidth().heightIn(max = 180.dp)
                                        ) {
                                            LazyColumn(
                                                modifier = Modifier.padding(4.dp),
                                                verticalArrangement = Arrangement.spacedBy(4.dp)
                                            ) {
                                                if (filteredCustomers.isEmpty()) {
                                                    item {
                                                        Text(Translations.get("Nenhum cliente encontrado", lang), modifier = Modifier.padding(12.dp), color = Color(0xFF666666))
                                                    }
                                                } else {
                                                    items(filteredCustomers) { cust ->
                                                        Row(
                                                            modifier = Modifier
                                                                .fillMaxWidth()
                                                                .clip(RoundedCornerShape(8.dp))
                                                                .clickable {
                                                                    selectedCustomer = cust
                                                                    customerSearchQuery = ""
                                                                    isCustomerDropdownExpanded = false
                                                                }
                                                                .padding(12.dp),
                                                            verticalAlignment = Alignment.CenterVertically,
                                                            horizontalArrangement = Arrangement.SpaceBetween
                                                        ) {
                                                            Row(verticalAlignment = Alignment.CenterVertically) {
                                                                Box(
                                                                    modifier = Modifier
                                                                        .size(36.dp)
                                                                        .clip(CircleShape)
                                                                        .background(Color(0xFF009665).copy(alpha = 0.1f)),
                                                                    contentAlignment = Alignment.Center
                                                                ) {
                                                                    Text(
                                                                        text = cust.name.firstOrNull()?.uppercase() ?: "C",
                                                                        color = Color(0xFF009665),
                                                                        fontWeight = FontWeight.Bold,
                                                                        fontSize = 14.sp
                                                                    )
                                                                }
                                                                Spacer(modifier = Modifier.width(12.dp))
                                                                Text(cust.name, fontWeight = FontWeight.Bold, color = Color(0xFF1A1A1A))
                                                            }
                                                            Text(
                                                                text = formatKz(cust.outstandingBalance),
                                                                fontWeight = FontWeight.Bold,
                                                                color = if (cust.outstandingBalance > 0) Color(0xFFE53E3E) else Color(0xFF009665),
                                                                fontSize = 13.sp
                                                            )
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }

                                    selectedCustomer?.let { cust ->
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color(0xFFE6F4EA))
                                                .padding(12.dp),
                                            verticalAlignment = Alignment.CenterVertically,
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Row(verticalAlignment = Alignment.CenterVertically) {
                                                Icon(Icons.Default.Check, null, tint = Color(0xFF009665))
                                                Spacer(modifier = Modifier.width(8.dp))
                                                Text("Selecionado: ${cust.name}", fontWeight = FontWeight.Bold, color = Color(0xFF009665))
                                            }
                                            IconButton(onClick = { selectedCustomer = null }) {
                                                Icon(Icons.Default.Close, "Remover", tint = Color(0xFFE53E3E))
                                            }
                                        }
                                    }
                                }
                            } else {
                                // Tab 1: Novo Cliente
                                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                                    OutlinedTextField(
                                        value = clientName,
                                        onValueChange = { clientName = it },
                                        placeholder = { Text("Nome completo do cliente") },
                                        leadingIcon = { Icon(Icons.Default.Person, null, tint = Color(0xFF666666)) },
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(12.dp),
                                        isError = isError && clientName.isBlank(),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = Color(0xFF009665),
                                            unfocusedBorderColor = OutlineVariantBorder,
                                            focusedContainerColor = Color(0xFFF8FAFC),
                                            unfocusedContainerColor = Color(0xFFF8FAFC)
                                        )
                                    )

                                    OutlinedTextField(
                                        value = clientPhone,
                                        onValueChange = { clientPhone = it },
                                        placeholder = { Text("+244 9XX XXX XXX") },
                                        leadingIcon = { Icon(Icons.Default.Phone, null, tint = Color(0xFF666666)) },
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Phone),
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(12.dp),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = Color(0xFF009665),
                                            unfocusedBorderColor = OutlineVariantBorder,
                                            focusedContainerColor = Color(0xFFF8FAFC),
                                            unfocusedContainerColor = Color(0xFFF8FAFC)
                                        )
                                    )

                                    OutlinedTextField(
                                        value = creditLimit,
                                        onValueChange = { creditLimit = it },
                                        placeholder = { Text("Limite de Crédito opcional") },
                                        leadingIcon = { Icon(Icons.Default.CreditCard, null, tint = Color(0xFF666666)) },
                                        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                        modifier = Modifier.fillMaxWidth(),
                                        shape = RoundedCornerShape(12.dp),
                                        colors = OutlinedTextFieldDefaults.colors(
                                            focusedBorderColor = Color(0xFF009665),
                                            unfocusedBorderColor = OutlineVariantBorder,
                                            focusedContainerColor = Color(0xFFF8FAFC),
                                            unfocusedContainerColor = Color(0xFFF8FAFC)
                                        )
                                    )
                                }
                            }
                        }
                    }

                    // CARD 2: Produtos
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Default.ShoppingCart, contentDescription = null, tint = Color(0xFF666666), modifier = Modifier.size(20.dp))
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(Translations.get("Produtos", lang), fontSize = 16.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1A1A1A))
                            }

                            // Botão largo para "Adicionar Produto da Lista" com altura 52dp
                            Button(
                                onClick = { showProductPicker = true },
                                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF009665).copy(alpha = 0.1f), contentColor = Color(0xFF009665)),
                                shape = RoundedCornerShape(9999.dp),
                                modifier = Modifier.fillMaxWidth().height(52.dp)
                            ) {
                                Icon(Icons.Default.Add, null)
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(Translations.get("Adicionar Produto da Lista", lang), fontWeight = FontWeight.Bold)
                            }

                            if (selectedProducts.isNotEmpty()) {
                                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                                    selectedProducts.forEach { pair ->
                                        val prod = pair.first
                                        val qty = pair.second
                                        val abbreviatedName = if (prod.name.length > 9) prod.name.take(7) + "..." else prod.name
                                        
                                        Row(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color(0xFFF8FAFC))
                                                .padding(horizontal = 12.dp, vertical = 8.dp),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Column(modifier = Modifier.weight(1f)) {
                                                Text(abbreviatedName, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color(0xFF1A1A1A))
                                                Text(formatKz(prod.sellPrice), fontSize = 12.sp, color = Color(0xFF666666))
                                            }
                                            
                                            Row(
                                                verticalAlignment = Alignment.CenterVertically,
                                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                                            ) {
                                                // Decrement button with Roxo Claro (#F0F0FF) background
                                                IconButton(
                                                    onClick = { updateProductQty(prod, qty - 1) },
                                                    modifier = Modifier
                                                        .size(36.dp)
                                                        .clip(CircleShape)
                                                        .background(Color(0xFFF0F0FF))
                                                ) {
                                                    Icon(
                                                        imageVector = Icons.Default.Remove,
                                                        contentDescription = "Diminuir",
                                                        tint = Color(0xFF7C3AED),
                                                        modifier = Modifier.size(16.dp)
                                                    )
                                                }
                                                
                                                Text(
                                                    text = if (qty % 1.0 == 0.0) qty.toInt().toString() else qty.toString(),
                                                    fontWeight = FontWeight.Bold,
                                                    fontSize = 15.sp,
                                                    color = Color(0xFF1A1A1A)
                                                )
                                                
                                                // Increment button with Roxo Claro (#F0F0FF) background
                                                IconButton(
                                                    onClick = { updateProductQty(prod, qty + 1) },
                                                    modifier = Modifier
                                                        .size(36.dp)
                                                        .clip(CircleShape)
                                                        .background(Color(0xFFF0F0FF))
                                                ) {
                                                    Icon(
                                                        imageVector = Icons.Default.Add,
                                                        contentDescription = "Aumentar",
                                                        tint = Color(0xFF7C3AED),
                                                        modifier = Modifier.size(16.dp)
                                                    )
                                                }
                                            }
                                            
                                            Spacer(modifier = Modifier.width(12.dp))
                                            
                                            Text(
                                                text = formatKz(prod.sellPrice * qty),
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 14.sp,
                                                color = Color(0xFF1A1A1A)
                                            )
                                        }
                                    }
                                }
                            }

                            Text(
                                text = "— ou insira o valor manualmente —",
                                color = Color(0xFF666666),
                                fontSize = 12.sp,
                                modifier = Modifier.fillMaxWidth(),
                                textAlign = TextAlign.Center
                            )

                            OutlinedTextField(
                                value = manualAmount,
                                onValueChange = { manualAmount = it },
                                placeholder = { Text("Valor total em dívida") },
                                trailingIcon = { Text("Kz", fontWeight = FontWeight.Bold, color = Color(0xFF666666), modifier = Modifier.padding(end = 8.dp)) },
                                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                modifier = Modifier.fillMaxWidth(),
                                shape = RoundedCornerShape(12.dp),
                                colors = OutlinedTextFieldDefaults.colors(
                                    focusedBorderColor = Color(0xFF009665),
                                    unfocusedBorderColor = OutlineVariantBorder,
                                    focusedContainerColor = Color(0xFFF8FAFC),
                                    unfocusedContainerColor = Color(0xFFF8FAFC)
                                )
                            )
                        }
                    }

                    // Fields: Vencimento & Notas
                    OutlinedTextField(
                        value = vencimento,
                        onValueChange = { vencimento = it },
                        label = { Text("Data de Vencimento") },
                        placeholder = { Text("YYYY-MM-DD") },
                        trailingIcon = { Icon(Icons.Default.CalendarToday, null, tint = Color(0xFF666666)) },
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = Color(0xFF009665),
                            unfocusedBorderColor = OutlineVariantBorder,
                            focusedContainerColor = Color(0xFFF8FAFC),
                            unfocusedContainerColor = Color(0xFFF8FAFC)
                        )
                    )

                    OutlinedTextField(
                        value = nota,
                        onValueChange = { nota = it },
                        label = { Text("Nota / Descrição") },
                        placeholder = { Text("Observações sobre o fiado") },
                        minLines = 3,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = Color(0xFF009665),
                            unfocusedBorderColor = OutlineVariantBorder,
                            focusedContainerColor = Color(0xFFF8FAFC),
                            unfocusedContainerColor = Color(0xFFF8FAFC)
                        )
                    )

                    Spacer(modifier = Modifier.height(16.dp))
                }

                // Footer displays: Row displaying "Total" and formatted totalAmount in bold
                Row(
                    modifier = Modifier.fillMaxWidth().padding(vertical = 12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text("Total", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1A1A1A))
                    Text(formatKz(totalAmount), fontSize = 22.sp, fontWeight = FontWeight.Black, color = Color(0xFF009665))
                }

                // Footer Actions: Cancelar (outlined red) & Confirmar (solid green) with 52.dp height and weight(1f)
                Row(
                    modifier = Modifier.fillMaxWidth().padding(top = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    OutlinedButton(
                        onClick = onDismiss,
                        shape = RoundedCornerShape(9999.dp),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFFE53E3E)),
                        border = BorderStroke(1.5.dp, Color(0xFFE53E3E)),
                        modifier = Modifier
                            .weight(1f)
                            .height(52.dp)
                    ) {
                        Text(Translations.get("Cancelar", lang), fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    }
                    Button(
                        onClick = {
                            val finalClientName = if (selectedTab == 0) selectedCustomer?.name else clientName
                            if (finalClientName.isNullOrBlank() || totalAmount <= 0) {
                                isError = true
                                Toast.makeText(context, "Por favor, selecione ou insira o cliente e um valor!", Toast.LENGTH_SHORT).show()
                            } else {
                                onSave(finalClientName, if (selectedTab == 0) selectedCustomer?.phone else clientPhone.ifBlank { null }, totalAmount, vencimento, nota.ifBlank { null })
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF009665)),
                        shape = RoundedCornerShape(9999.dp),
                        modifier = Modifier
                            .weight(1f)
                            .height(52.dp)
                            .testTag("guardar_fiado_button")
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

    // Embed Product Picker Sub-Dialog inside RegisterFiadoDialog
    if (showProductPicker) {
        val productsList by viewModel.allProducts.collectAsStateWithLifecycle(emptyList())
        var searchQuery by remember { mutableStateOf("") }
        val filteredProducts = remember(productsList, searchQuery) {
            productsList.filter { it.name.contains(searchQuery, ignoreCase = true) }
        }
        var selectedProductQty by remember { mutableStateOf("1") }
        var pickingProduct by remember { mutableStateOf<Product?>(null) }

        Dialog(onDismissRequest = { showProductPicker = false }) {
            Surface(
                modifier = Modifier
                    .fillMaxWidth()
                    .wrapContentHeight()
                    .padding(16.dp),
                shape = RoundedCornerShape(16.dp),
                color = Color.White
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Text(Translations.get("Adicionar Produto", lang), fontSize = 18.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1A1A1A))
                    
                    OutlinedTextField(
                        value = searchQuery,
                        onValueChange = { searchQuery = it },
                        placeholder = { Text(Translations.get("Pesquisar produto...", lang)) },
                        leadingIcon = { Icon(Icons.Default.Search, null) },
                        modifier = Modifier.fillMaxWidth()
                    )

                    LazyColumn(
                        modifier = Modifier.height(200.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        items(filteredProducts) { prod ->
                            val isSelected = pickingProduct?.id == prod.id
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (isSelected) Color(0xFF009665).copy(alpha = 0.1f) else Color.Transparent)
                                    .clickable { pickingProduct = prod }
                                    .padding(8.dp),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column {
                                    Text(prod.name, fontWeight = FontWeight.Bold, fontSize = 14.sp, color = Color(0xFF1A1A1A))
                                    Text("Preço: ${formatKz(prod.sellPrice)}", fontSize = 12.sp, color = Color(0xFF666666))
                                }
                                if (isSelected) {
                                    Icon(Icons.Default.Check, null, tint = Color(0xFF009665))
                                }
                            }
                        }
                    }

                    if (pickingProduct != null) {
                        OutlinedTextField(
                            value = selectedProductQty,
                            onValueChange = { selectedProductQty = it },
                            label = { Text("Quantidade") },
                            keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        OutlinedButton(
                            onClick = { showProductPicker = false },
                            shape = RoundedCornerShape(9999.dp),
                            modifier = Modifier.weight(1f).height(48.dp)
                        ) {
                            Text("Cancelar", color = Color(0xFFE53E3E))
                        }
                        Button(
                            onClick = {
                                val prod = pickingProduct
                                val qty = selectedProductQty.toDoubleOrNull() ?: 1.0
                                if (prod != null) {
                                    val existing = selectedProducts.find { it.first.id == prod.id }
                                    if (existing != null) {
                                        updateProductQty(prod, existing.second + qty)
                                    } else {
                                        selectedProducts = selectedProducts + Pair(prod, qty)
                                    }
                                    showProductPicker = false
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF009665)),
                            enabled = pickingProduct != null,
                            shape = RoundedCornerShape(9999.dp),
                            modifier = Modifier.weight(1f).height(48.dp)
                        ) {
                            Text("Adicionar", color = Color.White)
                        }
                    }
                }
            }
        }
    }
}


@Composable
fun PartialPaymentDialog(
    fiado: Fiado,
    onDismiss: () -> Unit,
    onConfirm: (Double) -> Unit
) {
    var amountText by remember { mutableStateOf("") }
    var isError by remember { mutableStateOf(false) }
    val remainingBalance = fiado.amount - fiado.paidAmount

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                text = "Registrar Pagamento",
                fontWeight = FontWeight.Bold,
                fontSize = 18.sp
            )
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text(
                    text = "Cliente: ${fiado.clientName}",
                    fontSize = 14.sp,
                    color = AppOnBackground
                )
                Text(
                    text = "Dívida Original: ${formatKz(fiado.amount)}\nJá Pago: ${formatKz(fiado.paidAmount)}\nSaldo Devedor Restante: ${formatKz(remainingBalance)}",
                    fontSize = 13.sp,
                    color = SlateSecondary,
                    lineHeight = 18.sp
                )
                OutlinedTextField(
                    value = amountText,
                    onValueChange = { amountText = it },
                    label = { Text("Valor a Pagar (Kz)") },
                    placeholder = { Text("Ex: 1000") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    isError = isError,
                    singleLine = true,
                    shape = RoundedCornerShape(12.dp),
                    modifier = Modifier.fillMaxWidth()
                )
                if (isError) {
                    Text(
                        text = "Por favor, digite um valor válido menor ou igual a ${formatKz(remainingBalance)}.",
                        color = BurgundyTertiary,
                        fontSize = 11.sp
                    )
                }
            }
        },
        confirmButton = {
            com.example.ui.components.HarmonyActionButtons(
                confirmText = "Confirmar",
                cancelText = "Cancelar",
                onConfirm = {
                    val payAmount = amountText.toDoubleOrNull()
                    if (payAmount != null && payAmount > 0 && payAmount <= remainingBalance) {
                        onConfirm(payAmount)
                    } else {
                        isError = true
                    }
                },
                onCancel = onDismiss,
                confirmButtonColor = Color(0xFF059669),
                modifier = Modifier.padding(top = 8.dp)
            )
        },
        dismissButton = null
    )
}


@Composable
fun CustomerFiadoDetailDialog(
    clientName: String,
    fiados: List<Fiado>,
    viewModel: StockViewModel,
    onDismiss: () -> Unit
) {
    var selectedTab by remember { mutableStateOf("Ativas") } // "Ativas" or "Pagas"
    var showPaymentDialogForFiado by remember { mutableStateOf<Fiado?>(null) }

    val activeFiados = fiados.filter { !it.isPaid }
    val paidFiados = fiados.filter { it.isPaid }

    val totalClientOutstanding = activeFiados.sumOf { it.amount - it.paidAmount }
    val totalClientPaid = fiados.sumOf { it.paidAmount }

    val clientPhone = fiados.firstOrNull { it.phone != null }?.phone

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier
                .fillMaxSize()
                .background(Color.White)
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
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Box(
                            modifier = Modifier
                                .size(48.dp)
                                .clip(CircleShape)
                                .background(BurgundyTertiary.copy(alpha = 0.1f)),
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = Icons.Default.Person,
                                contentDescription = null,
                                tint = BurgundyTertiary,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                        Column {
                            Text(
                                text = clientName,
                                fontSize = 20.sp,
                                fontWeight = FontWeight.Bold,
                                color = AppOnBackground
                            )
                            if (clientPhone != null) {
                                Text(
                                    text = "Telefone: $clientPhone",
                                    fontSize = 12.sp,
                                    color = SlateSecondary
                                )
                            }
                        }
                    }
                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier
                            .clip(CircleShape)
                            .background(SurfaceLow)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = "Fechar",
                            tint = SlateSecondary
                        )
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Summary cards for this customer
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Card(
                        colors = CardDefaults.cardColors(containerColor = BurgundyTertiary.copy(alpha = 0.08f)),
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(text = "Total em Aberto", fontSize = 11.sp, color = BurgundyTertiary)
                            Text(text = formatKz(totalClientOutstanding), fontSize = 16.sp, fontWeight = FontWeight.Black, color = BurgundyTertiary)
                        }
                    }
                    Card(
                        colors = CardDefaults.cardColors(containerColor = EmeraldPrimary.copy(alpha = 0.08f)),
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Column(modifier = Modifier.padding(12.dp)) {
                            Text(text = "Total Pago", fontSize = 11.sp, color = EmeraldPrimary)
                            Text(text = formatKz(totalClientPaid), fontSize = 16.sp, fontWeight = FontWeight.Black, color = EmeraldPrimary)
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                // Tabs
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    FilterChip(
                        selected = selectedTab == "Ativas",
                        onClick = { selectedTab = "Ativas" },
                        label = { Text("Contas Ativas (${activeFiados.size})") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = BurgundyTertiary,
                            selectedLabelColor = Color.White
                        )
                    )
                    FilterChip(
                        selected = selectedTab == "Pagas",
                        onClick = { selectedTab = "Pagas" },
                        label = { Text("Histórico Pago (${paidFiados.size})") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = EmeraldPrimary,
                            selectedLabelColor = Color.White
                        )
                    )
                }

                Spacer(modifier = Modifier.height(12.dp))

                // List
                LazyColumn(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    if (selectedTab == "Ativas") {
                        if (activeFiados.isEmpty()) {
                            item {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(48.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                        Icon(
                                            imageVector = Icons.Default.CheckCircle,
                                            contentDescription = null,
                                            tint = EmeraldPrimary,
                                            modifier = Modifier.size(48.dp)
                                        )
                                        Spacer(modifier = Modifier.height(12.dp))
                                        Text(text = "Nenhum fiado em aberto!", fontWeight = FontWeight.Bold, color = AppOnBackground)
                                    }
                                }
                            }
                        } else {
                            items(activeFiados) { fiado ->
                                val remaining = fiado.amount - fiado.paidAmount
                                val progress = if (fiado.amount > 0) (fiado.paidAmount / fiado.amount).toFloat() else 0f

                                Card(
                                    colors = CardDefaults.cardColors(containerColor = Color.White),
                                    border = BorderStroke(1.dp, OutlineVariantBorder),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Column(modifier = Modifier.padding(16.dp)) {
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween,
                                            verticalAlignment = Alignment.CenterVertically
                                        ) {
                                            Column {
                                                Text(
                                                    text = "Criado em: ${formatDate(fiado.createdAt)}",
                                                    fontSize = 11.sp,
                                                    color = SlateSecondary
                                                )
                                                Text(
                                                    text = "Vence: ${fiado.dueDate}",
                                                    fontSize = 12.sp,
                                                    color = BurgundyTertiary,
                                                    fontWeight = FontWeight.Bold
                                                )
                                            }
                                            IconButton(
                                                onClick = { viewModel.deleteFiado(fiado) },
                                                modifier = Modifier.size(36.dp)
                                            ) {
                                                Icon(
                                                    imageVector = Icons.Outlined.Delete,
                                                    contentDescription = "Apagar",
                                                    tint = BurgundyTertiary,
                                                    modifier = Modifier.size(20.dp)
                                                )
                                            }
                                        }

                                        if (!fiado.notes.isNullOrBlank()) {
                                            Spacer(modifier = Modifier.height(6.dp))
                                            Text(
                                                text = fiado.notes,
                                                fontSize = 12.sp,
                                                color = SlateSecondary,
                                                fontWeight = FontWeight.Medium
                                            )
                                        }

                                        Spacer(modifier = Modifier.height(12.dp))

                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.SpaceBetween
                                        ) {
                                            Column {
                                                Text(text = "Valor Total", fontSize = 10.sp, color = SlateSecondary)
                                                Text(text = formatKz(fiado.amount), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = AppOnBackground)
                                            }
                                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                                Text(text = "Pago", fontSize = 10.sp, color = SlateSecondary)
                                                Text(text = formatKz(fiado.paidAmount), fontSize = 14.sp, fontWeight = FontWeight.Bold, color = EmeraldPrimary)
                                            }
                                            Column(horizontalAlignment = Alignment.End) {
                                                Text(text = "Restante", fontSize = 10.sp, color = SlateSecondary)
                                                Text(text = formatKz(remaining), fontSize = 14.sp, fontWeight = FontWeight.Black, color = BurgundyTertiary)
                                            }
                                        }

                                        Spacer(modifier = Modifier.height(12.dp))

                                        // Progress bar
                                        Box(
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .height(6.dp)
                                                .clip(CircleShape)
                                                .background(SurfaceLow)
                                        ) {
                                            Box(
                                                modifier = Modifier
                                                    .fillMaxHeight()
                                                    .fillMaxWidth(progress)
                                                    .clip(CircleShape)
                                                    .background(EmeraldPrimary)
                                            )
                                        }

                                        Spacer(modifier = Modifier.height(12.dp))

                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                                        ) {
                                            OutlinedButton(
                                                onClick = { showPaymentDialogForFiado = fiado },
                                                shape = RoundedCornerShape(8.dp),
                                                modifier = Modifier.weight(1.5f),
                                                colors = ButtonDefaults.outlinedButtonColors(contentColor = EmeraldPrimary),
                                                border = BorderStroke(1.dp, EmeraldPrimary.copy(alpha = 0.5f))
                                            ) {
                                                Text("Pagamento Parcial", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                            }
                                            Button(
                                                onClick = { viewModel.markFiadoAsPaid(fiado) },
                                                shape = RoundedCornerShape(8.dp),
                                                modifier = Modifier.weight(1f),
                                                colors = ButtonDefaults.buttonColors(containerColor = EmeraldPrimary)
                                            ) {
                                                Text("Liquidar Total", fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    } else {
                        if (paidFiados.isEmpty()) {
                            item {
                                Box(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .padding(48.dp),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(text = "Nenhum histórico de pagamentos.", color = SlateSecondary, fontSize = 13.sp)
                                }
                            }
                        } else {
                            items(paidFiados) { fiado ->
                                Card(
                                    colors = CardDefaults.cardColors(containerColor = SurfaceLow),
                                    shape = RoundedCornerShape(12.dp),
                                    modifier = Modifier.fillMaxWidth()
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
                                                text = "Liquidado em: ${formatDate(fiado.createdAt)}",
                                                fontSize = 11.sp,
                                                color = SlateSecondary
                                            )
                                            if (!fiado.notes.isNullOrBlank()) {
                                                Text(text = fiado.notes, fontSize = 13.sp, color = AppOnBackground, fontWeight = FontWeight.Medium)
                                            }
                                        }
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                            Text(
                                                text = formatKz(fiado.amount),
                                                fontWeight = FontWeight.Bold,
                                                fontSize = 15.sp,
                                                color = EmeraldPrimary
                                            )
                                            Icon(
                                                imageVector = Icons.Default.CheckCircle,
                                                contentDescription = "Pago",
                                                tint = EmeraldPrimary,
                                                modifier = Modifier.size(18.dp)
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    if (showPaymentDialogForFiado != null) {
        PartialPaymentDialog(
            fiado = showPaymentDialogForFiado!!,
            onDismiss = { showPaymentDialogForFiado = null },
            onConfirm = { amount ->
                viewModel.recordFiadoPartialPayment(showPaymentDialogForFiado!!, amount)
                showPaymentDialogForFiado = null
            }
        )
    }
}
