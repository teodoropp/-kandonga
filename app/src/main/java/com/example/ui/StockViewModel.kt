package com.example.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.*
import kotlinx.coroutines.flow.*
import kotlinx.coroutines.launch

class StockViewModel(application: Application) : AndroidViewModel(application) {
    private val repository: StockRepository

    init {
        val db = AppDatabase.getDatabase(application)
        repository = StockRepository(db)
        viewModelScope.launch {
            repository.prepopulateIfEmpty()
        }
    }

    // Search and filter states
    private val _searchQuery = MutableStateFlow("")
    val searchQuery: StateFlow<String> = _searchQuery.asStateFlow()

    private val _selectedCategory = MutableStateFlow("Todas")
    val selectedCategory: StateFlow<String> = _selectedCategory.asStateFlow()

    // Database states
    val allProducts: StateFlow<List<Product>> = repository.allProducts
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allSales: StateFlow<List<Sale>> = repository.allSales
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allSaleItems: StateFlow<List<SaleItem>> = repository.allSaleItems
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    val allFiados: StateFlow<List<Fiado>> = repository.allFiados
        .stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Filtered products list
    val filteredProducts: StateFlow<List<Product>> = combine(
        allProducts,
        _searchQuery,
        _selectedCategory
    ) { products, query, category ->
        products.filter { p ->
            val matchesCategory = category == "Todas" || p.category.equals(category, ignoreCase = true)
            val matchesSearch = query.isEmpty() || 
                p.name.contains(query, ignoreCase = true) || 
                p.category.contains(query, ignoreCase = true)
            matchesCategory && matchesSearch
        }
    }.stateIn(viewModelScope, SharingStarted.WhileSubscribed(5000), emptyList())

    // Active checkout cart
    private val _cartItems = MutableStateFlow<Map<Product, Double>>(emptyMap())
    val cartItems: StateFlow<Map<Product, Double>> = _cartItems.asStateFlow()

    fun updateSearchQuery(query: String) {
        _searchQuery.value = query
    }

    fun selectCategory(category: String) {
        _selectedCategory.value = category
    }

    // Actions
    fun addProduct(name: String, category: String, quantity: Double, unit: String, costPrice: Double, sellPrice: Double, minThreshold: Double = 5.0) {
        viewModelScope.launch {
            repository.insertProduct(
                Product(
                    name = name,
                    category = category,
                    quantity = quantity,
                    unit = unit,
                    costPrice = costPrice,
                    sellPrice = sellPrice,
                    minStockThreshold = minThreshold
                )
            )
        }
    }

    fun importProducts(importedList: List<ImportedProduct>) {
        viewModelScope.launch {
            importedList.forEach { imp ->
                val mappedCategory = when (imp.category.lowercase().trim()) {
                    "alimentação", "alimentacao", "lacticínios", "lacticinios", "frutas", "legumes", "padaria", "congelados", "snacks e cantina", "produtos regionais palop", "tabacaria" -> "Alimentação"
                    "bebidas" -> "Bebidas"
                    "higiene pessoal", "higiene", "limpeza", "cosméticos", "cosmeticos", "bebé", "bebe", "animais", "utilidades domésticas", "utilidades domesticas", "escritório", "escritorio", "electrodomésticos", "electrodomesticos" -> "Higiene"
                    "carnes", "peixaria" -> "Carnes"
                    else -> "Alimentação"
                }
                repository.insertProduct(
                    Product(
                        name = imp.name,
                        category = mappedCategory,
                        quantity = imp.stock,
                        unit = imp.unit.ifBlank { "UN" },
                        costPrice = imp.price * 0.75, // Estimativa de custo para cálculo de lucro
                        sellPrice = imp.price,
                        minStockThreshold = 5.0
                    )
                )
            }
        }
    }

    fun updateProduct(product: Product) {
        viewModelScope.launch {
            repository.updateProduct(product)
        }
    }

    fun deleteProduct(product: Product) {
        viewModelScope.launch {
            repository.deleteProduct(product)
        }
    }

    fun deleteProductById(id: Int) {
        viewModelScope.launch {
            repository.deleteProductById(id)
        }
    }

    fun addFiado(clientName: String, phone: String?, amount: Double, dueDate: String, notes: String?) {
        viewModelScope.launch {
            repository.insertFiado(
                Fiado(
                    clientName = clientName,
                    phone = phone,
                    amount = amount,
                    dueDate = dueDate,
                    notes = notes
                )
            )
        }
    }

    fun deleteFiado(fiado: Fiado) {
        viewModelScope.launch {
            repository.deleteFiado(fiado)
        }
    }

