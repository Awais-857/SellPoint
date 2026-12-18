import React from 'react';
import styles from './CustomerPageHeading.module.css';

export default function CustomerPageHeading({ eyebrow, title, description, icon }) {
  return (
    <header className={styles.heading}>
      {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
      <div className={styles.titleRow}>
        {icon && <span className={styles.icon} aria-hidden="true">{icon}</span>}
        <h1 className={styles.title}>{title}</h1>
      </div>
      {description && <p className={styles.description}>{description}</p>}
    </header>
  );
}
