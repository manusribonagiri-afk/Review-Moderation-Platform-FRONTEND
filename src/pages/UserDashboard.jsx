import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import Loading from '../components/Loading.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { formatDate, ratingStars } from '../utils.js';

const emptyForm = { itemName: '', rating: '5', comment: '' };

export default function UserDashboard() {
    const [reviews, setReviews] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const loadReviews = useCallback(async () => {
        setError('');
        try {
            const data = await api('/api/reviews/mine');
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

    function update(event) {
        setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    }

    async function submit(event) {
        event.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);

        try {
            await api('/api/reviews', {
                method: 'POST',
                body: JSON.stringify({
                    itemName: form.itemName.trim(),
                    rating: Number(form.rating),
                    comment: form.comment.trim()
                })
            });
            setForm(emptyForm);
            setSuccess('Your review was submitted and is waiting for moderator approval.');
            await loadReviews();
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    const pending = reviews.filter(review => review.status === 'PENDING').length;
    const approved = reviews.filter(review => review.status === 'APPROVED').length;

    return (
        <main className="page-shell">
            <section className="page-heading">
                <p className="eyebrow">USER DASHBOARD</p>
                <h1>Your reviews</h1>
                <p className="muted">Write a review and follow its moderation status.</p>
            </section>

            <section className="stats-grid">
                <article className="stat-card"><span>Total submitted</span><strong>{reviews.length}</strong></article>
                <article className="stat-card"><span>Awaiting moderation</span><strong>{pending}</strong></article>
                <article className="stat-card"><span>Approved</span><strong>{approved}</strong></article>
            </section>

            <div className="content-grid">
                <section className="panel">
                    <div className="section-heading">
                        <div><p className="eyebrow">NEW SUBMISSION</p><h2>Write a review</h2></div>
                    </div>

                    <form className="form-stack" onSubmit={submit}>
                        <label>
                            Item or product name
                            <input
                                name="itemName"
                                required
                                maxLength="120"
                                value={form.itemName}
                                onChange={update}
                                placeholder="e.g. Wireless headphones"
                            />
                        </label>

                        <label>
                            Rating
                            <select name="rating" value={form.rating} onChange={update}>
                                {[5, 4, 3, 2, 1].map(value => (
                                    <option key={value} value={value}>{value} / 5</option>
                                ))}
                            </select>
                        </label>

                        <label>
                            Your review
                            <textarea
                                name="comment"
                                required
                                minLength="5"
                                maxLength="2000"
                                rows="6"
                                value={form.comment}
                                onChange={update}
                                placeholder="Share your experience (5–2000 characters)"
                            />
                            <small className="field-hint">{form.comment.length}/2000 characters</small>
                        </label>

                        {success && <div className="alert alert-success">{success}</div>}
                        {error && <div className="alert alert-error" role="alert">{error}</div>}

                        <button className="button button-primary" disabled={submitting}>
                            {submitting ? 'Submitting…' : 'Submit review'}
                        </button>
                    </form>
                </section>

                <section className="panel">
                    <div className="section-heading">
                        <div><p className="eyebrow">YOUR ACTIVITY</p><h2>Submission history</h2></div>
                        <button className="button button-outline button-small" onClick={loadReviews}>Refresh</button>
                    </div>

                    {loading ? <Loading label="Loading your reviews…" /> :
                        reviews.length === 0 ? (
                            <div className="empty-state">
                                <strong>No reviews yet</strong>
                                <p className="muted">Your submitted reviews will appear here.</p>
                            </div>
                        ) : (
                            <div className="review-list">
                                {reviews.map(review => (
                                    <article className="review-card" key={review.id}>
                                        <div className="review-card-top">
                                            <h3>{review.itemName}</h3>
                                            <StatusBadge status={review.status} />
                                        </div>
                                        <p className="rating-stars" aria-label={`${review.rating} out of 5`}>
                                            {ratingStars(review.rating)}
                                        </p>
                                        <p className="review-comment">{review.comment}</p>
                                        <p className="meta-text">Submitted {formatDate(review.createdAt)}</p>
                                        {review.moderatorNote && (
                                            <div className="moderator-note">
                                                <strong>Moderator note</strong>
                                                <p>{review.moderatorNote}</p>
                                            </div>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )
                    }
                </section>
            </div>
        </main>
    );
}