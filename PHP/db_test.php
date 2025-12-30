<?php
$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; // palitan kung iba ang database name mo

$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
echo "✅ Successfully connected to MySQL database!";
$conn->close();
?>
