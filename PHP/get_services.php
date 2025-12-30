<?php
session_start();
header('Content-Type: application/json');

// --- START: Inlined Database Connection Code ---
$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db";    // <-- CHECK THIS

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $conn->connect_error]);
    exit();
}
// --- END: Inlined Database Connection Code ---

$response = ['success' => false, 'message' => '', 'lookingFor' => [], 'canOffer' => []];

if (!isset($_SESSION['user_id'])) {
    $response['message'] = 'User not logged in.';
    $conn->close();
    echo json_encode($response);
    exit();
}

$user_id = $_SESSION['user_id'];

$lookingForServices = [];
$canOfferServices = [];

// Fetch services the user is looking for.
// In get_services.php
$lookingForSql = "SELECT service_name FROM user_looking_for_services WHERE user_id = ?";
$stmtLookingFor = $conn->prepare($lookingForSql);

if ($stmtLookingFor !== false) {
    $stmtLookingFor->bind_param("i", $user_id);
    $stmtLookingFor->execute();
    $resultLookingFor = $stmtLookingFor->get_result();
    while ($row = $resultLookingFor->fetch_assoc()) {
        $lookingForServices[] = $row['service_name'];
    }
    $stmtLookingFor->close();
}

// Fetch services the user can offer.
$canOfferSql = "SELECT service_name FROM user_services_can_offer WHERE user_id = ?";
$stmtCanOffer = $conn->prepare($canOfferSql);

if ($stmtCanOffer !== false) {
    $stmtCanOffer->bind_param("i", $user_id);
    $stmtCanOffer->execute();
    $resultCanOffer = $stmtCanOffer->get_result();
    while ($row = $resultCanOffer->fetch_assoc()) {
        $canOfferServices[] = $row['service_name'];
    }
    $stmtCanOffer->close();
}


$response['success'] = true;
$response['lookingFor'] = $lookingForServices;
$response['canOffer'] = $canOfferServices;

$conn->close();
echo json_encode($response);
?>