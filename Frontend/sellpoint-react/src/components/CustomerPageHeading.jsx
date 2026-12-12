import React from 'react';
import styles from './CustomerPageHeading.module.css';

export default function CustomerPageHeading({ eyebrow, title, description }) {
  return (
    <header className={styles.heading}>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <h1>{title}</h1>
      {description && <p className={styles.description}>{description}</p>}
    </header>
  );
}
