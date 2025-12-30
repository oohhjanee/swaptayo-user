<?php
session_start();
header("Content-Type: application/json");
require_once __DIR__ . "/dbcon.php";

$reporter_id   = intval($_POST['reporter_id'] ?? 0);
$reported_id   = intval($_POST['reported_id'] ?? 0);
$reporter_name = trim($_POST['reporter_name'] ?? '');
$reported_name = trim($_POST['reported_name'] ?? '');
$reason        = trim($_POST['reason'] ?? ''); // ✅ Added reason field
$message       = trim($_POST['message'] ?? '');

if (!$reporter_id || !$reported_id || $reason === '') {
    echo json_encode([
        "success" => false,
        "message" => "Invalid input. Reporter, Reported, and Reason are required.",
        "post" => $_POST
    ]);
    exit;
}

$sql = "INSERT INTO reports (reporter_id, reporter_name, reported_id, reported_name, reason, message) 
        VALUES (?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
    exit;
}

$stmt->bind_param("isisss", $reporter_id, $reporter_name, $reported_id, $reported_name, $reason, $message);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "✅ Report saved successfully."]);
} else {
    echo json_encode(["success" => false, "message" => "Database error: " . $conn->error]);
}

$stmt->close();
$conn->close();
?>
