/**
 * SportEase - REST API Client
 * Uses the Spring Boot REST API when available, and automatically falls back
 * to a localStorage-backed demo store on static hosting (e.g. GitHub Pages).
 */
const API = (() => {
    const BASE_URL = (window.location.port === '8080') ? '/api' : 'http://localhost:8080/api';
    const IS_STATIC_HOST = window.location.hostname.endsWith('github.io') || window.location.protocol === 'file:';
    const DEMO_STORAGE_KEY = 'sportease_demo_db_v1';
    let useDemoMode = IS_STATIC_HOST;
    let memoryDb = null;

    function formatIsoDate(offsetDays = 0) {
        const d = new Date(Date.now() + offsetDays * 86400000);
        return d.toISOString().split('T')[0];
    }

    function createInitialDemoDb() {
        const nowIso = new Date().toISOString();
        const users = [
            {
                id: 1,
                fullName: 'SportEase Admin',
                email: 'admin@sportease.com',
                password: 'admin123',
                phone: '+91-9876543210',
                role: 'ADMIN',
                createdAt: nowIso
            },
            {
                id: 2,
                fullName: 'Alex Johnson',
                email: 'alex@example.com',
                password: 'user123',
                phone: '+91-9811223344',
                role: 'USER',
                createdAt: nowIso
            },
            {
                id: 3,
                fullName: 'Priya Sharma',
                email: 'priya@example.com',
                password: 'user123',
                phone: '+91-9877001122',
                role: 'USER',
                createdAt: nowIso
            }
        ];

        const equipment = [
            {
                id: 1,
                name: 'Kookaburra Kahuna Pro Cricket Bat',
                sportCategory: 'Cricket',
                description: 'Premium Grade 1 English Willow cricket bat with exceptional balance, thick edges, and high power zone.',
                brand: 'Kookaburra',
                pricePerDay: 350.0,
                depositAmount: 500.0,
                condition: 'BRAND_NEW',
                totalQuantity: 4,
                imageUrl: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 2,
                name: 'Adidas FIFA Pro Match Football',
                sportCategory: 'Football',
                description: 'Official size 5 match football featuring seamless thermally bonded surface for predictable trajectory and low water uptake.',
                brand: 'Adidas',
                pricePerDay: 150.0,
                depositAmount: 200.0,
                condition: 'BRAND_NEW',
                totalQuantity: 8,
                imageUrl: 'https://images.unsplash.com/photo-1614632537423-1e6c2e7e0aab?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 3,
                name: 'Yonex Astrox 99 Pro Badminton Racket',
                sportCategory: 'Badminton',
                description: 'Head-heavy racket engineered for relentless attacking smashes and steep angles. Comes strung with BG65 at 26 lbs.',
                brand: 'Yonex',
                pricePerDay: 250.0,
                depositAmount: 300.0,
                condition: 'EXCELLENT',
                totalQuantity: 6,
                imageUrl: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 4,
                name: 'Wilson Pro Staff 97 Tennis Racket',
                sportCategory: 'Tennis',
                description: 'Precision-oriented performance tennis racquet featuring Braid 45 construction for enhanced pocketing feel and pinpoint control.',
                brand: 'Wilson',
                pricePerDay: 300.0,
                depositAmount: 400.0,
                condition: 'EXCELLENT',
                totalQuantity: 5,
                imageUrl: 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 5,
                name: 'Spalding NBA Official Leather Basketball',
                sportCategory: 'Basketball',
                description: 'Full-grain Horween leather indoor game basketball offering superior grip, moisture-wicking touch, and true bounce.',
                brand: 'Spalding',
                pricePerDay: 180.0,
                depositAmount: 250.0,
                condition: 'EXCELLENT',
                totalQuantity: 5,
                imageUrl: 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 6,
                name: 'Bowflex SelectTech 552 Adjustable Dumbbells',
                sportCategory: 'Gym & Fitness',
                description: 'Rapid-dial adjustable dumbbell set shifting smoothly from 5 to 52.5 lbs in 2.5-pound increments for versatile strength workouts.',
                brand: 'Bowflex',
                pricePerDay: 400.0,
                depositAmount: 800.0,
                condition: 'BRAND_NEW',
                totalQuantity: 3,
                imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 7,
                name: 'Trek Marlin 7 All-Terrain Mountain Bike',
                sportCategory: 'Cycling',
                description: 'Cross-country trail bike with lightweight Alpha Silver aluminum frame, RockShox suspension fork, and 1x10 Shimano Deore drivetrain.',
                brand: 'Trek',
                pricePerDay: 650.0,
                depositAmount: 1500.0,
                condition: 'GOOD',
                totalQuantity: 3,
                imageUrl: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&w=800&q=80'
            },
            {
                id: 8,
                name: 'Butterfly Timo Boll ALC Table Tennis Bat Set',
                sportCategory: 'Table Tennis',
                description: 'Arylate-Carbon blade assembled with Tenergy 05 rubbers for dynamic spin, explosive counter-attacks, and crisp feedback.',
                brand: 'Butterfly',
                pricePerDay: 200.0,
                depositAmount: 300.0,
                condition: 'EXCELLENT',
                totalQuantity: 6,
                imageUrl: 'https://images.unsplash.com/photo-1609710228159-0fa9bd7c0827?auto=format&fit=crop&w=800&q=80'
            }
        ];

        const alex = users[1];
        const bat = equipment[0];
        const ball = equipment[1];

        const rentals = [
            {
                id: 1,
                user: { id: alex.id, fullName: alex.fullName, email: alex.email, phone: alex.phone, role: alex.role },
                equipment: { ...bat },
                startDate: formatIsoDate(-7),
                endDate: formatIsoDate(-4),
                rentalDays: 4,
                pricePerDay: bat.pricePerDay,
                totalAmount: bat.pricePerDay * 4,
                depositAmount: bat.depositAmount,
                deliveryAddress: 'Flat 402, Greenfield Heights, Sector 62',
                contactPhone: alex.phone,
                notes: 'Weekend club tournament matches.',
                status: 'COMPLETED',
                bookingDate: new Date(Date.now() - 8 * 86400000).toISOString()
            },
            {
                id: 2,
                user: { id: alex.id, fullName: alex.fullName, email: alex.email, phone: alex.phone, role: alex.role },
                equipment: { ...ball },
                startDate: formatIsoDate(1),
                endDate: formatIsoDate(3),
                rentalDays: 3,
                pricePerDay: ball.pricePerDay,
                totalAmount: ball.pricePerDay * 3,
                depositAmount: ball.depositAmount,
                deliveryAddress: 'Downtown Sports Arena, Ground 2',
                contactPhone: alex.phone,
                notes: 'College intramural training.',
                status: 'BOOKED',
                bookingDate: nowIso
            }
        ];

        return {
            users,
            equipment,
            rentals,
            nextIds: { user: 4, equipment: 9, rental: 3 }
        };
    }

    function loadDb() {
        try {
            const raw = localStorage.getItem(DEMO_STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.equipment) && Array.isArray(parsed.users) && Array.isArray(parsed.rentals)) {
                    return parsed;
                }
            }
        } catch (e) {
            if (memoryDb) return memoryDb;
        }
        const initial = createInitialDemoDb();
        saveDb(initial);
        return initial;
    }

    function saveDb(db) {
        memoryDb = db;
        try {
            localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
        } catch (e) {
            // Ignore storage quota / privacy mode errors
        }
    }

    function sanitizeUser(user) {
        const { password, ...safe } = user;
        return safe;
    }

    function validateDateRange(startDate, endDate) {
        if (!startDate || !endDate) {
            throw new Error('Start date and End date cannot be empty.');
        }
        const today = formatIsoDate(0);
        if (startDate < today) {
            throw new Error('Start date cannot be in the past.');
        }
        if (endDate < startDate) {
            throw new Error('End date cannot be before start date.');
        }
        const startMs = new Date(startDate + 'T00:00:00Z').getTime();
        const endMs = new Date(endDate + 'T00:00:00Z').getTime();
        const days = Math.floor((endMs - startMs) / 86400000) + 1;
        if (days > 60) {
            throw new Error('Maximum rental period is 60 days.');
        }
        return days;
    }

    function countOverlaps(db, equipmentId, startDate, endDate) {
        return db.rentals.filter(r =>
            r.equipment &&
            Number(r.equipment.id) === Number(equipmentId) &&
            (r.status === 'BOOKED' || r.status === 'ACTIVE') &&
            r.startDate <= endDate &&
            r.endDate >= startDate
        ).length;
    }

    const demoApi = {
        auth: {
            register: async (userData) => {
                const db = loadDb();
                const email = (userData.email || '').trim().toLowerCase();
                if (!userData.fullName || !email || !userData.password || userData.password.length < 6) {
                    throw new Error('Please provide a valid name, email, and password (6+ characters).');
                }
                if (db.users.some(u => u.email.toLowerCase() === email)) {
                    throw new Error('An account with this email already exists.');
                }
                const newUser = {
                    id: db.nextIds.user++,
                    fullName: userData.fullName.trim(),
                    email,
                    password: userData.password,
                    phone: (userData.phone || '').trim(),
                    role: 'USER',
                    createdAt: new Date().toISOString()
                };
                db.users.push(newUser);
                saveDb(db);
                return {
                    success: true,
                    message: 'Registration successful! Welcome to SportEase.',
                    user: sanitizeUser(newUser)
                };
            },
            login: async (credentials) => {
                const db = loadDb();
                const email = (credentials.email || '').trim().toLowerCase();
                const user = db.users.find(u => u.email.toLowerCase() === email && u.password === credentials.password);
                if (!user) {
                    throw new Error('Invalid email or password.');
                }
                return {
                    success: true,
                    message: 'Login successful!',
                    user: sanitizeUser(user)
                };
            },
            getUser: async (id) => {
                const db = loadDb();
                const user = db.users.find(u => Number(u.id) === Number(id));
                if (!user) throw new Error('User not found.');
                return sanitizeUser(user);
            }
        },
        equipment: {
            getAll: async (params = {}) => {
                const db = loadDb();
                return db.equipment.filter(item => {
                    if (params.keyword) {
                        const kw = params.keyword.toLowerCase();
                        const haystack = `${item.name} ${item.brand || ''} ${item.sportCategory} ${item.description || ''}`.toLowerCase();
                        if (!haystack.includes(kw)) return false;
                    }
                    if (params.category && item.sportCategory !== params.category) return false;
                    if (params.condition && item.condition !== params.condition) return false;
                    if (params.maxPrice && Number(item.pricePerDay) > Number(params.maxPrice)) return false;
                    return true;
                });
            },
            getById: async (id) => {
                const db = loadDb();
                const item = db.equipment.find(e => Number(e.id) === Number(id));
                if (!item) throw new Error(`Equipment not found with ID: ${id}`);
                return item;
            },
            getCategories: async () => [
                'Cricket', 'Football', 'Badminton', 'Tennis', 'Basketball', 'Gym & Fitness', 'Cycling', 'Table Tennis'
            ],
            checkAvailability: async (equipmentId, startDate, endDate) => {
                const db = loadDb();
                const item = db.equipment.find(e => Number(e.id) === Number(equipmentId));
                if (!item) throw new Error(`Equipment not found with ID: ${equipmentId}`);

                const rentalDays = validateDateRange(startDate, endDate);
                const bookedUnits = countOverlaps(db, equipmentId, startDate, endDate);
                const totalStock = Number(item.totalQuantity || 1);
                const availableUnits = Math.max(0, totalStock - bookedUnits);
                const available = availableUnits > 0;

                return {
                    available,
                    equipmentId: item.id,
                    equipmentName: item.name,
                    startDate,
                    endDate,
                    rentalDays,
                    pricePerDay: item.pricePerDay,
                    totalAmount: rentalDays * item.pricePerDay,
                    depositAmount: item.depositAmount || 0,
                    totalStock,
                    bookedUnits,
                    availableUnits,
                    message: available
                        ? `Equipment is available! (${availableUnits} unit${availableUnits > 1 ? 's' : ''} remaining for selected dates)`
                        : 'Equipment is fully booked for the selected date range. Please choose different dates.'
                };
            }
        },
        rentals: {
            book: async (userId, bookingData) => {
                const db = loadDb();
                const currentUser = JSON.parse(localStorage.getItem('sportease_user') || 'null');
                const effectiveUserId = userId || (currentUser && currentUser.id);
                const user = db.users.find(u => Number(u.id) === Number(effectiveUserId));
                if (!user) throw new Error('User ID is required to complete booking. Please log in.');

                const item = db.equipment.find(e => Number(e.id) === Number(bookingData.equipmentId));
                if (!item) throw new Error(`Equipment not found with ID: ${bookingData.equipmentId}`);

                const rentalDays = validateDateRange(bookingData.startDate, bookingData.endDate);
                const bookedUnits = countOverlaps(db, item.id, bookingData.startDate, bookingData.endDate);
                const totalStock = Number(item.totalQuantity || 1);
                if (bookedUnits >= totalStock) {
                    throw new Error('Sorry, this equipment has just been booked for the requested dates. Please choose another date range.');
                }

                const rental = {
                    id: db.nextIds.rental++,
                    user: sanitizeUser(user),
                    equipment: { ...item },
                    startDate: bookingData.startDate,
                    endDate: bookingData.endDate,
                    rentalDays,
                    pricePerDay: item.pricePerDay,
                    totalAmount: rentalDays * item.pricePerDay,
                    depositAmount: item.depositAmount || 0,
                    deliveryAddress: bookingData.deliveryAddress || '',
                    contactPhone: bookingData.contactPhone || user.phone || '',
                    notes: bookingData.notes || '',
                    status: 'BOOKED',
                    bookingDate: new Date().toISOString()
                };

                db.rentals.unshift(rental);
                saveDb(db);
                return {
                    success: true,
                    message: `Booking confirmed successfully! Rental ID: #${rental.id}`,
                    rental
                };
            },
            getMyRentals: async (userId) => {
                const db = loadDb();
                const currentUser = JSON.parse(localStorage.getItem('sportease_user') || 'null');
                const effectiveUserId = userId || (currentUser && currentUser.id);
                if (!effectiveUserId) throw new Error('User authentication required. Please log in.');
                return db.rentals
                    .filter(r => r.user && Number(r.user.id) === Number(effectiveUserId))
                    .sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || '') || b.id - a.id);
            },
            getById: async (id) => {
                const db = loadDb();
                const rental = db.rentals.find(r => Number(r.id) === Number(id));
                if (!rental) throw new Error(`Rental not found with ID: ${id}`);
                return rental;
            },
            cancel: async (rentalId, userId) => {
                const db = loadDb();
                const rental = db.rentals.find(r => Number(r.id) === Number(rentalId));
                if (!rental) throw new Error(`Rental not found with ID: ${rentalId}`);
                if (userId && rental.user && Number(rental.user.id) !== Number(userId)) {
                    throw new Error('You are not authorized to cancel this rental.');
                }
                if (rental.status === 'COMPLETED') {
                    throw new Error('Completed rentals cannot be cancelled.');
                }
                rental.status = 'CANCELLED';
                saveDb(db);
                return {
                    success: true,
                    message: `Rental #${rentalId} has been cancelled.`,
                    rental
                };
            }
        },
        admin: {
            getStats: async () => {
                const db = loadDb();
                const activeRentals = db.rentals.filter(r => r.status === 'BOOKED' || r.status === 'ACTIVE').length;
                const completedRentals = db.rentals.filter(r => r.status === 'COMPLETED').length;
                const cancelledRentals = db.rentals.filter(r => r.status === 'CANCELLED').length;
                const totalRevenue = db.rentals
                    .filter(r => r.status === 'BOOKED' || r.status === 'ACTIVE' || r.status === 'COMPLETED')
                    .reduce((sum, r) => sum + Number(r.totalAmount || 0), 0);
                const totalStockUnits = db.equipment.reduce((sum, e) => sum + Number(e.totalQuantity || 0), 0);
                const recentRentals = [...db.rentals]
                    .sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || '') || b.id - a.id)
                    .slice(0, 10);

                return {
                    totalUsers: db.users.length,
                    totalEquipment: db.equipment.length,
                    totalRentals: db.rentals.length,
                    activeRentals,
                    completedRentals,
                    cancelledRentals,
                    totalRevenue,
                    totalStockUnits,
                    recentRentals
                };
            },
            getAllRentals: async () => {
                const db = loadDb();
                return [...db.rentals].sort((a, b) => (b.bookingDate || '').localeCompare(a.bookingDate || '') || b.id - a.id);
            },
            updateRentalStatus: async (id, status) => {
                const db = loadDb();
                const rental = db.rentals.find(r => Number(r.id) === Number(id));
                if (!rental) throw new Error(`Rental not found with ID: ${id}`);
                rental.status = status;
                saveDb(db);
                return rental;
            },
            getAllEquipment: async () => {
                const db = loadDb();
                return [...db.equipment];
            },
            addEquipment: async (data) => {
                const db = loadDb();
                const created = {
                    ...data,
                    id: db.nextIds.equipment++
                };
                db.equipment.push(created);
                saveDb(db);
                return created;
            },
            updateEquipment: async (id, data) => {
                const db = loadDb();
                const idx = db.equipment.findIndex(e => Number(e.id) === Number(id));
                if (idx === -1) throw new Error(`Equipment not found with ID: ${id}`);
                const updated = { ...db.equipment[idx], ...data, id: db.equipment[idx].id };
                db.equipment[idx] = updated;
                db.rentals.forEach(r => {
                    if (r.equipment && Number(r.equipment.id) === Number(id)) {
                        r.equipment = { ...updated };
                    }
                });
                saveDb(db);
                return updated;
            },
            deleteEquipment: async (id) => {
                const db = loadDb();
                const idx = db.equipment.findIndex(e => Number(e.id) === Number(id));
                if (idx === -1) throw new Error(`Equipment not found with ID: ${id}`);
                db.equipment.splice(idx, 1);
                saveDb(db);
                return { message: `Equipment #${id} deleted successfully.` };
            },
            getAllUsers: async () => {
                const db = loadDb();
                return db.users.map(sanitizeUser);
            }
        }
    };

    async function request(endpoint, options = {}, fallbackFn = null) {
        if (useDemoMode && fallbackFn) {
            return fallbackFn();
        }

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
            if (fallbackFn && err instanceof TypeError) {
                console.warn(`Backend unreachable on ${endpoint}; switching to local demo store.`);
                useDemoMode = true;
                return fallbackFn();
            }
            console.error(`API Error on ${endpoint}:`, err);
            throw err;
        }
    }

    return {
        auth: {
            register: (userData) => request('/auth/register', { method: 'POST', body: userData }, () => demoApi.auth.register(userData)),
            login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }, () => demoApi.auth.login(credentials)),
            getUser: (id) => request(`/auth/users/${id}`, {}, () => demoApi.auth.getUser(id))
        },
        equipment: {
            getAll: (params = {}) => {
                const query = new URLSearchParams();
                if (params.keyword) query.append('keyword', params.keyword);
                if (params.category) query.append('category', params.category);
                if (params.condition) query.append('condition', params.condition);
                if (params.maxPrice) query.append('maxPrice', params.maxPrice);
                const qs = query.toString();
                return request(`/equipment${qs ? '?' + qs : ''}`, {}, () => demoApi.equipment.getAll(params));
            },
            getById: (id) => request(`/equipment/${id}`, {}, () => demoApi.equipment.getById(id)),
            getCategories: () => request('/equipment/categories', {}, () => demoApi.equipment.getCategories()),
            checkAvailability: (equipmentId, startDate, endDate) =>
                request('/equipment/check-availability', {
                    method: 'POST',
                    body: { equipmentId, startDate, endDate }
                }, () => demoApi.equipment.checkAvailability(equipmentId, startDate, endDate))
        },
        rentals: {
            book: (userId, bookingData) => {
                const query = userId ? `?userId=${userId}` : '';
                return request(`/rentals/book${query}`, { method: 'POST', body: bookingData }, () => demoApi.rentals.book(userId, bookingData));
            },
            getMyRentals: (userId) => {
                const query = userId ? `?userId=${userId}` : '';
                return request(`/rentals/my-rentals${query}`, {}, () => demoApi.rentals.getMyRentals(userId));
            },
            getById: (id) => request(`/rentals/${id}`, {}, () => demoApi.rentals.getById(id)),
            cancel: (rentalId, userId) => {
                const query = userId ? `?userId=${userId}` : '';
                return request(`/rentals/${rentalId}/cancel${query}`, { method: 'PUT' }, () => demoApi.rentals.cancel(rentalId, userId));
            }
        },
        admin: {
            getStats: () => request('/admin/stats', {}, () => demoApi.admin.getStats()),
            getAllRentals: () => request('/admin/rentals', {}, () => demoApi.admin.getAllRentals()),
            updateRentalStatus: (id, status) =>
                request(`/admin/rentals/${id}/status?status=${status}`, { method: 'PUT' }, () => demoApi.admin.updateRentalStatus(id, status)),
            getAllEquipment: () => request('/admin/equipment', {}, () => demoApi.admin.getAllEquipment()),
            addEquipment: (data) => request('/admin/equipment', { method: 'POST', body: data }, () => demoApi.admin.addEquipment(data)),
            updateEquipment: (id, data) => request(`/admin/equipment/${id}`, { method: 'PUT', body: data }, () => demoApi.admin.updateEquipment(id, data)),
            deleteEquipment: (id) => request(`/admin/equipment/${id}`, { method: 'DELETE' }, () => demoApi.admin.deleteEquipment(id)),
            getAllUsers: () => request('/admin/users', {}, () => demoApi.admin.getAllUsers())
        }
    };
})();
