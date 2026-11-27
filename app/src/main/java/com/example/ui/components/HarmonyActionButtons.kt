package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/**
 * HarmonyActionButtons
 * Jetpack Compose implementation of the rigid symmetric action buttons bar.
 * Follows HarmonyOS styling: extreme rounded pill shapes, identical width, soft premium shadows.
 */
@Composable
fun HarmonyActionButtons(
    onConfirm: () -> Unit,
    onCancel: () -> Unit,
    modifier: Modifier = Modifier,
    confirmText: String = "Confirmar",
    cancelText: String = "Cancelar",
    confirmButtonColor: Color = Color(0xFF009665),
    cancelButtonColor: Color = Color(0xFFF2F2F7),
    cancelTextColor: Color = Color(0xFF1C1C1E),
    confirmTextColor: Color = Color.White
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 16.dp, vertical = 12.dp)
            .navigationBarsPadding(),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        // Cancel Button (Harmony Lite Style)
        Card(
            modifier = Modifier
                .weight(1f)
                .height(50.dp)
                .clip(CircleShape)
                .clickable { onCancel() },
            shape = CircleShape,
            border = BorderStroke(1.dp, Color.Black.copy(alpha = 0.05f)),
            colors = CardDefaults.cardColors(containerColor = cancelButtonColor)
        ) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = cancelText,
                    color = cancelTextColor,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }

        // Confirm Button (Harmony Accent Style with Shadow)
        Card(
            modifier = Modifier
                .weight(1f)
                .height(50.dp)
                .shadow(
                    elevation = 4.dp,
                    shape = CircleShape,
                    clip = false,
                    ambientColor = confirmButtonColor,
                    spotColor = confirmButtonColor
                )
                .clip(CircleShape)
                .clickable { onConfirm() },
            shape = CircleShape,
            colors = CardDefaults.cardColors(containerColor = confirmButtonColor)
        ) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = confirmText,
                    color = confirmTextColor,
                    fontSize = 15.sp,
                    fontWeight = FontWeight.SemiBold
                )
            }
        }
    }
}
