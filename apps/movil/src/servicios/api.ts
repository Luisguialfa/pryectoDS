// Dirección del API (Expo la toma de .env.local → EXPO_PUBLIC_API_URL).
// Todas las pantallas la leen de aquí, así se configura en un solo lugar.
export const urlApi = process.env.EXPO_PUBLIC_API_URL?.trim() || undefined;
