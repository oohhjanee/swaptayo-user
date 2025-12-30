<?php
session_start();
header("Content-Type: application/json");
require_once "dbcon.php";

$userId = $_SESSION['user_id'] ?? null;
$transactionId = $_POST['transaction_id'] ?? null;

if (!$userId || !$transactionId) {
    echo json_encode(["success" => false, "message" => "Missing parameters"]);
    exit;
}

try {
    $stmt = $conn->prepare("UPDATE trade_transactions SET status='completed' WHERE id=? AND (sender_id=? OR receiver_id=?)");
    $stmt->bind_param("iii", $transactionId, $userId, $userId);
    $stmt->execute();
    $stmt->close();

    echo json_encode(["success" => true, "message" => "Transaction completed"]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
