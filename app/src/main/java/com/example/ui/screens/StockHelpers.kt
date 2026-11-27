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

// Helper function to format currency in Kwanza (Kz)
fun formatKz(amount: Double): String {
    val formatter = NumberFormat.getNumberInstance(Locale("pt", "AO"))
    formatter.minimumFractionDigits = 2
    formatter.maximumFractionDigits = 2
    return "${formatter.format(amount)} Kz"
}

// Helper function to format currency without decimals in Kwanza (Kz)
fun formatKzNoDecimals(amount: Double): String {
    val formatter = NumberFormat.getNumberInstance(Locale("pt", "AO"))
    formatter.maximumFractionDigits = 0
    return "${formatter.format(amount)} Kz"
}

// Helper function to format currency compactly in Kwanza (e.g. 42k Kz)
fun formatCompactKz(amount: Double): String {
    val formatter = NumberFormat.getNumberInstance(Locale("pt", "AO"))
    formatter.maximumFractionDigits = 1
    return when {
        amount >= 1_000_000 -> "${formatter.format(amount / 1_000_000)}M Kz"
        amount >= 1_000 -> "${formatter.format(amount / 1_000)}k Kz"
        else -> "${formatter.format(amount)} Kz"
    }
}

@Composable
fun BarcodeIcon(tint: Color, modifier: Modifier = Modifier) {
    Row(
        modifier = modifier.size(24.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically
    ) {
        val barWidths = listOf(1.5.dp, 3.dp, 1.dp, 2.dp, 1.dp, 3.dp, 1.5.dp)
        barWidths.forEach { width ->
            Box(
                modifier = Modifier
                    .width(width)
                    .fillMaxHeight(0.7f)
                    .background(tint)
            )
            Spacer(modifier = Modifier.width(1.dp))
        }
    }
}

// Helper to format date
fun formatDate(timestamp: Long): String {
    val sdf = SimpleDateFormat("dd/MM/yyyy HH:mm", Locale.getDefault())
    return sdf.format(Date(timestamp))
}

// Helper to check if a Fiado is overdue compared to current date dynamically
fun isFiadoOverdue(fiado: Fiado): Boolean {
    if (fiado.isPaid) return false
    val todayStr = try {
        SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
    } catch (e: Exception) {
        "2026-07-20"
    }
    return fiado.dueDate < todayStr
}


fun formatDueDateString(dateStr: String): String {
    return try {
        val inputFormat = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
        val outputFormat = SimpleDateFormat("dd/MM/yyyy", Locale.getDefault())
        val date = inputFormat.parse(dateStr)
        if (date != null) outputFormat.format(date) else dateStr
    } catch (e: Exception) {
        dateStr
    }
}


// Data class to represent customer summaries
data class CustomerSummary(
    val name: String,
    val phone: String?,
    val outstandingBalance: Double,
    val totalPaid: Double,
    val unpaidCount: Int,
    val allFiados: List<Fiado>
)
