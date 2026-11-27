package com.example.data

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "products")
data class Product(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val name: String,
    val category: String, // e.g., "Alimentação", "Bebidas", "Outros"
    val quantity: Double, // can be kg, un, pacote etc
    val unit: String, // e.g., "kg", "un", "pacote"
    val costPrice: Double, // custo
    val sellPrice: Double, // venda
    val minStockThreshold: Double = 5.0
)

@Entity(tableName = "sales")
data class Sale(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val timestamp: Long = System.currentTimeMillis(),
    val totalAmount: Double,
    val paymentMethod: String, // "Dinheiro", "Fiado", "Multicaixa"
    val clientName: String? = null,
    val profit: Double
)

@Entity(tableName = "sale_items")
data class SaleItem(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val saleId: Int,
    val productId: Int,
    val productName: String,
    val quantity: Double,
    val price: Double
)

@Entity(tableName = "fiados")
data class Fiado(
    @PrimaryKey(autoGenerate = true) val id: Int = 0,
    val clientName: String,
    val phone: String? = null,
    val amount: Double,
    val paidAmount: Double = 0.0,
    val dueDate: String, // e.g., "2026-08-13"
    val notes: String? = null,
    val isPaid: Boolean = false,
    val createdAt: Long = System.currentTimeMillis()
)

data class Supplier(
    val id: Int = 0,
    val name: String,
    val category: String, // e.g., "Alimentação", "Bebidas", "Outros"
    val description: String,
    val address: String,
    val phone: String,
    val workingHours: String
)

