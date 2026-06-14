/**
 * ====================================================================
 * LOGIKA UTAMA GAME TEBAK ANGKA, BUBBLE SORT, DAN SEQUENTIAL SEARCH
 * Tugas Mata Kuliah Algoritma dan Pemrograman - Semester 2
 * ====================================================================
 */

// --- DEKLARASI VARIABEL STATE GAME ---
let targetNumber = 0;   // Angka acak yang harus ditebak
let attempts = 0;       // Jumlah percobaan penebakan
let isGameActive = false; // Status apakah game sedang berjalan
let playerName = "";    // Nama pemain aktif
let difficulty = "";    // Tingkat kesulitan yang dipilih (easy/medium/hard)
let maxNumber = 50;     // Batas angka maksimum default

// Variabel untuk fitur konfirmasi hapus data
let clearConfirmActive = false;
let clearTimer = null;

// --- AMBIL ELEMEN HTML (DOM ELEMENTS) ---
const setupForm = document.getElementById('setup-form');
const playerNameInput = document.getElementById('player-name');
const difficultySelect = document.getElementById('difficulty');
const btnStart = document.getElementById('btn-start');

const gameSection = document.getElementById('game-section');
const diffHint = document.getElementById('diff-hint');
const attemptsCountEl = document.getElementById('attempts-count');
const gameStatusEl = document.getElementById('game-status');
const guessInput = document.getElementById('guess-input');
const btnGuess = document.getElementById('btn-guess');
const feedbackMsg = document.getElementById('feedback-msg');

const searchInput = document.getElementById('search-input');
const btnSearch = document.getElementById('btn-search');
const btnResetSearch = document.getElementById('btn-reset-search');
const searchFeedbackEl = document.getElementById('search-feedback');
const leaderboardBody = document.getElementById('leaderboard-body');
const btnClearScores = document.getElementById('btn-clear-scores');

// --- EVENT LISTENERS ---

// Menangani tombol "Tebak" saat diklik
btnGuess.addEventListener('click', checkGuess);

// Menangani penekanan tombol Enter pada input tebakan
guessInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        checkGuess();
    }
});

// Menangani tombol "Cari" saat diklik (Sequential Search)
btnSearch.addEventListener('click', searchPlayer);

// Menangani penekanan tombol Enter pada input pencarian
searchInput.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        searchPlayer();
    }
});

// Menangani tombol "Reset Cari" untuk membatalkan filter pencarian
btnResetSearch.addEventListener('click', resetSearch);

// Menangani tombol "Hapus Semua Data"
btnClearScores.addEventListener('click', clearAllScores);

// Tampilkan leaderboard saat halaman pertama kali dimuat
window.addEventListener('load', () => {
    renderLeaderboard();
});


// --- FUNGSI-FUNGSI UTAMA ---

/**
 * 1. FUNGSI UNTUK MEMULAI GAME BARU
 * Dijalankan ketika form setup disubmit (Tombol Mulai Game ditekan)
 */
function startNewGame() {
    // Validasi nama pemain (tidak boleh kosong)
    playerName = playerNameInput.value.trim();
    if (playerName === "") {
        alert("Nama tidak boleh kosong!");
        return;
    }

    difficulty = difficultySelect.value;
    
    // Tentukan rentang angka acak berdasarkan tingkat kesulitan
    if (difficulty === "easy") {
        maxNumber = 50;
        diffHint.textContent = `Tebak angka antara 1 sampai 50 (Tingkat: Mudah)`;
    } else if (difficulty === "medium") {
        maxNumber = 100;
        diffHint.textContent = `Tebak angka antara 1 sampai 100 (Tingkat: Sedang)`;
    } else if (difficulty === "hard") {
        maxNumber = 200;
        diffHint.textContent = `Tebak angka antara 1 sampai 200 (Tingkat: Sulit)`;
    }

    // Bangkitkan angka acak (Random Number Generator)
    // Rumus: Math.floor(Math.random() * maxNumber) + 1 -> menghasilkan integer 1 s/d maxNumber
    targetNumber = Math.floor(Math.random() * maxNumber) + 1;
    
    // Reset status percobaan dan status game
    attempts = 0;
    isGameActive = true;
    
    // Update tampilan UI
    attemptsCountEl.textContent = attempts;
    gameStatusEl.textContent = "Sedang Bermain";
    gameStatusEl.className = "stat-value status-active";
    
    // Mengaktifkan form area permainan
    gameSection.classList.remove('disabled');
    guessInput.removeAttribute('disabled');
    btnGuess.removeAttribute('disabled');
    
    // Kosongkan input tebakan dan arahkan fokus ke input tersebut
    guessInput.value = "";
    guessInput.focus();
    
    // Berikan feedback awal
    feedbackMsg.textContent = "Angka acak sudah siap! Silakan masukkan tebakan Anda.";
    feedbackMsg.className = "feedback-message";
    
    // Menghilangkan highlight search jika ada
    resetSearch();
}

