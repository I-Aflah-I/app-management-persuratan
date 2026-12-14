function dispositionView() {
    const rows = store.dispositions;
    const count = status => rows.filter(d => d.status === status).length;
    return `<div class="page-head">
        <div>
            <p class="eyebrow">Tindak lanjut surat masuk</p>
            <h1>Disposisi</h1>
            <p class="lede">Pantau instruksi, penerima, dan tenggat tindak lanjut dari setiap surat masuk.</p>
        </div>
        <div class="page-actions">
            <button class="btn btn-primary" type="button" onclick="openForm('disposition')">${icon('plus')} Catat disposisi</button>
        </div>
    </div>

    <div class="summary-row">
        <div class="summary-item"><span>Menunggu</span><strong>${count('Menunggu')}</strong></div>
        <div class="summary-item"><span>Dalam proses</span><strong>${count('Dalam proses')}</strong></div>
        <div class="summary-item"><span>Selesai</span><strong>${count('Selesai')}</strong></div>
    </div>

    <section class="panel table-panel" aria-labelledby="dispTitle">
        <div class="table-toolbar">
            <div class="table-toolbar-title">
                <h2 class="panel-title" id="dispTitle">Riwayat disposisi</h2>
                <p class="panel-sub">${rows.length} instruksi tercatat</p>
            </div>
            <div class="segmented" role="group" aria-label="Filter berdasarkan status disposisi">
                <button type="button" class="is-active" aria-pressed="true" onclick="filterDisposition('', this)">Semua</button>
                <button type="button" aria-pressed="false" onclick="filterDisposition('Menunggu', this)">Menunggu</button>
                <button type="button" aria-pressed="false" onclick="filterDisposition('Dalam proses', this)">Dalam proses</button>
                <button type="button" aria-pressed="false" onclick="filterDisposition('Selesai', this)">Selesai</button>
            </div>
        </div>
        <div class="table-wrap" id="dispTable">${dispTable(rows)}</div>
    </section>`;
}

function dispTable(rows) {
    if (!rows.length) {
        return `<div class="empty-state"><strong>Belum ada disposisi</strong><span>Catat disposisi dari halaman detail surat masuk atau tombol di atas.</span><button class="btn btn-primary btn-sm" type="button" onclick="openForm('disposition')">${icon('plus')} Catat disposisi</button></div>`;
    }
    return `<table>
        <caption class="sr-only">Riwayat disposisi surat masuk</caption>
        <thead><tr><th scope="col">Surat terkait</th><th scope="col">Tujuan</th><th scope="col">Instruksi</th><th scope="col">Tanggal</th><th scope="col">Batas waktu</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Aksi</span></th></tr></thead>
        <tbody>${rows.map(d => {
            const r = store.incoming.find(x => x.id === d.letterId) || {};
            return `<tr>
                <td><strong class="cell-strong">${esc(r.agenda || d.letterId)}</strong><small class="cell-subline">${esc(r.subject || 'Surat tidak ditemukan')}</small></td>
                <td>${esc(d.target)}</td>
                <td><span class="cell-instruction">${esc(d.instruction)}</span></td>
                <td><time datetime="${esc(d.date)}">${esc(formatDate(d.date))}</time></td>
                <td><time datetime="${esc(d.deadline)}">${esc(formatDate(d.deadline))}</time></td>
                <td><select class="select select-sm" aria-label="Status disposisi untuk ${esc(r.agenda || d.letterId)}" onchange="setDispositionStatus(${jsString(d.id)},this.value)">
                    ${['Menunggu', 'Dalam proses', 'Selesai'].map(s => `<option ${d.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                </select></td>
                <td><button class="row-action" type="button" onclick="openDetail(${jsString(d.letterId)},'incoming')">Lihat surat</button></td>
            </tr>`;
        }).join('')}</tbody>
    </table>`;
}

function filterDisposition(status = '', button = null) {
    if (button) {
        document.querySelectorAll('.segmented button').forEach(item => {
            const active = item === button;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-pressed', String(active));
        });
    }
    const host = document.getElementById('dispTable');
    if (host) host.innerHTML = dispTable(store.dispositions.filter(d => !status || d.status === status));
}

async function setDispositionStatus(id, status) {
    try {
        await apiRequest(`dispositions/${encodeURIComponent(id)}`, 'PUT', { status });
        await loadState();
        render();
        toast('Status disposisi diperbarui.');
    } catch (error) {
        toast(error.message);
    }
}
