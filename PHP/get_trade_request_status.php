<?php
session_start();
include('dbcon.php');
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

$sender_id = $_SESSION['user_id'];
$receiver_id = $_GET['receiver_id'] ?? null;

if (!$receiver_id) {
    echo json_encode(['success' => false, 'message' => 'Receiver ID missing']);
    exit;
}

$stmt = $conn->prepare("SELECT id, status FROM notifications WHERE sender_id = ? AND receiver_id = ? ORDER BY id DESC LIMIT 1");
$stmt->bind_param("ii", $sender_id, $receiver_id);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

if ($row) {
    echo json_encode([
        'success' => true,
        'status' => $row['status'],
        'notification_id' => $row['id']
    ]);
} else {
    echo json_encode(['success' => true, 'status' => 'none']);
}

$stmt->close();
$conn->close();
