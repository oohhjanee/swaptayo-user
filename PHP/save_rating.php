<?php
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Content-Type: application/json");
include 'dbcon.php';

$rating = isset($_POST['rating']) ? (int)$_POST['rating'] : 0;
$user_id = $_SESSION['user_id'] ?? 0;

if ($user_id > 0 && $rating > 0) {
    $stmt = $conn->prepare("INSERT INTO user_ratings (user_id, rating) VALUES (?, ?)");
    $stmt->bind_param("ii", $user_id, $rating);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Rating saved successfully']);
    } else {
        echo json_encode(['success' => false, 'message' => 'DB error: ' . $stmt->error]);
    }

    $stmt->close();
} else {
    echo json_encode(['success' => false, 'message' => 'No user logged in or invalid rating']);
}

$conn->close();
