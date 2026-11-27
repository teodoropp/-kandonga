package com.example

import com.example.ui.screens.Translations
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Test

class TranslationsTest {

    @Test
    fun testPortugueseTranslations() {
        assertEquals("Início", Translations.get("Início", "pt"))
        assertEquals("Produtos", Translations.get("Produtos", "pt"))
        assertEquals("Vendas", Translations.get("Vendas", "pt"))
        assertEquals("Fiados", Translations.get("Fiados", "pt"))
        assertEquals("Relatórios", Translations.get("Relatórios", "pt"))
        assertEquals("Confirmar", Translations.get("Confirmar", "pt"))
        assertEquals("Cancelar", Translations.get("Cancelar", "pt"))
    }

    @Test
    fun testEnglishTranslations() {
        assertEquals("Home", Translations.get("Início", "en"))
        assertEquals("Products", Translations.get("Produtos", "en"))
        assertEquals("Sales", Translations.get("Vendas", "en"))
        assertEquals("Credits", Translations.get("Fiados", "en"))
        assertEquals("Reports", Translations.get("Relatórios", "en"))
        assertEquals("Confirm", Translations.get("Confirmar", "en"))
        assertEquals("Cancel", Translations.get("Cancelar", "en"))
        assertEquals("Suppliers", Translations.get("Fornecedores", "en"))
        assertEquals("Food", Translations.get("Alimentação", "en"))
        assertEquals("Drinks", Translations.get("Bebidas", "en"))
        assertEquals("Others", Translations.get("Outros", "en"))
    }

    @Test
    fun testFrenchTranslations() {
        assertEquals("Accueil", Translations.get("Início", "fr"))
        assertEquals("Produits", Translations.get("Produtos", "fr"))
        assertEquals("Ventes", Translations.get("Vendas", "fr"))
        assertEquals("Crédits", Translations.get("Fiados", "fr"))
        assertEquals("Rapports", Translations.get("Relatórios", "fr"))
        assertEquals("Confirmer", Translations.get("Confirmar", "fr"))
        assertEquals("Annuler", Translations.get("Cancelar", "fr"))
        assertEquals("Fournisseurs", Translations.get("Fornecedores", "fr"))
        assertEquals("Alimentation", Translations.get("Alimentação", "fr"))
        assertEquals("Boissons", Translations.get("Bebidas", "fr"))
        assertEquals("Autres", Translations.get("Outros", "fr"))
    }

    @Test
    fun testUserRequestedTitles() {
        // Inventario
        assertEquals("Inventário", Translations.get("Inventario", "pt"))
        assertEquals("Inventory", Translations.get("Inventario", "en"))
        assertEquals("Inventaire", Translations.get("Inventario", "fr"))

        // vendas efectuadas
        assertEquals("vendas efectuadas", Translations.get("vendas efectuadas", "pt"))
        assertEquals("completed sales", Translations.get("vendas efectuadas", "en"))
        assertEquals("ventes effectuées", Translations.get("vendas efectuadas", "fr"))
        assertEquals("Completed Sales", Translations.get("Vendas efectuadas", "en"))
        assertEquals("Ventes effectuées", Translations.get("Vendas efectuadas", "fr"))

        // Fiados
        assertEquals("Fiados", Translations.get("Fiados", "pt"))
        assertEquals("Credits", Translations.get("Fiados", "en"))
        assertEquals("Crédits", Translations.get("Fiados", "fr"))

        // Fornecedores Cadastrados
        assertEquals("Fornecedores Cadastrados", Translations.get("Fornecedores Cadastrados", "pt"))
        assertEquals("Registered Suppliers", Translations.get("Fornecedores Cadastrados", "en"))
        assertEquals("Fournisseurs Enregistrés", Translations.get("Fornecedores Cadastrados", "fr"))

        // gestao de fiados
        assertEquals("credit management", Translations.get("gestao de fiados", "en"))
        assertEquals("gestion des crédits", Translations.get("gestao de fiados", "fr"))
        assertEquals("Credit Management", Translations.get("Gestão de Fiados", "en"))
        assertEquals("Gestion des Crédits", Translations.get("Gestão de Fiados", "fr"))

        // pesquisar nome
        assertEquals("search name", Translations.get("pesquisar nome", "en"))
        assertEquals("rechercher par nom", Translations.get("pesquisar nome", "fr"))
        assertEquals("Search name", Translations.get("Pesquisar nome", "en"))
        assertEquals("Rechercher par nom", Translations.get("Pesquisar nome", "fr"))

        // vendas recentes
        assertEquals("recent sales", Translations.get("vendas recentes", "en"))
        assertEquals("ventes récentes", Translations.get("vendas recentes", "fr"))
        assertEquals("Recent Sales", Translations.get("Vendas Recentes", "en"))
        assertEquals("Ventes Récentes", Translations.get("Vendas Recentes", "fr"))

        // ver tudo
        assertEquals("view all", Translations.get("ver tudo", "en"))
        assertEquals("voir tout", Translations.get("ver tudo", "fr"))
        assertEquals("View all", Translations.get("Ver tudo", "en"))
        assertEquals("Voir tout", Translations.get("Ver tudo", "fr"))

        // Alterar Senha
        assertEquals("Change Password", Translations.get("Alterar Senha", "en"))
        assertEquals("Changer le Mot de Passe", Translations.get("Alterar Senha", "fr"))
        assertEquals("Current Password", Translations.get("Senha Atual", "en"))
        assertEquals("New Password", Translations.get("Nova Senha", "en"))
        assertEquals("Confirm New Password", Translations.get("Confirmar Nova Senha", "en"))

        // notificações inteligentes
        assertEquals("smart notifications", Translations.get("notificações inteligentes", "en"))
        assertEquals("notifications intelligentes", Translations.get("notificações inteligentes", "fr"))
        assertEquals("Smart Notifications", Translations.get("Notificações Inteligentes", "en"))
        assertEquals("Notifications Intelligentes", Translations.get("Notificações Inteligentes", "fr"))

        // espandir e recolher
        assertEquals("expand and collapse", Translations.get("espandir e recolher", "en"))
        assertEquals("développer et réduire", Translations.get("espandir e recolher", "fr"))
        assertEquals("expand and collapse", Translations.get("expandir e recolher", "en"))
        assertEquals("développer et réduire", Translations.get("expandir e recolher", "fr"))

        // dispensar tudo
        assertEquals("dismiss all", Translations.get("dispensar tudo", "en"))
        assertEquals("tout effacer", Translations.get("dispensar tudo", "fr"))
        assertEquals("Dismiss all", Translations.get("Dispensar tudo", "en"))
        assertEquals("Tout effacer", Translations.get("Dispensar tudo", "fr"))
    }

    @Test
    fun testFallbackBehavior() {
        // Unknown keys should not crash and should return translated or original text
        val resultEn = Translations.get("Algum Texto Inédito", "en")
        assertNotNull(resultEn)

        val resultFr = Translations.get("Algum Texto Inédito", "fr")
        assertNotNull(resultFr)
    }
}
