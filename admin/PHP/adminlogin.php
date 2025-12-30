<?php
session_start();
require_once "db_con.php";

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$email = $_POST['email'] ?? '';
$password = $_POST['password'] ?? '';

if ($email && $password) {
    $stmt = $conn->prepare("SELECT * FROM admins WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($row = $result->fetch_assoc()) {
        if ($password === $row['password']) { // plain text compare
            $_SESSION['admin_id'] = $row['admin_id'];
            $_SESSION['admin_email'] = $row['email'];
            echo "success";   // ✅ JS will see this
        } else {
            echo "invalid";   // ✅ Wrong password
        }
    } else {
        echo "notfound";      // ✅ No account found
    }
    $stmt->close();
}

$conn->close();
?>
