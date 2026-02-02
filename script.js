// --- STATE ---
const state = {
    user: { name: "Mas Faiz", email: "faiz@nex.com", role: "Super Admin", avatar: "https://ui-avatars.com/api/?name=Mas+Faiz&background=9dff00&color=000" },
    products: [
        { id: 1, name: "Neural Link v3", category: "Electronics", price: 5999, stock: 12, status: "Low Stock", image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b" },
        { id: 2, name: "Cyber Arm X", category: "Cyberware", price: 12500, stock: 4, status: "In Stock", image: "https://images.unsplash.com/photo-1592652426685-6e3e5c9b0a70" },
        { id: 3, name: "Holo Proj", category: "Accessories", price: 850, stock: 42, status: "In Stock", image: "https://images.unsplash.com/photo-1535303311164-664fc9ec6532" },
        { id: 4, name: "Fusion Cell", category: "Energy", price: 299, stock: 150, status: "In Stock", image: "https://images.unsplash.com/photo-1518770660439-4636190af475" }
    ],
    transactions: [
        { id: 1, name: "Spotify Sub", date: "Oct 24", amount: -12.90, type: "exp", icon: "ph-spotify-logo", color: "text-green-500" },
        { id: 2, name: "Dribbble Pro", date: "Oct 23", amount: -150.00, type: "exp", icon: "ph-dribbble-logo", color: "text-pink-500" },
        { id: 3, name: "Freelance", date: "Oct 22", amount: +1250.00, type: "inc", icon: "ph-arrow-down-left", color: "text-blue-400" },
        { id: 4, name: "AWS Server", date: "Oct 20", amount: -85.00, type: "exp", icon: "ph-cloud", color: "text-orange-400" }
    ],
    messages: [{ name: "Support Team", text: "System All Green", time: "Now", active: true }],
    team: [{ id: 1, name: "Mas Faiz", role: "Admin", avatar: "MF" }, { id: 2, name: "Sarah Connor", role: "Security", avatar: "SC" }],
    files: [{ name: "Report.pdf", type: "pdf" }, { name: "Design.fig", type: "fig" }],
    customers: [{ name: "Mas Faiz", email: "faiz@nex.com", status: "VIP" }, { name: "Sarah C.", email: "sarah@sky.net", status: "Active" }],
    orders: [{ id: "ORD-001", customer: "Mas Faiz", total: "$12.5k", status: "Completed" }]
};

let confirmCallback = null;

// --- INIT ---
document.addEventListener('DOMContentLoaded', () => {
    initCharts();
    renderAll();
    updateUserProfile();
    initCustomDropdowns();

    document.querySelectorAll('.nav-pill').forEach(btn => btn.addEventListener('click', (e) => switchView(e.currentTarget.id.replace('nav-', ''))));

    document.getElementById('btn-cancel-confirm').onclick = () => document.getElementById('modal-confirm').classList.remove('open');
    document.getElementById('btn-yes-confirm').onclick = () => {
        if (confirmCallback) confirmCallback();
        document.getElementById('modal-confirm').classList.remove('open');
    };
});

// --- CUSTOM UI LOGIC ---
function initCustomDropdowns() {
    document.querySelectorAll('.custom-select-container').forEach(container => {
        const trigger = container.querySelector('.custom-select-trigger');
        const hiddenInput = container.querySelector('input[type="hidden"]');
        const options = container.querySelectorAll('.custom-option');

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            document.querySelectorAll('.custom-select-container').forEach(c => { if (c !== container) c.classList.remove('open'); });
            container.classList.toggle('open');
        });

        options.forEach(opt => {
            opt.addEventListener('click', (e) => {
                e.stopPropagation();
                const val = opt.getAttribute('data-value');
                const text = opt.textContent;
                if (hiddenInput) hiddenInput.value = val;
                trigger.querySelector('span').textContent = text;
                options.forEach(o => o.classList.remove('selected'));
                opt.classList.add('selected');
                container.classList.remove('open');
                if (container.id === 'filter-select') showToast('Filter', `Showing data for: ${text}`, 'info');
            });
        });
    });
    document.addEventListener('click', () => document.querySelectorAll('.custom-select-container').forEach(c => c.classList.remove('open')));
}

