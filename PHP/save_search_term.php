<?php
session_start();
header('Content-Type: application/json');

$currentUserId = $_SESSION['user_id'] ?? null;

if (!$currentUserId) {
    echo json_encode(['success' => false, 'message' => 'User not logged in.']);
    exit();
}

$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; 

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

if (!empty($_POST['service_name'])) {
    $searchedServiceName = $_POST['service_name'];
    $insertSql = "INSERT INTO user_search_history (user_id, service_name) VALUES (?, ?)";
    $stmt = $conn->prepare($insertSql);
    $stmt->bind_param("is", $currentUserId, $searchedServiceName);
    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Search term saved.']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Failed to save search term.']);
    }
    $stmt->close();
} else {
    echo json_encode(['success' => false, 'message' => 'No search term provided.']);
}

$conn->close();
?>