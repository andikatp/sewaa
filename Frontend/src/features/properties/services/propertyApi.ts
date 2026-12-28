import axios from "axios";
import { MOCK_PROPERTIES, type Property } from "@/mocks/properties.ts";

export type Meta = { page: number; limit: number; total: number; totalPages: number };
export type PageData = { data: Property[]; meta: Meta };

export const LIMIT = 12;
const API = import.meta.env.VITE_API_BASE_URL;

const mockPage = (page: number): PageData => ({
  data: MOCK_PROPERTIES.slice((page - 1) * LIMIT, page * LIMIT),
  meta: {
    page,
    limit: LIMIT,
    total: MOCK_PROPERTIES.length,
    totalPages: Math.ceil(MOCK_PROPERTIES.length / LIMIT),
  },
});

export async function fetchPage(page: number, signal: AbortSignal): Promise<PageData> {
  if (!API) return mockPage(page);
  try {
    const res = await axios.get(`${API}/properties`, {
      params: { page, limit: LIMIT },
      signal,
    });
    return res.data;
  } catch (e) {
    if (axios.isCancel(e)) throw e;
    return mockPage(page); // sementara, hapus saat backend siap
  }
}
