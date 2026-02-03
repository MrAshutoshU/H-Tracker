# Project Inventory

## 1. Frontend Inventory

### Tech Stack
- **Framework**: React 19.2.3
- **Build Tool**: Create React App (react-scripts 5.0.1)
- **Routing**: React Router DOM 7.12.0
- **Charts**: Chart.js 4.5.1 with react-chartjs-2
- **Styling**: 
  - `index.css` (Vanilla CSS variables and rules)
  - `tailwind.config.js` exists but `tailwindcss` is **NOT** listed in dependencies.
- **Language**: JavaScript

### Folder Structure
- `src/`
  - `components/` (Reusable UI components)
  - `marketing/` (Marketing specific pages)
  - `pages/` (Main application views)
  - `services/` (API logic)
  - `App.js` (Main routing configuration)
  - `index.css` (Global styles)

### Pages & Screens
- **Home / Landing** (`/`, `/landing`): Landing page with "Hero", "Features" sections.
- **Product Details** (`/product/:id`): Displays specific product information.
- **History** (`/history/:id`): Displays price history chart.
- **Deals** (`/deals`): Deals listing with sidebar filters.
- **Trends** (`/trends`): (Placeholder/Implementation pending analysis).
- **Alerts** (`/alerts`): (Placeholder/Implementation pending analysis).

### Reusable Components
- **Navbar**: Main navigation header.
- **UrlForm**: input form for tracking new URLs.
- **PriceChart**: Wrapper around Chart.js line chart.
- **ProductInfo**: Display component for product metadata.

### API Integration
- **Location**: `src/services/api.js`
- **Status**: **MOCKED**. All functions (`trackProduct`, `getProductById`, `getPriceHistory`) return dummy data via `setTimeout`.
- **No real HTTP calls** (fetch/axios) are currently implemented.

### Environment Variables
- No `.env` file observed in immediate file listing.
- No usage of `process.env` or `import.meta.env` observed in `api.js`.

---

## 2. Backend Inventory

### Tech Stack
- **Framework**: Spring Boot 3.5.9
- **Runtime**: Java 21
- **Build Tool**: Maven
- **Database Driver**: MySQL Connector
- **Other Libs**: Selenium Java 4.16.0 (for scraping), Lombok, Jackson.

### Data Models (Entities)
- **Product**: `pid`, `title`, `category`, `Img_url`, timestamps.
- **PriceHistory**: Historical price data.
- **Store**: Store information.
- **StoreSales**: Sales data.
- **User**: User account data.
- **UserAlert**: Price alert configurations.
- **ProductSnapshots**: Visual snapshots of products.

### API Endpoints (Controllers)
**`PriceTrackController`**
- `POST /api/track`
  - **Purpose**: Track a new product.
  - **Request**: `TrackRequestDTO` (contains URL).
  - **Response**: `TrackResultDTO`.

**`ScraperController`**
- `POST /api/scrape/amazon`
  - **Purpose**: Scrape Amazon product data.
  - **Request**: `{ "url": "string" }`
  - **Response**: `ScraperDTO` (Optional).
- `POST /api/scrape/flipshope`
  - **Purpose**: Scrape Flipshope product data.
  - **Request**: `{ "url": "string" }`
  - **Response**: `RootDTO`.

### Authentication & Middleware
- **SecurityConfig**: File exists but is **completely commented out**.
- **Auth Status**: Open/Unsecured. No active security middleware found.

---

## 3. Integration Reality Check

### Disconnected Architecture
- **Frontend vs Backend**: The two are currently **completely decoupled**.
  - Frontend `api.js` mocks responses.
  - Backend has endpoints that the Frontend never calls.

### Missing Endpoints
- Frontend mocks `GET /api/products/:id`, but **no corresponding backend endpoint** exists in the observed controllers.
- Frontend mocks `GET /api/products/:id/history`, but **no corresponding backend endpoint** exists in the observed controllers.

### Configuration Gaps
- **Tailwind**: Frontend contains `tailwind.config.js` but lacks the library dependency, suggesting a broken or abandoned styling setup.
- **Proxy**: No proxy configuration in `frontend/package.json` to forward requests to the Spring Boot backend.