    fun markFiadoAsPaid(fiado: Fiado) {
        viewModelScope.launch {
            repository.updateFiado(fiado.copy(isPaid = true, paidAmount = fiado.amount))
        }
    }

    fun recordFiadoPartialPayment(fiado: Fiado, paymentAmount: Double) {
        viewModelScope.launch {
            val newPaidAmount = (fiado.paidAmount + paymentAmount).coerceAtMost(fiado.amount)
            val isNowPaid = newPaidAmount >= fiado.amount
            repository.updateFiado(
                fiado.copy(
                    paidAmount = newPaidAmount,
                    isPaid = isNowPaid
                )
            )
        }
    }

    // Cart and Checkout functions
    fun addToCart(product: Product, quantity: Double = 1.0) {
        val current = _cartItems.value.toMutableMap()
        val currentQty = current[product] ?: 0.0
        current[product] = currentQty + quantity
        _cartItems.value = current
    }

    fun updateCartItemQty(product: Product, quantity: Double) {
        val current = _cartItems.value.toMutableMap()
        if (quantity <= 0.0) {
            current.remove(product)
        } else {
            current[product] = quantity
        }
        _cartItems.value = current
    }

    fun removeFromCart(product: Product) {
        val current = _cartItems.value.toMutableMap()
        current.remove(product)
        _cartItems.value = current
    }

    fun clearCart() {
        _cartItems.value = emptyMap()
    }

    fun checkout(paymentMethod: String, clientName: String? = null, clientPhone: String? = null, customDueDate: String? = null): Boolean {
        val cart = _cartItems.value
        if (cart.isEmpty()) return false

        viewModelScope.launch {
            val totalAmount = cart.entries.sumOf { it.key.sellPrice * it.value }
            val totalCost = cart.entries.sumOf { it.key.costPrice * it.value }
            val profit = totalAmount - totalCost

            val sale = Sale(
                totalAmount = totalAmount,
                paymentMethod = paymentMethod,
                clientName = clientName,
                profit = profit
            )

            val saleItems = cart.entries.map {
                SaleItem(
                    saleId = 0,
                    productId = it.key.id,
                    productName = it.key.name,
                    quantity = it.value,
                    price = it.key.sellPrice
                )
            }

            repository.insertSale(sale, saleItems)

            // If it is fiado, also create a fiado entry automatically!
            if (paymentMethod == "Fiado" && !clientName.isNullOrBlank()) {
                repository.insertFiado(
                    Fiado(
                        clientName = clientName,
                        phone = clientPhone,
                        amount = totalAmount,
                        dueDate = customDueDate ?: "2026-08-13",
                        notes = "Gerado automaticamente pela venda de produtos"
                    )
                )
            }

            clearCart()
        }
        return true
    }

    // Gemini AI Integration States
    private val _geminiAdvice = MutableStateFlow<String?>(null)
    val geminiAdvice: StateFlow<String?> = _geminiAdvice.asStateFlow()

    private val _isGeminiLoading = MutableStateFlow(false)
    val isGeminiLoading: StateFlow<Boolean> = _isGeminiLoading.asStateFlow()

    fun askGemini(customQuestion: String? = null) {
        viewModelScope.launch {
            _isGeminiLoading.value = true
            try {
                val advice = GeminiService.generateBusinessAdvice(
                    products = allProducts.value,
                    sales = allSales.value,
                    fiados = allFiados.value,
                    customQuestion = customQuestion
                )
                _geminiAdvice.value = advice
            } catch (e: Exception) {
                _geminiAdvice.value = "Ocorreu um erro ao contactar o IA Conselheiro: ${e.localizedMessage}"
            } finally {
                _isGeminiLoading.value = false
            }
        }
    }

    fun clearGeminiAdvice() {
        _geminiAdvice.value = null
    }

    // Customizable Daily Sales Goal State Flow
    private val _dailySalesGoal = MutableStateFlow(60000.0)
    val dailySalesGoal: StateFlow<Double> = _dailySalesGoal.asStateFlow()

    fun updateDailySalesGoal(newGoal: Double) {
        _dailySalesGoal.value = newGoal
    }

    private val sharedPrefs = application.getSharedPreferences("stock_settings", android.content.Context.MODE_PRIVATE)

    // Security & Role-Based Access Control State Flow
    private val _isLocked = MutableStateFlow(true) // Start locked to showcase secure boot
    val isLocked: StateFlow<Boolean> = _isLocked.asStateFlow()

