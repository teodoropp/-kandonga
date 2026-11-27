import { Platform, Share, Linking, Alert } from 'react-native';
import { Venda, Produto, Fiado } from '../tipos/Modelos';
import { formatarKwanza } from './Formatadores';

export const ExportHelper = {
  formatDate(timestamp: number | undefined | null): string {
    if (!timestamp) return '--/--/---- --:--';
    const d = new Date(timestamp);
    if (isNaN(d.getTime())) return '--/--/---- --:--';
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${dia}/${mes}/${ano} ${horas}:${mins}`;
  },

  formatKz(amount: number | undefined | null): string {
    return formatarKwanza(amount ?? 0);
  },

  // =========================================================================
  // SALES EXPORT (Vendas / Recibos)
  // =========================================================================

  exportSalesToExcel(sales: Venda[], filter: string = 'Todas') {
    try {
      const safeSales = sales || [];
      const totalAmount = safeSales.reduce((acc, s) => acc + (s?.valorTotal ?? 0), 0);
      const totalProfit = safeSales.reduce((acc, s) => acc + (s?.lucroTotal ?? 0), 0);

      // UTF-8 BOM so Excel opens accented Portuguese characters properly
      let csv = '\ufeff';
      if (safeSales.length === 1) {
        const sale = safeSales[0];
        csv += `RECIBO DE VENDA #${sale.id} - +KANDONGA\n`;
        csv += `Data de Emissão: ;${this.formatDate(sale.dataHora)}\n`;
        csv += `Cliente: ;"${(sale.nomeCliente || 'Consumidor Final').replace(/"/g, '""')}"\n`;
        csv += `Método de Pagamento: ;${sale.metodoPagamento}\n`;
        csv += `Valor Total: ;"${this.formatKz(sale.valorTotal)}"\n`;
        csv += `Lucro: ;"${this.formatKz(sale.lucroTotal)}"\n\n`;

        csv += 'Produto;Quantidade;Preço Unitário;Subtotal\n';
        for (const item of sale.itens || []) {
          csv += `"${(item.nomeProduto || '').replace(/"/g, '""')}";`;
          csv += `${item.quantidade};`;
          csv += `"${this.formatKz(item.precoUnitario)}";`;
          csv += `"${this.formatKz(item.subtotal)}"\n`;
        }
      } else {
        csv += 'Relatório de Vendas - +Kandonga\n';
        csv += `Filtro: ;${filter}\n`;
        csv += `Data de Exportação: ;${this.formatDate(Date.now())}\n`;
        csv += `Total de Vendas: ;${safeSales.length}\n`;
        csv += `Faturação Total: ;"${this.formatKz(totalAmount)}"\n`;
        csv += `Lucro Estimado: ;"${this.formatKz(totalProfit)}"\n\n`;

        csv += 'ID da Venda;Data e Hora;Cliente;Método de Pagamento;Valor Total;Lucro\n';

        for (const sale of safeSales) {
          const client = sale.nomeCliente || 'Consumidor Final';
          csv += `${sale.id};`;
          csv += `${this.formatDate(sale.dataHora)};`;
          csv += `"${client.replace(/"/g, '""')}";`;
          csv += `${sale.metodoPagamento};`;
          csv += `"${this.formatKz(sale.valorTotal)}";`;
          csv += `"${this.formatKz(sale.lucroTotal)}"\n`;
        }
      }

      this.downloadOrShareFile(
        csv,
        safeSales.length === 1
          ? `Recibo_Venda_${safeSales[0].id}_${Date.now()}.csv`
          : `Kandonga_Vendas_${filter}_${Date.now()}.csv`,
        'text/csv;charset=utf-8;'
      );
    } catch (e: any) {
      Alert.alert('Erro ao Exportar', e?.message || 'Falha ao exportar vendas para Excel.');
    }
  },

  exportSalesToPdf(sales: Venda[], filter: string = 'Todas') {
    try {
      const safeSales = sales || [];
      const totalAmount = safeSales.reduce((acc, s) => acc + (s?.valorTotal ?? 0), 0);
      const totalProfit = safeSales.reduce((acc, s) => acc + (s?.lucroTotal ?? 0), 0);
      const dataStr = this.formatDate(Date.now());

      let html = '';

      if (safeSales.length === 1) {
        // Recibo Individual Formatado
        const s = safeSales[0];
        let itensHtml = '';
        for (const item of s.itens || []) {
          itensHtml += `
            <tr>
              <td>${item.nomeProduto}</td>
              <td style="text-align: center;">${item.quantidade}</td>
              <td style="text-align: right;">${this.formatKz(item.precoUnitario)}</td>
              <td style="text-align: right; font-weight: 700;">${this.formatKz(item.subtotal)}</td>
            </tr>
          `;
        }

        html = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8" />
            <title>+Kandonga - Recibo #${s.id}</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; padding: 32px; color: #1E293B; max-width: 600px; margin: 0 auto; }
              .header { text-align: center; border-bottom: 2px dashed #CBD5E1; padding-bottom: 20px; margin-bottom: 20px; }
              .title { font-size: 26px; font-weight: 900; color: #006C49; margin: 0; }
              .subtitle { font-size: 13px; color: #64748B; margin-top: 4px; }
              .meta-box { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; margin-bottom: 20px; }
              .meta-row { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 6px; }
              .meta-label { color: #64748B; font-weight: 600; }
              .meta-val { font-weight: 700; color: #0F172A; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
              th { background: #F1F5F9; padding: 8px 10px; text-align: left; font-size: 12px; color: #475569; }
              td { padding: 10px; border-bottom: 1px solid #E2E8F0; }
              .total-box { border-top: 2px dashed #CBD5E1; padding-top: 16px; margin-top: 10px; }
              .total-row { display: flex; justify-content: space-between; font-size: 18px; font-weight: 900; color: #006C49; }
              .footer { text-align: center; margin-top: 30px; font-size: 11px; color: #94A3B8; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1 class="title">+Kandonga</h1>
              <div class="subtitle">Comprovante de Venda Digital</div>
            </div>
            <div class="meta-box">
              <div class="meta-row"><span class="meta-label">Recibo Nº:</span><span class="meta-val">#${s.id}</span></div>
              <div class="meta-row"><span class="meta-label">Data e Hora:</span><span class="meta-val">${this.formatDate(s.dataHora)}</span></div>
              <div class="meta-row"><span class="meta-label">Cliente:</span><span class="meta-val">${s.nomeCliente || 'Consumidor Final'}</span></div>
              <div class="meta-row"><span class="meta-label">Forma de Pagamento:</span><span class="meta-val">${s.metodoPagamento}</span></div>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Item</th>
                  <th style="text-align: center;">Qtd</th>
                  <th style="text-align: right;">Preço</th>
                  <th style="text-align: right;">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                ${itensHtml}
              </tbody>
            </table>
            <div class="total-box">
              <div class="total-row">
                <span>TOTAL A PAGAR:</span>
                <span>${this.formatKz(s.valorTotal)}</span>
              </div>
            </div>
            <div class="footer">
              Obrigado pela preferência! Guarde este recibo para eventuais esclarecimentos.
            </div>
          </body>
          </html>
        `;
      } else {
        // Relatório Geral de Múltiplas Vendas
        let linhasTabela = '';
        for (const s of safeSales) {
          const cliente = s.nomeCliente || 'Consumidor Final';
          linhasTabela += `
            <tr>
              <td>${s.id}</td>
              <td>${this.formatDate(s.dataHora)}</td>
              <td>${cliente}</td>
              <td><span class="badge badge-${(s.metodoPagamento || '').toLowerCase()}">${s.metodoPagamento}</span></td>
              <td style="text-align: right; font-weight: 600;">${this.formatKz(s.valorTotal)}</td>
              <td style="text-align: right; color: #006C49; font-weight: 600;">${this.formatKz(s.lucroTotal)}</td>
            </tr>
          `;
        }

        html = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8" />
            <title>+Kandonga - Relatório de Vendas</title>
            <style>
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 24px; color: #1E293B; }
              .header-bar { background-color: #7C2D12; color: #FFFFFF; padding: 20px 24px; border-radius: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
              .header-title { font-size: 24px; font-weight: 900; margin: 0; }
              .header-sub { font-size: 14px; opacity: 0.85; margin: 0; }
              .meta-card { background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
              .meta-label { font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 700; margin-bottom: 4px; }
              .meta-value { font-size: 16px; font-weight: 800; color: #0F172A; }
              table { width: 100%; border-collapse: collapse; margin-top: 12px; }
              th { background-color: #F1F5F9; color: #334155; font-size: 12px; font-weight: 700; text-align: left; padding: 10px 12px; border-bottom: 2px solid #CBD5E1; }
              td { padding: 10px 12px; border-bottom: 1px solid #E2E8F0; font-size: 13px; }
              tr:nth-child(even) { background-color: #F8FAFC; }
              .badge { display: inline-block; padding: 2px 8px; border-radius: 100px; font-size: 11px; font-weight: 700; }
              .badge-dinheiro { background-color: #DCFCE7; color: #166534; }
              .badge-multicaixa { background-color: #E0E7FF; color: #3730A3; }
              .badge-transferência { background-color: #FEF3C7; color: #92400E; }
              .badge-fiado { background-color: #FEE2E2; color: #991B1B; }
              .footer { margin-top: 32px; font-size: 11px; color: #94A3B8; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 16px; }
            </style>
          </head>
          <body>
            <div class="header-bar">
              <div>
                <h1 class="header-title">+Kandonga</h1>
                <p class="header-sub">Relatório Oficial de Vendas (${filter})</p>
              </div>
              <div style="text-align: right;">
                <span style="font-size: 13px; opacity: 0.9;">Exportado em: ${dataStr}</span>
              </div>
            </div>

            <div class="meta-card">
              <div>
                <div class="meta-label">Total Transações</div>
                <div class="meta-value">${safeSales.length}</div>
              </div>
              <div>
                <div class="meta-label">Faturação Total</div>
                <div class="meta-value" style="color: #006C49;">${this.formatKz(totalAmount)}</div>
              </div>
              <div>
                <div class="meta-label">Lucro Estimado</div>
                <div class="meta-value" style="color: #006C49;">${this.formatKz(totalProfit)}</div>
              </div>
              <div>
                <div class="meta-label">Filtro Aplicado</div>
                <div class="meta-value">${filter}</div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th style="width: 15%;">ID</th>
                  <th style="width: 20%;">Data / Hora</th>
                  <th style="width: 25%;">Cliente</th>
                  <th style="width: 15%;">Método</th>
                  <th style="width: 12%; text-align: right;">Total</th>
                  <th style="width: 13%; text-align: right;">Lucro</th>
                </tr>
              </thead>
              <tbody>
                ${linhasTabela}
              </tbody>
            </table>

            <div class="footer">
              Documento gerado automaticamente pelo aplicativo +Kandonga Stock. Válido para conferência financeira e fiscal.
            </div>
          </body>
          </html>
        `;
      }

      this.printOrShareHtml(html, safeSales.length === 1 ? `Recibo_${safeSales[0].id}.html` : `Relatorio_Vendas_${filter}.html`);
    } catch (e: any) {
      Alert.alert('Erro ao Exportar', e?.message || 'Falha ao exportar vendas para PDF.');
    }
  },

  exportSalesToSms(sales: Venda[], filter: string = 'Todas') {
    const safeSales = sales || [];
    const totalAmount = safeSales.reduce((acc, s) => acc + (s?.valorTotal ?? 0), 0);
    const totalProfit = safeSales.reduce((acc, s) => acc + (s?.lucroTotal ?? 0), 0);
    const dateStr = this.formatDate(Date.now());

    let text = '';
    if (safeSales.length === 1) {
      const s = safeSales[0];
      const itensTexto = (s.itens || [])
        .map(item => `· ${item.quantidade}x ${item.nomeProduto}: ${this.formatKz(item.subtotal)}`)
        .join('\n');

      text = `*+KANDONGA - RECIBO DE VENDA #${s.id}*
Data: ${this.formatDate(s.dataHora)}
Cliente: ${s.nomeCliente || 'Consumidor Final'}
Forma de Pagamento: ${s.metodoPagamento}

Itens:
${itensTexto}

*TOTAL PAGO: ${this.formatKz(s.valorTotal)}*

Obrigado pela preferência!`;
    } else {
      const clientSummary = safeSales
        .slice(0, 5)
        .map(s => `· ID ${s.id}: ${this.formatKz(s.valorTotal)} (${s.metodoPagamento})`)
        .join('\n');

      text = `*+KANDONGA - RELATÓRIO DE VENDAS*
Filtro: ${filter}
Exportado em: ${dateStr}

Resumo Financeiro:
- Total de Transações: ${safeSales.length}
- Faturação Geral: ${this.formatKz(totalAmount)}
- Lucro Total Estimado: ${this.formatKz(totalProfit)}

Últimas Vendas:
${clientSummary}
${safeSales.length > 5 ? `· ... e mais ${safeSales.length - 5} transações.` : ''}

Gerado via +Kandonga App.`;
    }

    this.shareTextViaWhatsAppOrSms(text);
  },

  // =========================================================================
  // GENERAL BUSINESS SUMMARY EXPORT (Relatórios Gerais)
  // =========================================================================

  exportBusinessSummaryToExcel(products: Produto[], sales: Venda[], fiados: Fiado[]) {
    try {
      const safeProducts = products || [];
      const safeSales = sales || [];
      const safeFiados = fiados || [];

      const totalRevenue = safeSales.reduce((acc, s) => acc + (s?.valorTotal ?? 0), 0);
      const totalProfit = safeSales.reduce((acc, s) => acc + (s?.lucroTotal ?? 0), 0);
      const totalFiadoPending = safeFiados
        .filter(f => !f?.estaLiquidado)
        .reduce((acc, f) => acc + (f?.valorPendente ?? 0), 0);

      let csv = '\ufeff';
      csv += 'RELATÓRIO FINANCEIRO GERAL - +KANDONGA\n';
      csv += `Data de Geração: ;${this.formatDate(Date.now())}\n`;
      csv += `Receita Total (Histórico): ;"${this.formatKz(totalRevenue)}"\n`;
      csv += `Lucro Total (Histórico): ;"${this.formatKz(totalProfit)}"\n`;
      csv += `Total de Fiados Ativos: ;"${this.formatKz(totalFiadoPending)}"\n\n`;

      csv += '=== INVENTÁRIO ATUAL (PRODUTOS) ===\n';
      csv += 'ID;Produto;Categoria;Quantidade;Preço de Custo;Preço de Venda;Valor Total de Venda\n';
      for (const p of safeProducts) {
        const totalValue = (p?.quantidadeStock ?? 0) * (p?.precoVenda ?? 0);
        csv += `${p?.id ?? ''};`;
        csv += `"${(p?.nome || '').replace(/"/g, '""')}";`;
        csv += `${p?.categoria || ''};`;
        csv += `${p?.quantidadeStock ?? 0} ${p?.unidade || ''};`;
        csv += `"${this.formatKz(p?.precoCusto ?? 0)}";`;
        csv += `"${this.formatKz(p?.precoVenda ?? 0)}";`;
        csv += `"${this.formatKz(totalValue)}"\n`;
      }
      csv += '\n';

      csv += '=== FIADOS (CONTAS A RECEBER) ===\n';
      csv += 'Cliente;Telemóvel;Valor de Dívida;Valor Pago;Valor Pendente;Data de Vencimento\n';
      for (const f of safeFiados) {
        const dividaOriginal = f?.valorOriginal ?? 0;
        const pago = f?.valorLiquidado ?? 0;
        const pendente = f?.valorPendente ?? (dividaOriginal - pago);
        csv += `"${(f?.nomeCliente || '').replace(/"/g, '""')}";`;
        csv += `${f?.telefoneCliente || 'N/D'};`;
        csv += `"${this.formatKz(dividaOriginal)}";`;
        csv += `"${this.formatKz(pago)}";`;
        csv += `"${this.formatKz(pendente)}";`;
        csv += `${f?.dataVencimento || ''}\n`;
      }

      this.downloadOrShareFile(
        csv,
        `Kandonga_Relatorio_Geral_${Date.now()}.csv`,
        'text/csv;charset=utf-8;'
      );
    } catch (e: any) {
      Alert.alert('Erro ao Exportar', e?.message || 'Falha ao exportar relatório geral para Excel.');
    }
  },

  exportBusinessSummaryToPdf(products: Produto[], sales: Venda[], fiados: Fiado[]) {
    try {
      const safeProducts = products || [];
      const safeSales = sales || [];
      const safeFiados = fiados || [];

      const totalRevenue = safeSales.reduce((acc, s) => acc + (s?.valorTotal ?? 0), 0);
      const totalProfit = safeSales.reduce((acc, s) => acc + (s?.lucroTotal ?? 0), 0);
      const totalFiadoPending = safeFiados
        .filter(f => !f?.estaLiquidado)
        .reduce((acc, f) => acc + (f?.valorPendente ?? 0), 0);
      const dataStr = this.formatDate(Date.now());

      let linhasProdutos = '';
      for (const p of safeProducts.slice(0, 15)) {
        linhasProdutos += `
          <tr>
            <td>${p?.nome || ''}</td>
            <td>${p?.categoria || ''}</td>
            <td>${p?.quantidadeStock ?? 0} ${p?.unidade || ''}</td>
            <td style="text-align: right;">${this.formatKz(p?.precoCusto ?? 0)}</td>
            <td style="text-align: right; font-weight: 600;">${this.formatKz(p?.precoVenda ?? 0)}</td>
          </tr>
        `;
      }

      let linhasFiados = '';
      for (const f of safeFiados.filter(f => !f?.estaLiquidado).slice(0, 10)) {
        const dividaOriginal = f?.valorOriginal ?? 0;
        const pago = f?.valorLiquidado ?? 0;
        const pendente = f?.valorPendente ?? (dividaOriginal - pago);
        linhasFiados += `
          <tr>
            <td>${f?.nomeCliente || ''}</td>
            <td>${f?.telefoneCliente || 'N/D'}</td>
            <td style="text-align: right;">${this.formatKz(dividaOriginal)}</td>
            <td style="text-align: right;">${this.formatKz(pago)}</td>
            <td style="text-align: right; color: #991B1B; font-weight: 700;">${this.formatKz(pendente)}</td>
          </tr>
        `;
      }

      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8" />
          <title>+Kandonga - Relatório Geral do Negócio</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; margin: 0; padding: 24px; color: #1E293B; }
            .header-bar { background-color: #7C2D12; color: #FFFFFF; padding: 20px 24px; border-radius: 12px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; }
            .header-title { font-size: 24px; font-weight: 900; margin: 0; }
            .header-sub { font-size: 14px; opacity: 0.85; margin: 0; }
            .meta-card { background-color: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px 20px; margin-bottom: 24px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
            .meta-label { font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 700; margin-bottom: 4px; }
            .meta-value { font-size: 18px; font-weight: 800; color: #0F172A; }
            h2 { font-size: 15px; font-weight: 800; color: #0F172A; margin: 24px 0 8px 0; text-transform: uppercase; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
            th { background-color: #E6F4EA; color: #166534; font-size: 11px; font-weight: 700; text-align: left; padding: 8px 10px; border-bottom: 2px solid #BBF7D0; }
            th.fiados { background-color: #FFF0F0; color: #991B1B; border-bottom: 2px solid #FECDD3; }
            td { padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 12px; }
            tr:nth-child(even) { background-color: #F8FAFC; }
            .footer { margin-top: 32px; font-size: 11px; color: #94A3B8; text-align: center; border-top: 1px solid #E2E8F0; padding-top: 16px; }
          </style>
        </head>
        <body>
          <div class="header-bar">
            <div>
              <h1 class="header-title">+Kandonga</h1>
              <p class="header-sub">Relatório Geral do Negócio</p>
            </div>
            <div style="text-align: right;">
              <span style="font-size: 13px; opacity: 0.9;">Data do Relatório: ${dataStr}</span>
            </div>
          </div>

          <div class="meta-card">
            <div>
              <div class="meta-label">Faturação Total (Vendas)</div>
              <div class="meta-value" style="color: #006C49;">${this.formatKz(totalRevenue)}</div>
            </div>
            <div>
              <div class="meta-label">Lucro Total Estimado</div>
              <div class="meta-value" style="color: #006C49;">${this.formatKz(totalProfit)}</div>
            </div>
            <div>
              <div class="meta-label">Total Fiados Pendentes</div>
              <div class="meta-value" style="color: #B91C1C;">${this.formatKz(totalFiadoPending)}</div>
            </div>
          </div>

          <h2>Inventário Atual de Stock (Produtos)</h2>
          <table>
            <thead>
              <tr>
                <th style="width: 35%;">Produto</th>
                <th style="width: 20%;">Categoria</th>
                <th style="width: 15%;">Qtd</th>
                <th style="width: 15%; text-align: right;">Preço Custo</th>
                <th style="width: 15%; text-align: right;">Preço Venda</th>
              </tr>
            </thead>
            <tbody>
              ${linhasProdutos}
            </tbody>
          </table>

          <h2>Fiados Ativos (Contas a Receber)</h2>
          <table>
            <thead>
              <tr>
                <th class="fiados" style="width: 30%;">Cliente</th>
                <th class="fiados" style="width: 20%;">Telemóvel</th>
                <th class="fiados" style="width: 15%; text-align: right;">Valor Dívida</th>
                <th class="fiados" style="width: 15%; text-align: right;">Valor Pago</th>
                <th class="fiados" style="width: 20%; text-align: right;">Dívida Restante</th>
              </tr>
            </thead>
            <tbody>
              ${linhasFiados}
            </tbody>
          </table>

          <div class="footer">
            Gerado via +Kandonga App. Documento oficial para controlo de gestão.
          </div>
        </body>
        </html>
      `;

      this.printOrShareHtml(html, `Kandonga_Relatorio_Geral.html`);
    } catch (e: any) {
      Alert.alert('Erro ao Exportar', e?.message || 'Falha ao exportar relatório geral para PDF.');
    }
  },

  exportBusinessSummaryToSms(products: Produto[], sales: Venda[], fiados: Fiado[]) {
    const safeProducts = products || [];
    const safeSales = sales || [];
    const safeFiados = fiados || [];

    const totalRevenue = safeSales.reduce((acc, s) => acc + (s?.valorTotal ?? 0), 0);
    const totalProfit = safeSales.reduce((acc, s) => acc + (s?.lucroTotal ?? 0), 0);
    const pendingFiadoAmount = safeFiados
      .filter(f => !f?.estaLiquidado)
      .reduce((acc, f) => acc + (f?.valorPendente ?? 0), 0);
    const lowStockCount = safeProducts.filter(p => (p?.quantidadeStock ?? 0) <= (p?.limiteMinimoStock ?? 0)).length;
    const dateStr = this.formatDate(Date.now());

    const text = `*+KANDONGA - RESUMO GERAL DO NEGÓCIO*
Exportado em: ${dateStr}

Desempenho Geral:
- Faturação: ${this.formatKz(totalRevenue)}
- Lucro Total Estimado: ${this.formatKz(totalProfit)}
- Fiados a Receber: ${this.formatKz(pendingFiadoAmount)}

Inventário & Stock:
- Total de Produtos: ${safeProducts.length}
- Produtos com Baixo Stock: ${lowStockCount}

Gerado automaticamente via App +Kandonga.`;

    this.shareTextViaWhatsAppOrSms(text);
  },

  // =========================================================================
  // HELPER METODOS PARA PLATAFORMA (WEB & MOBILE)
  // =========================================================================

  downloadOrShareFile(content: string, filename: string, mimeType: string) {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blob = new Blob([content], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      Alert.alert('Ficheiro Transferido', `O ficheiro "${filename}" foi guardado no seu dispositivo.`);
    } else {
      Share.share({
        title: filename,
        message: content,
      }).catch(() => {
        Alert.alert('Partilha', 'Ficheiro pronto para partilhar.');
      });
    }
  },

  printOrShareHtml(htmlContent: string, title: string) {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.open();
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        setTimeout(() => {
          printWindow.focus();
          printWindow.print();
        }, 300);
      } else {
        this.downloadOrShareFile(htmlContent, title, 'text/html;charset=utf-8;');
      }
    } else {
      Share.share({
        title: title,
        message: htmlContent,
      }).catch(() => {});
    }
  },

  shareTextViaWhatsAppOrSms(text: string) {
    const encoded = encodeURIComponent(text);
    const whatsappUrl = `whatsapp://send?text=${encoded}`;
    const webWhatsappUrl = `https://wa.me/?text=${encoded}`;

    Linking.canOpenURL(whatsappUrl)
      .then(supported => {
        if (supported) {
          return Linking.openURL(whatsappUrl);
        } else {
          if (Platform.OS === 'web') {
            return Linking.openURL(webWhatsappUrl);
          } else {
            return Share.share({ message: text });
          }
        }
      })
      .catch(() => {
        Share.share({ message: text }).catch(() => {});
      });
  }
};
