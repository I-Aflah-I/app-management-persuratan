function openReferenceForm(category = '', index = null, categoryLocked = false) {
    const categories = Object.keys(store.references).filter(value => value !== 'Bidang tujuan');
    const selectedCategory = category || categories[0] || '';
    editingReference = index === null ? null : { category, index, oldValue: store.references[category][index] };
    const current = index === null ? '' : store.references[category][index];
    const categoryControl = categoryLocked
        ? `<input type="hidden" name="category" value="${esc(selectedCategory)}"><div class="field"><span class="field-static-label">Kategori referensi</span><div class="field-static">${esc(selectedCategory)}</div></div>`
        : `<div class="field"><label for="refCategory">Kategori referensi</label><select id="refCategory" name="category">${categories.map(value => `<option ${value === selectedCategory ? 'selected' : ''}>${esc(value)}</option>`).join('')}</select></div>`;
    const noun = categoryLocked ? 'bidang tujuan' : 'referensi';
    openModal(`${index === null ? 'Tambah' : 'Ubah'} ${noun}`, `${categoryControl}
        <div class="field"><label for="refValue">Nama ${noun}</label><input id="refValue" name="value" placeholder="Masukkan nama" value="${esc(current)}" required maxlength="180"></div>`, 'Data referensi');
    document.getElementById('recordForm').dataset.kind = 'reference';
}

async function deleteReference(category, index) {
    if (!confirm(`Hapus "${store.references[category][index]}" dari ${category}?`)) return;
    try {
        await apiRequest('references', 'DELETE', { category, value: store.references[category][index] });
        await loadState();
        refreshNav();
        render();
        toast('Referensi dihapus.');
    } catch (error) {
        toast(error.message);
    }
}

function openForm(kind, id = null) {
    editingId = id;
    const incoming = kind === 'incoming';
    const outgoing = kind === 'outgoing';
    const disp = kind === 'disposition';
    const record = id ? (incoming ? store.incoming : store.outgoing).find(r => r.id === id) || {} : {};
    const title = disp ? 'Catat disposisi' : `${id ? 'Ubah' : 'Tambah'} surat ${incoming ? 'masuk' : 'keluar'}`;
    let form = '';

    if (incoming) {
        form = `<div class="form-grid">
            <div class="field"><label for="letterNumber">Nomor surat</label><input id="letterNumber" name="number" value="${esc(record.number || '')}" required maxlength="120" placeholder="005/UND/IV/2026"></div>
            <div class="field"><label for="letterDate">Tanggal surat</label><input id="letterDate" name="date" type="date" value="${esc(record.date || todayIso())}" required></div>
            <div class="field"><label for="letterReceived">Tanggal diterima</label><input id="letterReceived" name="received" type="date" value="${esc(record.received || todayIso())}" required></div>
            <div class="field"><label for="letterSender">Pengirim</label><input id="letterSender" name="sender" list="recipientOptions" value="${esc(record.sender || '')}" required maxlength="180" placeholder="Nama instansi atau pengirim"><datalist id="recipientOptions">${store.references['Penerima surat'].map(v => `<option value="${esc(v)}">`).join('')}</datalist></div>
            <div class="field full"><label for="letterSubject">Perihal</label><input id="letterSubject" name="subject" value="${esc(record.subject || '')}" required maxlength="255" placeholder="Ringkasan isi surat"></div>
            <div class="field"><label for="letterType">Jenis surat</label><select id="letterType" name="type">${options(store.references['Jenis surat'], record.type)}</select></div>
            <div class="field"><label for="letterClassification">Klasifikasi</label><input id="letterClassification" name="classification" value="${esc(record.classification || '')}" maxlength="100" placeholder="Contoh: 005"></div>
            <div class="field"><label for="letterField">Bidang tujuan</label><select id="letterField" name="field" required>${options(store.references['Bidang tujuan'] || [], record.field)}</select></div>
            <div class="field"><label for="letterNote">Keterangan</label><input id="letterNote" name="note" value="${esc(record.note || '')}" maxlength="10000" placeholder="Opsional"></div>
            <label class="check-field field full"><input name="public" type="checkbox" ${record.public ? 'checked' : ''}><span>Tampilkan surat ini di halaman publik</span></label>
        </div>`;
    } else if (outgoing) {
        form = `<div class="form-grid">
            <div class="field"><label for="letterNumber">Nomor surat</label><input id="letterNumber" name="number" value="${esc(record.number || '')}" required maxlength="120" placeholder="Masukkan nomor surat"></div>
            <div class="field"><label for="letterDate">Tanggal surat</label><input id="letterDate" name="date" type="date" value="${esc(record.date || todayIso())}" required></div>
            <div class="field"><label for="letterRecipient">Tujuan</label><input id="letterRecipient" name="recipient" list="recipientOptions" value="${esc(record.recipient || '')}" required maxlength="180" placeholder="Nama instansi atau penerima"><datalist id="recipientOptions">${store.references['Penerima surat'].map(v => `<option value="${esc(v)}">`).join('')}</datalist></div>
            <div class="field"><label for="letterCreator">Pembuat surat</label><select id="letterCreator" name="creator">${options(store.references['Pembuat surat'], record.creator)}</select></div>
            <div class="field full"><label for="letterSubject">Perihal</label><input id="letterSubject" name="subject" value="${esc(record.subject || '')}" required maxlength="255" placeholder="Ringkasan isi surat"></div>
            <div class="field"><label for="letterType">Jenis surat</label><select id="letterType" name="type">${options(store.references['Jenis surat'], record.type)}</select></div>
            <div class="field"><label for="letterClassification">Klasifikasi</label><input id="letterClassification" name="classification" value="${esc(record.classification || '')}" maxlength="100" placeholder="Contoh: 005"></div>
            <div class="field full"><label for="letterNote">Keterangan</label><textarea id="letterNote" name="note" maxlength="10000" placeholder="Catatan tambahan">${esc(record.note || '')}</textarea></div>
            <label class="check-field field full"><input name="public" type="checkbox" ${record.public ? 'checked' : ''}><span>Tampilkan surat ini di halaman publik</span></label>
        </div>`;
    } else {
        form = `<div class="form-grid">
            <div class="field full"><label for="dispLetter">Surat masuk</label><select id="dispLetter" name="letterId" required>${store.incoming.map(r => `<option value="${esc(r.id)}">${esc(r.agenda)} — ${esc(r.subject)}</option>`).join('')}</select></div>
            <div class="field"><label for="dispTarget">Tujuan disposisi</label><input id="dispTarget" name="target" list="targetOptions" required maxlength="180" placeholder="Nama penerima atau bidang"><datalist id="targetOptions">${(store.references['Bidang tujuan'] || []).map(v => `<option value="${esc(v)}">`).join('')}</datalist></div>
            <div class="field"><label for="dispDate">Tanggal disposisi</label><input id="dispDate" name="date" type="date" value="${todayIso()}" required></div>
            <div class="field full"><label for="dispInstruction">Instruksi</label><textarea id="dispInstruction" name="instruction" required maxlength="10000" placeholder="Tuliskan arahan tindak lanjut"></textarea></div>
            <div class="field"><label for="dispDeadline">Batas waktu</label><input id="dispDeadline" name="deadline" type="date"></div>
            <div class="field"><label for="dispStatus">Status</label><select id="dispStatus" name="status"><option>Menunggu</option><option>Dalam proses</option><option>Selesai</option></select></div>
        </div>`;
    }

    openModal(title, form, disp ? 'Tindak lanjut' : 'Formulir surat');
    const submit = document.getElementById('submitRecord');
    submit.textContent = id ? 'Simpan perubahan' : disp ? 'Simpan disposisi' : 'Simpan surat';
    document.getElementById('recordForm').dataset.kind = kind;
}

