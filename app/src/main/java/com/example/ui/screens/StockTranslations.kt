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

object Translations {
    private val pt = mapOf(
        "quick_actions" to "Acções Rápidas",
        "app_title" to "+Kandonga",
        "greeting" to "Olá, João! Bom dia",
        "offline_mode" to "Modo Offline",
        "online_mode" to "Modo Online",
        "today" to "Hoje",
        "week" to "Semana",
        "month" to "Mês",
        "all" to "Todas",
        "revenue" to "Faturação",
        "profit" to "Lucro Estimado",
        "goals" to "Meta Diária",
        "products" to "Produtos",
        "sales" to "Vendas",
        "fiados" to "Fiados",
        "reports" to "Relatórios",
        "settings" to "Definições",
        "search_placeholder" to "Pesquisar produtos...",
        "checkout" to "Fechar Venda",
        "add_product" to "Novo Produto",
        "save" to "Confirmar",
        "cancel" to "Cancelar",
        "appearance" to "Aparência",
        "language" to "Idioma",
        "daily_sales_goal" to "Meta de Vendas Diária",
        "user_type" to "Tipo de Utilizador",
        "reset_data" to "Gestão de Dados",
        "reset_btn" to "Preencher / Restaurar Dados",
        "claro" to "Modo Claro",
        "escuro" to "Modo Escuro",
        "pt" to "Português",
        "en" to "English",
        "fr" to "Français",
        "save_settings" to "Guardar",
        "new_sale" to "Nova Venda",
        "order_summary" to "Resumo do Pedido",
        "payment_method" to "Forma de Pagamento",
        "cash" to "Dinheiro",
        "transfer" to "Transferência",
        "on_credit" to "Fiado",
        "select_customer" to "Selecionar Cliente",
        "search_customer_placeholder" to "Pesquisar cliente...",
        "sem_stock" to "Sem stock",
        "em_stock_suffix" to "em stock",
        "dark_mode" to "Modo Noturno",
        "follow_system" to "Seguir Sistema",
        "home" to "Início",
        "greeting_morning" to "Olá, Weza! Bom dia",
        "greeting_afternoon" to "Olá, Weza! Boa tarde",
        "greeting_evening" to "Olá, Weza! Boa noite",
        "offline_status" to "Modo Offline: Dados protegidos localmente",
        "online_status" to "Modo Online: Sincronizado",
        // Menu de Ações Rápidas (Quick Actions)
        "quick_add_sale" to "Adicionar Venda",
        "quick_add_product" to "Adicionar Produto",
        "quick_add_loan" to "Adicionar Fiado",
        // Menu de Relatórios e Filtros
        "daily" to "Diário",
        "monthly" to "Mensal",
        "annual" to "Anual",
        "total_revenue" to "Receita Total",
        "total_profit" to "Lucro Total",
        "margin" to "Margem",
        "dismiss_all" to "Dispensar tudo",
        // Títulos solicitados
        "Inventario" to "Inventário",
        "Inventário" to "Inventário",
        "vendas efectuadas" to "vendas efectuadas",
        "Vendas efectuadas" to "Vendas efectuadas",
        "vendas efetuadas" to "vendas efectuadas",
        "Vendas efetuadas" to "Vendas efectuadas",
        "Venda efectuada" to "Venda efectuada",
        "Venda efetuada" to "Venda efectuada",
        "Fiados" to "Fiados",
        "Fiados." to "Fiados.",
        "Fiados Pendentes" to "Fiados Pendentes",
        "Fornecedores Cadastrados" to "Fornecedores Cadastrados",
        "fornecedores cadastrados" to "fornecedores cadastrados",
        "Lista de Fornecedores Cadastrados:" to "Lista de Fornecedores Cadastrados:",
        "Lista de Fornecedores Cadastrados" to "Lista de Fornecedores Cadastrados",
        "fornecedores registados" to "fornecedores registados",
        "gestao de fiados" to "gestão de fiados",
        "gestão de fiados" to "gestão de fiados",
        "Gestão de Fiados" to "Gestão de Fiados",
        "Gestão de fiados" to "Gestão de fiados",
        "Gestão de Fiado" to "Gestão de Fiados",
        "pesquisar nome" to "pesquisar nome",
        "Pesquisar nome" to "Pesquisar nome",
        "Pesquisar por nome" to "Pesquisar por nome",
        "Pesquisar nome..." to "Pesquisar nome...",
        "Pesquisar nome ou categoria..." to "Pesquisar nome ou categoria...",
        "Pesquisar cliente por nome..." to "Pesquisar cliente por nome...",
        "vendas recentes" to "vendas recentes",
        "Vendas Recentes" to "Vendas Recentes",
        "Vendas recentes" to "Vendas recentes",
        "ver tudo" to "ver tudo",
        "Ver tudo" to "Ver tudo",
        "Ver Tudo" to "Ver Tudo",
        "notificações inteligentes" to "notificações inteligentes",
        "Notificações Inteligentes" to "Notificações Inteligentes",
        "Notificações inteligentes" to "Notificações inteligentes",
        "espandir e recolher" to "expandir e recolher",
        "expandir e recolher" to "expandir e recolher",
        "Expandir e recolher" to "Expandir e recolher",
        "Expandir e Recolher" to "Expandir e Recolher",
        "Expandir" to "Expandir",
        "Recolher" to "Recolher",
        "dispensar tudo" to "dispensar tudo",
        "Dispensar tudo" to "Dispensar tudo",
        "Dispensar Tudo" to "Dispensar Tudo",
        "Alterar Senha" to "Alterar Senha",
        "alterar senha" to "alterar senha",
        "Senha Atual" to "Senha Atual",
        "Nova Senha" to "Nova Senha",
        "Confirmar Nova Senha" to "Confirmar Nova Senha",
        "Guardar Senha" to "Guardar Senha",
        "Conta & Segurança" to "Conta & Segurança",
        "Segurança" to "Segurança",
        "Armazéns" to "Armazéns",
        "Alimentos" to "Alimentos",
        "Supermercados" to "Supermercados",
        "Lojas de Conveniência" to "Lojas de Conveniência"
    )

