<?php
@session_start();
header("Content-Type: application/json");

// DB connect
$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; 

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(["success" => false, "message" => "DB connection failed"]);
    exit();
}

$userId = $_SESSION['user_id'] ?? null;
if (!$userId) {
    echo json_encode(["success" => false, "message" => "User not logged in"]);
    exit();
}

$data = json_decode(file_get_contents("php://input"), true);
$lookingFor = $data['lookingFor'] ?? [];
$canOffer = $data['canOffer'] ?? [];

// Clear old entries
$conn->query("DELETE FROM user_looking_for_services WHERE user_id = $userId");
$conn->query("DELETE FROM user_services_can_offer WHERE user_id = $userId");

// Insert new lookingFor services
if (!empty($lookingFor)) {
    $stmt = $conn->prepare("INSERT INTO user_looking_for_services (user_id, service_name) VALUES (?, ?)");
    foreach ($lookingFor as $service) {
        $stmt->bind_param("is", $userId, $service);
        $stmt->execute();
    }
    $stmt->close();
}

// Insert new canOffer services
if (!empty($canOffer)) {
    $stmt = $conn->prepare("INSERT INTO user_services_can_offer (user_id, service_name) VALUES (?, ?)");
    foreach ($canOffer as $service) {
        $stmt->bind_param("is", $userId, $service);
        $stmt->execute();
    }
    $stmt->close();
}

echo json_encode(["success" => true, "message" => "Services updated successfully"]);
$conn->close();
