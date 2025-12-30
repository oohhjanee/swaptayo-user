<?php
session_start();
header('Content-Type: application/json');
include(__DIR__ . '/dbcon.php');

$response = ['success' => false];

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

$sender_id = $_SESSION['user_id'];
$receiver_id = $_POST['receiver_id'] ?? null;

if (!$receiver_id) {
    echo json_encode(['success' => false, 'message' => 'Receiver ID missing']);
    exit;
}

// 🔹 CHECK: limit 3 pending trades
$limitCheck = $conn->prepare("
    SELECT COUNT(*) as cnt 
    FROM trade_transactions 
    WHERE (sender_id = ? OR receiver_id = ?) 
      AND status = 'pending'
");
$limitCheck->bind_param("ii", $sender_id, $sender_id);
$limitCheck->execute();
$limitResult = $limitCheck->get_result()->fetch_assoc();
$limitCheck->close();

if ($limitResult['cnt'] >= 3) {
    echo json_encode([
        'success' => false,
        'message' => 'You already have 3 pending trades. Please complete and rate them before sending a new trade request.'
    ]);
    exit;
}

// --- Get sender info ---
$stmtUser = $conn->prepare("SELECT first_name, profile_picture_url FROM user WHERE id = ?");
$stmtUser->bind_param("i", $sender_id);
$stmtUser->execute();
$resultUser = $stmtUser->get_result()->fetch_assoc();
$first_name = $resultUser['first_name'] ?? '';
$profile_picture_url = $resultUser['profile_picture_url'] ?? '';
$stmtUser->close();

$message = "wants to trade with you";
$status = "unread";

// --- Check kung may existing active request ---
$check = $conn->prepare("
    SELECT id, status 
    FROM notifications 
    WHERE sender_id = ? AND receiver_id = ? 
    ORDER BY id DESC
    LIMIT 1
");
$check->bind_param("ii", $sender_id, $receiver_id);
$check->execute();
$result = $check->get_result();
$existing = $result->fetch_assoc();
$check->close();

if ($existing) {
    $notification_id = $existing['id'];

    if ($existing['status'] === 'declined' || $existing['status'] === 'cancelled') {
        // delete old record and create new one
        $del = $conn->prepare("DELETE FROM notifications WHERE id = ?");
        $del->bind_param("i", $notification_id);
        $del->execute();
        $del->close();

        // insert new
        $stmt = $conn->prepare("
            INSERT INTO notifications (sender_id, receiver_id, first_name, profile_picture_url, message, status, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, NOW())
        ");
        $stmt->bind_param("iissss", $sender_id, $receiver_id, $first_name, $profile_picture_url, $message, $status);
        $ok = $stmt->execute();
        $notification_id = $stmt->insert_id;
    } else {
        // update existing
        $stmt = $conn->prepare("
            UPDATE notifications 
            SET status = ?, 
                message = ?, 
                first_name = ?, 
                profile_picture_url = ?, 
                created_at = NOW()
            WHERE id = ?
        ");
        $stmt->bind_param("ssssi", $status, $message, $first_name, $profile_picture_url, $notification_id);
        $ok = $stmt->execute();
    }
} else {
    // 🆕 Wala pang request → insert new
    $stmt = $conn->prepare("
        INSERT INTO notifications (sender_id, receiver_id, first_name, profile_picture_url, title, message, status, created_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, NOW())
    ");
    $title = "Trade Request";
    $stmt->bind_param("iisssss", $sender_id, $receiver_id, $first_name, $profile_picture_url, $title, $message, $status);
    $ok = $stmt->execute();
    $notification_id = $stmt->insert_id;
}

if (isset($stmt)) $stmt->close();

if ($ok) {
    echo json_encode([
        'success' => true,
        'message' => 'Trade request sent',
        'notification_id' => $notification_id
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Database error']);
}

$conn->close();
