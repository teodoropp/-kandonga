import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import RNPrint from 'react-native-print';
import { Linking, Platform } from 'react-native';

export interface Sale {
  id: number;
  timestamp: number;
  clientName?: string;
  paymentMethod: string;
  totalAmount: number;
  profit: number;
}

export interface Product {
  id: number;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  costPrice: number;
  sellPrice: number;
  minStockThreshold: number;
}

export interface Fiado {
  id: number;
  clientName: string;
  phone?: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  isPaid: boolean;
}

// Format helpers
const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${minutes}`;
};

const formatKz = (amount: number): string => {
  return new Intl.NumberFormat('pt-AO', {
    style: 'currency',
    currency: 'AOA',
    minimumFractionDigits: 2,
  })
    .format(amount)
    .replace('AOA', 'Kz')
    .trim();
};

/**
 * ExportService
 * Fully functional business report exporting utility.
 * Generates Excel-compatible CSVs, elegant PDF documents, and pre-composed SMS sharing templates.
 */
export const ExportService = {
  // =========================================================================
  // SALES EXPORT
  // =========================================================================

  /**
   * Generates and shares an Excel-compatible CSV of transactions
   */
  async exportSalesToExcel(sales: Sale[], filter: string): Promise<void> {
    try {
      const totalAmount = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
      const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);

      // UTF-8 BOM so Excel decodes accents and symbols correctly
      let csvContent = '\ufeff';

      // Metadata
      csvContent += 'Relatório de Vendas - Meu Stock\n';
      csvContent += `Filtro: ;${filter}\n`;
      csvContent += `Data de Exportação: ;${formatDate(Date.now())}\n`;
      csvContent += `Total de Vendas: ;${sales.length}\n`;
      csvContent += `Faturação Total: ;"${formatKz(totalAmount)}"\n`;
      csvContent += `Lucro Estimado: ;"${formatKz(totalProfit)}"\n\n`;

      // Table Header
      csvContent += 'ID da Venda;Data e Hora;Cliente;Método de Pagamento;Valor Total;Lucro\n';

      // Table Rows
      sales.forEach((sale) => {
        const client = sale.clientName || 'Consumidor Final';
        csvContent += `${sale.id};`;
        csvContent += `${formatDate(sale.timestamp)};`;
        csvContent += `${client.replace(/;/g, ',')};`;
        csvContent += `${sale.paymentMethod};`;
        csvContent += `"${formatKz(sale.totalAmount)}";`;
        csvContent += `"${formatKz(sale.profit)}"\n`;
      });

      const filename = `MeuStock_Vendas_${filter.replace(/\s+/g, '_')}_${Date.now()}.csv`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Exportar Vendas para Excel',
          UTI: 'public.comma-separated-values-text',
        });
      } else {
        throw new Error('O compartilhamento não está disponível neste dispositivo.');
      }
    } catch (error: any) {
      console.error('Erro ao exportar Excel:', error);
      throw error;
    }
  },

  /**
   * Generates and prints/saves an elegant PDF of transactions
   */
  async exportSalesToPdf(sales: Sale[], filter: string): Promise<void> {
    try {
      const totalAmount = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
      const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);

      const rowsHtml = sales
        .map((sale) => {
          const client = sale.clientName || 'Consumidor Final';
          return `
          <tr>
            <td>${sale.id}</td>
            <td>${formatDate(sale.timestamp).substring(0, 10)}</td>
            <td>${client}</td>
            <td>${sale.paymentMethod}</td>
            <td class="amount">${formatKz(sale.totalAmount)}</td>
            <td class="amount profit">${formatKz(sale.profit)}</td>
          </tr>
        `;
        })
        .join('');

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1c1c1e;
              margin: 0;
              padding: 24px;
            }
            .header-bar {
              background-color: #009665;
              color: #ffffff;
              padding: 20px;
              border-radius: 12px;
              margin-bottom: 24px;
            }
            .header-bar h1 {
              margin: 0;
              font-size: 24px;
              font-weight: bold;
            }
            .header-bar p {
              margin: 4px 0 0 0;
              opacity: 0.9;
              font-size: 14px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
              margin-bottom: 24px;
              background-color: #f2f2f7;
              padding: 16px;
              border-radius: 8px;
            }
            .meta-item {
              font-size: 13px;
            }
            .meta-item strong {
              color: #515f74;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 16px;
            }
            th {
              background-color: #f2f2f7;
              color: #1c1c1e;
              font-weight: bold;
              text-align: left;
              padding: 10px;
              font-size: 12px;
              border-bottom: 2px solid rgba(0,0,0,0.05);
            }
            td {
              padding: 10px;
              font-size: 12px;
              border-bottom: 1px solid rgba(0,0,0,0.05);
            }
            .amount {
              text-align: right;
            }
            .profit {
              color: #009665;
              font-weight: 500;
            }
            .footer {
              margin-top: 40px;
              text-align: center;
              font-size: 10px;
              color: #8e8e93;
            }
          </style>
        </head>
        <body>
          <div class="header-bar">
            <h1>Meu Stock</h1>
            <p>Relatório de Vendas (${filter})</p>
          </div>
          
          <div class="meta-grid">
            <div class="meta-item"><strong>Data de Exportação:</strong> ${formatDate(Date.now())}</div>
            <div class="meta-item"><strong>Total de Transações:</strong> ${sales.length}</div>
            <div class="meta-item"><strong>Faturação Total:</strong> ${formatKz(totalAmount)}</div>
            <div class="meta-item"><strong>Lucro Total Estimado:</strong> ${formatKz(totalProfit)}</div>
          </div>

          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Data</th>
                <th>Cliente</th>
                <th>Método</th>
                <th class="amount">Total</th>
                <th class="amount">Lucro</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>

          <div class="footer">
            Gerado automaticamente pelo aplicativo Meu Stock.
          </div>
        </body>
        </html>
      `;

      await RNPrint.print({ html: htmlContent });
    } catch (error: any) {
      console.error('Erro ao exportar PDF:', error);
      throw error;
    }
  },

  /**
   * Composes and shares a clean summary of transactions via SMS
   */
  async exportSalesToSms(sales: Sale[], filter: string): Promise<void> {
    try {
      const totalAmount = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
      const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);
      
      const lastSalesText = sales
        .slice(0, 5)
        .map((sale) => `· ID ${sale.id}: ${formatKz(sale.totalAmount)} (${sale.paymentMethod})`)
        .join('\n');

      const message = `*MEU STOCK - RELATÓRIO DE VENDAS*
Filtro: ${filter}
Exportado em: ${formatDate(Date.now())}

Resumo Financeiro:
- Total de Transações: ${sales.length}
- Faturação Geral: ${formatKz(totalAmount)}
- Lucro Total Estimado: ${formatKz(totalProfit)}

Últimas Vendas:
${lastSalesText}
${sales.length > 5 ? `· ... e mais ${sales.length - 5} transações.` : ''}

Gerado via Meu Stock App.`;

      const separator = Platform.OS === 'ios' ? '&' : '?';
      const smsUrl = `sms:${separator}body=${encodeURIComponent(message)}`;

      if (await Linking.canOpenURL(smsUrl)) {
        await Linking.openURL(smsUrl);
      } else {
        // Fallback to general sharing sheet
        await Sharing.shareAsync('', {
          dialogTitle: 'Enviar via SMS/Redes Sociais',
        });
      }
    } catch (error: any) {
      console.error('Erro ao partilhar via SMS:', error);
      throw error;
    }
  },

  // =========================================================================
  // GENERAL BUSINESS SUMMARY EXPORT
  // =========================================================================

  /**
   * Generates and shares an Excel-compatible CSV of the complete business state
   */
  async exportBusinessSummaryToExcel(
    products: Product[],
    sales: Sale[],
    fiados: Fiado[]
  ): Promise<void> {
    try {
      const totalRevenue = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
      const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);
      const totalFiadoPending = fiados
        .filter((f) => !f.isPaid)
        .reduce((acc, curr) => acc + (curr.amount - curr.paidAmount), 0);

      let csvContent = '\ufeff';

      // Header Meta
      csvContent += 'RELATÓRIO FINANCEIRO GERAL - MEU STOCK\n';
      csvContent += `Data de Geração: ;${formatDate(Date.now())}\n`;
      csvContent += `Receita Total (Histórico): ;"${formatKz(totalRevenue)}"\n`;
      csvContent += `Lucro Total (Histórico): ;"${formatKz(totalProfit)}"\n`;
      csvContent += `Total de Fiados Ativos: ;"${formatKz(totalFiadoPending)}"\n\n`;

      // Section 1: Stock Inventory
      csvContent += '=== INVENTÁRIO ATUAL (PRODUTOS) ===\n';
      csvContent += 'ID;Produto;Categoria;Quantidade;Preço de Custo;Preço de Venda;Valor Total de Venda\n';
      products.forEach((p) => {
        const totalValue = p.quantity * p.sellPrice;
        csvContent += `${p.id};`;
        csvContent += `${p.name.replace(/;/g, ',')};`;
        csvContent += `${p.category};`;
        csvContent += `${p.quantity} ${p.unit};`;
        csvContent += `"${formatKz(p.costPrice)}";`;
        csvContent += `"${formatKz(p.sellPrice)}";`;
        csvContent += `"${formatKz(totalValue)}"\n`;
      });
      csvContent += '\n';

      // Section 2: Active Fiados
      csvContent += '=== FIADOS (CONTAS A RECEBER) ===\n';
      csvContent += 'Cliente;Telemóvel;Valor de Dívida;Valor Pago;Valor Pendente;Data de Vencimento\n';
      fiados.forEach((f) => {
        const pending = f.amount - f.paidAmount;
        csvContent += `${f.clientName.replace(/;/g, ',')};`;
        csvContent += `${f.phone || 'N/D'};`;
        csvContent += `"${formatKz(f.amount)}";`;
        csvContent += `"${formatKz(f.paidAmount)}";`;
        csvContent += `"${formatKz(pending)}";`;
        csvContent += `${f.dueDate}\n`;
      });

      const filename = `MeuStock_Relatorio_Geral_${Date.now()}.csv`;
      const fileUri = `${FileSystem.documentDirectory}${filename}`;

      await FileSystem.writeAsStringAsync(fileUri, csvContent, {
        encoding: FileSystem.EncodingType.UTF8,
      });

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/csv',
          dialogTitle: 'Exportar Relatório Geral para Excel',
          UTI: 'public.comma-separated-values-text',
        });
      } else {
        throw new Error('O compartilhamento não está disponível neste dispositivo.');
      }
    } catch (error: any) {
      console.error('Erro ao exportar Excel Geral:', error);
      throw error;
    }
  },

  /**
   * Generates and prints/saves an elegant PDF summarizing the complete business state
   */
  async exportBusinessSummaryToPdf(
    products: Product[],
    sales: Sale[],
    fiados: Fiado[]
  ): Promise<void> {
    try {
      const totalRevenue = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
      const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);
      const totalFiadoPending = fiados
        .filter((f) => !f.isPaid)
        .reduce((acc, curr) => acc + (curr.amount - curr.paidAmount), 0);

      // Section 1: Products table
      const productsHtml = products
        .slice(0, 15)
        .map((p) => `
          <tr>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>${p.quantity} ${p.unit}</td>
            <td class="amount">${formatKz(p.costPrice)}</td>
            <td class="amount">${formatKz(p.sellPrice)}</td>
          </tr>
        `)
        .join('');

      // Section 2: Fiados table
      const fiadosHtml = fiados
        .filter((f) => !f.isPaid)
        .slice(0, 10)
        .map((f) => {
          const pending = f.amount - f.paidAmount;
          return `
            <tr>
              <td>${f.clientName}</td>
              <td>${f.phone || 'N/D'}</td>
              <td class="amount">${formatKz(f.amount)}</td>
              <td class="amount">${formatKz(f.paidAmount)}</td>
              <td class="amount error">${formatKz(pending)}</td>
            </tr>
          `;
        })
        .join('');

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body {
              font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
              color: #1c1c1e;
              margin: 0;
              padding: 24px;
            }
            .header-bar {
              background-color: #009665;
              color: #ffffff;
              padding: 20px;
              border-radius: 12px;
              margin-bottom: 24px;
            }
            .header-bar h1 {
              margin: 0;
              font-size: 24px;
              font-weight: bold;
            }
            .header-bar p {
              margin: 4px 0 0 0;
              opacity: 0.9;
              font-size: 14px;
            }
            .meta-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              gap: 12px;
              margin-bottom: 24px;
              background-color: #f2f2f7;
              padding: 16px;
              border-radius: 8px;
            }
            .meta-item {
              font-size: 13px;
            }
            .meta-item strong {
              color: #515f74;
            }
            h2 {
              font-size: 16px;
              font-weight: bold;
              color: #009665;
              margin-top: 24px;
              margin-bottom: 8px;
              border-left: 4px solid #009665;
              padding-left: 8px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 24px;
            }
            th {
              background-color: #f2f2f7;
              color: #1c1c1e;
              font-weight: bold;
              text-align: left;
              padding: 8px;
              font-size: 11px;
              border-bottom: 2px solid rgba(0,0,0,0.05);
            }
            td {
              padding: 8px;
              font-size: 11px;
              border-bottom: 1px solid rgba(0,0,0,0.05);
            }
            .amount {
              text-align: right;
            }
            .error {
              color: #ff453a;
              font-weight: 500;
            }
            .footer {
              text-align: center;
              font-size: 10px;
              color: #8e8e93;
              margin-top: 30px;
            }
          </style>
        </head>
        <body>
          <div class="header-bar">
            <h1>Meu Stock</h1>
            <p>Relatório Geral do Negócio</p>
          </div>
          
          <div class="meta-grid">
            <div class="meta-item"><strong>Data do Relatório:</strong> ${formatDate(Date.now())}</div>
            <div class="meta-item"><strong>Receita Total (Histórico):</strong> ${formatKz(totalRevenue)}</div>
            <div class="meta-item"><strong>Lucro Total Estimado:</strong> ${formatKz(totalProfit)}</div>
            <div class="meta-item"><strong>Total Fiados Pendentes:</strong> ${formatKz(totalFiadoPending)}</div>
          </div>

          <h2>Inventário Atual de Stock</h2>
          <table>
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Qtd</th>
                <th class="amount">Custo</th>
                <th class="amount">Venda</th>
              </tr>
            </thead>
            <tbody>
              ${productsHtml || '<tr><td colspan="5" style="text-align:center;">Nenhum produto em stock</td></tr>'}
            </tbody>
          </table>

          <h2>Fiados Ativos (Contas a Receber)</h2>
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Telemóvel</th>
                <th class="amount">Dívida</th>
                <th class="amount">Valor Pago</th>
                <th class="amount">Pendente</th>
              </tr>
            </thead>
            <tbody>
              ${fiadosHtml || '<tr><td colspan="5" style="text-align:center;">Nenhum fiado ativo</td></tr>'}
            </tbody>
          </table>

          <div class="footer">
            Gerado automaticamente pelo aplicativo Meu Stock.
          </div>
        </body>
        </html>
      `;

      await RNPrint.print({ html: htmlContent });
    } catch (error: any) {
      console.error('Erro ao exportar PDF Geral:', error);
      throw error;
    }
  },

  /**
   * Composes and shares a general business summary text template via SMS
   */
  async exportBusinessSummaryToSms(
    products: Product[],
    sales: Sale[],
    fiados: Fiado[]
  ): Promise<void> {
    try {
      const totalRevenue = sales.reduce((acc, curr) => acc + curr.totalAmount, 0);
      const totalProfit = sales.reduce((acc, curr) => acc + curr.profit, 0);
      const pendingFiadoAmount = fiados
        .filter((f) => !f.isPaid)
        .reduce((acc, curr) => acc + (curr.amount - curr.paidAmount), 0);
      const lowStockCount = products.filter((p) => p.quantity <= p.minStockThreshold).length;

      const message = `*MEU STOCK - RESUMO GERAL DO NEGÓCIO*
Exportado em: ${formatDate(Date.now())}

Desempenho Geral:
- Faturação: ${formatKz(totalRevenue)}
- Lucro Total Estimado: ${formatKz(totalProfit)}
- Fiados a Receber: ${formatKz(pendingFiadoAmount)}

Inventário & Stock:
- Total de Produtos: ${products.length}
- Produtos com Baixo Stock: ${lowStockCount}

Gerado automaticamente via App Meu Stock.`;

      const separator = Platform.OS === 'ios' ? '&' : '?';
      const smsUrl = `sms:${separator}body=${encodeURIComponent(message)}`;

      if (await Linking.canOpenURL(smsUrl)) {
        await Linking.openURL(smsUrl);
      } else {
        await Sharing.shareAsync('', {
          dialogTitle: 'Enviar via SMS/Redes Sociais',
        });
      }
    } catch (error: any) {
      console.error('Erro ao partilhar PDF Geral via SMS:', error);
      throw error;
    }
  },
};

export default ExportService;
