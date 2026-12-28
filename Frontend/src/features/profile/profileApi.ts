import {
  ApiError,
  mockDelay,
  patchMockUser,
  readMockUser,
  request,
} from "@/features/auth/authApi";
import type { AuthUser } from "@/features/auth/authApi";

const API = import.meta.env.VITE_API_BASE_URL;

export async function updateProfile(payload: {
  fullName: string;
}): Promise<AuthUser> {
  if (!API) {
    await mockDelay();
    return patchMockUser(payload);
  }
  const data = await request("put", "/profile", payload, {
    422: "Data profil tidak valid.",
  });
  return data.user ?? data;
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  if (!API) {
    await mockDelay();
    if (payload.currentPassword === "wrongpass") {
      throw new ApiError("Password saat ini salah.", 401);
    }
    return;
  }
  await request("put", "/profile/password", payload, {
    401: "Password saat ini salah.",
  });
}

export async function uploadAvatar(file: File): Promise<AuthUser> {
  if (!API) {
    await mockDelay();
    return patchMockUser({ avatarUrl: URL.createObjectURL(file) });
  }
  const form = new FormData();
  form.append("photo", file);
  const data = await request("post", "/profile/photo", form, {
    413: "Ukuran foto maksimal 1MB.",
  });
  return data.user ?? data;
}

export async function requestEmailChange(payload: {
  newEmail: string;
  currentPassword: string;
}): Promise<AuthUser> {
  if (!API) {
    await mockDelay();
    if (payload.currentPassword === "wrongpass") {
      throw new ApiError("Password saat ini salah.", 401);
    }
    return patchMockUser({ pendingEmail: payload.newEmail });
  }
  const data = await request("put", "/profile/email", payload, {
    401: "Password saat ini salah.",
    409: "Email sudah terdaftar.",
  });
  return data.user ?? data;
}

export async function resendEmailChangeVerification(): Promise<void> {
  if (!API) {
    await mockDelay();
    return;
  }
  await request("post", "/profile/email/resend");
}

// Mock: token "expired"/"used" ditolak; selain itu mengganti email -> pendingEmail
export async function verifyEmailChange(token: string): Promise<AuthUser> {
  if (!API) {
    await mockDelay();
    if (token === "expired" || token === "used") {
      throw new ApiError("Link verifikasi tidak berlaku.", 410);
    }
    const current = readMockUser();
    if (!current) throw new ApiError("Link verifikasi tidak berlaku.", 410);
    if (!current.pendingEmail) return current; // sudah diterapkan sebelumnya
    return patchMockUser({
      email: current.pendingEmail,
      pendingEmail: null,
      isVerified: true,
    });
  }
  const data = await request(
    "post",
    "/profile/email/verify",
    { token },
    {
      410: "Link verifikasi tidak berlaku.",
    },
  );
  return data.user ?? data;
}
