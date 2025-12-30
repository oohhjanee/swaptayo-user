<?php
ini_set('display_errors', 0); 
ini_set('log_errors', 1); 
ini_set('error_log', __DIR__ . '/php_errors.log');

session_start();
header("Content-Type: application/json");
require_once "dbcon.php";

$userId = (int)($_SESSION['user_id'] ?? 0);
$notificationId = (int)($_POST['notification_id'] ?? 0);

if (!$userId || !$notificationId) {
    echo json_encode(["success" => false, "message" => "Invalid request"]);
    exit;
}

// 🔹 Count pending trades
$stmt = $conn->prepare("
    SELECT COUNT(*) as cnt 
    FROM trade_transactions 
    WHERE (sender_id = ? OR receiver_id = ?) 
      AND status = 'pending'
");
$stmt->bind_param("ii", $userId, $userId);
$stmt->execute();
$result = $stmt->get_result()->fetch_assoc();
$stmt->close();

if ($result['cnt'] >= 3) {
    echo json_encode([
        "success" => false,
        "message" => "You already have 3 pending trades. Please complete or rate them before accepting another trade."
    ]);
    exit;
}

// 🔹 Get notification
$stmt = $conn->prepare("SELECT sender_id, receiver_id FROM notifications WHERE id=? AND receiver_id=?");
$stmt->bind_param("ii", $notificationId, $userId);
$stmt->execute();
$notif = $stmt->get_result()->fetch_assoc();
$stmt->close();

if (!$notif) {
    echo json_encode(["success" => false, "message" => "Notification not found"]);
    exit;
}

// 🔹 Insert trade transaction
$stmt = $conn->prepare("
    INSERT INTO trade_transactions (sender_id, receiver_id, status, created_at)
    VALUES (?, ?, 'pending', NOW())
");
$stmt->bind_param("ii", $notif['sender_id'], $notif['receiver_id']);
$stmt->execute();
$stmt->close();

// 🔹 Update notification status to "read" (instead of invalid 'accepted')
$update = $conn->prepare("UPDATE notifications SET status='read' WHERE id=?");
if (!$update) {
    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
    exit;
}
$update->bind_param("i", $notificationId);
if (!$update->execute()) {
    echo json_encode(["success" => false, "message" => "Execute failed: " . $update->error]);
    exit;
}
$update->close();

echo json_encode(["success" => true, "message" => "Trade accepted successfully"]);