function options(values, selected) {
    const choices = selected && !values.includes(selected) ? [selected, ...values] : values;
    return choices.map(v => `<option ${v === selected ? 'selected' : ''}>${esc(v)}</option>`).join('');
}

function editRecord(id, kind) {
    openForm(kind, id);
}

async function saveForm(event) {
    if (event.currentTarget.dataset.kind === 'user') return saveUserForm(event);
    event.preventDefault();
    const form = event.currentTarget;
    const kind = form.dataset.kind;
    const data = Object.fromEntries(new FormData(form).entries());
    const isEditing = Boolean(editingId);
    const wasEditingReference = Boolean(editingReference);
    data.public = form.querySelector('[name="public"]')?.checked || false;

    let path = kind;
    let method = 'POST';
    let payload = data;
    if (kind === 'reference') {
        path = 'references';
        if (editingReference) {
            method = 'PUT';
            payload = { category: editingReference.category, oldValue: editingReference.oldValue, value: data.value };
        }
    } else if (kind === 'disposition') {
        path = 'dispositions';
    } else if (editingId) {
        method = 'PUT';
        path += `/${encodeURIComponent(editingId)}`;
    }

    try {
        await apiRequest(path, method, payload);
        closeModal();
        await loadState();
        updateYearSelect();
        refreshNav();
        render();
        toast(kind === 'reference'
            ? (wasEditingReference ? 'Referensi diperbarui.' : 'Referensi ditambahkan.')
            : kind === 'disposition'
                ? 'Disposisi berhasil dicatat.'
                : isEditing ? 'Perubahan surat disimpan.' : 'Surat berhasil dicatat.');
        editingReference = null;
    } catch (error) {
        toast(error.message);
    }
}

