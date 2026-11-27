package com.example.data

import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.first
import androidx.room.withTransaction

class StockRepository(private val db: AppDatabase) {
    private val productDao = db.productDao()
    private val saleDao = db.saleDao()
    private val fiadoDao = db.fiadoDao()

    val allProducts: Flow<List<Product>> = productDao.getAllProducts()
    val allSales: Flow<List<Sale>> = saleDao.getAllSales()
    val allSaleItems: Flow<List<SaleItem>> = saleDao.getAllSaleItems()
    val allFiados: Flow<List<Fiado>> = fiadoDao.getAllFiados()

    suspend fun insertProduct(product: Product) = productDao.insertProduct(product)
    suspend fun updateProduct(product: Product) = productDao.updateProduct(product)
    suspend fun deleteProduct(product: Product) = productDao.deleteProduct(product)
    suspend fun deleteProductById(id: Int) = productDao.deleteProductById(id)

    suspend fun insertFiado(fiado: Fiado) = fiadoDao.insertFiado(fiado)
    suspend fun updateFiado(fiado: Fiado) = fiadoDao.updateFiado(fiado)
    suspend fun deleteFiado(fiado: Fiado) = fiadoDao.deleteFiado(fiado)
    suspend fun deleteFiadoById(id: Int) = fiadoDao.deleteFiadoById(id)

    suspend fun getProductById(id: Int) = productDao.getProductById(id)

    suspend fun getSaleItems(saleId: Int) = saleDao.getSaleItems(saleId)

    suspend fun insertSale(sale: Sale, items: List<SaleItem>) = db.withTransaction {
        val saleId = saleDao.insertSale(sale).toInt()
        val itemsWithSaleId = items.map { it.copy(saleId = saleId) }
        saleDao.insertSaleItems(itemsWithSaleId)

        // Decrease stock of products
        for (item in items) {
            val product = productDao.getProductById(item.productId)
            if (product != null) {
                val newQty = (product.quantity - item.quantity).coerceAtLeast(0.0)
                productDao.updateProduct(product.copy(quantity = newQty))
            }
        }
    }

    suspend fun prepopulateIfEmpty() {
        if (productDao.getProductsCount() == 0) {
            forceResetDatabase()
        }
    }

