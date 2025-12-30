<?php
require_once "db_con.php";

$status = $_GET['status'] ?? 'all';
$month  = $_GET['month'] ?? 'all';
$year   = $_GET['year'] ?? '';
$format = $_GET['format'] ?? 'csv';

$sql = "SELECT CONCAT(s.first_name,' ',s.last_name) as sender,
        CONCAT(r.first_name,' ',r.last_name) as receiver,
        t.status, DATE(t.created_at) as date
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
$data = [];
while ($row = $res->fetch_assoc()) $data[] = $row;

// CSV
if ($format === 'csv') {
    header("Content-Type: text/csv; charset=utf-8");
    header("Content-Disposition: attachment; filename=transactions.csv");
    $out = fopen("php://output", "w");
    fputcsv($out, ["Sender","Receiver","Status","Date"]);
    foreach ($data as $d) fputcsv($out, $d);
    fclose($out);
    exit;
}

// Excel
if ($format === 'excel') {
    header("Content-Type: application/vnd.ms-excel");
    header("Content-Disposition: attachment; filename=transactions.xls");
    echo "Sender\tReceiver\tStatus\tDate\n";
    foreach ($data as $d) {
        echo implode("\t", $d)."\n";
    }
    exit;
}
?>
