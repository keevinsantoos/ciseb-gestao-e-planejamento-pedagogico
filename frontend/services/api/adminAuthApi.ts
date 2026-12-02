import {
  API_ROUTES,
  AdminCreateAccountApiRequest,
  AdminCreateAccountApiResponse,
  AdminUpdateAccountApiRequest,
  AdminResetPasswordApiResponse,
  ApiBaseResponse,
} from '@shared/apiRoutes';
import { auth } from '@/config/firebase';
import { safeJsonFetch, SafeFetchResult } from './httpClient';

async function getAdminAuthHeaders(): Promise<HeadersInit> {
  const token = await auth.currentUser?.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token || ''}`,
  };
}

/**
 * [FRONT-END -> BACK-END HTTP] POST /api/admin/accounts
 */
export async function createAdminAccountApi(
  payload: AdminCreateAccountApiRequest
): Promise<SafeFetchResult<AdminCreateAccountApiResponse>> {
  const headers = await getAdminAuthHeaders();
  return safeJsonFetch<AdminCreateAccountApiResponse>(API_ROUTES.ADMIN.ACCOUNTS, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });
}

/**
 * [FRONT-END -> BACK-END HTTP] PATCH /api/admin/accounts/:id
 */
export async function updateAdminAccountApi(
  id: string,
  payload: AdminUpdateAccountApiRequest
): Promise<SafeFetchResult<ApiBaseResponse>> {
  const headers = await getAdminAuthHeaders();
  return safeJsonFetch<ApiBaseResponse>(API_ROUTES.ADMIN.ACCOUNT_BY_ID(id), {
    method: 'PATCH',
    headers,
    body: JSON.stringify(payload),
  });
}

/**
 * [FRONT-END -> BACK-END HTTP] DELETE /api/admin/accounts/:id
 */
export async function deleteAdminAccountApi(
  id: string
): Promise<SafeFetchResult<ApiBaseResponse>> {
  const headers = await getAdminAuthHeaders();
  return safeJsonFetch<ApiBaseResponse>(API_ROUTES.ADMIN.ACCOUNT_BY_ID(id), {
    method: 'DELETE',
    headers,
  });
}

/**
 * [FRONT-END -> BACK-END HTTP] POST /api/admin/accounts/:id/reset-password
 */
export async function resetAdminAccountPasswordApi(
  id: string,
  email?: string
): Promise<SafeFetchResult<AdminResetPasswordApiResponse>> {
  const headers = await getAdminAuthHeaders();
  return safeJsonFetch<AdminResetPasswordApiResponse>(API_ROUTES.ADMIN.RESET_PASSWORD(id), {
    method: 'POST',
    headers,
    body: JSON.stringify({ email }),
  });
}
