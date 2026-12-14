function dashboardView() {
    const year = activeYear();
    const ins = store.incoming.filter(x => Number(String(x.received).slice(0, 4)) === year);
    const outs = store.outgoing.filter(x => Number(String(x.date).slice(0, 4)) === year);
    const pendingRows = store.dispositions.filter(d => d.status !== 'Selesai' && ins.some(r => r.id === d.letterId));
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const inCount = months.map((_, i) => ins.filter(x => Number(String(x.received).slice(5, 7)) === i + 1).length);
    const outCount = months.map((_, i) => outs.filter(x => Number(String(x.date).slice(5, 7)) === i + 1).length);
    const max = Math.max(4, ...inCount, ...outCount);
    const recent = [...ins.map(x => ({ ...x, _kind: 'Masuk', _sort: x.received })), ...outs.map(x => ({ ...x, _kind: 'Keluar', _sort: x.date }))]
        .sort((a, b) => b._sort.localeCompare(a._sort))
        .slice(0, 6);
    const name = (appRoot.dataset.userName || 'Admin').trim().split(/\s+/)[0];
    const hour = new Date().getHours();
    const greeting = hour < 11 ? 'Selamat pagi' : hour < 15 ? 'Selamat siang' : hour < 19 ? 'Selamat sore' : 'Selamat malam';

    return `<div class="page-head">
        <div>
            <p class="eyebrow">Ringkasan · ${year}</p>
            <h1>${greeting}, ${esc(name)}.</h1>
            <p class="lede">${esc(formatLongDate())} — berikut keadaan persuratan instansi Anda.</p>
        </div>
        <div class="page-actions">
            <button class="btn" type="button" onclick="openForm('disposition')">${icon('route')} Catat disposisi</button>
            <button class="btn btn-primary" type="button" onclick="openForm('incoming')">${icon('plus')} Surat masuk</button>
        </div>
    </div>

    <section class="ledger" aria-label="Angka utama tahun ${year}">
        <article class="ledger-cell">
            <span class="ledger-label">Surat masuk</span>
            <strong class="ledger-value">${String(ins.length).padStart(2, '0')}</strong>
            <span class="ledger-note">Tercatat sepanjang tahun ${year}</span>
        </article>
        <article class="ledger-cell">
            <span class="ledger-label">Surat keluar</span>
            <strong class="ledger-value">${String(outs.length).padStart(2, '0')}</strong>
            <span class="ledger-note">Diterbitkan sepanjang tahun ${year}</span>
        </article>
        <article class="ledger-cell">
            <span class="ledger-label">Disposisi aktif</span>
            <strong class="ledger-value">${String(pendingRows.length).padStart(2, '0')}</strong>
            <span class="ledger-note">Belum selesai ditindaklanjuti</span>
        </article>
        <article class="ledger-cell">
            <span class="ledger-label">Total tercatat</span>
            <strong class="ledger-value">${String(ins.length + outs.length).padStart(2, '0')}</strong>
            <span class="ledger-note">Surat masuk dan keluar</span>
        </article>
    </section>

    <div class="dashboard-grid">
        <section class="panel panel-chart" aria-labelledby="activityTitle">
            <div class="panel-head">
                <div>
                    <h2 class="panel-title" id="activityTitle">Aktivitas surat</h2>
                    <p class="panel-sub">Perbandingan surat masuk dan keluar per bulan</p>
                </div>
                <div class="chart-legend">
                    <span><i class="legend-swatch legend-in"></i>Masuk</span>
                    <span><i class="legend-swatch legend-out"></i>Keluar</span>
                </div>
            </div>
            <figure class="chart-figure">
                <figcaption class="sr-only">Jumlah surat masuk dan surat keluar per bulan pada tahun ${year}.</figcaption>
                <div class="chart-y" aria-hidden="true">
                    ${[4, 3, 2, 1].map(step => `<span>${Math.round(max * step / 4)}</span>`).join('')}<span>0</span>
                </div>
                <div class="chart-plot" aria-hidden="true">
                    ${months.map((_, i) => `<div class="chart-col">
                        ${inCount[i] ? `<span class="chart-bar bar-in" style="height:${Math.max(2, inCount[i] / max * 100)}%" title="${inCount[i]} surat masuk"></span>` : ''}
                        ${outCount[i] ? `<span class="chart-bar bar-out" style="height:${Math.max(2, outCount[i] / max * 100)}%" title="${outCount[i]} surat keluar"></span>` : ''}
                    </div>`).join('')}
                </div>
                <div class="chart-months" aria-hidden="true">${months.map(m => `<span>${m}</span>`).join('')}</div>
            </figure>
            <details class="chart-data">
                <summary>Lihat data bulanan dalam tabel</summary>
                <div class="table-wrap">
                    <table>
                        <caption class="sr-only">Surat masuk dan keluar per bulan tahun ${year}</caption>
                        <thead><tr><th scope="col">Bulan</th><th scope="col">Masuk</th><th scope="col">Keluar</th></tr></thead>
                        <tbody>${months.map((m, i) => `<tr><td>${m}</td><td>${inCount[i]}</td><td>${outCount[i]}</td></tr>`).join('')}</tbody>
                    </table>
                </div>
            </details>
        </section>

        <section class="panel panel-agenda" aria-labelledby="agendaTitle">
            <div class="panel-head">
                <div>
                    <h2 class="panel-title" id="agendaTitle">Perlu tindak lanjut</h2>
                    <p class="panel-sub">${pendingRows.length ? `${pendingRows.length} disposisi belum selesai` : 'Semua disposisi sudah selesai'}</p>
                </div>
                <button class="link-button" type="button" onclick="navigate('dispositions')">Lihat semua ${icon('arrow')}</button>
            </div>
            <div class="agenda-list">
                ${pendingRows.slice(0, 4).map(d => {
                    const rec = store.incoming.find(x => x.id === d.letterId) || {};
                    const day = d.deadline ? d.deadline.slice(8, 10) : '—';
                    const month = d.deadline ? new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(d.deadline + 'T00:00:00')) : '';
                    return `<button class="agenda-row" type="button" onclick="openDetail(${jsString(d.letterId)},'incoming')">
                        <span class="agenda-date"><b>${esc(day)}</b><small>${esc(month)}</small></span>
                        <span class="agenda-copy">
                            <strong>${esc(rec.subject || d.letterId)}</strong>
                            <small>${esc(d.target)} · tenggat ${esc(formatDate(d.deadline))}</small>
                        </span>
                        <span class="status ${statusClass(d.status)}">${esc(d.status)}</span>
                    </button>`;
                }).join('') || '<div class="empty-state compact"><strong>Tidak ada disposisi tertunda</strong><span>Semua surat masuk pada tahun ini sudah ditindaklanjuti.</span></div>'}
            </div>
        </section>
    </div>

    <section class="panel table-panel" aria-labelledby="recentTitle">
        <div class="table-toolbar">
            <div>
                <h2 class="panel-title" id="recentTitle">Surat terbaru</h2>
                <p class="panel-sub">Aktivitas surat masuk dan keluar terbaru pada tahun ${year}</p>
            </div>
            <button class="link-button" type="button" onclick="navigate('incoming')">Lihat semua surat ${icon('arrow')}</button>
        </div>
        <div class="table-wrap">${recentTable(recent)}</div>
    </section>`;
}

