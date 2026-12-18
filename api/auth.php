
<?php
require_once __DIR__ . '/db.php';

if (session_status() === PHP_SESSION_NONE) {
    ini_set('session.use_strict_mode', '1');
    session_start();
}

header('Content-Type: application/json; charset=utf-8');

function respond($success, $message, $data = [], $status = 200) {
    http_response_code($status);
    echo json_encode([
        'success' => $success,
        'message' => $message,
        'data' => $data
    ]);
    exit;
}

$action = $_POST['action'] ?? '';

if ($action === 'login') {

    $identifier = trim($_POST['identifier'] ?? '');
    $password = $_POST['password'] ?? '';
    $requestedRole = strtolower(trim($_POST['role'] ?? ''));

    if ($identifier === '' || $password === '') {
        respond(false, 'Please enter your email/student ID and password.', [], 400);
    }

    $sql = "SELECT
                id,
                student_id,
                full_name,
                email,
                password_hash,
                role,
                status,
                course,
                year_section
            FROM users
            WHERE email = ? OR student_id = ?
            LIMIT 1";

    try {
        $stmt = $conn->prepare($sql);
        $stmt->bind_param('ss', $identifier, $identifier);
        $stmt->execute();

        $result = $stmt->get_result();
        $user = $result->fetch_assoc();
        $stmt->close();

        if (!$user || !password_verify($password, $user['password_hash'])) {
            respond(false, 'Invalid login credentials.', [], 401);
        }

        if ($user['status'] !== 'active') {
            respond(false, 'Your account is inactive. Contact the administrator.', [], 403);
        }

        $allowedRoles = ['student', 'parent', 'teacher', 'admin'];

        if (!in_array($user['role'], $allowedRoles, true)) {
            respond(false, 'Invalid account role.', [], 403);
        }

        if (
            $requestedRole !== '' &&
            $requestedRole !== $user['role']
        ) {
            respond(false, 'This account does not have the selected role.', [], 403);
        }

        session_regenerate_id(true);

        $_SESSION['user_id'] = (int)$user['id'];
        $_SESSION['user_role'] = $user['role'];
        $_SESSION['user_name'] = $user['full_name'];
        $_SESSION['user_email'] = $user['email'];

        respond(true, 'Login successful.', [
            'id' => (int)$user['id'],
            'student_id' => $user['student_id'],
            'name' => $user['full_name'],
            'email' => $user['email'],
            'role' => $user['role'],
            'course' => $user['course'],
            'year_section' => $user['year_section']
        ]);

    } catch (mysqli_sql_exception $e) {
        error_log('OMSU Login Error: ' . $e->getMessage());
        respond(false, 'Unable to process login.', [], 500);
    }
}

if ($action === 'me') {
    if (!isset($_SESSION['user_id'])) {
        respond(false, 'Not logged in.', [], 401);
    }

    respond(true, 'Session active.', [
        'id' => $_SESSION['user_id'],
        'name' => $_SESSION['user_name'],
        'email' => $_SESSION['user_email'],
        'role' => $_SESSION['user_role']
    ]);
}

if ($action === 'logout') {
    $_SESSION = [];

    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();

        setcookie(
            session_name(),
            '',
            time() - 42000,
            $params['path'],
            $params['domain'],
            $params['secure'],
            $params['httponly']
        );
    }

    session_destroy();

    respond(true, 'Logged out successfully.');
}

respond(false, 'Invalid action.', [], 400);
