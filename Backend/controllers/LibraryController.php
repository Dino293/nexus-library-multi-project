<?php

class LibraryController {
    private PDO $db;
    private int $finePerDay = 2000;

    public function __construct(PDO $db) {
        $this->db = $db;
    }

    private function requireLogin(): array {
        if (!isset($_SESSION['user'])) {
            Response::json(['status' => 'error', 'message' => 'Silakan login terlebih dahulu.'], 401);
        }
        return $_SESSION['user'];
    }

    public function books(): void {
        $this->requireLogin();
        $projectId = (int)($_GET['project_id'] ?? 0);
        $stmt = $this->db->prepare('SELECT * FROM books WHERE project_id = ? ORDER BY id DESC');
        $stmt->execute([$projectId]);
        Response::json(['status' => 'ok', 'books' => $stmt->fetchAll()]);
    }

    public function addBook(): void {
        $user = $this->requireLogin();
        if (!in_array($user['role'], ['super_admin', 'admin_project', 'staff'], true)) {
            Response::json(['status' => 'error', 'message' => 'Hanya admin/petugas yang boleh menambah buku.'], 403);
        }

        $body = Response::getBody();
        $projectId = (int)($body['project_id'] ?? 0);
        $code = trim($body['code'] ?? '');
        $title = trim($body['title'] ?? '');
        $author = trim($body['author'] ?? '');
        $category = trim($body['category'] ?? 'Umum');
        $stock = max(0, (int)($body['stock'] ?? 1));

        if ($projectId <= 0 || $code === '' || $title === '' || $author === '') {
            Response::json(['status' => 'error', 'message' => 'Kode, judul, dan penulis wajib diisi.'], 400);
        }

        $stmt = $this->db->prepare(
            'INSERT INTO books (project_id, code, title, author, category, stock) VALUES (?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$projectId, $code, $title, $author, $category, $stock]);

        Response::json(['status' => 'ok', 'message' => 'Buku berhasil ditambahkan!'], 201);
    }

    public function borrow(): void {
        $user = $this->requireLogin();
        $body = Response::getBody();
        $projectId = (int)($body['project_id'] ?? 0);
        $bookId = (int)($body['book_id'] ?? 0);

        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare('SELECT id, stock FROM books WHERE id = ? AND project_id = ? FOR UPDATE');
            $stmt->execute([$bookId, $projectId]);
            $book = $stmt->fetch();

            if (!$book) {
                $this->db->rollBack();
                Response::json(['status' => 'error', 'message' => 'Buku tidak ditemukan.'], 404);
            }
            if ((int)$book['stock'] <= 0) {
                $this->db->rollBack();
                Response::json(['status' => 'error', 'message' => 'Stok buku habis!'], 400);
            }

            // Kurangi stok 1
            $update = $this->db->prepare('UPDATE books SET stock = stock - 1 WHERE id = ?');
            $update->execute([$bookId]);

            // Simpan pinjaman (batas kembali 7 hari dari hari ini)
            $borrowDate = date('Y-m-d');
            $dueDate = date('Y-m-d', strtotime('+7 days'));
            $insert = $this->db->prepare(
                'INSERT INTO borrowings (project_id, book_id, user_id, borrow_date, due_date, status) VALUES (?, ?, ?, ?, ?, "borrowed")'
            );
            $insert->execute([$projectId, $bookId, $user['id'], $borrowDate, $dueDate]);

            $this->db->commit();
            Response::json([
                'status' => 'ok',
                'message' => "Buku berhasil dipinjam! Batas kembali: {$dueDate}"
            ], 201);
        } catch (Throwable $e) {
            $this->db->rollBack();
            Response::json(['status' => 'error', 'message' => 'Gagal memproses peminjaman.'], 500);
        }
    }

    public function borrowings(): void {
        $user = $this->requireLogin();
        $projectId = (int)($_GET['project_id'] ?? 0);

        if (in_array($user['role'], ['super_admin', 'admin_project', 'staff'], true)) {
            $stmt = $this->db->prepare(
                'SELECT b.*, bk.title AS book_title, bk.code AS book_code, u.name AS borrower_name
                 FROM borrowings b
                 JOIN books bk ON bk.id = b.book_id
                 JOIN users u ON u.id = b.user_id
                 WHERE b.project_id = ?
                 ORDER BY b.id DESC'
            );
            $stmt->execute([$projectId]);
        } else {
            $stmt = $this->db->prepare(
                'SELECT b.*, bk.title AS book_title, bk.code AS book_code, u.name AS borrower_name
                 FROM borrowings b
                 JOIN books bk ON bk.id = b.book_id
                 JOIN users u ON u.id = b.user_id
                 WHERE b.project_id = ? AND b.user_id = ?
                 ORDER BY b.id DESC'
            );
            $stmt->execute([$projectId, $user['id']]);
        }

        Response::json(['status' => 'ok', 'borrowings' => $stmt->fetchAll()]);
    }

    public function returnBook(): void {
        $user = $this->requireLogin();
        $body = Response::getBody();
        $borrowingId = (int)($body['borrowing_id'] ?? 0);

        $this->db->beginTransaction();
        try {
            $stmt = $this->db->prepare('SELECT * FROM borrowings WHERE id = ? FOR UPDATE');
            $stmt->execute([$borrowingId]);
            $borrowing = $stmt->fetch();

            if (!$borrowing || $borrowing['status'] === 'returned') {
                $this->db->rollBack();
                Response::json(['status' => 'error', 'message' => 'Data pinjaman tidak ditemukan atau sudah dikembalikan.'], 400);
            }

            // Anggota biasa hanya boleh kembalikan miliknya sendiri
            if ($user['role'] === 'participant' && (int)$borrowing['user_id'] !== $user['id']) {
                $this->db->rollBack();
                Response::json(['status' => 'error', 'message' => 'Akses ditolak.'], 403);
            }

            // Hitung denda otomatis jika telat
            $today = new DateTime(date('Y-m-d'));
            $due = new DateTime($borrowing['due_date']);
            $lateDays = ($today > $due) ? (int)$due->diff($today)->days : 0;
            $fine = $lateDays * $this->finePerDay;

            $updBorrow = $this->db->prepare(
                'UPDATE borrowings SET return_date = ?, fine_amount = ?, status = "returned" WHERE id = ?'
            );
            $updBorrow->execute([$today->format('Y-m-d'), $fine, $borrowingId]);

            // Kembalikan stok buku +1
            $updBook = $this->db->prepare('UPDATE books SET stock = stock + 1 WHERE id = ?');
            $updBook->execute([$borrowing['book_id']]);

            $this->db->commit();
            $msg = $fine > 0
                ? "Buku dikembalikan (telat {$lateDays} hari). Denda: Rp" . number_format($fine, 0, ',', '.')
                : 'Buku dikembalikan tepat waktu. Denda: Rp0';

            Response::json(['status' => 'ok', 'message' => $msg, 'fine_amount' => $fine]);
        } catch (Throwable $e) {
            $this->db->rollBack();
            Response::json(['status' => 'error', 'message' => 'Gagal memproses pengembalian.'], 500);
        }
    }
}
