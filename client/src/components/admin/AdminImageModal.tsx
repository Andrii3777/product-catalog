import { useState, useCallback } from "react";
import { Upload } from "antd";
import { UploadOutlined } from "@ant-design/icons";
import type { UploadFile } from "antd/es/upload/interface";
import styles from "../../css/admin/AdminUploadImageModal.module.css";
import { uploadImages } from "../../fetchers/admin/images";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILE_COUNT = 5;
const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp"];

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

  const generatePreview = (file: File): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result as string);
      reader.readAsDataURL(file);
    });
  };

  const validateFiles = (files: File[]) => {
    const errors: string[] = [];

    if (files.length > MAX_FILE_COUNT) {
      errors.push(`Maximum ${MAX_FILE_COUNT} files allowed`);
    }

    files.forEach((file) => {
      if (!ALLOWED_FILE_TYPES.includes(file.type)) {
        errors.push(`File ${file.name} has unsupported format`);
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(
          `File ${file.name} exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`
        );
      }
    });

    setValidationErrors(errors);
    return errors.length === 0;
  };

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

      onSubmit();
      onClose();
    } finally {
      setLoading(false);
    }
  }, [fileList, productId, onClose, onSubmit]);

  const beforeUpload = (file: File) => {
    const isAllowedType = ALLOWED_FILE_TYPES.includes(file.type);
    const isWithinSizeLimit = file.size <= MAX_FILE_SIZE;
    const isWithinCountLimit = fileList.length < MAX_FILE_COUNT;

    if (!isAllowedType || !isWithinSizeLimit || !isWithinCountLimit) {
      return Upload.LIST_IGNORE;
    }

    return false;
  };

  const handleChange = async ({ fileList }: { fileList: UploadFile[] }) => {
    const limitedFileList = fileList.slice(-MAX_FILE_COUNT);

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

    const files = updatedFileList
      .filter((file) => file.originFileObj)
      .map((file) => file.originFileObj as File);
    validateFiles(files);
  };

  const handleRemove = (file: UploadFile) => {
    const newFileList = fileList.filter((item) => item.uid !== file.uid);
    setFileList(newFileList);

    const files = newFileList
      .filter((f) => f.originFileObj)
      .map((f) => f.originFileObj as File);
    validateFiles(files);

    return true;
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>
        <h2>Upload Product Images</h2>

        <div className={styles.uploadInfo}>
          <p>Max files: {MAX_FILE_COUNT}</p>
          <p>Max size per file: {MAX_FILE_SIZE / 1024 / 1024}MB</p>
          <p>Allowed formats: JPEG, PNG, WEBP</p>
        </div>

        <Upload
          multiple
          beforeUpload={beforeUpload}
          onChange={handleChange}
          fileList={fileList}
          accept={ALLOWED_FILE_TYPES.join(",")}
          listType="picture-card"
          onRemove={handleRemove}
          showUploadList={{
            showPreviewIcon: true,
            showRemoveIcon: true,
            showDownloadIcon: false,
          }}
        >
          {fileList.length >= MAX_FILE_COUNT ? null : (
            <div>
              <UploadOutlined style={{ fontSize: 20 }} />
              <div style={{ marginTop: 8 }}>Upload</div>
            </div>
          )}
        </Upload>

        {validationErrors.length > 0 && (
          <div className={styles.validationErrors}>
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
            disabled={
              fileList.length === 0 || loading || validationErrors.length > 0
            }
          >
            {loading ? "Uploading..." : "Upload Images"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminImageModal;
