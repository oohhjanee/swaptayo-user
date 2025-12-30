<?php
session_start();
include 'config.php'; // or adjust path if needed

if (!isset($_SESSION['user_id'])) {
    header("Location: login.php");
    exit();
}

$user_id = $_SESSION['user_id'];
$partner_id = $_GET['partner_id'];

$chat_id = ($user_id < $partner_id) ? "$user_id-$partner_id" : "$partner_id-$user_id";

// Redirect to message page
header("Location: ../HTML/message.php?chat_id=$chat_id&partner_id=$partner_id");
exit();
?>
