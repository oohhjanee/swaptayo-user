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
$is_on = $input['is_on'] ?? null;

if ($is_on === null) {
    $response['message'] = 'Vacation mode state not provided.';
    echo json_encode($response);
    exit();
}

// I-update ang vacation_mode sa database
$stmt = $conn->prepare("UPDATE user SET vacation_mode = ? WHERE id = ?");
$stmt->bind_param("ii", $is_on, $user_id);

if ($stmt->execute()) {
    $response['success'] = true;
    $response['message'] = 'Vacation mode updated successfully.';
} else {
    $response['message'] = 'Database update failed: ' . $stmt->error;
}

$stmt->close();
$conn->close();
echo json_encode($response);
?>