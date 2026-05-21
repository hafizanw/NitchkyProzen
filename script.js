// ==================== DATA STORE ====================
let currentUser = null;
let isOnline = true;
let cart = [];
let selectedPayment = null;
let products = [
    { id: 1, sku: 'NUG-001', barcode: '8901000000001', name: 'Nugget Ayam Original 500g', category: 'nugget', cost: 25000, price: 35000, stock: 120 },
    { id: 2, sku: 'NUG-002', barcode: '8901000000002', name: 'Nugget Ayam Crispy 1kg', category: 'nugget', cost: 48000, price: 65000, stock: 85 },
    { id: 3, sku: 'NUG-003', barcode: '8901000000003', name: 'Nugget Udang 500g', category: 'nugget', cost: 38000, price: 52000, stock: 60 },
    { id: 4, sku: 'NUG-004', barcode: '8901000000004', name: 'Nugget Keju 250g', category: 'nugget', cost: 20000, price: 28000, stock: 0 },
    { id: 5, sku: 'SOS-001', barcode: '8901000000005', name: 'Sosis Sosis Solo 1kg', category: 'sosis', cost: 42000, price: 58000, stock: 95 },
    { id: 6, sku: 'SOS-002', barcode: '8901000000006', name: 'Sosis Ayam Bratwurst 500g', category: 'sosis', cost: 32000, price: 45000, stock: 70 },
    { id: 7, sku: 'SOS-003', barcode: '8901000000007', name: 'Sosis Sapi Frankfurter 250g', category: 'sosis', cost: 22000, price: 32000, stock: 110 },
    { id: 8, sku: 'SOS-004', barcode: '8901000000008', name: 'Sosis Mini Cocktail 500g', category: 'sosis', cost: 28000, price: 38000, stock: 45 },
    { id: 9, sku: 'TMP-001', barcode: '8901000000009', name: 'Tempura Udang Jumbo 250g', category: 'tempura', cost: 35000, price: 48000, stock: 55 },
    { id: 10, sku: 'TMP-002', barcode: '8901000000010', name: 'Tempura Crab Stick 500g', category: 'tempura', cost: 30000, price: 42000, stock: 80 },
    { id: 11, sku: 'TMP-003', barcode: '8901000000011', name: 'Tempura Mix Seafood 300g', category: 'tempura', cost: 40000, price: 55000, stock: 40 },
    { id: 12, sku: 'TMP-004', barcode: '8901000000012', name: 'Tempura Roll Saus Keju 20pcs', category: 'tempura', cost: 25000, price: 35000, stock: 65 },
    { id: 13, sku: 'DAG-001', barcode: '8901000000013', name: 'Daging Sapi Giling 500g', category: 'daging', cost: 55000, price: 75000, stock: 35 },
    { id: 14, sku: 'DAG-002', barcode: '8901000000014', name: 'Daging Sapi Slice 250g', category: 'daging', cost: 45000, price: 62000, stock: 28 },
    { id: 15, sku: 'DAG-003', barcode: '8901000000015', name: 'Daging Ayam Potong 1kg', category: 'daging', cost: 30000, price: 42000, stock: 90 },
    { id: 16, sku: 'DAG-004', barcode: '8901000000016', name: 'Kornet Daging Sapi 300g', category: 'daging', cost: 28000, price: 38000, stock: 75 },
    { id: 17, sku: 'KEN-001', barcode: '8901000000017', name: 'Kentang Goreng French Fries 1kg', category: 'kentang', cost: 22000, price: 32000, stock: 150 },
    { id: 18, sku: 'KEN-002', barcode: '8901000000018', name: 'Kentang Wedges 500g', category: 'kentang', cost: 18000, price: 26000, stock: 100 },
    { id: 19, sku: 'KEN-003', barcode: '8901000000019', name: 'Kentang Hash Brown 400g', category: 'kentang', cost: 15000, price: 22000, stock: 85 },
    { id: 20, sku: 'KEN-004', barcode: '8901000000020', name: 'Kentang Tornado Stick 300g', category: 'kentang', cost: 12000, price: 18000, stock: 120 }
];
let transactions = [];
let syncQueue = [];
let auditTrail = [];
let jurnalEntries = [];
let syncLog = [];
let transactionCounter = 1000;
let currentCategory = 'all';

// ==================== AUTH ====================
function sendOTP() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const role = document.getElementById('loginRole').value;
    
    if (!email || !password) {
        showToast('Harap isi email dan password', 'error');
        return;
    }
    
    document.getElementById('loginStep1').classList.add('hidden');
    document.getElementById('loginStep2').classList.remove('hidden');
    document.querySelector('.otp-input').focus();
    showToast('Kode OTP: 123456', 'info');
}

function moveToNext(input) {
    if (input.value.length === 1) {
        const next = input.nextElementSibling;
        if (next && next.classList.contains('otp-input')) next.focus();
    }
}

