<?php

class Database {
    private string $host = '127.0.0.1';
    private string $dbName = 'nexus_library';
    private string $username = 'root';
    private string $password = ''; // Bawaan Laragon memang kosong

    public function connect(): PDO {
        $dsn = "mysql:host={$this->host};dbname={$this->dbName};charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ];
        return new PDO($dsn, $this->username, $this->password, $options);
    }
}
