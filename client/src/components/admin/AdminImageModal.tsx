import React, { useState, useCallback, useMemo } from "react";
import { Upload, message } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import type { UploadFile } from "antd/es/upload/interface";
import styles from "../../css/admin/AdminUploadImageModal.module.css";
import { uploadImages } from "../../fetchers/admin/images";

const FILE_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_COUNT: 5,
  ALLOWED_TYPES: ["image/jpeg", "image/png", "image/webp"],
  ALLOWED_EXTENSIONS: [".jpg", ".jpeg", ".png", ".webp"],
};

interface AdminImageModalProps {
  productId: string;
  onClose: () => void;
  onSubmit: () => void;
}

const AdminImageModal: React.FC<AdminImageModalProps> = ({
  productId,
  onClose,
  onSubmit,
}) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const generatePreview = useCallback((file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  }, []);

  const validateFiles = useCallback((files: File[]): boolean => {
    const errors: string[] = [];

    if (files.length > FILE_LIMITS.MAX_COUNT) {
      errors.push(`Maximum ${FILE_LIMITS.MAX_COUNT} files allowed`);
    }

    files.forEach((file) => {
      if (!FILE_LIMITS.ALLOWED_TYPES.includes(file.type)) {
        errors.push(
          `File ${
            file.name
          }: Unsupported format (${FILE_LIMITS.ALLOWED_EXTENSIONS.join(", ")})`
        );
      }

      if (file.size > FILE_LIMITS.MAX_SIZE) {
        errors.push(
          `File ${file.name} exceeds ${
            FILE_LIMITS.MAX_SIZE / 1024 / 1024
          }MB limit`
        );
      }
    });

    setValidationErrors(errors);
    return errors.length === 0;
  }, []);

  const handleUpload = useCallback(async () => {
    const files = fileList
      .filter((file) => file.originFileObj)
      .map((file) => file.originFileObj as File);

    if (!validateFiles(files)) {
      return;
    }

    try {
      setLoading(true);
      setValidationErrors([]);

      await uploadImages({
        productId,
        images: files,
      });

      message.success("Images uploaded successfully");
      onSubmit();
      onClose();
    } catch (error) {
      message.error("Failed to upload images");
      console.error("Upload error:", error);
    } finally {
      setLoading(false);
    }
  }, [fileList, productId, validateFiles, onSubmit, onClose]);

  const beforeUpload = useCallback(
    (file: File) => {
      const isValidType = FILE_LIMITS.ALLOWED_TYPES.includes(file.type);
      const isValidSize = file.size <= FILE_LIMITS.MAX_SIZE;
      const isWithinCount = fileList.length < FILE_LIMITS.MAX_COUNT;

      if (!isValidType) {
        message.error(
          `You can only upload ${FILE_LIMITS.ALLOWED_EXTENSIONS.join(
            ", "
          )} files`
        );
      } else if (!isValidSize) {
        message.error(
          `Image must be smaller than ${FILE_LIMITS.MAX_SIZE / 1024 / 1024}MB!`
        );
      } else if (!isWithinCount) {
        message.error(`Maximum ${FILE_LIMITS.MAX_COUNT} files allowed`);
      }

      return !(isValidType && isValidSize && isWithinCount)
        ? Upload.LIST_IGNORE
        : false;
    },
    [fileList.length]
  );

  const handleChange = useCallback(
    async ({ fileList: newFileList }: { fileList: UploadFile[] }) => {
      const limitedFileList = newFileList.slice(-FILE_LIMITS.MAX_COUNT);

      const updatedFileList = await Promise.all(
        limitedFileList.map(async (file) => {
          if (file.originFileObj && !file.thumbUrl) {
            const preview = await generatePreview(file.originFileObj);
            return {
              ...file,
              thumbUrl: preview,
              status: "done",
            };
          }
          return file;
        })
      );

      setFileList(updatedFileList as UploadFile[]);
      validateFiles(
        updatedFileList
          .filter((f) => f.originFileObj)
          .map((f) => f.originFileObj as File)
      );
    },
    [generatePreview, validateFiles]
  );

  const handleRemove = useCallback(
    (file: UploadFile) => {
      const newFileList = fileList.filter((item) => item.uid !== file.uid);
      setFileList(newFileList);
      validateFiles(
        newFileList
          .filter((f) => f.originFileObj)
          .map((f) => f.originFileObj as File)
      );
      return true;
    },
    [fileList, validateFiles]
  );

  const uploadDisabled = useMemo(
    () => fileList.length === 0 || loading || validationErrors.length > 0,
    [fileList, loading, validationErrors]
  );

  const uploadInfo = useMemo(
    () => (
      <div className={styles.uploadInfo}>
        <p>Max files: {FILE_LIMITS.MAX_COUNT}</p>
        <p>Max size per file: {FILE_LIMITS.MAX_SIZE / 1024 / 1024}MB</p>
        <p>Allowed formats: {FILE_LIMITS.ALLOWED_EXTENSIONS.join(", ")}</p>
      </div>
    ),
    []
  );

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button
          className={styles.closeButton}
          onClick={onClose}
          disabled={loading}
          aria-label="Close modal"
        >
          &times;
        </button>
        <h2>Upload Product Images</h2>

        {uploadInfo}

        <Upload
          multiple
          beforeUpload={beforeUpload}
          onChange={handleChange}
          fileList={fileList}
          accept={FILE_LIMITS.ALLOWED_TYPES.join(",")}
          listType="picture-card"
          onRemove={handleRemove}
          showUploadList={{
            showPreviewIcon: true,
            showRemoveIcon: true,
            showDownloadIcon: false,
          }}
          disabled={loading}
        >
          {fileList.length >= FILE_LIMITS.MAX_COUNT ? null : (
            <div>
              <UploadOutlined style={{ fontSize: 20 }} />
              <div style={{ marginTop: 8 }}>Upload</div>
            </div>
          )}
        </Upload>

        {validationErrors.length > 0 && (
          <div className={styles.validationErrors} role="alert">
            {validationErrors.map((error, index) => (
              <div key={index} className={styles.validationError}>
                {error}
              </div>
            ))}
          </div>
        )}

        <div className={styles.modalFooter}>
          <button
            className={styles.submitButton}
            onClick={handleUpload}
            disabled={uploadDisabled}
          >
            {loading ? "Uploading..." : "Upload Images"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default React.memo(AdminImageModal);
