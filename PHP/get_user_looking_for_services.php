<?php
session_start();
header('Content-Type: application/json');
$userId = $_SESSION['user_id'] ?? null;

$conn = new mysqli("localhost", "root", "", "swaptayo_db");
if ($conn->connect_error) {
    echo json_encode(['success' => false]);
    exit;
}

$services = [];
$stmt = $conn->prepare("SELECT service_name FROM user_looking_for_services WHERE user_id = ?");
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $services[] = $row['service_name'];
}

echo json_encode(['success' => true, 'services' => $services]);
?>
