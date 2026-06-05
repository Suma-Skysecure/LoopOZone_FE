import { NextResponse } from 'next/server';

const AUTH_COOKIE = 'loz_token';
const REFRESH_AUTH_COOKIE = 'loz_refresh_token';
const BACKEND_API_URL = normalizeBackendApiUrl(process.env.LOOPOZONE_API_URL);

export async function POST(request) {
  const token = request.cookies.get(AUTH_COOKIE)?.value || normalizeBearerToken(request.headers.get('authorization'));
  const refreshToken = request.cookies.get(REFRESH_AUTH_COOKIE)?.value || '';

  if (BACKEND_API_URL && token && refreshToken) {
    try {
      await fetch(`${BACKEND_API_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
        body: JSON.stringify({ refreshToken }),
      });
    } catch {
      // Local logout should still clear the browser session.
    }
  }

  const response = NextResponse.json({ success: true });
  response.cookies.delete('loz_token');
  response.cookies.delete('loz_refresh_token');
  return response;
}

function normalizeBackendApiUrl(value = '') {
  return String(value || '').trim().replace(/\/$/, '');
}

function normalizeBearerToken(value = '') {
  return String(value || '').trim().replace(/^Bearer\s+/i, '');
}
