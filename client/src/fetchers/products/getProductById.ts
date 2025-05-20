import { api } from "../../api/axios";
import type { ProductByIdResponse } from "./types";

/**
 * Fetches product by ID
 * @param id Product UUID
 * @returns Promise with product details
 * @throws {AxiosError} When product not found or request fails
 */
export const getProductById = async (
  id: string
): Promise<ProductByIdResponse> => {
  try {
    const response = await api.get<ProductByIdResponse>(`/products/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch product with ID ${id}:`, error);
    throw error;
  }
};
