/**
 * Base de Dados Local (Offline-First) por conta.
 *
 * Guarda produtos, vendas, fiados, fornecedores, meta diária e foto de perfil
 * isolados por conta (`email`) para que:
 *  - A aplicação continue a funcionar 100% mesmo sem internet;
 *  - Os dados locais nunca se misturem entre contas diferentes no mesmo aparelho.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE_EMAIL = 'kandonga_user_email';

export const CACHE_PREFIXOS = {
  PRODUTOS: '@cache_produtos_lista',
  VENDAS: '@cache_vendas_lista',
  FIADOS: '@cache_fiados_lista',
  FORNECEDORES: '@cache_fornecedores_lista',
  FOTO_PERFIL: '@kandonga_foto_perfil',
  META_DIARIA: '@kandonga_meta_diaria',
} as const;

const PREFIXOS_LISTAS = [
  CACHE_PREFIXOS.PRODUTOS,
  CACHE_PREFIXOS.VENDAS,
  CACHE_PREFIXOS.FIADOS,
  CACHE_PREFIXOS.FORNECEDORES,
];

/** Identificador da conta activa (email) ou 'anonimo'. */
const idConta = async (): Promise<string> => {
  try {
    const email = await AsyncStorage.getItem(CHAVE_EMAIL);
    return email && email.trim() ? email.trim().toLowerCase() : 'anonimo';
  } catch {
    return 'anonimo';
  }
};

/**
 * Chave de armazenamento local, única por conta.
 * Ex.: `@cache_produtos_lista:teodorop990@gmail.com`
 */
export const chaveCache = async (prefixo: string): Promise<string> => {
  return `${prefixo}:${await idConta()}`;
};

/** Guarda uma lista na base de dados local da conta activa. */
export const guardarListaLocal = async <T>(prefixo: string, lista: T[]): Promise<void> => {
  try {
    const chave = await chaveCache(prefixo);
    await AsyncStorage.setItem(chave, JSON.stringify(lista));
  } catch (e) {
    console.warn(`[cacheLoja] Erro ao guardar ${prefixo} localmente:`, e);
  }
};

/** Lê uma lista da base de dados local da conta activa. */
export const lerListaLocal = async <T>(prefixo: string): Promise<T[] | null> => {
  try {
    const chave = await chaveCache(prefixo);
    const bruto = await AsyncStorage.getItem(chave);
    if (!bruto) return null;
    const parsed = JSON.parse(bruto);
    return Array.isArray(parsed) ? parsed : null;
  } catch (e) {
    console.warn(`[cacheLoja] Erro ao ler ${prefixo} localmente:`, e);
    return null;
  }
};

/** Apaga apenas as caches de listas da sessão (usar ao terminar sessão / registar conta nova). */
export const limparCacheListas = async (): Promise<void> => {
  try {
    const chaves = await AsyncStorage.getAllKeys();
    const alvos = chaves.filter((k) => PREFIXOS_LISTAS.some((p) => k.startsWith(p)));
    if (alvos.length > 0) {
      await AsyncStorage.multiRemove(alvos);
      console.log(`[cacheLoja] ${alvos.length} cache(s) apagados.`);
    }
  } catch (e) {
    console.warn('[cacheLoja] Erro ao limpar cache:', e);
  }
};
