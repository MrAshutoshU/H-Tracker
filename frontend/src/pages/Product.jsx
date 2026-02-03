import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import ProductInfo from '../components/ProductInfo';
import { LoadingState, ErrorState, EmptyState } from '../components/StatusComponents';
import { formatCurrency, formatRelativeTime } from '../utils/frontend-helpers';

const Product = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [liveData, setLiveData] = useState(null);
    const [checkingLive, setCheckingLive] = useState(false);

    // Hardened fetch function
    const fetchProduct = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getProductById(id);
            if (!data) {
                // Should not happen if API throws, but just in case
                setError("Product not found.");
            } else {
                setProduct(data);
            }
        } catch (err) {
            console.error("Product fetch error:", err);
            setError(err.message || "Failed to fetch product data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProduct();
    }, [id]);

    const handleLiveCheck = async () => {
        if (!product?.url) return;
        setCheckingLive(true);
        try {
            const result = await api.checkLiveStatus(product.url);
            setLiveData(result);
            // Optionally merge into main product state if you want to persist it for the session
        } catch (err) {
            alert("Live check failed. Amazon might be limiting requests. Please try again later.");
        } finally {
            setCheckingLive(false);
        }
    };

    if (loading) return <LoadingState message="Loading product details..." />;

    if (error) return (
        <div>
            <ErrorState message={error} onRetry={fetchProduct} />
            <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <button onClick={() => navigate('/')} style={{ color: '#2563eb', textDecoration: 'underline', border: 'none', background: 'none', cursor: 'pointer' }}>
                    &larr; Back to Home
                </button>
            </div>
        </div>
    );

    if (!product) return <EmptyState message="Product not found" />;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h1>Product Page</h1>
                {product.url && (
                    <button
                        onClick={handleLiveCheck}
                        disabled={checkingLive}
                        style={{
                            padding: '0.5rem 1rem',
                            fontSize: '0.85rem',
                            backgroundColor: checkingLive ? '#9ca3af' : '#2563eb',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: checkingLive ? 'wait' : 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem'
                        }}
                    >
                        {checkingLive ? 'Checking Amazon...' : '🔄 Check Live Status'}
                    </button>
                )}
            </div>
            {/* Safe Render: Check product existence again (redundant but safe) */}
            {product && (
                <>
                    <ProductInfo
                        title={product.title}
                        asin={product.pid || product.id}
                        image={product.imageUrl || product.image}
                        price={liveData?.Price
                            ? formatCurrency(liveData.Price)
                            : formatCurrency(product.currentPrice, product.currency)}
                        lastChecked={liveData
                            ? "Just now (Live)"
                            : formatRelativeTime(product.lastChecked || product.updatedAt)}
                        category={product.category}
                        url={product.url}
                        rating={liveData?.Rating}
                        availability={liveData?.availability}
                    />

                    {/* Status Banner */}
                    <div style={{ padding: '1rem', backgroundColor: '#eff6ff', borderLeft: '4px solid #2563eb', borderRadius: '4px', margin: '1rem 0' }}>
                        <h3 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', color: '#1e40af' }}>
                            {product.currentPrice && product.currentPrice !== 'N/A' ? 'Tracking Active' : 'Tracking Initializing'}
                        </h3>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#1e3a8a' }}>
                            {product.currentPrice && product.currentPrice !== 'N/A'
                                ? `Price was last verified ${formatRelativeTime(product.lastChecked || product.updatedAt)}.`
                                : "We just started tracking this product. Please allow up to 24 hours for the first price point to appear."}
                        </p>
                    </div>

                    {/* Buy Decision Insight Section */}
                    <section>
                        <h2>Buy Decision Insight</h2>
                        {product.currentPrice && product.currentPrice !== 'N/A' ? (
                            <p>Based on current data, the price is being monitored. Check the history to spot trends.</p>
                        ) : (
                            <p style={{ color: '#6b7280', fontStyle: 'italic' }}>Insights unavailable without price data.</p>
                        )}
                    </section>

                    {/* Actions Section */}
                    <section>
                        <h2>Actions</h2>
                        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                            <button
                                onClick={() => navigate(`/history/${id}`)}
                                style={{ padding: '0.75rem 1.5rem', cursor: 'pointer', backgroundColor: '#f3f4f6', border: '1px solid #d1d5db', borderRadius: '6px', fontSize: '1rem' }}
                            >
                                View Price History
                            </button>
                            {product.url && (
                                <a
                                    href={product.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={{ padding: '0.75rem 1.5rem', backgroundColor: '#2563eb', color: 'white', textDecoration: 'none', borderRadius: '6px', fontSize: '1rem' }}
                                >
                                    View on Amazon
                                </a>
                            )}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
};

export default Product;
