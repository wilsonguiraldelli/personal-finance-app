// Variáveis EXPO_PUBLIC_* vêm do .env do app (veja .env.example).
// No celular, "localhost" é o próprio celular: use o IP do computador na rede (ex.: http://192.168.0.10:8080).
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8080').replace(/\/$/, '');

// Atenção: tudo que é EXPO_PUBLIC_ fica dentro do app. Serve para a POC de uso pessoal.
export const API_TOKEN = process.env.EXPO_PUBLIC_API_TOKEN ?? '';

// Nome mostrado no Resumo e no Perfil (opcional).
export const USER_NAME = (process.env.EXPO_PUBLIC_USER_NAME ?? '').trim();