/**
 * 2. FUNGSI UNTUK MENGECEK TEBAKAN PEMAIN
 * Dijalankan ketika pemain menekan tombol "Tebak" atau menekan enter di input tebakan
 */
function checkGuess() {
    // Pastikan game sedang aktif
    if (!isGameActive) return;
    
    // Ambil nilai tebakan dan konversi ke integer
    const guessValue = parseInt(guessInput.value);
    
    // Validasi input angka tebakan
    if (isNaN(guessValue)) {
        feedbackMsg.textContent = "Masukkan angka yang valid!";
        feedbackMsg.className = "feedback-message too-large";
        return;
    }
    
    if (guessValue < 1 || guessValue > maxNumber) {
        feedbackMsg.textContent = `Angka tebakan harus berada di antara 1 dan ${maxNumber}!`;
        feedbackMsg.className = "feedback-message too-large";
        return;
    }
    
    // Tambah jumlah percobaan
    attempts++;
    attemptsCountEl.textContent = attempts;
    
    // Proses Pengecekan Angka Tebakan
    if (guessValue < targetNumber) {
        // Jika angka terlalu kecil
        feedbackMsg.textContent = "Angka terlalu kecil! Coba tebak lebih besar.";
        feedbackMsg.className = "feedback-message too-small";
        guessInput.value = "";
        guessInput.focus();
    } else if (guessValue > targetNumber) {
        // Jika angka terlalu besar
        feedbackMsg.textContent = "Angka terlalu besar! Coba tebak lebih kecil.";
        feedbackMsg.className = "feedback-message too-large";
        guessInput.value = "";
        guessInput.focus();
    } else {
        // Jika tebakan BENAR
        handleGameWin();
    }
}

/**
 * 3. FUNGSI KETIKA PEMAIN BERHASIL MENEBAK DENGAN BENAR
 */
function handleGameWin() {
    isGameActive = false;
    
    // Update status UI
    gameStatusEl.textContent = "Selesai!";
    gameStatusEl.className = "stat-value status-success";
    
    // Matikan input tebakan
    guessInput.setAttribute('disabled', 'true');
    btnGuess.setAttribute('disabled', 'true');
    
    // Hitung Skor berdasarkan tingkat kesulitan
    let score = 0;
    if (difficulty === "easy") {
        // Rumus Mudah: 100 - (percobaan * 5)
        score = 100 - (attempts * 5);
    } else if (difficulty === "medium") {
        // Rumus Sedang: 150 - (percobaan * 5)
        score = 150 - (attempts * 5);
    } else if (difficulty === "hard") {
        // Rumus Sulit: 200 - (percobaan * 5)
        score = 200 - (attempts * 5);
    }
    
    // Jika skor kurang dari 0, tetapkan skor menjadi 0
    if (score < 0) {
        score = 0;
    }
    
    // Tampilkan pesan sukses dan skor
    feedbackMsg.textContent = `Selamat, Anda berhasil menebak angka! Skor Anda: ${score} (${attempts} percobaan)`;
    feedbackMsg.className = "feedback-message winner";
    
    // Simpan hasil permainan ke Local Storage
    saveScore(playerName, difficulty, attempts, score);
    
    // Perbarui tabel leaderboard
    renderLeaderboard();
}

/**
 * 4. FUNGSI UNTUK MENYIMPAN DATA KE LOCAL STORAGE
 */
