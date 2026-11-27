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

@Composable
fun SupplierManagerDialog(
    showSupplierDialog: Boolean,
    onDismiss: () -> Unit,
    supplierList: androidx.compose.runtime.snapshots.SnapshotStateList<Supplier>,
    lang: String = "pt"
) {
    if (showSupplierDialog) {
        var supName by remember { mutableStateOf("") }
        var supCat by remember { mutableStateOf("") }
        var supPhone by remember { mutableStateOf("") }

        AlertDialog(
            onDismissRequest = onDismiss,
            title = { Text(Translations.get("Catálogo de Fornecedores", lang), fontWeight = FontWeight.Bold) },
            text = {
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(Translations.get("Lista de Fornecedores Cadastrados:", lang), fontSize = 12.sp, color = SlateSecondary)
                    Column(
                        modifier = Modifier
                            .weight(1f, fill = false)
                            .verticalScroll(rememberScrollState()),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        supplierList.forEach { supplier ->
                            Card(
                                colors = CardDefaults.cardColors(containerColor = SurfaceLow),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier
                                        .padding(10.dp)
                                        .fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Column(modifier = Modifier.weight(1f)) {
                                        Text(supplier.name, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text("${Translations.get("Categoria: ", lang)}${Translations.get(supplier.category, lang)} | Tel: ${supplier.phone}", fontSize = 11.sp, color = SlateSecondary)
                                    }
                                    IconButton(
                                        onClick = { supplierList.remove(supplier) },
                                        modifier = Modifier.size(24.dp)
                                    ) {
                                        Icon(imageVector = Icons.Default.Delete, contentDescription = Translations.get("Remover", lang), tint = Color.Red, modifier = Modifier.size(16.dp))
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(4.dp))
                    Text(Translations.get("Novo Fornecedor:", lang), fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    OutlinedTextField(
                        value = supName,
                        onValueChange = { supName = it },
                        placeholder = { Text(Translations.get("Nome da empresa", lang)) },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = supCat,
                        onValueChange = { supCat = it },
                        placeholder = { Text(Translations.get("Categoria (ex: Bebidas)", lang)) },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = supPhone,
                        onValueChange = { supPhone = it },
                        placeholder = { Text(Translations.get("Telemóvel", lang)) },
                        modifier = Modifier.fillMaxWidth()
                    )
                    Button(
                        onClick = {
                            if (supName.isNotBlank() && supCat.isNotBlank() && supPhone.isNotBlank()) {
                                supplierList.add(
                                    Supplier(
                                        id = supplierList.size + 1,
                                        name = supName,
                                        category = supCat,
                                        phone = supPhone,
                                        description = "Fornecedor de $supCat",
                                        address = "Luanda, Angola",
                                        workingHours = "Seg–Sáb · 08h00–17h00"
                                    )
                                )
                                supName = ""
                                supCat = ""
                                supPhone = ""
                            }
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                        shape = RoundedCornerShape(9999.dp),
                        modifier = Modifier.fillMaxWidth().height(48.dp)
                    ) {
                        Text(Translations.get("Adicionar Fornecedor", lang))
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = onDismiss,
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                    shape = RoundedCornerShape(9999.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text(Translations.get("Fechar", lang), fontWeight = FontWeight.Bold)
                }
            }
        )
    }
}


@Composable
fun ChangePasswordDialog(
    showDialog: Boolean,
    onDismiss: () -> Unit,
    viewModel: StockViewModel
) {
    if (!showDialog) return
    val context = LocalContext.current
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()

    var currentPassword by remember { mutableStateOf("") }
    var newPassword by remember { mutableStateOf("") }
    var confirmPassword by remember { mutableStateOf("") }

    var showCurrentPassword by remember { mutableStateOf(false) }
    var showNewPassword by remember { mutableStateOf(false) }
    var showConfirmPassword by remember { mutableStateOf(false) }

    var errorMessage by remember { mutableStateOf<String?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(40.dp)
                        .clip(CircleShape)
                        .background(Color(0xFFE8F5E9)),
                    contentAlignment = Alignment.Center
                ) {
                    Icon(
                        imageVector = Icons.Default.Lock,
                        contentDescription = null,
                        tint = Color(0xFF009665),
                        modifier = Modifier.size(22.dp)
                    )
                }
                Column {
                    Text(
                        text = Translations.get("Alterar Senha", lang),
                        fontSize = 18.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                    Text(
                        text = Translations.get("Atualizar senha de acesso ou código PIN", lang),
                        fontSize = 12.sp,
                        color = SlateSecondary
                    )
                }
            }
        },
        text = {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(vertical = 4.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                if (errorMessage != null) {
                    Surface(
                        color = Color(0xFFFEE2E2),
                        shape = RoundedCornerShape(8.dp),
                        border = BorderStroke(1.dp, Color(0xFFFCA5A5))
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 12.dp, vertical = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Icon(
                                imageVector = Icons.Default.ErrorOutline,
                                contentDescription = null,
                                tint = Color(0xFFDC2626),
                                modifier = Modifier.size(18.dp)
                            )
                            Text(
                                text = errorMessage ?: "",
                                color = Color(0xFFB91C1C),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.Medium
                            )
                        }
                    }
                }

                // Current Password Field
                OutlinedTextField(
                    value = currentPassword,
                    onValueChange = {
                        currentPassword = it
                        errorMessage = null
                    },
                    label = { Text(Translations.get("Senha Atual", lang)) },
                    placeholder = { Text("••••") },
                    singleLine = true,
                    visualTransformation = if (showCurrentPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                    trailingIcon = {
                        IconButton(onClick = { showCurrentPassword = !showCurrentPassword }) {
                            Icon(
                                imageVector = if (showCurrentPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                contentDescription = if (showCurrentPassword) "Hide" else "Show",
                                tint = SlateSecondary
                            )
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("change_password_current_field"),
                    shape = RoundedCornerShape(12.dp)
                )

                // New Password Field
                OutlinedTextField(
                    value = newPassword,
                    onValueChange = {
                        newPassword = it
                        errorMessage = null
                    },
                    label = { Text(Translations.get("Nova Senha", lang)) },
                    placeholder = { Text("••••") },
                    singleLine = true,
                    visualTransformation = if (showNewPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                    trailingIcon = {
                        IconButton(onClick = { showNewPassword = !showNewPassword }) {
                            Icon(
                                imageVector = if (showNewPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                contentDescription = if (showNewPassword) "Hide" else "Show",
                                tint = SlateSecondary
                            )
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("change_password_new_field"),
                    shape = RoundedCornerShape(12.dp)
                )

                // Confirm Password Field
                OutlinedTextField(
                    value = confirmPassword,
                    onValueChange = {
                        confirmPassword = it
                        errorMessage = null
                    },
                    label = { Text(Translations.get("Confirmar Nova Senha", lang)) },
                    placeholder = { Text("••••") },
                    singleLine = true,
                    visualTransformation = if (showConfirmPassword) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Password),
                    trailingIcon = {
                        IconButton(onClick = { showConfirmPassword = !showConfirmPassword }) {
                            Icon(
                                imageVector = if (showConfirmPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility,
                                contentDescription = if (showConfirmPassword) "Hide" else "Show",
                                tint = SlateSecondary
                            )
                        }
                    },
                    modifier = Modifier
                        .fillMaxWidth()
                        .testTag("change_password_confirm_field"),
                    shape = RoundedCornerShape(12.dp)
                )
            }
        },
        confirmButton = {
            Button(
                onClick = {
                    if (currentPassword.isBlank()) {
                        errorMessage = Translations.get("Por favor, insira a senha atual.", lang)
                        return@Button
                    }
                    if (newPassword.isBlank()) {
                        errorMessage = Translations.get("Por favor, insira a nova senha.", lang)
                        return@Button
                    }
                    if (newPassword.length < 4) {
                        errorMessage = Translations.get("A nova senha deve conter pelo menos 4 caracteres.", lang)
                        return@Button
                    }
                    if (newPassword != confirmPassword) {
                        errorMessage = Translations.get("A confirmação da senha não coincide com a nova senha.", lang)
                        return@Button
                    }

                    val success = viewModel.changePassword(currentPassword, newPassword)
                    if (success) {
                        Toast.makeText(
                            context,
                            Translations.get("Senha alterada com sucesso!", lang),
                            Toast.LENGTH_SHORT
                        ).show()
                        onDismiss()
                    } else {
                        errorMessage = Translations.get("A senha atual informada está incorreta.", lang)
                    }
                },
                colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF009665)),
                shape = RoundedCornerShape(100.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(48.dp)
                    .testTag("change_password_save_button")
            ) {
                Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = null,
                    tint = Color.White,
                    modifier = Modifier.size(18.dp)
                )
                Spacer(modifier = Modifier.width(8.dp))
                Text(
                    text = Translations.get("Guardar Senha", lang),
                    fontWeight = FontWeight.Bold,
                    color = Color.White
                )
            }
        },
        dismissButton = {
            OutlinedButton(
                onClick = onDismiss,
                shape = RoundedCornerShape(100.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(44.dp)
                    .testTag("change_password_cancel_button")
            ) {
                Text(
                    text = Translations.get("Cancelar", lang),
                    fontWeight = FontWeight.Medium
                )
            }
        },
        shape = RoundedCornerShape(20.dp)
    )
}


// Account Settings Modal (Profile View, Sales Goal Configuration, Data Reset)
@Composable
fun AccountSettingsDialog(
    viewModel: StockViewModel,
    dailyGoal: Double,
    supplierList: androidx.compose.runtime.snapshots.SnapshotStateList<Supplier>,
    onNavigateToSuppliers: () -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val currentRole by viewModel.userRole.collectAsStateWithLifecycle()
    val currentTheme by viewModel.appTheme.collectAsStateWithLifecycle()
    val currentLang by viewModel.appLanguage.collectAsStateWithLifecycle()

    // High fidelity state variables
    var ownerName by remember { mutableStateOf("Weza Labs") }
    var businessInfo by remember { mutableStateOf("Licença Ativa") }
    var phoneNum by remember { mutableStateOf("+244 923 000 000") }
    var businessLocation by remember { mutableStateOf("Luanda, Angola") }

    val followSystem by viewModel.followSystem.collectAsStateWithLifecycle()
    var isTrialExpiredSimulated by remember { mutableStateOf(false) }
    var showSubscriptionScreen by remember { mutableStateOf(false) }
    val subscriptionPlan by viewModel.userSubscriptionPlan.collectAsStateWithLifecycle()
    val subscriptionPeriod by viewModel.userSubscriptionPeriod.collectAsStateWithLifecycle()

    // Dialog state controllers
    var showProfileEditDialog by remember { mutableStateOf(false) }
    var showChangePasswordDialog by remember { mutableStateOf(false) }
    var showBranchDialog by remember { mutableStateOf(false) }
    var showSupplierDialog by remember { mutableStateOf(false) }
    var showBankDialog by remember { mutableStateOf(false) }
    var showGoalDialog by remember { mutableStateOf(false) }
    var showAboutDialog by remember { mutableStateOf(false) }
    var showSupportDialog by remember { mutableStateOf(false) }
    var showPrivacyPolicyDialog by remember { mutableStateOf(false) }
    var showLogoutConfirmDialog by remember { mutableStateOf(false) }

    // Dynamic bank values
    var bankNameText by remember { mutableStateOf("Banco BFA") }
    var ibanText by remember { mutableStateOf("AO06.0040.0000.1234.5678.9012.3") }
    var accountHolderText by remember { mutableStateOf("Weza Labs Comércio Geral") }

    // Lists for branches & suppliers (Interactive)
    val branchList = remember {
        mutableStateListOf(
            "Sede Principal — Maianga, Luanda",
            "Filial 1 — Talatona, Luanda",
            "Filial 2 — Viana, Luanda"
        )
    }

    // Main Full-screen Dialog Box
    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .windowInsetsPadding(WindowInsets.statusBars)
            ) {
                if (showSubscriptionScreen) {
                    SubscriptionScreen(
                        viewModel = viewModel,
                        onBack = { showSubscriptionScreen = false }
                    )
                } else {
                    // PREMIUM TOP HEADER
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                    IconButton(onClick = onDismiss) {
                        Icon(
                            imageVector = Icons.Default.ArrowBack,
                            contentDescription = translate("cancel", viewModel),
                            tint = MaterialTheme.colorScheme.onBackground,
                            modifier = Modifier.size(24.dp)
                        )
                    }
                    Spacer(modifier = Modifier.width(12.dp))
                    Text(
                        text = translate("settings", viewModel),
                        fontSize = 22.sp,
                        fontWeight = FontWeight.Bold,
                        color = MaterialTheme.colorScheme.onBackground
                    )
                }

                // CONTAINER WITH SCROLL TO PREVENT ANY LOCKUP
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .padding(horizontal = 16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // 1. BUSINESS PROFILE BANNER CARD (Reference Image 1 Style)
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier
                                .clickable { showProfileEditDialog = true }
                                .padding(16.dp)
                                .fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(16.dp),
                                modifier = Modifier.weight(1f)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(56.dp)
                                        .clip(CircleShape)
                                        .background(Color(0xFFE0F2FE)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(
                                        text = ownerName.take(2).uppercase(),
                                        fontSize = 20.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = Color(0xFF0284C7)
                                    )
                                }
                                Column {
                                    Text(
                                        text = ownerName,
                                        fontSize = 17.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                    Text(
                                        text = "$businessInfo — $businessLocation",
                                        fontSize = 12.sp,
                                        color = SlateSecondary
                                    )
                                    Text(
                                        text = phoneNum,
                                        fontSize = 11.sp,
                                        color = Color(0xFF0284C7),
                                        fontWeight = FontWeight.Medium
                                    )
                                }
                            }
                            Icon(
                                imageVector = Icons.Default.Edit,
                                contentDescription = "Editar Perfil",
                                tint = SlateSecondary.copy(alpha = 0.7f),
                                modifier = Modifier.size(18.dp)
                            )
                        }
                    }

                    // 2. GRUPO: CONTA & SEGURANÇA
                    Text(
                        text = Translations.get("Conta & Segurança", currentLang).uppercase(),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column {
                            Row(
                                modifier = Modifier
                                    .clickable { showChangePasswordDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth()
                                    .testTag("account_change_password_row"),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFE8F5E9)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Lock,
                                            contentDescription = null,
                                            tint = Color(0xFF009665),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Column {
                                        Text(
                                            text = Translations.get("Alterar Senha", currentLang),
                                            fontSize = 14.sp,
                                            fontWeight = FontWeight.Medium,
                                            color = MaterialTheme.colorScheme.onBackground
                                        )
                                        Text(
                                            text = Translations.get("Atualizar senha de acesso ou código PIN", currentLang),
                                            fontSize = 11.sp,
                                            color = SlateSecondary
                                        )
                                    }
                                }
                                Icon(
                                    imageVector = Icons.Default.KeyboardArrowRight,
                                    contentDescription = null,
                                    tint = SlateSecondary.copy(alpha = 0.5f)
                                )
                            }
                        }
                    }

                    // 3. GRUPO: ASSINATURA (Reference Image 2 Style)
                    Text(
                        text = translate("ASSINATURA", viewModel),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp)) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(12.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .size(40.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(if (subscriptionPlan != "teste_gratuito") Color(0xFFD1FAE5) else Color(0xFFEEF2F6)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Icon(
                                        imageVector = if (subscriptionPlan != "teste_gratuito") Icons.Default.CheckCircle else Icons.Default.CardGiftcard,
                                        contentDescription = null,
                                        tint = if (subscriptionPlan != "teste_gratuito") Color(0xFF059669) else Color(0xFF4F46E5),
                                        modifier = Modifier.size(22.dp)
                                    )
                                }
                                Column {
                                    Text(
                                        text = if (subscriptionPlan != "teste_gratuito") {
                                            if (subscriptionPlan == "basico") translate("Plano Básico Ativo", viewModel) else translate("Plano Profissional Ativo", viewModel)
                                        } else if (isTrialExpiredSimulated) {
                                            translate("Período de Teste Expirado", viewModel)
                                        } else {
                                            translate("Período de Teste Gratuito", viewModel)
                                        },
                                        fontSize = 15.sp,
                                        fontWeight = FontWeight.Bold,
                                        color = if (subscriptionPlan != "teste_gratuito") Color(0xFF059669) else if (isTrialExpiredSimulated) Color(0xFFDC2626) else MaterialTheme.colorScheme.onBackground
                                    )
                                    Text(
                                        text = if (subscriptionPlan != "teste_gratuito") {
                                            "${translate("Renovação", viewModel)} ${subscriptionPeriod.replaceFirstChar { it.uppercase() }} — ${translate("Ativo", viewModel)}"
                                        } else if (isTrialExpiredSimulated) {
                                            translate("Inscreva-se para reativar o acesso ao stock.", viewModel)
                                        } else {
                                            translate("30 dia(s) restante(s) de 30 dias.", viewModel)
                                        },
                                        fontSize = 12.sp,
                                        color = SlateSecondary
                                    )
                                }
                            }

                            Spacer(modifier = Modifier.height(16.dp))

                            Button(
                                onClick = {
                                    showSubscriptionScreen = true
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = if (subscriptionPlan != "teste_gratuito") Color(0xFF4F46E5) else Color(0xFF059669)),
                                shape = RoundedCornerShape(100.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Icon(
                                    imageVector = if (subscriptionPlan != "teste_gratuito") Icons.Default.Edit else Icons.Default.Star,
                                    contentDescription = null,
                                    tint = Color.White,
                                    modifier = Modifier.size(18.dp)
                                )
                                Spacer(modifier = Modifier.width(8.dp))
                                Text(
                                    text = if (subscriptionPlan != "teste_gratuito") translate("Gerir ou Alterar Plano", viewModel) else translate("Assinar Agora — Escolher Plano", viewModel),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 14.sp,
                                    color = Color.White
                                )
                            }

                            Spacer(modifier = Modifier.height(10.dp))

                            if (subscriptionPlan != "teste_gratuito") {
                                Text(
                                    text = translate("⚙ Cancelar Assinatura (Simular dev)", viewModel),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = SlateSecondary,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable {
                                            viewModel.updateSubscription("teste_gratuito", "mensal")
                                            Toast.makeText(context, Translations.get("Subscrição cancelada (simulação)!", viewModel.appLanguage.value), Toast.LENGTH_SHORT).show()
                                        }
                                )
                            } else {
                                Text(
                                    text = if (isTrialExpiredSimulated) translate("⚙ Desativar Simulação Trial (dev)", viewModel) else translate("⚙ Simular Trial Expirado (dev)", viewModel),
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.SemiBold,
                                    color = SlateSecondary,
                                    textAlign = TextAlign.Center,
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clickable {
                                            isTrialExpiredSimulated = !isTrialExpiredSimulated
                                            Toast.makeText(context, Translations.get("Simulação alterada!", viewModel.appLanguage.value), Toast.LENGTH_SHORT).show()
                                        }
                                )
                            }
                        }
                    }

                    // 3. GRUPO: GESTÃO DE NEGÓCIO
                    Text(
                        text = translate("GESTÃO DE NEGÓCIO", viewModel),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column {
                            // Gerir Estabelecimentos
                            Row(
                                modifier = Modifier
                                    .clickable { showBranchDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFFFF3E0)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Storefront,
                                            contentDescription = null,
                                            tint = Color(0xFFEF6C00),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Gerir Estabelecimento", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text("${branchList.size} ${translate("locais", viewModel)}", fontSize = 12.sp, color = SlateSecondary, modifier = Modifier.padding(end = 4.dp))
                                    Icon(imageVector = Icons.Default.KeyboardArrowRight, contentDescription = null, tint = SlateSecondary.copy(alpha = 0.5f))
                                }
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Fornecedores
                            Row(
                                modifier = Modifier
                                    .clickable { 
                                        onDismiss()
                                        onNavigateToSuppliers()
                                    }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFEDE7F6)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.LocalShipping,
                                            contentDescription = null,
                                            tint = Color(0xFF5E35B1),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Fornecedores", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text("${supplierList.size} ${translate("reg.", viewModel)}", fontSize = 12.sp, color = SlateSecondary, modifier = Modifier.padding(end = 4.dp))
                                    Icon(imageVector = Icons.Default.KeyboardArrowRight, contentDescription = null, tint = SlateSecondary.copy(alpha = 0.5f))
                                }
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Meta Diária
                            Row(
                                modifier = Modifier
                                    .clickable { showGoalDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFE8F5E9)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Adjust,
                                            contentDescription = null,
                                            tint = Color(0xFF2E7D32),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Meta de Vendas Diária", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(formatKz(dailyGoal), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF059669), modifier = Modifier.padding(end = 4.dp))
                                    Icon(imageVector = Icons.Default.KeyboardArrowRight, contentDescription = null, tint = SlateSecondary.copy(alpha = 0.5f))
                                }
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Gestão / Restaurar Dados
                            Row(
                                modifier = Modifier
                                    .clickable {
                                        viewModel.resetDatabase()
                                        Toast.makeText(context, Translations.get("Dados populados e restaurados!", viewModel.appLanguage.value), Toast.LENGTH_SHORT).show()
                                    }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFFFEBEE)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Storage,
                                            contentDescription = null,
                                            tint = Color(0xFFC62828),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Preencher / Restaurar Dados", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Icon(imageVector = Icons.Default.Refresh, contentDescription = null, tint = Color(0xFFC62828), modifier = Modifier.size(18.dp))
                            }
                        }
                    }

                    // 4. GRUPO: APARÊNCIA (Reference Image 2 Style)
                    Text(
                        text = translate("appearance", viewModel).uppercase(),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column {
                            // Modo Noturno
                            Row(
                                modifier = Modifier
                                    .padding(horizontal = 16.dp, vertical = 10.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFEFF6FF)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.DarkMode,
                                            contentDescription = null,
                                            tint = Color(0xFF2563EB),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(
                                        text = translate("dark_mode", viewModel),
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                }
                                val isDarkMode = currentTheme == "escuro"
                                Switch(
                                    checked = isDarkMode,
                                    onCheckedChange = { isDark ->
                                        viewModel.updateAppTheme(if (isDark) "escuro" else "claro")
                                        if (followSystem) {
                                            viewModel.updateFollowSystem(false)
                                        }
                                        Toast.makeText(context, "Tema atualizado!", Toast.LENGTH_SHORT).show()
                                    }
                                )
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Seguir Sistema
                            Row(
                                modifier = Modifier
                                    .padding(horizontal = 16.dp, vertical = 10.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFF0FDFA)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Settings,
                                            contentDescription = null,
                                            tint = Color(0xFF0D9488),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(
                                        text = translate("follow_system", viewModel),
                                        fontSize = 14.sp,
                                        fontWeight = FontWeight.Medium,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                }
                                Switch(
                                    checked = followSystem,
                                    onCheckedChange = {
                                        viewModel.updateFollowSystem(it)
                                        Toast.makeText(context, "Preferência do sistema ativada!", Toast.LENGTH_SHORT).show()
                                    }
                                )
                            }
                        }
                    }

                    // 5. GRUPO: IDIOMA (Reference Image 2 Style)
                    Text(
                        text = translate("language", viewModel).uppercase(),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column {
                            // Português (Angola)
                            val isPt = currentLang == "pt"
                            Row(
                                modifier = Modifier
                                    .clickable { viewModel.updateAppLanguage("pt") }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Text("🇦🇴", fontSize = 22.sp)
                                    Text(
                                        text = "Português",
                                        fontSize = 14.sp,
                                        fontWeight = if (isPt) FontWeight.Bold else FontWeight.Medium,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                }
                                if (isPt) {
                                    Icon(
                                        imageVector = Icons.Default.CheckCircle,
                                        contentDescription = "Ativo",
                                        tint = Color(0xFF009665)
                                    )
                                }
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Français
                            val isFr = currentLang == "fr"
                            Row(
                                modifier = Modifier
                                    .clickable { viewModel.updateAppLanguage("fr") }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Text("🇫🇷", fontSize = 22.sp)
                                    Text(
                                        text = "Français",
                                        fontSize = 14.sp,
                                        fontWeight = if (isFr) FontWeight.Bold else FontWeight.Medium,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                }
                                if (isFr) {
                                    Icon(
                                        imageVector = Icons.Default.CheckCircle,
                                        contentDescription = "Ativo",
                                        tint = Color(0xFF009665)
                                    )
                                }
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // English
                            val isEn = currentLang == "en"
                            Row(
                                modifier = Modifier
                                    .clickable { viewModel.updateAppLanguage("en") }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Text("🇬🇧", fontSize = 22.sp)
                                    Text(
                                        text = "English",
                                        fontSize = 14.sp,
                                        fontWeight = if (isEn) FontWeight.Bold else FontWeight.Medium,
                                        color = MaterialTheme.colorScheme.onBackground
                                    )
                                }
                                if (isEn) {
                                    Icon(
                                        imageVector = Icons.Default.CheckCircle,
                                        contentDescription = "Ativo",
                                        tint = Color(0xFF009665)
                                    )
                                }
                            }
                        }
                    }

                    // 6. GRUPO: PAGAMENTOS (Reference Image 1 Style)
                    Text(
                        text = translate("PAGAMENTOS", viewModel),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column {
                            // Multicaixa Express
                            Row(
                                modifier = Modifier
                                    .clickable { Toast.makeText(context, Translations.get("Multicaixa Express Ativo", viewModel.appLanguage.value), Toast.LENGTH_SHORT).show() }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFFFF3E0)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.CreditCard,
                                            contentDescription = null,
                                            tint = Color(0xFFE65100),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Multicaixa Express", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(100.dp))
                                        .background(Color(0xFFE6F4EA))
                                        .padding(horizontal = 12.dp, vertical = 4.dp)
                                ) {
                                    Text(translate("Activo", viewModel), fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF137333))
                                }
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Transferência Bancária
                            Row(
                                modifier = Modifier
                                    .clickable { showBankDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp),
                                    modifier = Modifier.weight(1f)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFE1F5FE)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.AccountBalance,
                                            contentDescription = null,
                                            tint = Color(0xFF0288D1),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Column {
                                        Text(translate("Transferência Bancária", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                        Text("$bankNameText — ${ibanText.take(15)}...", fontSize = 11.sp, color = SlateSecondary)
                                    }
                                }
                                Button(
                                    onClick = { showBankDialog = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFEDE7F6)),
                                    shape = RoundedCornerShape(100.dp),
                                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 6.dp),
                                    modifier = Modifier.height(32.dp)
                                ) {
                                    Text(translate("Configurar", viewModel), fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Color(0xFF5E35B1))
                                }
                            }
                        }
                    }

                    // 7. GRUPO: SUPORTE (Reference Image 1 Style)
                    Text(
                        text = translate("SUPORTE", viewModel),
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold,
                        color = SlateSecondary,
                        letterSpacing = 1.sp,
                        modifier = Modifier.padding(top = 4.dp, start = 4.dp)
                    )
                    Card(
                        colors = CardDefaults.cardColors(containerColor = SurfaceLowest),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column {
                            // Apoio ao Cliente Principal Row
                            Row(
                                modifier = Modifier
                                    .clickable { showSupportDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFE8F5E9)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.HeadsetMic,
                                            contentDescription = null,
                                            tint = Color(0xFF2E7D32),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Column {
                                        Text(translate("Apoio ao Cliente", viewModel), fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = MaterialTheme.colorScheme.onBackground)
                                        Text("WhatsApp • E-mail • Telefone", fontSize = 12.sp, color = SlateSecondary)
                                    }
                                }
                                Icon(imageVector = Icons.Default.KeyboardArrowRight, contentDescription = null, tint = SlateSecondary.copy(alpha = 0.5f))
                            }

                            // 3 Quick Action Contact Buttons (WhatsApp, E-mail, Telefone)
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(start = 16.dp, end = 16.dp, bottom = 12.dp),
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                // 1. WhatsApp Button
                                Surface(
                                    onClick = {
                                        try {
                                            val url = "https://api.whatsapp.com/send?phone=244946951866&text=Ol%C3%A1%2C%20preciso%20de%20apoio%20no%20aplicativo%20%2BKandonga"
                                            val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                                            context.startActivity(intent)
                                        } catch (e: Exception) {
                                            Toast.makeText(context, "A abrir WhatsApp: +244 946 951 866", Toast.LENGTH_SHORT).show()
                                        }
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFDCFCE7),
                                    border = BorderStroke(1.dp, Color(0xFF86EFAC)),
                                    modifier = Modifier.weight(1f).height(44.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxSize().padding(horizontal = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.Center
                                    ) {
                                        Icon(imageVector = Icons.Default.Chat, contentDescription = "WhatsApp", tint = Color(0xFF16A34A), modifier = Modifier.size(18.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("WhatsApp", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF15803D))
                                    }
                                }

                                // 2. E-mail Button
                                Surface(
                                    onClick = {
                                        try {
                                            val intent = android.content.Intent(android.content.Intent.ACTION_SENDTO).apply {
                                                data = android.net.Uri.parse("mailto:WezaLabs@gmail.com")
                                                putExtra(android.content.Intent.EXTRA_SUBJECT, "Apoio ao Cliente — +Kandonga")
                                            }
                                            context.startActivity(intent)
                                        } catch (e: Exception) {
                                            Toast.makeText(context, "E-mail: WezaLabs@gmail.com", Toast.LENGTH_SHORT).show()
                                        }
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFEFF6FF),
                                    border = BorderStroke(1.dp, Color(0xFFBFDBFE)),
                                    modifier = Modifier.weight(1f).height(44.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxSize().padding(horizontal = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.Center
                                    ) {
                                        Icon(imageVector = Icons.Default.Email, contentDescription = "E-mail", tint = Color(0xFF2563EB), modifier = Modifier.size(18.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("E-mail", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF1D4ED8))
                                    }
                                }

                                // 3. Telefone Button
                                Surface(
                                    onClick = {
                                        try {
                                            val intent = android.content.Intent(android.content.Intent.ACTION_DIAL, android.net.Uri.parse("tel:+244946951866"))
                                            context.startActivity(intent)
                                        } catch (e: Exception) {
                                            Toast.makeText(context, "Telefone: +244 946 951 866", Toast.LENGTH_SHORT).show()
                                        }
                                    },
                                    shape = RoundedCornerShape(12.dp),
                                    color = Color(0xFFF0FDF4),
                                    border = BorderStroke(1.dp, Color(0xFF99F6E4)),
                                    modifier = Modifier.weight(1f).height(44.dp)
                                ) {
                                    Row(
                                        modifier = Modifier.fillMaxSize().padding(horizontal = 6.dp),
                                        verticalAlignment = Alignment.CenterVertically,
                                        horizontalArrangement = Arrangement.Center
                                    ) {
                                        Icon(imageVector = Icons.Default.Call, contentDescription = "Telefone", tint = Color(0xFF0F766E), modifier = Modifier.size(18.dp))
                                        Spacer(modifier = Modifier.width(4.dp))
                                        Text("Telefone", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = Color(0xFF0F766E))
                                    }
                                }
                            }

                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Sobre o +Kandonga
                            Row(
                                modifier = Modifier
                                    .clickable { showAboutDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFFBE9E7)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Info,
                                            contentDescription = null,
                                            tint = Color(0xFF7C2D12),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Sobre o +Kandonga", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Icon(imageVector = Icons.Default.KeyboardArrowRight, contentDescription = null, tint = SlateSecondary.copy(alpha = 0.5f))
                            }
                            HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(horizontal = 16.dp))

                            // Política de Privacidade
                            Row(
                                modifier = Modifier
                                    .clickable { showPrivacyPolicyDialog = true }
                                    .padding(16.dp)
                                    .fillMaxWidth(),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(36.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0xFFEDE7F6)),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Icon(
                                            imageVector = Icons.Default.Security,
                                            contentDescription = null,
                                            tint = Color(0xFF5E35B1),
                                            modifier = Modifier.size(20.dp)
                                        )
                                    }
                                    Text(translate("Política de Privacidade", viewModel), fontSize = 14.sp, fontWeight = FontWeight.Medium, color = MaterialTheme.colorScheme.onBackground)
                                }
                                Icon(imageVector = Icons.Default.KeyboardArrowRight, contentDescription = null, tint = SlateSecondary.copy(alpha = 0.5f))
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    // 8. LOGOUT ACTION BUTTON
                    OutlinedButton(
                        onClick = { showLogoutConfirmDialog = true },
                        shape = RoundedCornerShape(100.dp),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(54.dp),
                        border = BorderStroke(1.dp, Color(0xFFFCA5A5)),
                        colors = ButtonDefaults.outlinedButtonColors(
                            containerColor = Color(0xFFFEF2F2),
                            contentColor = Color(0xFFDC2626)
                        )
                    ) {
                        Icon(
                            imageVector = Icons.Default.ExitToApp,
                            contentDescription = null,
                            tint = Color(0xFFDC2626),
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = translate("Terminar Sessão", viewModel),
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }

                    Spacer(modifier = Modifier.height(32.dp))
                }
            }
        }
    }
}

    // ==========================================
    // INTERACTIVE SUB-DIALOGS & SETTINGS PANELS
    // ==========================================

    // A. Profile Edit Dialog
    if (showProfileEditDialog) {
        var tempName by remember { mutableStateOf(ownerName) }
        var tempInfo by remember { mutableStateOf(businessInfo) }
        var tempPhone by remember { mutableStateOf(phoneNum) }
        var tempLoc by remember { mutableStateOf(businessLocation) }

        AlertDialog(
            onDismissRequest = { showProfileEditDialog = false },
            title = { Text("Editar Perfil Comercial", fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = tempName,
                        onValueChange = { tempName = it },
                        label = { Text("Nome do Negócio") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = tempInfo,
                        onValueChange = { tempInfo = it },
                        label = { Text("Status da Licença") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = tempPhone,
                        onValueChange = { tempPhone = it },
                        label = { Text("Contacto") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = tempLoc,
                        onValueChange = { tempLoc = it },
                        label = { Text("Cidade / Província") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f), modifier = Modifier.padding(vertical = 2.dp))
                    OutlinedButton(
                        onClick = {
                            showProfileEditDialog = false
                            showChangePasswordDialog = true
                        },
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("profile_change_password_button"),
                        shape = RoundedCornerShape(10.dp),
                        border = BorderStroke(1.dp, Color(0xFF009665))
                    ) {
                        Icon(
                            imageVector = Icons.Default.Lock,
                            contentDescription = null,
                            modifier = Modifier.size(18.dp),
                            tint = Color(0xFF009665)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = Translations.get("Alterar Senha", currentLang),
                            fontWeight = FontWeight.SemiBold,
                            color = Color(0xFF009665)
                        )
                    }
                }
            },
            confirmButton = {
                com.example.ui.components.HarmonyActionButtons(
                    confirmText = "Salvar",
                    cancelText = "Cancelar",
                    onConfirm = {
                        ownerName = tempName
                        businessInfo = tempInfo
                        phoneNum = tempPhone
                        businessLocation = tempLoc
                        showProfileEditDialog = false
                        Toast.makeText(context, "Perfil atualizado!", Toast.LENGTH_SHORT).show()
                    },
                    onCancel = { showProfileEditDialog = false },
                    modifier = Modifier.padding(top = 8.dp)
                )
            },
            dismissButton = null
        )
    }

    // Change Password Dialog
    if (showChangePasswordDialog) {
        ChangePasswordDialog(
            showDialog = showChangePasswordDialog,
            onDismiss = { showChangePasswordDialog = false },
            viewModel = viewModel
        )
    }

    // B. Branch Manager Dialog
    if (showBranchDialog) {
        var newBranch by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showBranchDialog = false },
            title = { Text("Gerir Estabelecimentos", fontWeight = FontWeight.Bold) },
            text = {
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Nossos Pontos de Venda:", fontSize = 12.sp, color = SlateSecondary)
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        branchList.forEach { branch ->
                            Card(
                                colors = CardDefaults.cardColors(containerColor = SurfaceLow),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    modifier = Modifier.padding(10.dp).fillMaxWidth(),
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text(branch, fontSize = 13.sp, modifier = Modifier.weight(1f))
                                    IconButton(
                                        onClick = {
                                            if (branchList.size > 1) {
                                                branchList.remove(branch)
                                            } else {
                                                Toast.makeText(context, "Deve manter ao menos 1 local!", Toast.LENGTH_SHORT).show()
                                            }
                                        },
                                        modifier = Modifier.size(24.dp)
                                    ) {
                                        Icon(imageVector = Icons.Default.Delete, contentDescription = "Eliminar", tint = Color.Red, modifier = Modifier.size(16.dp))
                                    }
                                }
                            }
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        OutlinedTextField(
                            value = newBranch,
                            onValueChange = { newBranch = it },
                            placeholder = { Text("Novo local (ex: Lobito)") },
                            modifier = Modifier.weight(1f)
                        )
                        IconButton(
                            onClick = {
                                if (newBranch.isNotBlank()) {
                                    branchList.add(newBranch)
                                    newBranch = ""
                                }
                            },
                            modifier = Modifier.background(Color(0xFF059669), CircleShape)
                        ) {
                            Icon(imageVector = Icons.Default.Add, contentDescription = "Adicionar", tint = Color.White)
                        }
                    }
                }
            },
            confirmButton = {
                Button(
                    onClick = { showBranchDialog = false },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                    shape = RoundedCornerShape(9999.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text("Fechar", fontWeight = FontWeight.Bold)
                }
            }
        )
    }



    // D. Bank Configuration Dialog
    if (showBankDialog) {
        var tempBankName by remember { mutableStateOf(bankNameText) }
        var tempIban by remember { mutableStateOf(ibanText) }
        var tempHolder by remember { mutableStateOf(accountHolderText) }

        AlertDialog(
            onDismissRequest = { showBankDialog = false },
            title = { Text("Configurar Transferência Bancária", fontWeight = FontWeight.Bold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    OutlinedTextField(
                        value = tempBankName,
                        onValueChange = { tempBankName = it },
                        label = { Text("Instituição Bancária") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = tempIban,
                        onValueChange = { tempIban = it },
                        label = { Text("IBAN") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = tempHolder,
                        onValueChange = { tempHolder = it },
                        label = { Text("Titular da Conta") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
            },
            confirmButton = {
                com.example.ui.components.HarmonyActionButtons(
                    confirmText = "Salvar",
                    cancelText = "Cancelar",
                    onConfirm = {
                        bankNameText = tempBankName
                        ibanText = tempIban
                        accountHolderText = tempHolder
                        showBankDialog = false
                        Toast.makeText(context, "Dados bancários atualizados!", Toast.LENGTH_SHORT).show()
                    },
                    onCancel = { showBankDialog = false },
                    confirmButtonColor = Color(0xFF059669),
                    modifier = Modifier.padding(top = 8.dp)
                )
            },
            dismissButton = null
        )
    }

    // E. Goal Dialog
    if (showGoalDialog) {
        var tempGoalStr by remember { mutableStateOf(dailyGoal.toInt().toString()) }

        AlertDialog(
            onDismissRequest = { showGoalDialog = false },
            title = { Text("Meta de Vendas Diária", fontWeight = FontWeight.Bold) },
            text = {
                OutlinedTextField(
                    value = tempGoalStr,
                    onValueChange = { tempGoalStr = it.filter { char -> char.isDigit() } },
                    label = { Text("Meta Diária (Kz)") },
                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                com.example.ui.components.HarmonyActionButtons(
                    confirmText = "Atualizar",
                    cancelText = "Cancelar",
                    onConfirm = {
                        val numeric = tempGoalStr.toDoubleOrNull() ?: dailyGoal
                        viewModel.updateDailySalesGoal(numeric)
                        showGoalDialog = false
                        Toast.makeText(context, "Meta de vendas salva!", Toast.LENGTH_SHORT).show()
                    },
                    onCancel = { showGoalDialog = false },
                    confirmButtonColor = Color(0xFF059669),
                    modifier = Modifier.padding(top = 8.dp)
                )
            },
            dismissButton = null
        )
    }

    // F. About Dialog
    if (showAboutDialog) {
        AlertDialog(
            onDismissRequest = { showAboutDialog = false },
            title = { Text("Sobre o +Kandonga", fontWeight = FontWeight.Bold) },
            text = {
                Column(
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Box(
                        modifier = Modifier
                            .size(72.dp)
                            .clip(RoundedCornerShape(18.dp))
                            .background(Color.White)
                            .border(1.dp, Color(0xFFE2E8F0), RoundedCornerShape(18.dp)),
                        contentAlignment = Alignment.Center
                    ) {
                        androidx.compose.foundation.Image(
                            painter = painterResource(id = R.drawable.img_kandonga_logo_1784609305580),
                            contentDescription = "+Kandonga Logo",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                    }
                    Text("+Kandonga", fontSize = 18.sp, fontWeight = FontWeight.Black, color = Color(0xFF7C2D12))
                    Text("Versão v2.4.1 Premium", fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    Text("Desenvolvido para empreendedores angolanos gerenciarem stock, vendas diárias e créditos (fiados) de forma offline e instantânea.", textAlign = TextAlign.Center, fontSize = 12.sp, color = SlateSecondary)
                    
                    OutlinedButton(
                        onClick = {
                            showAboutDialog = false
                            showSupportDialog = true
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(42.dp),
                        border = BorderStroke(1.dp, Color(0xFF16A34A).copy(alpha = 0.5f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF15803D))
                    ) {
                        Icon(imageVector = Icons.Default.HeadsetMic, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Apoio ao Cliente (WhatsApp, E-mail, Telefone)", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    }

                    OutlinedButton(
                        onClick = {
                            showAboutDialog = false
                            showPrivacyPolicyDialog = true
                        },
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.fillMaxWidth().height(42.dp),
                        border = BorderStroke(1.dp, Color(0xFF5E35B1).copy(alpha = 0.5f)),
                        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color(0xFF5E35B1))
                    ) {
                        Icon(imageVector = Icons.Default.Security, contentDescription = null, modifier = Modifier.size(16.dp))
                        Spacer(modifier = Modifier.width(6.dp))
                        Text("Políticas de Privacidade", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                    }

                    Text("Copyright © 2026 Weza Labs.", fontSize = 11.sp, color = SlateSecondary)
                }
            },
            confirmButton = {
                Button(
                    onClick = { showAboutDialog = false },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7C2D12)),
                    shape = RoundedCornerShape(9999.dp),
                    modifier = Modifier.fillMaxWidth().height(48.dp)
                ) {
                    Text("Fechar", fontWeight = FontWeight.Bold)
                }
            }
        )
    }

    // G. Customer Support Dialog (WhatsApp, E-mail, Telefone)
    if (showSupportDialog) {
        CustomerSupportDialog(
            viewModel = viewModel,
            onDismiss = { showSupportDialog = false }
        )
    }

    // H. Privacy Policy Dialog (Lei 22/11 de Angola & Google Play Compliance)
    if (showPrivacyPolicyDialog) {
        PrivacyPolicyDialog(
            viewModel = viewModel,
            onDismiss = { showPrivacyPolicyDialog = false }
        )
    }

    // I. Logout Confirm Dialog
    if (showLogoutConfirmDialog) {
        AlertDialog(
            onDismissRequest = { showLogoutConfirmDialog = false },
            title = { Text("Terminar Sessão?", fontWeight = FontWeight.Bold) },
            text = {
                Text("Deseja mesmo sair do aplicativo? O acesso será imediatamente bloqueado com o seu código PIN de segurança.", fontSize = 14.sp)
            },
            confirmButton = {
                com.example.ui.components.HarmonyActionButtons(
                    confirmText = "Confirmar",
                    cancelText = "Cancelar",
                    onConfirm = {
                        showLogoutConfirmDialog = false
                        viewModel.lockApp()
                        onDismiss()
                        Toast.makeText(context, "Sessão terminada!", Toast.LENGTH_SHORT).show()
                    },
                    onCancel = { showLogoutConfirmDialog = false },
                    confirmButtonColor = Color(0xFFDC2626),
                    modifier = Modifier.padding(top = 8.dp)
                )
            },
            dismissButton = null
        )
    }
}


// ==========================================
// COMPREHENSIVE PRIVACY POLICY MODAL DIALOG
// In Compliance with Lei n.º 22/11 (LPDP Angola) & Google Play Store Developer Policies
// ==========================================
@Composable
fun PrivacyPolicyDialog(
    viewModel: com.example.ui.StockViewModel,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val currentLang by viewModel.appLanguage.collectAsStateWithLifecycle()

    val policyTitle = when (currentLang) {
        "en" -> "Privacy & Data Protection Policy"
        "fr" -> "Politique de Confidentialité et Protection des Données"
        else -> "Política de Privacidade e Protecção de Dados"
    }

    val lastUpdated = when (currentLang) {
        "en" -> "Last Updated: August 2026 • Version 2.4.1"
        "fr" -> "Dernière mise à jour : Août 2026 • Version 2.4.1"
        else -> "Última Actualização: Agosto de 2026 • Versão 2.4.1"
    }

    val sharePolicyText = """
        +Kandonga / Meu Stock — Política de Privacidade e Protecção de Dados
        Weza Labs (Luanda, Angola)
        Conformidade com a Lei n.º 22/11 (Protecção de Dados Pessoais de Angola) e Google Play Policies.
        
        1. Princípio Offline-First: Todos os dados comerciais e de inventário residem no dispositivo do comerciante.
        2. Não Comercialização: Nunca vendemos ou partilhamos informações com terceiros.
        3. Permissões Transparentes: Armazenamento apenas para gerar PDF/Excel; Internet apenas para Gemini AI e App Check.
        4. Direitos do Titular: Acesso, rectificação, exportação e eliminação total a qualquer momento.
        
        Contacto: suporte@wezalabs.ao / WezaLabs@gmail.com
    """.trimIndent()

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .windowInsetsPadding(WindowInsets.statusBars)
            ) {
                // TOP HEADER
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        IconButton(onClick = onDismiss) {
                            Icon(
                                imageVector = Icons.Default.ArrowBack,
                                contentDescription = "Fechar",
                                tint = MaterialTheme.colorScheme.onBackground,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                        Column {
                            Text(
                                text = policyTitle,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onBackground,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = lastUpdated,
                                fontSize = 11.sp,
                                color = SlateSecondary
                            )
                        }
                    }

                    IconButton(
                        onClick = {
                            val intent = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(android.content.Intent.EXTRA_SUBJECT, "+Kandonga — Política de Privacidade")
                                putExtra(android.content.Intent.EXTRA_TEXT, sharePolicyText)
                            }
                            context.startActivity(android.content.Intent.createChooser(intent, "Partilhar Políticas de Privacidade"))
                        }
                    ) {
                        Icon(
                            imageVector = Icons.Default.Share,
                            contentDescription = "Partilhar",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                }

                HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f))

                // SCROLLABLE CONTENT BODY
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // COMPLIANCE HERO BADGE
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDF4)),
                        border = BorderStroke(1.dp, Color(0xFF86EFAC)),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color(0xFFDCFCE7)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.VerifiedUser,
                                    contentDescription = null,
                                    tint = Color(0xFF16A34A),
                                    modifier = Modifier.size(26.dp)
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Soberania dos Dados & Privacidade Garantida",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF15803D)
                                )
                                Text(
                                    text = "Conformidade integral com a Lei n.º 22/11 de Angola (LPDP) e os padrões internacionais de segurança do Google Play.",
                                    fontSize = 12.sp,
                                    color = Color(0xFF166534),
                                    lineHeight = 16.sp
                                )
                            }
                        }
                    }

                    // SECTION 1: RESPONSÁVEL E PRINCÍPIO OFFLINE-FIRST
                    PrivacySectionCard(
                        icon = Icons.Default.Business,
                        iconBg = Color(0xFFEFF6FF),
                        iconTint = Color(0xFF2563EB),
                        title = "1. Responsável pelo Tratamento e Arquitetura Offline-First",
                        content = "O aplicativo +Kandonga (também denominado \"Meu Stock\") é desenvolvido e operado pela Weza Labs, com sede em Luanda, República de Angola.\n\nA aplicação foi arquitetada sob o paradigma Privacy-First e Offline-First. Todas as operações diárias de gestão de stock, registo de vendas e cálculo de lucros são processadas e armazenadas localmente no seu dispositivo através de uma base de dados interna segura (Room Database / SQLite Sandbox)."
                    )

                    // SECTION 2: DADOS RECOLHIDOS E FINALIDADE
                    PrivacySectionCard(
                        icon = Icons.Default.Dataset,
                        iconBg = Color(0xFFF5F3FF),
                        iconTint = Color(0xFF7C3AED),
                        title = "2. Dados Tratados e Suas Finalidades",
                        content = "• Inventário e Produtos: Nomes de artigos, categorias, stocks mínimos, preços de compra e de venda para apuramento de margens comerciais.\n• Histórico de Vendas: Totais transacionados, formas de pagamento (Dinheiro, Multicaixa, Fiado) e datas de operação para balanço de caixa.\n• Gestão de Fiados (Crédito): Nomes e números de telefone de clientes registados voluntariamente pelo comerciante para controlo de pagamentos pendentes.\n• Perfil do Estabelecimento: Nome do negócio, contacto e IBAN para inclusão nas faturas térmicas e relatórios."
                    )

                    // SECTION 3: NÃO COMERCIALIZAÇÃO DE DADOS
                    PrivacySectionCard(
                        icon = Icons.Default.Security,
                        iconBg = Color(0xFFFEF2F2),
                        iconTint = Color(0xFFDC2626),
                        title = "3. Não Comercialização e Não Partilha de Dados",
                        content = "A Weza Labs NÃO vende, aluga, troca, comercializa nem disponibiliza as suas informações comerciais, dados financeiros ou listas de clientes a terceiros, anunciantes ou plataformas externas. Não utilizamos rastreadores publicitários (zero ad-tracking)."
                    )

                    // SECTION 4: PERMISSÕES DO DISPOSITIVO
                    PrivacySectionCard(
                        icon = Icons.Default.FolderShared,
                        iconBg = Color(0xFFFFFBEB),
                        iconTint = Color(0xFFD97706),
                        title = "4. Permissões de Sistema Solicitadas",
                        content = "• Armazenamento e Partilha de Ficheiros (FileProvider): Utilizado estritamente quando o utilizador solicita a geração ou envio de faturas e relatórios em PDF ou Excel (CSV).\n• Acesso à Internet: Utilizado para consultas pontuais ao Conselheiro Inteligente Gemini AI, validação de integridade criptográfica (Firebase App Check com reCAPTCHA) e verificação do estado da subscrição."
                    )

                    // SECTION 5: INTELIGÊNCIA ARTIFICIAL ÉTICA
                    PrivacySectionCard(
                        icon = Icons.Default.AutoAwesome,
                        iconBg = Color(0xFFFDF2F8),
                        iconTint = Color(0xFFDB2777),
                        title = "5. Uso Ético de Inteligência Artificial (Google Gemini)",
                        content = "Ao utilizar o módulo \"Conselheiro IA\", o aplicativo envia apenas resumos numéricos consolidados através de conexão encriptada TLS/HTTPS para formular recomendações de compras e gestão. Os seus dados confidenciais nunca são partilhados publicamente nem utilizados para treinar modelos abertos de inteligência artificial."
                    )

                    // SECTION 6: DIREITOS DO TITULAR
                    PrivacySectionCard(
                        icon = Icons.Default.Gavel,
                        iconBg = Color(0xFFF0FDF4),
                        iconTint = Color(0xFF059669),
                        title = "6. Direitos do Comerciante (Acesso, Retificação e Eliminação)",
                        content = "Nos termos da Lei n.º 22/11 de Angola, tem o direito total de:\n• Aceder e editar os seus dados a qualquer momento no catálogo e perfil.\n• Exportar todos os relatórios em formato universal (.csv / .pdf).\n• Eliminar permanentemente todos os registos locais através da opção \"Gestão de Dados -> Repor Base de Dados\" nas Definições."
                    )

                    // SECTION 7: SEGURANÇA E PROTEÇÃO
                    PrivacySectionCard(
                        icon = Icons.Default.Lock,
                        iconBg = Color(0xFFF1F5F9),
                        iconTint = Color(0xFF475569),
                        title = "7. Segurança da Informação e Código PIN",
                        content = "O aplicativo conta com bloqueio por código PIN numérico de 6 dígitos configurável pelo utilizador, impedindo o acesso indevido por terceiros que manuseiem o dispositivo. Todos os ficheiros da aplicação encontram-se isolados no sandbox do Android."
                    )

                    // SECTION 8: CONTACTO E DPO
                    PrivacySectionCard(
                        icon = Icons.Default.ContactSupport,
                        iconBg = Color(0xFFF3E8FF),
                        iconTint = Color(0xFF9333EA),
                        title = "8. Contactos do Encarregado de Proteção de Dados (DPO)",
                        content = "Para dúvidas, pedidos de assistência ou exercício de direitos sobre a privacidade dos seus dados, contacte a nossa equipa:\n\n• Entidade: Weza Labs\n• E-mail: suporte@wezalabs.ao / WezaLabs@gmail.com\n• Localização: Luanda, República de Angola"
                    )

                    Spacer(modifier = Modifier.height(16.dp))

                    // BOTTOM CONFIRM BUTTON
                    Button(
                        onClick = onDismiss,
                        shape = RoundedCornerShape(9999.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF059669)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(52.dp)
                    ) {
                        Icon(imageVector = Icons.Default.Check, contentDescription = null, tint = Color.White)
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Compreendi e Concordo",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                }
            }
        }
    }
}


