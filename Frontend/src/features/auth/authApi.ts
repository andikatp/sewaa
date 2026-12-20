import axios from "axios";

const API = import.meta.env.VITE_API_BASE_URL;
const DEFAULT_ERROR = "Terjadi kesalahan. Coba lagi sebentar lagi.";

export type RegisterPayload = { fullName: string; email: string };

export class ApiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
  }
}

// Menerjemahkan error server menjadi pesan yang aman ditampilkan ke user
async function post(path: string, body: unknown, messages: Record<number, string> = {}) {
  try {
    const res = await axios.post(`${API}${path}`, body, { withCredentials: true });
    return res.data;
  } catch (err) {
    const status = axios.isAxiosError(err) ? err.response?.status : undefined;
    throw new ApiError((status && messages[status]) || DEFAULT_ERROR, status);
  }
}

const mockDelay = () => new Promise<void>((resolve) => setTimeout(resolve, 800));

export async function registerUser(payload: RegisterPayload) {
  if (!API) return mockDelay(); // sementara, hapus saat backend siap
  return post("/auth/register", { ...payload, role: "USER" }, {
    409: "Email sudah terdaftar. Silakan masuk.",
  });
}

// 410 = link tidak berlaku (kedaluwarsa, sudah dipakai, atau tidak valid)
export async function verifyAccount(token: string, password: string) {
  if (!API) {
    await mockDelay(); // mock: token "expired" atau "used" ditolak
    if (token === "expired" || token === "used") {
      throw new ApiError("Link verifikasi tidak berlaku.", 410);
    }
    return;
  }
  return post("/auth/verify", { token, password }, {
    410: "Link verifikasi tidak berlaku.",
  });
}

export async function resendVerification(email: string) {
  if (!API) return mockDelay();
  return post("/auth/resend-verification", { email });
}
