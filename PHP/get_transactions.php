<?php
session_start();
header("Content-Type: application/json");
require_once "dbcon.php";

$userId = $_SESSION['user_id'] ?? null;
if (!$userId) {
    echo json_encode(["success" => false, "message" => "User not logged in"]);
    exit;
}

try {
    // 🔹 Count pending trades for this user
    $countStmt = $conn->prepare("
        SELECT COUNT(*) as cnt 
        FROM trade_transactions 
        WHERE (sender_id = ? OR receiver_id = ?) 
          AND status = 'pending'
    ");
    $countStmt->bind_param("ii", $userId, $userId);
    $countStmt->execute();
    $countResult = $countStmt->get_result()->fetch_assoc();
    $countStmt->close();

    $pendingCount = $countResult['cnt'];

    // 🔹 Get only pending OR completed with rating
    $stmt = $conn->prepare("
        SELECT DISTINCT t.id, t.status, t.created_at,
               u1.id AS sender_id, CONCAT(u1.first_name, ' ', u1.last_name) AS sender_name, u1.profile_picture_url AS sender_pic,
               u2.id AS receiver_id, CONCAT(u2.first_name, ' ', u2.last_name) AS receiver_name, u2.profile_picture_url AS receiver_pic
        FROM trade_transactions t
        JOIN user u1 ON t.sender_id = u1.id
        JOIN user u2 ON t.receiver_id = u2.id
        LEFT JOIN trade_ratings r ON r.transaction_id = t.id
        WHERE (t.sender_id = ? OR t.receiver_id = ?)
          AND (
              t.status = 'pending'
              OR (t.status = 'completed' AND r.id IS NOT NULL) -- ✅ only completed with rating
          )
        ORDER BY t.created_at DESC
    ");
    $stmt->bind_param("ii", $userId, $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $transactions = $result->fetch_all(MYSQLI_ASSOC);
    $stmt->close();

    $filteredTransactions = [];

    foreach ($transactions as &$trans) {
        // Identify the other user
        if ($trans['sender_id'] == $userId) {
            $otherUserId   = $trans['receiver_id'];
            $otherUserName = $trans['receiver_name'];
            $otherUserPic  = $trans['receiver_pic'];
        } else {
            $otherUserId   = $trans['sender_id'];
            $otherUserName = $trans['sender_name'];
            $otherUserPic  = $trans['sender_pic'];
        }

        // Get avg rating of other user
        $avgStmt = $conn->prepare("SELECT ROUND(AVG(rating),1) as avg_rating FROM trade_ratings WHERE ratee_id=?");
        $avgStmt->bind_param("i", $otherUserId);
        $avgStmt->execute();
        $avgResult = $avgStmt->get_result()->fetch_assoc();
        $avgStmt->close();

        $trans['other_user_id'] = $otherUserId;
        $trans['other_user_name'] = $otherUserName;
        $trans['other_user_pic'] = $otherUserPic;
        $trans['other_user_avg_rating'] = $avgResult['avg_rating'] ?? null;

        $filteredTransactions[] = $trans;
    }

    echo json_encode([
        "success" => true,
        "pending_count" => $pendingCount,  // 🔹 new field
        "transactions" => $filteredTransactions
    ]);
} catch (Exception $e) {
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
