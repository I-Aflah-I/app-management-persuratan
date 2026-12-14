function destinationFieldsView() {
    const fields = store.references['Bidang tujuan'] || [];
    return `<div class="page-head">
        <div>
            <p class="eyebrow">Pengaturan data surat</p>
            <h1>Bidang tujuan</h1>
            <p class="lede">Daftar bidang yang tersedia saat mencatat dan meneruskan surat masuk.</p>
        </div>
        <div class="page-actions">
            <button class="btn btn-primary" type="button" onclick="openReferenceForm('Bidang tujuan',null,true)">${icon('plus')} Tambah bidang</button>
        </div>
    </div>

    <section class="panel destination-fields-panel" aria-labelledby="destinationFieldsTitle">
        <div class="panel-head">
            <div>
                <h2 class="panel-title" id="destinationFieldsTitle">Daftar bidang tujuan</h2>
                <p class="panel-sub">${fields.length} bidang tersedia pada formulir surat masuk</p>
            </div>
        </div>
        ${fields.length ? `<ol class="field-list">
            ${fields.map((field, index) => `<li class="field-row">
                <span class="field-index" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span>
                <span class="field-name">${esc(field)}</span>
                <span class="field-actions">
                    <button type="button" aria-label="Ubah bidang ${esc(field)}" onclick="openReferenceForm('Bidang tujuan',${index},true)">${icon('edit')} Ubah</button>
                    <button type="button" class="is-danger" aria-label="Hapus bidang ${esc(field)}" onclick="deleteReference('Bidang tujuan',${index})">${icon('trash')} Hapus</button>
                </span>
            </li>`).join('')}
        </ol>` : `<div class="empty-state"><strong>Belum ada bidang tujuan</strong><span>Tambahkan bidang agar tersedia saat mencatat surat masuk.</span><button class="btn btn-primary btn-sm" type="button" onclick="openReferenceForm('Bidang tujuan',null,true)">${icon('plus')} Tambah bidang</button></div>`}
    </section>`;
}
