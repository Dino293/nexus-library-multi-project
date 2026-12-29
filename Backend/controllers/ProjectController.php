<?php

class ProjectController {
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
        $user = $this->requireLogin();

        if ($user['role'] === 'super_admin') {
            $stmt = $this->db->query('SELECT * FROM projects ORDER BY id DESC');
        } else {
            $stmt = $this->db->query("SELECT * FROM projects WHERE status = 'active' AND is_public = 1 ORDER BY id DESC");
        }

        Response::json(['status' => 'ok', 'projects' => $stmt->fetchAll()]);
    }

    public function store(): void {
        $user = $this->requireLogin();
        if ($user['role'] !== 'super_admin') {
            Response::json(['status' => 'error', 'message' => 'Hanya Super Admin yang boleh membuat proyek.'], 403);
        }

        $body = Response::getBody();
        $name = trim($body['name'] ?? '');
        $description = trim($body['description'] ?? '');
        $moduleType = $body['module_type'] ?? 'library';

        if ($name === '') {
            Response::json(['status' => 'error', 'message' => 'Nama proyek wajib diisi.'], 400);
        }

        // Ubah nama jadi slug rapi (misal "Keuangan Denda" -> "keuangan-denda")
        $slug = strtolower(trim(preg_replace('/[^A-Za-z0-9-]+/', '-', $name), '-'));
        $allowedTypes = ['library', 'finance', 'regulation', 'event'];
        if (!in_array($moduleType, $allowedTypes, true)) {
            $moduleType = 'library';
        }

        $stmt = $this->db->prepare(
            'INSERT INTO projects (name, slug, description, module_type, is_public, status, created_by) VALUES (?, ?, ?, ?, 1, "active", ?)'
        );
        try {
            $stmt->execute([$name, $slug, $description, $moduleType, $user['id']]);
        } catch (PDOException $e) {
            Response::json(['status' => 'error', 'message' => 'Nama/slug proyek sudah ada.'], 409);
        }

        Response::json([
            'status' => 'ok',
            'message' => 'Proyek anak berhasil dibuat!',
            'slug' => $slug
        ], 201);
    }

    public function toggleStatus(): void {
        $user = $this->requireLogin();
        if ($user['role'] !== 'super_admin') {
            Response::json(['status' => 'error', 'message' => 'Akses ditolak.'], 403);
        }

        $body = Response::getBody();
        $id = (int)($body['id'] ?? 0);
        $status = ($body['status'] ?? '') === 'inactive' ? 'inactive' : 'active';

        $stmt = $this->db->prepare('UPDATE projects SET status = ? WHERE id = ?');
        $stmt->execute([$status, $id]);

        Response::json(['status' => 'ok', 'message' => 'Status proyek diperbarui.']);
    }
}
