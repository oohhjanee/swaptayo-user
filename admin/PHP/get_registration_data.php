<?php
require_once "db_con.php";
header("Content-Type: application/json");

$sql = "
    SELECT 
        MONTHNAME(created_at) AS month,
        COUNT(*) AS total
    FROM user
    GROUP BY MONTH(created_at), MONTHNAME(created_at)
    ORDER BY MONTH(created_at)
";
$result = $conn->query($sql);

$data = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            "month" => $row['month'],
            "count" => (int)$row['total']
        ];
    }
}

echo json_encode($data);
$conn->close();
?>
