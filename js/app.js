/**
 * SportEase - Main Frontend Application Logic
 * Formatted in Indian Rupees (₹) with Crystal-Clear Images
 */
const App = (() => {
    // Application State
    let currentUser = null;
    let currentEquipmentList = [];
    let activeEquipment = null;
    let currentLiveQuote = null;

    // Default crystal-clear image fallback
    const DEFAULT_IMG = 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=800&q=80';

    // Rupee Formatter Helper
    function formatRupee(amount) {
        if (amount == null || isNaN(amount)) return '₹0.00';
        return '₹' + Number(amount).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Initialization
    function init() {
        loadUserSession();
        setupEventListeners();
        loadCatalog();

        // Default date picker constraints
        const today = new Date().toISOString().split('T')[0];
        const bookStartDate = document.getElementById('bookStartDate');
        const bookEndDate = document.getElementById('bookEndDate');
        if (bookStartDate) bookStartDate.min = today;
        if (bookEndDate) bookEndDate.min = today;

        // Price range listener (Rupee formatted)
        const priceSlider = document.getElementById('catalogMaxPrice');
        const priceLabel = document.getElementById('priceRangeValue');
        if (priceSlider && priceLabel) {
            priceSlider.addEventListener('input', (e) => {
                priceLabel.textContent = `₹${Number(e.target.value).toLocaleString('en-IN')}`;
            });
        }
    }

    // 1. Session & Auth Management
    function loadUserSession() {
        try {
            const stored = localStorage.getItem('sportease_user');
            if (stored) {
                currentUser = JSON.parse(stored);
            }
        } catch (e) {
            currentUser = null;
        }
        updateAuthUI();
    }

    function updateAuthUI() {
        const guestActions = document.getElementById('authGuestActions');
        const userActions = document.getElementById('authUserActions');
        const userNav = document.querySelectorAll('.user-only');
        const adminNav = document.querySelectorAll('.admin-only');

        if (currentUser) {
            if (guestActions) guestActions.style.display = 'none';
            if (userActions) userActions.style.display = 'flex';
            const nameEl = document.getElementById('navUserName');
            const badgeEl = document.getElementById('navUserBadge');
            if (nameEl) nameEl.textContent = currentUser.fullName || currentUser.email;
            if (badgeEl) badgeEl.textContent = currentUser.role || 'USER';

            userNav.forEach(el => el.style.display = 'flex');
            if (currentUser.role === 'ADMIN') {
                adminNav.forEach(el => el.style.display = 'flex');
            } else {
                adminNav.forEach(el => el.style.display = 'none');
            }
        } else {
            if (guestActions) guestActions.style.display = 'flex';
            if (userActions) userActions.style.display = 'none';
            userNav.forEach(el => el.style.display = 'none');
            adminNav.forEach(el => el.style.display = 'none');
        }
    }

    async function submitLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value.trim();
        const password = document.getElementById('loginPassword').value;

        try {
            const res = await API.auth.login({ email, password });
            if (res.user) {
                currentUser = res.user;
                localStorage.setItem('sportease_user', JSON.stringify(currentUser));
                updateAuthUI();
                closeModals();
                showToast(`Welcome back, ${currentUser.fullName}!`, 'success');

                if (currentUser.role === 'ADMIN') {
                    navigateTo('admin');
                }
            }
        } catch (err) {
            showToast(err.message || 'Login failed. Please check your credentials.', 'error');
        }
    }

    async function submitRegister(e) {
        e.preventDefault();
        const fullName = document.getElementById('regFullName').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const password = document.getElementById('regPassword').value;
        const phone = document.getElementById('regPhone').value.trim();

        try {
            const res = await API.auth.register({ fullName, email, password, phone });
            if (res.user) {
                currentUser = res.user;
                localStorage.setItem('sportease_user', JSON.stringify(currentUser));
                updateAuthUI();
                closeModals();
                showToast('Registration successful! Welcome to SportEase.', 'success');
            }
        } catch (err) {
            showToast(err.message || 'Registration failed.', 'error');
        }
    }

    function logout() {
        currentUser = null;
        localStorage.removeItem('sportease_user');
        updateAuthUI();
        navigateTo('home');
        showToast('You have been logged out.', 'info');
    }

    function fillDemoLogin(email, pwd) {
        document.getElementById('loginEmail').value = email;
        document.getElementById('loginPassword').value = pwd;
    }

    // 2. Navigation
    function navigateTo(viewName) {
        document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

        const targetView = document.getElementById('view' + viewName.charAt(0).toUpperCase() + viewName.slice(1).replace(/-([a-z])/g, g => g[1].toUpperCase()));
        if (targetView) targetView.classList.add('active');

        const navLink = document.querySelector(`.nav-link[data-view="${viewName}"]`);
        if (navLink) navLink.classList.add('active');

        window.scrollTo({ top: 0, behavior: 'smooth' });

        if (viewName === 'my-rentals') {
            loadMyRentals();
        } else if (viewName === 'admin') {
            loadAdminStats();
        }
    }

    function setupEventListeners() {
        const heroInput = document.getElementById('heroSearchInput');
        if (heroInput) {
            heroInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') searchFromHero();
            });
        }

        const catInput = document.getElementById('catalogSearch');
        if (catInput) {
            catInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') applyCatalogFilters();
            });
        }
    }

    // 3. Equipment Catalog & Filtering
    async function loadCatalog(filters = {}) {
        try {
            const data = await API.equipment.getAll(filters);
            currentEquipmentList = data;
            renderEquipmentGrids(data);
        } catch (err) {
            console.error('Failed to load equipment:', err);
            showToast('Unable to load equipment catalog.', 'error');
        }
    }

    function renderEquipmentGrids(items) {
        const homeGrid = document.getElementById('homeFeaturedGrid');
        const catalogGrid = document.getElementById('catalogGrid');
        const countEl = document.getElementById('equipmentCount');
        const emptyEl = document.getElementById('catalogEmpty');

        if (countEl) countEl.textContent = items.length;

        if (items.length === 0) {
            if (catalogGrid) catalogGrid.innerHTML = '';
            if (emptyEl) emptyEl.style.display = 'block';
            return;
        } else {
            if (emptyEl) emptyEl.style.display = 'none';
        }

        const cardsHtml = items.map(item => `
            <div class="equipment-card">
                <div class="card-img-wrap">
                    <img src="${item.imageUrl || DEFAULT_IMG}" alt="${escapeHtml(item.name)}" onerror="this.src='${DEFAULT_IMG}'" loading="lazy">
                    <span class="card-badge">${escapeHtml(item.sportCategory)}</span>
                    <span class="card-condition">${formatCondition(item.condition)}</span>
                </div>
                <div class="card-body">
                    <span class="card-brand">${escapeHtml(item.brand || 'Pro-grade')}</span>
                    <h3 class="card-title">${escapeHtml(item.name)}</h3>
                    <p class="card-desc">${escapeHtml(item.description || 'Tournament-grade sports equipment available for hire.')}</p>
                    <div class="card-footer">
                        <div class="price-wrap">
                            <span class="price-amount">${formatRupee(item.pricePerDay)}</span>
                            <span class="price-sub">per day</span>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="App.openEquipmentDetail('${item.id}')">
                            <i class="fa-solid fa-calendar-check"></i> Rent Now
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        if (catalogGrid) catalogGrid.innerHTML = cardsHtml;
        if (homeGrid) homeGrid.innerHTML = items.slice(0, 4).map(item => `
            <div class="equipment-card">
                <div class="card-img-wrap">
                    <img src="${item.imageUrl || DEFAULT_IMG}" alt="${escapeHtml(item.name)}" onerror="this.src='${DEFAULT_IMG}'" loading="lazy">
                    <span class="card-badge">${escapeHtml(item.sportCategory)}</span>
                    <span class="card-condition">${formatCondition(item.condition)}</span>
                </div>
                <div class="card-body">
                    <span class="card-brand">${escapeHtml(item.brand || 'Pro Series')}</span>
                    <h3 class="card-title">${escapeHtml(item.name)}</h3>
                    <p class="card-desc">${escapeHtml(item.description || 'Tournament-grade sports equipment.')}</p>
                    <div class="card-footer">
                        <div class="price-wrap">
                            <span class="price-amount">${formatRupee(item.pricePerDay)}</span>
                            <span class="price-sub">per day</span>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="App.openEquipmentDetail('${item.id}')">
                            <i class="fa-solid fa-calendar-check"></i> Rent Now
                        </button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function searchFromHero() {
        const val = document.getElementById('heroSearchInput').value.trim();
        document.getElementById('catalogSearch').value = val;
        navigateTo('catalog');
        applyCatalogFilters();
    }

    function filterCategory(categoryName) {
        document.getElementById('catalogCategory').value = categoryName;
        navigateTo('catalog');
        applyCatalogFilters();
    }

    function applyCatalogFilters() {
        const keyword = document.getElementById('catalogSearch').value.trim();
        const category = document.getElementById('catalogCategory').value;
        const condition = document.getElementById('catalogCondition').value;
        const maxPrice = document.getElementById('catalogMaxPrice').value;

        loadCatalog({ keyword, category, condition, maxPrice });
    }

    function resetFilters() {
        document.getElementById('catalogSearch').value = '';
        document.getElementById('catalogCategory').value = '';
        document.getElementById('catalogCondition').value = '';
        document.getElementById('catalogMaxPrice').value = '2000';
        document.getElementById('priceRangeValue').textContent = '₹2,000';
        loadCatalog();
    }

    function sortEquipment() {
        const sortType = document.getElementById('catalogSort').value;
        let sorted = [...currentEquipmentList];

        if (sortType === 'price-asc') {
            sorted.sort((a, b) => a.pricePerDay - b.pricePerDay);
        } else if (sortType === 'price-desc') {
            sorted.sort((a, b) => b.pricePerDay - a.pricePerDay);
        } else if (sortType === 'name') {
            sorted.sort((a, b) => a.name.localeCompare(b.name));
        }

        renderEquipmentGrids(sorted);
    }

    // 4. Equipment Detail & Date Picker Calculations (Rupees)
    async function openEquipmentDetail(id) {
        try {
            const item = await API.equipment.getById(id);
            activeEquipment = item;

            document.getElementById('detailTitle').textContent = item.name;
            document.getElementById('detailBrand').textContent = `Brand: ${item.brand || 'Pro-grade'}`;
            document.getElementById('detailDesc').textContent = item.description || 'Tournament specification athletic equipment.';
            document.getElementById('detailRate').textContent = formatRupee(item.pricePerDay);
            document.getElementById('detailDeposit').textContent = formatRupee(item.depositAmount || 0);
            document.getElementById('detailCategory').textContent = item.sportCategory;
            document.getElementById('detailCondition').textContent = formatCondition(item.condition);
            document.getElementById('detailStock').textContent = `Total Fleet: ${item.totalQuantity} units`;

            const imgEl = document.getElementById('detailImg');
            imgEl.src = item.imageUrl || DEFAULT_IMG;

            // Pre-fill dates
            const today = new Date().toISOString().split('T')[0];
            const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
            document.getElementById('bookStartDate').value = today;
            document.getElementById('bookEndDate').value = tomorrow;

            // Reset live quote & status
            document.getElementById('availabilityStatus').style.display = 'none';
            document.getElementById('btnProceedBooking').disabled = true;

            onDateChange();
            openModal('equipmentDetailModal');
        } catch (err) {
            showToast('Unable to load equipment details.', 'error');
        }
    }

    function onDateChange() {
        if (!activeEquipment) return;

        const startVal = document.getElementById('bookStartDate').value;
        const endVal = document.getElementById('bookEndDate').value;

        if (!startVal || !endVal) return;

        const start = new Date(startVal);
        const end = new Date(endVal);

        if (end < start) {
            document.getElementById('bookEndDate').value = startVal;
        }

        // Calculate days
        const diffMs = Math.max(0, new Date(document.getElementById('bookEndDate').value) - start);
        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;

        const rentalCost = days * activeEquipment.pricePerDay;
        const deposit = activeEquipment.depositAmount || 0;
        const total = rentalCost + deposit;

        currentLiveQuote = {
            startDate: document.getElementById('bookStartDate').value,
            endDate: document.getElementById('bookEndDate').value,
            days,
            rentalCost,
            deposit,
            total
        };

        const quoteBox = document.getElementById('liveQuoteBox');
        quoteBox.style.display = 'block';
        document.getElementById('quoteDays').textContent = `${days} day${days > 1 ? 's' : ''}`;
        document.getElementById('quoteCalcFormula').textContent = `${days} x ${formatRupee(activeEquipment.pricePerDay)}`;
        document.getElementById('quoteRentalCost').textContent = formatRupee(rentalCost);
        document.getElementById('quoteDepositCost').textContent = formatRupee(deposit);
        document.getElementById('quoteTotal').textContent = formatRupee(total);

        // Reset check availability alert
        const alertEl = document.getElementById('availabilityStatus');
        alertEl.style.display = 'none';
        document.getElementById('btnProceedBooking').disabled = true;
    }

    async function checkLiveAvailability() {
        if (!activeEquipment || !currentLiveQuote) return;

        const alertEl = document.getElementById('availabilityStatus');
        const msgEl = document.getElementById('availabilityMsg');
        const proceedBtn = document.getElementById('btnProceedBooking');

        alertEl.style.display = 'flex';
        alertEl.className = 'availability-alert';
        msgEl.textContent = 'Checking real-time calendar availability...';

        try {
            const res = await API.equipment.checkAvailability(
                activeEquipment.id,
                currentLiveQuote.startDate,
                currentLiveQuote.endDate
            );

            if (res.available) {
                alertEl.className = 'availability-alert available';
                msgEl.innerHTML = `<i class="fa-solid fa-circle-check"></i> ${res.message}`;
                proceedBtn.disabled = false;
            } else {
                alertEl.className = 'availability-alert unavailable';
                msgEl.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${res.message}`;
                proceedBtn.disabled = true;
            }
        } catch (err) {
            alertEl.className = 'availability-alert unavailable';
            msgEl.textContent = err.message || 'Error checking availability.';
            proceedBtn.disabled = true;
        }
    }

    function proceedToCheckout() {
        if (!currentUser) {
            closeModals();
            openAuthModal('login');
            showToast('Please log in or register to complete your reservation.', 'info');
            return;
        }

        if (!activeEquipment || !currentLiveQuote) return;

        // Populate summary box in Rupees
        const summary = document.getElementById('checkoutSummaryBox');
        summary.innerHTML = `
            <div class="checkout-summary-row">
                <span>Equipment:</span>
                <strong>${escapeHtml(activeEquipment.name)}</strong>
            </div>
            <div class="checkout-summary-row">
                <span>Rental Period:</span>
                <strong>${currentLiveQuote.startDate} to ${currentLiveQuote.endDate} (${currentLiveQuote.days} days)</strong>
            </div>
            <div class="checkout-summary-row">
                <span>Rental Fee:</span>
                <strong>${formatRupee(currentLiveQuote.rentalCost)}</strong>
            </div>
            <div class="checkout-summary-row">
                <span>Refundable Deposit:</span>
                <strong>${formatRupee(currentLiveQuote.deposit)}</strong>
            </div>
            <hr class="quote-divider">
            <div class="checkout-summary-row total-row">
                <span>Total Amount:</span>
                <strong>${formatRupee(currentLiveQuote.total)}</strong>
            </div>
        `;

        if (currentUser.phone) {
            document.getElementById('checkoutPhone').value = currentUser.phone;
        }

        closeModals();
        openModal('checkoutModal');
    }

    // 5. Booking Submission & Receipt
    async function submitBooking(e) {
        e.preventDefault();
        if (!currentUser || !activeEquipment || !currentLiveQuote) return;

        const deliveryAddress = document.getElementById('checkoutAddress').value.trim();
        const contactPhone = document.getElementById('checkoutPhone').value.trim();
        const notes = document.getElementById('checkoutNotes').value.trim();

        const bookingData = {
            equipmentId: activeEquipment.id,
            startDate: currentLiveQuote.startDate,
            endDate: currentLiveQuote.endDate,
            deliveryAddress,
            contactPhone,
            notes
        };

        const submitBtn = document.getElementById('btnSubmitBooking');
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Reserving...';

        try {
            const res = await API.rentals.book(currentUser.id, bookingData);
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Complete Reservation';

            if (res.success && res.rental) {
                closeModals();
                showBookingReceipt(res.rental);
                showToast('Booking successfully confirmed!', 'success');
            } else {
                throw new Error(res.message || 'Failed to complete booking.');
            }
        } catch (err) {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Complete Reservation';
            showToast(err.message || 'Booking failed.', 'error');
        }
    }

    function showBookingReceipt(rental) {
        const card = document.getElementById('receiptDetailsCard');
        card.innerHTML = `
            <div class="receipt-item">
                <span>Booking Reference:</span>
                <strong>#${rental.id}</strong>
            </div>
            <div class="receipt-item">
                <span>Equipment:</span>
                <strong>${escapeHtml(rental.equipment.name)}</strong>
            </div>
            <div class="receipt-item">
                <span>Rental Dates:</span>
                <span>${rental.startDate} &rarr; ${rental.endDate} (${rental.rentalDays} days)</span>
            </div>
            <div class="receipt-item">
                <span>Daily Rate:</span>
                <span>${formatRupee(rental.pricePerDay)}</span>
            </div>
            <div class="receipt-item">
                <span>Refundable Deposit:</span>
                <span>${formatRupee(rental.depositAmount)}</span>
            </div>
            <div class="receipt-item">
                <span>Total Amount:</span>
                <strong>${formatRupee(rental.totalAmount)}</strong>
            </div>
            <div class="receipt-item">
                <span>Delivery Address:</span>
                <span>${escapeHtml(rental.deliveryAddress || 'Self pickup')}</span>
            </div>
            <div class="receipt-item">
                <span>Reservation Status:</span>
                <span class="badge badge-status-${rental.status}">${rental.status}</span>
            </div>
        `;

        openModal('receiptModal');
    }

    // 6. User Bookings (My Rentals)
    async function loadMyRentals() {
        if (!currentUser) {
            navigateTo('home');
            openAuthModal('login');
            showToast('Please log in to view your bookings.', 'info');
            return;
        }

        const container = document.getElementById('myRentalsContainer');
        const loading = document.getElementById('myRentalsLoading');
        const empty = document.getElementById('myRentalsEmpty');

        loading.style.display = 'block';
        container.innerHTML = '';
        empty.style.display = 'none';

        try {
            const rentals = await API.rentals.getMyRentals(currentUser.id);
            loading.style.display = 'none';

            if (rentals.length === 0) {
                empty.style.display = 'block';
                return;
            }

            container.innerHTML = rentals.map(r => `
                <div class="rental-item-card">
                    <img src="${(r.equipment && r.equipment.imageUrl) || DEFAULT_IMG}" alt="Equipment" class="rental-thumb" onerror="this.src='${DEFAULT_IMG}'" loading="lazy">
                    <div class="rental-info">
                        <div class="detail-tags" style="margin-bottom:0.35rem;">
                            <span class="badge badge-status-${r.status}">${r.status}</span>
                            <span class="badge badge-subtle">Rental ID: #${r.id}</span>
                        </div>
                        <h4>${escapeHtml(r.equipment ? r.equipment.name : 'Sports Equipment')}</h4>
                        <div class="rental-meta">
                            <span><i class="fa-solid fa-calendar-days"></i> ${r.startDate} to ${r.endDate} (${r.rentalDays} days)</span>
                            <span><i class="fa-solid fa-location-dot"></i> ${escapeHtml(r.deliveryAddress || 'Self pickup')}</span>
                            <span><i class="fa-solid fa-phone"></i> ${escapeHtml(r.contactPhone || 'N/A')}</span>
                        </div>
                        <div style="font-size: 0.85rem; color: var(--text-muted);">
                            Booked on: ${r.bookingDate ? r.bookingDate.replace('T', ' ').substring(0, 16) : 'Recently'}
                        </div>
                    </div>
                    <div class="rental-actions">
                        <div class="price-wrap" style="text-align: right;">
                            <span class="price-amount">${formatRupee(r.totalAmount)}</span>
                            <span class="price-sub">incl. ${formatRupee(r.depositAmount || 0)} deposit</span>
                        </div>
                        ${(r.status === 'BOOKED' || r.status === 'ACTIVE') ? `
                            <button class="btn btn-outline btn-sm" onclick="App.cancelBooking('${r.id}')">
                                <i class="fa-solid fa-ban"></i> Cancel Booking
                            </button>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        } catch (err) {
            loading.style.display = 'none';
            showToast('Unable to load your rentals.', 'error');
        }
    }

    async function cancelBooking(rentalId) {
        if (!confirm('Are you sure you want to cancel this booking reservation?')) return;

        try {
            const res = await API.rentals.cancel(rentalId, currentUser.id);
            showToast(res.message || 'Rental reservation cancelled.', 'info');
            loadMyRentals();
        } catch (err) {
            showToast(err.message || 'Could not cancel booking.', 'error');
        }
    }

    // 7. Admin Dashboard (Rupees & Crystal-Clear Fleet)
    async function loadAdminStats() {
        if (!currentUser || currentUser.role !== 'ADMIN') {
            navigateTo('home');
            showToast('Unauthorized access to admin portal.', 'error');
            return;
        }

        try {
            const stats = await API.admin.getStats();
            document.getElementById('metricRevenue').textContent = formatRupee(stats.totalRevenue || 0);
            document.getElementById('metricRentals').textContent = stats.totalRentals || 0;
            document.getElementById('metricActiveRentals').textContent = stats.activeRentals || 0;
            document.getElementById('metricEquipment').textContent = stats.totalEquipment || 0;
            document.getElementById('metricTotalStock').textContent = stats.totalStockUnits || 0;
            document.getElementById('metricUsers').textContent = stats.totalUsers || 0;

            loadAdminRentals();
            loadAdminEquipment();
            loadAdminUsers();
        } catch (err) {
            showToast('Failed to load admin stats.', 'error');
        }
    }

    async function loadAdminRentals() {
        try {
            const rentals = await API.admin.getAllRentals();
            const tbody = document.getElementById('adminRentalsTableBody');
            tbody.innerHTML = rentals.map(r => `
                <tr>
                    <td><strong>#${r.id}</strong></td>
                    <td>
                        <strong>${escapeHtml(r.user ? r.user.fullName : 'Guest')}</strong><br>
                        <small class="text-muted">${escapeHtml(r.user ? r.user.email : '')}</small>
                    </td>
                    <td>${escapeHtml(r.equipment ? r.equipment.name : 'Unknown')}</td>
                    <td>${r.startDate} to ${r.endDate} (${r.rentalDays}d)</td>
                    <td><strong>${formatRupee(r.totalAmount)}</strong></td>
                    <td><span class="badge badge-status-${r.status}">${r.status}</span></td>
                    <td>
                        <select class="form-control form-control-sm" onchange="App.changeRentalStatus('${r.id}', this.value)">
                            <option value="BOOKED" ${r.status === 'BOOKED' ? 'selected' : ''}>BOOKED</option>
                            <option value="ACTIVE" ${r.status === 'ACTIVE' ? 'selected' : ''}>ACTIVE</option>
                            <option value="COMPLETED" ${r.status === 'COMPLETED' ? 'selected' : ''}>COMPLETED</option>
                            <option value="CANCELLED" ${r.status === 'CANCELLED' ? 'selected' : ''}>CANCELLED</option>
                        </select>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load admin rentals:', err);
        }
    }

    async function changeRentalStatus(id, newStatus) {
        try {
            await API.admin.updateRentalStatus(id, newStatus);
            showToast(`Rental #${id} status updated to ${newStatus}.`, 'success');
            loadAdminStats();
        } catch (err) {
            showToast('Failed to update rental status.', 'error');
        }
    }

    async function loadAdminEquipment() {
        try {
            const list = await API.admin.getAllEquipment();
            const tbody = document.getElementById('adminEquipmentTableBody');
            tbody.innerHTML = list.map(item => `
                <tr>
                    <td><img src="${item.imageUrl || DEFAULT_IMG}" class="tbl-img" onerror="this.src='${DEFAULT_IMG}'" loading="lazy"></td>
                    <td>
                        <strong>${escapeHtml(item.name)}</strong><br>
                        <small class="text-muted">${escapeHtml(item.brand || 'N/A')}</small>
                    </td>
                    <td><span class="badge badge-category">${item.sportCategory}</span></td>
                    <td><strong>${formatRupee(item.pricePerDay)}</strong></td>
                    <td>${formatRupee(item.depositAmount || 0)}</td>
                    <td><span class="badge badge-condition">${formatCondition(item.condition)}</span></td>
                    <td><strong>${item.totalQuantity}</strong></td>
                    <td>
                        <button class="btn btn-outline btn-sm" onclick="App.editEquipment('${item.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
                        <button class="btn btn-ghost btn-sm" onclick="App.deleteEquipment('${item.id}')" title="Delete"><i class="fa-solid fa-trash"></i></button>
                    </td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load admin equipment:', err);
        }
    }

    async function loadAdminUsers() {
        try {
            const users = await API.admin.getAllUsers();
            const tbody = document.getElementById('adminUsersTableBody');
            tbody.innerHTML = users.map(u => `
                <tr>
                    <td>#${u.id}</td>
                    <td><strong>${escapeHtml(u.fullName)}</strong></td>
                    <td>${escapeHtml(u.email)}</td>
                    <td>${escapeHtml(u.phone || 'N/A')}</td>
                    <td><span class="badge ${u.role === 'ADMIN' ? 'badge-condition' : 'badge-subtle'}">${u.role}</span></td>
                    <td>${u.createdAt ? u.createdAt.substring(0, 10) : 'N/A'}</td>
                </tr>
            `).join('');
        } catch (err) {
            console.error('Failed to load users:', err);
        }
    }

    function switchAdminTab(tabId) {
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));

        const btn = document.querySelector(`.tab-btn[data-tab="${tabId}"]`);
        const pane = document.getElementById(tabId);
        if (btn) btn.classList.add('active');
        if (pane) pane.classList.add('active');
    }

    function openAddEquipmentModal() {
        document.getElementById('equipmentForm').reset();
        document.getElementById('eqFormId').value = '';
        document.getElementById('equipmentModalTitle').innerHTML = '<i class="fa-solid fa-plus-circle"></i> Add New Sports Equipment';
        openModal('equipmentFormModal');
    }

    async function editEquipment(id) {
        try {
            const item = await API.equipment.getById(id);
            document.getElementById('eqFormId').value = item.id;
            document.getElementById('eqName').value = item.name;
            document.getElementById('eqCategory').value = item.sportCategory;
            document.getElementById('eqBrand').value = item.brand || '';
            document.getElementById('eqPrice').value = item.pricePerDay;
            document.getElementById('eqDeposit').value = item.depositAmount || 0;
            document.getElementById('eqCondition').value = item.condition;
            document.getElementById('eqQuantity').value = item.totalQuantity;
            document.getElementById('eqImageUrl').value = item.imageUrl || '';
            document.getElementById('eqDescription').value = item.description || '';

            document.getElementById('equipmentModalTitle').innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Edit Sports Equipment';
            openModal('equipmentFormModal');
        } catch (err) {
            showToast('Failed to load equipment for editing.', 'error');
        }
    }

    async function submitEquipmentForm(e) {
        e.preventDefault();
        const id = document.getElementById('eqFormId').value;
        const equipmentData = {
            name: document.getElementById('eqName').value.trim(),
            sportCategory: document.getElementById('eqCategory').value,
            brand: document.getElementById('eqBrand').value.trim(),
            pricePerDay: parseFloat(document.getElementById('eqPrice').value),
            depositAmount: parseFloat(document.getElementById('eqDeposit').value || 0),
            condition: document.getElementById('eqCondition').value,
            totalQuantity: parseInt(document.getElementById('eqQuantity').value, 10),
            imageUrl: document.getElementById('eqImageUrl').value.trim(),
            description: document.getElementById('eqDescription').value.trim()
        };

        try {
            if (id) {
                await API.admin.updateEquipment(id, equipmentData);
                showToast('Equipment updated successfully.', 'success');
            } else {
                await API.admin.addEquipment(equipmentData);
                showToast('New equipment added to catalog.', 'success');
            }
            closeModals();
            loadAdminStats();
            loadCatalog();
        } catch (err) {
            showToast(err.message || 'Failed to save equipment.', 'error');
        }
    }

    async function deleteEquipment(id) {
        if (!confirm('Are you sure you want to delete this equipment from inventory?')) return;

        try {
            await API.admin.deleteEquipment(id);
            showToast('Equipment removed from inventory.', 'info');
            loadAdminStats();
            loadCatalog();
        } catch (err) {
            showToast(err.message || 'Failed to delete equipment.', 'error');
        }
    }

    // 8. Modals & UI Helpers
    function openModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add('active');
    }

    function closeModals() {
        document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('active'));
    }

    function openAuthModal(mode = 'login') {
        switchAuthTab(mode);
        openModal('authModal');
    }

    function switchAuthTab(tab) {
        const tabLogin = document.getElementById('authTabLogin');
        const tabRegister = document.getElementById('authTabRegister');
        const formLogin = document.getElementById('loginForm');
        const formRegister = document.getElementById('registerForm');

        if (tab === 'login') {
            tabLogin.classList.add('active');
            tabRegister.classList.remove('active');
            formLogin.classList.add('active');
            formRegister.classList.remove('active');
        } else {
            tabRegister.classList.add('active');
            tabLogin.classList.remove('active');
            formRegister.classList.add('active');
            formLogin.classList.remove('active');
        }
    }

    function showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        const icon = type === 'success' ? 'circle-check' : (type === 'error' ? 'circle-exclamation' : 'circle-info');
        toast.innerHTML = `<i class="fa-solid fa-${icon}"></i> <span>${escapeHtml(message)}</span>`;

        container.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(50px)';
            toast.style.transition = 'all 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3500);
    }

    function formatCondition(cond) {
        if (!cond) return 'Standard';
        return cond.replace('_', ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Document Ready
    document.addEventListener('DOMContentLoaded', init);

    return {
        init,
        navigateTo,
        openAuthModal,
        switchAuthTab,
        submitLogin,
        submitRegister,
        logout,
        fillDemoLogin,
        searchFromHero,
        filterCategory,
        applyCatalogFilters,
        resetFilters,
        sortEquipment,
        openEquipmentDetail,
        onDateChange,
        checkLiveAvailability,
        proceedToCheckout,
        submitBooking,
        cancelBooking,
        loadAdminStats,
        switchAdminTab,
        openAddEquipmentModal,
        editEquipment,
        submitEquipmentForm,
        deleteEquipment,
        changeRentalStatus,
        closeModals
    };
})();