    suspend fun forceResetDatabase() = db.withTransaction {
        // Clear all tables to ensure the data is loaded and updated as requested
        productDao.deleteAllProducts()
        saleDao.deleteAllSales()
        saleDao.deleteAllSaleItems()
        fiadoDao.deleteAllFiados()

        // Full list of products from the user's spreadsheet, organized by category
        val seeds = listOf(
            // Alimentação
            Product(name = "Arroz", category = "Alimentação", quantity = 50.0, unit = "Kg", costPrice = 800.0, sellPrice = 1200.0, minStockThreshold = 5.0),
            Product(name = "Massas", category = "Alimentação", quantity = 45.0, unit = "Pacote", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Farinha", category = "Alimentação", quantity = 40.0, unit = "Kg", costPrice = 500.0, sellPrice = 750.0, minStockThreshold = 5.0),
            Product(name = "Açúcar", category = "Alimentação", quantity = 3.0, unit = "Kg", costPrice = 600.0, sellPrice = 900.0, minStockThreshold = 5.0), // Low stock
            Product(name = "Sal", category = "Alimentação", quantity = 80.0, unit = "Kg", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Feijão", category = "Alimentação", quantity = 30.0, unit = "Kg", costPrice = 700.0, sellPrice = 1100.0, minStockThreshold = 5.0),
            Product(name = "Óleo Alimentar", category = "Alimentação", quantity = 25.0, unit = "Garrafa", costPrice = 1000.0, sellPrice = 1500.0, minStockThreshold = 5.0),
            Product(name = "Manteiga", category = "Alimentação", quantity = 2.0, unit = "UN", costPrice = 450.0, sellPrice = 700.0, minStockThreshold = 5.0), // Low stock
            Product(name = "Margarina", category = "Alimentação", quantity = 22.0, unit = "UN", costPrice = 400.0, sellPrice = 600.0, minStockThreshold = 5.0),
            Product(name = "Café", category = "Alimentação", quantity = 15.0, unit = "Pacote", costPrice = 850.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Chá", category = "Alimentação", quantity = 18.0, unit = "Caixa", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Cereais", category = "Alimentação", quantity = 12.0, unit = "Caixa", costPrice = 1200.0, sellPrice = 1800.0, minStockThreshold = 5.0),
            Product(name = "Bolachas", category = "Alimentação", quantity = 60.0, unit = "Pacote", costPrice = 200.0, sellPrice = 350.0, minStockThreshold = 5.0),
            Product(name = "Chocolate", category = "Alimentação", quantity = 2.0, unit = "UN", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0), // Low stock
            Product(name = "Doces", category = "Alimentação", quantity = 14.0, unit = "Pacote", costPrice = 450.0, sellPrice = 700.0, minStockThreshold = 5.0),
            Product(name = "Molhos", category = "Alimentação", quantity = 16.0, unit = "Frasco", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Temperos", category = "Alimentação", quantity = 35.0, unit = "Frasco", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Conservas", category = "Alimentação", quantity = 40.0, unit = "Lata", costPrice = 550.0, sellPrice = 850.0, minStockThreshold = 5.0),
            Product(name = "Sopas", category = "Alimentação", quantity = 50.0, unit = "Pacote", costPrice = 180.0, sellPrice = 300.0, minStockThreshold = 5.0),
            Product(name = "Mel", category = "Alimentação", quantity = 10.0, unit = "Frasco", costPrice = 1500.0, sellPrice = 2200.0, minStockThreshold = 5.0),
            Product(name = "Compotas", category = "Alimentação", quantity = 12.0, unit = "Frasco", costPrice = 950.0, sellPrice = 1450.0, minStockThreshold = 5.0),
            Product(name = "Massa de Tomate", category = "Alimentação", quantity = 48.0, unit = "Lata", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Vinagre", category = "Alimentação", quantity = 20.0, unit = "Garrafa", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Farinha de Mandioca", category = "Alimentação", quantity = 35.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Fuba de Milho", category = "Alimentação", quantity = 50.0, unit = "Kg", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Fuba de Bombó", category = "Alimentação", quantity = 40.0, unit = "Kg", costPrice = 450.0, sellPrice = 700.0, minStockThreshold = 5.0),
            Product(name = "Amendoim", category = "Alimentação", quantity = 25.0, unit = "Kg", costPrice = 800.0, sellPrice = 1200.0, minStockThreshold = 5.0),
            Product(name = "Massa de Amendoim", category = "Alimentação", quantity = 15.0, unit = "Frasco", costPrice = 1200.0, sellPrice = 1800.0, minStockThreshold = 5.0),
            Product(name = "Coco Ralado", category = "Alimentação", quantity = 30.0, unit = "Pacote", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Leite de Coco", category = "Alimentação", quantity = 24.0, unit = "Lata", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Milho", category = "Alimentação", quantity = 28.0, unit = "Lata", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Farofa", category = "Alimentação", quantity = 15.0, unit = "Pacote", costPrice = 450.0, sellPrice = 700.0, minStockThreshold = 5.0),
            Product(name = "Tapioca", category = "Alimentação", quantity = 10.0, unit = "Pacote", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Polpa de Açaí", category = "Alimentação", quantity = 8.0, unit = "Pacote", costPrice = 1500.0, sellPrice = 2200.0, minStockThreshold = 5.0),
            Product(name = "Guaraná em Pó", category = "Alimentação", quantity = 6.0, unit = "Frasco", costPrice = 1800.0, sellPrice = 2600.0, minStockThreshold = 5.0),
            Product(name = "Piri-piri (Gindungo)", category = "Alimentação", quantity = 25.0, unit = "Frasco", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Óleo de Palma", category = "Alimentação", quantity = 15.0, unit = "Garrafa", costPrice = 900.0, sellPrice = 1350.0, minStockThreshold = 5.0),
            Product(name = "Bacalhau Seco", category = "Alimentação", quantity = 8.0, unit = "Kg", costPrice = 4500.0, sellPrice = 6500.0, minStockThreshold = 5.0),
            Product(name = "Azeite", category = "Alimentação", quantity = 12.0, unit = "Garrafa", costPrice = 1800.0, sellPrice = 2700.0, minStockThreshold = 5.0),
            Product(name = "Massa de Alho", category = "Alimentação", quantity = 18.0, unit = "Frasco", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Caldo em Cubos", category = "Alimentação", quantity = 20.0, unit = "Caixa", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Molho Inglês", category = "Alimentação", quantity = 10.0, unit = "Garrafa", costPrice = 800.0, sellPrice = 1250.0, minStockThreshold = 5.0),

            // Bebidas
            Product(name = "Água", category = "Bebidas", quantity = 120.0, unit = "Garrafa", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Refrigerantes", category = "Bebidas", quantity = 80.0, unit = "Garrafa", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Sumos", category = "Bebidas", quantity = 60.0, unit = "Garrafa", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Néctares", category = "Bebidas", quantity = 40.0, unit = "Garrafa", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Bebidas Energéticas", category = "Bebidas", quantity = 50.0, unit = "Lata", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Cervejas", category = "Bebidas", quantity = 150.0, unit = "Garrafa", costPrice = 300.0, sellPrice = 450.0, minStockThreshold = 5.0),
            Product(name = "Vinhos", category = "Bebidas", quantity = 30.0, unit = "Garrafa", costPrice = 1500.0, sellPrice = 2500.0, minStockThreshold = 5.0),
            Product(name = "Whisky", category = "Bebidas", quantity = 10.0, unit = "Garrafa", costPrice = 5000.0, sellPrice = 8500.0, minStockThreshold = 5.0),
            Product(name = "Gin", category = "Bebidas", quantity = 8.0, unit = "Garrafa", costPrice = 4000.0, sellPrice = 6800.0, minStockThreshold = 5.0),
            Product(name = "Vodka", category = "Bebidas", quantity = 1.0, unit = "Garrafa", costPrice = 3500.0, sellPrice = 5800.0, minStockThreshold = 5.0), // Low stock
            Product(name = "Licor", category = "Bebidas", quantity = 15.0, unit = "Garrafa", costPrice = 3000.0, sellPrice = 5000.0, minStockThreshold = 5.0),
            Product(name = "Champanhe", category = "Bebidas", quantity = 6.0, unit = "Garrafa", costPrice = 6000.0, sellPrice = 10000.0, minStockThreshold = 5.0),
            Product(name = "Guaraná (Refrigerante)", category = "Bebidas", quantity = 70.0, unit = "Garrafa", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Cachaça", category = "Bebidas", quantity = 2.0, unit = "Garrafa", costPrice = 1200.0, sellPrice = 2000.0, minStockThreshold = 5.0), // Low stock
            Product(name = "Malta", category = "Bebidas", quantity = 45.0, unit = "Garrafa", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Aguardente", category = "Bebidas", quantity = 10.0, unit = "Garrafa", costPrice = 2500.0, sellPrice = 4000.0, minStockThreshold = 5.0),
            Product(name = "Batida/Coquetel Pronto", category = "Bebidas", quantity = 15.0, unit = "Garrafa", costPrice = 1800.0, sellPrice = 3000.0, minStockThreshold = 5.0),
            Product(name = "Sumo de Múcua", category = "Bebidas", quantity = 25.0, unit = "Garrafa", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),

            // Lacticínios
            Product(name = "Leite", category = "Lacticínios", quantity = 40.0, unit = "L", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Iogurte", category = "Lacticínios", quantity = 50.0, unit = "UN", costPrice = 200.0, sellPrice = 350.0, minStockThreshold = 5.0),
            Product(name = "Queijo", category = "Lacticínios", quantity = 10.0, unit = "Kg", costPrice = 3500.0, sellPrice = 5500.0, minStockThreshold = 5.0),
            Product(name = "Natas", category = "Lacticínios", quantity = 25.0, unit = "ml", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Manteiga (Lacticínio)", category = "Lacticínios", quantity = 30.0, unit = "UN", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Leite Condensado", category = "Lacticínios", quantity = 2.0, unit = "Lata", costPrice = 600.0, sellPrice = 1000.0, minStockThreshold = 5.0), // Low stock
            Product(name = "Leite em Pó", category = "Lacticínios", quantity = 15.0, unit = "Pacote", costPrice = 1500.0, sellPrice = 2400.0, minStockThreshold = 5.0),
            Product(name = "Requeijão", category = "Lacticínios", quantity = 12.0, unit = "UN", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Queijo Fresco", category = "Lacticínios", quantity = 10.0, unit = "UN", costPrice = 700.0, sellPrice = 1100.0, minStockThreshold = 5.0),
            Product(name = "Iogurte Líquido", category = "Lacticínios", quantity = 20.0, unit = "Garrafa", costPrice = 500.0, sellPrice = 850.0, minStockThreshold = 5.0),

            // Carnes
            Product(name = "Carne Bovina", category = "Carnes", quantity = 20.0, unit = "Kg", costPrice = 2800.0, sellPrice = 4200.0, minStockThreshold = 5.0),
            Product(name = "Carne Suína", category = "Carnes", quantity = 15.0, unit = "Kg", costPrice = 2200.0, sellPrice = 3300.0, minStockThreshold = 5.0),
            Product(name = "Frango", category = "Carnes", quantity = 35.0, unit = "Kg", costPrice = 1400.0, sellPrice = 2100.0, minStockThreshold = 5.0),
            Product(name = "Peru", category = "Carnes", quantity = 10.0, unit = "Kg", costPrice = 2500.0, sellPrice = 3800.0, minStockThreshold = 5.0),
            Product(name = "Cabrito", category = "Carnes", quantity = 12.0, unit = "Kg", costPrice = 3500.0, sellPrice = 5300.0, minStockThreshold = 5.0),
            Product(name = "Borrego", category = "Carnes", quantity = 8.0, unit = "Kg", costPrice = 3200.0, sellPrice = 4800.0, minStockThreshold = 5.0),
            Product(name = "Carne Moída", category = "Carnes", quantity = 18.0, unit = "Kg", costPrice = 2400.0, sellPrice = 3600.0, minStockThreshold = 5.0),
            Product(name = "Enchidos", category = "Carnes", quantity = 15.0, unit = "Kg", costPrice = 1800.0, sellPrice = 2800.0, minStockThreshold = 5.0),
            Product(name = "Carne Seca (Charque)", category = "Carnes", quantity = 10.0, unit = "Kg", costPrice = 400.0, sellPrice = 600.0, minStockThreshold = 5.0),
            Product(name = "Chouriço", category = "Carnes", quantity = 12.0, unit = "Kg", costPrice = 2000.0, sellPrice = 3000.0, minStockThreshold = 5.0),
            Product(name = "Coxa de Frango", category = "Carnes", quantity = 25.0, unit = "Kg", costPrice = 1300.0, sellPrice = 1950.0, minStockThreshold = 5.0),

            // Peixaria
            Product(name = "Peixe Fresco", category = "Peixaria", quantity = 25.0, unit = "Kg", costPrice = 1800.0, sellPrice = 2700.0, minStockThreshold = 5.0),
            Product(name = "Peixe Congelado", category = "Peixaria", quantity = 30.0, unit = "Kg", costPrice = 1500.0, sellPrice = 2300.0, minStockThreshold = 5.0),
            Product(name = "Camarão", category = "Peixaria", quantity = 12.0, unit = "Kg", costPrice = 5000.0, sellPrice = 7500.0, minStockThreshold = 5.0),
            Product(name = "Caranguejo", category = "Peixaria", quantity = 8.0, unit = "Kg", costPrice = 3000.0, sellPrice = 4500.0, minStockThreshold = 5.0),
            Product(name = "Polvo", category = "Peixaria", quantity = 10.0, unit = "Kg", costPrice = 4500.0, sellPrice = 6800.0, minStockThreshold = 5.0),
            Product(name = "Lula", category = "Peixaria", quantity = 15.0, unit = "Kg", costPrice = 3500.0, sellPrice = 5300.0, minStockThreshold = 5.0),
            Product(name = "Mariscos", category = "Peixaria", quantity = 10.0, unit = "Kg", costPrice = 4000.0, sellPrice = 6000.0, minStockThreshold = 5.0),
            Product(name = "Peixe Seco/Salgado", category = "Peixaria", quantity = 15.0, unit = "Kg", costPrice = 2500.0, sellPrice = 3800.0, minStockThreshold = 5.0),
            Product(name = "Bagre Fumado", category = "Peixaria", quantity = 12.0, unit = "Kg", costPrice = 3000.0, sellPrice = 4600.0, minStockThreshold = 5.0),
            Product(name = "Camarão Seco", category = "Peixaria", quantity = 10.0, unit = "Kg", costPrice = 5500.0, sellPrice = 8200.0, minStockThreshold = 5.0),

            // Frutas
            Product(name = "Banana", category = "Frutas", quantity = 40.0, unit = "Kg", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Maçã", category = "Frutas", quantity = 25.0, unit = "Kg", costPrice = 800.0, sellPrice = 1200.0, minStockThreshold = 5.0),
            Product(name = "Laranja", category = "Frutas", quantity = 35.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Manga", category = "Frutas", quantity = 30.0, unit = "Kg", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Mamão", category = "Frutas", quantity = 15.0, unit = "Kg", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Ananás", category = "Frutas", quantity = 20.0, unit = "UN", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Abacate", category = "Frutas", quantity = 18.0, unit = "Kg", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Uvas", category = "Frutas", quantity = 12.0, unit = "Kg", costPrice = 1500.0, sellPrice = 2300.0, minStockThreshold = 5.0),
            Product(name = "Limão", category = "Frutas", quantity = 20.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Pera", category = "Frutas", quantity = 15.0, unit = "Kg", costPrice = 900.0, sellPrice = 1400.0, minStockThreshold = 5.0),
            Product(name = "Melancia", category = "Frutas", quantity = 10.0, unit = "UN", costPrice = 1000.0, sellPrice = 1600.0, minStockThreshold = 5.0),
            Product(name = "Coco", category = "Frutas", quantity = 25.0, unit = "UN", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Múcua (Fruta)", category = "Frutas", quantity = 30.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Goiaba", category = "Frutas", quantity = 15.0, unit = "Kg", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Maracujá", category = "Frutas", quantity = 12.0, unit = "Kg", costPrice = 800.0, sellPrice = 1200.0, minStockThreshold = 5.0),

            // Legumes
            Product(name = "Tomate", category = "Legumes", quantity = 50.0, unit = "Kg", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Cebola", category = "Legumes", quantity = 45.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Batata", category = "Legumes", quantity = 60.0, unit = "Kg", costPrice = 450.0, sellPrice = 700.0, minStockThreshold = 5.0),
            Product(name = "Cenoura", category = "Legumes", quantity = 30.0, unit = "Kg", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Pepino", category = "Legumes", quantity = 25.0, unit = "Kg", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Couve", category = "Legumes", quantity = 30.0, unit = "UN", costPrice = 200.0, sellPrice = 350.0, minStockThreshold = 5.0),
            Product(name = "Alface", category = "Legumes", quantity = 20.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Pimento", category = "Legumes", quantity = 15.0, unit = "Kg", costPrice = 800.0, sellPrice = 1250.0, minStockThreshold = 5.0),
            Product(name = "Beringela", category = "Legumes", quantity = 12.0, unit = "Kg", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Quiabo", category = "Legumes", quantity = 25.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Gengibre", category = "Legumes", quantity = 10.0, unit = "Kg", costPrice = 1000.0, sellPrice = 1600.0, minStockThreshold = 5.0),
            Product(name = "Alho", category = "Legumes", quantity = 15.0, unit = "Kg", costPrice = 1200.0, sellPrice = 1900.0, minStockThreshold = 5.0),
            Product(name = "Batata-doce", category = "Legumes", quantity = 40.0, unit = "Kg", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Inhame", category = "Legumes", quantity = 20.0, unit = "Kg", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Mandioca", category = "Legumes", quantity = 35.0, unit = "Kg", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Abóbora", category = "Legumes", quantity = 15.0, unit = "Kg", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Jimboa (Folhas)", category = "Legumes", quantity = 30.0, unit = "Molho", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),

            // Padaria
            Product(name = "Pão", category = "Padaria", quantity = 200.0, unit = "UN", costPrice = 50.0, sellPrice = 80.0, minStockThreshold = 5.0),
            Product(name = "Bolo", category = "Padaria", quantity = 8.0, unit = "UN", costPrice = 1500.0, sellPrice = 2500.0, minStockThreshold = 5.0),
            Product(name = "Croissant", category = "Padaria", quantity = 30.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Biscoitos", category = "Padaria", quantity = 40.0, unit = "Pacote", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Tortas", category = "Padaria", quantity = 10.0, unit = "UN", costPrice = 1200.0, sellPrice = 1800.0, minStockThreshold = 5.0),
            Product(name = "Pão de Queijo", category = "Padaria", quantity = 15.0, unit = "Pacote", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Broa", category = "Padaria", quantity = 25.0, unit = "UN", costPrice = 100.0, sellPrice = 180.0, minStockThreshold = 5.0),
            Product(name = "Chikuanga", category = "Padaria", quantity = 20.0, unit = "UN", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),

            // Congelados
            Product(name = "Pizza", category = "Congelados", quantity = 12.0, unit = "UN", costPrice = 1500.0, sellPrice = 2400.0, minStockThreshold = 5.0),
            Product(name = "Batatas Fritas", category = "Congelados", quantity = 20.0, unit = "Pacote", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Nuggets", category = "Congelados", quantity = 15.0, unit = "Pacote", costPrice = 1000.0, sellPrice = 1600.0, minStockThreshold = 5.0),
            Product(name = "Hambúrguer", category = "Congelados", quantity = 18.0, unit = "Pacote", costPrice = 1200.0, sellPrice = 1900.0, minStockThreshold = 5.0),
            Product(name = "Vegetais Congelados", category = "Congelados", quantity = 25.0, unit = "Pacote", costPrice = 700.0, sellPrice = 1100.0, minStockThreshold = 5.0),

            // Higiene Pessoal
            Product(name = "Sabonete", category = "Higiene Pessoal", quantity = 80.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Shampoo", category = "Higiene Pessoal", quantity = 24.0, unit = "Frasco", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Condicionador", category = "Higiene Pessoal", quantity = 20.0, unit = "Frasco", costPrice = 900.0, sellPrice = 1450.0, minStockThreshold = 5.0),
            Product(name = "Pasta Dentária", category = "Higiene Pessoal", quantity = 35.0, unit = "Tubo", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Escova Dentária", category = "Higiene Pessoal", quantity = 40.0, unit = "UN", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Papel Higiénico", category = "Higiene Pessoal", quantity = 30.0, unit = "Pacote", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Desodorizante", category = "Higiene Pessoal", quantity = 25.0, unit = "Frasco", costPrice = 700.0, sellPrice = 1150.0, minStockThreshold = 5.0),
            Product(name = "Creme Corporal", category = "Higiene Pessoal", quantity = 18.0, unit = "Frasco", costPrice = 1200.0, sellPrice = 1900.0, minStockThreshold = 5.0),
            Product(name = "Lâmina de Barbear", category = "Higiene Pessoal", quantity = 30.0, unit = "Cartela", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Algodão", category = "Higiene Pessoal", quantity = 40.0, unit = "Pacote", costPrice = 200.0, sellPrice = 350.0, minStockThreshold = 5.0),

            // Limpeza
            Product(name = "Detergente", category = "Limpeza", quantity = 30.0, unit = "Frasco", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Sabão", category = "Limpeza", quantity = 100.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Lixívia", category = "Limpeza", quantity = 45.0, unit = "Garrafa", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Amaciador", category = "Limpeza", quantity = 20.0, unit = "Garrafa", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Lava Louça", category = "Limpeza", quantity = 35.0, unit = "Garrafa", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Lava Chão", category = "Limpeza", quantity = 25.0, unit = "Garrafa", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Esponjas", category = "Limpeza", quantity = 50.0, unit = "Pacote", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Baldes", category = "Limpeza", quantity = 15.0, unit = "UN", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Vassouras", category = "Limpeza", quantity = 18.0, unit = "UN", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Sacos de Lixo", category = "Limpeza", quantity = 40.0, unit = "Rolo", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),

            // Bebé
            Product(name = "Fraldas", category = "Bebé", quantity = 15.0, unit = "Pacote", costPrice = 2500.0, sellPrice = 3800.0, minStockThreshold = 5.0),
            Product(name = "Toalhitas", category = "Bebé", quantity = 35.0, unit = "Pacote", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Leite Infantil", category = "Bebé", quantity = 12.0, unit = "Lata", costPrice = 3500.0, sellPrice = 5200.0, minStockThreshold = 5.0),
            Product(name = "Papas", category = "Bebé", quantity = 20.0, unit = "Caixa", costPrice = 1200.0, sellPrice = 1850.0, minStockThreshold = 5.0),
            Product(name = "Champô Bebé", category = "Bebé", quantity = 15.0, unit = "Frasco", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),

            // Animais
            Product(name = "Ração para cães", category = "Animais", quantity = 10.0, unit = "Saco", costPrice = 3500.0, sellPrice = 5200.0, minStockThreshold = 5.0),
            Product(name = "Ração para gatos", category = "Animais", quantity = 12.0, unit = "Saco", costPrice = 3200.0, sellPrice = 4800.0, minStockThreshold = 5.0),
            Product(name = "Areia para gatos", category = "Animais", quantity = 8.0, unit = "Saco", costPrice = 1500.0, sellPrice = 2300.0, minStockThreshold = 5.0),
            Product(name = "Snacks", category = "Animais", quantity = 20.0, unit = "Pacote", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),

            // Utilidades Domésticas
            Product(name = "Copos", category = "Utilidades Domésticas", quantity = 15.0, unit = "Caixa", costPrice = 1200.0, sellPrice = 1800.0, minStockThreshold = 5.0),
            Product(name = "Pratos", category = "Utilidades Domésticas", quantity = 12.0, unit = "Caixa", costPrice = 1500.0, sellPrice = 2300.0, minStockThreshold = 5.0),
            Product(name = "Talheres", category = "Utilidades Domésticas", quantity = 18.0, unit = "Caixa", costPrice = 1000.0, sellPrice = 1550.0, minStockThreshold = 5.0),
            Product(name = "Panelas", category = "Utilidades Domésticas", quantity = 8.0, unit = "UN", costPrice = 2500.0, sellPrice = 3800.0, minStockThreshold = 5.0),
            Product(name = "Caixas Plásticas", category = "Utilidades Domésticas", quantity = 25.0, unit = "UN", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Papel Alumínio", category = "Utilidades Domésticas", quantity = 30.0, unit = "Rolo", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Película", category = "Utilidades Domésticas", quantity = 35.0, unit = "Rolo", costPrice = 300.0, sellPrice = 480.0, minStockThreshold = 5.0),

            // Escritório
            Product(name = "Papel A4", category = "Escritório", quantity = 20.0, unit = "Resma", costPrice = 1800.0, sellPrice = 2700.0, minStockThreshold = 5.0),
            Product(name = "Canetas", category = "Escritório", quantity = 12.0, unit = "Caixa", costPrice = 800.0, sellPrice = 1250.0, minStockThreshold = 5.0),
            Product(name = "Lápis", category = "Escritório", quantity = 15.0, unit = "Caixa", costPrice = 500.0, sellPrice = 800.0, minStockThreshold = 5.0),
            Product(name = "Cadernos", category = "Escritório", quantity = 40.0, unit = "UN", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Agrafadores", category = "Escritório", quantity = 10.0, unit = "UN", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),

            // Electrodomésticos
            Product(name = "Ventoinhas", category = "Electrodomésticos", quantity = 10.0, unit = "UN", costPrice = 5000.0, sellPrice = 7800.0, minStockThreshold = 5.0),
            Product(name = "Ferros", category = "Electrodomésticos", quantity = 8.0, unit = "UN", costPrice = 4000.0, sellPrice = 6300.0, minStockThreshold = 5.0),
            Product(name = "Torradeiras", category = "Electrodomésticos", quantity = 6.0, unit = "UN", costPrice = 4500.0, sellPrice = 7000.0, minStockThreshold = 5.0),
            Product(name = "Liquidificadores", category = "Electrodomésticos", quantity = 7.0, unit = "UN", costPrice = 5500.0, sellPrice = 8500.0, minStockThreshold = 5.0),
            Product(name = "Micro-ondas", category = "Electrodomésticos", quantity = 4.0, unit = "UN", costPrice = 15000.0, sellPrice = 22000.0, minStockThreshold = 5.0),

            // Cosméticos
            Product(name = "Perfumes", category = "Cosméticos", quantity = 15.0, unit = "Frasco", costPrice = 2500.0, sellPrice = 3900.0, minStockThreshold = 5.0),
            Product(name = "Maquilhagem", category = "Cosméticos", quantity = 20.0, unit = "UN", costPrice = 1000.0, sellPrice = 1600.0, minStockThreshold = 5.0),
            Product(name = "Cremes", category = "Cosméticos", quantity = 25.0, unit = "Frasco", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Batons", category = "Cosméticos", quantity = 30.0, unit = "UN", costPrice = 500.0, sellPrice = 850.0, minStockThreshold = 5.0),
            Product(name = "Esmaltes", category = "Cosméticos", quantity = 40.0, unit = "Frasco", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),

            // Tabacaria
            Product(name = "Cigarros", category = "Tabacaria", quantity = 50.0, unit = "Maço", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Isqueiros", category = "Tabacaria", quantity = 60.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Mortalhas", category = "Tabacaria", quantity = 40.0, unit = "Pacote", costPrice = 200.0, sellPrice = 350.0, minStockThreshold = 5.0),

            // Snacks e Cantina
            Product(name = "Coxinha", category = "Snacks e Cantina", quantity = 30.0, unit = "UN", costPrice = 200.0, sellPrice = 350.0, minStockThreshold = 5.0),
            Product(name = "Pastel", category = "Snacks e Cantina", quantity = 35.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Empada", category = "Snacks e Cantina", quantity = 25.0, unit = "UN", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Rissol", category = "Snacks e Cantina", quantity = 40.0, unit = "UN", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Sanduíche", category = "Snacks e Cantina", quantity = 20.0, unit = "UN", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Pipoca", category = "Snacks e Cantina", quantity = 45.0, unit = "Pacote", costPrice = 100.0, sellPrice = 180.0, minStockThreshold = 5.0),
            Product(name = "Amendoim Torrado", category = "Snacks e Cantina", quantity = 40.0, unit = "Pacote", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),
            Product(name = "Batata Frita (Porção)", category = "Snacks e Cantina", quantity = 15.0, unit = "Porção", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Bolo Fatia", category = "Snacks e Cantina", quantity = 18.0, unit = "Fatia", costPrice = 350.0, sellPrice = 550.0, minStockThreshold = 5.0),
            Product(name = "Refeição Pronta/Marmita", category = "Snacks e Cantina", quantity = 12.0, unit = "UN", costPrice = 1200.0, sellPrice = 1800.0, minStockThreshold = 5.0),
            Product(name = "Sumo Natural", category = "Snacks e Cantina", quantity = 25.0, unit = "Copo", costPrice = 250.0, sellPrice = 400.0, minStockThreshold = 5.0),
            Product(name = "Café Expresso", category = "Snacks e Cantina", quantity = 30.0, unit = "Chávena", costPrice = 150.0, sellPrice = 250.0, minStockThreshold = 5.0),

            // Produtos Regionais PALOP
            Product(name = "Kissangua", category = "Produtos Regionais PALOP", quantity = 25.0, unit = "Garrafa", costPrice = 300.0, sellPrice = 500.0, minStockThreshold = 5.0),
            Product(name = "Funge Pré-preparado", category = "Produtos Regionais PALOP", quantity = 30.0, unit = "Pacote", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Cachupa Pré-preparada", category = "Produtos Regionais PALOP", quantity = 20.0, unit = "Lata", costPrice = 800.0, sellPrice = 1300.0, minStockThreshold = 5.0),
            Product(name = "Tempero Muamba", category = "Produtos Regionais PALOP", quantity = 25.0, unit = "Pacote", costPrice = 400.0, sellPrice = 650.0, minStockThreshold = 5.0),
            Product(name = "Calulu Enlatado", category = "Produtos Regionais PALOP", quantity = 15.0, unit = "Lata", costPrice = 1000.0, sellPrice = 1600.0, minStockThreshold = 5.0),
            Product(name = "Óleo de Palma Vermelho", category = "Produtos Regionais PALOP", quantity = 18.0, unit = "Garrafa", costPrice = 800.0, sellPrice = 1250.0, minStockThreshold = 5.0),
            Product(name = "Feijão Catarino", category = "Produtos Regionais PALOP", quantity = 25.0, unit = "Kg", costPrice = 600.0, sellPrice = 950.0, minStockThreshold = 5.0),
            Product(name = "Feijão Manteiga (PALOP)", category = "Produtos Regionais PALOP", quantity = 28.0, unit = "Kg", costPrice = 700.0, sellPrice = 1100.0, minStockThreshold = 5.0)
        )

        for (product in seeds) {
            productDao.insertProduct(product)
        }

        // 4. Pre-populate sample sales matching today's revenue of exactly 48.250 Kz
        val s1Id = saleDao.insertSale(
            Sale(
                totalAmount = 12500.0,
                paymentMethod = "Dinheiro",
                profit = 2500.0,
                timestamp = System.currentTimeMillis() - (15 * 60 * 1000) // 15 minutes ago
            )
        ).toInt()
        saleDao.insertSaleItems(
            listOf(
                SaleItem(saleId = s1Id, productId = 111, productName = "Vinhos", quantity = 5.0, price = 2500.0)
            )
        )

        val s2Id = saleDao.insertSale(
            Sale(
                totalAmount = 35750.0,
                paymentMethod = "Multicaixa",
                profit = 7150.0,
                timestamp = System.currentTimeMillis() - (4 * 60 * 60 * 1000) // 4 hours ago
            )
        ).toInt()
        saleDao.insertSaleItems(
            listOf(
                SaleItem(saleId = s2Id, productId = 111, productName = "Vinhos", quantity = 3.0, price = 2500.0),
                SaleItem(saleId = s2Id, productId = 116, productName = "Champanhe", quantity = 2.0, price = 10000.0),
                SaleItem(saleId = s2Id, productId = 130, productName = "Leite Condensado", quantity = 5.0, price = 1000.0),
                SaleItem(saleId = s2Id, productId = 107, productName = "Sumos", quantity = 5.0, price = 500.0),
                SaleItem(saleId = s2Id, productId = 105, productName = "Água", quantity = 3.0, price = 250.0)
            )
        )

        val s3Id = saleDao.insertSale(
            Sale(
                totalAmount = 4200.0,
                paymentMethod = "Multicaixa",
                profit = 800.0,
                timestamp = System.currentTimeMillis() - (24 * 60 * 60 * 1000) // 24 hours ago
            )
        ).toInt()
        saleDao.insertSaleItems(
            listOf(
                SaleItem(saleId = s3Id, productId = 102, productName = "Molho Inglês", quantity = 2.0, price = 1250.0),
                SaleItem(saleId = s3Id, productId = 100, productName = "Massa de Alho", quantity = 1.0, price = 800.0),
                SaleItem(saleId = s3Id, productId = 106, productName = "Refrigerantes", quantity = 1.0, price = 400.0),
                SaleItem(saleId = s3Id, productId = 105, productName = "Água", quantity = 2.0, price = 250.0)
            )
        )

        // 5. Pre-populate sample fiados (5 clients, total exactly 12.000 Kz)
        val sampleFiados = listOf(
            Fiado(clientName = "Maria Silva", phone = "+244923123456", amount = 3000.0, dueDate = "2026-08-13", notes = "Prometeu pagar na sexta", isPaid = false),
            Fiado(clientName = "João Neto", phone = "+244912345678", amount = 2500.0, dueDate = "2026-08-14", notes = "Prometeu pagar ao fim do mês", isPaid = false),
            Fiado(clientName = "António José", phone = null, amount = 1500.0, dueDate = "2026-08-15", notes = "Amigo de infância", isPaid = false),
            Fiado(clientName = "Teresa Manuel", phone = "+244933456789", amount = 2000.0, dueDate = "2026-08-16", notes = "Dona de casa", isPaid = false),
            Fiado(clientName = "Carlos Lima", phone = null, amount = 3000.0, dueDate = "2026-08-17", notes = "Vizinho da loja", isPaid = false)
        )
        for (f in sampleFiados) {
            fiadoDao.insertFiado(f)
        }
    }
}
