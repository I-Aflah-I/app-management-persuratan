<?php
/** @var string $page */
/** @var array<string, mixed> $settings */
/** @var list<array<string, mixed>> $items */
/** @var array<string, mixed> $record */
/** @var list<array<string, mixed>> $dispositions */
/** @var string $kind */
/** @var int $year */
/** @var int $incomingCount */
/** @var int $outgoingCount */
/** @var list<array{label:string,incoming:int,outgoing:int}> $monthly */
/** @var list<array<string, mixed>> $recentIncoming */
/** @var list<array<string, mixed>> $recentOutgoing */
$organization = $settings['organization_name'] ?: 'Ruang Arsip';
$logoUrl = $settings['logo_url'] ?? null;
$activePages = ['home' => 'home', 'incoming' => 'incoming', 'outgoing' => 'outgoing', 'dispositions' => 'dispositions', 'contact' => 'contact'];
$shortMonths = [1 => 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
$date = static function (?string $value) use ($shortMonths): string {
    if (! $value) {
        return '—';
    }
    $time = strtotime($value);

    return date('d', $time) . ' ' . $shortMonths[(int) date('n', $time)] . ' ' . date('Y', $time);
};
$statusSlug = static fn (string $status): string => 'status-' . strtolower(str_replace(' ', '-', $status));
$navItems = [
    'home' => ['Beranda', 'public'],
    'incoming' => ['Surat masuk', 'public/surat-masuk'],
    'outgoing' => ['Surat keluar', 'public/surat-keluar'],
    'dispositions' => ['Disposisi', 'public/disposisi'],
    'contact' => ['Kontak', 'public/kontak'],
];
$maxCount = isset($monthly) ? max(1, ...array_map(static fn (array $item): int => max($item['incoming'], $item['outgoing']), $monthly)) : 1;
$axisMax = max(4, (int) (ceil($maxCount / 4) * 4));
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0c2452">
    <title><?= esc($organization) ?> — Informasi persuratan</title>
    <meta name="description" content="Informasi surat masuk, surat keluar, dan disposisi yang dipublikasikan oleh <?= esc($organization, 'attr') ?>.">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= asset_url('assets/css/public.css') ?>">
</head>
<body>
<header class="site-header">
    <div class="site-header-inner">
        <a class="site-brand" href="<?= site_url('public') ?>" aria-label="<?= esc($organization, 'attr') ?>">
            <span class="site-logo">
                <?php if ($logoUrl): ?>
                    <img src="<?= esc($logoUrl, 'attr') ?>" alt="">
                <?php else: ?>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 5h16v4H4zM5 9v10h14V9M9 13h6"/><path d="M9 3h6"/></svg>
                <?php endif; ?>
            </span>
            <span class="site-brand-copy">
                <strong><?= esc($organization) ?></strong>
                <small>Informasi persuratan</small>
            </span>
        </a>
        <nav class="site-nav" aria-label="Navigasi publik">
            <?php foreach ($navItems as $key => [$label, $url]): ?>
                <a href="<?= site_url($url) ?>" <?= ($activePages[$page] ?? '') === $key ? 'aria-current="page"' : '' ?>><?= esc($label) ?></a>
            <?php endforeach; ?>
        </nav>
    </div>
</header>

<main class="site-main">
    <?php if ($page === 'home'): ?>
        <section class="hero">
            <div class="hero-copy">
                <p class="eyebrow">Layanan informasi</p>
                <h1>Arsip surat yang terbuka untuk publik.</h1>
                <p>Telusuri surat masuk, surat keluar, dan status tindak lanjut yang telah dipilih untuk dipublikasikan oleh <?= esc($organization) ?>.</p>
                <div class="hero-actions">
                    <a class="button button-primary" href="<?= site_url('public/surat-masuk') ?>">Lihat surat masuk</a>
                    <a class="text-link" href="<?= site_url('public/surat-keluar') ?>">Surat keluar <span aria-hidden="true">→</span></a>
                </div>
                <p class="hero-footnote">Hanya surat yang ditandai administrator yang tampil di halaman ini.</p>
            </div>
            <aside class="hero-aside" aria-label="Keterangan arsip publik">
                <p class="aside-label">Tahun berjalan</p>
                <p class="aside-year"><?= esc((string) $year) ?></p>
                <dl class="aside-list">
                    <div><dt>Surat masuk</dt><dd><?= esc((string) $incomingCount) ?></dd></div>
                    <div><dt>Surat keluar</dt><dd><?= esc((string) $outgoingCount) ?></dd></div>
                    <div><dt>Data per</dt><dd><?= esc($date(date('Y-m-d'))) ?></dd></div>
                </dl>
                <p class="aside-note">Statistik menghitung surat yang ditampilkan untuk publik pada tahun berjalan.</p>
            </aside>
        </section>

        <section class="stat-strip" aria-label="Statistik surat tahun <?= esc((string) $year) ?>">
            <article class="stat">
                <span class="stat-label">Surat masuk</span>
                <strong><?= esc((string) $incomingCount) ?></strong>
                <small>Dipublikasikan tahun <?= esc((string) $year) ?></small>
            </article>
            <article class="stat">
                <span class="stat-label">Surat keluar</span>
                <strong><?= esc((string) $outgoingCount) ?></strong>
                <small>Dipublikasikan tahun <?= esc((string) $year) ?></small>
            </article>
            <article class="stat">
                <span class="stat-label">Jumlah surat publik</span>
                <strong><?= esc((string) ($incomingCount + $outgoingCount)) ?></strong>
                <small>Surat masuk dan keluar</small>
            </article>
        </section>

        <section class="section">
            <div class="section-head">
                <div>
                    <p class="eyebrow">Pergerakan surat</p>
                    <h2>Statistik bulanan</h2>
                </div>
                <p class="section-meta">Data tahun <?= esc((string) $year) ?></p>
            </div>
            <figure class="chart-figure">
                <figcaption class="sr-only">Grafik jumlah surat masuk dan surat keluar per bulan pada tahun <?= esc((string) $year) ?>.</figcaption>
                <div class="chart-y" aria-hidden="true">
                    <?php for ($step = 4; $step >= 1; $step--): ?><span><?= esc((string) (int) ($axisMax * $step / 4)) ?></span><?php endfor; ?><span>0</span>
                </div>
                <div class="chart-plot" aria-hidden="true">
                    <?php foreach ($monthly as $item): ?>
                        <div class="chart-col">
                            <?php if ($item['incoming']): ?><span class="chart-bar bar-in" style="height:<?= max(2, (int) round($item['incoming'] / $axisMax * 100)) ?>%" title="<?= esc((string) $item['incoming']) ?> surat masuk"></span><?php endif; ?>
                            <?php if ($item['outgoing']): ?><span class="chart-bar bar-out" style="height:<?= max(2, (int) round($item['outgoing'] / $axisMax * 100)) ?>%" title="<?= esc((string) $item['outgoing']) ?> surat keluar"></span><?php endif; ?>
                        </div>
                    <?php endforeach; ?>
                </div>
                <div class="chart-months" aria-hidden="true">
                    <?php foreach ($monthly as $item): ?><span><?= esc($item['label']) ?></span><?php endforeach; ?>
                </div>
            </figure>
            <div class="chart-legend"><span><i class="legend-swatch legend-in"></i>Surat masuk</span><span><i class="legend-swatch legend-out"></i>Surat keluar</span></div>
            <details class="chart-data">
                <summary>Lihat data bulanan dalam tabel</summary>
                <div class="table-wrap">
                    <table>
                        <caption class="sr-only">Surat masuk dan keluar per bulan tahun <?= esc((string) $year) ?></caption>
                        <thead><tr><th scope="col">Bulan</th><th scope="col">Surat masuk</th><th scope="col">Surat keluar</th></tr></thead>
                        <tbody>
                        <?php foreach ($monthly as $item): ?><tr><td><?= esc($item['label']) ?></td><td><?= esc((string) $item['incoming']) ?></td><td><?= esc((string) $item['outgoing']) ?></td></tr><?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            </details>
        </section>

        <section class="recent-grid">
            <div class="recent-card">
                <div class="section-head section-head-sm">
                    <div><p class="eyebrow">Arsip publik</p><h2>Surat masuk terbaru</h2></div>
                    <a class="text-link" href="<?= site_url('public/surat-masuk') ?>">Semua surat <span aria-hidden="true">→</span></a>
                </div>
                <?php if ($recentIncoming === []): ?>
                    <p class="empty-note">Belum ada surat masuk yang dipublikasikan.</p>
                <?php else: ?>
                    <div class="recent-list">
                        <?php foreach ($recentIncoming as $item): ?>
                            <a class="recent-item" href="<?= site_url('public/surat/' . rawurlencode($item['record_key'])) ?>">
                                <span class="recent-date"><?= esc($date($item['received_date'])) ?></span>
                                <span class="recent-body"><strong><?= esc($item['subject']) ?></strong><small><?= esc($item['sender']) ?> · <?= esc($item['agenda_number']) ?></small></span>
                                <span class="recent-arrow" aria-hidden="true">→</span>
                            </a>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </div>
            <div class="recent-card">
                <div class="section-head section-head-sm">
                    <div><p class="eyebrow">Arsip publik</p><h2>Surat keluar terbaru</h2></div>
                    <a class="text-link" href="<?= site_url('public/surat-keluar') ?>">Semua surat <span aria-hidden="true">→</span></a>
                </div>
                <?php if ($recentOutgoing === []): ?>
                    <p class="empty-note">Belum ada surat keluar yang dipublikasikan.</p>
                <?php else: ?>
                    <div class="recent-list">
                        <?php foreach ($recentOutgoing as $item): ?>
                            <a class="recent-item" href="<?= site_url('public/surat/' . rawurlencode($item['record_key'])) ?>">
                                <span class="recent-date"><?= esc($date($item['letter_date'])) ?></span>
                                <span class="recent-body"><strong><?= esc($item['subject']) ?></strong><small><?= esc($item['recipient']) ?> · <?= esc($item['letter_number']) ?></small></span>
                                <span class="recent-arrow" aria-hidden="true">→</span>
                            </a>
                        <?php endforeach; ?>
                    </div>
                <?php endif; ?>
            </div>
        </section>

    <?php elseif ($page === 'incoming' || $page === 'outgoing'): ?>
        <?php $isIncoming = $page === 'incoming'; ?>
        <header class="page-head">
            <p class="eyebrow">Arsip publik</p>
            <h1>Surat <?= $isIncoming ? 'masuk' : 'keluar' ?></h1>
            <p>Daftar surat yang telah dipilih untuk ditampilkan kepada publik.</p>
        </header>
        <section class="section section-flush">
            <?php if ($items === []): ?>
                <div class="empty-state"><strong>Belum ada surat yang dipublikasikan.</strong><span>Administrator instansi dapat menandai surat agar tampil di halaman ini.</span></div>
            <?php else: ?>
                <div class="table-wrap">
                    <table>
                        <caption class="sr-only">Daftar surat <?= $isIncoming ? 'masuk' : 'keluar' ?> yang dipublikasikan</caption>
                        <thead><tr><th scope="col"><?= $isIncoming ? 'Nomor agenda' : 'Nomor surat' ?></th><th scope="col">Perihal</th><th scope="col"><?= $isIncoming ? 'Pengirim' : 'Tujuan' ?></th><th scope="col">Tanggal</th><th scope="col">Jenis</th><th scope="col"><span class="sr-only">Tautan</span></th></tr></thead>
                        <tbody>
                        <?php foreach ($items as $item): ?>
                            <tr>
                                <td class="cell-number"><?= esc($isIncoming ? $item['agenda_number'] : $item['letter_number']) ?></td>
                                <td class="cell-subject"><?= esc($item['subject']) ?></td>
                                <td><?= esc($isIncoming ? $item['sender'] : $item['recipient']) ?></td>
                                <td><?= esc($date($isIncoming ? $item['received_date'] : $item['letter_date'])) ?></td>
                                <td><span class="tag"><?= esc($item['letter_type']) ?></span></td>
                                <td class="cell-action"><a class="row-link" href="<?= site_url('public/surat/' . rawurlencode($item['record_key'])) ?>">Detail <span aria-hidden="true">→</span></a></td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endif; ?>
        </section>

    <?php elseif ($page === 'dispositions'): ?>
        <header class="page-head">
            <p class="eyebrow">Tindak lanjut</p>
            <h1>Disposisi surat publik</h1>
            <p>Status disposisi untuk surat masuk yang dipublikasikan. Isi instruksi internal tidak ditampilkan.</p>
        </header>
        <section class="section section-flush">
            <?php if ($items === []): ?>
                <div class="empty-state"><strong>Belum ada status disposisi.</strong><span>Disposisi akan muncul di sini setelah surat terkait dipublikasikan.</span></div>
            <?php else: ?>
                <div class="table-wrap">
                    <table>
                        <caption class="sr-only">Status disposisi surat publik</caption>
                        <thead><tr><th scope="col">Surat terkait</th><th scope="col">Tujuan</th><th scope="col">Tanggal</th><th scope="col">Batas waktu</th><th scope="col">Status</th><th scope="col"><span class="sr-only">Tautan</span></th></tr></thead>
                        <tbody>
                        <?php foreach ($items as $item): ?>
                            <tr>
                                <td><strong class="cell-strong"><?= esc($item['subject']) ?></strong><small class="cell-subline"><?= esc($item['agenda_number']) ?></small></td>
                                <td><?= esc($item['target']) ?></td>
                                <td><?= esc($date($item['disposition_date'])) ?></td>
                                <td><?= esc($date($item['deadline'])) ?></td>
                                <td><span class="status <?= esc($statusSlug($item['status'])) ?>"><?= esc($item['status']) ?></span></td>
                                <td class="cell-action"><a class="row-link" href="<?= site_url('public/disposisi/' . rawurlencode($item['record_key'])) ?>">Detail <span aria-hidden="true">→</span></a></td>
                            </tr>
                        <?php endforeach; ?>
                        </tbody>
                    </table>
                </div>
            <?php endif; ?>
        </section>

    <?php elseif ($page === 'letter-detail'): ?>
        <?php $isIncoming = $kind === 'incoming'; ?>
        <header class="page-head">
            <p class="eyebrow"><a class="crumb-link" href="<?= site_url($isIncoming ? 'public/surat-masuk' : 'public/surat-keluar') ?>">Surat <?= $isIncoming ? 'masuk' : 'keluar' ?></a> / Detail</p>
            <h1><?= esc($record['subject']) ?></h1>
            <p>Informasi surat yang telah dipublikasikan oleh administrator.</p>
        </header>
        <div class="detail-layout">
            <section class="document">
                <div class="document-head">
                    <span class="document-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5h16v4H4zM5 9v10h14V9M9 13h6"/><path d="M9 3h6"/></svg></span>
                    <div>
                        <p class="document-label"><?= $isIncoming ? 'Surat masuk' : 'Surat keluar' ?> · <?= esc((string) date('Y', strtotime($record['letter_date']))) ?></p>
                        <p class="document-title"><?= esc($record['letter_number']) ?></p>
                    </div>
                    <span class="visibility">Publik</span>
                </div>
                <dl class="doc-meta">
                    <?php if ($isIncoming): ?><div><dt>Nomor agenda</dt><dd><?= esc($record['agenda_number']) ?></dd></div><?php endif; ?>
                    <div><dt>Nomor surat</dt><dd><?= esc($record['letter_number']) ?></dd></div>
                    <div><dt>Tanggal surat</dt><dd><?= esc($date($record['letter_date'])) ?></dd></div>
                    <?php if ($isIncoming): ?>
                        <div><dt>Tanggal diterima</dt><dd><?= esc($date($record['received_date'])) ?></dd></div>
                        <div><dt>Pengirim</dt><dd><?= esc($record['sender']) ?></dd></div>
                        <div><dt>Bidang tujuan</dt><dd><?= esc($record['destination_field']) ?></dd></div>
                    <?php else: ?>
                        <div><dt>Tujuan</dt><dd><?= esc($record['recipient']) ?></dd></div>
                        <div><dt>Pembuat surat</dt><dd><?= esc($record['creator']) ?></dd></div>
                    <?php endif; ?>
                    <div><dt>Jenis surat</dt><dd><?= esc($record['letter_type']) ?></dd></div>
                    <div><dt>Klasifikasi</dt><dd><?= esc($record['classification'] ?: '—') ?></dd></div>
                </dl>
                <aside class="document-note">Surat ini dipilih administrator untuk ditampilkan di halaman publik. Instruksi disposisi internal tidak dipublikasikan.</aside>
            </section>
            <?php if ($isIncoming): ?>
                <aside class="side-panel" aria-labelledby="dispositionHistoryTitle">
                    <div class="section-head section-head-sm">
                        <div><p class="eyebrow">Tindak lanjut</p><h2 id="dispositionHistoryTitle">Riwayat disposisi</h2></div>
                    </div>
                    <?php if ($dispositions === []): ?>
                        <p class="empty-note">Belum ada disposisi yang dicatat untuk surat ini.</p>
                    <?php else: ?>
                        <ol class="timeline">
                            <?php foreach ($dispositions as $item): ?>
                                <li>
                                    <span class="timeline-date"><?= esc($date($item['disposition_date'])) ?></span>
                                    <h3><?= esc($item['target']) ?> <span class="status <?= esc($statusSlug($item['status'])) ?>"><?= esc($item['status']) ?></span></h3>
                                    <p>Target penyelesaian: <?= esc($date($item['deadline'])) ?></p>
                                    <a class="row-link" href="<?= site_url('public/disposisi/' . rawurlencode($item['record_key'])) ?>">Lihat status disposisi <span aria-hidden="true">→</span></a>
                                </li>
                            <?php endforeach; ?>
                        </ol>
                    <?php endif; ?>
                </aside>
            <?php endif; ?>
        </div>

    <?php elseif ($page === 'disposition-detail'): ?>
        <header class="page-head">
            <p class="eyebrow"><a class="crumb-link" href="<?= site_url('public/disposisi') ?>">Disposisi</a> / Detail</p>
            <h1><?= esc($record['subject']) ?></h1>
            <p>Status tindak lanjut untuk <?= esc($record['agenda_number']) ?>.</p>
        </header>
        <section class="document document-narrow">
            <div class="document-head">
                <span class="document-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v4a3 3 0 0 0 3 3h6a3 3 0 0 1 3 3v0M18 17v-4a3 3 0 0 0-3-3H9a3 3 0 0 1-3-3"/></svg></span>
                <div>
                    <p class="document-label">Status disposisi</p>
                    <p class="document-title"><?= esc($record['target']) ?></p>
                </div>
                <span class="status <?= esc($statusSlug($record['status'])) ?>"><?= esc($record['status']) ?></span>
            </div>
            <dl class="doc-meta">
                <div><dt>Surat terkait</dt><dd><a class="row-link" href="<?= site_url('public/surat/' . rawurlencode($record['letter_key'])) ?>"><?= esc($record['agenda_number']) ?> — <?= esc($record['subject']) ?></a></dd></div>
                <div><dt>Instansi</dt><dd><?= esc($organization) ?></dd></div>
                <div><dt>Tujuan</dt><dd><?= esc($record['target']) ?></dd></div>
                <div><dt>Tanggal disposisi</dt><dd><?= esc($date($record['disposition_date'])) ?></dd></div>
                <div><dt>Batas waktu</dt><dd><?= esc($date($record['deadline'])) ?></dd></div>
                <div><dt>Status</dt><dd><span class="status <?= esc($statusSlug($record['status'])) ?>"><?= esc($record['status']) ?></span></dd></div>
            </dl>
            <p class="document-note">Instruksi internal tidak ditampilkan pada halaman publik.</p>
        </section>

    <?php elseif ($page === 'contact'): ?>
        <header class="page-head">
            <p class="eyebrow">Hubungi kami</p>
            <h1>Kontak <?= esc($organization) ?></h1>
            <p>Informasi kontak resmi instansi.</p>
        </header>
        <section class="contact-layout">
            <div class="contact-card">
                <h2><?= esc($organization) ?></h2>
                <?php if ($settings['address']): ?>
                    <div class="contact-row"><span class="contact-label">Alamat</span><p><?= nl2br(esc($settings['address'])) ?></p></div>
                <?php endif; ?>
                <?php if ($settings['contact']): ?>
                    <div class="contact-row"><span class="contact-label">Kontak</span><p><?= esc($settings['contact']) ?></p></div>
                <?php endif; ?>
                <?php if (! $settings['address'] && ! $settings['contact']): ?>
                    <p class="empty-note">Informasi kontak belum ditambahkan.</p>
                <?php endif; ?>
            </div>
            <aside class="contact-aside">
                <p class="eyebrow">Tentang halaman ini</p>
                <p>Halaman publik hanya memuat surat yang ditandai administrator. Untuk permintaan resmi, gunakan kanal kontak instansi di samping.</p>
                <a class="text-link" href="<?= site_url('public') ?>">Kembali ke beranda <span aria-hidden="true">→</span></a>
            </aside>
        </section>
    <?php endif; ?>
</main>

<footer class="site-footer">
    <div class="site-footer-inner">
        <span><strong><?= esc($organization) ?></strong> · Informasi persuratan</span>
        <span>Dikelola oleh administrator instansi · <?= esc(date('Y')) ?></span>
    </div>
</footer>
</body>
</html>
