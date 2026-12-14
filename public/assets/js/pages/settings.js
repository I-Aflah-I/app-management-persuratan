function settingsView() {
    const settings = store.settings || {};
    const isAdmin = appRoot.dataset.userRole === 'admin';
    if (!isAdmin) {
        return `<div class="page-head">
            <div><p class="eyebrow">Preferensi aplikasi</p><h1>Pengaturan</h1><p class="lede">Identitas instansi dan halaman publik dikelola administrator.</p></div>
        </div>
        <div class="notice">${icon('shield')}<p>Anda masuk sebagai operator. Hubungi administrator instansi untuk mengubah pengaturan atau mengunggah logo.</p></div>
        <section class="panel access-panel">
            <h2 class="panel-title">Yang dapat diubah administrator</h2>
            <ul class="plain-list">
                <li>Nama, alamat, kontak, dan logo instansi.</li>
                <li>Status halaman publik serta apakah surat tertentu tampil di sana.</li>
                <li>Unduhan cadangan database dalam format SQL.</li>
            </ul>
        </section>`;
    }

    return `<div class="page-head">
        <div>
            <p class="eyebrow">Preferensi aplikasi</p>
            <h1>Pengaturan</h1>
            <p class="lede">Identitas instansi, logo, halaman publik, dan cadangan database.</p>
        </div>
        <div class="page-actions">
            <button class="btn btn-primary" type="button" id="saveSettingsButton" onclick="saveSettings()">Simpan perubahan</button>
        </div>
    </div>

    <section class="panel" aria-labelledby="identityTitle">
        <div class="panel-head">
            <div>
                <h2 class="panel-title" id="identityTitle">Identitas instansi</h2>
                <p class="panel-sub">Nama dan logo dipakai di sidebar, halaman masuk, serta halaman publik.</p>
            </div>
        </div>
        <div class="identity-grid">
            <div class="logo-bucket">
                <div class="logo-preview" id="logoPreview">
                    ${settings.logo_url ? `<img src="${esc(settings.logo_url)}" alt="Logo ${esc(settings.organization_name || 'instansi')}">` : `<span class="logo-placeholder">${icon('image')}<small>Belum ada logo</small></span>`}
                </div>
                <div class="logo-actions">
                    <label class="btn btn-sm file-label">
                        ${icon('upload')} ${settings.logo_url ? 'Ganti logo' : 'Unggah logo'}
                        <input class="sr-only" id="orgLogo" type="file" accept="image/jpeg,image/png,image/webp" onchange="uploadOrgLogo(event)">
                    </label>
                    ${settings.logo_url ? `<button class="btn btn-sm btn-danger" type="button" onclick="removeOrgLogo()">Hapus</button>` : ''}
                </div>
                <p class="hint">JPEG, PNG, atau WebP · maksimal 2 MB. Tersimpan di bucket logo instansi dan langsung dipakai di seluruh aplikasi.</p>
            </div>
            <div class="form-grid">
                <div class="field">
                    <label for="orgName">Nama instansi</label>
                    <input id="orgName" maxlength="180" value="${esc(settings.organization_name || 'Ruang Arsip')}" required>
                </div>
                <div class="field">
                    <label for="orgContact">Kontak</label>
                    <input id="orgContact" maxlength="255" placeholder="Email atau telepon resmi" value="${esc(settings.contact || '')}">
                </div>
                <div class="field full">
                    <label for="orgAddress">Alamat</label>
                    <textarea id="orgAddress" maxlength="5000" placeholder="Alamat instansi">${esc(settings.address || '')}</textarea>
                </div>
            </div>
        </div>
    </section>

    <section class="panel" aria-labelledby="publicTitle">
        <div class="panel-head">
            <div>
                <h2 class="panel-title" id="publicTitle">Halaman publik</h2>
                <p class="panel-sub">Pengunjung hanya melihat surat yang ditandai untuk publik.</p>
            </div>
        </div>
        <label class="switch-row" for="publicToggle">
            <input type="checkbox" id="publicToggle" ${settings.public_enabled ? 'checked' : ''}>
            <span class="switch-track" aria-hidden="true"></span>
            <span class="switch-copy"><strong>Aktifkan halaman publik</strong><small>Beranda, daftar surat, disposisi, detail, dan kontak.</small></span>
        </label>
        <p class="hint">Saat aktif, halaman publik tersedia di <a class="inline-link" href="${esc(appRoot.dataset.publicUrl || '/public')}" target="_blank" rel="noopener">${esc(appRoot.dataset.publicUrl || '/public')}</a>. Instruksi disposisi internal tidak pernah ditampilkan.</p>
    </section>

    <section class="panel" aria-labelledby="backupTitle">
        <div class="panel-head">
            <div>
                <h2 class="panel-title" id="backupTitle">Cadangan database</h2>
                <p class="panel-sub">Berkas SQL memuat struktur tabel dan seluruh data, termasuk akun dan hash kata sandi.</p>
            </div>
        </div>
        <div class="backup-row">
            <a class="btn" href="${esc(appRoot.dataset.backupUrl || '/admin/backup.sql')}">${icon('download')} Unduh backup .sql</a>
            <p class="hint">Simpan berkas di lokasi aman di luar server. Folder bucket logo tidak termasuk dalam berkas SQL.</p>
        </div>
    </section>`;
}

async function saveSettings() {
    const nameInput = document.getElementById('orgName');
    if (nameInput && !nameInput.reportValidity()) {
        nameInput.focus();
        return;
    }
    const button = document.getElementById('saveSettingsButton');
    const payload = {
        organization_name: nameInput.value.trim(),
        address: document.getElementById('orgAddress').value.trim(),
        contact: document.getElementById('orgContact').value.trim(),
        public_enabled: document.getElementById('publicToggle').checked
    };
    try {
        if (button) { button.disabled = true; button.textContent = 'Menyimpan…'; }
        store.settings = await apiRequest('settings', 'PUT', payload);
        syncBrand();
        render();
        toast('Pengaturan instansi disimpan.');
    } catch (error) {
        toast(error.message);
    } finally {
        if (button) { button.disabled = false; button.textContent = 'Simpan perubahan'; }
    }
}

async function uploadOrgLogo(event) {
    const input = event.currentTarget;
    const file = input.files[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
        toast('Logo harus berupa gambar JPEG, PNG, atau WebP.');
        input.value = '';
        return;
    }
    if (file.size > 2 * 1024 * 1024) {
        toast('Ukuran logo maksimal 2 MB.');
        input.value = '';
        return;
    }
    const form = new FormData();
    form.append('logo', file);
    try {
        const response = await fetch(`${API_BASE}/settings/logo`, {
            method: 'POST',
            headers: { Accept: 'application/json', [CSRF_HEADER]: csrfToken },
            body: form
        });
        const payload = await response.json().catch(() => ({}));
        await refreshCsrf();
        if (!response.ok) throw new Error(payload.error || 'Logo gagal diunggah.');
        store.settings = payload;
        syncBrand();
        render();
        toast('Logo instansi diperbarui di seluruh aplikasi.');
        input.value = '';
    } catch (error) {
        toast(error.message);
        input.value = '';
    }
}

async function removeOrgLogo() {
    if (!confirm('Hapus logo instansi? Sidebar dan halaman publik akan kembali memakai lambang bawaan.')) return;
    try {
        store.settings = await apiRequest('settings/logo', 'DELETE', {});
        syncBrand();
        render();
        toast('Logo instansi dihapus.');
    } catch (error) {
        toast(error.message);
    }
}
