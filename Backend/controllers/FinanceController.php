<?php

class FinanceController {
    private PDO $db;

    public function __construct(PDO $db) {
        $this->db = $db;
    }

    private function requireLogin(): array {
        if (!isset($_SESSION['user'])) {
            Response::json(['status' => 'error', 'message' => 'Silakan login terlebih dahulu.'], 401);
        }
        return $_SESSION['user'];
    }

    public function index(): void {
        $this->requireLogin();
        $projectId = (int)($_GET['project_id'] ?? 0);

        $stmt = $this->db->prepare(
            'SELECT * FROM finance_transactions WHERE project_id = ? ORDER BY transaction_date DESC, id DESC'
        );
        $stmt->execute([$projectId]);
        $transactions = $stmt->fetchAll();

        $totalIncome = 0;
        $totalExpense = 0;
        foreach ($transactions as $t) {
            if ($t['type'] === 'income') {
                $totalIncome += (int)$t['amount'];
            } else {
                $totalExpense += (int)$t['amount'];
            }
        }

        Response::json([
            'status' => 'ok',
            'summary' => [
                'total_income' => $totalIncome,
                'total_expense' => $totalExpense,
                'balance' => $totalIncome - $totalExpense,
            ],
            'transactions' => $transactions,
        ]);
    }

    public function store(): void {
        $user = $this->requireLogin();
        if (!in_array($user['role'], ['super_admin', 'admin_project', 'staff'], true)) {
            Response::json(['status' => 'error', 'message' => 'Hanya admin/petugas yang boleh mencatat transaksi.'], 403);
        }

        $body = Response::getBody();
        $projectId = (int)($body['project_id'] ?? 0);
        $type = ($body['type'] ?? '') === 'expense' ? 'expense' : 'income';
        $category = trim($body['category'] ?? 'Umum');
        $description = trim($body['description'] ?? '');
        $amount = (int)($body['amount'] ?? 0);
        $date = trim($body['transaction_date'] ?? date('Y-m-d'));

        if ($projectId <= 0 || $description === '' || $amount <= 0) {
            Response::json(['status' => 'error', 'message' => 'Keterangan dan nominal lebih dari 0 wajib diisi.'], 400);
        }

        $stmt = $this->db->prepare(
            'INSERT INTO finance_transactions (project_id, type, category, description, amount, transaction_date, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$projectId, $type, $category, $description, $amount, $date, $user['id']]);

        Response::json(['status' => 'ok', 'message' => 'Transaksi keuangan berhasil disimpan!'], 201);
    }

    public function destroy(): void {
        $user = $this->requireLogin();
        if (!in_array($user['role'], ['super_admin', 'admin_project'], true)) {
            Response::json(['status' => 'error', 'message' => 'Hanya admin yang boleh menghapus transaksi.'], 403);
        }

        $body = Response::getBody();
        $id = (int)($body['id'] ?? 0);

        $stmt = $this->db->prepare('DELETE FROM finance_transactions WHERE id = ?');
        $stmt->execute([$id]);

        Response::json(['status' => 'ok', 'message' => 'Transaksi berhasil dihapus.']);
    }
}