function verifyOTP() {
    const inputs = document.querySelectorAll('.otp-input');
    let otp = '';
    inputs.forEach(i => otp += i.value);
    
    if (otp === '123456') {
        const role = document.getElementById('loginRole').value;
        currentUser = {
            email: document.getElementById('loginEmail').value,
            role: role,
            name: role === 'cashier' ? 'Kasir A' : role === 'admin' ? 'Admin B' : 'Owner C',
            branch: role === 'cashier' ? 'A' : null
        };
        
        document.getElementById('loginScreen').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        document.getElementById('mainApp').classList.add('flex');
        document.getElementById('userName').textContent = currentUser.name;
        document.getElementById('userRole').textContent = role === 'cashier' ? 'Kasir' : role === 'admin' ? 'Administrator' : 'Owner';
        document.getElementById('userAvatar').textContent = currentUser.name.charAt(0);
        
        initializeApp();
        showToast(`Selamat datang, ${currentUser.name}!`, 'success');
    } else {
        showToast('Kode OTP salah. Gunakan: 123456', 'error');
    }
}

function logout() {
    currentUser = null;
    document.getElementById('mainApp').classList.add('hidden');
    document.getElementById('mainApp').classList.remove('flex');
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('loginStep1').classList.remove('hidden');
    document.getElementById('loginStep2').classList.add('hidden');
}

// ==================== INIT ====================
function initializeApp() {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    renderProductGrid();
    renderProductTable();
    renderAuditTable();
    renderTransactionTable();
    
    initCharts();
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('reportStartDate').value = today;
    document.getElementById('reportEndDate').value = today;
    
    // Start auto-sync simulation
    startAutoSync();
    
    // Load sample transactions
    loadSampleData();
}

function updateDateTime() {
    const now = new Date();
    document.getElementById('currentDate').textContent = now.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    document.getElementById('currentTime').textContent = now.toLocaleTimeString('id-ID');
}

// ==================== NAVIGATION ====================
function switchPage(page) {
    document.querySelectorAll('.page-content').forEach(p => p.classList.add('hidden'));
    document.getElementById(`page-${page}`).classList.remove('hidden');
    
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.querySelector(`.sidebar-link[data-page="${page}"]`).classList.add('active');
    
    const titles = {
        dashboard: ['Dashboard', 'Ringkasan penjualan real-time'],
        pos: ['Transaksi POS', 'Proses penjualan frozen food'],
        master: ['Master Data', 'Kelola produk, kategori, dan harga'],
        sync: ['Auto-Sinkronisasi', 'Monitor dan kelola sinkronisasi data'],
        jurnal: ['Mekari Jurnal', 'Integrasi dengan sistem akuntansi'],
        reports: ['Laporan', 'Laporan keuangan dan audit trail']
    };
    
    document.getElementById('pageTitle').textContent = titles[page][0];
    document.getElementById('pageSubtitle').textContent = titles[page][1];
}

// ==================== CONNECTION ====================
function toggleConnection() {
    isOnline = !isOnline;
    updateConnectionStatus();
    showToast(isOnline ? 'Koneksi online dipulihkan' : 'Mode offline diaktifkan', isOnline ? 'success' : 'warning');
    
    if (isOnline && syncQueue.length > 0) {
        showToast(`Menyinkronisasi ${syncQueue.length} transaksi tertunda...`, 'info');
        setTimeout(processSyncQueue, 2000);
    }
}

function updateConnectionStatus() {
    const dot = document.getElementById('statusDot');
    const text = document.getElementById('statusText');
    const badge = document.getElementById('syncQueueBadge');
    
    if (isOnline) {
        dot.className = 'w-3 h-3 rounded-full bg-green-400 pulse-dot';
        text.textContent = 'Online';
        text.className = 'text-sm font-medium text-green-300';
        badge.classList.toggle('hidden', syncQueue.length === 0);
    } else {
        dot.className = 'w-3 h-3 rounded-full bg-red-400 offline-badge';
        text.textContent = 'Offline';
        text.className = 'text-sm font-medium text-red-300';
        badge.classList.remove('hidden');
    }
    
    document.getElementById('syncConnectionStatus').textContent = isOnline ? '● Online' : '● Offline';
    document.getElementById('syncConnectionStatus').className = isOnline ? 'text-sm font-medium text-green-600' : 'text-sm font-medium text-red-600';
}

// ==================== POS FUNCTIONS ====================
function renderProductGrid() {
    const grid = document.getElementById('productGrid');
    const filtered = currentCategory === 'all' ? products : products.filter(p => p.category === currentCategory);
    
    grid.innerHTML = filtered.map(p => `
        <div onclick="addToCart(${p.id})" class="bg-white rounded-xl p-4 shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition ${p.stock === 0 ? 'opacity-50 cursor-not-allowed' : ''}" title="${p.stock === 0 ? 'Stok habis' : ''}">
            <div class="w-full h-20 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg mb-3 flex items-center justify-center">
                <span class="text-2xl">${getCategoryEmoji(p.category)}</span>
            </div>
            <h4 class="font-medium text-sm text-gray-900 truncate">${p.name}</h4>
            <p class="text-blue-600 font-bold text-sm mt-1">Rp ${p.price.toLocaleString('id-ID')}</p>
            <p class="text-xs text-gray-400 mt-1">Stok: ${p.stock}</p>
        </div>
    `).join('');
}

