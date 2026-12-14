function reportView() {
    const year = activeYear();
    return `<div class="page-head">
        <div>
            <p class="eyebrow">Ringkasan dan ekspor</p>
            <h1>Rekap &amp; laporan</h1>
            <p class="lede">Pilih rentang tanggal, tinjau rekapnya, lalu unduh sebagai CSV.</p>
        </div>
        <div class="page-actions">
            <button class="btn" type="button" onclick="downloadCsv()">${icon('download')} Unduh CSV</button>
        </div>
    </div>

    <section class="panel range-panel" aria-labelledby="rangeTitle">
        <div class="panel-head">
            <div>
                <h2 class="panel-title" id="rangeTitle">Rentang laporan</h2>
                <p class="panel-sub">Rekap menghitung surat berdasarkan tanggal terima atau tanggal surat.</p>
            </div>
            <div class="range-presets" role="group" aria-label="Pilihan rentang cepat">
                <button class="chip" type="button" onclick="setReportRange('month')">Bulan ini</button>
                <button class="chip" type="button" onclick="setReportRange('quarter')">Triwulan ini</button>
                <button class="chip" type="button" onclick="setReportRange('year')">Tahun ${year}</button>
            </div>
        </div>
        <div class="report-form">
            <div class="field">
                <label for="fromDate">Dari tanggal</label>
                <input type="date" id="fromDate" value="${year}-01-01">
            </div>
            <div class="field">
                <label for="toDate">Sampai tanggal</label>
                <input type="date" id="toDate" value="${year}-12-31">
            </div>
            <button class="btn btn-primary" type="button" onclick="renderReport()">Tampilkan rekap</button>
        </div>
    </section>

    <section class="ledger" id="reportStats" aria-live="polite" aria-label="Ringkasan laporan"></section>

    <section class="panel table-panel" aria-labelledby="reportTableTitle">
        <div class="table-toolbar">
            <div>
                <h2 class="panel-title" id="reportTableTitle">Rincian surat</h2>
                <p class="panel-sub" id="reportPeriod">Surat dalam periode terpilih</p>
            </div>
        </div>
        <div class="table-wrap" id="reportTable"></div>
    </section>`;
}

function setReportRange(period) {
    const now = new Date();
    const year = activeYear();
    let from;
    let to;
    if (period === 'month') {
        from = new Date(now.getFullYear(), now.getMonth(), 1);
        to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    } else if (period === 'quarter') {
        const quarterStart = Math.floor(now.getMonth() / 3) * 3;
        from = new Date(now.getFullYear(), quarterStart, 1);
        to = new Date(now.getFullYear(), quarterStart + 3, 0);
    } else {
        from = new Date(year, 0, 1);
        to = new Date(year, 11, 31);
    }
    const iso = date => date.toISOString().slice(0, 10);
    document.getElementById('fromDate').value = iso(from);
    document.getElementById('toDate').value = iso(to);
    renderReport();
}

function renderReport() {
    const from = document.getElementById('fromDate').value;
    const to = document.getElementById('toDate').value;
    const rows = [
        ...store.incoming.map(r => ({ ...r, kind: 'Surat masuk', reportDate: r.received })),
        ...store.outgoing.map(r => ({ ...r, kind: 'Surat keluar', reportDate: r.date }))
    ].filter(r => r.reportDate >= from && r.reportDate <= to).sort((a, b) => b.reportDate.localeCompare(a.reportDate));

    const stats = document.getElementById('reportStats');
    if (stats) {
        stats.innerHTML = `<article class="ledger-cell"><span class="ledger-label">Total surat</span><strong class="ledger-value">${String(rows.length).padStart(2, '0')}</strong><span class="ledger-note">${esc(formatDate(from))} — ${esc(formatDate(to))}</span></article>
            <article class="ledger-cell"><span class="ledger-label">Surat masuk</span><strong class="ledger-value">${String(rows.filter(r => r.kind === 'Surat masuk').length).padStart(2, '0')}</strong><span class="ledger-note">Pada periode laporan</span></article>
            <article class="ledger-cell"><span class="ledger-label">Surat keluar</span><strong class="ledger-value">${String(rows.filter(r => r.kind === 'Surat keluar').length).padStart(2, '0')}</strong><span class="ledger-note">Pada periode laporan</span></article>
            <article class="ledger-cell"><span class="ledger-label">Disposisi aktif</span><strong class="ledger-value">${String(store.dispositions.filter(d => d.status !== 'Selesai').length).padStart(2, '0')}</strong><span class="ledger-note">Seluruh periode, belum selesai</span></article>`;
    }
    const period = document.getElementById('reportPeriod');
    if (period) period.textContent = `${formatDate(from)} — ${formatDate(to)} · ${rows.length} surat`;

    const table = document.getElementById('reportTable');
    if (!table) return;
    table.innerHTML = rows.length ? `<table>
        <caption class="sr-only">Rincian surat dalam periode laporan</caption>
        <thead><tr><th scope="col">Jenis</th><th scope="col">Nomor</th><th scope="col">Perihal</th><th scope="col">Asal / tujuan</th><th scope="col">Tanggal</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
            <td><span class="tag">${esc(r.kind.replace('Surat ', ''))}</span></td>
            <td class="cell-number">${esc(r.agenda || r.number)}</td>
            <td class="cell-subject-text">${esc(r.subject)}</td>
            <td>${esc(r.sender || r.recipient)}</td>
            <td><time datetime="${esc(r.reportDate)}">${esc(formatDate(r.reportDate))}</time></td>
        </tr>`).join('')}</tbody>
    </table>` : `<div class="empty-state"><strong>Tidak ada surat pada rentang ini</strong><span>Ubah tanggal awal dan akhir, lalu tampilkan rekap kembali.</span></div>`;
}

function downloadCsv() {
    const from = document.getElementById('fromDate').value;
    const to = document.getElementById('toDate').value;
    const rows = [['Jenis', 'Nomor', 'Perihal', 'Asal/Tujuan', 'Tanggal']];
    store.incoming.filter(r => r.received >= from && r.received <= to).forEach(r => rows.push(['Surat masuk', r.agenda, r.subject, r.sender, r.received]));
    store.outgoing.filter(r => r.date >= from && r.date <= to).forEach(r => rows.push(['Surat keluar', r.number, r.subject, r.recipient, r.date]));
    const csv = rows.map(row => row.map(value => {
        const cell = String(value ?? '');
        const safe = /^\s*[=+\-@]/.test(cell) ? `'${cell}` : cell;
        return '"' + safe.replaceAll('"', '""') + '"';
    }).join(',')).join('\n');
    downloadBlob(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }), `rekap-surat-${from}-${to}.csv`);
    toast('Rekap CSV berhasil diunduh.');
}

function downloadBlob(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
}
