<?php

declare(strict_types=1);

const PAGES_DIR = '/var/lib/pages/pages';
const MAX_UPLOAD_BYTES = 2_000_000;

header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');
header('Referrer-Policy: same-origin');

function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function sendJson(int $status, array $payload): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function requireMethod(string $allowed, string ...$methods): void
{
    if (in_array($_SERVER['REQUEST_METHOD'], $methods, true)) {
        return;
    }

    header('Allow: ' . $allowed);
    sendJson(405, ['error' => 'Method not allowed']);
}

function validFilename(string $name): bool
{
    if (preg_match('/\A[A-Za-z0-9][A-Za-z0-9_-]{0,63}\.[A-Za-z0-9]{1,8}\z/', $name) !== 1) {
        return false;
    }

    $ext = strtolower(pathinfo($name, PATHINFO_EXTENSION));

    return in_array($ext, ['txt', 'md', 'css', 'json', 'csv', 'png', 'jpg', 'jpeg', 'webp'], true);
}

function pagePath(string $name): ?string
{
    $path = PAGES_DIR . '/' . $name;

    if (!validFilename($name) || is_link($path) || !is_file($path)) {
        return null;
    }

    return $path;
}

function isImageFile(string $name): bool
{
    return in_array(strtolower(pathinfo($name, PATHINFO_EXTENSION)), ['png', 'jpg', 'jpeg', 'webp'], true);
}

function listPages(): array
{
    $pages = [];

    foreach (scandir(PAGES_DIR) ?: [] as $entry) {
        $path = pagePath($entry);

        if ($path === null) {
            continue;
        }

        $pages[] = [
            'name' => $entry,
            'size' => filesize($path),
            'isImage' => isImageFile($entry),
        ];
    }

    usort($pages, fn (array $a, array $b): int => strnatcasecmp($a['name'], $b['name']));

    return $pages;
}

function formatBytes(int $bytes): string
{
    if ($bytes < 1000) {
        return $bytes . ' B';
    }

    if ($bytes < 1_000_000) {
        return number_format($bytes / 1000, $bytes < 10_000 ? 1 : 0) . ' KB';
    }

    return number_format($bytes / 1_000_000, 1) . ' MB';
}

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH) ?: '/';

if ($path === '/health') {
    if ($method !== 'GET' && $method !== 'HEAD') {
        header('Allow: GET, HEAD');
        http_response_code(405);
        exit;
    }

    header('Content-Type: text/plain; charset=utf-8');
    echo "OK\n";
    exit;
}

if ($path === '/api/flag') {
    requireMethod('GET', 'GET');

    $token = null;
    include PAGES_DIR . '/secret.php';
    $providedToken = $_GET['token'] ?? null;

    if (!is_string($token) || !is_string($providedToken) || !hash_equals($token, $providedToken)) {
        sendJson(403, ['error' => 'Forbidden']);
    }

    header('Content-Type: text/plain; charset=utf-8');
    readfile('/flag');
    exit;
}

if ($path === '/api/pages') {
    requireMethod('GET', 'GET');
    sendJson(200, ['pages' => listPages()]);
}

if ($path === '/api/upload') {
    requireMethod('POST', 'POST');

    if (!isset($_FILES['file'])) {
        if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_UPLOAD_BYTES) {
            sendJson(413, ['error' => 'File exceeds the 2 MB limit']);
        }

        sendJson(400, ['error' => 'Choose a file to upload']);
    }

    $upload = $_FILES['file'];

    if ($upload['error'] === UPLOAD_ERR_INI_SIZE || $upload['error'] === UPLOAD_ERR_FORM_SIZE) {
        sendJson(413, ['error' => 'File exceeds the 2 MB limit']);
    }

    if ($upload['error'] !== UPLOAD_ERR_OK) {
        sendJson(400, ['error' => 'Upload failed, try again']);
    }

    if ($upload['size'] <= 0) {
        sendJson(400, ['error' => 'File is empty']);
    }

    if ($upload['size'] > MAX_UPLOAD_BYTES) {
        sendJson(413, ['error' => 'File exceeds the 2 MB limit']);
    }

    $name = $upload['name'];

    if (str_contains($name, '/') || str_contains($name, '\\') || str_contains($name, "\0")) {
        sendJson(400, ['error' => 'Use a simple filename with letters, numbers, hyphens, or underscores']);
    }

    if (!validFilename($name)) {
        sendJson(415, ['error' => 'Allowed types: TXT, MD, CSS, JSON, CSV, PNG, JPG, JPEG, or WEBP']);
    }

    $destination = PAGES_DIR . '/' . $name;

    if (!move_uploaded_file($upload['tmp_name'], $destination)) {
        sendJson(500, ['error' => 'Unable to save the uploaded file']);
    }

    chmod($destination, 0600);

    sendJson(201, [
        'page' => [
            'name' => $name,
            'size' => filesize($destination),
            'isImage' => isImageFile($name),
        ],
    ]);
}

