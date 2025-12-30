<?php
require_once "db_con.php";
header("Content-Type: application/json");

$sql = "SELECT id, first_name, last_name, email FROM user ORDER BY created_at DESC";
$res = $conn->query($sql);

$data = [];
while ($row = $res->fetch_assoc()) {
  $data[] = $row;
}

echo json_encode(['success' => true, 'data' => $data]);
