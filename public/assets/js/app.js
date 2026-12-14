const appRoot = document.getElementById('appRoot');
const API_BASE = appRoot.dataset.apiBase;
const PAGE_ROUTES = JSON.parse(appRoot.dataset.pageRoutes);
const CSRF_HEADER = appRoot.dataset.csrfHeader;
let csrfToken = appRoot.dataset.csrfToken;

const icons = {
    archive: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 5h16v4H4zM5 9v10h14V9M9 13h6"/><path d="M9 3h6"/></svg>',
    dashboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="11" width="7" height="10" rx="1.5"/><rect x="3" y="14" width="8" height="7" rx="1.5"/></svg>',
    inbox: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 4h16v16H4z"/><path d="M4 13h4l2 3h4l2-3h4"/><path d="M12 4v7m-3-3 3 3 3-3"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4 18-7Z"/></svg>',
    route: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v4a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v0M18 17v-4a3 3 0 0 0-3-3H9a3 3 0 0 1-3-3"/></svg>',
    report: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 19V5m0 14h17M8 15l4-5 3 2 5-7"/><path d="M17 5h3v3"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.7Z" transform="translate(-1 -1)"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1H3Zm13-9a3 3 0 1 0-1-5.8M18 14a5 5 0 0 1 3 4.6v1h-3"/></svg>',
    departments: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 19h14"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>',
    edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m4 16-.8 4.8L8 20l10.6-10.6a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0Z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 21V9m-5 5 5-5 5 5M5 4h14"/></svg>',
    image: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-2 4 4"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6l-7-3Z"/><path d="m9 12 2 2 4-4"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 4h7l9 9-7 7-9-9V4Z"/><circle cx="8" cy="8" r="1.3"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h8l4 4v14H6V3Z"/><path d="M14 3v5h5M9 12h6M9 16h6"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>'
};

const navItems = [
    ['dashboard', 'Ringkasan', 'dashboard'],
    ['incoming', 'Surat masuk', 'inbox'],
    ['outgoing', 'Surat keluar', 'send'],
    ['dispositions', 'Disposisi', 'route'],
    ['reports', 'Rekap & laporan', 'report'],
    ['settings', 'Pengaturan', 'settings']
];
const adminNavItems = [
    ['destination-fields', 'Bidang tujuan', 'departments'],
    ['references', 'Data referensi', 'tag'],
    ['users', 'Manajemen akun', 'users']
];

const emptyReferences = {
    'Penerima surat': [],
    'Pembuat surat': [],
    'Bidang tujuan': [],
    'Jenis surat': [],
    'Klasifikasi surat': []
};

let store = { incoming: [], outgoing: [], dispositions: [], references: emptyReferences, settings: null };
let currentPage = appRoot.dataset.currentPage || 'dashboard';
let editingId = null;
let editingReference = null;
let detailRecord = null;

