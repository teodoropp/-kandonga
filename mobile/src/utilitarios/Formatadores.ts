/**
 * Utilitários de formatação de dados em Português de Portugal e moeda de Angola (Kwanza - Kz)
 */

/**
 * Formata um valor numérico em Kwanza com separadores de milhar (ex: 87 500,00 Kz)
 */
export function formatarKwanza(valor: number | undefined | null): string {
  const num = typeof valor === 'number' && !isNaN(valor) ? valor : Number(valor) || 0;
  const partes = num.toFixed(2).split('.');
  const inteiroFormatado = partes[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${inteiroFormatado},${partes[1]} Kz`;
}

/**
 * Formata o Kwanza sem casas decimais (ex: 87 500 Kz)
 */
export function formatarKwanzaSemDecimais(valor: number | undefined | null): string {
  const num = typeof valor === 'number' && !isNaN(valor) ? valor : Number(valor) || 0;
  const inteiro = Math.round(num);
  const formatado = inteiro.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${formatado} Kz`;
}

/**
 * Formato compacto para cartões de métricas (ex: 52,4k Kz)
 */
export function formatarCompactoKwanza(valor: number | undefined | null): string {
  const num = typeof valor === 'number' && !isNaN(valor) ? valor : Number(valor) || 0;
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace('.', ',')}M Kz`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace('.', ',')}k Kz`;
  }
  return formatarKwanzaSemDecimais(num);
}

/**
 * Formata timestamp para formato dd/mm/aaaa
 */
export function formatarData(timestamp: number | undefined | null): string {
  if (!timestamp) return '--/--/----';
  const data = new Date(timestamp);
  if (isNaN(data.getTime())) return '--/--/----';
  const dia = String(data.getDate()).padStart(2, '0');
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

/**
 * Retorna a saudação contextual com base na hora do dia
 */
export function obterSaudacaoContextual(): string {
  const hora = new Date().getHours();
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}
