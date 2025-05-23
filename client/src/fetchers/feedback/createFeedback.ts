import { protectedApi } from "../../api/axios";
import type { CreateFeedbackPayload, CreateFeedbackResponse } from "./types";

/**
 * Creates a new product feedback
 * @param payload Feedback data (productId, rating, message)
 * @returns Promise with created feedback
 * @throws {AxiosError} When request fails
 */
export const createFeedback = async (
  payload: CreateFeedbackPayload
): Promise<CreateFeedbackResponse> => {
  try {
    const response = await protectedApi.post<CreateFeedbackResponse>(
      "/feedback",
      payload
    );
    return response.data;
  } catch (error) {
    console.error("Failed to create feedback:", error);
    throw error;
  }
};
