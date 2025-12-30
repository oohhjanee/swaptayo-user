<?php 
session_start();
include('../PHP/dbcon.php');
header('Content-Type: application/json');

$user_id = $_SESSION['user_id'] ?? null; 
$notif_id = $_POST['notif_id'] ?? null;
$sender_id = $_POST['sender_id'] ?? null;
$response = $_POST['response'] ?? null;

if (!$user_id || !$notif_id || !$sender_id || !$response) {
    echo json_encode(['success'=>false,'message'=>'Missing data']);
    exit;
}

// Delete the notification
$stmt = $conn->prepare("DELETE FROM notifications WHERE id=?");
$stmt->bind_param("i", $notif_id);
$stmt->execute();
$stmt->close();

// If DECLINE, done na
if ($response === 'decline') {
    echo json_encode(['success'=>true, 'message'=>'Trade request declined and deleted']);
    $conn->close();
    exit;
}

// If ACCEPT → insert sa trade_transactions
if ($response === 'accept') {
    $check = $conn->prepare("SELECT id FROM trade_transactions WHERE sender_id=? AND receiver_id=? AND status='pending'");
    $check->bind_param("ii", $sender_id, $user_id);
    $check->execute();
    $result = $check->get_result();
    if ($result->num_rows === 0) {
        $stmt = $conn->prepare("INSERT INTO trade_transactions (sender_id, receiver_id, status) VALUES (?, ?, 'pending')");
        $stmt->bind_param("ii", $sender_id, $user_id);
        $stmt->execute();
        $stmt->close();
    }
    $check->close();

    // Fetch sender name (User1)
$stmtSender = $conn->prepare("SELECT first_name FROM user WHERE id=?");
$stmtSender->bind_param("i", $sender_id);
$stmtSender->execute();
$resultSender = $stmtSender->get_result()->fetch_assoc();
$sender_name = $resultSender['first_name'] ?? 'Unknown';
$stmtSender->close();

// Fetch receiver name (User2 / current user)
$stmtReceiver = $conn->prepare("SELECT first_name FROM user WHERE id=?");
$stmtReceiver->bind_param("i", $user_id);
$stmtReceiver->execute();
$resultReceiver = $stmtReceiver->get_result()->fetch_assoc();
$receiver_name = $resultReceiver['first_name'] ?? 'Unknown';
$stmtReceiver->close();

echo json_encode([
    'success'=>true, 
    'message'=>'Trade accepted! Transaction created.',
    'sender_name'=>$sender_name,
    'receiver_name'=>$receiver_name
]);

    
}

$conn->close();
?>
