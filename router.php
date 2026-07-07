<?php
$path = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);
$file = $_SERVER["DOCUMENT_ROOT"] . $path;

if (file_exists($file) && !is_dir($file)) {
    return false; // Serve file as is
}

if (file_exists($file . '.php')) {
    require $file . '.php';
} else {
    http_response_code(404);
    echo "404 Not Found";
}
?>
