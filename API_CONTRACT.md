# API Contract

This document defines the strict interface between the Frontend and Backend.
**Status**: DRAFT - TO BE IMPLEMENTED.

---

## 1. Core Domain Models

### Product
| Field | Type | Nullable | Description |
|---|---|---|---|
| id | Long | No | Unique identifier (Database ID) |
| pid | String | No | Unique Product ID (e.g., ASIN) |
| title | String | No | Product title/name |
| category | String | Yes | Product category |
| imageUrl | String | No | URL to product main image |
| createdAt | String | No | ISO Timestamp |
| updatedAt | String | Yes | ISO Timestamp |

### PriceHistory
| Field | Type | Nullable | Description |
|---|---|---|---|
| id | Long | No | Unique identifier |
| productId | Long | No | Foreign key to Product |
| price | Double | No | Recorded price value |
| currency | String | No | Currency code (e.g., "INR", "USD") |
| recordedAt | String | No | ISO Timestamp of when price was checked |

### Alert
| Field | Type | Nullable | Description |
|---|---|---|---|
| id | Long | No | Unique identifier |
| productId | Long | No | Product to watch |
| targetPrice | Double | No | Price threshold for notification |
| email | String | No | Email to notify |
| isActive | Boolean | No | Whether alert is currently active |

### TrackResult (DTO)
| Field | Type | Nullable | Description |
|---|---|---|---|
| success | Boolean | No | Operation success status |
| message | String | Yes | Human readable message |
| productId | Long | Yes | ID of the tracked product (if success) |

---

## 2. Required API Endpoints

### Product Management

#### Track New Product
Used by: `UrlForm.jsx`
*   **Method**: `POST`
*   **URL**: `/api/track`
*   **Request Body**:
    ```json
    {
      "url": "https://amazon.in/dp/..."
    }
    ```
*   **Response**: `TrackResult` (JSON)
    ```json
    {
      "success": true,
      "message": "Product tracked successfully",
      "productId": 101
    }
    ```

#### Get All Products
Used by: `Home.jsx` (Landing list), `Deals.jsx`
*   **Method**: `GET`
*   **URL**: `/api/products`
*   **Response**: Array of `Product`
    ```json
    [
      { "id": 1, "title": "Sony Headphones", "pid": "...", ... },
      { "id": 2, "title": "iPhone 15", "pid": "...", ... }
    ]
    ```

#### Get Product Details
Used by: `Product.jsx`, `ProductInfo.jsx`
*   **Method**: `GET`
*   **URL**: `/api/products/{id}`
*   **Response**: `Product`
    ```json
    {
      "id": 101,
      "title": "Sony Headphones",
      "pid": "B09XS7JWHH",
      "imageUrl": "...",
      ...
    }
    ```

#### Get Price History
Used by: `History.jsx`, `PriceChart.jsx`
*   **Method**: `GET`
*   **URL**: `/api/products/{id}/history`
*   **Query Params**: `?range=7d` (optional)
*   **Response**: Array of `PriceHistory`
    ```json
    [
      { "date": "2023-10-01T12:00:00Z", "price": 2999.00 },
      { "date": "2023-10-02T12:00:00Z", "price": 2899.00 }
    ]
    ```

### Alerts

#### Create Alert
Used by: `Product.jsx` (via new conceptual "Set Alert" feature) / `Alerts.jsx`
*   **Method**: `POST`
*   **URL**: `/api/alerts`
*   **Request Body**:
    ```json
    {
      "productId": 101,
      "targetPrice": 2500.00,
      "email": "user@example.com"
    }
    ```
*   **Response**:
    ```json
    { "success": true, "alertId": 505 }
    ```

---

## 3. Ownership Matrix

| Endpoint | Status | Owner | Action Required |
|---|---|---|---|
| `POST /api/track` | **Exists** | Backend | **Align Response**: Frontend expects `id`/`status`, Backend returns `productId`/`success`. |
| `GET /api/products` | **Missing** | Backend | **Create**: Needs `ProductController` standard CRUD. |
| `GET /api/products/{id}` | **Missing** | Backend | **Create**: Needs `ProductController` standard CRUD. |
| `GET /api/products/{id}/history` | **Missing** | Backend | **Create**: Needs endpoint fetching `PriceHistory` entities. |
| `POST /api/alerts` | **Missing** | Backend | **Create**: Needs `UserAlertController`. |
| `GET /api/alerts` | **Missing** | Backend | **Create**: Needs `UserAlertController`. |
| `POST /api/scrape/amazon` | **Exists** | Backend | No Frontend usage triggered yet. Internal tool? |
| `POST /api/scrape/flipshope` | **Exists** | Backend | No Frontend usage triggered yet. Internal tool? |

---

## 4. Breaking Mismatches

### 1. Track Product Response Schema
*   **Frontend Mock defined in `api.js`**:
    *   Returns: `{ id: 'prod_123', status: 'active', message: '...' }`
*   **Backend Implementation in `PriceTrackController`**:
    *   Returns: `{ success: true, message: '...', productId: 123 }`
*   **Action**: Frontend `api.js` adaptation layer must standardize this OR Backend must change `TrackResultDTO`. (Standard defined above favors Backend's `success` bool + `productId` long).

### 2. "Ghost" Endpoints
*   Frontend `api.js` blindly calls/mocks `getProductById` and `getPriceHistory` assuming a REST standards backend.
*   **Reality**: Backend implementation is zero for these. The controller layer is practically empty except for the tracking trigger.

### 3. Data Types
*   Frontend `api.js` mocks `price` as `number`. Backend `PriceHistory` entity uses `double`. This is compatible (JSON number).
*   Frontend mocks `date` as `YYYY-MM-DD`. Backend `PriceHistory` uses `dateTime` probably. Contract mandates ISO string `YYYY-MM-DDTHH:mm:ss` for precision.
