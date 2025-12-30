<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . "/dbcon.php";

$user_id = $_SESSION['user_id'] ?? null;
$notif_id = intval($_POST['notification_id'] ?? 0);

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

if (!$notif_id) {
    echo json_encode(['success' => false, 'message' => 'Invalid notification ID']);
    exit;
}

$sql = "UPDATE notifications SET status = 'read' WHERE id = ? AND receiver_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $notif_id, $user_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'DB error']);
}
?>
