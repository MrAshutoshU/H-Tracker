import React from 'react';

/**
 * Standard Loading State
 * Used when data is being fetched from the backend.
 */
export const LoadingState = ({ message = "Loading..." }) => (
    <div style={{ padding: '2rem', textAlign: 'center', color: '#6b7280' }}>
        <p>{message}</p>
        <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2563eb', margin: '0 5px', animation: 'pulse 1s infinite' }}></span>
        <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2563eb', margin: '0 5px', animation: 'pulse 1s infinite 0.2s' }}></span>
        <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#2563eb', margin: '0 5px', animation: 'pulse 1s infinite 0.4s' }}></span>
        <style>{`
            @keyframes pulse {
                0%, 100% { opacity: 0.4; transform: scale(0.8); }
                50% { opacity: 1; transform: scale(1.2); }
            }
        `}</style>
    </div>
);

/**
 * Standard Error State
 * Used when API calls fail (Network or Backend).
 */
export const ErrorState = ({ message, onRetry }) => (
    <div style={{
        padding: '1.5rem',
        backgroundColor: '#fef2f2',
        border: '1px solid #fecaca',
        borderRadius: '8px',
        color: '#991b1b',
        margin: '1rem 0'
    }}>
        <h3 style={{ marginTop: 0, fontSize: '1.1rem' }}>Something went wrong</h3>
        <p style={{ margin: '0.5rem 0' }}>{message || "Unable to load data. Please try again later."}</p>
        {onRetry && (
            <button
                onClick={onRetry}
                style={{
                    backgroundColor: '#fff',
                    border: '1px solid #fca5a5',
                    color: '#b91c1c',
                    padding: '0.5rem 1rem',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginTop: '0.5rem'
                }}
            >
                Retry
            </button>
        )}
    </div>
);

/**
 * Standard Empty State
 * Used when API returns successful but empty data (e.g., no history, no products).
 */
export const EmptyState = ({ message, children }) => (
    <div style={{
        padding: '3rem 1rem',
        textAlign: 'center',
        backgroundColor: '#f9fafb',
        borderRadius: '8px',
        border: '1px dashed #d1d5db',
        color: '#6b7280'
    }}>
        <h3 style={{ marginTop: 0, fontSize: '1.25rem', color: '#374151' }}>No Data Available</h3>
        <p>{message || "We couldn't find anything here."}</p>
        {children}
    </div>
);