function esc(value = '') {
    return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function jsString(value) {
    return esc(JSON.stringify(String(value)));
}
function icon(name) {
    return icons[name] || '';
}
function initials(name) {
    return String(name || 'AD').trim().split(/\s+/).slice(0, 2).map(part => part[0] || '').join('').toUpperCase() || 'AD';
}
function formatDate(date) {
    if (!date) return '—';
    return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date + 'T00:00:00'));
}
function todayIso() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
}
function formatLongDate(date = new Date()) {
    return new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(date);
}
function statusClass(status) {
    return status === 'Selesai' ? 'is-done' : status === 'Dalam proses' ? 'is-progress' : 'is-wait';
}
function statusClassLegacy(status) {
    return status === 'Selesai' ? 'pill-done' : status === 'Dalam proses' ? 'pill-progress' : 'pill-pending';
}
function associateLabels(root) {
    root.querySelectorAll('.field').forEach((field, index) => {
        const label = field.querySelector('label');
        const control = field.querySelector('input:not([type="checkbox"]):not([type="hidden"]),select,textarea');
        if (label && control && !control.id) {
            control.id = `field-${root.id || 'form'}-${index}`;
            label.htmlFor = control.id;
        }
    });
}
function activeYear() {
    return Number(document.getElementById('yearSelect').value) || new Date().getFullYear();
}
function yearsForStore() {
    return [...new Set([
        new Date().getFullYear(),
        ...store.incoming.map(r => Number(String(r.received || '').slice(0, 4))),
        ...store.outgoing.map(r => Number(String(r.date || '').slice(0, 4)))
    ].filter(Boolean))].sort((a, b) => b - a);
}
function updateYearSelect() {
    const select = document.getElementById('yearSelect');
    if (!select) return;
    const selected = Number(select.value) || Number(appRoot.dataset.workYear) || new Date().getFullYear();
    const years = yearsForStore();
    select.innerHTML = years.map(y => `<option value="${y}">${y}</option>`).join('');
    select.value = years.includes(selected) ? String(selected) : String(years[0]);
}
async function refreshCsrf() {
    try {
        const response = await fetch(`${API_BASE}/csrf`, { headers: { Accept: 'application/json' } });
        if (response.ok) csrfToken = (await response.json()).token || csrfToken;
    } catch (error) {
        // The next write will surface an expired session as a readable error.
    }
}
async function apiRequest(path, method = 'GET', data = null) {
    const options = { method, headers: { Accept: 'application/json' } };
    if (method !== 'GET') options.headers[CSRF_HEADER] = csrfToken;
    if (data !== null) {
        options.headers['Content-Type'] = 'application/json';
        options.body = JSON.stringify(data);
    }
    const response = await fetch(`${API_BASE}/${path}`, options);
    let payload = null;
    if (response.status !== 204) {
        const type = response.headers.get('content-type') || '';
        payload = type.includes('application/json') ? await response.json() : null;
    }
    if (method !== 'GET') await refreshCsrf();
    if (!response.ok) throw new Error(payload?.error || 'Permintaan gagal. Coba lagi.');
    if (response.status !== 204 && payload === null) throw new Error('Respons server tidak dikenali. Muat ulang halaman lalu coba lagi.');
    return payload;
}
async function loadState() {
    const payload = await apiRequest('state');
    store = {
        ...payload,
        references: { ...emptyReferences, ...(payload.references || {}) }
    };
}
function currentOrgName() {
    return (store.settings?.organization_name || appRoot.dataset.orgName || 'Ruang Arsip').trim();
}
function syncBrand() {
    const name = currentOrgName();
    const logoUrl = store.settings ? (store.settings.logo_url || '') : (appRoot.dataset.logoUrl || '');
    const logoHost = document.getElementById('brandLogo');
    const nameHost = document.getElementById('brandName');
    if (logoHost) logoHost.innerHTML = logoUrl ? `<img src="${esc(logoUrl)}" alt="">` : icons.archive;
    if (nameHost) nameHost.textContent = name;
    appRoot.dataset.orgName = name;
    appRoot.dataset.logoUrl = logoUrl;
}
function navMarkup(items) {
    return items.map(([id, label, ico]) => {
        const count = id === 'dispositions'
            ? `<span class="nav-count" aria-label="${store.dispositions.filter(d => d.status !== 'Selesai').length} disposisi aktif">${store.dispositions.filter(d => d.status !== 'Selesai').length}</span>`
            : '';
        return `<a href="${esc(PAGE_ROUTES[id])}" class="nav-link" data-page="${id}">${icon(ico)}<span>${esc(label)}</span>${count}</a>`;
    }).join('');
}
function refreshNav() {
    const mainNav = document.getElementById('mainNav');
    const adminNav = document.getElementById('adminNav');
    const adminLabel = document.getElementById('adminNavLabel');
    if (!mainNav || !adminNav) return;
    mainNav.innerHTML = navMarkup(navItems);
    const isAdmin = appRoot.dataset.userRole === 'admin';
    adminNav.innerHTML = isAdmin ? navMarkup(adminNavItems) : '';
    if (adminLabel) adminLabel.hidden = !isAdmin;
}
function setActiveNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
        const active = link.dataset.page === currentPage;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });
}
async function changeWorkYear() {
    const select = document.getElementById('yearSelect');
    const year = activeYear();
    const previous = Number(appRoot.dataset.workYear) || new Date().getFullYear();
    try {
        await apiRequest('work-year', 'POST', { work_year: year });
        appRoot.dataset.workYear = String(year);
        render();
    } catch (error) {
        select.value = String(previous);
        toast(error.message);
    }
}
function pageFromLocation() {
    const currentPath = new URL(location.href).pathname.replace(/\/+$/, '');
    return Object.keys(PAGE_ROUTES).find(page => new URL(PAGE_ROUTES[page], location.href).pathname.replace(/\/+$/, '') === currentPath) || 'dashboard';
}
function navigate(page, target = PAGE_ROUTES[page]) {
    const allowed = [...navItems, ...adminNavItems].some(item => item[0] === page);
    if (!allowed || !target) return;
    currentPage = page;
    const targetUrl = new URL(target, location.href);
    if (targetUrl.href !== location.href) history.pushState({ page }, '', targetUrl);
    toggleSidebar(false);
    render();
}
function toggleSidebar(force) {
    const sidebar = document.getElementById('sidebar');
    const scrim = document.getElementById('sidebarScrim');
    if (!sidebar) return;
    const open = typeof force === 'boolean' ? force : !sidebar.classList.contains('open');
    sidebar.classList.toggle('open', open);
    document.getElementById('menuToggle')?.setAttribute('aria-expanded', String(open));
    if (scrim) {
        scrim.hidden = !open;
        scrim.tabIndex = open ? 0 : -1;
    }
    document.body.classList.toggle('nav-open', open);
}
function render() {
    if (![...navItems, ...adminNavItems].some(item => item[0] === currentPage)) currentPage = 'dashboard';
    setActiveNav();
    const title = [...navItems, ...adminNavItems].find(item => item[0] === currentPage)?.[1] || 'Ringkasan';
    document.getElementById('crumbTitle').textContent = title;
    document.getElementById('accountMenuToggle')?.classList.toggle('is-current', currentPage === 'settings');
    const host = document.getElementById('content');
    if (currentPage === 'dashboard') host.innerHTML = dashboardView();
    else if (currentPage === 'incoming' || currentPage === 'outgoing') host.innerHTML = listView(currentPage);
    else if (currentPage === 'dispositions') host.innerHTML = dispositionView();
    else if (currentPage === 'reports') { host.innerHTML = reportView(); renderReport(); }
    else if (currentPage === 'references') host.innerHTML = referenceView();
    else if (currentPage === 'destination-fields') host.innerHTML = destinationFieldsView();
    else if (currentPage === 'users') host.innerHTML = usersView();
    else host.innerHTML = settingsView();
    associateLabels(host);
    syncBrand();
    document.title = `${title} · ${currentOrgName()}`;
    host.setAttribute('aria-busy', 'false');
}
async function init() {
    toggleSidebar(false);
    const initialYear = Number(appRoot.dataset.workYear) || new Date().getFullYear();
    const yearSelect = document.getElementById('yearSelect');
    yearSelect.innerHTML = `<option value="${initialYear}">${initialYear}</option>`;
    yearSelect.addEventListener('change', changeWorkYear);
    document.getElementById('recordForm').addEventListener('submit', saveForm);

    const navHandler = event => {
        const link = event.target.closest('a[data-page]');
        if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        navigate(link.dataset.page, link.href);
    };
    document.getElementById('mainNav').addEventListener('click', navHandler);
    document.getElementById('adminNav').addEventListener('click', navHandler);

    document.getElementById('sidebarScrim')?.addEventListener('click', () => toggleSidebar(false));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') toggleSidebar(false);
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', event => {
        if (event.matches) toggleSidebar(false);
    });

    try {
        await loadState();
    } catch (error) {
        toast(error.message);
    }
    updateYearSelect();
    refreshNav();
    syncBrand();
    initSidebarControls();
    render();

    window.addEventListener('popstate', () => {
        currentPage = pageFromLocation();
        toggleSidebar(false);
        closeAccountMenu();
        render();
    });
}