function recentTable(rows) {
    if (!rows.length) {
        return `<div class="empty-state"><strong>Belum ada surat tercatat</strong><span>Mulai dengan mencatat surat masuk pertama pada tahun kerja ini.</span><button class="btn btn-primary btn-sm" type="button" onclick="openForm('incoming')">${icon('plus')} Catat surat</button></div>`;
    }
    return `<table>
        <caption class="sr-only">Surat masuk dan keluar terbaru</caption>
        <thead><tr><th scope="col">Jenis</th><th scope="col">Nomor</th><th scope="col">Perihal</th><th scope="col">Asal / tujuan</th><th scope="col">Tanggal</th><th scope="col">Status</th></tr></thead>
        <tbody>${rows.map(r => `<tr>
            <td><span class="tag">${esc(r._kind)}</span></td>
            <td class="cell-number">${esc(r.agenda || r.number)}</td>
            <td><button class="subject-button" type="button" onclick="openDetail(${jsString(r.id)},'${r._kind === 'Keluar' ? 'outgoing' : 'incoming'}')">${esc(r.subject)}</button></td>
            <td>${esc(r.sender || r.recipient)}</td>
            <td><time datetime="${esc(r.received || r.date)}">${esc(formatDate(r.received || r.date))}</time></td>
            <td><span class="status ${r._kind === 'Masuk' ? 'is-progress' : 'is-done'}">${r._kind === 'Masuk' ? 'Diterima' : 'Terkirim'}</span></td>
        </tr>`).join('')}</tbody>
    </table>`;
}
