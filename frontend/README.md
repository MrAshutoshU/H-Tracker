# Getting Started with Create React App

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)

## Frontend Enhancement Decisions

We have hardened the frontend to provide a robust user experience even when backend data is sparse or initializing.

### Key Decisions
1.  **Graceful Degradation**:
    -   When price data is missing (e.g., first 24h of tracking), we explicitly tell the user "Tracking Initializing" rather than showing empty charts or "₹0".
    -   We use `createdAt` timestamps to show "Tracked 2 minutes ago", giving immediate feedback that the system is working.

2.  **Derived Intelligence**:
    -   Instead of asking the backend for "Trends", we calculate specific metrics (Lowest/Highest/Current) client-side from the raw price history.
    -   "Buy Decision Insights" are generated dynamically based on value changes (e.g., if Current < Previous, we say "Price Dropping").

3.  **Visual Clarity**:
    -   Charts use smoothed lines (`tension: 0.3`) and focused Y-axes (no zero-bound) to make small price changes visible.
    -   Status banners (Blue for Info, varying colors for trends) guide the user's attention.

### Backend-Aware UX Features
We have surfaced additional backend capabilities without changing the API contract:

-   **Manual Live Check**: A "Check Live Status" button on the product page calls `/api/scrape/amazon` directly. This bypasses the database cache to show real-time **Stock Availability** and **Customer Ratings**, which are not stored in the main product table.
-   **Category Badges**: We now visualize the `category` field returned by the product entity.
-   **Shortlinks**: We reconstruct `amzn.in/dp/{ASIN}` links client-side for cleaner sharing.
