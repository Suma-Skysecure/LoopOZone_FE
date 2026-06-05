import { apiJson, formatIndianPhone } from './client.service';

export function checkUser(phone) {
  return apiJson('/auth/check-user', {
    method: 'POST',
    body: {
      phone: formatIndianPhone(phone),
    },
  });
}

export function signupUser({ name, email, phone }) {
  return apiJson('/auth/signup', {
    method: 'POST',
    body: {
      name,
      email,
      phone: formatIndianPhone(phone),
    },
  });
}

export function sendLoginOtp(phone) {
  return apiJson('/auth/send-otp', {
    method: 'POST',
    body: {
      phone: formatIndianPhone(phone),
    },
  });
}

export function sendEmailLoginOtp({ email } = {}) {
  return apiJson('/auth/send-email-otp', {
    method: 'POST',
    body: email
      ? {
          email: normalizeEmail(email),
        }
      : undefined,
  });
}

export function verifyLoginOtp({ phone, otp }) {
  return apiJson('/auth/verify-otp', {
    method: 'POST',
    body: {
      phone: formatIndianPhone(phone),
      otp,
    },
  });
}

export function verifyEmailLoginOtp({ email, otp }) {
  return apiJson('/auth/verify-email-otp', {
    method: 'POST',
    body: {
      ...(email ? { email: normalizeEmail(email) } : {}),
      otp,
    },
  });
}

export function refreshAccessToken(refreshToken) {
  return apiJson('/auth/refresh', {
    method: 'POST',
    body: {
      refreshToken,
    },
  });
}

export function logoutUser(refreshToken) {
  return apiJson('/auth/logout', {
    method: 'POST',
    body: {
      refreshToken,
    },
  });
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}
