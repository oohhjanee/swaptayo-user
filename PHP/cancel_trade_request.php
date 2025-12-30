<?php
session_start();
include('dbcon.php');
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

$user_id = $_SESSION['user_id'];
$notification_id = $_POST['notification_id'] ?? null;

if (!$notification_id) {
    echo json_encode(['success' => false, 'message' => 'Notification ID missing']);
    exit;
}

// Burahin lang kung ikaw yung sender
$stmt = $conn->prepare("DELETE FROM notifications WHERE id = ? AND sender_id = ?");
$stmt->bind_param("ii", $notification_id, $user_id);

if ($stmt->execute() && $stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Trade request cancelled and removed from notifications']);
} else {
    echo json_encode(['success' => false, 'message' => 'Unable to cancel request']);
}

$stmt->close();
$conn->close();
?>