    private val en = mapOf(
        "quick_actions" to "Quick Actions",
        "app_title" to "+Kandonga",
        "greeting" to "Hello, João! Good morning",
        "offline_mode" to "Offline Mode",
        "online_mode" to "Online Mode",
        "today" to "Today",
        "week" to "Week",
        "month" to "Month",
        "all" to "All",
        "revenue" to "Revenue",
        "profit" to "Estimated Profit",
        "goals" to "Daily Goal",
        "products" to "Products",
        "sales" to "Sales",
        "fiados" to "Credits",
        "reports" to "Reports",
        "settings" to "Settings",
        "search_placeholder" to "Search products...",
        "checkout" to "Checkout",
        "add_product" to "New Product",
        "save" to "Confirm",
        "cancel" to "Cancel",
        "appearance" to "Appearance",
        "language" to "Language",
        "daily_sales_goal" to "Daily Sales Goal",
        "user_type" to "User Type",
        "reset_data" to "Data Management",
        "reset_btn" to "Populate / Restore Data",
        "claro" to "Light Mode",
        "escuro" to "Dark Mode",
        "pt" to "Portuguese",
        "en" to "English",
        "fr" to "French",
        "save_settings" to "Save",
        "new_sale" to "New Sale",
        "order_summary" to "Order Summary",
        "payment_method" to "Payment Method",
        "cash" to "Cash",
        "transfer" to "Bank Transfer",
        "on_credit" to "On Credit",
        "select_customer" to "Select Customer",
        "search_customer_placeholder" to "Search customer...",
        "sem_stock" to "Out of stock",
        "em_stock_suffix" to "in stock",
        "dark_mode" to "Night Mode",
        "follow_system" to "Follow System",
        "home" to "Home",
        "greeting_morning" to "Hello, Weza! Good morning",
        "greeting_afternoon" to "Hello, Weza! Good afternoon",
        "greeting_evening" to "Hello, Weza! Good evening",
        "offline_status" to "Offline Mode: Data protected locally",
        "online_status" to "Online Mode: Synchronized",
        // Menu de Ações Rápidas (Quick Actions)
        "quick_add_sale" to "Add Sale",
        "quick_add_product" to "Add Product",
        "quick_add_loan" to "Add Loan/Credit",
        // Menu de Relatórios e Filtros
        "daily" to "Daily",
        "monthly" to "Monthly",
        "annual" to "Annual",
        "total_revenue" to "Total Revenue",
        "total_profit" to "Total Profit",
        "margin" to "Margin",
        "dismiss_all" to "Dismiss all",
        // Requested titles
        "Inventario" to "Inventory",
        "Inventário" to "Inventory",
        "vendas efectuadas" to "completed sales",
        "Vendas efectuadas" to "Completed Sales",
        "vendas efetuadas" to "completed sales",
        "Vendas efetuadas" to "Completed Sales",
        "Venda efectuada" to "Sale completed",
        "Venda efetuada" to "Sale completed",
        "Fiados" to "Credits",
        "Fiados." to "Credits.",
        "Fiados Pendentes" to "Pending Credits",
        "Fornecedores Cadastrados" to "Registered Suppliers",
        "fornecedores cadastrados" to "registered suppliers",
        "Lista de Fornecedores Cadastrados:" to "List of Registered Suppliers:",
        "Lista de Fornecedores Cadastrados" to "List of Registered Suppliers",
        "fornecedores registados" to "registered suppliers",
        "gestao de fiados" to "credit management",
        "gestão de fiados" to "credit management",
        "Gestão de Fiados" to "Credit Management",
        "Gestão de fiados" to "Credit management",
        "Gestão de Fiado" to "Credit Management",
        "pesquisar nome" to "search name",
        "Pesquisar nome" to "Search name",
        "Pesquisar por nome" to "Search by name",
        "Pesquisar nome..." to "Search name...",
        "Pesquisar nome ou categoria..." to "Search name or category...",
        "Pesquisar cliente por nome..." to "Search customer by name...",
        "vendas recentes" to "recent sales",
        "Vendas Recentes" to "Recent Sales",
        "Vendas recentes" to "Recent sales",
        "ver tudo" to "view all",
        "Ver tudo" to "View all",
        "Ver Tudo" to "View All",
        "see all" to "view all",
        "See all" to "View all",
        "See All" to "View All",
        "View all" to "View all",
        "view all" to "view all",
        "View All" to "View All",
        "notificações inteligentes" to "smart notifications",
        "Notificações Inteligentes" to "Smart Notifications",
        "Notificações inteligentes" to "Smart notifications",
        "espandir e recolher" to "expand and collapse",
        "expandir e recolher" to "expand and collapse",
        "Expandir e recolher" to "Expand and collapse",
        "Expandir e Recolher" to "Expand and Collapse",
        "Expandir" to "Expand",
        "Recolher" to "Collapse",
        "dispensar tudo" to "dismiss all",
        "Dispensar tudo" to "Dismiss all",
        "Dispensar Tudo" to "Dismiss All",
        "Alterar Senha" to "Change Password",
        "alterar senha" to "change password",
        "Senha Atual" to "Current Password",
        "Nova Senha" to "New Password",
        "Confirmar Nova Senha" to "Confirm New Password",
        "Guardar Senha" to "Save Password",
        "Conta & Segurança" to "Account & Security",
        "Segurança" to "Security",
        "Armazéns" to "Warehouses",
        "Alimentos" to "Food / Groceries",
        "Supermercados" to "Supermarkets",
        "Lojas de Conveniência" to "Convenience Stores"
    )

    private val fr = mapOf(
        "quick_actions" to "Actions Rapides",
        "app_title" to "+Kandonga",
        "greeting" to "Bonjour, João!",
        "offline_mode" to "Mode Hors-ligne",
        "online_mode" to "Mode En-ligne",
        "today" to "Aujourd'hui",
        "week" to "Semaine",
        "month" to "Mois",
        "all" to "Tout",
        "revenue" to "Revenu",
        "profit" to "Bénéfice Estimé",
        "goals" to "Objectif Quotidien",
        "products" to "Produits",
        "sales" to "Ventes",
        "fiados" to "Crédits",
        "reports" to "Rapports",
        "settings" to "Paramètres",
        "search_placeholder" to "Rechercher des produits...",
        "checkout" to "Enregistrer la vente",
        "add_product" to "Nouveau Produit",
        "save" to "Confirmer",
        "cancel" to "Annuler",
        "appearance" to "Apparence",
        "language" to "Langue",
        "daily_sales_goal" to "Objectif de Vente Quotidien",
        "user_type" to "Type d'utilisateur",
        "reset_data" to "Gestion des Données",
        "reset_btn" to "Restaurer les Données",
        "claro" to "Mode Clair",
        "escuro" to "Mode Sombre",
        "pt" to "Portugais",
        "en" to "Anglais",
        "fr" to "Français",
        "save_settings" to "Enregistrer",
        "new_sale" to "Nouvelle Vente",
        "order_summary" to "Résumé de la Commande",
        "payment_method" to "Mode de Paiement",
        "cash" to "Espèces",
        "transfer" to "Virement Bancaire",
        "on_credit" to "À Crédit",
        "select_customer" to "Sélectionner Client",
        "search_customer_placeholder" to "Rechercher client...",
        "sem_stock" to "Rupture de stock",
        "em_stock_suffix" to "en stock",
        "dark_mode" to "Mode Nuit",
        "follow_system" to "Suivre le Système",
        "home" to "Accueil",
        "greeting_morning" to "Bonjour, Weza ! Bon matin",
        "greeting_afternoon" to "Bonjour, Weza ! Bon après-midi",
        "greeting_evening" to "Bonjour, Weza ! Bonsoir",
        "offline_status" to "Mode Hors-ligne : Données protégées localement",
        "online_status" to "Mode En ligne : Synchronisé",
        // Menu de Ações Rápidas (Quick Actions)
        "quick_add_sale" to "Ajouter Vente",
        "quick_add_product" to "Ajouter Produit",
        "quick_add_loan" to "Ajouter Crédit",
        // Menu de Relatórios e Filtros
        "daily" to "Quotidien",
        "monthly" to "Mensuel",
        "annual" to "Annuel",
        "total_revenue" to "Revenu Total",
        "total_profit" to "Bénéfice Total",
        "margin" to "Marge",
        "dismiss_all" to "Tout effacer",
        // Titres demandés
        "Inventario" to "Inventaire",
        "Inventário" to "Inventaire",
        "vendas efectuadas" to "ventes effectuées",
        "Vendas efectuadas" to "Ventes effectuées",
        "vendas efetuadas" to "ventes effectuées",
        "Vendas efetuadas" to "Ventes effectuées",
        "Venda efectuada" to "Vente effectuée",
        "Venda efetuada" to "Vente effectuée",
        "Fiados" to "Crédits",
        "Fiados." to "Crédits.",
        "Fiados Pendentes" to "Crédits en Attente",
        "Fornecedores Cadastrados" to "Fournisseurs Enregistrés",
        "fornecedores cadastrados" to "fournisseurs enregistrés",
        "Lista de Fornecedores Cadastrados:" to "Liste des Fournisseurs Enregistrés :",
        "Lista de Fornecedores Cadastrados" to "Liste des Fournisseurs Enregistrés",
        "fornecedores registados" to "fournisseurs enregistrés",
        "gestao de fiados" to "gestion des crédits",
        "gestão de fiados" to "gestion des crédits",
        "Gestão de Fiados" to "Gestion des Crédits",
        "Gestão de fiados" to "Gestion des crédits",
        "Gestão de Fiado" to "Gestion des Crédits",
        "pesquisar nome" to "rechercher par nom",
        "Pesquisar nome" to "Rechercher par nom",
        "Pesquisar por nome" to "Rechercher par nom",
        "Pesquisar nome..." to "Rechercher par nom...",
        "Pesquisar nome ou categoria..." to "Rechercher un nom ou une catégorie...",
        "Pesquisar cliente por nome..." to "Rechercher un client par nom...",
        "vendas recentes" to "ventes récentes",
        "Vendas Recentes" to "Ventes Récentes",
        "Vendas recentes" to "Ventes récentes",
        "ver tudo" to "voir tout",
        "Ver tudo" to "Voir tout",
        "Ver Tudo" to "Voir Tout",
        "notificações inteligentes" to "notifications intelligentes",
        "Notificações Inteligentes" to "Notifications Intelligentes",
        "Notificações inteligentes" to "Notifications intelligentes",
        "espandir e recolher" to "développer et réduire",
        "expandir e recolher" to "développer et réduire",
        "Expandir e recolher" to "Développer et réduire",
        "Expandir e Recolher" to "Développer et Réduire",
        "Expandir" to "Développer",
        "Recolher" to "Réduire",
        "dispensar tudo" to "tout effacer",
        "Dispensar tudo" to "Tout effacer",
        "Dispensar Tudo" to "Tout Effacer",
        "Alterar Senha" to "Changer le Mot de Passe",
        "alterar senha" to "changer le mot de passe",
        "Senha Atual" to "Mot de Passe Actuel",
        "Nova Senha" to "Nouveau Mot de Passe",
        "Confirmar Nova Senha" to "Confirmer le Nouveau Mot de Passe",
        "Guardar Senha" to "Enregistrer le Mot de Passe",
        "Conta & Segurança" to "Compte et Sécurité",
        "Segurança" to "Sécurité",
        "Armazéns" to "Entrepôts",
        "Alimentos" to "Alimentation",
        "Supermercados" to "Supermarchés",
        "Lojas de Conveniência" to "Magasins de Proximité"
    )

