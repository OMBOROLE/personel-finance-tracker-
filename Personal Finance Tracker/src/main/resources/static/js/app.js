const API = '/api';

const INCOME_CATEGORIES  = ['Salary', 'Freelance', 'Investment', 'Business', 'Rental', 'Other'];
const EXPENSE_CATEGORIES = ['Food & Dining', 'Housing', 'Transport', 'Entertainment', 'Healthcare', 'Shopping', 'Education', 'Utilities', 'Travel', 'Other'];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

let editingId = null;
let monthlyChart = null;
let categoryChart = null;

// ─── Page Navigation ─────────────────────────────────────────────────────────

function showPage(name, el) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.getElementById('page-' + name).classList.add('active');
    if (el) el.classList.add('active');
    document.getElementById('pageTitle').textContent =
        name === 'dashboard' ? 'Dashboard' :
        name === 'transactions' ? 'Transactions' : 'AI Advisor';

    if (name === 'dashboard')    loadDashboard();
    if (name === 'transactions') loadTransactions();
    return false;
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('open');
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

async function loadDashboard() {
    try {
        const summary = await fetchJSON(`${API}/transactions/summary`);
        updateSummaryCards(summary);
        renderMonthlyChart(summary);
        renderCategoryChart(summary);
        await loadRecentTransactions();
    } catch (e) {
        console.error('Dashboard load error:', e);
    }
}

function updateSummaryCards(s) {
    document.getElementById('netBalance').textContent     = formatCurrency(s.netBalance);
    document.getElementById('totalIncome').textContent    = formatCurrency(s.totalIncome);
    document.getElementById('totalExpenses').textContent  = formatCurrency(s.totalExpenses);
    document.getElementById('savingsRate').textContent    = s.savingsRate + '%';
    document.getElementById('savingsRateLabel').textContent = `Savings Rate: ${s.savingsRate}%`;
}

function renderMonthlyChart(s) {
    const incomeMap   = buildMonthMap(s.monthlyIncome   || []);
    const expenseMap  = buildMonthMap(s.monthlyExpenses || []);
    const labels      = buildLastSixMonths();

    const incomeData  = labels.map(l => incomeMap[l]  || 0);
    const expenseData = labels.map(l => expenseMap[l] || 0);

    if (monthlyChart) monthlyChart.destroy();

    const ctx = document.getElementById('monthlyChart').getContext('2d');
    monthlyChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels,
            datasets: [
                { label: 'Income',   data: incomeData,  backgroundColor: '#10b98133', borderColor: '#10b981', borderWidth: 2, borderRadius: 6 },
                { label: 'Expenses', data: expenseData, backgroundColor: '#ef444433', borderColor: '#ef4444', borderWidth: 2, borderRadius: 6 }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'top', labels: { font: { size: 12 }, boxWidth: 12 } } },
            scales: {
                y: { beginAtZero: true, grid: { color: '#f1f5f9' }, ticks: { callback: v => '$' + v.toLocaleString() } },
                x: { grid: { display: false } }
            }
        }
    });
}

