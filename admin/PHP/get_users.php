<?php
header("Content-Type: application/json");
require_once __DIR__ . "/dbcon.php";

$sql = "SELECT id, first_name, last_name, email, account_status, ban_until FROM user";
$result = $conn->query($sql);

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

echo json_encode(["success" => true, "users" => $users]);