function getCategoryEmoji(cat) {
    const emojis = { nugget: '🍗', sosis: '🌭', tempura: '🍤', daging: '🥩', kentang: '🍟' };
    return emojis[cat] || '📦';
}

function filterCategory(cat) {
    currentCategory = cat;
    document.querySelectorAll('.cat-filter').forEach(b => {
        b.classList.toggle('bg-blue-600', b.dataset.cat === cat);
        b.classList.toggle('text-white', b.dataset.cat === cat);
        b.classList.toggle('bg-gray-100', b.dataset.cat !== cat);
        b.classList.toggle('text-gray-600', b.dataset.cat !== cat);
    });
    renderProductGrid();
}

function searchProduct() {
    const query = document.getElementById('barcodeInput').value.trim();
    if (!query) return;
    
    const product = products.find(p => p.barcode === query || p.sku === query || p.name.toLowerCase().includes(query.toLowerCase()));
    if (product) {
        addToCart(product.id);
        document.getElementById('barcodeInput').value = '';
    } else {
        showToast('Produk tidak ditemukan', 'error');
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    if (product.stock === 0) {
        showToast(`Stok ${product.name} habis!`, 'error');
        return;
    }
    
    const existing = cart.find(c => c.productId === productId);
    if (existing) {
        if (existing.qty >= product.stock) {
            showToast(`Stok ${product.name} tidak mencukupi!`, 'warning');
            return;
        }
        existing.qty++;
    } else {
        cart.push({ productId, qty: 1 });
    }
    
    updateCart();
    showToast(`${product.name} ditambahkan`, 'success');
}

function updateCart() {
    const container = document.getElementById('cartItems');
    const countEl = document.getElementById('cartCount');
    const subtotalEl = document.getElementById('cartSubtotal');
    const taxEl = document.getElementById('cartTax');
    const totalEl = document.getElementById('cartTotal');
    const checkoutBtn = document.getElementById('checkoutBtn');
    
    const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);
    countEl.textContent = `${totalItems} item`;
    
    if (cart.length === 0) {
        container.innerHTML = `
            <div class="text-center py-8 text-gray-400">
                <svg class="w-12 h-12 mx-auto mb-2 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                <p class="text-sm">Keranjang kosong</p>
            </div>
        `;
        subtotalEl.textContent = 'Rp 0';
        taxEl.textContent = 'Rp 0';
        totalEl.textContent = 'Rp 0';
        checkoutBtn.disabled = true;
        return;
    }
    
    let subtotal = 0;
    container.innerHTML = cart.map((item, idx) => {
        const p = products.find(pr => pr.id === item.productId);
        const itemTotal = p.price * item.qty;
        subtotal += itemTotal;
        return `
            <div class="flex items-center gap-3 bg-gray-50 rounded-lg p-3">
                <div class="w-10 h-10 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg flex items-center justify-center text-lg">
                    ${getCategoryEmoji(p.category)}
                </div>
                <div class="flex-1 min-w-0">
                    <p class="text-sm font-medium text-gray-900 truncate">${p.name}</p>
                    <p class="text-xs text-gray-500">Rp ${p.price.toLocaleString('id-ID')}</p>
                </div>
                <div class="flex items-center gap-2">
                    <button onclick="updateQty(${idx}, -1)" class="w-7 h-7 bg-white rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition text-sm font-bold">-</button>
                    <span class="text-sm font-medium w-6 text-center">${item.qty}</span>
                    <button onclick="updateQty(${idx}, 1)" class="w-7 h-7 bg-white rounded-md border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition text-sm font-bold">+</button>
                </div>
                <span class="text-sm font-medium w-20 text-right">Rp ${itemTotal.toLocaleString('id-ID')}</span>
                <button onclick="removeFromCart(${idx})" class="text-red-400 hover:text-red-600">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
        `;
    }).join('');
    
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;
    
    subtotalEl.textContent = `Rp ${subtotal.toLocaleString('id-ID')}`;
    taxEl.textContent = `Rp ${tax.toLocaleString('id-ID')}`;
    totalEl.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    checkoutBtn.disabled = false;
}

function updateQty(idx, delta) {
    const item = cart[idx];
    const product = products.find(p => p.id === item.productId);
    
    item.qty += delta;
    if (item.qty <= 0) {
        cart.splice(idx, 1);
    } else if (item.qty > product.stock) {
        showToast(`Stok ${product.name} tidak mencukupi!`, 'warning');
        item.qty = product.stock;
    }
    
    updateCart();
}

function removeFromCart(idx) {
    cart.splice(idx, 1);
    updateCart();
}

function clearCart() {
    if (cart.length === 0) return;
    cart = [];
    updateCart();
    showToast('Keranjang dikosongkan', 'info');
}

