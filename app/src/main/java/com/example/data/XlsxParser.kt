package com.example.data

import android.util.Xml
import org.xmlpull.v1.XmlPullParser
import java.io.InputStream
import java.util.zip.ZipInputStream

data class ImportedProduct(
    val category: String,
    val subcategory: String,
    val name: String,
    val unit: String,
    val price: Double,
    val stock: Double
)

object XlsxParser {

    fun parseXlsxOrCsv(inputStream: InputStream, fileName: String): List<ImportedProduct> {
        return if (fileName.endsWith(".csv", ignoreCase = true)) {
            parseCsv(inputStream)
        } else {
            try {
                parseXlsx(inputStream)
            } catch (e: Exception) {
                e.printStackTrace()
                // If it fails, try CSV as fallback just in case
                emptyList()
            }
        }
    }

    private fun parseCsv(inputStream: InputStream): List<ImportedProduct> {
        val products = mutableListOf<ImportedProduct>()
        try {
            inputStream.bufferedReader().useLines { lines ->
                lines.forEachIndexed { index, line ->
                    if (index == 0) return@forEachIndexed // skip header
                    val parts = line.split(",", ";")
                    if (parts.size >= 4) {
                        val cat = parts.getOrNull(0)?.trim() ?: ""
                        val sub = parts.getOrNull(1)?.trim() ?: ""
                        val name = parts.getOrNull(2)?.trim() ?: ""
                        val unit = parts.getOrNull(3)?.trim() ?: ""
                        val price = parts.getOrNull(4)?.trim()?.toDoubleOrNull() ?: 1000.0
                        val stock = parts.getOrNull(5)?.trim()?.toDoubleOrNull() ?: 10.0
                        if (name.isNotEmpty()) {
                            products.add(ImportedProduct(cat, sub, name, unit, price, stock))
                        }
                    }
                }
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return products
    }

    private fun parseXlsx(inputStream: InputStream): List<ImportedProduct> {
        val zipInputStream = ZipInputStream(inputStream)
        var sharedStrings = listOf<String>()
        val cellValues = mutableMapOf<String, String>() // e.g., "A2" -> "Alimentação"
        val cellTypes = mutableMapOf<String, String>()  // e.g., "A2" -> "s"

        var entry = zipInputStream.nextEntry
        while (entry != null) {
            if (entry.name == "xl/sharedStrings.xml") {
                sharedStrings = parseSharedStrings(NonClosingInputStream(zipInputStream))
            } else if (entry.name == "xl/worksheets/sheet1.xml") {
                parseWorksheet(NonClosingInputStream(zipInputStream), cellValues, cellTypes)
            }
            zipInputStream.closeEntry()
            entry = zipInputStream.nextEntry
        }

        val products = mutableListOf<ImportedProduct>()
        // Excel rows are 1-based. Let's look up to 300 rows.
        for (row in 2..300) {
            val catRef = "A$row"
            val subRef = "B$row"
            val nameRef = "C$row"
            val unitRef = "D$row"
            val priceRef = "E$row"
            val stockRef = "F$row"

            val rawCat = getCellValue(catRef, cellValues, cellTypes, sharedStrings)
            val sub = getCellValue(subRef, cellValues, cellTypes, sharedStrings) ?: ""
            val name = getCellValue(nameRef, cellValues, cellTypes, sharedStrings)
            val unit = getCellValue(unitRef, cellValues, cellTypes, sharedStrings) ?: "UN"
            val priceStr = getCellValue(priceRef, cellValues, cellTypes, sharedStrings)
            val stockStr = getCellValue(stockRef, cellValues, cellTypes, sharedStrings)

            // If name is blank, we stop or skip
            if (name.isNullOrBlank()) {
                if (rawCat.isNullOrBlank()) {
                    // Both empty, we've likely hit the end
                    break
                }
                continue
            }

            val price = priceStr?.toDoubleOrNull() ?: 500.0
            val stock = stockStr?.toDoubleOrNull() ?: 0.0

            products.add(
                ImportedProduct(
                    category = rawCat ?: "Outros",
                    subcategory = sub,
                    name = name,
                    unit = unit,
                    price = price,
                    stock = stock
                )
            )
        }
        return products
    }

    private fun getCellValue(
        cellRef: String,
        cellValues: Map<String, String>,
        cellTypes: Map<String, String>,
        sharedStrings: List<String>
    ): String? {
        val rawValue = cellValues[cellRef] ?: return null
        val type = cellTypes[cellRef]
        return if (type == "s") {
            val idx = rawValue.toIntOrNull()
            if (idx != null && idx >= 0 && idx < sharedStrings.size) {
                sharedStrings[idx]
            } else {
                rawValue
            }
        } else {
            rawValue
        }
    }

    private fun parseSharedStrings(inputStream: InputStream): List<String> {
        val strings = mutableListOf<String>()
        val parser = Xml.newPullParser()
        parser.setInput(inputStream, "UTF-8")
        var eventType = parser.eventType
        var currentString = StringBuilder()
        var insideT = false

        while (eventType != XmlPullParser.END_DOCUMENT) {
            val tagName = parser.name
            when (eventType) {
                XmlPullParser.START_TAG -> {
                    if (tagName == "t") {
                        insideT = true
                        currentString.setLength(0)
                    }
                }
                XmlPullParser.TEXT -> {
                    if (insideT) {
                        currentString.append(parser.text)
                    }
                }
                XmlPullParser.END_TAG -> {
                    if (tagName == "t") {
                        insideT = false
                        strings.add(currentString.toString())
                    }
                }
            }
            eventType = parser.next()
        }
        return strings
    }

    private fun parseWorksheet(
        inputStream: InputStream,
        cellValues: MutableMap<String, String>,
        cellTypes: MutableMap<String, String>
    ) {
        val parser = Xml.newPullParser()
        parser.setInput(inputStream, "UTF-8")
        var eventType = parser.eventType
        var currentCellRef: String? = null
        var currentCellType: String? = null
        var insideV = false
        val vContent = StringBuilder()

        while (eventType != XmlPullParser.END_DOCUMENT) {
            val tagName = parser.name
            when (eventType) {
                XmlPullParser.START_TAG -> {
                    if (tagName == "c") {
                        currentCellRef = parser.getAttributeValue(null, "r")
                        currentCellType = parser.getAttributeValue(null, "t")
                    } else if (tagName == "v") {
                        insideV = true
                        vContent.setLength(0)
                    }
                }
                XmlPullParser.TEXT -> {
                    if (insideV) {
                        vContent.append(parser.text)
                    }
                }
                XmlPullParser.END_TAG -> {
                    if (tagName == "v") {
                        insideV = false
                        if (currentCellRef != null) {
                            cellValues[currentCellRef] = vContent.toString()
                            if (currentCellType != null) {
                                cellTypes[currentCellRef] = currentCellType
                            }
                        }
                    } else if (tagName == "c") {
                        currentCellRef = null
                        currentCellType = null
                    }
                }
            }
            eventType = parser.next()
        }
    }

    // Custom helper class to prevent closing ZipInputStream prematurely when sub-parsers close the stream
    private class NonClosingInputStream(private val delegate: InputStream) : InputStream() {
        override fun read(): Int = delegate.read()
        override fun read(b: ByteArray): Int = delegate.read(b)
        override fun read(b: ByteArray, off: Int, len: Int): Int = delegate.read(b, off, len)
        override fun skip(n: Long): Long = delegate.skip(n)
        override fun available(): Int = delegate.available()
        override fun close() {
            // Do not close delegate ZipInputStream!
        }
    }
}
