package com.example.ui.utils

import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Typeface
import android.graphics.pdf.PdfDocument
import android.net.Uri
import android.widget.Toast
import androidx.core.content.FileProvider
import com.example.data.Fiado
import com.example.data.Product
import com.example.data.Sale
import java.io.File
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

object ExportHelper {

    private fun formatDate(timestamp: Long): String {
        val sdf = SimpleDateFormat("dd/MM/yyyy HH:mm", Locale.getDefault())
        return sdf.format(Date(timestamp))
    }

    private fun formatKz(amount: Double): String {
        return String.format(Locale.getDefault(), "%,.2f Kz", amount)
    }

    // =========================================================================
    // SALES EXPORT (SalesScreen)
    // =========================================================================

    fun exportSalesToExcel(context: Context, sales: List<Sale>, filter: String) {
        try {
            val csvBuilder = StringBuilder()
            // Excel-friendly UTF-8 BOM so Excel opens accented characters and currency properly
            csvBuilder.append('\ufeff')
            
            // Header
            csvBuilder.append("Relatório de Vendas - +Kandonga\n")
            csvBuilder.append("Filtro: ;${filter}\n")
            csvBuilder.append("Data de Exportação: ;${formatDate(System.currentTimeMillis())}\n")
            csvBuilder.append("Total de Vendas: ;${sales.size}\n")
            csvBuilder.append("Faturação Total: ;\"${formatKz(sales.sumOf { it.totalAmount })}\"\n")
            csvBuilder.append("Lucro Estimado: ;\"${formatKz(sales.sumOf { it.profit })}\"\n\n")

            // Columns
            csvBuilder.append("ID da Venda;Data e Hora;Cliente;Método de Pagamento;Valor Total;Lucro\n")

            for (sale in sales) {
                val client = sale.clientName ?: "Consumidor Final"
                csvBuilder.append("${sale.id};")
                csvBuilder.append("${formatDate(sale.timestamp)};")
                csvBuilder.append("${client.replace(";", ",")};")
                csvBuilder.append("${sale.paymentMethod};")
                csvBuilder.append("\"${formatKz(sale.totalAmount)}\";")
                csvBuilder.append("\"${formatKz(sale.profit)}\"\n")
            }

            val file = File(context.cacheDir, "Kandonga_Vendas_${filter}_${System.currentTimeMillis()}.csv")
            file.writeText(csvBuilder.toString(), Charsets.UTF_8)

            shareFile(context, file, "text/csv", "Exportar Vendas para Excel")
        } catch (e: Exception) {
            Toast.makeText(context, "Erro ao exportar Excel: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }

    fun exportSalesToPdf(context: Context, sales: List<Sale>, filter: String) {
        try {
            val pdfDocument = PdfDocument()
            var pageNum = 1
            var pageInfo = PdfDocument.PageInfo.Builder(595, 842, pageNum).create() // A4
            var page = pdfDocument.startPage(pageInfo)
            var canvas = page.canvas
            
            val paint = Paint()
            val textPaint = Paint().apply {
                color = Color.BLACK
                textSize = 10f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
            }
            
            val headerPaint = Paint().apply {
                color = Color.BLACK
                textSize = 11f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }

            // Draw header bar
            val brandPaint = Paint().apply {
                color = Color.parseColor("#7C2D12") // Kandonga Brown/Orange Accent
            }
            canvas.drawRect(0f, 0f, 595f, 65f, brandPaint)

            // Brand Text
            val brandTitlePaint = Paint().apply {
                color = Color.WHITE
                textSize = 20f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            canvas.drawText("+Kandonga", 24f, 40f, brandTitlePaint)
            
            val brandSubPaint = Paint().apply {
                color = Color.argb(204, 255, 255, 255)
                textSize = 11f
            }
            canvas.drawText("Relatório de Vendas ($filter)", 140f, 38f, brandSubPaint)

            // Meta Details
            var y = 95f
            canvas.drawText("Data de Exportação: ${formatDate(System.currentTimeMillis())}", 24f, y, textPaint)
            y += 16f
            canvas.drawText("Total de Transações: ${sales.size}", 24f, y, textPaint)
            y += 16f
            canvas.drawText("Faturação Total: ${formatKz(sales.sumOf { it.totalAmount })}", 24f, y, textPaint)
            y += 16f
            canvas.drawText("Lucro Total Estimado: ${formatKz(sales.sumOf { it.profit })}", 24f, y, textPaint)
            y += 30f

            // Table headers
            canvas.drawRect(24f, y - 15f, 571f, y + 5f, Paint().apply { color = Color.parseColor("#F2F2F7") })
            canvas.drawText("ID", 28f, y, headerPaint)
            canvas.drawText("Data/Hora", 60f, y, headerPaint)
            canvas.drawText("Cliente", 180f, y, headerPaint)
            canvas.drawText("Modo", 310f, y, headerPaint)
            canvas.drawText("Total", 420f, y, headerPaint)
            canvas.drawText("Lucro", 500f, y, headerPaint)
            y += 24f

            // Items
            for (sale in sales) {
                if (y > 780f) {
                    pdfDocument.finishPage(page)
                    pageNum++
                    pageInfo = PdfDocument.PageInfo.Builder(595, 842, pageNum).create()
                    page = pdfDocument.startPage(pageInfo)
                    canvas = page.canvas
                    y = 50f
                    
                    // Small header on secondary pages
                    canvas.drawRect(24f, y - 15f, 571f, y + 5f, Paint().apply { color = Color.parseColor("#F2F2F7") })
                    canvas.drawText("ID", 28f, y, headerPaint)
                    canvas.drawText("Data/Hora", 60f, y, headerPaint)
                    canvas.drawText("Cliente", 180f, y, headerPaint)
                    canvas.drawText("Modo", 310f, y, headerPaint)
                    canvas.drawText("Total", 420f, y, headerPaint)
                    canvas.drawText("Lucro", 500f, y, headerPaint)
                    y += 24f
                }

                val client = sale.clientName ?: "Consumidor Final"
                val dateStr = formatDate(sale.timestamp).substring(0, 10) // Date only for spacing

                canvas.drawText(sale.id.toString(), 28f, y, textPaint)
                canvas.drawText(dateStr, 60f, y, textPaint)
                canvas.drawText(if (client.length > 20) client.substring(0, 17) + "..." else client, 180f, y, textPaint)
                canvas.drawText(sale.paymentMethod, 310f, y, textPaint)
                canvas.drawText(formatKz(sale.totalAmount), 420f, y, textPaint)
                canvas.drawText(formatKz(sale.profit), 500f, y, textPaint)
                
                // Draw bottom divider line
                canvas.drawLine(24f, y + 6f, 571f, y + 6f, Paint().apply { color = Color.argb(31, 0, 0, 0) })
                y += 22f
            }

            pdfDocument.finishPage(page)
            val file = File(context.cacheDir, "MeuStock_Vendas_${filter}_${System.currentTimeMillis()}.pdf")
            file.outputStream().use { pdfDocument.writeTo(it) }
            pdfDocument.close()

            shareFile(context, file, "application/pdf", "Exportar Vendas para PDF")
        } catch (e: Exception) {
            Toast.makeText(context, "Erro ao exportar PDF: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }

    fun exportSalesToSms(context: Context, sales: List<Sale>, filter: String) {
        val totalAmount = sales.sumOf { it.totalAmount }
        val totalProfit = sales.sumOf { it.profit }
        val clientSummary = sales.take(5).joinToString("\n") { sale ->
            "· ID ${sale.id}: ${formatKz(sale.totalAmount)} (${sale.paymentMethod})"
        }

        val text = """
            *+KANDONGA - RELATÓRIO DE VENDAS*
            Filtro: $filter
            Exportado em: ${formatDate(System.currentTimeMillis())}
            
            Resumo Financeiro:
            - Total de Transações: ${sales.size}
            - Faturação Geral: ${formatKz(totalAmount)}
            - Lucro Total Estimado: ${formatKz(totalProfit)}
            
            Últimas Vendas:
            $clientSummary
            ${if (sales.size > 5) "· ... e mais ${sales.size - 5} transações." else ""}
            
            Gerado via +Kandonga App.
        """.trimIndent()

        shareTextViaSms(context, text)
    }

    // =========================================================================
    // GENERAL BUSINESS SUMMARY EXPORT (ReportsScreen)
    // =========================================================================

    fun exportBusinessSummaryToExcel(
        context: Context,
        products: List<Product>,
        sales: List<Sale>,
        fiados: List<Fiado>
    ) {
        try {
            val csvBuilder = StringBuilder()
            csvBuilder.append('\ufeff')

            val totalRevenue = sales.sumOf { it.totalAmount }
            val totalProfit = sales.sumOf { it.profit }
            val totalFiadoPending = fiados.filter { !it.isPaid }.sumOf { it.amount - it.paidAmount }

            // Title section
            csvBuilder.append("RELATÓRIO FINANCEIRO GERAL - +KANDONGA\n")
            csvBuilder.append("Data de Geração: ;${formatDate(System.currentTimeMillis())}\n")
            csvBuilder.append("Receita Total (Histórico): ;\"${formatKz(totalRevenue)}\"\n")
            csvBuilder.append("Lucro Total (Histórico): ;\"${formatKz(totalProfit)}\"\n")
            csvBuilder.append("Total de Fiados Ativos: ;\"${formatKz(totalFiadoPending)}\"\n\n")

            // Section 1: Stock de Produtos
            csvBuilder.append("=== INVENTÁRIO ATUAL (PRODUTOS) ===\n")
            csvBuilder.append("ID;Produto;Categoria;Quantidade;Preço de Custo;Preço de Venda;Valor Total de Venda\n")
            for (p in products) {
                val totalValue = p.quantity * p.sellPrice
                csvBuilder.append("${p.id};")
                csvBuilder.append("${p.name.replace(";", ",")};")
                csvBuilder.append("${p.category};")
                csvBuilder.append("${p.quantity} ${p.unit};")
                csvBuilder.append("\"${formatKz(p.costPrice)}\";")
                csvBuilder.append("\"${formatKz(p.sellPrice)}\";")
                csvBuilder.append("\"${formatKz(totalValue)}\"\n")
            }
            csvBuilder.append("\n")

            // Section 2: Fiados Pendentes
            csvBuilder.append("=== FIADOS (CONTAS A RECEBER) ===\n")
            csvBuilder.append("Cliente;Telemóvel;Valor de Dívida;Valor Pago;Valor Pendente;Data de Vencimento\n")
            for (f in fiados) {
                val pending = f.amount - f.paidAmount
                csvBuilder.append("${f.clientName.replace(";", ",")};")
                csvBuilder.append("${f.phone ?: "N/D"};")
                csvBuilder.append("\"${formatKz(f.amount)}\";")
                csvBuilder.append("\"${formatKz(f.paidAmount)}\";")
                csvBuilder.append("\"${formatKz(pending)}\";")
                csvBuilder.append("${f.dueDate}\n")
            }

            val file = File(context.cacheDir, "Kandonga_Relatorio_Geral_${System.currentTimeMillis()}.csv")
            file.writeText(csvBuilder.toString(), Charsets.UTF_8)

            shareFile(context, file, "text/csv", "Exportar Relatório Geral para Excel")
        } catch (e: Exception) {
            Toast.makeText(context, "Erro ao exportar Excel: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }

    fun exportBusinessSummaryToPdf(
        context: Context,
        products: List<Product>,
        sales: List<Sale>,
        fiados: List<Fiado>
    ) {
        try {
            val pdfDocument = PdfDocument()
            var pageNum = 1
            var pageInfo = PdfDocument.PageInfo.Builder(595, 842, pageNum).create()
            var page = pdfDocument.startPage(pageInfo)
            var canvas = page.canvas
            
            val paint = Paint()
            val textPaint = Paint().apply {
                color = Color.BLACK
                textSize = 9f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.NORMAL)
            }
            val titlePaint = Paint().apply {
                color = Color.BLACK
                textSize = 12f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }
            val headerPaint = Paint().apply {
                color = Color.BLACK
                textSize = 10f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            }

            // Draw header bar
            canvas.drawRect(0f, 0f, 595f, 65f, Paint().apply { color = Color.parseColor("#7C2D12") })
            canvas.drawText("+Kandonga", 24f, 40f, Paint().apply {
                color = Color.WHITE
                textSize = 20f
                typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            })
            canvas.drawText("Relatório Geral do Negócio", 140f, 38f, Paint().apply {
                color = Color.argb(204, 255, 255, 255)
                textSize = 11f
            })

            // Summary Info
            var y = 95f
            canvas.drawText("Data do Relatório: ${formatDate(System.currentTimeMillis())}", 24f, y, textPaint)
            y += 16f
            canvas.drawText("Faturação Total (Vendas): ${formatKz(sales.sumOf { it.totalAmount })}", 24f, y, textPaint)
            y += 16f
            canvas.drawText("Lucro Total Estimado: ${formatKz(sales.sumOf { it.profit })}", 24f, y, textPaint)
            y += 16f
            canvas.drawText("Total Fiados Pendentes: ${formatKz(fiados.filter { !it.isPaid }.sumOf { it.amount - it.paidAmount })}", 24f, y, textPaint)
            
            // Draw Section 1 Header: Products
            y += 35f
            canvas.drawText("INVENTÁRIO ATUAL DE STOCK", 24f, y, titlePaint)
            y += 15f
            
            canvas.drawRect(24f, y - 12f, 571f, y + 4f, Paint().apply { color = Color.parseColor("#E6F4EA") })
            canvas.drawText("Produto", 28f, y, headerPaint)
            canvas.drawText("Categoria", 160f, y, headerPaint)
            canvas.drawText("Qtd", 280f, y, headerPaint)
            canvas.drawText("Preço Custo", 360f, y, headerPaint)
            canvas.drawText("Preço Venda", 470f, y, headerPaint)
            y += 20f

            for (p in products.take(15)) { // limit to fit elegantly or paginate
                if (y > 780f) {
                    pdfDocument.finishPage(page)
                    pageNum++
                    pageInfo = PdfDocument.PageInfo.Builder(595, 842, pageNum).create()
                    page = pdfDocument.startPage(pageInfo)
                    canvas = page.canvas
                    y = 50f
                }

                canvas.drawText(if (p.name.length > 22) p.name.substring(0, 19) + "..." else p.name, 28f, y, textPaint)
                canvas.drawText(p.category, 160f, y, textPaint)
                canvas.drawText("${p.quantity} ${p.unit}", 280f, y, textPaint)
                canvas.drawText(formatKz(p.costPrice), 360f, y, textPaint)
                canvas.drawText(formatKz(p.sellPrice), 470f, y, textPaint)
                canvas.drawLine(24f, y + 4f, 571f, y + 4f, Paint().apply { color = Color.argb(15, 0, 0, 0) })
                y += 18f
            }

            // Draw Section 2 Header: Fiados Pending
            if (y > 650f) {
                pdfDocument.finishPage(page)
                pageNum++
                pageInfo = PdfDocument.PageInfo.Builder(595, 842, pageNum).create()
                page = pdfDocument.startPage(pageInfo)
                canvas = page.canvas
                y = 50f
            }

            y += 25f
            canvas.drawText("FIADOS ATIVOS (CONTAS A RECEBER)", 24f, y, titlePaint)
            y += 15f

            canvas.drawRect(24f, y - 12f, 571f, y + 4f, Paint().apply { color = Color.parseColor("#FFF0F0") })
            canvas.drawText("Cliente", 28f, y, headerPaint)
            canvas.drawText("Telemóvel", 180f, y, headerPaint)
            canvas.drawText("Valor Dívida", 290f, y, headerPaint)
            canvas.drawText("Valor Pago", 400f, y, headerPaint)
            canvas.drawText("Dívida Restante", 490f, y, headerPaint)
            y += 20f

            for (f in fiados.filter { !it.isPaid }.take(10)) {
                if (y > 780f) {
                    pdfDocument.finishPage(page)
                    pageNum++
                    pageInfo = PdfDocument.PageInfo.Builder(595, 842, pageNum).create()
                    page = pdfDocument.startPage(pageInfo)
                    canvas = page.canvas
                    y = 50f
                }

                val pending = f.amount - f.paidAmount
                canvas.drawText(f.clientName, 28f, y, textPaint)
                canvas.drawText(f.phone ?: "N/D", 180f, y, textPaint)
                canvas.drawText(formatKz(f.amount), 290f, y, textPaint)
                canvas.drawText(formatKz(f.paidAmount), 400f, y, textPaint)
                canvas.drawText(formatKz(pending), 490f, y, textPaint)
                canvas.drawLine(24f, y + 4f, 571f, y + 4f, Paint().apply { color = Color.argb(15, 0, 0, 0) })
                y += 18f
            }

            pdfDocument.finishPage(page)
            val file = File(context.cacheDir, "Kandonga_Relatorio_Geral_${System.currentTimeMillis()}.pdf")
            file.outputStream().use { pdfDocument.writeTo(it) }
            pdfDocument.close()

            shareFile(context, file, "application/pdf", "Exportar Relatório Geral para PDF")
        } catch (e: Exception) {
            Toast.makeText(context, "Erro ao exportar PDF: ${e.message}", Toast.LENGTH_LONG).show()
        }
    }

    fun exportBusinessSummaryToSms(
        context: Context,
        products: List<Product>,
        sales: List<Sale>,
        fiados: List<Fiado>
    ) {
        val totalRevenue = sales.sumOf { it.totalAmount }
        val totalProfit = sales.sumOf { it.profit }
        val pendingFiadoAmount = fiados.filter { !it.isPaid }.sumOf { it.amount - it.paidAmount }
        val lowStockCount = products.count { it.quantity <= it.minStockThreshold }

        val text = """
            *+KANDONGA - RESUMO GERAL DO NEGÓCIO*
            Exportado em: ${formatDate(System.currentTimeMillis())}
            
            Desempenho Geral:
            - Faturação: ${formatKz(totalRevenue)}
            - Lucro Total Estimado: ${formatKz(totalProfit)}
            - Fiados a Receber: ${formatKz(pendingFiadoAmount)}
            
            Inventário & Stock:
            - Total de Produtos: ${products.size}
            - Produtos com Baixo Stock: $lowStockCount
            
            Gerado automaticamente via App +Kandonga.
        """.trimIndent()

        shareTextViaSms(context, text)
    }

    // =========================================================================
    // INTRINSIC SHARE TRIGGERS
    // =========================================================================

    private fun shareFile(context: Context, file: File, mimeType: String, chooserTitle: String) {
        try {
            val authority = "${context.packageName}.fileprovider"
            val uri: Uri = FileProvider.getUriForFile(context, authority, file)
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = mimeType
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            context.startActivity(Intent.createChooser(intent, chooserTitle))
        } catch (e: Exception) {
            Toast.makeText(context, "Erro ao partilhar ficheiro: ${e.message}", Toast.LENGTH_SHORT).show()
        }
    }

    private fun shareTextViaSms(context: Context, text: String) {
        try {
            // Let's create an action view intent with sms: Uri for dedicated SMS apps
            val smsIntent = Intent(Intent.ACTION_VIEW).apply {
                data = Uri.parse("sms:")
                putExtra("sms_body", text)
            }
            context.startActivity(smsIntent)
        } catch (e: Exception) {
            // Fallback to standard share chooser
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "text/plain"
                putExtra(Intent.EXTRA_TEXT, text)
            }
            context.startActivity(Intent.createChooser(shareIntent, "Enviar via SMS/Redes Sociais"))
        }
    }
}
