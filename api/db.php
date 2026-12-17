
<?php
/*
|--------------------------------------------------------------------------
| OMSU DATABASE CONNECTION
|--------------------------------------------------------------------------
| Connects to the existing InfinityFree MySQL database.
*/

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

define('DB_HOST', 'faceve.kesug.com');
define('DB_USER', 'if0_43481356');
define('DB_PASS', 'faceve.kesug.com/htdocs');
define('DB_NAME', 'if0_43481356_faceverification');

try {
    $conn = new mysqli(
        DB_HOST,
        DB_USER,
        DB_PASS,
        DB_NAME
    );

    $conn->set_charset('utf8mb4');

} catch (mysqli_sql_exception $e) {
    error_log('OMSU Database Error: ' . $e->getMessage());

    http_response_code(500);
    exit('Database connection failed. Please contact the administrator.');
}