async function deleteRecord(id, kind) {
    const record = (kind === 'incoming' ? store.incoming : store.outgoing).find(r => r.id === id);
    if (!confirm(`Hapus surat "${record?.subject || id}"? Tindakan ini tidak dapat dibatalkan.`)) return;
    try {
        await apiRequest(`${kind}/${encodeURIComponent(id)}`, 'DELETE', {});
        await loadState();
        updateYearSelect();
        refreshNav();
        render();
        toast('Surat telah dihapus.');
    } catch (error) {
        toast(error.message);
    }
}

function openDetail(id, kind) {
    const record = (kind === 'incoming' ? store.incoming : store.outgoing).find(x => x.id === id);
    if (!record) return;
    detailRecord = { ...record, kind };
    const incoming = kind === 'incoming';
    const disps = store.dispositions.filter(d => d.letterId === id);
    const details = incoming
        ? [['Nomor agenda', record.agenda], ['Nomor surat', record.number], ['Tanggal surat', formatDate(record.date)], ['Tanggal diterima', formatDate(record.received)], ['Pengirim', record.sender], ['Bidang tujuan', record.field], ['Jenis surat', record.type], ['Klasifikasi', record.classification]]
        : [['Nomor surat', record.number], ['Tanggal surat', formatDate(record.date)], ['Tujuan', record.recipient], ['Pembuat', record.creator], ['Jenis surat', record.type], ['Klasifikasi', record.classification]];

    const html = `<div class="detail-toolbar">
            <span class="visibility ${record.public ? 'is-public' : ''}">${record.public ? 'Tampil di halaman publik' : 'Hanya internal'}</span>
            <div class="detail-toolbar-actions">
                ${incoming ? `<button class="btn btn-sm" type="button" onclick="openDispositionFromDetail()">${icon('route')} Catat disposisi</button>` : ''}
                <button class="btn btn-sm" type="button" onclick="editFromDetail()">${icon('edit')} Ubah surat</button>
            </div>
        </div>
        <dl class="detail-list">${details.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value || '—')}</dd></div>`).join('')}</dl>
        <section class="detail-section"><h3>Perihal</h3><p class="detail-subject">${esc(record.subject)}</p>${record.note ? `<p class="detail-note">${esc(record.note)}</p>` : ''}</section>
        ${incoming ? `<section class="detail-section"><h3>Riwayat disposisi</h3>${disps.length ? `<ol class="timeline timeline-compact">${disps.map(d => `<li><span class="timeline-date">${esc(formatDate(d.date))}</span><h4>${esc(d.target)} <span class="status ${statusClass(d.status)}">${esc(d.status)}</span></h4><p>${esc(d.instruction)}</p><small>Tenggat ${esc(formatDate(d.deadline))}</small></li>`).join('')}</ol>` : '<p class="empty-note">Belum ada disposisi untuk surat ini.</p>'}</section>` : ''}`;

    openModal('Detail surat', html, incoming ? 'Surat masuk' : 'Surat keluar');
    const submit = document.getElementById('submitRecord');
    submit.style.display = 'none';
    const cancel = document.querySelector('.modal-foot .btn:not(#submitRecord)');
    cancel.textContent = 'Tutup';
}

function editFromDetail() {
    if (!detailRecord) return;
    const { id, kind } = detailRecord;
    closeModal();
    openForm(kind, id);
}

function openDispositionFromDetail() {
    if (!detailRecord) return;
    const letterId = detailRecord.id;
    closeModal();
    openForm('disposition');
    const select = document.getElementById('dispLetter');
    if (select) select.value = letterId;
}

let lastFocusedElement = null;

function openModal(title, html, kicker = 'Isian data') {
    const dialog = document.getElementById('modalBackdrop');
    const body = document.getElementById('modalBody');
    lastFocusedElement = document.activeElement;
    document.getElementById('modalTitle').textContent = title;
    const kickerEl = dialog.querySelector('.modal-kicker');
    if (kickerEl) kickerEl.textContent = kicker;
    body.innerHTML = html;
    associateLabels(body);
    const submit = document.getElementById('submitRecord');
    submit.style.display = '';
    const cancel = document.querySelector('.modal-foot .btn:not(#submitRecord)');
    cancel.textContent = 'Batal';
    cancel.onclick = closeModal;
    document.getElementById('recordForm').dataset.kind = '';
    document.getElementById('recordForm').dataset.userId = '';
    dialog.addEventListener('close', () => dialog.classList.remove('show'), { once: true });
    if (!dialog.open) dialog.showModal();
    dialog.classList.add('show');
    (body.querySelector('input:not([type="hidden"]),select,textarea,button') || dialog.querySelector('.modal-close'))?.focus();
}

function closeModal() {
    const dialog = document.getElementById('modalBackdrop');
    if (dialog.open) dialog.close();
    dialog.classList.remove('show');
    editingId = null;
    if (lastFocusedElement?.isConnected) lastFocusedElement.focus();
    lastFocusedElement = null;
}

let toastTimer;
function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}
