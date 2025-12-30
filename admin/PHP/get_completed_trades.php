<?php
require_once "db_con.php";
header("Content-Type: application/json; charset=utf-8");

$month = $_GET['month'] ?? 'all';
$year  = $_GET['year'] ?? null;

$sql = "
    SELECT 
        t.id AS transaction_id,
        t.sender_id, t.receiver_id,
        s.first_name AS sender_fname, s.last_name AS sender_lname,
        r.first_name AS receiver_fname, r.last_name AS receiver_lname,
        t.created_at
    FROM trade_transactions t
    JOIN user s ON s.id = t.sender_id
    JOIN user r ON r.id = t.receiver_id
    WHERE t.status = 'completed'
";

$params = [];
$types  = '';
$cond   = [];

if ($month !== 'all') {
    $cond[] = "MONTHNAME(t.created_at) = ?";
    $params[] = $month;
    $types .= 's';
}
if (!empty($year)) {
    $cond[] = "YEAR(t.created_at) = ?";
    $params[] = $year;
    $types .= 'i';
}
if ($cond) $sql .= " AND " . implode(" AND ", $cond);

$sql .= " ORDER BY t.created_at DESC";

$stmt = $conn->prepare($sql);
if ($params) $stmt->bind_param($types, ...$params);
$stmt->execute();
$res = $stmt->get_result();

$rows = [];
while ($row = $res->fetch_assoc()) {
    $tid = $row['transaction_id'];

    // ratings query
    $ratingSql = "SELECT rater_id, ratee_id, rating FROM trade_ratings WHERE transaction_id = ?";
    $rs = $conn->prepare($ratingSql);
    $rs->bind_param("i", $tid);
    $rs->execute();
    $ratingRes = $rs->get_result();

    $senderRating = "-";
    $receiverRating = "-";
    while ($rt = $ratingRes->fetch_assoc()) {
        if ($rt['rater_id'] == $row['sender_id']) {
            $senderRating = $rt['rating'];
        }
        if ($rt['rater_id'] == $row['receiver_id']) {
            $receiverRating = $rt['rating'];
        }
    }

    $rows[] = [
        "sender" => $row['sender_fname']." ".$row['sender_lname'],
        "receiver" => $row['receiver_fname']." ".$row['receiver_lname'],
        "sender_rating" => $senderRating,
        "receiver_rating" => $receiverRating,
        "date_completed" => date("Y-m-d", strtotime($row['created_at']))
    ];
}

echo json_encode(["success"=>true, "data"=>$rows], JSON_UNESCAPED_UNICODE);
