import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import UrlForm from '../components/UrlForm';
import api from '../services/api';
import { LoadingState, ErrorState, EmptyState } from '../components/StatusComponents';

import { formatRelativeTime } from '../utils/frontend-helpers';

const Home = () => {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [pageState, setPageState] = useState('loading'); // loading, success, error
    const [trackState, setTrackState] = useState('idle'); // idle, tracking, error
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const data = await api.getAllProducts();
                // Client-side sort if needed, though backend does it.
                // Start with raw data
                setProducts(data);
                setPageState('success');
            } catch (error) {
                console.error("Home load error:", error);
                setErrorMessage("Unable to load tracked products. The backend might be unreachable.");
                setPageState('error');
            }
        };

        fetchProducts();
    }, []);

    const handleUrlSubmit = async (e) => {
        const url = e.target.elements['url-input'].value;

        // Basic validation matching UrlForm
        if (!url.includes('amazon.in')) return;
        if (!url.includes('/dp/') && !url.includes('/gp/')) return;

        setTrackState('tracking');

        try {
            const data = await api.trackProduct(url);
            if (data && data.status === 'active') {
                // Navigate to product page on success
                // Fallback to home if ID is missing (though contract says ID should be there)
                const targetId = data.id || '';
                if (targetId) navigate(`/product/${targetId}`);
                else {
                    setTrackState('idle');
                    alert("Product tracked, but no ID returned to navigate.");
                    // Refresh list
                    const updated = await api.getAllProducts();
                    setProducts(updated);
                }
            } else {
                setTrackState('error');
                alert(data?.message || "Failed to track product.");
            }
        } catch (error) {
            setTrackState('error');
            alert(error.message || "Network error while tracking.");
        } finally {
            if (trackState !== 'success') setTrackState('idle');
        }
    };

    const handleRetry = () => {
        setPageState('loading');
        setErrorMessage('');
        api.getAllProducts()
            .then(data => {
                setProducts(data);
                setPageState('success');
            })
            .catch(err => {
                setErrorMessage("Retry failed: " + (err.message || "Unknown error"));
                setPageState('error');
            });
    };

    return (
        <div>
            {/* Header */}
            <header>
                <h1>Price Tracker App</h1>
            </header>

            {/* Hero Section */}
            <section>
                <h2>Track Amazon Price History & Shop Smarter</h2>
                <p>Paste a product link to see historical pricing and make informed buying decisions.</p>

                <p style={{ marginTop: '2rem', fontSize: '0.9rem', color: '#4b5563' }}>Paste an Amazon product link below to start tracking.</p>

                {/* Tracking Form Area */}
                <div onSubmit={handleUrlSubmit} style={{ marginTop: '0.5rem', position: 'relative' }}>
                    {trackState === 'tracking' && (
                        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.7)', zIndex: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <span>Tracking...</span>
                        </div>
                    )}
                    <UrlForm disabled={trackState === 'tracking'} />
                </div>
            </section>

            {/* Recently Tracked Section (New per hardening requirement) */}
            <section>
                <h3>Recently Tracked Products</h3>

                {pageState === 'loading' && <LoadingState message="Loading your products..." />}

                {pageState === 'error' && (
                    <ErrorState
                        message={errorMessage}
                        onRetry={handleRetry}
                    />
                )}

                {pageState === 'success' && products.length === 0 && (
                    <EmptyState message="You haven't tracked any products yet.">
                        <p style={{ fontSize: '0.9rem' }}>Use the form above to add your first product!</p>
                    </EmptyState>
                )}

                {pageState === 'success' && products.length > 0 && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                        {products.map(product => (
                            <div key={product.id || Math.random()}
                                onClick={() => product.id && navigate(`/product/${product.id}`)}
                                style={{
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '8px',
                                    padding: '1rem',
                                    cursor: 'pointer',
                                    transition: 'box-shadow 0.2s',
                                    backgroundColor: 'white'
                                }}
                                onMouseOver={e => e.currentTarget.style.boxShadow = '0 4px 6px -1px rgba(0,0,0,0.1)'}
                                onMouseOut={e => e.currentTarget.style.boxShadow = 'none'}
                            >
                                <div style={{ height: '150px', background: '#f3f4f6', marginBottom: '1rem', borderRadius: '4px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    {product.image ? (
                                        <img src={product.image} alt={product.title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                    ) : (
                                        <span style={{ color: '#9ca3af' }}>No Image</span>
                                    )}
                                </div>
                                <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.title}</h4>
                                <p style={{ margin: 0, fontSize: '0.9rem', color: '#6b7280' }}>
                                    Tracked {formatRelativeTime(product.createdAt || product.updatedAt)}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* How It Works Section */}
            <section>
                <h3>How It Works</h3>
                <div style={{ textAlign: 'left', maxWidth: '600px', margin: '0 auto' }}>
                    <p>1. <strong>Paste URL:</strong> Copy an Amazon product link and paste it above.</p>
                    <p>2. <strong>Track History:</strong> View price changes over time to spot trends.</p>
                    <p>3. <strong>Get Insights:</strong> Receive alerts when prices drop to your target.</p>
                </div>
            </section>

            {/* Footer */}
            <footer>
                <p>&copy; 2026 Price Tracker Project</p>
                <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '1rem' }}>
                    This tool is not affiliated with Amazon. Prices are tracked based on publicly available information.
                </p>
            </footer>
        </div>
    );
};

export default Home;