// ==========================================
// CUSTOMER SUPPORT & CONTACT MODAL DIALOG
// 3 Direct Channels: WhatsApp, E-mail, Telefone
// ==========================================
@Composable
fun CustomerSupportDialog(
    viewModel: com.example.ui.StockViewModel,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val clipboardManager = androidx.compose.ui.platform.LocalClipboardManager.current
    val currentLang by viewModel.appLanguage.collectAsStateWithLifecycle()

    val titleText = when (currentLang) {
        "en" -> "Customer Support & Assistance"
        "fr" -> "Support Client & Assistance"
        else -> "Apoio ao Cliente & Suporte"
    }

    val subtitleText = when (currentLang) {
        "en" -> "Weza Labs Official Channels"
        "fr" -> "Canaux Officiels Weza Labs"
        else -> "Canais Oficiais da Weza Labs"
    }

    val shareContactText = """
        📞 Contactos de Apoio ao Cliente — +Kandonga (Weza Labs)
        
        • WhatsApp: +244 946 951 866
        • E-mail: WezaLabs@gmail.com / suporte@wezalabs.ao
        • Telefone: +244 946 951 866
        
        Horário: Segunda a Sábado, das 08h00 às 18h00 (Luanda, Angola)
    """.trimIndent()

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false)
    ) {
        Surface(
            modifier = Modifier.fillMaxSize(),
            color = MaterialTheme.colorScheme.background
        ) {
            Column(
                modifier = Modifier
                    .fillMaxSize()
                    .windowInsetsPadding(WindowInsets.statusBars)
            ) {
                // TOP BAR
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        IconButton(onClick = onDismiss) {
                            Icon(
                                imageVector = Icons.Default.ArrowBack,
                                contentDescription = "Fechar",
                                tint = MaterialTheme.colorScheme.onBackground,
                                modifier = Modifier.size(24.dp)
                            )
                        }
                        Column {
                            Text(
                                text = titleText,
                                fontSize = 18.sp,
                                fontWeight = FontWeight.Bold,
                                color = MaterialTheme.colorScheme.onBackground,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Text(
                                text = subtitleText,
                                fontSize = 12.sp,
                                color = SlateSecondary
                            )
                        }
                    }

                    IconButton(
                        onClick = {
                            val intent = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                                type = "text/plain"
                                putExtra(android.content.Intent.EXTRA_SUBJECT, "Contactos de Apoio — +Kandonga")
                                putExtra(android.content.Intent.EXTRA_TEXT, shareContactText)
                            }
                            context.startActivity(android.content.Intent.createChooser(intent, "Partilhar Contactos de Apoio"))
                        }
                    ) {
                        Icon(
                            imageVector = Icons.Default.Share,
                            contentDescription = "Partilhar Contactos",
                            tint = MaterialTheme.colorScheme.primary,
                            modifier = Modifier.size(22.dp)
                        )
                    }
                }

                HorizontalDivider(color = OutlineVariantBorder.copy(alpha = 0.5f))

                // SCROLLABLE BODY
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .fillMaxWidth()
                        .verticalScroll(rememberScrollState())
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(16.dp)
                ) {
                    // HERO STATUS CARD
                    Card(
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFF0FDF4)),
                        border = BorderStroke(1.dp, Color(0xFF86EFAC)),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            modifier = Modifier.padding(16.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(14.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(46.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color(0xFFDCFCE7)),
                                contentAlignment = Alignment.Center
                            ) {
                                Icon(
                                    imageVector = Icons.Default.HeadsetMic,
                                    contentDescription = null,
                                    tint = Color(0xFF16A34A),
                                    modifier = Modifier.size(26.dp)
                                )
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Equipa Weza Labs ao seu dispor",
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = Color(0xFF15803D)
                                )
                                Text(
                                    text = "Segunda a Sábado • 08h00 às 18h00 (Luanda)\nAtendimento humanizado para comerciantes e lojistas.",
                                    fontSize = 12.sp,
                                    color = Color(0xFF166534),
                                    lineHeight = 16.sp
                                )
                            }
                        }
                    }

                    // 1. WHATSAPP CONTACT CARD
                    SupportContactCard(
                        icon = Icons.Default.Chat,
                        iconBg = Color(0xFFDCFCE7),
                        iconTint = Color(0xFF16A34A),
                        channelName = "WhatsApp",
                        primaryValue = "+244 946 951 866",
                        description = "Atendimento prioritário e instantâneo por mensagem ou áudio para dúvidas de stock e vendas.",
                        actionLabel = "Conversar no WhatsApp",
                        actionColor = Color(0xFF16A34A),
                        onActionClick = {
                            try {
                                val url = "https://api.whatsapp.com/send?phone=244946951866&text=Ol%C3%A1%2C%20preciso%20de%20apoio%20no%20aplicativo%20%2BKandonga"
                                val intent = android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url))
                                context.startActivity(intent)
                            } catch (e: Exception) {
                                Toast.makeText(context, "A abrir WhatsApp: +244 946 951 866", Toast.LENGTH_SHORT).show()
                            }
                        },
                        onCopyClick = {
                            clipboardManager.setText(androidx.compose.ui.text.AnnotatedString("+244946951866"))
                            Toast.makeText(context, "Número do WhatsApp copiado!", Toast.LENGTH_SHORT).show()
                        }
                    )

                    // 2. E-MAIL CONTACT CARD
                    SupportContactCard(
                        icon = Icons.Default.Email,
                        iconBg = Color(0xFFEFF6FF),
                        iconTint = Color(0xFF2563EB),
                        channelName = "E-mail de Suporte",
                        primaryValue = "WezaLabs@gmail.com",
                        description = "Envio de relatórios, faturas, sugestões de melhorias e dúvidas técnicas aprofundadas.",
                        actionLabel = "Enviar E-mail",
                        actionColor = Color(0xFF2563EB),
                        onActionClick = {
                            try {
                                val intent = android.content.Intent(android.content.Intent.ACTION_SENDTO).apply {
                                    data = android.net.Uri.parse("mailto:WezaLabs@gmail.com")
                                    putExtra(android.content.Intent.EXTRA_SUBJECT, "Apoio ao Cliente — +Kandonga")
                                    putExtra(android.content.Intent.EXTRA_TEXT, "Olá equipa da Weza Labs,\n\nSolicito apoio relativamente ao aplicativo +Kandonga:")
                                }
                                context.startActivity(intent)
                            } catch (e: Exception) {
                                Toast.makeText(context, "E-mail: WezaLabs@gmail.com", Toast.LENGTH_SHORT).show()
                            }
                        },
                        onCopyClick = {
                            clipboardManager.setText(androidx.compose.ui.text.AnnotatedString("WezaLabs@gmail.com"))
                            Toast.makeText(context, "E-mail de suporte copiado!", Toast.LENGTH_SHORT).show()
                        }
                    )

                    // 3. TELEFONE CONTACT CARD
                    SupportContactCard(
                        icon = Icons.Default.Call,
                        iconBg = Color(0xFFF0FDF4),
                        iconTint = Color(0xFF0F766E),
                        channelName = "Telefone (Chamada Directa)",
                        primaryValue = "+244 946 951 866",
                        description = "Linha de apoio direto para emergências operacionais e esclarecimento imediato por voz.",
                        actionLabel = "Ligar Agora",
                        actionColor = Color(0xFF0F766E),
                        onActionClick = {
                            try {
                                val intent = android.content.Intent(android.content.Intent.ACTION_DIAL, android.net.Uri.parse("tel:+244946951866"))
                                context.startActivity(intent)
                            } catch (e: Exception) {
                                Toast.makeText(context, "Telefone: +244 946 951 866", Toast.LENGTH_SHORT).show()
                            }
                        },
                        onCopyClick = {
                            clipboardManager.setText(androidx.compose.ui.text.AnnotatedString("+244946951866"))
                            Toast.makeText(context, "Número de telefone copiado!", Toast.LENGTH_SHORT).show()
                        }
                    )

                    // ADDRESS & INFO FOOTER
                    Card(
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
                        border = BorderStroke(1.dp, OutlineVariantBorder),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Icon(
                                    imageVector = Icons.Default.LocationOn,
                                    contentDescription = null,
                                    tint = Color(0xFF7C2D12),
                                    modifier = Modifier.size(18.dp)
                                )
                                Text(
                                    text = "Sede da Weza Labs",
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold,
                                    color = MaterialTheme.colorScheme.onBackground
                                )
                            }
                            Text(
                                text = "Luanda, República de Angola • Desenvolvido com orgulho para o comércio angolano.",
                                fontSize = 12.sp,
                                color = SlateSecondary
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))

                    // DISMISS BUTTON
                    Button(
                        onClick = onDismiss,
                        shape = RoundedCornerShape(9999.dp),
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF7C2D12)),
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(50.dp)
                    ) {
                        Text(
                            text = "Fechar",
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Bold,
                            color = Color.White
                        )
                    }

                    Spacer(modifier = Modifier.height(24.dp))
                }
            }
        }
    }
}
