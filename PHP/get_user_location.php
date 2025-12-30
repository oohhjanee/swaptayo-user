<?php
session_start();
header('Content-Type: application/json');
require_once "dbcon.php";

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'User not logged in.']);
    exit;
}

$userId = $_SESSION['user_id'];

$sql = "SELECT barangay, city, province FROM user WHERE id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $userId);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    $location = $row['barangay'] . ", " . $row['city'] . ", " . $row['province'];
    echo json_encode(['success' => true, 'location' => $location]);
} else {
    echo json_encode(['success' => false, 'message' => 'Location not found in DB.']);
}

$stmt->close();
$conn->close();
?>