if (preg_match('#\A/api/pages/([^/]+)/(raw|download)\z#', $path, $matches) === 1) {
    requireMethod('GET, HEAD', 'GET', 'HEAD');

    $name = rawurldecode($matches[1]);

    if (!validFilename($name)) {
        sendJson(400, ['error' => 'Invalid filename']);
    }

    $filePath = pagePath($name);

    if ($filePath === null) {
        sendJson(404, ['error' => 'Page not found']);
    }

    $isDownload = $matches[2] === 'download';
    $mime = $isDownload ? 'application/octet-stream' : match (strtolower(pathinfo($name, PATHINFO_EXTENSION))) {
        'png' => 'image/png',
        'jpg', 'jpeg' => 'image/jpeg',
        'webp' => 'image/webp',
        default => 'text/plain; charset=utf-8',
    };

    header('Content-Type: ' . $mime);

    if ($isDownload) {
        header('Content-Disposition: attachment; filename="' . $name . '"');
    }

    header('Content-Length: ' . filesize($filePath));

    if ($method === 'GET') {
        readfile($filePath);
    }

    exit;
}

if (preg_match('#\A/api/pages/([^/]+)\z#', $path, $matches) === 1) {
    requireMethod('DELETE', 'DELETE');

    $name = rawurldecode($matches[1]);

    if (!validFilename($name)) {
        sendJson(400, ['error' => 'Invalid filename']);
    }

    $filePath = pagePath($name);

    if ($filePath === null) {
        sendJson(404, ['error' => 'Page not found']);
    }

    if (!unlink($filePath)) {
        sendJson(500, ['error' => 'Unable to remove the page']);
    }

    sendJson(200, ['deleted' => $name]);
}

if ($path !== '/') {
    http_response_code(404);
    header('Content-Type: text/plain; charset=utf-8');
    echo "Not found\n";
    exit;
}

if ($method !== 'GET' && $method !== 'HEAD') {
    header('Allow: GET, HEAD');
    http_response_code(405);
    exit;
}

$pages = listPages();
$requestedPage = $_GET['page'] ?? null;
$pageNotFound = false;
$selectedPage = $pages[0] ?? null;
$isReading = false;
$selectedContent = '';

if (is_string($requestedPage) && $requestedPage !== '') {
    $isReading = true;
    $selectedPage = null;

    foreach ($pages as $item) {
        if ($item['name'] === $requestedPage) {
            $selectedPage = $item;
            break;
        }
    }

    $isUploadedPage = $selectedPage !== null;

    if (!$isUploadedPage) {
        $selectedPage = ['name' => $requestedPage, 'size' => 0, 'isImage' => false];
    }

    if ($isUploadedPage) {
        if (!$selectedPage['isImage']) {
            $selectedContent = file_get_contents(pagePath($selectedPage['name'])) ?: '';
        }
    } else {
        ob_start();
        include $requestedPage . '.php';
        $selectedContent = ob_get_clean();
    }
} elseif ($selectedPage !== null && !$selectedPage['isImage']) {
    $selectedContent = file_get_contents(pagePath($selectedPage['name'])) ?: '';
}

$pageTitle = match (true) {
    $pageNotFound => 'Not found - Pages',
    $selectedPage !== null => $selectedPage['name'] . ' - Pages',
    default => 'Pages',
};

$host = strtolower(explode(':', $_SERVER['HTTP_HOST'] ?? '', 2)[0]);
$assetBase = $host === 'challenge.internal' ? 'https://cdn.internal/' : './assets/';

header('Content-Type: text/html; charset=utf-8');
require __DIR__ . '/../templates/layout.php';