function saveScore(name, diff, attemptsCount, finalScore) {
    // Ambil data skor lama dari Local Storage, jika belum ada inisialisasi dengan array kosong []
    let scores = JSON.parse(localStorage.getItem('tebak_angka_leaderboard')) || [];
    
    // Definisikan teks kesulitan yang ramah dibaca untuk disimpan
    let diffText = "";
    if (diff === "easy") diffText = "Mudah";
    else if (diff === "medium") diffText = "Sedang";
    else if (diff === "hard") diffText = "Sulit";
    
    // Tambahkan data pemain baru ke dalam array
    scores.push({
        nama: name,
        kesulitan: diffText,
        percobaan: attemptsCount,
        skor: finalScore,
        timestamp: Date.now() // Ditambahkan untuk penanda unik
    });
    
    // Simpan kembali array data yang baru ke Local Storage setelah diubah ke JSON String
    localStorage.setItem('tebak_angka_leaderboard', JSON.stringify(scores));
}

/**
 * 5. ALGORITMA BUBBLE SORT
 * Mengurutkan array skor secara Descending (Skor terbesar ke terkecil)
 */
function bubbleSortLeaderboard(arr) {
    let n = arr.length;
    
    // Loop luar untuk jumlah tahapan pengurutan
    for (let i = 0; i < n - 1; i++) {
        // Loop dalam untuk membandingkan elemen yang berdekatan
        for (let j = 0; j < n - i - 1; j++) {
            // Bandingkan skor elemen ke-j dengan elemen ke-(j+1)
            // Jika skor elemen j lebih KECIL dari elemen j+1, tukar (swap) agar yang besar naik ke atas
            if (arr[j].skor < arr[j + 1].skor) {
                // Proses Penukaran (Swap)
                let temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
            }
        }
    }
    return arr;
}

/**
 * 6. FUNGSI UNTUK MENAMPILKAN DATA LEADERBOARD KE TABEL
 * @param {Array} customList - Opsional. Array data khusus untuk ditampilkan (misalnya hasil pencarian)
 */
