<?php
require_once "db_con.php";
header("Content-Type: application/json");

$month = $_GET['month'] ?? 'all';
$year = $_GET['year'] ?? '';
$rating = $_GET['rating'] ?? 'all';

$sql = "SELECT ur.rating, ur.created_at, u.first_name, u.last_name, u.email 
        FROM user_ratings ur
        JOIN user u ON ur.user_id = u.id
        WHERE 1=1";

$params = [];
$types = "";

// Month filter
if ($month !== "all") {
    $sql .= " AND MONTHNAME(ur.created_at) = ?";
    $params[] = $month;
    $types .= "s";
}

// Year filter
if (!empty($year)) {
    $sql .= " AND YEAR(ur.created_at) = ?";
    $params[] = $year;
    $types .= "i";
}

// Rating filter
if ($rating !== "all") {
    $sql .= " AND ur.rating = ?";
    $params[] = (int)$rating;
    $types .= "i";
}

$sql .= " ORDER BY ur.created_at DESC";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = [
        "name" => $row['first_name'] . " " . $row['last_name'],
        "email" => $row['email'],
        "rating" => (int)$row['rating'],
        "date" => $row['created_at']
    ];
}

if (empty($data)) {
    echo json_encode(["success" => false, "message" => "No ratings found."]);
} else {
    echo json_encode(["success" => true, "data" => $data]);
}

$conn->close();
?>
