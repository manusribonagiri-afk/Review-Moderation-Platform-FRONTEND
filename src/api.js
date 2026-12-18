const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080')
    .replace(/\/+$/, '');

export class ApiError extends Error {
    constructor(message, status, payload) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.payload = payload;
    }
}

export async function api(path, options = {}) {
    const token = localStorage.getItem('review_token');
    const headers = new Headers(options.headers || {});
    console.log(`${API_URL}${path}`);

    if (options.body && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }
    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    let response;
    try {
        response = await fetch(`${API_URL}${path}`, {
            ...options,
            headers
        });
    } catch {
        throw new ApiError(
            `Cannot connect to the backend at ${API_URL}. Check that Spring Boot is running.`,
            0,
            null
        );
    }

    const contentType = response.headers.get('content-type') || '';
    let payload = null;

    if (contentType.includes('application/json')) {
        payload = await response.json();
    } else {
        const text = await response.text();
        payload = text ? { message: text } : null;
    }

    if (!response.ok) {
        throw new ApiError(
            payload?.message || `Request failed with HTTP ${response.status}`,
            response.status,
            payload
        );
    }

    return payload;
}