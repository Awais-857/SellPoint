import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

// Shared catalogue state and query orchestration. API/Demo adapters inject the
// appropriate catalogue service; the presentation view stays data-source agnostic.
export default function useProductListingController({ catalogService, isDemoMode }) {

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
    }, [catalogService]);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const result = await catalogService.listProducts({
                categoryId: selectedCategory || undefined,
                searchTerm: appliedSearchTerm || undefined,
                minPrice: minPrice ? parseFloat(minPrice) : undefined,
                maxPrice: maxPrice ? parseFloat(maxPrice) : undefined,
                ...(isDemoMode ? { minRating: minRating || undefined, inStock } : {}),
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
    }, [catalogService, isDemoMode, selectedCategory, appliedSearchTerm, minPrice, maxPrice, minRating, inStock, sortBy, sortOrder, currentPage]);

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
    if (isDemoMode && minRating !== '') {
        activeFilters.push({ key: 'rating', label: 'Rating: ' + minRating + ' stars & up' });
    }
    if (isDemoMode && inStock) {
        activeFilters.push({ key: 'stock', label: 'In stock only' });
    }

    return {
        products,
        categories,
        loading,
        error,
        selectedCategory,
        searchTerm,
        minPrice,
        maxPrice,
        minRating,
        inStock,
        sortBy,
        sortOrder,
        filtersOpen,
        currentPage,
        totalPages,
        totalProducts,
        setSearchTerm,
        setMinPrice,
        setMaxPrice,
        setMinRating,
        setInStock,
        setCurrentPage,
        setFiltersOpen,
        handleSearch,
        handleCategoryChange,
        handleSortChange,
        handleClearFilters,
        handleRemoveFilter,
        fetchProducts,
        goToPage,
        activeFilters
    };
}
