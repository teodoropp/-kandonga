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

fun getInitialSuppliers(): List<Supplier> {
    return listOf(
        Supplier(
            id = 1,
            name = "Agro Kwanza Lda",
            category = "Alimentos",
            description = "Cereais, leguminosas e farinhas a granel para retalho.",
            address = "Estrada de Catete, Km 25, Luanda",
            phone = "+244 912 100 201",
            workingHours = "Seg–Sáb · 07h00–17h00"
        ),
        Supplier(
            id = 2,
            name = "Distribuidora Cuca",
            category = "Bebidas",
            description = "Distribuidora oficial de bebidas frescas, sumos, águas e cervejas para o seu negócio.",
            address = "Via Expressa, Km 12, Luanda",
            phone = "+244 912 333 444",
            workingHours = "Seg–Sáb · 08h00–18h00"
        ),
        Supplier(
            id = 3,
            name = "AngoAlimentos Lda",
            category = "Alimentos",
            description = "Produtos alimentares básicos de alta qualidade para comércio geral.",
            address = "Bairro Palanca, Luanda",
            phone = "+244 923 111 222",
            workingHours = "Seg–Sáb · 08h00–16h00"
        ),
        Supplier(
            id = 4,
            name = "Peixaria do Porto",
            category = "Outros",
            description = "Peixe fresco de qualidade e mariscos congelados de várias espécies.",
            address = "Porto de Pesca, Cacuaco, Luanda",
            phone = "+244 931 555 666",
            workingHours = "Ter–Sáb · 05h00–14h00"
        ),

        // --- 1. Bebidas (6) ---
        Supplier(
            id = 5,
            name = "Cervejas & Cia",
            category = "Bebidas",
            description = "Cervejas nacionais e importadas, refrigerantes e águas em fardos para revenda.",
            address = "Viana Park, Armazém 14, Luanda",
            phone = "+244 924 101 001",
            workingHours = "Seg–Sáb · 08h00–18h00"
        ),
        Supplier(
            id = 6,
            name = "Distribuidora Gelada",
            category = "Bebidas",
            description = "Bebidas geladas, energéticos e sucos naturais com entrega rápida no comércio.",
            address = "Rua Direita do Gamek, Luanda",
            phone = "+244 924 101 002",
            workingHours = "Seg–Dom · 07h30–19h00"
        ),
        Supplier(
            id = 7,
            name = "Vinhedos do Vale",
            category = "Bebidas",
            description = "Seleção de vinhos finos, espumantes e licores artesanais para garrafeiras.",
            address = "Talatona Corporate Center, Bloco C, Luanda",
            phone = "+244 924 101 003",
            workingHours = "Seg–Sex · 09h00–18h00"
        ),
        Supplier(
            id = 8,
            name = "Adega Central",
            category = "Bebidas",
            description = "Vinhos de mesa, destilados e bebidas espirituosas para restaurantes e minimercados.",
            address = "Avenida Deolinda Rodrigues, Maianga, Luanda",
            phone = "+244 924 101 004",
            workingHours = "Seg–Sáb · 08h30–18h30"
        ),
        Supplier(
            id = 9,
            name = "Bebidas Primavera",
            category = "Bebidas",
            description = "Águas minerais com e sem gás, néctares de fruta e chás prontos para consumo.",
            address = "Morro Bento, Zona Comercial, Luanda",
            phone = "+244 924 101 005",
            workingHours = "Seg–Sáb · 08h00–17h30"
        ),
        Supplier(
            id = 10,
            name = "Néctar Distribuição",
            category = "Bebidas",
            description = "Sucos concentrados, polpas de fruta tropicais e refrigerantes gaseificados.",
            address = "Km 9, Cazenga Industrial, Luanda",
            phone = "+244 924 101 006",
            workingHours = "Seg–Sáb · 07h00–16h30"
        ),

        // --- 2. Armazéns (6) ---
        Supplier(
            id = 11,
            name = "Armazém Grandão",
            category = "Armazéns",
            description = "Armazenamento e atacado de mercadorias secas com grande capacidade logística.",
            address = "Polo Industrial de Viana, Luanda",
            phone = "+244 925 202 001",
            workingHours = "Seg–Sex · 07h00–17h00"
        ),
        Supplier(
            id = 12,
            name = "Depósito Central",
            category = "Armazéns",
            description = "Centro de distribuição integrado para pequenas e médias mercearias.",
            address = "Estrada Principal do Cacuaco, Luanda",
            phone = "+244 925 202 002",
            workingHours = "Seg–Sáb · 07h30–16h30"
        ),
        Supplier(
            id = 13,
            name = "Logística & Carga",
            category = "Armazéns",
            description = "Serviço de fornecimento e consolidação de cargas pesadas e fardos comerciais.",
            address = "Porto Seco de Viana, Luanda",
            phone = "+244 925 202 003",
            workingHours = "Seg–Sáb · 06h00–18h00"
        ),
        Supplier(
            id = 14,
            name = "Armazém do Povo",
            category = "Armazéns",
            description = "Preços imbatíveis em bens essenciais para cantinas, bancadas e revendedores.",
            address = "Mercado do Trinta, Viana, Luanda",
            phone = "+244 925 202 004",
            workingHours = "Seg–Dom · 06h30–17h30"
        ),
        Supplier(
            id = 15,
            name = "Estocagem Segura",
            category = "Armazéns",
            description = "Instalações climatizadas e controle rigoroso de estoque para distribuição.",
            address = "Via Expressa Cabolombo, Luanda",
            phone = "+244 925 202 005",
            workingHours = "Seg–Sex · 08h00–17h00"
        ),
        Supplier(
            id = 16,
            name = "Distribuidora Mega",
            category = "Armazéns",
            description = "Fornecimento em larga escala de produtos nacionais e importados de alto giro.",
            address = "Zona Económica Especial (ZEE), Luanda",
            phone = "+244 925 202 006",
            workingHours = "Seg–Sáb · 07h00–18h00"
        ),

        // --- 3. Comida / Alimentos (6) ---
        Supplier(
            id = 17,
            name = "Atacado Hortifrúti",
            category = "Alimentos",
            description = "Legumes, hortaliças e frutas frescas entregues diariamente das fazendas locais.",
            address = "Mercado do Kwanza, Luanda",
            phone = "+244 926 303 001",
            workingHours = "Seg–Sáb · 05h30–15h00"
        ),
        Supplier(
            id = 18,
            name = "Frescos & Cia",
            category = "Alimentos",
            description = "Produtos frescos selecionados, verduras higienizadas e raízes de primeira.",
            address = "Estrada da Samba, Luanda",
            phone = "+244 926 303 002",
            workingHours = "Seg–Sáb · 06h00–16h00"
        ),
        Supplier(
            id = 19,
            name = "Grãos do Campo",
            category = "Alimentos",
            description = "Arroz agulha, feijão manteiga, milho e farinhas empacotadas de alta qualidade.",
            address = "Bairro Rocha Pinto, Luanda",
            phone = "+244 926 303 003",
            workingHours = "Seg–Sáb · 07h30–17h00"
        ),
        Supplier(
            id = 20,
            name = "Lacticínios Alvorada",
            category = "Alimentos",
            description = "Leite integral, iogurtes, queijos frescos, manteigas e derivados lácteos.",
            address = "Quanza Sul Direct / Talatona, Luanda",
            phone = "+244 926 303 004",
            workingHours = "Seg–Sáb · 07h00–16h00"
        ),
        Supplier(
            id = 21,
            name = "Carnes & Cortes",
            category = "Alimentos",
            description = "Cortes bovinos, suínos e aves congeladas com certificação de qualidade sanitária.",
            address = "Zona Frigorífica de Belas, Luanda",
            phone = "+244 926 303 005",
            workingHours = "Seg–Sáb · 06h00–15h30"
        ),
        Supplier(
            id = 22,
            name = "Panificadora Distribuição",
            category = "Alimentos",
            description = "Pães embalados, farinha de trigo, leveduras e suprimentos para padaria.",
            address = "Rangel, Rua Direita, Luanda",
            phone = "+244 926 303 006",
            workingHours = "Seg–Dom · 05h00–14h00"
        ),

        // --- 4. Supermercados (6) ---
        Supplier(
            id = 23,
            name = "Super Atacado Bairro",
            category = "Supermercados",
            description = "Linha completa de supermercado no atacado com faturamento rápido e descontos.",
            address = "Avenida Comandante Valódia, Luanda",
            phone = "+244 927 404 001",
            workingHours = "Seg–Dom · 08h00–20h00"
        ),
        Supplier(
            id = 24,
            name = "Hiper Distribuição",
            category = "Supermercados",
            description = "Mix amplo de mercearia, higiene pessoal, limpeza e perfumaria de grande marca.",
            address = "Camama, Rotunda do Talatona, Luanda",
            phone = "+244 927 404 002",
            workingHours = "Seg–Dom · 08h00–21h00"
        ),
        Supplier(
            id = 25,
            name = "Rede Econômica",
            category = "Supermercados",
            description = "Preços econômicos no atacarejo com atendimento especializado a pequenos lojistas.",
            address = "Palanca, Estrada do Aeroporto, Luanda",
            phone = "+244 927 404 003",
            workingHours = "Seg–Sáb · 08h00–19h00"
        ),
        Supplier(
            id = 26,
            name = "Supermercado União",
            category = "Supermercados",
            description = "Parceria atacadista para revenda de produtos de despensa familiar e mercearia.",
            address = "Morro Bento II, Luanda",
            phone = "+244 927 404 004",
            workingHours = "Seg–Sáb · 08h00–19h30"
        ),
        Supplier(
            id = 27,
            name = "Express Mercados",
            category = "Supermercados",
            description = "Reposição ágil de mercadorias para lojas de proximidade e mercearias modernas.",
            address = "Maculusso, Ingombota, Luanda",
            phone = "+244 927 404 005",
            workingHours = "Seg–Sáb · 07h30–18h30"
        ),
        Supplier(
            id = 28,
            name = "TodoDia Distribuição",
            category = "Supermercados",
            description = "Suprimento diário garantido com frota própria para entrega de compras atacadistas.",
            address = "Nova Vida, Bloco 4, Luanda",
            phone = "+244 927 404 006",
            workingHours = "Seg–Dom · 08h00–19h00"
        ),

        // --- 5. Lojas de Conveniência (6) ---
        Supplier(
            id = 29,
            name = "Conveniência 24h",
            category = "Lojas de Conveniência",
            description = "Snacks, chocolates, bebidas energéticas, tabacos e artigos de compra por impulso.",
            address = "Posto Sonangol Mutamba, Luanda",
            phone = "+244 928 505 001",
            workingHours = "Aberto 24 Horas"
        ),
        Supplier(
            id = 30,
            name = "Stop & Go Distribuidora",
            category = "Lojas de Conveniência",
            description = "Produtos rápidos, sanduíches prontos, biscoitos e cafés para lojas de conveniência.",
            address = "Autoestrada Luanda-Viana, Km 10",
            phone = "+244 928 505 002",
            workingHours = "Seg–Dom · 06h00–22h00"
        ),
        Supplier(
            id = 31,
            name = "Express Point",
            category = "Lojas de Conveniência",
            description = "Distribuição ágil de guloseimas, chicletes, pilhas, recargas e suprimentos de balcão.",
            address = "Kinaxixi Mall, Piso Térreo, Luanda",
            phone = "+244 928 505 003",
            workingHours = "Seg–Sáb · 07h00–21h00"
        ),
        Supplier(
            id = 32,
            name = "Rota Certa Conveniência",
            category = "Lojas de Conveniência",
            description = "Especialista em atendimento de lojas de postos de combustível e pontos rodoviários.",
            address = "Benfica, Entrada do Patriota, Luanda",
            phone = "+244 928 505 004",
            workingHours = "Seg–Dom · 06h00–23h00"
        ),
        Supplier(
            id = 33,
            name = "Mini Market Supplies",
            category = "Lojas de Conveniência",
            description = "Pacotes fracionados de conveniência e utilidades de caixa para pequenos negócios.",
            address = "Miramar, Avenida Lenine, Luanda",
            phone = "+244 928 505 005",
            workingHours = "Seg–Sáb · 08h00–20h00"
        ),
        Supplier(
            id = 34,
            name = "Ponto Certo Atacado",
            category = "Lojas de Conveniência",
            description = "Artigos rápidos de conveniência, cafés em cápsula, aperitivos e doces importados.",
            address = "Ilha do Cabo, Avenida Murtala Mohamed, Luanda",
            phone = "+244 928 505 006",
            workingHours = "Seg–Dom · 08h00–22h00"
        )
    )
}


