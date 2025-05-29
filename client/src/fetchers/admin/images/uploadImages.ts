import { protectedApi } from "../../../api/axios";
import type { UploadImagesPayload, UploadImagesResponse } from "./types";

export const uploadImages = async (
  payload: UploadImagesPayload
): Promise<UploadImagesResponse> => {
  try {
    const formData = new FormData();
    formData.append("productId", payload.productId);

    payload.images.forEach((image) => {
      formData.append("images", image);
    });

    const response = await protectedApi.post<UploadImagesResponse>(
      "/admin/images/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Failed to upload images:", error);
    throw error;
  }
};
