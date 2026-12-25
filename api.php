<?php
require_once __DIR__ . '/db.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function respond(int $status, array $data): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR);
    exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    header('Allow: GET');
    respond(405, ['message' => 'Only GET requests are supported.']);
}
$random = isset($_GET['random']) && $_GET['random'] === '1';
$raw = $_GET['word'] ?? '';
$word = is_string($raw) ? strtolower(trim($raw)) : '';
if (!$random && (strlen($word) > 50 || !preg_match('/^[a-z]+(?:[ -][a-z]+)*$/D', $word))) {
    respond(400, ['message' => 'Enter a valid English word (up to 50 characters).']);
}
try {
    $pdo = database();
    if ($random) {
        $statement = $pdo->query('SELECT id, word, part_of_speech, definition, example FROM words ORDER BY RAND() LIMIT 1');
    } else {
        $statement = $pdo->prepare('SELECT id, word, part_of_speech, definition, example FROM words WHERE word = ?');
        $statement->execute([$word]);
    }
    $entry = $statement->fetch();
    if (!$entry) {
        respond(404, ['message' => 'Word not found.']);
    }
    $statement = $pdo->prepare('SELECT synonym FROM synonyms WHERE word_id = ? ORDER BY id');
    $statement->execute([$entry['id']]);
    $entry['synonyms'] = $statement->fetchAll(PDO::FETCH_COLUMN);
    unset($entry['id']);
    respond(200, ['entry' => $entry]);
} catch (Throwable $error) {
    error_log('Wordwell database error: ' . $error->getMessage());
    respond(503, ['message' => 'The dictionary database is unavailable. Check the server configuration.']);
}
