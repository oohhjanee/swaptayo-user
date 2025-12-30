<?php
// ---------------------------
// save_can_offer.php
// ---------------------------

ini_set('display_errors', 1);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/php_error.log');

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Connect to database
$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; 

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

// Read JSON input
$input = json_decode(file_get_contents('php://input'), true);
file_put_contents("debug_can_offer.txt", json_encode($input, JSON_PRETTY_PRINT));

session_start();

// Get user ID from session or JS
$userId = $_SESSION['user_id'] ?? ($input['user_id'] ?? null);
if (!$userId) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit();
}

$services = $input['services'] ?? [];
if (!is_array($services)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid services format']);
    exit();
}

try {
    // Delete previous offerings
    $deleteStmt = $conn->prepare("DELETE FROM user_services_can_offer WHERE user_id = ?");
    $deleteStmt->bind_param("i", $userId);
    $deleteStmt->execute();
    $deleteStmt->close();

    // Insert new services with optional category_id
    $insertStmt = $conn->prepare(
        "INSERT INTO user_services_can_offer (user_id, service_name, category_id) VALUES (?, ?, ?)"
    );

    $count = 0;
    foreach ($services as $service) {
        $serviceName = $service['service_name'];
        $categoryId = isset($service['category_id']) ? $service['category_id'] : null;

        if ($categoryId === null) {
            // If category_id is null, let SQL insert NULL
            $stmt = $conn->prepare(
                "INSERT INTO user_services_can_offer (user_id, service_name, category_id) VALUES (?, ?, NULL)"
            );
            $stmt->bind_param("is", $userId, $serviceName);
            $stmt->execute();
            $stmt->close();
        } else {
            $insertStmt->bind_param("isi", $userId, $serviceName, $categoryId);
            $insertStmt->execute();
        }

        $count++;
    }

    $insertStmt->close();
    echo json_encode(['success' => true, 'message' => 'Offered services saved successfully!', 'inserted' => $count]);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

$conn->close();
