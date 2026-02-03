import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { LoadingState, ErrorState, EmptyState } from '../components/StatusComponents';

const Deals = () => {
    const navigate = useNavigate();
    const [deals, setDeals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDeals = async () => {
        setLoading(true);
        setError(null);
        try {
            // Hardening: Reuse getAllProducts since specific Deals endpoint doesn't exist yet
            // In a real scenario, this would filter for 'currentPrice < averagePrice'
            const data = await api.getAllProducts();
            setDeals(data);
        } catch (err) {
            setError(err.message || 'Unable to load deals');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeals();
    }, []);

    return (
        <div>
            {/* Page Heading */}
            <h1>Smart Deals</h1>
            <p>Curated deals based on historical price lows.</p>

            {/* Layout Container */}
            <div>
                {/* Sidebar Section */}
                <aside>
                    <h2>Filters</h2>
                    <p>Category</p>
                    <p>Price Range</p>
                    <p>Platform</p>
                </aside>

                {/* Main Content Section */}
                <main>
                    <h2>Available Deals</h2>
                    <div style={{ padding: '0 0 1rem 0' }}>
                        <p style={{ fontSize: '0.9rem', color: '#6b7280', margin: 0 }}>
                            <span style={{ fontWeight: 600 }}>Note:</span> Prices are subject to change by the retailer. Always check the final price on the store page.
                        </p>
                    </div>

                    {loading && <LoadingState message="Hunting for deals..." />}

                    {error && <ErrorState message={error} onRetry={fetchDeals} />}

                    {!loading && !error && deals.length === 0 && (
                        <EmptyState message="No deals found right now.">
                            <p>Check back later or track a new product to see it here.</p>
                        </EmptyState>
                    )}

                    {!loading && !error && deals.length > 0 && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.5rem' }}>
                            {deals.map(deal => (
                                <div key={deal.id || Math.random()}
                                    style={{
                                        border: '1px solid #e5e7eb',
                                        borderRadius: '8px',
                                        padding: '1.5rem',
                                        cursor: 'pointer',
                                        backgroundColor: 'white',
                                        transition: 'transform 0.2s',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                    }}
                                    onClick={() => deal.id && navigate(`/product/${deal.id}`)}
                                >
                                    <h3 style={{ marginTop: 0, fontSize: '1.1rem' }}>{deal.title}</h3>
                                    {deal.currentPrice && deal.currentPrice !== 'N/A' && (
                                        <p style={{ color: '#16a34a', fontWeight: 'bold', fontSize: '1.25rem' }}>
                                            {deal.currency} {deal.currentPrice}
                                        </p>
                                    )}
                                    <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>
                                        Click to view history
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </main>
            </div>

            {/* Footer */}
            <footer>
                <p>&copy; 2026 Price Tracker Project</p>
            </footer>
        </div>
    );
};

export default Deals;
