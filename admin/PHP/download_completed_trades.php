<?php
require_once "db_con.php";

$month  = $_GET['month'] ?? 'all';
$year   = $_GET['year'] ?? null;
$format = $_GET['format'] ?? 'csv';

// Query completed trades with sender/receiver names + rating
$sql = "SELECT 
            u1.first_name AS sender_fn, u1.last_name AS sender_ln,
            u2.first_name AS receiver_fn, u2.last_name AS receiver_ln,
            r.rating AS receiver_rating, 
            DATE(t.created_at) AS date_completed
        FROM trade_transactions t
        JOIN user u1 ON t.sender_id = u1.id
        JOIN user u2 ON t.receiver_id = u2.id
        LEFT JOIN trade_ratings r ON r.transaction_id = t.id AND r.ratee_id = u2.id
        WHERE t.status = 'completed'";

if ($month !== 'all') {
    $sql .= " AND MONTHNAME(t.created_at) = '$month'";
}
if ($year) {
    $sql .= " AND YEAR(t.created_at) = $year";
}

$res = $conn->query($sql);
$rows = [];
while ($row = $res->fetch_assoc()) {
    $rows[] = [
        $row['sender_fn']." ".$row['sender_ln'], 
        $row['receiver_fn']." ".$row['receiver_ln'], 
        $row['receiver_rating'], 
        $row['date_completed']
    ];
}

// === CSV download ===
if ($format === "csv") {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="completed_trades.csv"');
    $out = fopen('php://output', 'w');
    fputcsv($out, ["Sender","Receiver","Rating","Date Completed"]);
    foreach ($rows as $r) fputcsv($out, $r);
    fclose($out);
    exit;
}

// === Excel download (basic .xls) ===
if ($format === "excel") {
    header("Content-Type: application/vnd.ms-excel");
    header("Content-Disposition: attachment; filename=\"completed_trades.xls\"");
    echo "Sender\tReceiver\tRating\tDate Completed\n";
    foreach ($rows as $r) {
        echo implode("\t", $r)."\n";
    }
    exit;
}
?>
