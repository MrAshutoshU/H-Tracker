/**
 * API Service Layer
 * 
 * RESPONSIBILITY:
 * This file is the ONLY place where backend API calls should be made.
 * It converts backend contract responses to frontend-safe objects.
 */

// Configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';

/**
 * Centralized HTTP request handler
 * Handles headers, JSON parsing, and basic error normalization
 */
const request = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultHeaders = {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    };

    const config = {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    };

    try {
        const response = await fetch(url, config);

        // Handle 204 No Content
        if (response.status === 204) {
            return null;
        }

        const isJson = response.headers.get('content-type')?.includes('application/json');
        const data = isJson ? await response.json() : await response.text();

        if (!response.ok) {
            // Throw standardized error object
            throw {
                status: response.status,
                message: data.message || `API Error: ${response.statusText}`,
                originalError: data
            };
        }

        return data;
    } catch (error) {
        // Network errors (fetch throws TypeError)
        if (error instanceof TypeError) {
            console.error('Network Error:', error);
            throw {
                status: 0,
                message: 'Unable to connect to server. Please check your internet connection or server status.',
                originalError: error
            };
        }
        // Re-throw our standardized errors
        throw error;
    }
};

const api = {
    /**
     * Tracks a new product by URL.
     * 
     * Contract: POST /api/track
     */
    trackProduct: async (url) => {
        try {
            const data = await request('/api/track', {
                method: 'POST',
                body: JSON.stringify({ url }),
            });

            // Normalize response to match Frontend expectations
            // Backend returns: { success: boolean, message: string, productId: long }
            // Frontend expects: { id: string, status: string, message: string }
            return {
                id: data.productId ? data.productId.toString() : null, // Ensure ID is string if UI expects it
                status: data.success ? 'active' : 'error',
                message: data.message,
                originalResponse: data
            };
        } catch (error) {
            throw error;
        }
    },

    /**
     * Fetches all products.
     * 
     * Contract: GET /api/products
     */
    getAllProducts: async () => {
        try {
            const data = await request('/api/products');

            // Normalize Array
            if (!Array.isArray(data)) return [];

            return data.map(product => ({
                id: product.id?.toString(),
                title: product.title || 'Untitled Product',
                pid: product.pid,
                // Map API_CONTRACT 'imageUrl' to Frontend 'image'
                image: product.imageUrl || '',
                url: product.url || ''
            }));
        } catch (error) {
            console.warn('Failed to fetch products', error);
            return []; // Fail gracefully with empty list
        }
    },

    /**
     * Fetches product details by ID.
     * 
     * Contract: GET /api/products/:id
     */
    getProductById: async (id) => {
        try {
            const data = await request(`/api/products/${id}`);

            // Normalize response
            // Missing 'currentPrice' and 'currency' in contract, providing safe defaults
            return {
                id: data.id?.toString(),
                title: data.title || 'Unknown Product',
                pid: data.pid,
                image: data.imageUrl || '',
                url: data.url || '',
                // These fields are missing in backend Product model but required by UI
                currentPrice: 'N/A',
                currency: '',
                lastChecked: data.updatedAt || new Date().toISOString()
            };
        } catch (error) {
            throw error;
        }
    },

    /**
     * Fetches price history for a product.
     * 
     * Contract: GET /api/products/:id/history
     */
    getPriceHistory: async (id) => {
        try {
            const data = await request(`/api/products/${id}/history`);

            if (!Array.isArray(data)) return [];

            // Normalize response
            // Backend: { recordedAt: ISO, price: double, currency: string }
            // Frontend expects: { date: string, price: number }
            return data.map(item => ({
                date: item.recordedAt, // UI likely parses this or expects ISO
                price: item.price,
                currency: item.currency
            }));
        } catch (error) {
            console.warn('Failed to fetch history', error);
            return []; // Fail gracefully
        }
    },

    /**
     * Performs a live check of the product status.
     * User-initiated only.
     * 
     * Contract: POST /api/scrape/amazon (Note: Internal scraper endpoint used for read-only check)
     */
    checkLiveStatus: async (url) => {
        try {
            const data = await request('/api/scrape/amazon', {
                method: 'POST',
                body: JSON.stringify({ url }),
            });
            // data matches ScraperDTO: { Price, MRP, Rating, availability, discount }
            return data;
        } catch (error) {
            console.error('Live check failed', error);
            throw error;
        }
    }
};

export default api;
