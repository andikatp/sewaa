import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;
const DEFAULT_ERROR = "Terjadi kesalahan. Coba lagi sebentar lagi.";

export type RegisterPayload = { fullName: string; email: string };
export type LoginPayload = { email: string; password: string };
export type AuthUser = {
  id: string;
  fullName: string;
  email: string;
  role: "USER" | "TENANT";
  isVerified: boolean;
  avatarUrl: string | null;
  provider: "EMAIL" | "GOOGLE";
  pendingEmail: string | null;
};
export type TenantRegisterPayload = {
  fullName: string;
  email: string;
  businessName: string;
};

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

type Method = "get" | "post" | "put" | "patch" | "delete";

export async function request(
  method: Method,
  path: string,
  body?: unknown,
  messages: Record<number, string> = {},
) {
  try {
    const res = await axios.request({
      method,
      url: `${API}${path}`,
      data: body,
      withCredentials: true,
    });
    return res.data;
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
    throw new ApiError((status && messages[status]) || DEFAULT_ERROR, status);
  }
}

const post = (path: string, body: unknown, messages?: Record<number, string>) =>
  request("post", path, body, messages);

export const mockDelay = () =>
  new Promise<void>((resolve) => setTimeout(resolve, 800));

export async function registerUser(payload: RegisterPayload) {
  if (!API) return mockDelay();
  return post(
    "/auth/register",
    { ...payload, role: "USER" },
    {
      409: "Email sudah terdaftar. Silakan masuk.",
    },
  );
}

// 410 = link tidak berlaku (kedaluwarsa, sudah dipakai, atau tidak valid)
export async function verifyAccount(token: string, password: string) {
  if (!API) {
    await mockDelay();
    if (token === "expired" || token === "used") {
      throw new ApiError("Link verifikasi tidak berlaku.", 410);
    }
    return;
  }
  return post(
    "/auth/verify",
    { token, password },
    {
      410: "Link verifikasi tidak berlaku.",
    },
  );
}

export async function resendVerification(email: string) {
  if (!API) return mockDelay();
  return post("/auth/resend-verification", { email });
}

// Sesi mock disimpan di localStorage agar tetap ada saat refresh (sementara)
const MOCK_KEY = "sewaa-mock-user";

export const readMockUser = (): AuthUser | null => {
  try {
    return JSON.parse(localStorage.getItem(MOCK_KEY) ?? "null");
  } catch {
    return null;
  }
};

export function patchMockUser(patch: Partial<AuthUser>): AuthUser {
  const current = readMockUser();
  const user: AuthUser = {
    id: current?.id ?? "mock-user",
    fullName: current?.fullName ?? "Mock User",
    email: current?.email ?? "mock@mail.com",
    role: current?.role ?? "USER",
    isVerified: current?.isVerified ?? true,
    avatarUrl: current?.avatarUrl ?? null,
    provider: current?.provider ?? "EMAIL",
    pendingEmail: current?.pendingEmail ?? null,
    ...patch,
  };
  localStorage.setItem(MOCK_KEY, JSON.stringify(user));
  return user;
}

// Mock: email berisi "unverified" -> 403, password "wrongpass" -> 401,
// email berawalan "pending" -> belum terverifikasi, "google" -> akun Google
async function mockLogin({ email, password }: LoginPayload): Promise<AuthUser> {
  await mockDelay();
  if (email.includes("unverified"))
    throw new ApiError("Email belum terverifikasi.", 403);
  if (password === "wrongpass")
    throw new ApiError("Email atau password salah.", 401);
  const isTenant = email.includes("tenant");
  const user: AuthUser = {
    id: isTenant ? "mock-tenant" : "mock-user",
    fullName: isTenant ? "Bali Sewa Properti" : email.split("@")[0],
    email,
    role: isTenant ? "TENANT" : "USER",
    isVerified: !email.startsWith("pending"),
    avatarUrl: null,
    provider: email.startsWith("google") ? "GOOGLE" : "EMAIL",
    pendingEmail: null,
  };
  localStorage.setItem(MOCK_KEY, JSON.stringify(user));
  return user;
}

export async function loginUser(payload: LoginPayload): Promise<AuthUser> {
  if (!API) return mockLogin(payload);
  const data = await post("/auth/login", payload, {
    401: "Email atau password salah.",
    403: "Email belum terverifikasi.",
  });
  return data.user;
}

// Selalu sukses di sisi tampilan agar tidak membocorkan apakah email terdaftar
export async function requestPasswordReset(email: string) {
  if (!API) return mockDelay();
  return post("/auth/password-reset", { email });
}

// Mock: link reset hanya sekali pakai; token "expired" dan "used" selalu ditolak
const usedResetTokens = new Set<string>();

async function mockConfirmReset(token: string) {
  await mockDelay();
  if (token === "expired" || token === "used" || usedResetTokens.has(token)) {
    throw new ApiError("Link reset tidak berlaku.", 410);
  }
  usedResetTokens.add(token);
}

// 410 = link tidak berlaku (sudah dipakai atau tidak valid)
export async function confirmPasswordReset(token: string, password: string) {
  if (!API) return mockConfirmReset(token);
  return post(
    "/auth/password-reset/confirm",
    { token, password },
    {
      410: "Link reset tidak berlaku.",
    },
  );
}

// Mengembalikan null jika belum login (401)
export async function getMe(): Promise<AuthUser | null> {
  if (!API) return readMockUser();
  try {
    const res = await axios.get(`${API}/auth/me`, { withCredentials: true });
    return res.data.user;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) return null;
    throw new ApiError(DEFAULT_ERROR);
  }
}

export async function logoutUser() {
  if (!API) return localStorage.removeItem(MOCK_KEY);
  return post("/auth/logout", {});
}

export async function registerTenant(payload: TenantRegisterPayload) {
  if (!API) return mockDelay();
  return post(
    "/auth/register",
    { ...payload, role: "TENANT" },
    {
      409: "Email sudah terdaftar. Silakan masuk.",
    },
  );
}
