<?php
session_start();
header('Content-Type: application/json');
require_once __DIR__ . "/dbcon.php";

$user_id = $_SESSION['user_id'] ?? null;
$post_id = intval($_POST['post_id'] ?? 0);

if (!$user_id) {
    echo json_encode(['success' => false, 'message' => 'Not logged in']);
    exit;
}

if (!$post_id) {
    echo json_encode(['success' => false, 'message' => 'Invalid post ID']);
    exit;
}

// update status sa user_admin_posts
$sql = "UPDATE user_admin_posts 
        SET status = 'read' 
        WHERE user_id = ? AND post_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("ii", $user_id, $post_id);

if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false, 'message' => 'DB error']);
}
?>
