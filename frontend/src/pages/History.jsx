import { formatCurrency, calculateTrends } from '../utils/frontend-helpers';

const History = () => {
    const { id } = useParams();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchHistory = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.getPriceHistory(id);
            setHistory(data || []);
        } catch (error) {
            console.error("History fetch error:", error);
            setError(error.message || "Failed to load price history.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [id]);

    const stats = calculateTrends(history);

    if (loading) return <LoadingState message="Loading price history..." />;

    if (error) return <ErrorState message={error} onRetry={fetchHistory} />;

    return (
        <div>
            <h1>Price History</h1>

            {/* Stats Overview */}
            {history.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                    <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.875rem', color: '#64748b' }}>Current Price</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#0f172a' }}>{formatCurrency(stats.current)}</span>
                    </div>
                    <div style={{ padding: '1rem', background: '#f0fdf4', borderRadius: '8px', border: '1px solid #dcfce7', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.875rem', color: '#166534' }}>Lowest Seen</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#15803d' }}>{formatCurrency(stats.min)}</span>
                    </div>
                    <div style={{ padding: '1rem', background: '#fef2f2', borderRadius: '8px', border: '1px solid #fee2e2', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.875rem', color: '#991b1b' }}>Highest Seen</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: '#b91c1c' }}>{formatCurrency(stats.max)}</span>
                    </div>
                    <div style={{ padding: '1rem', background: '#fff7ed', borderRadius: '8px', border: '1px solid #ffedd5', textAlign: 'center' }}>
                        <span style={{ display: 'block', fontSize: '0.875rem', color: '#9a3412' }}>Trend</span>
                        <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: stats.direction === 'down' ? '#16a34a' : stats.direction === 'up' ? '#dc2626' : '#ea580c' }}>
                            {stats.direction === 'down' ? '↓ Dropping' : stats.direction === 'up' ? '↑ Rising' : '→ Stable'}
                        </span>
                    </div>
                </div>
            )}

            {/* Time Range Selector (Visual Only) */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                <button disabled style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f3f4f6', color: '#9ca3af', cursor: 'not-allowed' }} title="Integration pending">7 Days</button>
                <button disabled style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f3f4f6', color: '#9ca3af', cursor: 'not-allowed' }} title="Integration pending">30 Days</button>
                <button disabled style={{ padding: '0.5rem 1rem', border: '1px solid #d1d5db', borderRadius: '4px', background: '#f3f4f6', color: '#9ca3af', cursor: 'not-allowed' }} title="Integration pending">All Time</button>
            </div>

            {
                history.length < 2 ? (
                    <EmptyState message={history.length === 0 ? "No price history available yet." : "Not enough data for a chart."}>
                        <p style={{ fontSize: '0.9rem' }}>
                            {history.length === 0
                                ? "We just started tracking this product. Check back in 24 hours."
                                : "We need at least two data points to show a trend. Check back soon!"}
                        </p>
                    </EmptyState>
                ) : (
                    <PriceChart priceHistory={history} />
                )
            }

            {/* Price Insight Summary */}
            {history.length >= 2 && (
                <section style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#eff6ff', borderRadius: '8px', borderLeft: '4px solid #2563eb' }}>
                    <h3 style={{ fontSize: '1.1rem', marginTop: 0, color: '#1e40af' }}>Price Insight</h3>
                    <p style={{ margin: 0, color: '#1e3a8a' }}>
                        {stats.direction === 'down'
                            ? `Good news! The price has dropped by ${formatCurrency(Math.abs(stats.change))} recently.`
                            : stats.direction === 'up'
                                ? `The price has increased by ${formatCurrency(stats.change)} recently. You might want to wait.`
                                : "The price seems stable. Consider setting an alert for drops."}
                    </p>
                </section>
            )}
        </div >
    );
};

export default History;
