import React, { useState, useCallback, useMemo } from "react";
import { feedback } from "../fetchers";
import styles from "../css/FeedbackModal.module.css";

interface FeedbackModalProps {
  productId: string;
  onClose: () => void;
  onFeedbackCreated: () => void;
}

const FeedbackModal: React.FC<FeedbackModalProps> = ({
  productId,
  onClose,
  onFeedbackCreated,
}) => {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (rating === 0) {
        setError("Please select a rating");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        await feedback.createFeedback({
          productId,
          rating,
          message,
        });
        onFeedbackCreated();
        onClose();
      } catch (err) {
        setError("Failed to submit feedback. Please try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    },
    [productId, rating, message, onClose, onFeedbackCreated]
  );

  const handleRatingChange = useCallback((star: number) => {
    setRating(star);
    setError(null); // Clear error when user selects a rating
  }, []);

  const handleMessageChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setMessage(e.target.value);
    },
    []
  );

  const stars = useMemo(() => [1, 2, 3, 4, 5], []);

  const renderStars = useMemo(
    () =>
      stars.map((star) => (
        <span
          key={star}
          className={`${styles.star} ${star <= rating ? styles.filled : ""}`}
          onClick={() => handleRatingChange(star)}
        >
          {star <= rating ? "★" : "☆"}
        </span>
      )),
    [stars, rating, handleRatingChange]
  );

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modal}>
        <button className={styles.closeButton} onClick={onClose}>
          &times;
        </button>

        <h2>Rate Product</h2>

        <form onSubmit={handleSubmit}>
          <div className={styles.ratingContainer}>{renderStars}</div>

          <div className={styles.formGroup}>
            <label>Your Review:</label>
            <textarea
              value={message}
              onChange={handleMessageChange}
              rows={5}
              placeholder="Share your thoughts about this product..."
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default React.memo(FeedbackModal);