function renderCategoryChart(s) {
    const categories = s.expensesByCategory || {};
    const labels = Object.keys(categories);
    const data   = Object.values(categories).map(Number);

    if (categoryChart) categoryChart.destroy();

    const ctx = document.getElementById('categoryChart').getContext('2d');

    if (labels.length === 0) {
        categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: { labels: ['No Data'], datasets: [{ data: [1], backgroundColor: ['#e2e8f0'] }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
        });
        return;
    }

    const palette = ['#4f46e5','#10b981','#ef4444','#f59e0b','#3b82f6','#8b5cf6','#ec4899','#14b8a6','#f97316','#64748b'];
    const colors  = labels.map((_, i) => palette[i % palette.length]);

    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{ data, backgroundColor: colors, borderWidth: 2, borderColor: '#fff' }]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
                legend: { position: 'bottom', labels: { font: { size: 11 }, boxWidth: 10, padding: 8 } },
                tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${formatCurrency(ctx.raw)}` } }
            }
        }
    });
}

async function loadRecentTransactions() {
    const txs = await fetchJSON(`${API}/transactions/recent`);
    const el  = document.getElementById('recentTransactions');
    el.innerHTML = txs.length ? renderTable(txs, true) : '<div class="empty-state">No transactions yet. Add one to get started!</div>';
}

// ─── Transactions Page ────────────────────────────────────────────────────────

async function loadTransactions() {
    const typeFilter     = document.getElementById('filterType')?.value     || '';
    const categoryFilter = document.getElementById('filterCategory')?.value || '';

    let txs = await fetchJSON(`${API}/transactions`);

    if (typeFilter)     txs = txs.filter(t => t.type === typeFilter);
    if (categoryFilter) txs = txs.filter(t => t.category === categoryFilter);

    const el = document.getElementById('transactionsList');
    el.innerHTML = txs.length ? renderTable(txs, false) : '<div class="empty-state">No transactions found.</div>';

    populateCategoryFilter(txs);
}

function populateCategoryFilter(txs) {
    const sel = document.getElementById('filterCategory');
    if (!sel) return;
    const current = sel.value;
    const cats    = [...new Set(txs.map(t => t.category))].sort();
    sel.innerHTML = '<option value="">All Categories</option>' +
        cats.map(c => `<option value="${c}" ${c === current ? 'selected' : ''}>${c}</option>`).join('');
}

function renderTable(txs, compact) {
    return `<table class="tx-table">
        <thead>
            <tr>
                <th>Title</th>
                ${compact ? '' : '<th>Description</th>'}
                <th>Type</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Date</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody>
            ${txs.map(t => `
            <tr>
                <td><strong>${esc(t.title)}</strong></td>
                ${compact ? '' : `<td>${esc(t.description || '—')}</td>`}
                <td><span class="tx-type-badge ${t.type.toLowerCase()}">${t.type}</span></td>
                <td><span class="category-chip">${esc(t.category)}</span></td>
                <td class="tx-amount ${t.type.toLowerCase()}">${t.type === 'INCOME' ? '+' : '-'}${formatCurrency(t.amount)}</td>
                <td>${formatDate(t.date)}</td>
                <td>
                    <div class="tx-actions">
                        <button class="btn btn-ghost btn-sm" onclick="openEditModal(${t.id})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteTransaction(${t.id})">Delete</button>
                    </div>
                </td>
            </tr>`).join('')}
        </tbody>
    </table>`;
}

// ─── Modal ────────────────────────────────────────────────────────────────────

function openModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Add Transaction';
    document.getElementById('submitBtn').textContent  = 'Save Transaction';
    document.getElementById('transactionForm').reset();
    document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
    document.getElementById('txCategory').innerHTML = '<option value="">Select category</option>';
    document.getElementById('modalOverlay').classList.add('open');
}

async function openEditModal(id) {
    try {
        const tx = await fetchJSON(`${API}/transactions/${id}`);
        editingId = id;
        document.getElementById('modalTitle').textContent = 'Edit Transaction';
        document.getElementById('submitBtn').textContent  = 'Update Transaction';
        document.getElementById('txTitle').value       = tx.title;
        document.getElementById('txAmount').value      = tx.amount;
        document.getElementById('txType').value        = tx.type;
        document.getElementById('txDate').value        = tx.date;
        document.getElementById('txDescription').value = tx.description || '';
        updateCategories();
        setTimeout(() => { document.getElementById('txCategory').value = tx.category; }, 0);
        document.getElementById('modalOverlay').classList.add('open');
    } catch (e) {
        showToast('Failed to load transaction', 'error');
    }
}

function closeModal(e) {
    if (e && e.target !== document.getElementById('modalOverlay')) return;
    document.getElementById('modalOverlay').classList.remove('open');
}

function updateCategories() {
    const type = document.getElementById('txType').value;
    const cats = type === 'INCOME' ? INCOME_CATEGORIES : type === 'EXPENSE' ? EXPENSE_CATEGORIES : [];
    const sel  = document.getElementById('txCategory');
    sel.innerHTML = '<option value="">Select category</option>' +
        cats.map(c => `<option value="${c}">${c}</option>`).join('');
}

async function submitTransaction(e) {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Saving…';

    const payload = {
        title:       document.getElementById('txTitle').value.trim(),
        description: document.getElementById('txDescription').value.trim(),
        amount:      parseFloat(document.getElementById('txAmount').value),
        type:        document.getElementById('txType').value,
        category:    document.getElementById('txCategory').value,
        date:        document.getElementById('txDate').value
    };

    try {
        if (editingId) {
            await fetchJSON(`${API}/transactions/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
            showToast('Transaction updated!', 'success');
        } else {
            await fetchJSON(`${API}/transactions`, { method: 'POST', body: JSON.stringify(payload) });
            showToast('Transaction added!', 'success');
        }
        document.getElementById('modalOverlay').classList.remove('open');
        loadDashboard();
        if (document.getElementById('page-transactions').classList.contains('active')) loadTransactions();
    } catch (err) {
        showToast('Error saving transaction: ' + err.message, 'error');
    } finally {
        btn.disabled = false;
        btn.textContent = editingId ? 'Update Transaction' : 'Save Transaction';
    }
}

