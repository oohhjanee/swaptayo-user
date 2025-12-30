<?php
require_once "../db_con.php"; // yung connection file mo

header("Content-Type: application/json");

$sql = "
    SELECT 'Users' AS label, COUNT(*) AS value FROM users
    UNION ALL
    SELECT 'Trades', COUNT(*) FROM trades
    UNION ALL
    SELECT 'Reports', COUNT(*) FROM reports
";

$result = $conn->query($sql);

$labels = [];
$values = [];

while ($row = $result->fetch_assoc()) {
    $labels[] = $row['label'];
    $values[] = (int)$row['value'];
}

echo json_encode([
    "labels" => $labels,
    "values" => $values
]);

$conn->close();
?>
