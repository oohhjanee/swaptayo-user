<?php
require_once "db_con.php";
header("Content-Type: application/json; charset=utf-8");

$status = $_GET['status'] ?? 'all';
$month  = $_GET['month'] ?? 'all';
$year   = $_GET['year'] ?? '';

$sql = "SELECT t.id, t.status, DATE(t.created_at) as date,
        CONCAT(s.first_name,' ',s.last_name) as sender,
        CONCAT(r.first_name,' ',r.last_name) as receiver
        FROM trade_transactions t
        JOIN user s ON s.id = t.sender_id
        JOIN user r ON r.id = t.receiver_id";

$conds = [];
if ($status !== 'all') $conds[] = "t.status = '$status'";
if ($month !== 'all') $conds[] = "MONTHNAME(t.created_at) = '$month'";
if (!empty($year))   $conds[] = "YEAR(t.created_at) = '$year'";
if ($conds) $sql .= " WHERE ".implode(" AND ", $conds);
$sql .= " ORDER BY t.created_at DESC";

$res = $conn->query($sql);
$out = [];
if ($res) {
    while ($row = $res->fetch_assoc()) $out[] = $row;
}
echo json_encode(["success"=>true,"data"=>$out]);
$conn->close();
?>
