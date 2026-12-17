import * as SecureStore from 'expo-secure-store';

import { decodeStored, type PluggyCredentials } from '@/common/helpers/credentials';

// Keychain (iOS) / Keystore (Android): criptografado pelo sistema, só este app lê.
const KEY = 'pluggy_credentials';
const OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
};

export async function loadCredentials(): Promise<PluggyCredentials | null> {
  return decodeStored(await SecureStore.getItemAsync(KEY, OPTIONS));
}

export async function saveCredentials(c: PluggyCredentials): Promise<void> {
  await SecureStore.setItemAsync(KEY, JSON.stringify(c), OPTIONS);
}

export async function clearCredentials(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY, OPTIONS);
}