    fun get(key: String, lang: String): String {
        val currentLang = lang.lowercase().trim()
        if (currentLang != "en" && currentLang != "fr") {
            return pt[key] ?: key
        }
        val map = if (currentLang == "en") en else fr
        val specific = map[key]
        if (specific != null) return specific

        val auto = autoTranslate(key, currentLang)
        if (auto != key) return auto

        val ptVal = pt[key]
        if (ptVal != null) {
            val autoFromPt = autoTranslate(ptVal, currentLang)
            if (autoFromPt != ptVal) return autoFromPt
            return ptVal
        }

        return key
    }

    fun autoTranslate(text: String, lang: String): String {
        val currentLang = lang.lowercase().trim()
        if (currentLang != "fr" && currentLang != "en") return text
        
        val normalized = text.trim()
        
        if (currentLang == "fr") {
            return when (normalized) {
                // Categories
                "Alimentação" -> "Alimentation"
                "Animais" -> "Animaux"
                "Bebé" -> "Bébé"
                "Bebidas" -> "Boissons"
                "Carnes" -> "Viandes"
                "Congelados" -> "Surgelés"
                "Cosméticos" -> "Cosmétiques"
                "Electrodomésticos" -> "Électroménager"
                "Escritório" -> "Bureau"
                "Frutas" -> "Fruits"
                "Higiene Pessoal" -> "Hygiène Personnelle"
                "Lacticínios" -> "Produits laitiers"
                "Legumes" -> "Légumes"
                "Limpeza" -> "Nettoyage"
                "Padaria" -> "Boulangerie"
                "Peixaria" -> "Poissonnerie"
                "Produtos Regionais PALOP" -> "Produits Régionaux PALOP"
                "Snacks e Cantina" -> "Snacks et Cantine"
                "Tabacaria" -> "Bureau de tabac"
                "Utilidades Domésticas" -> "Ménage"
                "Outros" -> "Autres"
                "Categoria: Alimentação" -> "Catégorie: Alimentation"
                "Categoria: Bebidas" -> "Catégorie: Boissons"
                "Categoria: Limpeza" -> "Catégorie: Nettoyage"
                "Categoria: Outros" -> "Catégorie: Autres"
                
                // Units
                "UN" -> "U"
                "un" -> "u"
                "Kg" -> "Kg"
                "kg" -> "kg"
                "g" -> "g"
                "L" -> "L"
                "ml" -> "ml"
                "Pacote" -> "Paquet"
                "pacote" -> "paquet"
                "Caixa" -> "Boîte"
                "caixa" -> "boîte"
                "Frasco" -> "Flacon"
                "Lata" -> "Canette"
                "Saco" -> "Sac"
                "Rolo" -> "Rouleau"
                "Resma" -> "Rame"
                "Maço" -> "Paquet"
                "Porção" -> "Portion"
                "Fatia" -> "Tranche"
                "Chávena" -> "Tasse"
                "Copo" -> "Verre"
                "Garrafa" -> "Bouteille"
                
                // Form Fields & Details Screen
                "Detalhes do Produto" -> "Détails du Produit"
                "Visualizar e editar informações" -> "Visualiser et modifier les informations"
                "Stock Baixo" -> "Stock Faible"
                "Stock OK" -> "Stock OK"
                "Indicadores Principais" -> "Indicateurs Principaux"
                "Informações do Fornecedor" -> "Informations du Fournisseur"
                "Fornecedor Principal" -> "Fournisseur Principal"
                "Distribuidor Geral / Importador Local" -> "Distributeur Général / Importateur Local"
                "Editar Cadastro" -> "Modifier l'Enregistrement"
                "Nome do Produto *" -> "Nom du Produit *"
                "Nome do Produto" -> "Nom du Produit"
                "Nome" -> "Nom"
                "Ex: Arroz Luxo 5kg" -> "Ex: Riz Luxe 5kg"
                "Categoria *" -> "Catégorie *"
                "Quantidade *" -> "Quantité *"
                "Unidade" -> "Unité"
                "Custo (Kz) *" -> "Coût (Kz) *"
                "Venda (Kz) *" -> "Vente (Kz) *"
                "Limite de Alerta de Stock Baixo" -> "Limite d'Alerte Stock Bas"
                "Voltar" -> "Retour"
                "Stock" -> "Stock"
                "Venda" -> "Vente"
                "Custo" -> "Coût"
                "Margem" -> "Marge"
                "lucro" -> "bénéfice"
                
                // Export Dialog & Export Actions
                "Exportar Vendas" -> "Exporter les Ventes"
                "Exportar Fiados / Contas" -> "Exporter les Crédits / Comptes"
                "Exportar Relatório Geral" -> "Exporter le Rapport Général"
                "Exportar Recibo de Venda" -> "Exporter le Reçu de Vente"
                "Escolha o formato desejado para exportar os seus dados com segurança e praticidade." -> "Choisissez le format souhaité pour exporter vos données en toute sécurité et commodité."
                "Exportar para Excel" -> "Exporter vers Excel"
                "Ficheiro de folha de cálculo (.csv)" -> "Fichier de feuille de calcul (.csv)"
                "Exportar para PDF" -> "Exporter en PDF"
                "Documento formatado pronto a imprimir (.pdf)" -> "Document formaté prêt à imprimer (.pdf)"
                "Enviar via SMS / WhatsApp" -> "Envoyer via SMS / WhatsApp"
                "Resumo em texto para partilha rápida" -> "Résumé texte pour partage rapide"
                
                // General Buttons / Alerts
                "Confirmar" -> "Confirmer"
                "Cancelar" -> "Annuler"
                "Guardar" -> "Enregistrer"
                "Apagar" -> "Supprimer"
                "Editar" -> "Modifier"
                "Adicionar" -> "Ajouter"
                "Novo Produto" -> "Nouveau Produit"
                "Adicionar ao estoque" -> "Ajouter au stock"
                "Ler Código" -> "Scanner le Code"
                "Estoque" -> "Stock"
                "Sucesso" -> "Succès"
                "Erro" -> "Erreur"
                "Aviso" -> "Avertissement"
                "Fechar" -> "Fermer"
                
                // Messages & Placeholders
                "Preencha todos os campos obrigatórios" -> "Veuillez remplir tous les champs obligatoires"
                "Preço de venda deve ser maior que o preço de custo" -> "Le prix de vente doit être supérieur au prix d'achat"
                "Produto guardado com sucesso!" -> "Produit enregistré avec succès !"
                "Produto adicionado com sucesso!" -> "Produit ajouté avec succès !"
                "Tem a certeza que deseja apagar este produto?" -> "Êtes-vous sûr de vouloir supprimer ce produit ?"
                "Esta ação não pode ser desfeita." -> "Cette action ne peut pas être annulée."
                "Sem stock" -> "Rupture de stock"
                "em stock" -> "en stock"
                "Pesquisar produtos..." -> "Rechercher des produits..."
                "Pesquisar cliente..." -> "Rechercher un client..."
                "Introduza o PIN de 6 dígitos para aceder" -> "Entrez le PIN à 6 chiffres pour accéder"
                "+Kandonga" -> "+Kandonga"
                "Meu Stock" -> "+Kandonga"
                "PIN incorreto! Tente novamente." -> "Code PIN incorrect ! Réessayez."
                "Simular Perfil do Utilizador:" -> "Simuler le Profil Utilisateur :"
                "administrador" -> "administrateur"
                "vendedor" -> "vendeur"
                "Dica: O PIN de demonstração padrão é 123456" -> "Conseil : Le code PIN de démonstration par défaut est 123456"
                "ASSINATURA" -> "ABONNEMENT"
                "GESTÃO DE NEGÓCIO" -> "GESTION D'ENTREPRISE"
                "PAGAMENTOS" -> "PAIEMENTS"
                "SUPORTE" -> "SUPPORT"
                "APARÊNCIA" -> "APPARENCE"
                "IDIOMA" -> "LANGUE"
                "Período de Teste Expirado" -> "Période d'Essai Expirée"
                "Período de Teste Gratuito" -> "Période d'Essai Gratuite"
                "Inscreva-se para reativar o acesso ao stock." -> "Abonnez-vous pour réactiver l'accès au stock."
                "30 dia(s) restante(s) de 30 dias." -> "30 jour(s) restant(s) sur 30 jours."
                "Assinar Agora — Escolher Plano" -> "S'abonner Maintenant — Choisir un Plan"
                "⚙ Desativar Simulação Trial (dev)" -> "⚙ Désactiver la Simulation d'Essai (dev)"
                "⚙ Simular Trial Expirado (dev)" -> "⚙ Simuler un Essai Expiré (dev)"
                "Gerir Estabelecimento" -> "Gérer l'Établissement"
                "Fornecedores" -> "Fournisseurs"
                "Preencher / Restaurar Dados" -> "Restaurer les Données"
                "Multicaixa Express" -> "Multicaixa Express"
                "Transferência Bancária" -> "Virement Bancaire"
                "Activo" -> "Actif"
                "Configurar" -> "Configurer"
                "Apoio ao Cliente" -> "Service Client"
                "Sobre o +Kandonga" -> "À propos de +Kandonga"
                "Política de Privacidade" -> "Politique de Confidentialité"
                "Terminar Sessão" -> "Déconnexion"
                "Versão v2.4.1 Premium" -> "Version v2.4.1 Premium"
                "Desenvolvido para empreendedores angolanos gerenciarem stock, vendas diárias e créditos (fiados) de forma offline e instantânea." -> "Développé pour les entrepreneurs angolais pour gérer les stocks, les ventes quotidiennes et les crédits de manière hors ligne et instantanée."
                "Copyright © 2026 Weza Labs." -> "Copyright © 2026 Weza Labs."
                "locais" -> "sites"
                "reg." -> "enr."
                
                // Settings Screen Labels
                "Modo Claro" -> "Mode Clair"
                "Modo Escuro" -> "Mode Sombre"
                "Modo Noturno" -> "Mode Nuit"
                "Idioma" -> "Langue"
                "Aparência" -> "Apparence"
                "Meta de Vendas Diária" -> "Objectif de Vente Quotidien"
                "Tipo de Utilizador" -> "Type d'Utilisateur"
                "Gestão de Dados" -> "Gestion des Données"
                "Preencher / Restaurar Dados" -> "Restaurer les Données"
                "Português" -> "Portugais"
                "English" -> "Anglais"
                "Français" -> "Français"
                "Nova Venda" -> "Nouvelle Vente"
                "Resumo do Pedido" -> "Résumé de la Commande"
                "Forma de Pagamento" -> "Mode de Paiement"
                "Dinheiro" -> "Espèces"
                "Transferência" -> "Virement"
                "Selecionar Cliente" -> "Sélectionner Client"
                "Seguir Sistema" -> "Suivre le Système"
                "Modo Offline: Dados protegidos localmente" -> "Mode Hors-ligne : Données protégées localement"
                "Modo Online: Sincronizado" -> "Mode En ligne : Synchronisé"
                // Reports Screen translations
                "Área Restrita do Administrador" -> "Zone Restreinte de l'Administrateur"
                "Para ver e gerir relatórios detalhados, introduza o PIN." -> "Pour afficher et gérer les rapports détaillés, veuillez saisir le code PIN."
                "Gestão de Fiado" -> "Gestion du Crédit"
                "Ver e gerir contas a receber de clientes e avisos de cobrança." -> "Consulter et gérer les comptes clients à recevoir et les rappels de paiement."
                "Exportar" -> "Exporter"
                "Desempenho" -> "Performance"
                "Contas a Receber" -> "Comptes Débiteurs"
                "Métodos de Pagamento" -> "Modes de Paiement"
                "Produtos por Categoria" -> "Produits par Catégorie"
                "Avisos de Cobrança Rápidos" -> "Rappels de Paiement Rapides"
                "Nenhum fiado em aberto no momento." -> "Aucun crédit en cours pour le moment."
                "Vence" -> "Échéance"
                "Resta" -> "Reste"
                "Parcial" -> "Partiel"
                "Pendente" -> "En attente"
                "Pago" -> "Payé"
                "Todos" -> "Tous"
                "A Receber" -> "À recevoir"
                "Vencidos" -> "En retard"
                "Clientes" -> "Clients"
                "Pagos" -> "Payés"
                "Pesquisar cliente por nome..." -> "Rechercher un client par nom..."
                "Limpar" -> "Effacer"
                "Nenhum cliente encontrado." -> "Aucun client trouvé."
                "Sem vencimento" -> "Pas d'échéance"
                "Sem telefone" -> "Pas de téléphone"
                "Expandir detalhes" -> "Développer les détails"
                "pago" -> "payé"
                "Valor a pagar" -> "Montant à payer"
                "Pagamento de" -> "Paiement de"
                "registado!" -> "enregistré !"
                "Insira um valor válido!" -> "Saisissez un montant valide !"
                "Pagar" -> "Payer"
                "Partilhar:" -> "Partager :"
                "Olá" -> "Bonjour"
                "lembramos do seu saldo pendente de" -> "nous vous rappelons votre solde restant de"
                "no seu registo de fiado. Vencimento:" -> "sur votre compte de crédit. Échéance :"
                "Obrigado!" -> "Merci !"
                "informamos que tem um saldo pendente de" -> "nous vous informons que vous avez un solde restant de"
                "no seu registo de fiado. Obrigado!" -> "sur votre compte de crédit. Merci !"
                "FACTURA DE FIADO" -> "FACTURE DE CRÉDIT"
                "Cliente" -> "Client"
                "Dívida" -> "Dette"
                "TOTAL PENDENTE" -> "TOTAL RESTANT"
                "Partilhar Factura" -> "Partager la Facture"
                "A ligar à impressora Bluetooth térmica..." -> "Connexion à l'imprimante thermique Bluetooth..."
                "Impressão de Factura de Fiado concluída!" -> "Impression de la facture de crédit réussie !"
                "Menu de Ações" -> "Menu d'actions"
                "Ações Rápidas" -> "Actions Rapides"
                "Acções Rápidas" -> "Actions Rapides"
                "Início" -> "Accueil"
                "Vendas" -> "Ventes"
                "Produtos" -> "Produits"
                "Fiados" -> "Crédits"
                "Relatórios" -> "Rapports"
                "Créditos/Fiados Vencidos" -> "Crédits Échus"
                "fiados com data de vencimento ultrapassada." -> "crédits avec date d'échéance dépassée."
                "Resultados de Hoje" -> "Résultats d'Aujourd'hui"
                "Positivo" -> "Positif"
                "Baixo" -> "Faible"
                "Receita" -> "Revenu"
                "Lucro Est." -> "Bénéfice Est."
                "Restrito" -> "Restreint"
                "Meta Diária" -> "Objectif Quotidien"
                "Alerta de Stock Baixo" -> "Alerte Stock Faible"
                "produtos com estoque reduzido" -> "produits en stock réduit"
                "Ver Stock" -> "Voir le Stock"
                "Últimas Vendas" -> "Dernières Ventes"
                "Nenhuma venda registada hoje" -> "Aucune vente enregistrée aujourd'hui"
                "Ver todas" -> "Voir tout"
                "Vender" -> "Vendre"
                "Cobrar" -> "Encaisser"
                "Fiado" -> "Crédit"
                "Produto" -> "Produit"
                "Venda" -> "Vente"
                "Entrada de Stock" -> "Entrée de Stock"
                "Ler Código de Barras" -> "Scanner le Code-Barres"
                "Ponto de Venda" -> "Point de Vente"
                "Carrinho Vazio" -> "Panier Vide"
                "Adicione produtos ao carrinho para fechar a venda" -> "Ajoutez des produits au panier pour finaliser la vente"
                "Concluir Venda" -> "Finaliser la Vente"
                "Venda concluída com sucesso!" -> "Vente terminée avec succès !"
                "Recibo de Venda" -> "Reçu de Vente"
                "Comprovante fiscal digital" -> "Reçu fiscal numérique"
                "Exportar Recibo" -> "Exporter le Reçu"
                "PAGO" -> "PAYÉ"
                "Data:" -> "Date :"
                "Data" -> "Date"
                "Pagamento:" -> "Paiement :"
                "Pagamento" -> "Paiement"
                "Cliente:" -> "Client :"
                "ITENS VENDIDOS" -> "ARTICLES VENDUS"
                "Nenhum produto registrado nesta venda." -> "Aucun produit enregistré dans cette vente."
                "VALOR TOTAL:" -> "MONTANT TOTAL :"
                "Lucro Líquido:" -> "Bénéfice Net :"
                "Registar Fiado" -> "Enregistrer un Crédit"
                "Nome do Devedor *" -> "Nom du Débiteur *"
                "Contacto Telefónico" -> "Contact Téléphonique"
                "Valor do Fiado (Kz) *" -> "Montant du Crédit (Kz) *"
                "Data de Vencimento" -> "Date d'Échéance"
                "Observações / Itens levados" -> "Remarques / Articles emportés"
                "Fornecedores" -> "Fournisseurs"
                "registados" -> "enregistrés"
                "Pesquisar fornecedores..." -> "Rechercher des fournisseurs..."
                "Adicionar Fornecedor" -> "Ajouter un Fournisseur"
                "Registar Fornecedor" -> "Enregistrer un Fournisseur"
                "Nenhum fornecedor encontrado" -> "Aucun fournisseur trouvé"
                "Remover Fornecedor" -> "Supprimer le Fournisseur"
                "Entrar em Contacto" -> "Contacter le Fournisseur"
                "Insira as informações do novo parceiro comercial:" -> "Entrez les informations du nouveau partenaire commercial :"
                "Terminar Sessão?" -> "Se déconnecter ?"
                "Deseja mesmo sair do aplicativo? O acesso será imediatamente bloqueado com o seu código PIN de segurança." -> "Voulez-vous vraiment vous déconnecter ? L'accès sera immédiatement verrouillé par votre code PIN."
                "Sessão terminada!" -> "Session terminée !"
                "Sim" -> "Oui"
                "Não" -> "Non"
                // Requested titles
                "Inventario" -> "Inventaire"
                "Inventário" -> "Inventaire"
                "inventario" -> "inventaire"
                "inventário" -> "inventaire"
                "vendas efectuadas" -> "ventes effectuées"
                "Vendas efectuadas" -> "Ventes effectuées"
                "vendas efetuadas" -> "ventes effectuées"
                "Vendas efetuadas" -> "Ventes effectuées"
                "Venda efectuada" -> "Vente effectuée"
                "venda efectuada" -> "vente effectuée"
                "Venda efetuada" -> "Vente effectuée"
                "venda efetuada" -> "vente effectuée"
                "Fiados" -> "Crédits"
                "Fiados." -> "Crédits."
                "Fiados Pendentes" -> "Crédits en Attente"
                "fiados pendentes" -> "crédits en attente"
                "Fornecedores Cadastrados" -> "Fournisseurs Enregistrés"
                "fornecedores cadastrados" -> "fournisseurs enregistrés"
                "Lista de Fornecedores Cadastrados:" -> "Liste des Fournisseurs Enregistrés :"
                "Lista de Fornecedores Cadastrados" -> "Liste des Fournisseurs Enregistrés"
                "fornecedores registados" -> "fournisseurs enregistrés"
                "gestao de fiados" -> "gestion des crédits"
                "gestão de fiados" -> "gestion des crédits"
                "Gestão de Fiados" -> "Gestion des Crédits"
                "Gestão de fiados" -> "Gestion des crédits"
                "Gestão de Fiado" -> "Gestion des Crédits"
                "pesquisar nome" -> "rechercher par nom"
                "Pesquisar nome" -> "Rechercher par nom"
                "Pesquisar por nome" -> "Rechercher par nom"
                "pesquisar por nome" -> "rechercher par nom"
                "Pesquisar nome..." -> "Rechercher par nom..."
                "Pesquisar nome ou categoria..." -> "Rechercher un nom ou une catégorie..."
                "Pesquisar cliente por nome..." -> "Rechercher un client par nom..."
                "Pesquisar produto..." -> "Rechercher un produit..."
                "vendas recentes" -> "ventes récentes"
                "Vendas Recentes" -> "Ventes Récentes"
                "Vendas recentes" -> "Ventes recentes"
                "ver tudo" -> "voir tout"
                "Ver tudo" -> "Voir tout"
                "Ver Tudo" -> "Voir Tout"
                "notificações inteligentes" -> "notifications intelligentes"
                "Notificações Inteligentes" -> "Notifications Intelligentes"
                "Notificações inteligentes" -> "Notifications intelligentes"
                "espandir e recolher" -> "développer et réduire"
                "expandir e recolher" -> "développer et réduire"
                "Expandir e recolher" -> "Développer et réduire"
                "Expandir e Recolher" -> "Développer et Réduire"
                "Expandir" -> "Développer"
                "Recolher" -> "Réduire"
                "expandir" -> "développer"
                "recolher" -> "réduire"
                "dispensar tudo" -> "tout effacer"
                "Dispensar tudo" -> "Tout effacer"
                "Dispensar Tudo" -> "Tout Effacer"
                "Alterar Senha" -> "Changer le Mot de Passe"
                "alterar senha" -> "changer le mot de passe"
                "Senha Atual" -> "Mot de Passe Actuel"
                "Nova Senha" -> "Nouveau Mot de Passe"
                "Confirmar Nova Senha" -> "Confirmer le Nouveau Mot de Passe"
                "Guardar Senha" -> "Enregistrer le Mot de Passe"
                "Conta & Segurança" -> "Compte et Sécurité"
                "Segurança" -> "Sécurité"
                "Armazéns" -> "Entrepôts"
                "Alimentos" -> "Alimentation"
                "Supermercados" -> "Supermarchés"
                "Lojas de Conveniência" -> "Magasins de Proximité"
                else -> {
                    if (normalized.startsWith("Categoria: ")) {
                        val rest = normalized.substringAfter("Categoria: ")
                        "Catégorie: ${autoTranslate(rest, lang)}"
                    } else if (normalized.startsWith("Preço: ")) {
                        val rest = normalized.substringAfter("Preço: ")
                        "Prix: $rest"
                    } else {
                        text
                    }
                }
            }
        } else if (currentLang == "en") {
            return when (normalized) {
                // Categories
                "Alimentação" -> "Food"
                "Animais" -> "Animals"
                "Bebé" -> "Baby"
                "Bebidas" -> "Drinks"
                "Carnes" -> "Meats"
                "Congelados" -> "Frozen"
                "Cosméticos" -> "Cosmetics"
                "Electrodomésticos" -> "Appliances"
                "Escritório" -> "Office"
                "Frutas" -> "Fruits"
                "Higiene Pessoal" -> "Personal Hygiene"
                "Lacticínios" -> "Dairy"
                "Legumes" -> "Vegetables"
                "Limpeza" -> "Cleaning"
                "Padaria" -> "Bakery"
                "Peixaria" -> "Fishmonger"
                "Produtos Regionais PALOP" -> "PALOP Regional Products"
                "Snacks e Cantina" -> "Snacks & Canteen"
                "Tabacaria" -> "Tobacconist"
                "Utilidades Domésticas" -> "Housewares"
                "Outros" -> "Others"
                "Categoria: Alimentação" -> "Category: Food"
                "Categoria: Bebidas" -> "Category: Drinks"
                "Categoria: Limpeza" -> "Category: Cleaning"
                "Categoria: Outros" -> "Category: Others"
                
                // Units
                "UN" -> "UN"
                "un" -> "un"
                "Kg" -> "Kg"
                "kg" -> "kg"
                "g" -> "g"
                "L" -> "L"
                "ml" -> "ml"
                "Pacote" -> "Packet"
                "pacote" -> "packet"
                "Caixa" -> "Box"
                "caixa" -> "box"
                "Frasco" -> "Bottle"
                "Lata" -> "Can"
                "Saco" -> "Bag"
                "Rolo" -> "Roll"
                "Resma" -> "Ream"
                "Maço" -> "Pack"
                "Porção" -> "Portion"
                "Fatia" -> "Slice"
                "Chávena" -> "Cup"
                "Copo" -> "Glass"
                "Garrafa" -> "Bottle"
                
                // Form Fields & Details Screen
                "Detalhes do Produto" -> "Product Details"
                "Visualizar e editar informações" -> "View and edit information"
                "Stock Baixo" -> "Low Stock"
                "Stock OK" -> "Stock OK"
                "Indicadores Principais" -> "Core Indicators"
                "Informações do Fornecedor" -> "Supplier Information"
                "Fornecedor Principal" -> "Main Supplier"
                "Distribuidor Geral / Importador Local" -> "General Distributor / Local Importer"
                "Editar Cadastro" -> "Edit Registry"
                "Nome do Produto *" -> "Product Name *"
                "Nome do Produto" -> "Product Name"
                "Nome" -> "Name"
                "Ex: Arroz Luxo 5kg" -> "Ex: Luxury Rice 5kg"
                "Categoria *" -> "Category *"
                "Quantidade *" -> "Quantity *"
                "Unidade" -> "Unit"
                "Custo (Kz) *" -> "Cost (Kz) *"
                "Venda (Kz) *" -> "Sale (Kz) *"
                "Limite de Alerta de Stock Baixo" -> "Low Stock Warning Limit"
                "Voltar" -> "Back"
                "Stock" -> "Stock"
                "Venda" -> "Sale"
                "Custo" -> "Cost"
                "Margem" -> "Margin"
                "lucro" -> "profit"
                
                // Export Dialog & Export Actions
                "Exportar Vendas" -> "Export Sales"
                "Exportar Fiados / Contas" -> "Export Credits / Accounts"
                "Exportar Relatório Geral" -> "Export General Report"
                "Exportar Recibo de Venda" -> "Export Sale Receipt"
                "Escolha o formato desejado para exportar os seus dados com segurança e praticidade." -> "Choose the desired format to export your data securely and conveniently."
                "Exportar para Excel" -> "Export to Excel"
                "Ficheiro de folha de cálculo (.csv)" -> "Spreadsheet file (.csv)"
                "Exportar para PDF" -> "Export to PDF"
                "Documento formatado pronto a imprimir (.pdf)" -> "Formatted document ready to print (.pdf)"
                "Enviar via SMS / WhatsApp" -> "Send via SMS / WhatsApp"
                "Resumo em texto para partilha rápida" -> "Text summary for quick sharing"
                
                // General Buttons / Alerts
                "Confirmar" -> "Confirm"
                "Cancelar" -> "Cancel"
                "Guardar" -> "Save"
                "Apagar" -> "Delete"
                "Editar" -> "Edit"
                "Adicionar" -> "Add"
                "Novo Produto" -> "New Product"
                "Adicionar ao estoque" -> "Add to stock"
                "Ler Código" -> "Scan Code"
                "Estoque" -> "Stock"
                "Sucesso" -> "Success"
                "Erro" -> "Error"
                "Aviso" -> "Warning"
                "Fechar" -> "Close"
                
                // Messages & Placeholders
                "Preencha todos os campos obrigatórios" -> "Fill in all required fields"
                "Preço de venda deve ser maior que o preço de custo" -> "Selling price must be higher than cost price"
                "Produto guardado com sucesso!" -> "Product saved successfully!"
                "Produto adicionado com sucesso!" -> "Product added successfully!"
                "Tem a certeza que deseja apagar este produto?" -> "Are you sure you want to delete this product?"
                "Esta ação não pode ser desfeita." -> "This action cannot be undone."
                "Sem stock" -> "Out of stock"
                "em stock" -> "in stock"
                "Pesquisar produtos..." -> "Search products..."
                "Pesquisar cliente..." -> "Search customer..."
                "Introduza o PIN de 6 dígitos para aceder" -> "Enter 6-digit PIN to access"
                "+Kandonga" -> "+Kandonga"
                "Meu Stock" -> "+Kandonga"
                "PIN incorreto! Tente novamente." -> "Incorrect PIN! Try again."
                "Simular Perfil do Utilizador:" -> "Simulate User Profile:"
                "administrador" -> "administrator"
                "vendedor" -> "vendor"
                "Dica: O PIN de demonstração padrão é 123456" -> "Tip: The default demo PIN is 123456"
                "ASSINATURA" -> "SUBSCRIPTION"
                "GESTÃO DE NEGÓCIO" -> "BUSINESS MANAGEMENT"
                "PAGAMENTOS" -> "PAYMENTS"
                "SUPORTE" -> "SUPPORT"
                "APARÊNCIA" -> "APPEARANCE"
                "IDIOMA" -> "LANGUAGE"
                "Período de Teste Expirado" -> "Trial Period Expired"
                "Período de Teste Gratuito" -> "Free Trial Period"
                "Inscreva-se para reativar o acesso ao stock." -> "Subscribe to reactivate access to stock."
                "30 dia(s) restante(s) de 30 dias." -> "30 day(s) remaining of 30 days."
                "Assinar Agora — Escolher Plano" -> "Subscribe Now — Choose Plan"
                "⚙ Desativar Simulação Trial (dev)" -> "⚙ Disable Trial Simulation (dev)"
                "⚙ Simular Trial Expirado (dev)" -> "⚙ Simulate Expired Trial (dev)"
                "Gerir Estabelecimento" -> "Manage Branch"
                "Fornecedores" -> "Suppliers"
                "Preencher / Restaurar Dados" -> "Populate / Restore Data"
                "Multicaixa Express" -> "Multicaixa Express"
                "Transferência Bancária" -> "Bank Transfer"
                "Activo" -> "Active"
                "Configurar" -> "Configure"
                "Apoio ao Cliente" -> "Customer Support"
                "Sobre o +Kandonga" -> "About +Kandonga"
                "Política de Privacidade" -> "Privacy Policy"
                "Terminar Sessão" -> "Log Out"
                "Versão v2.4.1 Premium" -> "Version v2.4.1 Premium"
                "Desenvolvido para empreendedores angolanos gerenciarem stock, vendas diárias e créditos (fiados) de forma offline e instantânea." -> "Developed for Angolan entrepreneurs to manage stock, daily sales, and credits (fiados) offline and instantly."
                "Copyright © 2026 Weza Labs." -> "Copyright © 2026 Weza Labs."
                "locais" -> "branches"
                "reg." -> "records"
                
                // Settings Screen Labels
                "Modo Claro" -> "Light Mode"
                "Modo Escuro" -> "Dark Mode"
                "Modo Noturno" -> "Night Mode"
                "Idioma" -> "Language"
                "Aparência" -> "Appearance"
                "Meta de Vendas Diária" -> "Daily Sales Goal"
                "Tipo de Utilizador" -> "User Type"
                "Gestão de Dados" -> "Data Management"
                "Preencher / Restaurar Dados" -> "Populate / Restore Data"
                "Português" -> "Portuguese"
                "English" -> "English"
                "Français" -> "French"
                "Nova Venda" -> "New Sale"
                "Resumo do Pedido" -> "Order Summary"
                "Forma de Pagamento" -> "Payment Method"
                "Dinheiro" -> "Cash"
                "Transferência" -> "Transfer"
                "Selecionar Cliente" -> "Select Customer"
                "Seguir Sistema" -> "Follow System"
                "Modo Offline: Dados protegidos localmente" -> "Offline Mode: Data protected locally"
                "Modo Online: Sincronizado" -> "Online Mode: Synchronized"
                // Reports Screen translations
                "Área Restrita do Administrador" -> "Restricted Admin Area"
                "Para ver e gerir relatórios detalhados, introduza o PIN." -> "To view and manage detailed reports, please enter PIN."
                "Gestão de Fiado" -> "Credit Management"
                "Ver e gerir contas a receber de clientes e avisos de cobrança." -> "View and manage customer receivables and payment alerts."
                "Exportar" -> "Export"
                "Desempenho" -> "Performance"
                "Contas a Receber" -> "Accounts Receivable"
                "Métodos de Pagamento" -> "Payment Methods"
                "Produtos por Categoria" -> "Products by Category"
                "Avisos de Cobrança Rápidos" -> "Quick Payment Reminders"
                "Nenhum fiado em aberto no momento." -> "No open credit at the moment."
                "Vence" -> "Due"
                "Resta" -> "Remaining"
                "Parcial" -> "Partial"
                "Pendente" -> "Pending"
                "Pago" -> "Paid"
                "Todos" -> "All"
                "A Receber" -> "To Receive"
                "Vencidos" -> "Overdue"
                "Clientes" -> "Customers"
                "Pagos" -> "Paid"
                "Pesquisar cliente por nome..." -> "Search customer by name..."
                "Limpar" -> "Clear"
                "Nenhum cliente encontrado." -> "No customer found."
                "Sem vencimento" -> "No due date"
                "Sem telefone" -> "No phone number"
                "Expandir detalhes" -> "Expand details"
                "pago" -> "paid"
                "Valor a pagar" -> "Amount to pay"
                "Pagamento de" -> "Payment of"
                "registado!" -> "registered!"
                "Insira um valor válido!" -> "Please enter a valid amount!"
                "Pagar" -> "Pay"
                "Partilhar:" -> "Share:"
                "Olá" -> "Hello"
                "lembramos do seu saldo pendente de" -> "we remind you of your outstanding balance of"
                "no seu registo de fiado. Vencimento:" -> "on your credit account. Due date:"
                "Obrigado!" -> "Thank you!"
                "informamos que tem um saldo pendente de" -> "we inform you that you have an outstanding balance of"
                "no seu registo de fiado. Obrigado!" -> "on your credit account. Thank you!"
                "FACTURA DE FIADO" -> "CREDIT INVOICE"
                "Cliente" -> "Customer"
                "Dívida" -> "Debt"
                "TOTAL PENDENTE" -> "TOTAL OUTSTANDING"
                "Partilhar Factura" -> "Share Invoice"
                "A ligar à impressora Bluetooth térmica..." -> "Connecting to Bluetooth thermal printer..."
                "Impressão de Factura de Fiado concluída!" -> "Credit invoice printed successfully!"
                "Menu de Ações" -> "Action Menu"
                "Ações Rápidas" -> "Quick Actions"
                "Acções Rápidas" -> "Quick Actions"
                "Início" -> "Home"
                "Vendas" -> "Sales"
                "Produtos" -> "Products"
                "Fiados" -> "Credits"
                "Relatórios" -> "Reports"
                "Créditos/Fiados Vencidos" -> "Overdue Credits"
                "fiados com data de vencimento ultrapassada." -> "credits past their due date."
                "Resultados de Hoje" -> "Today's Results"
                "Positivo" -> "Positive"
                "Baixo" -> "Low"
                "Receita" -> "Revenue"
                "Lucro Est." -> "Est. Profit"
                "Restrito" -> "Restricted"
                "Meta Diária" -> "Daily Goal"
                "Alerta de Stock Baixo" -> "Low Stock Alert"
                "produtos com estoque reduzido" -> "products with low stock"
                "Ver Stock" -> "View Stock"
                "Últimas Vendas" -> "Recent Sales"
                "Nenhuma venda registada hoje" -> "No sales recorded today"
                "Ver todas" -> "View all"
                "Vender" -> "Sell"
                "Cobrar" -> "Collect"
                "Fiado" -> "Credit"
                "Produto" -> "Product"
                "Venda" -> "Sale"
                "Entrada de Stock" -> "Stock Entry"
                "Ler Código de Barras" -> "Scan Barcode"
                "Ponto de Venda" -> "Point of Sale"
                "Carrinho Vazio" -> "Empty Cart"
                "Adicione produtos ao carrinho para fechar a venda" -> "Add products to cart to complete sale"
                "Concluir Venda" -> "Complete Sale"
                "Venda concluída com sucesso!" -> "Sale completed successfully!"
                "Recibo de Venda" -> "Sale Receipt"
                "Comprovante fiscal digital" -> "Digital receipt"
                "Exportar Recibo" -> "Export Receipt"
                "PAGO" -> "PAID"
                "Data:" -> "Date:"
                "Data" -> "Date"
                "Pagamento:" -> "Payment:"
                "Pagamento" -> "Payment"
                "Cliente:" -> "Customer:"
                "ITENS VENDIDOS" -> "ITEMS SOLD"
                "Nenhum produto registrado nesta venda." -> "No products recorded in this sale."
                "VALOR TOTAL:" -> "TOTAL AMOUNT:"
                "Lucro Líquido:" -> "Net Profit:"
                "Registar Fiado" -> "Register Credit"
                "Nome do Devedor *" -> "Debtor Name *"
                "Contacto Telefónico" -> "Phone Contact"
                "Valor do Fiado (Kz) *" -> "Credit Amount (Kz) *"
                "Data de Vencimento" -> "Due Date"
                "Observações / Itens levados" -> "Notes / Items taken"
                "Fornecedores" -> "Suppliers"
                "registados" -> "registered"
                "Pesquisar fornecedores..." -> "Search suppliers..."
                "Adicionar Fornecedor" -> "Add Supplier"
                "Registar Fornecedor" -> "Register Supplier"
                "Nenhum fornecedor encontrado" -> "No suppliers found"
                "Remover Fornecedor" -> "Remove Supplier"
                "Entrar em Contacto" -> "Contact Supplier"
                "Insira as informações do novo parceiro comercial:" -> "Enter new commercial partner information:"
                "Terminar Sessão?" -> "Log Out?"
                "Deseja mesmo sair do aplicativo? O acesso será imediatamente bloqueado com o seu código PIN de segurança." -> "Do you really want to log out? Access will be immediately locked with your security PIN."
                "Sessão terminada!" -> "Logged out!"
                "Sim" -> "Yes"
                "Não" -> "No"
                // Requested titles
                "Inventario" -> "Inventory"
                "Inventário" -> "Inventory"
                "inventario" -> "inventory"
                "inventário" -> "inventory"
                "vendas efectuadas" -> "completed sales"
                "Vendas efectuadas" -> "Completed Sales"
                "vendas efetuadas" -> "completed sales"
                "Vendas efetuadas" -> "Completed Sales"
                "Venda efectuada" -> "Sale completed"
                "venda efectuada" -> "sale completed"
                "Venda efetuada" -> "Sale completed"
                "venda efetuada" -> "sale completed"
                "Fiados" -> "Credits"
                "Fiados." -> "Credits."
                "Fiados Pendentes" -> "Pending Credits"
                "fiados pendentes" -> "pending credits"
                "Fornecedores Cadastrados" -> "Registered Suppliers"
                "fornecedores cadastrados" -> "registered suppliers"
                "Lista de Fornecedores Cadastrados:" -> "List of Registered Suppliers:"
                "Lista de Fornecedores Cadastrados" -> "List of Registered Suppliers"
                "fornecedores registados" -> "registered suppliers"
                "gestao de fiados" -> "credit management"
                "gestão de fiados" -> "credit management"
                "Gestão de Fiados" -> "Credit Management"
                "Gestão de fiados" -> "Credit management"
                "Gestão de Fiado" -> "Credit Management"
                "pesquisar nome" -> "search name"
                "Pesquisar nome" -> "Search name"
                "Pesquisar por nome" -> "Search by name"
                "pesquisar por nome" -> "search by name"
                "Pesquisar nome..." -> "Search name..."
                "Pesquisar nome ou categoria..." -> "Search name or category..."
                "Pesquisar cliente por nome..." -> "Search customer by name..."
                "Pesquisar produto..." -> "Search product..."
                "vendas recentes" -> "recent sales"
                "Vendas Recentes" -> "Recent Sales"
                "Vendas recentes" -> "Recent sales"
                "ver tudo" -> "view all"
                "Ver tudo" -> "View all"
                "Ver Tudo" -> "View All"
                "see all" -> "view all"
                "See all" -> "View all"
                "See All" -> "View All"
                "View all" -> "View all"
                "view all" -> "view all"
                "View All" -> "View All"
                "notificações inteligentes" -> "smart notifications"
                "Notificações Inteligentes" -> "Smart Notifications"
                "Notificações inteligentes" -> "Smart notifications"
                "espandir e recolher" -> "expand and collapse"
                "expandir e recolher" -> "expand and collapse"
                "Expandir e recolher" -> "Expand and collapse"
                "Expandir e Recolher" -> "Expand and Collapse"
                "Expandir" -> "Expand"
                "Recolher" -> "Collapse"
                "expandir" -> "expand"
                "recolher" -> "collapse"
                "dispensar tudo" -> "dismiss all"
                "Dispensar tudo" -> "Dismiss all"
                "Dispensar Tudo" -> "Dismiss All"
                "Alterar Senha" -> "Change Password"
                "alterar senha" -> "change password"
                "Senha Atual" -> "Current Password"
                "Nova Senha" -> "New Password"
                "Confirmar Nova Senha" -> "Confirm New Password"
                "Guardar Senha" -> "Save Password"
                "Conta & Segurança" -> "Account & Security"
                "Segurança" -> "Security"
                "Armazéns" -> "Warehouses"
                "Alimentos" -> "Food / Groceries"
                "Supermercados" -> "Supermarkets"
                "Lojas de Conveniência" -> "Convenience Stores"
                else -> {
                    if (normalized.startsWith("Categoria: ")) {
                        val rest = normalized.substringAfter("Categoria: ")
                        "Category: ${autoTranslate(rest, lang)}"
                    } else if (normalized.startsWith("Preço: ")) {
                        val rest = normalized.substringAfter("Preço: ")
                        "Price: $rest"
                    } else {
                        text
                    }
                }
            }
        }
        return text
    }
}


@Composable
fun translate(key: String, viewModel: StockViewModel): String {
    val lang by viewModel.appLanguage.collectAsStateWithLifecycle()
    return Translations.get(key, lang)
}
