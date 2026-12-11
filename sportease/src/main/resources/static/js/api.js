/**
 * SportEase - REST API Client
 */
const API = (() => {
    const BASE_URL = (window.location.port === '8080') ? '/api' : 'http://localhost:8080/api';

    async function request(endpoint, options = {}) {
        const url = `${BASE_URL}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        // Attach user session header if present
        const currentUser = JSON.parse(localStorage.getItem('sportease_user') || 'null');
        if (currentUser && currentUser.id) {
            headers['X-User-Id'] = currentUser.id.toString();
        }

        const config = {
            ...options,
            headers
        };

        if (config.body && typeof config.body === 'object' && !(config.body instanceof FormData)) {
            config.body = JSON.stringify(config.body);
        }

        try {
            const res = await fetch(url, config);
            const contentType = res.headers.get('content-type');
            let data = null;

            if (contentType && contentType.includes('application/json')) {
                data = await res.json();
            } else {
                data = await res.text();
            }

            if (!res.ok) {
                const message = (data && data.message) || (data && data.error) || `Request failed with status ${res.status}`;
                throw new Error(message);
            }

            return data;
        } catch (err) {
            console.error(`API Error on ${endpoint}:`, err);
            throw err;
        }
    }

    return {
        auth: {
            register: (userData) => request('/auth/register', { method: 'POST', body: userData }),
            login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
            getUser: (id) => request(`/auth/users/${id}`)
        },
        equipment: {
            getAll: (params = {}) => {
                const query = new URLSearchParams();
                if (params.keyword) query.append('keyword', params.keyword);
                if (params.category) query.append('category', params.category);
                if (params.condition) query.append('condition', params.condition);
                if (params.maxPrice) query.append('maxPrice', params.maxPrice);
                const qs = query.toString();
                return request(`/equipment${qs ? '?' + qs : ''}`);
            },
            getById: (id) => request(`/equipment/${id}`),
            getCategories: () => request('/equipment/categories'),
            checkAvailability: (equipmentId, startDate, endDate) =>
                request('/equipment/check-availability', {
                    method: 'POST',
                    body: { equipmentId, startDate, endDate }
                })
        },
        rentals: {
            book: (userId, bookingData) => {
                const query = userId ? `?userId=${userId}` : '';
                return request(`/rentals/book${query}`, { method: 'POST', body: bookingData });
            },
            getMyRentals: (userId) => {
                const query = userId ? `?userId=${userId}` : '';
                return request(`/rentals/my-rentals${query}`);
            },
            getById: (id) => request(`/rentals/${id}`),
            cancel: (rentalId, userId) => {
                const query = userId ? `?userId=${userId}` : '';
                return request(`/rentals/${rentalId}/cancel${query}`, { method: 'PUT' });
            }
        },
        admin: {
            getStats: () => request('/admin/stats'),
            getAllRentals: () => request('/admin/rentals'),
            updateRentalStatus: (id, status) =>
                request(`/admin/rentals/${id}/status?status=${status}`, { method: 'PUT' }),
            getAllEquipment: () => request('/admin/equipment'),
            addEquipment: (data) => request('/admin/equipment', { method: 'POST', body: data }),
            updateEquipment: (id, data) => request(`/admin/equipment/${id}`, { method: 'PUT', body: data }),
            deleteEquipment: (id) => request(`/admin/equipment/${id}`, { method: 'DELETE' }),
            getAllUsers: () => request('/admin/users')
        }
    };
})();
