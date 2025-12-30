<?php
include '../PHP/db_connect.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $title = $_POST['title'] ?? '';
    $content = $_POST['content'] ?? '';
    $sender_id = 0; // admin/system
    $receiver_id = 0; // 0 = broadcast sa lahat ng user

    if (!empty($title) && !empty($content)) {
        $stmt = $conn->prepare("INSERT INTO notifications 
            (sender_id, receiver_id, first_name, profile_picture_url, status, type, title, message) 
            VALUES (?, ?, ?, ?, 'unread', 'announcement', ?, ?)");
        
        $first_name = "Admin";
        $profile_picture_url = "../assets/admin.png";

        // Sa message ilalagay yung content ng post
        $stmt->bind_param("iissss", $sender_id, $receiver_id, $first_name, $profile_picture_url, $title, $content);

        if ($stmt->execute()) {
            echo json_encode(["status" => "success", "message" => "Notification sent."]);
        } else {
            echo json_encode(["status" => "error", "message" => "Failed to save notification."]);
        }
    } else {
        echo json_encode(["status" => "error", "message" => "Title and content required."]);
    }
}
?>
