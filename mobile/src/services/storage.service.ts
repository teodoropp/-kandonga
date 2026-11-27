/**
 * Serviço de Armazenamento Seguro e Persistente
 * Utiliza SecureStore para Tokens e AsyncStorage para dados locais/cache offline
 */

const MEMORY_STORAGE = new Map<string, string>();

export class StorageService {
  private static isSecureStoreAvailable(): boolean {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const SecureStore = require("expo-secure-store");
      return !!SecureStore;
    } catch {
      return false;
    }
  }

  static async saveSecure(key: string, value: string): Promise<void> {
    try {
      if (this.isSecureStoreAvailable()) {
        const SecureStore = require("expo-secure-store");
        await SecureStore.setItemAsync(key, value);
        return;
      }
    } catch (e) {
      console.warn(`Aviso ao salvar SecureStore [${key}]:`, e);
    }

    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.setItem(`@secure_${key}`, value);
    } catch {
      MEMORY_STORAGE.set(key, value);
    }
  }

  static async getSecure(key: string): Promise<string | null> {
    try {
      if (this.isSecureStoreAvailable()) {
        const SecureStore = require("expo-secure-store");
        const val = await SecureStore.getItemAsync(key);
        if (val) return val;
      }
    } catch (e) {
      console.warn(`Aviso ao ler SecureStore [${key}]:`, e);
    }

    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      const val = await AsyncStorage.getItem(`@secure_${key}`);
      if (val) return val;
    } catch {
      // Fallback para memória
    }

    return MEMORY_STORAGE.get(key) || null;
  }

  static async removeSecure(key: string): Promise<void> {
    try {
      if (this.isSecureStoreAvailable()) {
        const SecureStore = require("expo-secure-store");
        await SecureStore.deleteItemAsync(key);
      }
    } catch {}

    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.removeItem(`@secure_${key}`);
    } catch {}

    MEMORY_STORAGE.delete(key);
  }

  static async setItem(key: string, value: any): Promise<void> {
    const serialized = JSON.stringify(value);
    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      await AsyncStorage.setItem(key, serialized);
    } catch {
      MEMORY_STORAGE.set(key, serialized);
    }
  }

  static async getItem<T>(key: string): Promise<T | null> {
    try {
      const AsyncStorage = require("@react-native-async-storage/async-storage").default;
      const raw = await AsyncStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch {}

    const mem = MEMORY_STORAGE.get(key);
    return mem ? JSON.parse(mem) : null;
  }
}
