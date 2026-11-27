package com.example.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.List
import androidx.compose.material3.*
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties

@Composable
fun ExportSelectionDialog(
    title: String,
    lang: String = "pt",
    onDismiss: () -> Unit,
    onExportExcel: () -> Unit,
    onExportPdf: () -> Unit,
    onExportSms: () -> Unit
) {
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Card(
            modifier = Modifier
                .fillMaxWidth(0.9f)
                .wrapContentHeight(),
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color(0xFFFFFFFF))
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(24.dp),
                horizontalAlignment = Alignment.CenterHorizontally
            ) {
                // Header Row
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Text(
                        text = com.example.ui.screens.Translations.get(title, lang),
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Black,
                        color = Color(0xFF1C1C1E)
                    )
                    IconButton(
                        onClick = onDismiss,
                        modifier = Modifier.size(32.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Default.Close,
                            contentDescription = com.example.ui.screens.Translations.get("Fechar", lang),
                            tint = Color(0xFF8E8E93)
                        )
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))
                
                Text(
                    text = com.example.ui.screens.Translations.get("Escolha o formato desejado para exportar os seus dados com segurança e praticidade.", lang),
                    fontSize = 14.sp,
                    color = Color(0xFF515F74),
                    lineHeight = 20.sp,
                    modifier = Modifier.fillMaxWidth()
                )

                Spacer(modifier = Modifier.height(24.dp))

                // Option 1: Excel
                ExportOptionRow(
                    title = com.example.ui.screens.Translations.get("Exportar para Excel", lang),
                    subtitle = com.example.ui.screens.Translations.get("Ficheiro de folha de cálculo (.csv)", lang),
                    iconColor = Color(0xFF107C41),
                    backgroundColor = Color(0xFFE2F6EC),
                    onClick = {
                        onExportExcel()
                        onDismiss()
                    }
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Option 2: PDF
                ExportOptionRow(
                    title = com.example.ui.screens.Translations.get("Exportar para PDF", lang),
                    subtitle = com.example.ui.screens.Translations.get("Documento formatado pronto a imprimir (.pdf)", lang),
                    iconColor = Color(0xFFD32F2F),
                    backgroundColor = Color(0xFFFFEBEE),
                    onClick = {
                        onExportPdf()
                        onDismiss()
                    }
                )

                Spacer(modifier = Modifier.height(12.dp))

                // Option 3: SMS / WhatsApp
                ExportOptionRow(
                    title = com.example.ui.screens.Translations.get("Enviar via SMS / WhatsApp", lang),
                    subtitle = com.example.ui.screens.Translations.get("Resumo em texto para partilha rápida", lang),
                    iconColor = Color(0xFF007AFF),
                    backgroundColor = Color(0xFFE5F1FF),
                    onClick = {
                        onExportSms()
                        onDismiss()
                    }
                )
                
                Spacer(modifier = Modifier.height(16.dp))
            }
        }
    }
}

@Composable
fun ExportOptionRow(
    title: String,
    subtitle: String,
    iconColor: Color,
    backgroundColor: Color,
    onClick: () -> Unit
) {
    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = onClick),
        shape = RoundedCornerShape(16.dp),
        color = Color(0xFFF9F9FB),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color(0xFFF2F2F7))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .background(backgroundColor, RoundedCornerShape(12.dp)),
                contentAlignment = Alignment.Center
            ) {
                // We'll draw elegant characters representation for standard files
                val initial = when (iconColor) {
                    Color(0xFF107C41) -> "XLS"
                    Color(0xFFD32F2F) -> "PDF"
                    else -> "SMS"
                }
                Text(
                    text = initial,
                    color = iconColor,
                    fontSize = 12.sp,
                    fontWeight = FontWeight.Bold
                )
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(
                modifier = Modifier.weight(1f)
            ) {
                Text(
                    text = title,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.Bold,
                    color = Color(0xFF1C1C1E)
                )
                Spacer(modifier = Modifier.height(2.dp))
                Text(
                    text = subtitle,
                    fontSize = 12.sp,
                    color = Color(0xFF8E8E93)
                )
            }
        }
    }
}
