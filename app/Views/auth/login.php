<?php

helper('form');

/** @var string|null $error */
/** @var list<int> $workYears */
/** @var array{name:string,logo_url:string|null} $organization */
?>
<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#0c2452">
    <title>Masuk — <?= esc($organization['name']) ?></title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="<?= asset_url('assets/css/login.css') ?>">
</head>
<body>
    <main class="login-layout">
        <aside class="visual" aria-label="Tentang <?= esc($organization['name'], 'attr') ?>">
            <div class="visual-grid" aria-hidden="true"></div>
            <a class="brand" href="<?= site_url('login') ?>" aria-label="<?= esc($organization['name'], 'attr') ?>">
                <span class="brand-logo">
                    <?php if (! empty($organization['logo_url'])): ?>
                        <img src="<?= esc($organization['logo_url'], 'attr') ?>" alt="">
                    <?php else: ?>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 5h16v4H4zM5 9v10h14V9M9 13h6"/><path d="M9 3h6"/></svg>
                    <?php endif; ?>
                </span>
                <span class="brand-copy">
                    <strong><?= esc($organization['name']) ?></strong>
                    <small>Persuratan digital</small>
                </span>
            </a>

            <div class="visual-copy">
                <p class="eyebrow">Arsip · Terlacak · Terjaga</p>
                <h1>Surat tertata,<br>tindak lanjut<br>tidak terlewat.</h1>
                <p>Catat surat masuk dan keluar, tetapkan disposisi, lalu telusuri kembali seluruh riwayatnya dari satu ruang kerja.</p>
                <ol class="visual-list">
                    <li><span>01</span><div><strong>Registrasi surat</strong><small>Nomor agenda dibuat otomatis setiap tahun kerja.</small></div></li>
                    <li><span>02</span><div><strong>Disposisi jelas</strong><small>Tujuan, instruksi, dan tenggat tercatat rapi.</small></div></li>
                    <li><span>03</span><div><strong>Rekap per tahun</strong><small>Statistik dan laporan siap diunduh kapan saja.</small></div></li>
                </ol>
            </div>

            <p class="visual-foot">Akses internal instansi <span aria-hidden="true">·</span> <?= esc(date('Y')) ?></p>
        </aside>

        <section class="form-side" aria-labelledby="loginTitle">
            <div class="login-card">
                <header class="login-head">
                    <p class="form-kicker"><?= esc($organization['name']) ?></p>
                    <h2 id="loginTitle">Masuk ke ruang kerja</h2>
                    <p class="intro">Gunakan akun yang diberikan administrator instansi.</p>
                </header>

                <?php if (! empty($error)): ?>
                    <div class="error" role="alert">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5M12 16.3h.01"/></svg>
                        <span><?= esc($error) ?></span>
                    </div>
                <?php endif; ?>

                <form method="post" action="<?= site_url('login') ?>" autocomplete="on">
                    <?= csrf_field() ?>
                    <div class="field">
                        <label for="username">Username</label>
                        <input id="username" name="username" type="text" value="<?= esc(old('username') ?? '') ?>" autocomplete="username" required autofocus maxlength="80">
                    </div>
                    <div class="field">
                        <label for="password">Kata sandi</label>
                        <input id="password" name="password" type="password" autocomplete="current-password" required>
                    </div>
                    <div class="field">
                        <label for="work_year">Tahun kerja</label>
                        <select id="work_year" name="work_year" required>
                            <?php foreach ($workYears as $year): ?>
                                <option value="<?= esc((string) $year, 'attr') ?>" <?= (string) (old('work_year') ?? date('Y')) === (string) $year ? 'selected' : '' ?>><?= esc((string) $year) ?></option>
                            <?php endforeach; ?>
                        </select>
                        <span class="hint">Surat dan statistik mengikuti tahun yang dipilih.</span>
                    </div>
                    <button class="submit" type="submit">Masuk ke aplikasi <span aria-hidden="true">→</span></button>
                </form>

                <p class="hint" id="usernameHint">Akun dibuat oleh administrator sistem. Jika Anda belum memiliki akses, hubungi admin instansi.</p>
                <footer class="lock">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>
                    <span>Gunakan HTTPS saat mengakses melalui jaringan organisasi.</span>
                </footer>
            </div>
        </section>
    </main>
</body>
</html>
