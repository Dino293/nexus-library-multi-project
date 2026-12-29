<?php
session_start();

require_once __DIR__ . '/helpers/Response.php';
require_once __DIR__ . '/config/Database.php';
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/ProjectController.php';
require_once __DIR__ . '/controllers/LibraryController.php';
require_once __DIR__ . '/controllers/FinanceController.php';
require_once __DIR__ . '/controllers/RegulationController.php';

Response::setupCors();

try {
    $db = (new Database())->connect();
} catch (PDOException $e) {
    Response::json(['status' => 'error', 'message' => 'Gagal konek database: ' . $e->getMessage()], 500);
}

$route = $_GET['route'] ?? 'health';
$method = $_SERVER['REQUEST_METHOD'];

$auth = new AuthController($db);
$project = new ProjectController($db);
$library = new LibraryController($db);
$finance = new FinanceController($db);
$regulation = new RegulationController($db);

if ($route === 'health') {
    Response::json(['status' => 'ok', 'message' => 'API NEXUS Library & Database tersambung!']);
} elseif ($route === 'auth/register' && $method === 'POST') {
    $auth->register();
} elseif ($route === 'auth/login' && $method === 'POST') {
    $auth->login();
} elseif ($route === 'auth/me' && $method === 'GET') {
    $auth->me();
} elseif ($route === 'auth/logout' && $method === 'POST') {
    $auth->logout();
} elseif ($route === 'projects' && $method === 'GET') {
    $project->index();
} elseif ($route === 'projects' && $method === 'POST') {
    $project->store();
} elseif ($route === 'projects/status' && $method === 'PUT') {
    $project->toggleStatus();
} elseif ($route === 'library/books' && $method === 'GET') {
    $library->books();
} elseif ($route === 'library/books' && $method === 'POST') {
    $library->addBook();
} elseif ($route === 'library/borrow' && $method === 'POST') {
    $library->borrow();
} elseif ($route === 'library/borrowings' && $method === 'GET') {
    $library->borrowings();
} elseif ($route === 'library/return' && $method === 'POST') {
    $library->returnBook();
    } elseif ($route === 'finance/transactions' && $method === 'GET') {
    $finance->index();
} elseif ($route === 'finance/transactions' && $method === 'POST') {
    $finance->store();
} elseif ($route === 'finance/transactions' && $method === 'DELETE') {
    $finance->destroy();
} elseif ($route === 'regulations' && $method === 'GET') {
    $regulation->index();
} elseif ($route === 'regulations' && $method === 'POST') {
    $regulation->store();
} elseif ($route === 'regulations' && $method === 'DELETE') {
    $regulation->destroy();

} else {
    Response::json(['status' => 'error', 'message' => 'Endpoint tidak ditemukan.'], 404);
}
