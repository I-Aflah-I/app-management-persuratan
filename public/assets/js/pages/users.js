let managedUsers = [];

function usersView() {
    if (appRoot.dataset.userRole !== 'admin') {
        return `<div class="page-head"><div><p class="eyebrow">Akses terbatas</p><h1>Manajemen akun</h1></div></div><div class="notice">${icon('shield')}<p>Halaman ini hanya tersedia untuk administrator.</p></div>`;
    }
    setTimeout(loadUsers, 0);
    return `<div class="page-head">
        <div>
            <p class="eyebrow">Akses aplikasi</p>
            <h1>Manajemen akun</h1>
            <p class="lede">Tambah pengguna, ubah peran, reset kata sandi, atau nonaktifkan akun.</p>
        </div>
        <div class="page-actions">
            <button class="btn btn-primary" type="button" onclick="openUserForm()">${icon('plus')} Tambah akun</button>
        </div>
    </div>

    <section class="panel table-panel" aria-labelledby="usersTitle">
        <div class="table-toolbar">
            <div>
                <h2 class="panel-title" id="usersTitle">Akun terdaftar</h2>
                <p class="panel-sub" id="usersCount">Memuat akun…</p>
            </div>
        </div>
        <div class="table-wrap" id="usersTable"><div class="empty-state"><strong>Memuat daftar akun</strong><span>Sebentar lagi data akun akan tampil.</span></div></div>
    </section>`;
}

async function loadUsers() {
    if (currentPage !== 'users' || appRoot.dataset.userRole !== 'admin') return;
    try {
        managedUsers = await apiRequest('users');
        const host = document.getElementById('usersTable');
        const count = document.getElementById('usersCount');
        if (!host || !count) return;
        count.textContent = `${managedUsers.length} akun terdaftar`;
        host.innerHTML = managedUsers.length ? `<table>
            <caption class="sr-only">Akun pengguna aplikasi</caption>
            <thead><tr><th scope="col">Nama</th><th scope="col">Username</th><th scope="col">Peran</th><th scope="col">Status</th><th scope="col">Login terakhir</th><th scope="col"><span class="sr-only">Aksi</span></th></tr></thead>
            <tbody>${managedUsers.map(user => `<tr>
                <td><div class="person"><span class="avatar avatar-sm" aria-hidden="true">${esc(initials(user.full_name))}</span><span class="person-copy"><strong>${esc(user.full_name)}</strong>${Number(user.id) === Number(appRoot.dataset.userId) ? '<small>Akun Anda</small>' : ''}</span></div></td>
                <td class="cell-code">${esc(user.username)}</td>
                <td><span class="tag">${user.role === 'admin' ? 'Administrator' : 'Operator'}</span></td>
                <td><span class="status ${Number(user.is_active) ? 'is-done' : 'is-wait'}">${Number(user.is_active) ? 'Aktif' : 'Nonaktif'}</span></td>
                <td>${user.last_login_at ? `<time datetime="${esc(String(user.last_login_at).slice(0, 10))}">${esc(formatDate(String(user.last_login_at).slice(0, 10)))}</time>` : 'Belum pernah'}</td>
                <td><div class="row-actions">
                    <button class="row-action" type="button" onclick="openUserForm(${Number(user.id)})">Ubah</button>
                    ${Number(user.id) !== Number(appRoot.dataset.userId) ? `<button class="row-action ${Number(user.is_active) ? 'is-danger' : ''}" type="button" onclick="toggleUser(${Number(user.id)})">${Number(user.is_active) ? 'Nonaktifkan' : 'Aktifkan'}</button>` : ''}
                </div></td>
            </tr>`).join('')}</tbody>
        </table>` : `<div class="empty-state"><strong>Belum ada akun</strong><span>Tambahkan akun operator atau administrator pertama.</span></div>`;
    } catch (error) {
        const host = document.getElementById('usersTable');
        if (host) host.innerHTML = `<div class="empty-state"><strong>Daftar akun gagal dimuat</strong><span>${esc(error.message)}</span></div>`;
    }
}

function openUserForm(id = null) {
    const user = id ? managedUsers.find(item => Number(item.id) === Number(id)) : null;
    if (id && !user) return;
    const editing = Boolean(user);
    const form = `<div class="form-grid">
        <div class="field"><label for="userFullName">Nama lengkap</label><input id="userFullName" name="full_name" value="${esc(user?.full_name || '')}" maxlength="160" required></div>
        <div class="field"><label for="userName">Username</label><input id="userName" name="username" value="${esc(user?.username || '')}" maxlength="80" pattern="[A-Za-z0-9._-]{3,80}" required><span class="hint">Huruf, angka, titik, garis bawah, atau tanda hubung.</span></div>
        <div class="field"><label for="userRole">Peran</label><select id="userRole" name="role"><option value="operator" ${user?.role === 'operator' ? 'selected' : ''}>Operator</option><option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Administrator</option></select></div>
        <div class="field"><label for="userPassword">${editing ? 'Kata sandi baru (opsional)' : 'Kata sandi awal'}</label><input id="userPassword" name="password" type="password" minlength="14" maxlength="72" autocomplete="new-password" ${editing ? '' : 'required'}><span class="hint">14–72 byte.</span></div>
        ${editing ? `<label class="check-field field full"><input name="is_active" type="checkbox" ${Number(user.is_active) ? 'checked' : ''}> Akun aktif dan dapat masuk</label>` : ''}
    </div>`;
    openModal(`${editing ? 'Ubah' : 'Tambah'} akun`, form);
    document.getElementById('submitRecord').textContent = editing ? 'Simpan perubahan' : 'Buat akun';
    const recordForm = document.getElementById('recordForm');
    recordForm.dataset.kind = 'user';
    recordForm.dataset.userId = editing ? String(user.id) : '';
}

async function saveUserForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    const id = form.dataset.userId;
    data.is_active = form.querySelector('[name="is_active"]')?.checked ?? true;
    try {
        await apiRequest(id ? `users/${encodeURIComponent(id)}` : 'users', id ? 'PUT' : 'POST', data);
        closeModal();
        await loadUsers();
        toast(id ? 'Akun diperbarui.' : 'Akun dibuat.');
    } catch (error) {
        toast(error.message);
    }
}

async function toggleUser(id) {
    const user = managedUsers.find(item => Number(item.id) === Number(id));
    if (!user) return;
    const action = Number(user.is_active) ? 'menonaktifkan' : 'mengaktifkan';
    if (!confirm(`Yakin ${action} akun ${user.full_name}?`)) return;
    try {
        await apiRequest(`users/${encodeURIComponent(id)}`, 'PUT', {
            username: user.username,
            full_name: user.full_name,
            role: user.role,
            is_active: !Number(user.is_active),
            password: ''
        });
        await loadUsers();
        toast(Number(user.is_active) ? 'Akun dinonaktifkan.' : 'Akun diaktifkan.');
    } catch (error) {
        toast(error.message);
    }
}