function renderLeaderboard(customList = null) {
    // Ambil data dari Local Storage
    let rawScores = JSON.parse(localStorage.getItem('tebak_angka_leaderboard')) || [];
    
    // Urutkan data menggunakan algoritma Bubble Sort terlebih dahulu
    let sortedScores = bubbleSortLeaderboard(rawScores);
    
    // Jika parameter customList diberikan (untuk pencarian), gunakan data tersebut
    let listToRender = customList !== null ? customList : sortedScores;
    
    // Kosongkan isi tabel terlebih dahulu
    leaderboardBody.innerHTML = "";
    
    // Jika tidak ada data skor
    if (listToRender.length === 0) {
        leaderboardBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--text-muted);">Belum ada data skor pemain.</td>
            </tr>
        `;
        return;
    }
    
    // Masukkan data satu per satu ke dalam elemen tabel HTML
    listToRender.forEach((item, index) => {
        // Jika listToRender adalah hasil pencarian, kita tetap bisa menampilkan indeks peringkat aslinya
        // Tapi di sini kita cukup tampilkan nomor urut tabel saja agar sederhana.
        let displayNo = index + 1;
        
        let row = document.createElement('tr');
        
        // Tambahkan efek highlight jika baris data ini dicari
        if (item.highlight) {
            row.classList.add('highlight');
        }
        
        row.innerHTML = `
            <td>${displayNo}</td>
            <td><strong>${escapeHTML(item.nama)}</strong></td>
            <td><span class="badge badge-${item.kesulitan.toLowerCase()}">${item.kesulitan}</span></td>
            <td>${item.percobaan} kali</td>
            <td style="font-weight: 700; color: var(--primary-blue);">${item.skor}</td>
        `;
        
        leaderboardBody.appendChild(row);
    });
}

/**
 * 7. ALGORITMA SEQUENTIAL SEARCH (Pencarian Berurutan/Linear)
 * Mencari pemain berdasarkan nama yang dimasukkan
 */
function searchPlayer() {
    const query = searchInput.value.trim().toLowerCase();
    
    // Validasi input pencarian
    if (query === "") {
        resetSearch();
        return;
    }
    
    // Ambil data skor leaderboard
    let rawScores = JSON.parse(localStorage.getItem('tebak_angka_leaderboard')) || [];
    let sortedScores = bubbleSortLeaderboard(rawScores);
    
    // Tampung hasil pencarian
    let searchResults = [];
    let found = false;
    
    // IMPLEMENTASI SEQUENTIAL SEARCH (Linear Search)
    // Melakukan pengecekan satu per satu dari indeks pertama (0) sampai indeks terakhir (n-1)
    for (let i = 0; i < sortedScores.length; i++) {
        const currentName = sortedScores[i].nama.toLowerCase();
        
        // Pengecekan apakah nama pemain mengandung teks pencarian (partial match)
        if (currentName.indexOf(query) !== -1) {
            found = true;
            // Buat salinan objek data dan tandai untuk highlight baris tabel
            let matchedItem = { ...sortedScores[i], highlight: true };
            searchResults.push(matchedItem);
        }
    }
    
    // Tampilkan feedback dan hasil pencarian
    if (found) {
        // Tampilkan feedback pencarian berhasil
        searchFeedbackEl.style.display = "block";
        searchFeedbackEl.className = "search-feedback success";
        searchFeedbackEl.textContent = `Ditemukan ${searchResults.length} data pemain dengan nama "${searchInput.value}".`;
        
        // Tampilkan tombol reset cari
        btnResetSearch.style.display = "inline-block";
        
        // Render leaderboard hanya menampilkan hasil pencarian
        renderLeaderboard(searchResults);
    } else {
        // Jika TIDAK ditemukan (sesuai spesifikasi: "Data pemain tidak ditemukan.")
        searchFeedbackEl.style.display = "block";
        searchFeedbackEl.className = "search-feedback";
        searchFeedbackEl.textContent = "Data pemain tidak ditemukan.";
        
        // Tampilkan tombol reset cari agar user bisa kembali melihat data penuh
        btnResetSearch.style.display = "inline-block";
        
        // Kosongkan baris tabel agar terlihat pencarian kosong
        leaderboardBody.innerHTML = `
            <tr>
                <td colspan="5" style="text-align: center; color: var(--color-error); font-weight: 500;">
                    Data pemain tidak ditemukan.
                </td>
            </tr>
        `;
    }
}

/**
 * 8. FUNGSI UNTUK RESET PENCARIAN
 * Mengembalikan tampilan leaderboard ke data penuh terurut
 */
function resetSearch() {
    searchInput.value = "";
    searchFeedbackEl.style.display = "none";
    btnResetSearch.style.display = "none";
    renderLeaderboard();
}

/**
 * 9. FUNGSI UNTUK MENGHAPUS SEMUA DATA LEADERBOARD
 * Menggunakan pengaman klik ganda interaktif untuk menghindari masalah confirm() diblokir oleh browser sandbox/iframe
 */
function clearAllScores() {
    if (!clearConfirmActive) {
        // Aktifkan mode konfirmasi pertama
        clearConfirmActive = true;
        btnClearScores.textContent = "⚠️ Yakin hapus? (Klik lagi)";
        btnClearScores.classList.remove('btn-danger-outline');
        btnClearScores.classList.add('btn-danger');
        
        // Atur waktu tunggu 3 detik sebelum reset ke semula
        clearTimer = setTimeout(() => {
            resetClearButtonState();
        }, 3000);
    } else {
        // Klik kedua (dalam < 3 detik): Hapus data
        clearTimeout(clearTimer);
        localStorage.removeItem('tebak_angka_leaderboard');
        resetSearch();
        resetClearButtonState();
    }
}

/**
 * Reset status tombol hapus data kembali ke keadaan awal
 */
function resetClearButtonState() {
    clearConfirmActive = false;
    btnClearScores.textContent = "🗑️ Hapus Semua Data";
    btnClearScores.classList.remove('btn-danger');
    btnClearScores.classList.add('btn-danger-outline');
}

/**
 * FUNGSI BANTUAN (UTILITY)
 * Mencegah XSS (Cross Site Scripting) saat memasukkan teks buatan user ke HTML
 */
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
