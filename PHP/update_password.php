<?php
session_start();
header('Content-Type: application/json');

include_once 'dbcon.php';

$response = ['success' => false, 'message' => ''];

if (!isset($_SESSION['user_id'])) {
    $response['message'] = 'User not logged in.';
    echo json_encode($response);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Invalid request method.';
    echo json_encode($response);
    exit();
}

$user_id = $_SESSION['user_id'];
$input = json_decode(file_get_contents('php://input'), true);

$current_password = $input['current_password'] ?? null;
$new_password = $input['new_password'] ?? null;

if (empty($current_password) || empty($new_password)) {
    $response['message'] = 'Current password and new password are required.';
    echo json_encode($response);
    exit();
}

// Kunin ang kasalukuyang password mula sa database
$stmt = $conn->prepare("SELECT password FROM user WHERE id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    $response['message'] = 'User not found.';
    echo json_encode($response);
    $stmt->close();
    $conn->close();
    exit();
}

$user = $result->fetch_assoc();
$stored_hashed_password = $user['password'];

// I-verify kung tugma ang ibinigay na kasalukuyang password sa naka-save na password
if (!password_verify($current_password, $stored_hashed_password)) {
    $response['message'] = 'Incorrect current password.';
    echo json_encode($response);
    $stmt->close();
    $conn->close();
    exit();
}

// I-hash ang bagong password bago i-update
$new_hashed_password = password_hash($new_password, PASSWORD_DEFAULT);

// I-update ang password sa database
$update_stmt = $conn->prepare("UPDATE user SET password = ? WHERE id = ?");
$update_stmt->bind_param("si", $new_hashed_password, $user_id);

if ($update_stmt->execute()) {
    $response['success'] = true;
    $response['message'] = 'Password updated successfully.';
} else {
    $response['message'] = 'Database update failed: ' . $update_stmt->error;
}

$stmt->close();
$update_stmt->close();
$conn->close();
echo json_encode($response);
?>