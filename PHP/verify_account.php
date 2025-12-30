<?php
session_start();
header('Content-Type: application/json');

// Check if user is logged in
$userId = $_SESSION['user_id'] ?? null;
if (!$userId) {
    echo json_encode(['success' => false, 'message' => 'User not logged in']);
    exit;
}

// Connect to database
$conn = new mysqli("localhost","swaptayo_user","","swaptayo_db");
if ($conn->connect_error) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit;
}

// Check if user is already verified
$result = $conn->query("SELECT verified FROM user WHERE id = $userId");
if ($result && $row = $result->fetch_assoc()) {
    if ($row['verified']) {
        echo json_encode(['success' => true, 'message' => 'Your account is already verified']);
        exit;
    }
} else {
    echo json_encode(['success' => false, 'message' => 'User not found']);
    exit;
}

// Update user to verified
$update = $conn->query("UPDATE user SET verified = 1 WHERE id = $userId");
if ($update) {
    echo json_encode(['success' => true, 'message' => 'Account verified successfully!']);
} else {
    echo json_encode(['success' => false, 'message' => 'Failed to verify account']);
}
exit;
