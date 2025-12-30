<?php 
session_start();
header("Content-Type: application/json");
require_once "dbcon.php";

$userId = $_SESSION['user_id'] ?? null;
$transactionId = $_POST['transaction_id'] ?? null;
$rateeId = $_POST['ratee_id'] ?? null;
$rating = $_POST['rating'] ?? null;

if (!$userId || !$transactionId || !$rateeId || !$rating) {
    echo json_encode(["success" => false, "message" => "Missing parameters"]);
    exit;
}

try {
    // Check for duplicate rating
    $check = $conn->prepare("SELECT id FROM trade_ratings WHERE transaction_id=? AND rater_id=?");
    $check->bind_param("ii", $transactionId, $userId);
    $check->execute();
    $result = $check->get_result();
    if ($result->num_rows > 0) {
        echo json_encode(["success" => false, "message" => "You already rated this transaction"]);
        exit;
    }
    $check->close();

    // Insert rating
    $stmt = $conn->prepare("INSERT INTO trade_ratings (transaction_id, rater_id, ratee_id, rating) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("iiii", $transactionId, $userId, $rateeId, $rating);
    $stmt->execute();
    $stmt->close();

    echo json_encode(["success" => true, "message" => "Rating saved"]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
