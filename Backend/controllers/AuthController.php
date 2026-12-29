<?php

class AuthController {
    private PDO $db;

    public function __construct(PDO $db) {
        $this->db = $db;
    }

    public function register(): void {
        $body = Response::getBody();
        $name = trim($body['name'] ?? '');
        $email = trim($body['email'] ?? '');
        $password = $body['password'] ?? '';

        if ($name === '' || $email === '' || strlen($password) < 6) {
            Response::json(['status' => 'error', 'message' => 'Nama, email, dan password minimal 6 huruf wajib diisi.'], 400);
        }

        // Cek apakah email sudah dipakai
        $check = $this->db->prepare('SELECT id FROM users WHERE email = ?');
        $check->execute([$email]);
        if ($check->fetch()) {
            Response::json(['status' => 'error', 'message' => 'Email sudah terdaftar.'], 409);
        }

        // Jika ini user pertama di database, otomatis jadi super_admin
        $count = (int) $this->db->query('SELECT COUNT(*) FROM users')->fetchColumn();
        $role = ($count === 0) ? 'super_admin' : 'participant';

        $hashed = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $this->db->prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
        $stmt->execute([$name, $email, $hashed, $role]);

        Response::json([
            'status' => 'ok',
            'message' => 'Pendaftaran berhasil!',
            'role' => $role
        ], 201);
    }

    public function login(): void {
        $body = Response::getBody();
        $email = trim($body['email'] ?? '');
        $password = $body['password'] ?? '';

        $stmt = $this->db->prepare('SELECT id, name, email, password, role, is_active FROM users WHERE email = ?');
        $stmt->execute([$email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($password, $user['password'])) {
            Response::json(['status' => 'error', 'message' => 'Email atau password salah.'], 401);
        }

        if ((int)$user['is_active'] !== 1) {
            Response::json(['status' => 'error', 'message' => 'Akun sedang dinonaktifkan.'], 403);
        }

        $_SESSION['user'] = [
            'id' => (int)$user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'role' => $user['role'],
        ];

        Response::json([
            'status' => 'ok',
            'message' => 'Login berhasil!',
            'user' => $_SESSION['user']
        ]);
    }

    public function me(): void {
        if (!isset($_SESSION['user'])) {
            Response::json(['status' => 'error', 'message' => 'Belum login.'], 401);
        }
        Response::json(['status' => 'ok', 'user' => $_SESSION['user']]);
    }

    public function logout(): void {
        session_destroy();
        Response::json(['status' => 'ok', 'message' => 'Berhasil logout.']);
    }
}
