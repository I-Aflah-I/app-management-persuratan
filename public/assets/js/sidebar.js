function guideDismissalKey() {
    return `ruang-arsip:help-card-dismissed:${appRoot.dataset.userId || 'guest'}`;
}

function initSidebarControls() {
    let dismissed = false;
    try { dismissed = localStorage.getItem(guideDismissalKey()) === 'true'; } catch (error) { /* storage may be blocked */ }
    const helpCard = document.getElementById('helpCard');
    const helpRestore = document.getElementById('helpRestore');
    if (helpCard) helpCard.hidden = dismissed;
    if (helpRestore) helpRestore.hidden = !dismissed;

    const guide = document.getElementById('featureGuideDialog');
    guide?.addEventListener('close', () => {
        if (document.getElementById('guideRememberDismissal').checked) dismissHelpCard();
    });

    document.addEventListener('pointerdown', event => {
        const accountActions = document.getElementById('accountActions');
        if (accountActions && !accountActions.contains(event.target)) closeAccountMenu();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !document.getElementById('accountMenu').hidden) closeAccountMenu(true);
    });
}

function toggleAccountMenu() {
    const menu = document.getElementById('accountMenu');
    const toggle = document.getElementById('accountMenuToggle');
    const opening = menu.hidden;
    menu.hidden = !opening;
    toggle.setAttribute('aria-expanded', String(opening));
    if (opening) menu.querySelector('button')?.focus();
}

function closeAccountMenu(restoreFocus = false) {
    const menu = document.getElementById('accountMenu');
    const toggle = document.getElementById('accountMenuToggle');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    if (restoreFocus) toggle.focus();
}

function navigateFromAccountMenu(page) {
    closeAccountMenu();
    navigate(page);
}

function dismissHelpCard() {
    try { localStorage.setItem(guideDismissalKey(), 'true'); } catch (error) { /* ignore */ }
    document.getElementById('helpCard').hidden = true;
    document.getElementById('helpRestore').hidden = false;
}

function restoreHelpCard() {
    try { localStorage.removeItem(guideDismissalKey()); } catch (error) { /* ignore */ }
    document.getElementById('helpCard').hidden = false;
    document.getElementById('helpRestore').hidden = true;
}

function openFeatureGuide() {
    const isAdmin = appRoot.dataset.userRole === 'admin';
    const body = document.getElementById('featureGuideBody');
    const dialog = document.getElementById('featureGuideDialog');
    document.getElementById('guideRememberDismissal').checked = false;
    document.getElementById('featureGuideTitle').textContent = isAdmin ? 'Panduan administrator' : 'Panduan operator';
    body.innerHTML = `<div class="guide-intro">
            <p>${isAdmin ? 'Kelola pencatatan surat sekaligus identitas instansi dari menu yang tersedia.' : 'Gunakan menu kerja untuk mencatat surat, memantau disposisi, dan melihat rekap.'}</p>
            <span class="guide-role">Peran: ${isAdmin ? 'Administrator' : 'Operator'}</span>
        </div>
        <section class="guide-section">
            <h3>Alur kerja harian</h3>
            <ul class="guide-feature-list">
                <li><strong>Ringkasan</strong><span>Statistik surat dan disposisi aktif pada tahun kerja yang dipilih.</span></li>
                <li><strong>Surat masuk</strong><span>Catat surat diterima, tentukan bidang tujuan, lalu tandai bila boleh tampil di publik.</span></li>
                <li><strong>Surat keluar</strong><span>Catat surat yang dikirim beserta pembuat dan klasifikasinya.</span></li>
                <li><strong>Disposisi</strong><span>Tetapkan tujuan, instruksi, tenggat, dan status tindak lanjut surat masuk.</span></li>
                <li><strong>Rekap &amp; laporan</strong><span>Pilih rentang tanggal, tinjau rekap, lalu unduh CSV.</span></li>
            </ul>
        </section>
        <section class="guide-section guide-admin-section">
            <h3>Fitur administrator</h3>
            <p>${isAdmin ? 'Fitur berikut tersedia untuk peran administrator.' : 'Fitur berikut hanya dapat dikelola administrator, namun hasilnya terlihat pada formulir surat.'}</p>
            <ul class="guide-feature-list">
                <li><strong>Pengaturan</strong><span>Ubah nama, alamat, kontak, logo instansi, status halaman publik, dan unduh cadangan database.</span></li>
                <li><strong>Logo instansi</strong><span>Logo yang diunggah langsung dipakai di sidebar, halaman masuk, dan halaman publik.</span></li>
                <li><strong>Bidang tujuan &amp; referensi</strong><span>Atur pilihan yang muncul pada formulir surat.</span></li>
                <li><strong>Manajemen akun</strong><span>Buat akun, ubah peran, reset kata sandi, atau nonaktifkan akses.</span></li>
            </ul>
        </section>`;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('.feature-guide-close')?.focus();
}

function closeFeatureGuide() {
    const dialog = document.getElementById('featureGuideDialog');
    if (dialog.open) dialog.close();
}