function showConfirm(title, message, callback) {
    const modal = document.getElementById('modal-confirm');
    modal.querySelector('h3').textContent = title;
    modal.querySelector('p').textContent = message;
    confirmCallback = callback;
    modal.classList.add('open');
}

// --- CORE FUNC ---
function updateUserProfile() {
    const els = {
        sidebarAvatar: document.getElementById('sidebar-avatar'), sidebarName: document.getElementById('sidebar-name'),
        viewAvatar: document.getElementById('profile-view-avatar'), viewName: document.getElementById('profile-view-name'),
        viewRole: document.getElementById('profile-view-role'), headerName: document.getElementById('welcome-name'),
        cardName: document.getElementById('card-name')
    };
    if (els.sidebarAvatar) els.sidebarAvatar.src = state.user.avatar;
    if (els.sidebarName) els.sidebarName.textContent = state.user.name;
    if (els.viewAvatar) els.viewAvatar.src = state.user.avatar;
    if (els.viewName) els.viewName.textContent = state.user.name;
    if (els.viewRole) els.viewRole.textContent = state.user.role;
    if (els.headerName) els.headerName.textContent = state.user.name.split(' ')[0];
    if (els.cardName) els.cardName.textContent = state.user.name.toUpperCase();
}

window.handleProfileUpdate = (e) => {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerText; btn.innerText = "Saving...";
    setTimeout(() => {
        state.user.name = document.getElementById('input-name').value;
        state.user.email = document.getElementById('input-email').value;
        state.user.avatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(state.user.name)}&background=9dff00&color=000`;
        updateUserProfile();
        showToast('Success', 'Profile updated successfully', 'success');
        btn.innerText = originalText;
    }, 600);
};

window.handleTransfer = (e) => {
    e.preventDefault();
    const amount = parseFloat(document.getElementById('transfer-amount').value);
    if (isNaN(amount) || amount <= 0) return showToast('Error', 'Invalid amount', 'warning');
    state.transactions.unshift({ id: Date.now(), name: "Quick Transfer", date: "Just now", amount: -amount, type: "exp", icon: "ph-paper-plane-right", color: "text-white" });
    renderTransactions();
    e.target.reset();
    showToast('Success', `Transferred $${amount}`, 'success');
};

window.toggleSetting = (el, name) => showToast('Settings', `${name} ${el.checked ? 'enabled' : 'disabled'}`, 'info');

// --- ROUTER ---
window.switchView = (view) => {
    document.querySelectorAll('.nav-pill').forEach(b => b.classList.remove('active'));
    document.getElementById(`nav-${view}`)?.classList.add('active');
    document.querySelectorAll('.content-view').forEach(v => v.classList.add('hidden'));
    const target = document.getElementById(`view-${view}`);
    if (target) {
        target.classList.remove('hidden');
        target.querySelectorAll('.animate-enter').forEach(el => { el.style.animation = 'none'; el.offsetHeight; el.style.animation = null; });
        if (view === 'analytics') initAnalyticsCharts();
    }
    document.getElementById('page-title').textContent = view === 'profile' ? 'My Profile' : view.charAt(0).toUpperCase() + view.slice(1);
    if (window.innerWidth < 768) document.getElementById('sidebar').classList.add('-translate-x-full');
};

// --- RENDERERS ---
function renderAll() { renderProducts(); renderOrders(); renderTeam(); renderFiles(); renderMessages(); renderTransactions(); renderCustomers(); }

function renderTransactions() {
    const el = document.getElementById('transaction-list'); if (!el) return;
    el.innerHTML = state.transactions.map(t => `
        <tr class="hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"><td class="px-6 py-4 flex items-center gap-3"><div class="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-lg"><i class="ph-fill ${t.icon} ${t.color}"></i></div><div><p class="font-bold text-white text-sm">${t.name}</p><p class="text-[10px] text-gray-500">${t.date}</p></div></td><td class="px-6 py-4 text-right font-mono font-bold ${t.type === 'inc' ? 'text-primary' : 'text-white'}">${t.amount > 0 ? '+' : ''}$${Math.abs(t.amount).toFixed(2)}</td></tr>
    `).join('');
}
function renderProducts() {
    const el = document.getElementById('product-grid'); if (!el) return;
    el.innerHTML = state.products.map(p => `
        <div class="glass-panel p-4 rounded-xl group relative overflow-hidden">
            <div class="h-32 bg-black/50 rounded-lg mb-3 overflow-hidden"><img src="${p.image}?w=300" class="w-full h-full object-cover group-hover:scale-110 transition-transform"></div>
            <div class="flex justify-between items-start mb-1">
                <h4 class="font-bold text-sm truncate max-w-[70%]">${p.name}</h4>
                <div class="flex gap-1"><span class="w-2 h-2 rounded-full ${p.status === 'In Stock' ? 'bg-green-500' : 'bg-orange-500'} mt-1"></span></div>
            </div>
            <p class="text-[10px] text-gray-500 mb-2">${p.category || 'General'}</p>
            <div class="flex justify-between items-center"><span class="text-primary font-mono text-xs font-bold">$${p.price}</span><span class="text-[10px] text-gray-400 font-mono">${p.stock} units</span></div>
            <button onclick="handleDelete(${p.id}, 'product')" class="absolute top-2 right-2 bg-red-500/20 text-red-500 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500 hover:text-white"><i class="ph-bold ph-trash"></i></button>
        </div>
    `).join('');
}
window.renderTeam = function () {
    const el = document.getElementById('team-grid'); if (!el) return;
    el.innerHTML = state.team.map(t => `<div class="glass-panel p-4 rounded-xl flex items-center gap-4"><div class="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center font-bold text-sm text-white border border-white/10">${t.avatar}</div><div><h4 class="font-bold text-sm text-white">${t.name}</h4><p class="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-md inline-block mt-1">${t.role}</p></div></div>`).join('');
}
function renderOrders() {
    const el = document.getElementById('orders-list'); if (!el) return;
    el.innerHTML = state.orders.map(o => `<tr class="hover:bg-white/5 border-b border-white/5"><td class="px-6 py-3 font-mono text-xs text-primary">${o.id}</td><td class="px-6 py-3">${o.customer}</td><td class="px-6 py-3 text-xs font-bold">${o.total}</td><td class="px-6 py-3"><span class="text-[10px] uppercase font-bold text-gray-400 border border-white/10 px-2 py-0.5 rounded">${o.status}</span></td></tr>`).join('');
}
function renderCustomers() {
    const el = document.getElementById('customer-list'); if (!el) return;
    el.innerHTML = state.customers.map(c => `<tr class="hover:bg-white/5 border-b border-white/5"><td class="px-6 py-3">${c.name}</td><td class="px-6 py-3 text-xs text-gray-400">${c.email}</td><td class="px-6 py-3 text-xs text-green-400">${c.status}</td></tr>`).join('');
}
function renderFiles() {
    const grid = document.getElementById('file-grid'); if (!grid) return;
    grid.innerHTML = state.files.map(f => `<div class="glass-panel p-3 rounded-xl flex flex-col items-center text-center hover:border-primary/50 cursor-pointer group"><i class="ph-duotone ${f.type === 'pdf' ? 'ph-file-pdf text-red-400' : 'ph-file text-blue-400'} text-3xl mb-2 group-hover:scale-110 transition-transform"></i><span class="text-xs font-bold text-gray-200 truncate w-full">${f.name}</span><button onclick="handleDelete('${f.name}', 'file')" class="text-red-400 text-xs mt-2 opacity-0 group-hover:opacity-100 hover:text-white">Delete</button></div>`).join('');
}
function renderMessages() {
    const list = document.getElementById('message-list'); if (!list) return;
    list.innerHTML = state.messages.map(m => `<div class="p-3 border-b border-white/5 hover:bg-white/5 cursor-pointer transition-colors ${m.active ? 'bg-white/5 border-l-2 border-primary' : ''}"><div class="flex justify-between mb-1"><h4 class="font-bold text-xs text-white">${m.name}</h4><span class="text-[10px] text-gray-500">${m.time}</span></div><p class="text-xs text-gray-400 truncate">${m.text}</p></div>`).join('');
}

// --- DELETE Logic ---
window.handleDelete = (id, type) => {
    showConfirm('Delete Item?', `Are you sure you want to delete this ${type}?`, () => {
        if (type === 'product') state.products = state.products.filter(p => p.id !== id);
        if (type === 'file') state.files = state.files.filter(f => f.name !== id);
        renderAll();
        showToast('Deleted', `Item removed.`, 'success');
    });
};

// --- CHARTS & FORMS ---
function initCharts() {
    if (document.querySelector("#main-chart")) {
        new ApexCharts(document.querySelector("#main-chart"), {
            series: [{ name: 'Revenue', data: [31, 40, 28, 51, 42, 109, 100] }],
            chart: { type: 'area', height: '100%', background: 'transparent', toolbar: { show: false } },
            colors: ['#9dff00'], stroke: { curve: 'smooth', width: 3 }, fill: { type: 'gradient', gradient: { opacityFrom: 0.5, opacityTo: 0 } }, dataLabels: { enabled: false }, grid: { show: false }, xaxis: { labels: { show: false }, axisBorder: { show: false }, axisTicks: { show: false } }, yaxis: { show: false }, theme: { mode: 'dark' }
        }).render();
    }
}
function initAnalyticsCharts() { /* Same as previous */ }

// --- ENHANCED PRODUCT SUBMIT ---
window.handleProductSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const newProduct = {
        id: Date.now(),
        name: fd.get('name'),
        category: fd.get('category'),
        status: fd.get('status'),
        price: fd.get('price'),
        stock: fd.get('stock'),
        image: "https://via.placeholder.com/150"
    };
    state.products.push(newProduct);
    renderProducts();
    closeModal('modal-product');
    showToast('Success', 'Product added successfully', 'success');
    e.target.reset();
    // Reset custom dropdowns in form
    e.target.querySelectorAll('.custom-select-trigger span').forEach(s => {
        const def = s.parentElement.parentElement.querySelector('.custom-option.selected')?.textContent || 'Select';
        s.textContent = def;
    });
}

window.handleTeamSubmit = (e) => { e.preventDefault(); state.team.push({ id: Date.now(), name: e.target.name.value, role: e.target.role.value, avatar: e.target.name.value.substring(0, 2).toUpperCase() }); renderTeam(); closeModal('modal-team'); showToast('Success', 'Member Added', 'success'); e.target.reset(); }
window.handleChatSubmit = (e) => {
    e.preventDefault(); const i = document.getElementById('chat-input'); const t = i.value; if (!t) return;
    const box = document.getElementById('chat-stream');
    box.innerHTML += `<div class="flex gap-3 flex-row-reverse animate-enter"><div class="bg-primary p-3 rounded-xl rounded-tr-none text-black text-sm max-w-[80%]">${t}</div></div>`;
    i.value = ''; box.scrollTop = box.scrollHeight;
    setTimeout(() => {
        box.innerHTML += `<div class="flex gap-3 animate-enter"><div class="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-xs">S</div><div class="bg-white/5 p-3 rounded-xl rounded-tl-none text-white text-sm max-w-[80%]">Received: ${t}</div></div>`;
        box.scrollTop = box.scrollHeight;
    }, 1000);
}