    private val _userRole = MutableStateFlow(sharedPrefs.getString("user_role", "administrador") ?: "administrador") // administrador or vendedor
    val userRole: StateFlow<String> = _userRole.asStateFlow()

    private val _pinCode = MutableStateFlow(sharedPrefs.getString("app_pin", "123456") ?: "123456") // 6-digit PIN persisted securely
    val pinCode: StateFlow<String> = _pinCode.asStateFlow()

    fun lockApp() {
        _isLocked.value = true
    }

    fun unlockApp(pin: String): Boolean {
        return if (pin == _pinCode.value) {
            _isLocked.value = false
            true
        } else {
            false
        }
    }

    fun updatePinCode(newPin: String) {
        if (newPin.length == 6 && newPin.all { it.isDigit() }) {
            _pinCode.value = newPin
            sharedPrefs.edit().putString("app_pin", newPin).apply()
        }
    }

    fun changePassword(currentPass: String, newPass: String): Boolean {
        if (currentPass == _pinCode.value) {
            _pinCode.value = newPass
            sharedPrefs.edit().putString("app_pin", newPass).apply()
            return true
        }
        return false
    }

    fun updateUserRole(role: String) {
        if (role == "administrador" || role == "vendedor") {
            _userRole.value = role
            sharedPrefs.edit().putString("user_role", role).apply()
        }
    }

    private val _appTheme = MutableStateFlow(sharedPrefs.getString("app_theme", "claro") ?: "claro")
    val appTheme: StateFlow<String> = _appTheme.asStateFlow()

    // Language state: checks saved preference, otherwise detects device system language with fallback to 'pt'
    private val _appLanguage = MutableStateFlow(
        sharedPrefs.getString("app_lang", null) ?: run {
            val deviceLang = java.util.Locale.getDefault().language.lowercase()
            when {
                deviceLang.startsWith("fr") -> "fr"
                deviceLang.startsWith("en") -> "en"
                else -> "pt"
            }
        }
    )
    val appLanguage: StateFlow<String> = _appLanguage.asStateFlow()

    private val _followSystem = MutableStateFlow(sharedPrefs.getBoolean("follow_system", true))
    val followSystem: StateFlow<Boolean> = _followSystem.asStateFlow()

    private val _userSubscriptionPlan = MutableStateFlow(sharedPrefs.getString("user_sub_plan", "teste_gratuito") ?: "teste_gratuito")
    val userSubscriptionPlan: StateFlow<String> = _userSubscriptionPlan.asStateFlow()

    private val _userSubscriptionPeriod = MutableStateFlow(sharedPrefs.getString("user_sub_period", "mensal") ?: "mensal")
    val userSubscriptionPeriod: StateFlow<String> = _userSubscriptionPeriod.asStateFlow()

    fun updateSubscription(plan: String, period: String) {
        _userSubscriptionPlan.value = plan
        _userSubscriptionPeriod.value = period
        sharedPrefs.edit()
            .putString("user_sub_plan", plan)
            .putString("user_sub_period", period)
            .apply()
    }

    fun updateAppTheme(theme: String) {
        if (theme == "claro" || theme == "escuro") {
            _appTheme.value = theme
            sharedPrefs.edit().putString("app_theme", theme).apply()
        }
    }

    fun updateAppLanguage(lang: String) {
        if (lang == "pt" || lang == "en" || lang == "fr") {
            _appLanguage.value = lang
            sharedPrefs.edit().putString("app_lang", lang).apply()
            
            // Auto-translate products using Gemini API
            viewModelScope.launch {
                try {
                    val currentProducts = allProducts.value
                    currentProducts.forEach { product ->
                        val translatedName = com.example.data.GeminiService.translateText(product.name, lang)
                        val translatedCategory = com.example.data.GeminiService.translateText(product.category, lang)
                        if (translatedName != product.name || translatedCategory != product.category) {
                            repository.updateProduct(
                                product.copy(
                                    name = translatedName,
                                    category = translatedCategory
                                )
                            )
                        }
                    }
                } catch (e: Exception) {
                    android.util.Log.e("StockViewModel", "Error translating products", e)
                }
            }
        }
    }

    fun updateFollowSystem(follow: Boolean) {
        _followSystem.value = follow
        sharedPrefs.edit().putBoolean("follow_system", follow).apply()
    }

    // Full Database Reset for Premium Control
    fun resetDatabase() {
        viewModelScope.launch {
            repository.forceResetDatabase()
        }
    }

    suspend fun getSaleItems(saleId: Int): List<SaleItem> {
        return repository.getSaleItems(saleId)
    }
}
