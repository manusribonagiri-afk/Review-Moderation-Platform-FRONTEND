import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Login() {
    const { user, login } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);

    if (user) {
        return <Navigate to={user.role === 'MODERATOR' ? '/moderator' : '/user'} replace />;
    }

    function update(event) {
        setForm(current => ({ ...current, [event.target.name]: event.target.value }));
    }

    async function submit(event) {
        event.preventDefault();
        setError('');
        setBusy(true);
        try {
            const profile = await login(form.email.trim(), form.password);
            navigate(profile.role === 'MODERATOR' ? '/moderator' : '/user', { replace: true });
        } catch (err) {
            setError(err.message || 'Unable to log in.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <main className="auth-page">
            <form className="panel auth-card" onSubmit={submit}>
                <p className="eyebrow">WELCOME BACK</p>
                <h1>Sign in to your account</h1>
                <p className="muted">Submit reviews or manage the moderation queue.</p>

                <label>
                    Email address
                    <input
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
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
                        autoComplete="current-password"
                        required
                        value={form.password}
                        onChange={update}
                        placeholder="Enter your password"
                    />
                </label>

                {error && <div className="alert alert-error" role="alert">{error}</div>}

                <button className="button button-primary button-wide" disabled={busy}>
                    {busy ? 'Signing in…' : 'Sign in'}
                </button>

                <p className="auth-foot">
                    New to the platform? <Link to="/register">Create an account</Link>
                </p>
            </form>
        </main>
    );
}