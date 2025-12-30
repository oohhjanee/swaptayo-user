<?php
session_start();
include('dbcon.php');
header('Content-Type: application/json');

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

$user_id = $_SESSION['user_id']; // dapat receiver
$notification_id = $_POST['notification_id'] ?? null;

if (!$notification_id) {
    echo json_encode(['success' => false, 'message' => 'Notification ID missing']);
    exit;
}

// 🗑️ Burahin lang kung ikaw ang receiver
$stmt = $conn->prepare("DELETE FROM notifications WHERE id = ? AND receiver_id = ?");
$stmt->bind_param("ii", $notification_id, $user_id);
$stmt->execute();

if ($stmt->affected_rows > 0) {
    echo json_encode(['success' => true, 'message' => 'Trade request declined and deleted']);
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Unable to decline request or not authorized',
        'debug' => [
            'notification_id' => $notification_id,
            'user_id' => $user_id
        ]
    ]);
}

$stmt->close();
$conn->close();
?>