// ==================== CHECKOUT ====================
function showCheckout() {
    if (cart.length === 0) return;
    
    const subtotal = cart.reduce((sum, c) => {
        const p = products.find(pr => pr.id === c.productId);
        return sum + (p.price * c.qty);
    }, 0);
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;
    
    document.getElementById('checkoutTotal').textContent = `Rp ${total.toLocaleString('id-ID')}`;
    document.getElementById('checkoutModal').classList.remove('hidden');
    selectedPayment = null;
    document.querySelectorAll('.payment-method').forEach(b => b.classList.remove('border-blue-500'));
    document.getElementById('cashPaymentSection').classList.add('hidden');
    document.getElementById('changeSection').classList.add('hidden');
    document.getElementById('processPayBtn').disabled = true;
    document.getElementById('cashAmount').value = '';
}

function closeCheckout() {
    document.getElementById('checkoutModal').classList.add('hidden');
}

function selectPayment(method) {
    selectedPayment = method;
    document.querySelectorAll('.payment-method').forEach(b => b.classList.remove('border-blue-500'));
    document.getElementById(`pay${method.charAt(0).toUpperCase() + method.slice(1)}`).classList.add('border-blue-500');
    document.getElementById('processPayBtn').disabled = false;
    
    document.getElementById('cashPaymentSection').classList.toggle('hidden', method !== 'cash');
    if (method !== 'cash') {
        document.getElementById('changeSection').classList.add('hidden');
    }
}

function calculateChange() {
    const subtotal = cart.reduce((sum, c) => {
        const p = products.find(pr => pr.id === c.productId);
        return sum + (p.price * c.qty);
    }, 0);
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;
    
    const paid = parseInt(document.getElementById('cashAmount').value) || 0;
    const change = paid - total;
    
    if (change >= 0) {
        document.getElementById('changeAmount').textContent = `Rp ${change.toLocaleString('id-ID')}`;
        document.getElementById('changeSection').classList.remove('hidden');
        document.getElementById('processPayBtn').disabled = false;
    } else {
        document.getElementById('changeSection').classList.add('hidden');
        document.getElementById('processPayBtn').disabled = true;
    }
}

function processPayment() {
    const subtotal = cart.reduce((sum, c) => {
        const p = products.find(pr => pr.id === c.productId);
        return sum + (p.price * c.qty);
    }, 0);
    const tax = Math.round(subtotal * 0.11);
    const total = subtotal + tax;
    
    // Reduce stock
    cart.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        product.stock -= item.qty;
    });
    
    // Create transaction
    transactionCounter++;
    const transaction = {
        id: `TRX-${transactionCounter}`,
        date: new Date().toISOString(),
        branch: currentUser.branch || 'A',
        cashier: currentUser.name,
        items: cart.map(c => {
            const p = products.find(pr => pr.id === c.productId);
            return { name: p.name, qty: c.qty, price: p.price, subtotal: p.price * c.qty };
        }),
        subtotal,
        tax,
        total,
        payment: selectedPayment,
        status: 'completed'
    };
    
    transactions.push(transaction);
    
    // Handle online/offline
    if (isOnline) {
        transaction.syncStatus = 'synced';
        sendToJurnal(transaction);
        addSyncLog(transaction.id, 'success', 'Terkirim ke server pusat');
    } else {
        transaction.syncStatus = 'pending';
        syncQueue.push(transaction);
        updateSyncQueueUI();
        addSyncLog(transaction.id, 'pending', 'Disimpan ke antrian lokal (Offline)');
    }
    
    // Close checkout, show receipt
    closeCheckout();
    showReceipt(transaction);
    
    // Reset cart
    cart = [];
    updateCart();
    renderProductGrid();
    
    showToast('Transaksi berhasil!', 'success');
}

