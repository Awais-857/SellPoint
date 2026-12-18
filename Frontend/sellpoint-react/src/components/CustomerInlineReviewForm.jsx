import React from 'react';
import styles from './CustomerInlineReviewForm.module.css';

export default function CustomerInlineReviewForm({
  rating,
  onRatingChange,
  comment,
  onCommentChange,
  onSubmit,
  onCancel,
  submitting = false,
  feedback = ''
}) {
  return (
    <form className={styles.form} onSubmit={onSubmit}>
      <fieldset className={styles.stars}>
        <legend>Rating</legend>
        {[1, 2, 3, 4, 5].map(value => (
          <button
            key={value}
            type="button"
            aria-label={`Rate ${value} out of 5 stars`}
            aria-pressed={rating === value}
            onClick={() => onRatingChange(value)}
          >
            {value <= rating ? '★' : '☆'}
          </button>
        ))}
      </fieldset>
      <label className={styles.comment}>
        Comment
        <textarea
          value={comment}
          onChange={event => onCommentChange(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Share your experience"
        />
      </label>
      {feedback && <p className={styles.feedback} role="status">{feedback}</p>}
      <div className={styles.actions}>
        <button type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit review'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
