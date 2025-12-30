<?php
include 'db_con.php'; // siguraduhing tama yung database connection

$title = $_POST['title'] ?? '';
$content = $_POST['content'] ?? '';
$category = $_POST['category'] ?? '';

if($title && $content){
    $stmt = $conn->prepare("INSERT INTO admin_posts (title, content, category) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $title, $content, $category);
    if($stmt->execute()){
        echo json_encode(['status'=>'success', 'message'=>'Announcement posted successfully!']);
    } else {
        echo json_encode(['status'=>'error', 'message'=>'Failed to post announcement.']);
    }
} else {
    echo json_encode(['status'=>'error', 'message'=>'Title and content are required.']);
}
?>
