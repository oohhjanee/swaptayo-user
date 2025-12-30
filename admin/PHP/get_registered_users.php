<?php
require_once "db_con.php";
header("Content-Type: application/json; charset=utf-8");

// Inputs: month (e.g., "October" or "all"), year (optional)
$month = isset($_GET['month']) ? trim($_GET['month']) : 'all';
$year  = isset($_GET['year'])  ? intval($_GET['year']) : null;

$sql  = "SELECT first_name, last_name, DATE(created_at) AS date_joined FROM user";
$cond = [];
$params = [];
$types  = '';

if ($month !== 'all') {
    $cond[]  = "MONTHNAME(created_at) = ?";
    $params[] = $month;
    $types   .= 's';
}
if (!empty($year)) {
    $cond[]  = "YEAR(created_at) = ?";
    $params[] = $year;
    $types   .= 'i';
}
if ($cond) $sql .= " WHERE ".implode(" AND ", $cond);
$sql .= " ORDER BY created_at ASC";

$stmt = $conn->prepare($sql);
if ($params) $stmt->bind_param($types, ...$params);
$stmt->execute();
$res = $stmt->get_result();

$out = [];
while ($row = $res->fetch_assoc()) $out[] = $row;

echo json_encode(["success"=>true, "data"=>$out], JSON_UNESCAPED_UNICODE);
