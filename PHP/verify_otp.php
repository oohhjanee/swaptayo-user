<?php
session_start();
header('Content-Type: application/json');

$otp = $_POST['otp'] ?? '';

if (!$otp) {
    echo json_encode(['success' => false, 'message' => 'OTP is required']);
    exit();
}

if (!isset($_SESSION['reset_otp']) || !isset($_SESSION['reset_email'])) {
    echo json_encode(['success' => false, 'message' => 'No OTP session found']);
    exit();
}

if (time() > $_SESSION['reset_expiry']) {
    echo json_encode(['success' => false, 'message' => 'OTP expired']);
    exit();
}

if ($otp == $_SESSION['reset_otp']) {
    $_SESSION['otp_verified'] = true;
    echo json_encode(['success' => true, 'message' => 'OTP verified']);
} else {
    echo json_encode(['success' => false, 'message' => 'Invalid OTP']);
}
?>