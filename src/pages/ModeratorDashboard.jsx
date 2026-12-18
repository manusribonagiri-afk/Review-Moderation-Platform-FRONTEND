import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../api.js';
import Loading from '../components/Loading.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, ratingStars } from '../utils.js';

export default function ModeratorDashboard() {
    const [reviews, setReviews] = useState([]);
    const [notes, setNotes] = useState({});
    const [filter, setFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [busyId, setBusyId] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadReviews = useCallback(async () => {
        setError('');
        try {
            const data = await api('/api/moderator/reviews');
            setReviews(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadReviews();
    }, [loadReviews]);

    const counts = useMemo(() => ({
        total: reviews.length,
        pending: reviews.filter(r => r.status === 'PENDING').length,
        approved: reviews.filter(r => r.status === 'APPROVED').length,
        rejected: reviews.filter(r => r.status === 'REJECTED').length
    }), [reviews]);

    const visibleReviews = useMemo(() => {
        const filtered = filter === 'ALL'
            ? reviews
            : reviews.filter(review => review.status === filter);
        return filtered;
    }, [filter, reviews]);

    async function decide(reviewId, decision) {
        setError('');
        setSuccess('');
        setBusyId(reviewId);

        const endpoint = decision === 'APPROVE' ? 'approve' : 'reject';
        try {
            await api(`/api/moderator/reviews/${encodeURIComponent(reviewId)}/${endpoint}`, {
                method: 'PATCH',
                body: JSON.stringify({ note: (notes[reviewId] || '').trim() })
            });
            setSuccess(decision === 'APPROVE' ? 'Review approved successfully.' : 'Review rejected successfully.');
            setNotes(current => ({ ...current, [reviewId]: '' }));
            await loadReviews();
        } catch (err) {
            setError(err.message);
        } finally {
            setBusyId('');
        }
    }

    return (
        <main className="page-shell">
            <section className="page-heading">
                <p className="eyebrow">MODERATOR WORKSPACE</p>
                <h1>Review moderation queue</h1>
                <p className="muted">Inspect submissions and approve or reject pending reviews.</p>
            </section>

            <section className="stats-grid stats-four">
                <article className="stat-card"><span>Total reviews</span><strong>{counts.total}</strong></article>
                <article className="stat-card"><span>Pending</span><strong>{counts.pending}</strong></article>
                <article className="stat-card"><span>Approved</span><strong>{counts.approved}</strong></article>
                <article className="stat-card"><span>Rejected</span><strong>{counts.rejected}</strong></article>
            </section>

            <section className="panel">
                <div className="section-heading queue-heading">
                    <div><p className="eyebrow">ALL SUBMISSIONS</p><h2>Moderation queue</h2></div>
                    <div className="toolbar">
                        <label className="filter-label">
                            Status
                            <select value={filter} onChange={event => setFilter(event.target.value)}>
                                <option value="ALL">All statuses</option>
                                <option value="PENDING">Pending</option>
                                <option value="APPROVED">Approved</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                        </label>
                        <button className="button button-outline button-small" onClick={loadReviews}>Refresh</button>
                    </div>
                </div>

                {success && <div className="alert alert-success">{success}</div>}
                {error && <div className="alert alert-error" role="alert">{error}</div>}

                {loading ? <Loading label="Loading moderation queue…" /> :
                    visibleReviews.length === 0 ? (
                        <div className="empty-state">
                            <strong>No reviews in this view</strong>
                            <p className="muted">Try another status filter or refresh the queue.</p>
                        </div>
                    ) : (
                        <div className="review-list">
                            {visibleReviews.map(review => (
                                <article className="review-card moderator-review" key={review.id}>
                                    <div className="review-card-top">
                                        <div>
                                            <h3>{review.itemName}</h3>
                                            <p className="meta-text">Submitted by {review.userName || 'User'} · {formatDate(review.createdAt)}</p>
                                        </div>
                                        <StatusBadge status={review.status} />
                                    </div>

                                    <p className="rating-stars" aria-label={`${review.rating} out of 5`}>
                                        {ratingStars(review.rating)}
                                    </p>
                                    <p className="review-comment">{review.comment}</p>

                                    {review.status === 'PENDING' ? (
                                        <div className="decision-panel">
                                            <label>
                                                Moderator note (optional)
                                                <textarea
                                                    rows="2"
                                                    maxLength="500"
                                                    value={notes[review.id] || ''}
                                                    onChange={event => setNotes(current => ({
                                                        ...current,
                                                        [review.id]: event.target.value
                                                    }))}
                                                    placeholder="Add a short explanation for your decision"
                                                />
                                            </label>
                                            <div className="action-row">
                                                <button
                                                    className="button button-primary"
                                                    disabled={busyId === review.id}
                                                    onClick={() => decide(review.id, 'APPROVE')}
                                                >
                                                    {busyId === review.id ? 'Saving…' : 'Approve'}
                                                </button>
                                                <button
                                                    className="button button-danger"
                                                    disabled={busyId === review.id}
                                                    onClick={() => decide(review.id, 'REJECT')}
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        </div>
                                    ) : review.moderatorNote ? (
                                        <div className="moderator-note">
                                            <strong>Moderator note</strong>
                                            <p>{review.moderatorNote}</p>
                                        </div>
                                    ) : null}
                                </article>
                            ))}
                        </div>
                    )
                }
            </section>
        </main>
    );
}