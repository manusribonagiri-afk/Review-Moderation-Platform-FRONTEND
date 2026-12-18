import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Register() {
    const { user, register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (user) return <Navigate to="/user" replace />;

    function update(event) {
        setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    }

    async function submit(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const profile = await register(
                form.name.trim(),
                form.email.trim(),
                form.password
            );
            navigate(profile.role === 'MODERATOR' ? '/moderator' : '/user', { replace: true });
        } catch (err) {
            setError(err.message || 'Unable to create the account.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-page">
            <form className="panel auth-card" onSubmit={submit}>
                <p className="eyebrow">GET STARTED</p>
                <h1>Create your account</h1>
                <p className="muted">New public registrations are created with the USER role.</p>

                <label>
                    Full name
                    <input
                        name="name"
                        required
                        maxLength="80"
                        autoComplete="name"
                        value={form.name}
                        onChange={update}
                        placeholder="Your name"
                    />
                </label>

                <label>
                    Email address
                    <input
                        name="email"
                        type="email"
                        required
                        maxLength="150"
                        autoComplete="email"
                        value={form.email}
                        onChange={update}
                        placeholder="you@example.com"
                    />
                </label>

                <label>
                    Password
                    <input
                        name="password"
                        type="password"
                        required
                        minLength="8"
                        maxLength="72"
                        autoComplete="new-password"
                        value={form.password}
                        onChange={update}
                        placeholder="At least 8 characters"
                    />
                </label>

                {error && <div className="alert alert-error" role="alert">{error}</div>}

                <button className="button button-primary button-wide" disabled={busy}>
                    {busy ? 'Creating account…' : 'Create account'}
                </button>

                <p className="auth-foot">
                    Already registered? <Link to="/login">Sign in</Link>
                </p>
            </form>
        </main>
    );
}