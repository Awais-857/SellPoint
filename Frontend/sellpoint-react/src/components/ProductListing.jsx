// src/components/ProductListing.jsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { catalogService } from '../services/catalogService';
import ProductCard from './ProductCard';
import styles from './ProductListing.module.css';
import { addToCart } from '../services/cartHelper';
import { IS_DEMO_MODE } from '../config/appConfig';
import DemoCustomerHeader from '../demo/DemoCustomerHeader';
import CustomerHeader from './CustomerHeader';

function ProductListing() {
    const navigate = useNavigate();
    const location = useLocation();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Filter states
    const [selectedCategory, setSelectedCategory] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [appliedSearchTerm, setAppliedSearchTerm] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [minRating, setMinRating] = useState('');
    const [inStock, setInStock] = useState(false);
    const [sortBy, setSortBy] = useState('CreatedDate');
    const [sortOrder, setSortOrder] = useState('DESC');
    const [filtersOpen, setFiltersOpen] = useState(false);

    // Keep the filter drawer from trapping page scroll and allow keyboard dismissal.
    useEffect(() => {
        if (!filtersOpen) return undefined;

        const previousOverflow = document.body.style.overflow;
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setFiltersOpen(false);
        };
        const handleResize = () => {
            if (window.innerWidth > 900) setFiltersOpen(false);
        };

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('resize', handleResize);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('resize', handleResize);
        };
    }, [filtersOpen]);

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalProducts, setTotalProducts] = useState(0);

    const pageSize = 12;

    // Parse URL query params on load
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const categoryParam = params.get('category') || '';
        const searchParam = params.get('search') || '';
        setSelectedCategory(categoryParam);
        setSearchTerm(searchParam);
        setAppliedSearchTerm(searchParam);
        setCurrentPage(1);
    }, [location]);

    // Fetch categories on load


    // Fetch products when filters change


    const fetchCategories = useCallback(async () => {
        try {
            const categoriesData = await catalogService.getCategories();
            setCategories(categoriesData);
        } catch (err) {
            console.error('Failed to fetch categories', err);
        }
    }, []);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const result = await catalogService.listProducts({
                categoryId: selectedCategory || undefined,
                searchTerm: appliedSearchTerm || undefined,
                minPrice: minPrice ? parseFloat(minPrice) : undefined,
                maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
                ...(IS_DEMO_MODE ? { minRating: minRating || undefined, inStock } : {}),
                sortBy,
                sortOrder,
                pageNumber: currentPage,
                pageSize
            });

            setProducts(result.products || []);
            setTotalPages(result.totalPages || 1);
            setTotalProducts(result.totalCount || 0);
        } catch (err) {
            console.error('Failed to fetch products', err);
            setError('Failed to load products. Please try again.');
        } finally {
            setLoading(false);
        }
    }, [selectedCategory, appliedSearchTerm, minPrice, maxPrice, minRating, inStock, sortBy, sortOrder, currentPage]);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const handleSearch = (e) => {
        e.preventDefault();
        setCurrentPage(1);
        setAppliedSearchTerm(searchTerm);
        updateQueryParam('search', searchTerm.trim());
    };

    const handleCategoryChange = (categoryId) => {
        setSelectedCategory(categoryId);
        setCurrentPage(1);
        updateQueryParam('category', categoryId);
    };

    const handleSortChange = (e) => {
        const [newSortBy, newSortOrder] = e.target.value.split('-');
        setSortBy(newSortBy);
        setSortOrder(newSortOrder);
        setCurrentPage(1);
    };

    const removeQueryParams = (keys) => {
        const params = new URLSearchParams(location.search);
        keys.forEach(key => params.delete(key));
        const query = params.toString();
        navigate({
            pathname: location.pathname,
            search: query ? '?' + query : ''
        }, { replace: true });
    };

    const updateQueryParam = (key, value) => {
        const params = new URLSearchParams(location.search);
        if (value) {
            params.set(key, String(value));
        } else {
            params.delete(key);
        }
        const query = params.toString();
        navigate({
            pathname: location.pathname,
            search: query ? '?' + query : ''
        }, { replace: true });
    };

    const handleClearFilters = () => {
        removeQueryParams(['category', 'search']);
        setSelectedCategory('');
        setSearchTerm('');
        setAppliedSearchTerm('');
        setMinPrice('');
        setMaxPrice('');
        setMinRating('');
        setInStock(false);
        // Sorting is a separate preference, so clearing filters keeps it unchanged.
        setCurrentPage(1);
    };

    const handleRemoveFilter = (filterKey) => {
        switch (filterKey) {
            case 'category':
                removeQueryParams(['category']);
                setSelectedCategory('');
                break;
            case 'search':
                removeQueryParams(['search']);
                setSearchTerm('');
                setAppliedSearchTerm('');
                break;
            case 'price':
                setMinPrice('');
                setMaxPrice('');
                break;
            case 'rating':
                setMinRating('');
                break;
            case 'stock':
                setInStock(false);
                break;
            default:
                return;
        }
        setCurrentPage(1);
    };

    const goToPage = (page) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo(0, 0);
        }
    };

    const handleAddToCart = async (product) => {
        if (IS_DEMO_MODE && Array.isArray(product.variants) && product.variants.length) {
            navigate(`/product/${product.productId}`);
            return;
        }
        try {
            await addToCart(product, 1);
            alert(`${product.productName} added to cart!`);
        } catch (err) {
            console.error('Failed to add to cart', err);
            alert('Failed to add to cart. Please try again.');
        }
    };

    // Build the visible chips from filters that are currently applied.
    const activeFilters = [];
    if (selectedCategory) {
        const selectedCategoryData = categories.find(
            category => String(category.categoryId) === String(selectedCategory)
        );
        activeFilters.push({
            key: 'category',
            label: 'Category: ' + (selectedCategoryData?.categoryName || selectedCategory)
        });
    }
    if (appliedSearchTerm.trim()) {
        activeFilters.push({ key: 'search', label: 'Search: ' + appliedSearchTerm.trim() });
    }
    if (minPrice !== '' || maxPrice !== '') {
        const priceLabel = minPrice !== '' && maxPrice !== ''
            ? 'Price: ' + minPrice + ' – ' + maxPrice
            : minPrice !== ''
                ? 'Price: from ' + minPrice
                : 'Price: up to ' + maxPrice;
        activeFilters.push({ key: 'price', label: priceLabel });
    }
    if (IS_DEMO_MODE && minRating !== '') {
        activeFilters.push({ key: 'rating', label: 'Rating: ' + minRating + ' stars & up' });
    }
    if (IS_DEMO_MODE && inStock) {
        activeFilters.push({ key: 'stock', label: 'In stock only' });
    }

    return (
        <div className={styles['product-listing-container']}>
            {/* Header with navigation */}
            {IS_DEMO_MODE ? <DemoCustomerHeader /> : <CustomerHeader />}

            <div className={styles['listing-main']}>
                {/* Compact filter control for tablet and mobile layouts */}
                <button
                    type="button"
                    className={styles['filters-toggle']}
                    aria-expanded={filtersOpen}
                    aria-controls="product-filters"
                    onClick={() => setFiltersOpen(value => !value)}
                >
                    <span aria-hidden="true">☷</span>
                    Filters
                    {activeFilters.length > 0 && (
                        <span className={styles['filters-count']}>{activeFilters.length}</span>
                    )}
                </button>

                {/* Backdrop and drawer for tablet/mobile filter controls. */}
                {filtersOpen && (
                    <button
                        type="button"
                        className={styles['filters-backdrop']}
                        aria-label="Close filters"
                        onClick={() => setFiltersOpen(false)}
                    />
                )}

                {/* Sidebar Filters */}
                <div
                    id="product-filters"
                    className={`${styles['filters-sidebar']} ${filtersOpen ? styles['filters-sidebar-open'] : ''}`}
                    role={filtersOpen ? 'dialog' : undefined}
                    aria-modal={filtersOpen ? 'true' : undefined}
                    aria-labelledby="product-filters-title"
                >
                    <div className={styles['filters-heading']}>
                        <div>
                            <h2 id="product-filters-title">Filters</h2>
                            <span>Refine your results</span>
                        </div>
                        <button
                            type="button"
                            className={styles['filters-close']}
                            aria-label="Close filters"
                            onClick={() => setFiltersOpen(false)}
                        >
                            ×
                        </button>
                    </div>

                    <div className={styles['filter-section']}>
                        <h4>Categories</h4>
                        <button
                            type="button"
                            className={styles['category-filter'] + (selectedCategory === '' ? ` ${styles['active']}` : '')}
                            aria-pressed={selectedCategory === ''}
                            onClick={() => handleCategoryChange('')}
                        >
                            All Products
                        </button>
                        {categories.map(cat => (
                            <button
                                key={cat.categoryId}
                                type="button"
                                className={styles['category-filter'] + (selectedCategory === String(cat.categoryId) || selectedCategory === cat.categoryId ? ` ${styles['active']}` : '')}
                                aria-pressed={selectedCategory === String(cat.categoryId) || selectedCategory === cat.categoryId}
                                onClick={() => handleCategoryChange(cat.categoryId)}
                            >
                                {cat.categoryName}
                            </button>
                        ))}
                    </div>

                    <div className={styles['filter-section']}>
                        <h4>Price Range</h4>
                        <div className={styles['price-inputs']}>
                            <input
                                type="number"
                                placeholder="Min"
                                aria-label="Minimum price"
                                min="0"
                                value={minPrice}
                                onChange={(e) => { setMinPrice(e.target.value); setCurrentPage(1); }}
                            />
                            <span>-</span>
                            <input
                                type="number"
                                placeholder="Max"
                                aria-label="Maximum price"
                                min="0"
                                value={maxPrice}
                                onChange={(e) => { setMaxPrice(e.target.value); setCurrentPage(1); }}
                            />
                        </div>
                    </div>

                    {IS_DEMO_MODE && (
                        <>
                            <div className={styles['filter-section']}>
                                <h4>Minimum Rating</h4>
                                <select value={minRating} onChange={e => { setMinRating(e.target.value); setCurrentPage(1); }}>
                                    <option value="">Any rating</option>
                                    <option value="4">4 stars & up</option>
                                    <option value="3">3 stars & up</option>
                                    <option value="2">2 stars & up</option>
                                </select>
                            </div>
                            <div className={styles['filter-section']}>
                                <label><input type="checkbox" checked={inStock} onChange={e => { setInStock(e.target.checked); setCurrentPage(1); }} /> In-stock products only</label>
                            </div>
                        </>
                    )}

                    <div className={styles['filters-footer']}>
                        <button type="button" onClick={handleClearFilters} className={styles['clear-filters-btn']}>
                            Clear All Filters
                        </button>
                        <button
                            type="button"
                            className={styles['show-products-btn']}
                            onClick={() => setFiltersOpen(false)}
                        >
                            Show Products
                        </button>
                    </div>
                </div>

                {/* Products Grid */}
                <div className={styles['products-main']}>
                    <div className={styles['catalogue-heading']}>
                        <div>
                            <p className={styles['catalogue-eyebrow']}>THE SELLPOINT MARKETPLACE</p>
                            <h1>Shop products</h1>
                            <p>Discover products from our marketplace stores.</p>
                        </div>
                    </div>

                    {/* Search Bar */}
                    <form onSubmit={handleSearch} className={styles['search-bar']} role="search">
                        <input
                            type="search"
                            aria-label="Search marketplace products"
                            placeholder={IS_DEMO_MODE
                                ? "Search products, stores or categories..."
                                : "Search products..."}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <button type="submit">Search</button>
                    </form>

                    {/* Results and sorting controls */}
                    <div className={styles['catalogue-toolbar']}>
                        <div className={styles['results-info']} aria-live="polite">
                            <strong>{totalProducts}</strong> {totalProducts === 1 ? 'product' : 'products'} found
                        </div>
                        <label className={styles['sort-control']}>
                            <span>Sort by</span>
                            <select value={`${sortBy}-${sortOrder}`} onChange={handleSortChange}>
                                <option value="CreatedDate-DESC">Newest first</option>
                                <option value="CreatedDate-ASC">Oldest first</option>
                                <option value="Price-ASC">Price: low to high</option>
                                <option value="Price-DESC">Price: high to low</option>
                                <option value="Name-ASC">Name: A to Z</option>
                                <option value="Name-DESC">Name: Z to A</option>
                                <option value="Popularity-DESC">Most popular</option>
                            </select>
                        </label>
                    </div>

                    {/* Applied filters: each chip removes only its own filter. */}
                    {activeFilters.length > 0 && (
                        <div className={styles['active-filters']} aria-label="Active filters">
                            <span className={styles['active-filters-label']}>Active filters</span>
                            <div className={styles['active-filter-chips']}>
                                {activeFilters.map(filter => (
                                    <button
                                        key={filter.key}
                                        type="button"
                                        className={styles['active-filter-chip']}
                                        onClick={() => handleRemoveFilter(filter.key)}
                                        aria-label={'Remove ' + filter.label + ' filter'}
                                    >
                                        <span>{filter.label}</span>
                                        <span aria-hidden="true">×</span>
                                    </button>
                                ))}
                            </div>
                            <button
                                type="button"
                                className={styles['clear-active-filters']}
                                onClick={handleClearFilters}
                            >
                                Clear all
                            </button>
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && (
                        <div className={styles['loading-state']}>
                            <div className={styles['spinner']}></div>
                            <p>Loading products...</p>
                        </div>
                    )}

                    {/* Error State */}
                    {error && !loading && (
                        <div className={styles['error-state']}>
                            <p>{error}</p>
                            <button onClick={fetchProducts}>Try Again</button>
                        </div>
                    )}

                    {/* Products Grid */}
                    {!loading && !error && (
                        <>
                            {products.length === 0 ? (
                                <div className={styles['no-products']}>
                                    <h2>No products found</h2>
                                    <p>
                                        {activeFilters.length > 0
                                            ? 'No products match your current search and filters. Try removing one or more filters.'
                                            : 'There are no products available to display right now.'}
                                    </p>
                                    {activeFilters.length > 0 && (
                                        <button type="button" onClick={handleClearFilters}>
                                            Clear all filters
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className={styles['products-grid']}>
                                    {products.map(product => (
                                        <ProductCard
                                            key={product.productId}
                                            product={product}
                                            onAddToCart={handleAddToCart}
                                        />
                                    ))}
                                </div>
                            )}
                        </>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className={styles['pagination']}>
                            <button
                                onClick={() => goToPage(currentPage - 1)}
                                disabled={currentPage === 1}
                                aria-label="Go to previous page"
                            >
                                Previous
                            </button>

                            {[...Array(totalPages).keys()].map(page => {
                                const pageNum = page + 1;
                                // Show limited page numbers
                                if (
                                    pageNum === 1 ||
                                    pageNum === totalPages ||
                                    (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)
                                ) {
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => goToPage(pageNum)}
                                            className={currentPage === pageNum ? styles['active'] : styles['page-button']}
                                            aria-current={currentPage === pageNum ? 'page' : undefined}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                } else if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                                    return <span key={pageNum} className={styles['ellipsis']}>
                                        ...
                                    </span>;
                                }
                                return null;
                            })
}
                            <button
                                onClick={() => goToPage(currentPage + 1)}
                                disabled={currentPage === totalPages}
                                aria-label="Go to next page"
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default ProductListing;
