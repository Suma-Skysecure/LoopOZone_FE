import { apiJson, formatIndianPhone } from './client.service';

export function getUserProfile() {
  return apiJson('/user/profile');
}

export function getUserDashboard() {
  return apiJson('/user/dashboard');
}

export function getLivePrices(city = 'Mumbai') {
  const query = city ? `?city=${encodeURIComponent(city)}` : '';
  return apiJson(`/prices${query}`);
}

export function getMaterialCategories() {
  return apiJson('/categories');
}

export function updateUserProfile(profileData) {
  return apiJson('/user/profile', {
    method: 'PUT',
    body: profileData,
  });
}

export function requestPhoneChangeOtp(newPhone) {
  return apiJson('/user/change-phone/send-otp', {
    method: 'POST',
    body: { newPhone: formatIndianPhone(newPhone) },
  });
}

export function verifyPhoneChangeOtp(newPhone, otp) {
  return apiJson('/user/change-phone/verify-otp', {
    method: 'POST',
    body: {
      newPhone: formatIndianPhone(newPhone),
      otp: String(otp).trim(),
    },
  });
}

export function switchUserRole() {
  return apiJson('/user/switch-role', {
    method: 'POST',
  });
}

export function updateNotificationPreferences(preferences) {
  return apiJson('/user/notifications/preferences', {
    method: 'PUT',
    body: preferences,
  });
}

export function addWalletFunds(amount) {
  return apiJson('/user/wallet/add-money', {
    method: 'POST',
    body: { amount: Number(amount) },
  });
}

export function withdrawWalletFunds(amount) {
  return apiJson('/user/wallet/withdraw', {
    method: 'POST',
    body: { amount: Number(amount) },
  });
}
export function getUserNotifications() {
  return apiJson('/user/notifications');
}

export function markNotificationAsRead(id) {
  return apiJson(`/user/notifications/${id}/read`, {
    method: 'PUT',
  });
}

export function markAllNotificationsAsRead() {
  return apiJson('/user/notifications/read-all', {
    method: 'PUT',
  });
}

export function deleteNotification(id) {
  return apiJson(`/user/notifications/${id}`, {
    method: 'DELETE',
  });
}

export function getProducts(category = '') {
  const query = category ? `?category=${encodeURIComponent(category)}` : '';
  return apiJson(`/products${query}`);
}

export function getProductById(id) {
  return apiJson(`/products/${id}`);
}

export function getNearbySellers() {
  return apiJson('/nearby-sellers');
}