async function deleteTransaction(id) {
    if (!confirm('Delete this transaction?')) return;
    try {
        await fetchJSON(`${API}/transactions/${id}`, { method: 'DELETE' });
        showToast('Transaction deleted', 'success');
        loadDashboard();
        if (document.getElementById('page-transactions').classList.contains('active')) loadTransactions();
    } catch (e) {
        showToast('Delete failed', 'error');
    }
}

// ─── AI Chat ──────────────────────────────────────────────────────────────────

function handleChatKey(e) {
    if (e.key === 'Enter') sendChat();
}

async function sendChat() {
    const input  = document.getElementById('chatInput');
    const msg    = input.value.trim();
    if (!msg) return;

    input.value = '';
    appendMessage('user', msg);

    const thinkingId = appendThinking();
    const sendBtn    = document.querySelector('.send-btn');
    sendBtn.disabled = true;

    try {
        const res = await fetchJSON(`${API}/ai/chat`, {
            method: 'POST',
            body:   JSON.stringify({ message: msg })
        });
        removeThinking(thinkingId);
        appendMessage('assistant', res.reply);
    } catch (e) {
        removeThinking(thinkingId);
        appendMessage('assistant', 'Sorry, I could not connect to the AI service. Please check your API key configuration.');
    } finally {
        sendBtn.disabled = false;
    }
}

async function loadInsights() {
    const btn     = document.getElementById('insightsBtn');
    const content = document.getElementById('insightsContent');
    btn.disabled  = true;
    btn.innerHTML = '<span class="spinner" style="border-color:rgba(79,70,229,.3);border-top-color:#4f46e5"></span> Analyzing…';
    content.innerHTML = `<div class="ai-placeholder"><div class="thinking"><span class="dot-flashing"></span><span class="dot-flashing"></span><span class="dot-flashing"></span></div><p>Analyzing your finances…</p></div>`;

    try {
        const res = await fetchJSON(`${API}/ai/insights`);
        content.innerHTML = `<div style="white-space:pre-wrap">${esc(res.insights)}</div>`;
    } catch (e) {
        content.innerHTML = '<div class="ai-placeholder"><p>Could not load insights. Please check your API key configuration.</p></div>';
    } finally {
        btn.disabled = false;
        btn.textContent = 'Refresh Insights';
    }
}

function appendMessage(role, text) {
    const el = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `chat-message ${role}`;
    div.innerHTML = `<div class="chat-bubble">${esc(text)}</div>`;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
    return div.id;
}

function appendThinking() {
    const el  = document.getElementById('chatMessages');
    const div = document.createElement('div');
    const id  = 'thinking-' + Date.now();
    div.id = id;
    div.className = 'chat-message assistant';
    div.innerHTML = `<div class="chat-bubble"><div class="thinking"><span class="dot-flashing"></span><span class="dot-flashing"></span><span class="dot-flashing"></span></div></div>`;
    el.appendChild(div);
    el.scrollTop = el.scrollHeight;
    return id;
}

function removeThinking(id) {
    document.getElementById(id)?.remove();
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function fetchJSON(url, opts = {}) {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...opts.headers },
        ...opts
    });
    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Request failed' }));
        throw new Error(err.error || `HTTP ${res.status}`);
    }
    return res.json();
}

function formatCurrency(val) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(val || 0);
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    const [y, m, d] = dateStr.split('-');
    return `${MONTHS[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}

function esc(str) {
    return String(str || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className   = `toast show ${type}`;
    setTimeout(() => t.className = 'toast', 3000);
}

function buildMonthMap(list) {
    const map = {};
    list.forEach(m => { map[m.monthLabel] = parseFloat(m.total); });
    return map;
}

function buildLastSixMonths() {
    const now    = new Date();
    const labels = [];
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        labels.push(MONTHS[d.getMonth()] + ' ' + d.getFullYear());
    }
    return labels;
}

// ─── Init ─────────────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('txDate').value = new Date().toISOString().split('T')[0];
    loadDashboard();
});
