<?php
session_start();

if (!isset($_SESSION['otp_verified']) || $_SESSION['otp_verified'] !== true) {
    echo "Unauthorized access. Please verify OTP first.";
    exit();
}

// DB Connection
$servername = "localhost";
$username = "swaptayo_user"; // default sa XAMPP
$password = "Swaptayo2025@";     // default ay walang password
$dbname = "swaptayo_db"; 

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Database connection failed");
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $newPass = $_POST['new_password'] ?? '';
    $confirmPass = $_POST['confirm_password'] ?? '';

    if ($newPass !== $confirmPass) {
        $error = "Passwords do not match";
    } elseif (strlen($newPass) < 8) {
        $error = "Password must be at least 8 characters";
    } else {
        $hashedPass = password_hash($newPass, PASSWORD_BCRYPT);
        $email = $_SESSION['reset_email'];

        $stmt = $conn->prepare("UPDATE user SET password = ? WHERE email = ?");
        $stmt->bind_param("ss", $hashedPass, $email);
        if ($stmt->execute()) {
            unset($_SESSION['reset_otp'], $_SESSION['otp_verified'], $_SESSION['reset_email']);
            $success = "Password reset successfully! You can now <a href='../HTML/login.html'>login</a>.";
        } else {
            $error = "Error updating password";
        }
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reset Password</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <style>
        .password-input-container {
            position: relative;
            width: 100%;
        }

        .password-input-container input {
            width: 100%;
            padding-right: 40px; /* Para may espasyo ang mata */
        }

        .toggle-password {
            position: absolute;
            right: 15px;
            top: 50%;
            transform: translateY(-50%);
            cursor: pointer;
            color: #999;
        }
    </style>
</head>

<body id="resetPasswordPage">
    <div class="reset-password-card">
        <h1>Reset Your Password</h1>
        <?php if (!empty($error)) echo "<p class='password-error'>$error</p>"; ?>
        <?php if (!empty($success)) echo "<p style='color:green;'>$success</p>"; ?>
        <form id="resetPasswordForm" method="POST">
            <div class="input-group">
                <div class="password-input-container">
                    <input type="password" name="new_password" placeholder="Enter new password" required>
                    <i class="fa fa-eye-slash toggle-password"></i>
                </div>
            </div>

            <div class="input-group">
                <div class="password-input-container">
                    <input type="password" name="confirm_password" placeholder="Confirm new password" required>
                    <i class="fa fa-eye-slash toggle-password"></i>
                </div>
            </div>

            <button type="submit">Submit</button>
        </form>
    </div>
</body>
<script src="../JS/login.js"></script>


</html>
