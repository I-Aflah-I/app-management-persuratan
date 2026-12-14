function listView(kind) {
    const incoming = kind === 'incoming';
    const allRows = incoming ? store.incoming : store.outgoing;
    const year = activeYear();
    const yearOf = r => String(incoming ? r.received : r.date).slice(0, 4);
    const rows = allRows.filter(r => yearOf(r) === String(year));
    const title = incoming ? 'Surat masuk' : 'Surat keluar';
    const description = incoming
        ? 'Kelola surat yang diterima, tandai bidang tujuan, lalu teruskan melalui disposisi.'
        : 'Kelola surat yang diterbitkan instansi dan telusuri kembali riwayatnya.';
    const types = [...new Set(allRows.map(r => r.type).filter(Boolean))].sort();
    const otherYears = [...new Set(allRows.map(yearOf))].filter(y => y !== String(year)).sort().reverse();

    return `<div class="page-head">
        <div>
            <p class="eyebrow">Arsip surat · ${year}</p>
            <h1>${title}</h1>
            <p class="lede">${description}</p>
        </div>
        <div class="page-actions">
            <button class="btn btn-primary" type="button" onclick="openForm('${kind}')">${icon('plus')} Tambah ${incoming ? 'surat masuk' : 'surat keluar'}</button>
        </div>
    </div>

    <div class="notice">
        ${icon('shield')}
        <p>${incoming
            ? 'Nomor agenda dibuat otomatis dan berurutan untuk tahun kerja yang dipilih. Surat yang ditandai publik akan tampil di halaman publik.'
            : 'Nomor surat diisi manual oleh staf. Surat yang ditandai publik akan tampil di halaman publik.'}</p>
    </div>

    <section class="panel table-panel" aria-labelledby="listTitle">
        <div class="table-toolbar">
            <div class="table-toolbar-title">
                <h2 class="panel-title" id="listTitle">Daftar ${title.toLowerCase()}</h2>
                <p class="panel-sub" id="resultCount" aria-live="polite">${rows.length} surat tercatat</p>
            </div>
            <div class="filters">
                <div class="search-box">
                    ${icon('search')}
                    <input id="searchInput" type="search" aria-label="Cari surat" placeholder="Cari nomor, perihal, ${incoming ? 'pengirim' : 'tujuan'}…" oninput="filterList('${kind}')">
                </div>
                <select class="select" id="typeFilter" aria-label="Filter berdasarkan jenis surat" onchange="filterList('${kind}')">
                    <option value="">Semua jenis</option>
                    ${types.map(t => `<option>${esc(t)}</option>`).join('')}
                </select>
                <select class="select" id="yearFilter" aria-label="Filter berdasarkan tahun" onchange="filterList('${kind}')">
                    <option value="${year}" selected>Tahun ${year}</option>
                    <option value="">Semua tahun</option>
                    ${otherYears.map(y => `<option>${y}</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="table-wrap" id="listTable">${letterTable(rows, kind)}</div>
    </section>`;
}

function letterTable(rows, kind) {
    const incoming = kind === 'incoming';
    if (!rows.length) {
        return `<div class="empty-state">
            <strong>Belum ada surat pada tampilan ini</strong>
            <span>Ubah filter tahun atau mulai catat surat pertama.</span>
            <button class="btn btn-primary btn-sm" type="button" onclick="openForm('${kind}')">${icon('plus')} Tambah surat</button>
        </div>`;
    }
    return `<table>
        <caption class="sr-only">Daftar ${incoming ? 'surat masuk' : 'surat keluar'} ${incoming ? 'berdasarkan tanggal diterima' : 'berdasarkan tanggal surat'}</caption>
        <thead><tr>
            <th scope="col">${incoming ? 'Nomor agenda' : 'Nomor surat'}</th>
            <th scope="col">Perihal</th>
            <th scope="col">${incoming ? 'Pengirim' : 'Tujuan'}</th>
            <th scope="col">${incoming ? 'Diterima' : 'Tanggal'}</th>
            <th scope="col">Jenis</th>
            <th scope="col">Publik</th>
            <th scope="col"><span class="sr-only">Aksi</span></th>
        </tr></thead>
        <tbody>${rows.map(r => `<tr>
            <td class="cell-number">${esc(r.agenda || r.number)}</td>
            <td><button class="subject-button" type="button" onclick="openDetail(${jsString(r.id)},'${kind}')">${esc(r.subject)}</button></td>
            <td>${esc(r.sender || r.recipient)}</td>
            <td><time datetime="${esc(incoming ? r.received : r.date)}">${esc(formatDate(incoming ? r.received : r.date))}</time></td>
            <td><span class="tag">${esc(r.type)}</span></td>
            <td>${r.public ? '<span class="visibility is-public">Tampil</span>' : '<span class="visibility">Internal</span>'}</td>
            <td><div class="row-actions">
                <button class="row-action" type="button" onclick="openDetail(${jsString(r.id)},'${kind}')">Detail</button>
                <button class="row-action" type="button" onclick="editRecord(${jsString(r.id)},'${kind}')">Ubah</button>
                <button class="row-action is-danger" type="button" onclick="deleteRecord(${jsString(r.id)},'${kind}')">Hapus</button>
            </div></td>
        </tr>`).join('')}</tbody>
    </table>`;
}

function filterList(kind) {
    const incoming = kind === 'incoming';
    const q = (document.getElementById('searchInput')?.value || '').toLowerCase();
    const type = document.getElementById('typeFilter')?.value || '';
    const year = document.getElementById('yearFilter')?.value || '';
    const rows = (incoming ? store.incoming : store.outgoing).filter(r => {
        const text = Object.values(r).join(' ').toLowerCase();
        const recordYear = String(incoming ? r.received : r.date).slice(0, 4);
        return text.includes(q) && (!type || r.type === type) && (!year || recordYear === year);
    });
    const host = document.getElementById('listTable');
    if (host) host.innerHTML = letterTable(rows, kind);
    const count = document.getElementById('resultCount');
    if (count) count.textContent = `${rows.length} surat ditemukan`;
}
