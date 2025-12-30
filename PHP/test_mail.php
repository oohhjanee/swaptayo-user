<?php
// Load Composer autoload
require __DIR__ . '/../vendor/autoload.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

$mail = new PHPMailer(true);

try {
    // Server settings
    $mail->isSMTP();
    $mail->Host = 'smtp.gmail.com';
    $mail->SMTPAuth = true;
    $mail->Username = '23-69289@g.batstate-u.edu.ph';      // <-- palitan ng Gmail mo
    $mail->Password = 'phlj yeln fxlk dhml';        // <-- Gmail App Password
    $mail->SMTPSecure = 'tls';
    $mail->Port = 587;

    // Recipients
    $mail->setFrom('23-69289@g.batstate-u.edu.ph', 'SwapTayo');
    $mail->addAddress('maniliromyjane@gmail.com'); // <-- kung saan mo gustong ipadala

    // Content
    $mail->isHTML(true);
    $mail->Subject = 'Test Email from SwapTayo';
    $mail->Body    = 'Hello! This is a <b>test email</b> from SwapTayo.';

    $mail->send();
    echo '✅ Test email sent successfully!';
} catch (Exception $e) {
    echo "❌ Mailer Error: {$mail->ErrorInfo}";
}
?>