function showReceipt(transaction) {
    const modal = document.getElementById('receiptModal');
    const content = document.getElementById('receiptContent');
    
    const offlineTag = transaction.syncStatus === 'pending' ? '\n*** MODE OFFLINE ***\nData akan disinkronisasi otomatis\n' : '';
    
    content.innerHTML = `
        <div class="text-center border-b border-gray-300 pb-2">
            <p class="font-bold">POS Multi-Cabang</p>
            <p class="text-xs">Cabang ${transaction.branch} - ${transaction.branch === 'A' ? 'Jakarta' : 'Bandung'}</p>
            <p class="text-xs">${new Date(transaction.date).toLocaleString('id-ID')}</p>
        </div>
        ${offlineTag}
        <p class="text-xs">No: ${transaction.id}</p>
        <p class="text-xs">Kasir: ${transaction.cashier}</p>
        <div class="border-t border-b border-gray-300 py-2 space-y-1">
            ${transaction.items.map(i => `
                <div class="flex justify-between">
                    <span>${i.name}</span>
                </div>
                <div class="flex justify-between text-xs text-gray-500">
                    <span>${i.qty} x Rp ${i.price.toLocaleString('id-ID')}</span>
                    <span>Rp ${i.subtotal.toLocaleString('id-ID')}</span>
                </div>
            `).join('')}
        </div>
        <div class="space-y-1">
            <div class="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>Rp ${transaction.subtotal.toLocaleString('id-ID')}</span>
            </div>
            <div class="flex justify-between text-sm">
                <span>PPN (11%)</span>
                <span>Rp ${transaction.tax.toLocaleString('id-ID')}</span>
            </div>
            <div class="flex justify-between font-bold border-t border-gray-300 pt-1">
                <span>TOTAL</span>
                <span>Rp ${transaction.total.toLocaleString('id-ID')}</span>
            </div>
            <div class="flex justify-between text-sm">
                <span>Bayar (${transaction.payment.toUpperCase()})</span>
                <span>Rp ${transaction.total.toLocaleString('id-ID')}</span>
            </div>
        </div>
        <div class="text-center border-t border-gray-300 pt-2 text-xs text-gray-500">
            <p>Terima kasih atas kunjungan Anda</p>
            <p>Barang yang sudah dibeli tidak dapat ditukar</p>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

function closeReceipt() {
    document.getElementById('receiptModal').classList.add('hidden');
}

function printReceipt() {
    showToast('Mengirim perintah cetak ke printer...', 'info');
    setTimeout(() => showToast('Struk berhasil dicetak', 'success'), 1000);
}

// ==================== MASTER DATA ====================
function renderProductTable() {
    const tbody = document.getElementById('productTable');
    tbody.innerHTML = products.map(p => `
        <tr class="table-row border-b border-gray-50">
            <td class="py-3 px-4 font-mono text-xs text-gray-600">${p.sku}</td>
            <td class="py-3 px-4 font-medium text-gray-900">${p.name}</td>
            <td class="py-3 px-4"><span class="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded-full">${p.category}</span></td>
            <td class="py-3 px-4 text-gray-600">Rp ${p.cost.toLocaleString('id-ID')}</td>
            <td class="py-3 px-4 font-medium">Rp ${p.price.toLocaleString('id-ID')}</td>
            <td class="py-3 px-4">
                <span class="${p.stock === 0 ? 'text-red-600 font-bold' : p.stock < 10 ? 'text-yellow-600' : 'text-green-600'}">${p.stock}</span>
            </td>
            <td class="py-3 px-4">
                <div class="flex gap-2">
                    <button onclick="editProduct(${p.id})" class="text-blue-600 hover:text-blue-800 text-sm">Edit</button>
                    <button onclick="deleteProduct(${p.id})" class="text-red-600 hover:text-red-800 text-sm">Hapus</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function showAddProduct() {
    document.getElementById('productModalTitle').textContent = 'Tambah Produk';
    document.getElementById('editProductId').value = '';
    document.getElementById('prodSku').value = '';
    document.getElementById('prodBarcode').value = '';
    document.getElementById('prodName').value = '';
    document.getElementById('prodCategory').value = 'makanan';
    document.getElementById('prodCost').value = '';
    document.getElementById('prodPrice').value = '';
    document.getElementById('prodStock').value = '';
    document.getElementById('productModal').classList.remove('hidden');
}

function editProduct(id) {
    const p = products.find(pr => pr.id === id);
    if (!p) return;
    
    document.getElementById('productModalTitle').textContent = 'Edit Produk';
    document.getElementById('editProductId').value = p.id;
    document.getElementById('prodSku').value = p.sku;
    document.getElementById('prodBarcode').value = p.barcode;
    document.getElementById('prodName').value = p.name;
    document.getElementById('prodCategory').value = p.category;
    document.getElementById('prodCost').value = p.cost;
    document.getElementById('prodPrice').value = p.price;
    document.getElementById('prodStock').value = p.stock;
    document.getElementById('productModal').classList.remove('hidden');
}

function closeProductModal() {
    document.getElementById('productModal').classList.add('hidden');
}

function saveProduct() {
    const id = document.getElementById('editProductId').value;
    const sku = document.getElementById('prodSku').value.trim();
    const barcode = document.getElementById('prodBarcode').value.trim();
    const name = document.getElementById('prodName').value.trim();
    const category = document.getElementById('prodCategory').value;
    const cost = parseInt(document.getElementById('prodCost').value) || 0;
    const price = parseInt(document.getElementById('prodPrice').value) || 0;
    const stock = parseInt(document.getElementById('prodStock').value) || 0;
    
    if (!sku || !barcode || !name) {
        showToast('Harap isi semua field wajib', 'error');
        return;
    }
    
    // Check unique SKU/barcode
    const duplicate = products.find(p => (p.sku === sku || p.barcode === barcode) && p.id !== parseInt(id));
    if (duplicate) {
        showToast('SKU atau Barcode sudah digunakan!', 'error');
        return;
    }
    
    if (id) {
        // Edit
        const p = products.find(pr => pr.id === parseInt(id));
        const oldPrice = p.price;
        
        p.sku = sku;
        p.barcode = barcode;
        p.name = name;
        p.category = category;
        p.cost = cost;
        p.price = price;
        p.stock = stock;
        
        if (oldPrice !== price) {
            auditTrail.push({
                time: new Date().toISOString(),
                admin: currentUser.name,
                product: name,
                oldPrice,
                newPrice: price,
                status: 'success'
            });
            renderAuditTable();
            showToast('Produk diperbarui & audit trail tercatat', 'success');
        } else {
            showToast('Produk berhasil diperbarui', 'success');
        }
    } else {
        // Add
        const newId = Math.max(...products.map(p => p.id)) + 1;
        products.push({ id: newId, sku, barcode, name, category, cost, price, stock });
        showToast('Produk baru berhasil ditambahkan', 'success');
    }
    
    closeProductModal();
    renderProductTable();
    renderProductGrid();
}

function deleteProduct(id) {
    if (!confirm('Yakin ingin menghapus produk ini?')) return;
    products = products.filter(p => p.id !== id);
    renderProductTable();
    renderProductGrid();
    showToast('Produk dihapus', 'info');
}

function bulkUpdatePrices() {
    document.getElementById('bulkModal').classList.remove('hidden');
}

function closeBulkModal() {
    document.getElementById('bulkModal').classList.add('hidden');
}

function applyBulkUpdate() {
    const category = document.getElementById('bulkCategory').value;
    const percent = parseInt(document.getElementById('bulkPercent').value) || 0;
    
    if (percent <= 0) {
        showToast('Persentase harus lebih dari 0', 'error');
        return;
    }
    
    const targetProducts = category === 'all' ? products : products.filter(p => p.category === category);
    
    targetProducts.forEach(p => {
        const oldPrice = p.price;
        p.price = Math.round(p.price * (1 + percent / 100));
        
        auditTrail.push({
            time: new Date().toISOString(),
            admin: currentUser.name,
            product: p.name,
            oldPrice,
            newPrice: p.price,
            status: 'success'
        });
    });
    
    closeBulkModal();
    renderProductTable();
    renderProductGrid();
    renderAuditTable();
    showToast(`Harga ${targetProducts.length} produk diperbarui (+${percent}%)`, 'success');
}

function renderAuditTable() {
    const tbody = document.getElementById('auditTable');
    if (auditTrail.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="py-8 text-center text-gray-400 text-sm">Belum ada perubahan harga</td></tr>';
        return;
    }
    
    tbody.innerHTML = auditTrail.slice().reverse().map(a => `
        <tr class="table-row">
            <td class="py-3 px-4 text-gray-600 text-xs">${new Date(a.time).toLocaleString('id-ID')}</td>
            <td class="py-3 px-4 font-medium text-gray-900">${a.admin}</td>
            <td class="py-3 px-4">${a.product}</td>
            <td class="py-3 px-4 text-red-600">Rp ${a.oldPrice.toLocaleString('id-ID')}</td>
            <td class="py-3 px-4 text-green-600">Rp ${a.newPrice.toLocaleString('id-ID')}</td>
            <td class="py-3 px-4"><span class="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full">✓ Ter-push ke semua POS</span></td>
        </tr>
    `).join('');
}

// ==================== AUTO-SYNC ====================
function startAutoSync() {
    setInterval(() => {
        if (isOnline && syncQueue.length > 0 && document.getElementById('autoSyncToggle').checked) {
            processSyncQueue();
        }
    }, 5000);
}

function processSyncQueue() {
    if (syncQueue.length === 0 || !isOnline) return;
    
    const batch = syncQueue.splice(0, 3);
    
    batch.forEach((trx, idx) => {
        setTimeout(() => {
            trx.syncStatus = 'synced';
            sendToJurnal(trx);
            addSyncLog(trx.id, 'success', 'Tersinkronisasi ke server pusat');
            updateSyncQueueUI();
        }, idx * 1000);
    });
}

function updateSyncQueueUI() {
    const count = syncQueue.length;
    document.getElementById('queueCount').textContent = count;
    document.getElementById('syncPendingCount').textContent = count;
    
    const navBadge = document.getElementById('navSyncBadge');
    if (count > 0) {
        navBadge.classList.remove('hidden');
        navBadge.textContent = count;
    } else {
        navBadge.classList.add('hidden');
    }
    
    const badge = document.getElementById('syncQueueBadge');
    badge.classList.toggle('hidden', count === 0);
    
    document.getElementById('syncProgress').style.width = `${Math.min(100, (count / 10) * 100)}%`;
}

function addSyncLog(trxId, status, message) {
    const entry = {
        time: new Date().toISOString(),
        trxId,
        status,
        message
    };
    syncLog.unshift(entry);
    
    if (syncLog.length > 50) syncLog.pop();
    
    renderSyncLog();
    
    if (status === 'success') {
        document.getElementById('syncLastTime').textContent = new Date().toLocaleTimeString('id-ID');
        document.getElementById('syncSentCount').textContent = parseInt(document.getElementById('syncSentCount').textContent) + 1;
    }
}

function renderSyncLog() {
    const container = document.getElementById('syncLog');
    if (syncLog.length === 0) {
        container.innerHTML = '<div class="text-center py-8 text-gray-400 text-sm">Belum ada aktivitas sinkronisasi</div>';
        return;
    }
    
    container.innerHTML = syncLog.map(log => `
        <div class="flex items-center gap-3 p-3 rounded-lg ${log.status === 'success' ? 'bg-green-50' : log.status === 'pending' ? 'bg-yellow-50' : 'bg-red-50'}">
            <div class="w-8 h-8 rounded-full flex items-center justify-center ${log.status === 'success' ? 'bg-green-100 text-green-600' : log.status === 'pending' ? 'bg-yellow-100 text-yellow-600' : 'bg-red-100 text-red-600'}">
                ${log.status === 'success' ? '✓' : log.status === 'pending' ? '⏳' : '✗'}
            </div>
            <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-gray-900">${log.trxId}</p>
                <p class="text-xs text-gray-500">${log.message}</p>
            </div>
            <span class="text-xs text-gray-400">${new Date(log.time).toLocaleTimeString('id-ID')}</span>
        </div>
    `).join('');
}

function clearSyncLog() {
    syncLog = [];
    renderSyncLog();
    showToast('Log sinkronisasi dibersihkan', 'info');
}

// ==================== MEKARI JURNAL ====================
function sendToJurnal(transaction) {
    const entry = {
        id: `JE-${Date.now()}`,
        trxId: transaction.id,
        date: transaction.date,
        branch: transaction.branch,
        revenue: transaction.subtotal,
        tax: transaction.tax,
        payment: transaction.payment,
        status: 'posted'
    };
    
    jurnalEntries.unshift(entry);
    document.getElementById('jurnalSentCount').textContent = jurnalEntries.length;
    
    renderJurnalEntries();
    showToast(`Entri jurnal ${entry.id} terkirim ke Mekari Jurnal`, 'success');
}

function renderJurnalEntries() {
    const container = document.getElementById('jurnalEntries');
    if (jurnalEntries.length === 0) {
        container.innerHTML = '<div class="text-center py-8 text-gray-400 text-sm">Belum ada entri jurnal</div>';
        return;
    }
    
    container.innerHTML = jurnalEntries.slice(0, 20).map(e => `
        <div class="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition">
            <div class="flex items-center justify-between mb-2">
                <div class="flex items-center gap-2">
                    <span class="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full font-medium">✓ Posted</span>
                    <span class="font-mono text-sm text-gray-600">${e.id}</span>
                </div>
                <span class="text-xs text-gray-400">${new Date(e.date).toLocaleString('id-ID')}</span>
            </div>
            <div class="grid grid-cols-3 gap-4 text-sm">
                <div>
                    <p class="text-xs text-gray-500">Transaksi</p>
                    <p class="font-medium">${e.trxId}</p>
                </div>
                <div>
                    <p class="text-xs text-gray-500">Pendapatan</p>
                    <p class="font-medium text-green-600">Rp ${e.revenue.toLocaleString('id-ID')}</p>
                </div>
                <div>
                    <p class="text-xs text-gray-500">Pembayaran</p>
                    <p class="font-medium capitalize">${e.payment}</p>
                </div>
            </div>
            <div class="mt-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
                <p>Debit: ${e.payment === 'cash' ? '1000 - Kas' : e.payment === 'transfer' ? '1100 - Piutang Usaha' : '1000 - Kas'} Rp ${(e.revenue + e.tax).toLocaleString('id-ID')}</p>
                <p>Kredit: 4000 - Pendapatan Usaha Rp ${e.revenue.toLocaleString('id-ID')}</p>
                <p>Kredit: 2100 - PPN Keluaran Rp ${e.tax.toLocaleString('id-ID')}</p>
            </div>
        </div>
    `).join('');
}

// ==================== REPORTS ====================
function renderTransactionTable() {
    const tbody = document.getElementById('transactionTable');
    if (transactions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-gray-400 text-sm">Belum ada transaksi</td></tr>';
        return;
    }
    
    tbody.innerHTML = transactions.slice().reverse().map(t => `
        <tr class="table-row">
            <td class="py-3 px-4 font-mono text-xs text-gray-600">${t.id}</td>
            <td class="py-3 px-4 text-gray-600 text-xs">${new Date(t.date).toLocaleString('id-ID')}</td>
            <td class="py-3 px-4"><span class="bg-blue-100 text-blue-600 text-xs px-2 py-1 rounded-full">Cabang ${t.branch}</span></td>
            <td class="py-3 px-4 text-gray-600">${t.cashier}</td>
            <td class="py-3 px-4"><span class="capitalize ${t.payment === 'cash' ? 'text-green-600' : t.payment === 'qris' ? 'text-purple-600' : 'text-blue-600'}">${t.payment}</span></td>
            <td class="py-3 px-4 text-right font-medium">Rp ${t.total.toLocaleString('id-ID')}</td>
            <td class="py-3 px-4">
                <span class="bg-green-100 text-green-600 text-xs px-2 py-1 rounded-full">${t.syncStatus === 'synced' ? '✓ Synced' : '⏳ Pending'}</span>
            </td>
        </tr>
    `).join('');
}

function generateReport() {
    showToast('Laporan di-generate', 'success');
}

function downloadReport(format) {
    showToast(`Mengunduh laporan ${format.toUpperCase()}...`, 'info');
    setTimeout(() => showToast(`Laporan ${format.toUpperCase()} berhasil diunduh`, 'success'), 1500);
}

// ==================== CHARTS ====================
function initCharts() {
    // Sales Chart
    const salesCtx = document.getElementById('salesChart').getContext('2d');
    new Chart(salesCtx, {
        type: 'line',
        data: {
            labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
            datasets: [{
                label: 'Penjualan (Rp)',
                data: [3200000, 2800000, 3500000, 4100000, 3800000, 5200000, 4250000],
                borderColor: '#2563eb',
                backgroundColor: 'rgba(37, 99, 235, 0.1)',
                fill: true,
                tension: 0.4,
                borderWidth: 2,
                pointBackgroundColor: '#2563eb',
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { display: false } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: v => 'Rp ' + (v/1000000).toFixed(1) + 'M' }
                }
            }
        }
    });
    
    // Branch Chart
    const branchCtx = document.getElementById('branchChart').getContext('2d');
    new Chart(branchCtx, {
        type: 'bar',
        data: {
            labels: ['Cabang A - Jakarta', 'Cabang B - Bandung'],
            datasets: [{
                label: 'Penjualan',
                data: [2550000, 1700000],
                backgroundColor: ['#2563eb', '#7c3aed'],
                borderRadius: 8,
                barThickness: 60
            }, {
                label: 'Laba Kotor',
                data: [590000, 390000],
                backgroundColor: ['#3b82f6', '#8b5cf6'],
                borderRadius: 8,
                barThickness: 60
            }]
        },
        options: {
            responsive: true,
            plugins: { legend: { position: 'top' } },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { callback: v => 'Rp ' + (v/1000000).toFixed(1) + 'M' }
                }
            }
        }
    });
}

