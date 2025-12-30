<?php
include '../db_con.php';

$email = "adminswaptayo143";
$password = "swaptayo520"; // plain text

$stmt = $conn->prepare("INSERT INTO admins (email, password) VALUES (?, ?)");
$stmt->bind_param("ss", $email, $password);

if ($stmt->execute()) {
    echo "✅ Admin inserted successfully (plain text).";
} else {
    echo "❌ Error: " . $stmt->error;
}

$stmt->close();
$conn->close();
?>
