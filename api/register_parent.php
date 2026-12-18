
<?php
header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/db.php';

function respond($success, $message, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode([
        'success' => $success,
        'message' => $message
    ]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Invalid request method.', 405);
}

$firstName = trim($_POST['firstName'] ?? '');
$middleName = trim($_POST['middleName'] ?? '');
$lastName = trim($_POST['lastName'] ?? '');
$email = strtolower(trim($_POST['email'] ?? ''));
$contact = trim($_POST['contact'] ?? '');
$studentID = trim($_POST['studentID'] ?? '');
$gender = trim($_POST['gender'] ?? '');
$relationship = trim($_POST['relationship'] ?? '');
$password = $_POST['password'] ?? '';
$confirmPassword = $_POST['confirmPassword'] ?? '';

if (
    $firstName === '' ||
    $lastName === '' ||
    $email === '' ||
    $contact === '' ||
    $studentID === '' ||
    $gender === '' ||
    $relationship === '' ||
    $password === ''
) {
    respond(false, 'Please complete all required fields.', 400);
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.', 400);
}

if (!preg_match('/^09[0-9]{9}$/', $contact)) {
    respond(false, 'Enter a valid 11-digit contact number starting with 09.', 400);
}

if (strlen($password) < 8) {
    respond(false, 'Password must contain at least 8 characters.', 400);
}

if ($password !== $confirmPassword) {
    respond(false, 'Passwords do not match.', 400);
}

$allowedGenders = ['Male', 'Female', 'Prefer not to say'];
$allowedRelationships = ['Mother', 'Father', 'Guardian', 'Other'];

if (!in_array($gender, $allowedGenders, true)) {
    respond(false, 'Invalid gender selection.', 400);
}

if (!in_array($relationship, $allowedRelationships, true)) {
    respond(false, 'Invalid relationship selection.', 400);
}

$fullName = trim(
    $firstName . ' ' .
    ($middleName !== '' ? $middleName . ' ' : '') .
    $lastName
);

$uploadedPath = null;
$absoluteFilePath = null;

try {
    // Check whether the child exists.
    $studentQuery = $conn->prepare(
        "SELECT id FROM students WHERE student_id = ? LIMIT 1"
    );
    $studentQuery->bind_param("s", $studentID);
    $studentQuery->execute();

    $studentResult = $studentQuery->get_result();
    $student = $studentResult->fetch_assoc();
    $studentQuery->close();

    if (!$student) {
        respond(false, 'Student ID not found. Please check your child’s Student ID.', 404);
    }

    $childDatabaseID = (int)$student['id'];

    // Check duplicate email.
    $emailQuery = $conn->prepare(
        "SELECT id FROM accounts WHERE email = ? LIMIT 1"
    );
    $emailQuery->bind_param("s", $email);
    $emailQuery->execute();

    $emailResult = $emailQuery->get_result();
    $existingEmail = $emailResult->fetch_assoc();
    $emailQuery->close();

    if ($existingEmail) {
        respond(false, 'This email address is already registered.', 409);
    }

    // Optional profile picture upload.
    if (
        isset($_FILES['profilePicture']) &&
        $_FILES['profilePicture']['error'] !== UPLOAD_ERR_NO_FILE
    ) {
        if ($_FILES['profilePicture']['error'] !== UPLOAD_ERR_OK) {
            respond(false, 'Profile picture upload failed.', 400);
        }

        $file = $_FILES['profilePicture'];

        if ($file['size'] > 5 * 1024 * 1024) {
            respond(false, 'Profile picture must be 5MB or smaller.', 400);
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mimeType = $finfo->file($file['tmp_name']);

        $allowedTypes = [
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp'
        ];

        if (!isset($allowedTypes[$mimeType])) {
            respond(false, 'Only JPG, PNG, and WEBP images are allowed.', 400);
        }

        $uploadDirectory = __DIR__ . '/../uploads/parent_profiles/';

        if (
            !is_dir($uploadDirectory) &&
            !mkdir($uploadDirectory, 0755, true)
        ) {
            respond(false, 'Unable to create the profile picture folder.', 500);
        }

        // Prevent directory listing and block script execution.
        $htaccess = $uploadDirectory . '.htaccess';

        if (!file_exists($htaccess)) {
            @file_put_contents(
                $htaccess,
                "Options -Indexes\n<FilesMatch \"\\.(php|phtml|phar)$\">\nRequire all denied\n</FilesMatch>"
            );
        }

        $fileName = bin2hex(random_bytes(16)) . '.' . $allowedTypes[$mimeType];

        $absoluteFilePath = $uploadDirectory . $fileName;
        $uploadedPath = 'uploads/parent_profiles/' . $fileName;

        if (!move_uploaded_file($file['tmp_name'], $absoluteFilePath)) {
            respond(false, 'Unable to save the profile picture.', 500);
        }
    }

    $passwordHash = password_hash($password, PASSWORD_DEFAULT);

    // Save Parent account and child relationship together.
    $conn->begin_transaction();

    $accountQuery = $conn->prepare(
        "INSERT INTO accounts
        (name, email, password_hash, role, sex, contact_number, profile_picture)
        VALUES (?, ?, ?, 'parent', ?, ?, ?)"
    );

    $accountQuery->bind_param(
        "ssssss",
        $fullName,
        $email,
        $passwordHash,
        $gender,
        $contact,
        $uploadedPath
    );

    $accountQuery->execute();
    $parentAccountID = (int)$conn->insert_id;
    $accountQuery->close();

    $linkQuery = $conn->prepare(
        "INSERT INTO parent_student
        (parent_account_id, student_id, relationship)
        VALUES (?, ?, ?)"
    );

    $linkQuery->bind_param(
        "iis",
        $parentAccountID,
        $childDatabaseID,
        $relationship
    );

    $linkQuery->execute();
    $linkQuery->close();

    $conn->commit();

    respond(
        true,
        'Registration submitted successfully! Your account is pending approval.'
    );

} catch (Throwable $e) {
    try {
        $conn->rollback();
    } catch (Throwable $ignored) {
        // No active transaction to roll back.
    }

    if ($absoluteFilePath && file_exists($absoluteFilePath)) {
        @unlink($absoluteFilePath);
    }

    error_log('OMSU Parent Registration Error: ' . $e->getMessage());

    respond(false, 'Registration could not be completed. Please try again.', 500);
}
