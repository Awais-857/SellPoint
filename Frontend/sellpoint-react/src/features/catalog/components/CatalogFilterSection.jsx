import styles from './CatalogFilterSection.module.css';

function CatalogFilterSection({ title, children, defaultOpen = false }) {
    return (
        <details className={styles['catalog-filter-section']} open={defaultOpen}>
            <summary className={styles['catalog-filter-summary']}>
                <span>{title}</span>
                <span className={styles['catalog-filter-chevron']} aria-hidden="true" />
            </summary>
            <div className={styles['catalog-filter-content']}>
                {children}
            </div>
        </details>
    );
}

export default CatalogFilterSection;
