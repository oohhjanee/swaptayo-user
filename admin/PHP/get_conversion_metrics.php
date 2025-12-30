<?php
require_once "db_con.php";
header("Content-Type: application/json");

$sql = "
    SELECT 
        MONTHNAME(t.created_at) AS month,
        SUM(CASE WHEN t.status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(
            CASE 
                WHEN t.status = 'completed' 
                AND EXISTS (
                    SELECT 1 FROM trade_ratings r WHERE r.transaction_id = t.id
                ) 
                THEN 1 ELSE 0 
            END
        ) AS completed
    FROM trade_transactions t
    WHERE YEAR(t.created_at) = YEAR(CURDATE())
    GROUP BY MONTH(t.created_at), MONTHNAME(t.created_at)
    ORDER BY MONTH(t.created_at)
";

$result = $conn->query($sql);

$data = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $data[] = [
            "month" => $row['month'],
            "pending" => (int)$row['pending'],
            "complete" => (int)$row['completed']  // ✅ key stays "complete" para tugma sa JS
        ];
    }
}

echo json_encode($data);
$conn->close();
?>
