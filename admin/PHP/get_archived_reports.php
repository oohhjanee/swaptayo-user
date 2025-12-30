<?php
require_once __DIR__ . "/db_con.php";
header("Content-Type: application/json");

try {
    $sql = "SELECT r.id, 
                   CONCAT(u1.first_name, ' ', u1.last_name) AS from_name,
                   CONCAT(u2.first_name, ' ', u2.last_name) AS to_name,
                   r.message, r.created_at, r.is_read
            FROM reports r
            JOIN user u1 ON r.reporter_id = u1.id   -- reporter
            JOIN user u2 ON r.reported_id = u2.id   -- reported
            WHERE r.archived = 1
            ORDER BY r.created_at DESC";

    $result = $conn->query($sql);
    $rows = [];

    if ($result && $result->num_rows > 0) {
        while ($row = $result->fetch_assoc()) {
           $rows[] = [
    "id" => $row["id"],
    "user" => $row["from_name"] . " → " . $row["to_name"],
    "date" => $row["created_at"],
    "message" => $row["message"],
    "from" => $row["from_name"],
    "to"   => $row["to_name"],
    "is_read" => $row["is_read"],
    "archived" => 1   // 👈 mark as archived
];
        }
    }

    echo json_encode($rows);
} catch (Exception $e) {
    echo json_encode([]);
}
