<?php
require_once "db_con.php";

$month = $_GET['month'] ?? 'all';
$year  = $_GET['year'] ?? null;
$format = $_GET['format'] ?? 'csv';

$sql  = "SELECT first_name, last_name, DATE(created_at) AS date_joined FROM user";
$conds = [];
if ($month !== 'all') $conds[] = "MONTHNAME(created_at) = '$month'";
if ($year) $conds[] = "YEAR(created_at) = $year";
if ($conds) $sql .= " WHERE ".implode(" AND ", $conds);
$sql .= " ORDER BY created_at ASC";

$res = $conn->query($sql);
$data = [];
while ($row = $res->fetch_assoc()) {
    $data[] = [$row['first_name'], $row['last_name'], $row['date_joined']];
}

// === CSV ===
if ($format === 'csv') {
    header("Content-Type: text/csv; charset=utf-8");
    header("Content-Disposition: attachment; filename=registered_users.csv");
    $out = fopen("php://output", "w");
    fputcsv($out, ["First Name","Last Name","Date Joined"]);
    foreach ($data as $d) fputcsv($out, $d);
    fclose($out);
    exit;
}

// === Excel ===
if ($format === 'excel') {
    header("Content-Type: application/vnd.ms-excel");
    header("Content-Disposition: attachment; filename=registered_users.xls");
    echo "First Name\tLast Name\tDate Joined\n";
    foreach ($data as $d) {
        echo implode("\t", $d)."\n";
    }
    exit;
}
?>
