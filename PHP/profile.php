<?php
session_start();
include 'dbcon.php';

$user_id = $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT vacation_mode FROM user WHERE id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();
$row = $result->fetch_assoc();

$vacation_mode_text = ($row['vacation_mode'] == 1) ? "Temporary not available" : "Available";
?>
<div class="profile-status">
    <p>Status: <strong><?php echo $vacation_mode_text; ?></strong></p>
</div>