// ==================== SAMPLE DATA ====================
function loadSampleData() {
    // Add some sample transactions
    const sampleTransactions = [
        { id: 'TRX-1001', date: new Date(Date.now() - 3600000).toISOString(), branch: 'A', cashier: 'Kasir A', items: [{ name: 'Nasi Goreng Spesial', qty: 2, price: 25000, subtotal: 50000 }, { name: 'Es Teh Manis', qty: 2, price: 8000, subtotal: 16000 }], subtotal: 66000, tax: 7260, total: 73260, payment: 'qris', status: 'completed', syncStatus: 'synced' },
        { id: 'TRX-1002', date: new Date(Date.now() - 7200000).toISOString(), branch: 'B', cashier: 'Kasir B', items: [{ name: 'Mie Ayam Bakso', qty: 1, price: 20000, subtotal: 20000 }, { name: 'Jus Alpukat', qty: 1, price: 18000, subtotal: 18000 }], subtotal: 38000, tax: 4180, total: 42180, payment: 'cash', status: 'completed', syncStatus: 'synced' },
        { id: 'TRX-1003', date: new Date(Date.now() - 10800000).toISOString(), branch: 'A', cashier: 'Kasir A', items: [{ name: 'Ayam Geprek', qty: 3, price: 28000, subtotal: 84000 }, { name: 'Kopi Susu Gula Aren', qty: 3, price: 15000, subtotal: 45000 }], subtotal: 129000, tax: 14190, total: 143190, payment: 'transfer', status: 'completed', syncStatus: 'synced' }
    ];
    
    transactions = sampleTransactions;
    
    // Add sample journal entries
    sampleTransactions.forEach(t => {
        jurnalEntries.push({
            id: `JE-${Date.now() - Math.random() * 100000}`,
            trxId: t.id,
            date: t.date,
            branch: t.branch,
            revenue: t.subtotal,
            tax: t.tax,
            payment: t.payment,
            status: 'posted'
        });
    });
    
    document.getElementById('jurnalSentCount').textContent = jurnalEntries.length;
    
    renderTransactionTable();
    renderJurnalEntries();
    
    // Add sample audit trail
    auditTrail = [
        { time: new Date(Date.now() - 86400000).toISOString(), admin: 'Admin B', product: 'Nasi Goreng Spesial', oldPrice: 22000, newPrice: 25000, status: 'success' },
        { time: new Date(Date.now() - 172800000).toISOString(), admin: 'Admin B', product: 'Es Teh Manis', oldPrice: 6000, newPrice: 8000, status: 'success' }
    ];
    renderAuditTable();
}

// ==================== TOAST ====================
function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const colors = {
        success: 'bg-green-500',
        error: 'bg-red-500',
        warning: 'bg-yellow-500',
        info: 'bg-blue-500'
    };
    
    const toast = document.createElement('div');
    toast.className = `${colors[type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 slide-in max-w-sm`;
    toast.innerHTML = `
        <span class="text-sm font-medium">${message}</span>
        <button onclick="this.parentElement.remove()" class="ml-auto text-white/80 hover:text-white">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
        </button>
    `;
    
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
}

// ==================== BRANCH FILTER ====================
function filterByBranch() {
    const branch = document.getElementById('branchFilter').value;
    showToast(`Filter: ${branch === 'all' ? 'Semua Cabang' : `Cabang ${branch}`}`, 'info');
}