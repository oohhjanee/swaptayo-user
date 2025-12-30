<?php
session_start(); // ✅ Added: start session at the very top

// DEBUG LOG (optional for dev)
file_put_contents("debug_log.txt", print_r($_POST, true), FILE_APPEND);

// DEVELOPMENT ONLY: Show PHP errors
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// CORS headers (required)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit();
}

// DB
$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; 

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'DB connection failed: ' . $conn->connect_error]);
    exit();
}

// POST data
$first_name = $_POST['firstName'] ?? '';
$last_name  = $_POST['lastName'] ?? '';
$province   = $_POST['province'] ?? '';
$city       = $_POST['city'] ?? '';
$barangay   = $_POST['barangay'] ?? '';
$password   = $_POST['password'] ?? '';
$email      = $_POST['email'] ?? '';

// 🔹 Define these to avoid undefined variable error
$services_you_can_offer = $_POST['services_you_can_offer'] ?? [];
$services_looking_for   = $_POST['services_looking_for'] ?? [];

// Validation
if (empty($first_name) || empty($last_name) || empty($province) || empty($city) || empty($barangay) || empty($password) || empty($email)) {
    echo json_encode(['success' => false, 'message' => 'All fields are required.']);
    exit();
}

// Check email exists
$checkStmt = $conn->prepare("SELECT id FROM user WHERE email = ?");
$checkStmt->bind_param("s", $email);
$checkStmt->execute();
$checkResult = $checkStmt->get_result();
if ($checkResult->num_rows > 0) {
    echo json_encode(['success' => false, 'message' => 'This email is already registered.']);
    exit();
}
$checkStmt->close();

// Hash password
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

// Default values
$profile_picture_url = '';
$service_banner_url  = '';
$vacation_mode       = 0;
$item_you_can_give   = '';

// Default values
$profile_picture_url = '';
$service_banner_url  = '';
$vacation_mode       = 0;
$item_you_can_give   = '';
$id_image_path       = ''; // ✅ add this line

$sql = "INSERT INTO user 
(first_name, last_name, province, city, barangay, email, profile_picture_url, service_banner_url, vacation_mode, item_you_can_give, password, id_image_path)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";


$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Prepare failed: ' . $conn->error]);
    exit();
}

$stmt->bind_param(
    "ssssssssssss",
    $first_name, $last_name, $province, $city, $barangay,
    $email, $profile_picture_url, $service_banner_url, $vacation_mode, $item_you_can_give,
    $hashed_password, $id_image_path
);


if ($stmt->execute()) {
    $user_id = $stmt->insert_id;

    // 🔹 Auto-insert lat/lng
    $coordsSql = "SELECT latitude, longitude FROM barangays WHERE name = ?";
    $stmtCoords = $conn->prepare($coordsSql);
    $stmtCoords->bind_param("s", $barangay);
    $stmtCoords->execute();
    $resultCoords = $stmtCoords->get_result();
    if ($rowCoords = $resultCoords->fetch_assoc()) {
        $lat = $rowCoords['latitude'];
        $lng = $rowCoords['longitude'];
        $updateSql = "UPDATE user SET latitude = ?, longitude = ? WHERE id = ?";
        $stmtUpdate = $conn->prepare($updateSql);
        $stmtUpdate->bind_param("ddi", $lat, $lng, $user_id);
        $stmtUpdate->execute();
        $stmtUpdate->close();
    }
    $stmtCoords->close();

    // Insert services (optional)
    if (!empty($services_you_can_offer)) {
        foreach ($services_you_can_offer as $service) {
            $sqlOffer = "INSERT INTO user_services_can_offer (user_id, service_name) VALUES (?, ?)";
            $stmtOffer = $conn->prepare($sqlOffer);
            $stmtOffer->bind_param("is", $user_id, $service);
            $stmtOffer->execute();
        }
    }

    if (!empty($services_looking_for)) {
        foreach ($services_looking_for as $service) {
            $sqlLooking = "INSERT INTO user_services_looking_for (user_id, service_name) VALUES (?, ?)";
            $stmtLooking = $conn->prepare($sqlLooking);
            $stmtLooking->bind_param("is", $user_id, $service);
            $stmtLooking->execute();
        }
    }

    $_SESSION['user_id'] = $user_id;
    $_SESSION['first_name'] = $first_name;
    $_SESSION['last_name'] = $last_name;
    $_SESSION['email'] = $email;
    $_SESSION['user_location'] = $barangay . ", " . $city;

    echo json_encode(['success' => true, 'message' => 'Account created successfully!', 'userId' => $user_id]);
} else {
    echo json_encode(['success' => false, 'message' => 'Error: ' . $stmt->error]);
}

$stmt->close();
$conn->close();
?>
