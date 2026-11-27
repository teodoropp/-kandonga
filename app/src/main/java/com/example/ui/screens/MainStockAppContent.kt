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

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MainStockAppContent(viewModel: StockViewModel) {
    var currentTab by remember { mutableStateOf("Início") } // Start on "Início" as requested
    var showQuickActionsOverlay by remember { mutableStateOf(false) }
    var showAddProductSheet by remember { mutableStateOf(false) }
    var showRegisterFiadoSheet by remember { mutableStateOf(false) }
    var showNewSaleSheet by remember { mutableStateOf(false) }
    var showAccountSettings by remember { mutableStateOf(false) }

    // Elevated states for global usage
    var isOnlineMode by remember { mutableStateOf(false) }
    val supplierList = remember {
        mutableStateListOf<Supplier>().apply {
            addAll(getInitialSuppliers())
        }
    }

    // Fetch state lists reactively
    val products by viewModel.filteredProducts.collectAsStateWithLifecycle()
    val allProductsList by viewModel.allProducts.collectAsStateWithLifecycle()
    val sales by viewModel.allSales.collectAsStateWithLifecycle()
    val fiados by viewModel.allFiados.collectAsStateWithLifecycle()
    val searchQuery by viewModel.searchQuery.collectAsStateWithLifecycle()
    val selectedCategory by viewModel.selectedCategory.collectAsStateWithLifecycle()
    val cartItems by viewModel.cartItems.collectAsStateWithLifecycle()
    val dailyGoal by viewModel.dailySalesGoal.collectAsStateWithLifecycle()
    val homeLazyListState = rememberLazyListState()

    val isLocked by viewModel.isLocked.collectAsStateWithLifecycle()
    var lastInteractionTime by remember { mutableStateOf(System.currentTimeMillis()) }

    LaunchedEffect(isLocked) {
        if (!isLocked) {
            lastInteractionTime = System.currentTimeMillis()
            while (true) {
                delay(1000)
                if (System.currentTimeMillis() - lastInteractionTime >= 30000) {
                    viewModel.lockApp()
                    break
                }
            }
        }
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .pointerInput(Unit) {
                awaitPointerEventScope {
                    while (true) {
                        awaitPointerEvent()
                        lastInteractionTime = System.currentTimeMillis()
                    }
                }
            }
    ) {
        Scaffold(
            modifier = Modifier.fillMaxSize(),
            topBar = {
                GlobalHeader(
                    viewModel = viewModel,
                    fiados = fiados,
                    products = allProductsList,
                    isOnlineMode = isOnlineMode,
                    onOnlineModeChange = { isOnlineMode = it },
                    onProfileClick = { showAccountSettings = true }
                )
            },
            bottomBar = {
                BottomNavigationBar(
                    currentTab = currentTab,
                    onTabSelected = { currentTab = it },
                    viewModel = viewModel
                )
            },
        floatingActionButton = {
            // Stylized central Floating Action Button (with 135 deg rotation to turn '+' into 'X')
            val angle by animateFloatAsState(
                targetValue = if (showQuickActionsOverlay) 135f else 0f,
                animationSpec = tween(durationMillis = 300),
                label = "fab_rotation"
            )

            FloatingActionButton(
                onClick = { showQuickActionsOverlay = !showQuickActionsOverlay },
                containerColor = EmeraldPrimary,
                contentColor = OnEmeraldPrimary,
                shape = CircleShape,
                modifier = Modifier
                    .size(64.dp)
                    .offset(y = 28.dp) // Offset to overlap visually with bottom navigation bar
                    .rotate(angle)
                    .testTag("main_fab")
            ) {
                Icon(
                    imageVector = Icons.Default.Add,
                    contentDescription = "Menu de Ações",
                    modifier = Modifier.size(32.dp)
                )
            }
        },
        floatingActionButtonPosition = FabPosition.Center,
        contentWindowInsets = WindowInsets.safeDrawing,
        containerColor = MaterialTheme.colorScheme.background
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding)
        ) {
            // Render Selected Tab Content
            when (currentTab) {
                "Início" -> HomeScreen(
                    viewModel = viewModel,
                    products = allProductsList,
                    sales = sales,
                    fiados = fiados,
                    supplierList = supplierList,
                    scrollState = homeLazyListState,
                    onAddSale = { showNewSaleSheet = true },
                    onAddProduct = { showAddProductSheet = true },
                    onAddFiado = { showRegisterFiadoSheet = true },
                    onNavigateToProducts = { currentTab = "Produtos" },
                    onNavigateToSales = { currentTab = "Vendas" },
                    onNavigateToReports = { currentTab = "Relatórios" },
                    onNavigateToSuppliers = { currentTab = "Fornecedores" },
                    onProfileClick = { showAccountSettings = true }
                )
                "Fornecedores" -> FornecedoresScreen(
                    supplierList = supplierList,
                    onBack = { currentTab = "Início" },
                    viewModel = viewModel
                )
                "Vendas" -> SalesScreen(
                    viewModel = viewModel,
                    sales = sales,
                    onStartSale = { showNewSaleSheet = true }
                )
                "Produtos" -> ProductsScreen(
                    viewModel = viewModel,
                    products = products,
                    allProducts = allProductsList,
                    searchQuery = searchQuery,
                    selectedCategory = selectedCategory,
                    onAddToCart = { viewModel.addToCart(it) },
                    onDeleteProduct = { viewModel.deleteProduct(it) },
                    onAddProduct = { showAddProductSheet = true }
                )
                "Relatórios" -> ReportsScreen(
                    viewModel = viewModel,
                    products = allProductsList,
                    sales = sales,
                    fiados = fiados
                )
            }

            // Quick Actions Backdrop Overlay
            if (showQuickActionsOverlay) {
                QuickActionsOverlay(
                    onDismiss = { showQuickActionsOverlay = false },
                    onActionClick = { action ->
                        showQuickActionsOverlay = false
                        when (action) {
                            "Fiado" -> showRegisterFiadoSheet = true
                            "Produto" -> showAddProductSheet = true
                            "Venda" -> showNewSaleSheet = true
                        }
                    }
                )
            }

            // Modals & Bottom Sheets
            if (showRegisterFiadoSheet) {
                RegisterFiadoDialog(
                    viewModel = viewModel,
                    onDismiss = { showRegisterFiadoSheet = false },
                    onSave = { name, phone, amount, date, notes ->
                        viewModel.addFiado(name, phone, amount, date, notes)
                        showRegisterFiadoSheet = false
                    }
                )
            }

            if (showAddProductSheet) {
                AddProductDialog(
                    viewModel = viewModel,
                    onDismiss = { showAddProductSheet = false },
                    onSave = { name, cat, qty, unit, cost, sell, minThreshold ->
                        viewModel.addProduct(name, cat, qty, unit, cost, sell, minThreshold)
                        showAddProductSheet = false
                    }
                )
            }

            if (showNewSaleSheet) {
                NewSaleDialog(
                    viewModel = viewModel,
                    products = allProductsList,
                    cartItems = cartItems,
                    onDismiss = { showNewSaleSheet = false }
                )
            }

            if (showAccountSettings) {
                AccountSettingsDialog(
                    viewModel = viewModel,
                    dailyGoal = dailyGoal,
                    supplierList = supplierList,
                    onNavigateToSuppliers = { currentTab = "Fornecedores" },
                    onDismiss = { showAccountSettings = false }
                )
            }
        }
    }

    if (isLocked) {
        PinLockScreen(viewModel = viewModel)
    }
}
}
