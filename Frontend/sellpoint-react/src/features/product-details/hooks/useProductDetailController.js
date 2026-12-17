import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

export default function useProductDetailController({ catalogService, addToCart, isDemoMode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [purchaseFeedback, setPurchaseFeedback] = useState({ type: '', message: '' });
  const [reviews, setReviews] = useState([]);
  const [reviewError, setReviewError] = useState('');
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedVariantId, setSelectedVariantId] = useState('');

  const selectedVariant = useMemo(
    () => product?.variants?.find(item => String(item.variantId) === String(selectedVariantId))
      || product?.variants?.[0] || null,
    [product, selectedVariantId]
  );
  const availableStock = selectedVariant
    ? Number(selectedVariant.stockQuantity)
    : Number(product?.stockQuantity || 0);
  const displayedPrice = Number(selectedVariant?.price ?? product?.price ?? 0);

  const fetchProduct = useCallback(async () => {
    setLoading(true);
    setError('');
    setProduct(null);
    setRelatedProducts([]);

    try {
      const productData = await catalogService.getProductById(id);
      if (!productData) {
        setError('Product not found');
        return;
      }

      setProduct(productData);
      if (!productData.categoryId) return;

      try {
        const result = await catalogService.listProducts({
          categoryId: productData.categoryId, pageSize: 12, pageNumber: 1
        });
        const candidates = Array.isArray(result) ? result : result?.products || [];
        setRelatedProducts(candidates
          .filter(item => String(item.productId) !== String(productData.productId))
          .slice(0, 4));
      } catch (relatedError) {
        console.error('Failed to fetch related products', relatedError);
      }
    } catch (fetchError) {
      console.error('Failed to fetch product', fetchError);
      setProduct(null);
      setError(fetchError.response?.status === 404
        ? 'Product not found'
        : "We couldn't load product details. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [catalogService, id]);

  const fetchReviews = useCallback(async () => {
    setReviewError('');
    setReviews([]);
    try {
      const result = await catalogService.getProductReviews(id);
      setReviews(Array.isArray(result) ? result : []);
    } catch (reviewError) {
      console.error('Failed to fetch reviews', reviewError);
      setReviewError("Reviews couldn't be loaded. Please try again.");
    }
  }, [catalogService, id]);

  useEffect(() => {
    setQuantity(1);
    setSelectedVariantId('');
    fetchProduct();
    fetchReviews();
  }, [fetchProduct, fetchReviews]);

  const handleQuantityChange = event => {
    const value = Number.parseInt(event.target.value, 10);
    if (Number.isInteger(value) && value >= 1 && value <= availableStock) setQuantity(value);
  };
  const incrementQuantity = () => {
    if (quantity < availableStock) setQuantity(current => current + 1);
  };
  const decrementQuantity = () => {
    if (quantity > 1) setQuantity(current => current - 1);
  };
  const handleVariantChange = value => {
    setSelectedVariantId(value);
    setQuantity(1);
  };
  const handleAddToCart = async () => {
    if (!product) return false;
    setAddingToCart(true);
    setPurchaseFeedback({ type: '', message: '' });
    try {
      await addToCart(product, quantity, selectedVariant);
      setPurchaseFeedback({ type: 'success', message: `${quantity} × ${product.productName} added to your cart.` });
      return true;
    } catch (actionError) {
      console.error('Failed to add to cart', actionError);
      setPurchaseFeedback({ type: 'error', message: actionError.message || 'Failed to add to cart. Please try again.' });
      return false;
    } finally {
      setAddingToCart(false);
    }
  };
  const handleBuyNow = () => {
    if (!product) return;
    if (availableStock < quantity || quantity < 1) {
      setPurchaseFeedback({ type: 'error', message: 'Please choose an available quantity.' });
      return;
    }
    const checkoutPath = `/checkout?buyNow=${product.productId}&quantity=${quantity}${isDemoMode && selectedVariant ? `&variantId=${selectedVariant.variantId}` : ''}`;
    if (!isDemoMode && !localStorage.getItem('token')) {
      navigate('/login', { state: { from: checkoutPath } });
      return;
    }
    navigate(checkoutPath);
  };

  return {
    product, loading, error, quantity, addingToCart, purchaseFeedback,
    reviews, reviewError, relatedProducts, selectedVariant, availableStock, displayedPrice,
    onQuantityChange: handleQuantityChange, onIncrementQuantity: incrementQuantity,
    onDecrementQuantity: decrementQuantity, onVariantChange: handleVariantChange,
    onAddToCart: handleAddToCart, onBuyNow: handleBuyNow, onRetryReviews: fetchReviews, onRetryProduct: fetchProduct
  };
}
