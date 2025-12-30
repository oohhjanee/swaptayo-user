<?php
session_start();
header("Access-Control-Allow-Origin: https://swaptayo.com"); // adjust kung iba domain mo
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit();
}

$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; 

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $conn->connect_error]);
    exit();
}

$email = strtolower(trim($_POST['email'] ?? ''));
$password = trim($_POST['password'] ?? '');


if (empty($email) || empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and password are required.']);
    exit();
}

// 👇 DINAGDAGAN LANG: kasama ang ban fields
$sql = "SELECT id, password, city, barangay, status, account_status, ban_until FROM user WHERE email = ?";
$stmt = $conn->prepare($sql);

if ($stmt === false) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
    exit();
}

$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();

    // 👇 IDINAGDAG NA BAN CHECK
if ($user['account_status'] === 'perm_ban') {
    http_response_code(403);
    echo json_encode([
        'success' => false,
        'message' => 'Your account has been permanently banned.Contact the admin.'
    ]);
    exit();
}

if ($user['account_status'] === 'temp_ban') {
    $banUntil = strtotime($user['ban_until']);
    if ($banUntil && time() < $banUntil) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'Your account is temporarily banned until ' . $user['ban_until']
        ]);
        exit();
    } else {
        // Ban expired → reset
        $reset = $conn->prepare("UPDATE user SET account_status='active', ban_until=NULL WHERE id=?");
        $reset->bind_param("i", $user['id']);
        $reset->execute();
    }
}

    // 👆 END NG BAN CHECK

// ✅ Primary: verify against a hashed password
if (password_verify($password, $user['password'])) {
    // OK
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['status'] = $user['status'];
    $_SESSION['user_location'] = $user['barangay'] . ", " . $user['city'];

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Login successful.',
        'userId' => $user['id'],
        'status' => $user['status']
    ]);
    exit();
}

/**
 * 🛟 Fallback: handle legacy plaintext passwords
 * If the DB stored password is plaintext and equals the submitted one,
 * accept once, then upgrade it to a bcrypt hash.
 */
if (hash_equals($user['password'], $password)) {
    // Re-hash and save
    $newHash = password_hash($password, PASSWORD_BCRYPT);
    $upd = $conn->prepare("UPDATE user SET password=? WHERE id=?");
    $upd->bind_param("si", $newHash, $user['id']);
    $upd->execute();

    // Continue as logged in
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['status'] = $user['status'];
    $_SESSION['user_location'] = $user['barangay'] . ", " . $user['city'];

    http_response_code(200);
    echo json_encode([
        'success' => true,
        'message' => 'Login successful.',
        'userId' => $user['id'],
        'status' => $user['status']
    ]);
    exit();
}

// ❌ If neither hashed nor plaintext matched:
http_response_code(401);
echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
exit();

} else {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid email or password.']);
}

$stmt->close();
$conn->close();
?>