@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun FornecedoresScreen(
    supplierList: androidx.compose.runtime.snapshots.SnapshotStateList<Supplier>,
    onBack: () -> Unit,
    viewModel: StockViewModel
) {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    var selectedCategoryFilter by remember { mutableStateOf("Todos") }
    var searchQuery by remember { mutableStateOf("") }
    var showAddSupplierDialog by remember { mutableStateOf(false) }

    val filteredSuppliers = remember(supplierList, selectedCategoryFilter, searchQuery, lang) {
        supplierList.filter { supplier ->
            val matchesCategory = selectedCategoryFilter == "Todos" ||
                    supplier.category.equals(selectedCategoryFilter, ignoreCase = true) ||
                    (selectedCategoryFilter == "Alimentos" && (supplier.category.equals("Alimentação", ignoreCase = true) || supplier.category.contains("Aliment", ignoreCase = true))) ||
                    (selectedCategoryFilter == "Alimentação" && (supplier.category.equals("Alimentos", ignoreCase = true) || supplier.category.contains("Aliment", ignoreCase = true))) ||
                    Translations.get(supplier.category, lang).equals(selectedCategoryFilter, ignoreCase = true)
            val matchesSearch = supplier.name.contains(searchQuery, ignoreCase = true) ||
                    supplier.description.contains(searchQuery, ignoreCase = true) ||
                    supplier.category.contains(searchQuery, ignoreCase = true) ||
                    supplier.phone.contains(searchQuery, ignoreCase = true) ||
                    supplier.address.contains(searchQuery, ignoreCase = true) ||
                    Translations.get(supplier.category, lang).contains(searchQuery, ignoreCase = true)
            matchesCategory && matchesSearch
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = Translations.get("Fornecedores", lang),
                            fontSize = 20.sp,
                            fontWeight = FontWeight.Bold,
                            color = AppOnBackground
                        )
                        Text(
                            text = "${filteredSuppliers.size} ${Translations.get("registados", lang)}",
                            fontSize = 12.sp,
                            color = SlateSecondary
                        )
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack,
                            contentDescription = Translations.get("Voltar", lang),
                            tint = AppOnBackground
                        )
                    }
                },
                actions = {
                    IconButton(
                        onClick = { showAddSupplierDialog = true },
                        modifier = Modifier
                            .padding(end = 8.dp)
                            .size(40.dp)
                            .clip(CircleShape)
                            .background(Color(0xFF00C896))
                    ) {
                        Icon(
                            imageVector = Icons.Default.Add,
                            contentDescription = Translations.get("Adicionar Fornecedor", lang),
                            tint = Color.White,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = AppBackground
                )
            )
        },
        containerColor = AppBackground
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            // Search Bar
            OutlinedTextField(
                value = searchQuery,
                onValueChange = { searchQuery = it },
                placeholder = { Text(Translations.get("Pesquisar fornecedores...", lang), color = SlateSecondary) },
                leadingIcon = {
                    Icon(
                        imageVector = Icons.Default.Search,
                        contentDescription = Translations.get("Pesquisar", lang),
                        tint = SlateSecondary
                    )
                },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(56.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color.White),
                shape = RoundedCornerShape(12.dp),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Color(0xFF00C896),
                    unfocusedBorderColor = OutlineVariantBorder,
                    focusedContainerColor = Color.White,
                    unfocusedContainerColor = Color.White
                ),
                singleLine = true
            )

            // Category Filter Chips Row
            val categories = listOf("Todos", "Bebidas", "Armazéns", "Alimentos", "Supermercados", "Lojas de Conveniência", "Outros")
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .horizontalScroll(rememberScrollState())
                    .padding(vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                categories.forEach { category ->
                    val isSelected = selectedCategoryFilter == category
                    val chipBg = if (isSelected) Color(0xFF006C49) else Color.White
                    val chipTextCol = if (isSelected) Color.White else Color(0xFF515F74)
                    val chipBorder = BorderStroke(1.dp, if (isSelected) Color(0xFF006C49) else Color.Black.copy(alpha = 0.08f))

                    Card(
                        modifier = Modifier
                            .height(38.dp)
                            .clickable { selectedCategoryFilter = category },
                        shape = RoundedCornerShape(100.dp),
                        border = chipBorder,
                        colors = CardDefaults.cardColors(containerColor = chipBg)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxHeight()
                                .padding(horizontal = 16.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = Translations.get(category, lang),
                                fontSize = 13.sp,
                                fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                                color = chipTextCol
                            )
                        }
                    }
                }
            }

            // Suppliers List
            if (filteredSuppliers.isEmpty()) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    contentAlignment = Alignment.Center
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.LocalShipping,
                            contentDescription = null,
                            tint = SlateSecondary.copy(alpha = 0.3f),
                            modifier = Modifier.size(64.dp)
                        )
                        Text(
                            text = Translations.get("Nenhum fornecedor encontrado", lang),
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Medium,
                            color = SlateSecondary
                        )
                    }
                }
            } else {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .weight(1f),
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                    contentPadding = PaddingValues(bottom = 24.dp)
                ) {
                    items(filteredSuppliers) { supplier ->
                        SupplierCard(
                            supplier = supplier,
                            onDelete = { supplierList.remove(supplier) },
                            lang = lang
                        )
                    }
                }
            }
        }
    }

    // Add Supplier Dialog inside FornecedoresScreen
    if (showAddSupplierDialog) {
        var name by remember { mutableStateOf("") }
        var category by remember { mutableStateOf("Alimentação") }
        var phone by remember { mutableStateOf("") }
        var description by remember { mutableStateOf("") }
        var address by remember { mutableStateOf("") }
        var workingHours by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = { showAddSupplierDialog = false },
            title = {
                Text(
                    text = Translations.get("Registar Fornecedor", lang),
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp,
                    color = AppOnBackground
                )
            },
            text = {
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                ) {
                    Text(
                        text = Translations.get("Insira as informações do novo parceiro comercial:", lang),
                        fontSize = 12.sp,
                        color = SlateSecondary
                    )

                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        placeholder = { Text(Translations.get("Nome do Produto", lang)) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Color(0xFF00C896))
                    )

                    // Category Selector Row
                    Text("${Translations.get("Categoria", lang)}:", fontWeight = FontWeight.Bold, fontSize = 12.sp, color = AppOnBackground)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        listOf("Alimentação", "Bebidas", "Outros").forEach { catOption ->
                            val isSelected = category == catOption
                            val bg = if (isSelected) Color(0xFF00C896) else Color.White
                            val textCol = if (isSelected) Color.White else Color(0xFF515F74)
                            Card(
                                modifier = Modifier
                                    .weight(1f)
                                    .height(36.dp)
                                    .clickable { category = catOption },
                                shape = RoundedCornerShape(8.dp),
                                border = BorderStroke(1.dp, Color.Black.copy(alpha = 0.05f)),
                                colors = CardDefaults.cardColors(containerColor = bg)
                            ) {
                                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                                    Text(Translations.get(catOption, lang), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = textCol)
                                }
                            }
                        }
                    }

                    OutlinedTextField(
                        value = phone,
                        onValueChange = { phone = it },
                        placeholder = { Text(Translations.get("Contacto Telefónico", lang)) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Color(0xFF00C896))
                    )

                    OutlinedTextField(
                        value = description,
                        onValueChange = { description = it },
                        placeholder = { Text(Translations.get("Observações / Itens levados", lang)) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Color(0xFF00C896))
                    )

                    OutlinedTextField(
                        value = address,
                        onValueChange = { address = it },
                        placeholder = { Text(Translations.get("Endereço", lang)) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Color(0xFF00C896))
                    )

                    OutlinedTextField(
                        value = workingHours,
                        onValueChange = { workingHours = it },
                        placeholder = { Text(Translations.get("Horário", lang)) },
                        modifier = Modifier.fillMaxWidth(),
                        colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = Color(0xFF00C896))
                    )
                }
            },
            confirmButton = {
                com.example.ui.components.HarmonyActionButtons(
                    confirmText = Translations.get("Confirmar", lang),
                    cancelText = Translations.get("Cancelar", lang),
                    onConfirm = {
                        if (name.isNotBlank() && phone.isNotBlank()) {
                            supplierList.add(
                                Supplier(
                                    id = supplierList.size + 1,
                                    name = name,
                                    category = category,
                                    phone = phone,
                                    description = description.ifBlank { "Sem descrição." },
                                    address = address.ifBlank { "Luanda, Angola" },
                                    workingHours = workingHours.ifBlank { "Seg–Sáb · 08h00–17h00" }
                                )
                            )
                            showAddSupplierDialog = false
                        }
                    },
                    onCancel = { showAddSupplierDialog = false },
                    confirmButtonColor = Color(0xFF00C896), // green color accent
                    modifier = Modifier.padding(top = 8.dp)
                )
            },
            dismissButton = null
        )
    }
}
