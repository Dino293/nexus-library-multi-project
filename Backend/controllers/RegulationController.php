<?php

class RegulationController {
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
            'SELECT * FROM regulations WHERE project_id = ? ORDER BY year DESC, id DESC'
        );
        $stmt->execute([$projectId]);
        Response::json(['status' => 'ok', 'regulations' => $stmt->fetchAll()]);
    }

    public function store(): void {
        $user = $this->requireLogin();
        if (!in_array($user['role'], ['super_admin', 'admin_project', 'staff'], true)) {
            Response::json(['status' => 'error', 'message' => 'Hanya admin/petugas yang boleh menambah peraturan.'], 403);
        }

        $body = Response::getBody();
        $projectId = (int)($body['project_id'] ?? 0);
        $regNumber = trim($body['reg_number'] ?? '');
        $year = (int)($body['year'] ?? date('Y'));
        $category = trim($body['category'] ?? 'Umum');
        $title = trim($body['title'] ?? '');
        $summary = trim($body['summary'] ?? '');

        if ($projectId <= 0 || $regNumber === '' || $title === '') {
            Response::json(['status' => 'error', 'message' => 'Nomor dan judul peraturan wajib diisi.'], 400);
        }

        $stmt = $this->db->prepare(
            'INSERT INTO regulations (project_id, reg_number, year, category, title, summary, created_by)
             VALUES (?, ?, ?, ?, ?, ?, ?)'
        );
        $stmt->execute([$projectId, $regNumber, $year, $category, $title, $summary, $user['id']]);

        Response::json(['status' => 'ok', 'message' => 'Peraturan/SOP berhasil ditambahkan!'], 201);
    }

    public function destroy(): void {
        $user = $this->requireLogin();
        if (!in_array($user['role'], ['super_admin', 'admin_project'], true)) {
            Response::json(['status' => 'error', 'message' => 'Hanya admin yang boleh menghapus peraturan.'], 403);
        }

        $body = Response::getBody();
        $id = (int)($body['id'] ?? 0);

        $stmt = $this->db->prepare('DELETE FROM regulations WHERE id = ?');
        $stmt->execute([$id]);

        Response::json(['status' => 'ok', 'message' => 'Peraturan berhasil dihapus.']);
    }
}
