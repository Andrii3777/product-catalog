export interface ResponseDto<T = any> {
  status: boolean;
  statusCode: number;
  message: string;
  data: T;
}

/**
 * Formats a response with a consistent structure.
 * @param status - Indicates success (true) or failure (false).
 * @param statusCode - HTTP status code (e.g., 200, 201, 400).
 * @param message - Descriptive message for the response.
 * @param data - Response data (can be null or any type).
 * @returns A ResponseDto object with the specified structure.
 */
export function formatResponse<T>(
  status: boolean,
  statusCode: number,
  message: string,
  data: T,
): ResponseDto<T> {
  return {
    status,
    statusCode,
    message,
    data,
  };
}
