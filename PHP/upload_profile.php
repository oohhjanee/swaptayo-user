<?php
session_start();
header('Content-Type: application/json');

// Siguraduhin na kasama ang database connection
include_once 'dbcon.php';

$response = ['success' => false, 'url' => '', 'message' => ''];

// I-check kung may user na naka-login bago mag-proceed
if (!isset($_SESSION['user_id'])) {
    $response['message'] = 'Not logged in.';
    if (isset($conn)) {
        $conn->close();
    }
    echo json_encode($response);
    exit();
}

$user_id = $_SESSION['user_id'];

// I-check kung successful ang database connection
if (!$conn) {
    $response['message'] = 'Database connection failed.';
    echo json_encode($response);
    exit();
}

// I-check kung may in-upload na file
if (isset($_FILES['image']) && $_FILES['image']['error'] == UPLOAD_ERR_OK) {
    // Relative path mula sa PHP folder pataas sa IMAGE/profile_pictures
$target_dir_fs = dirname(__DIR__) . "/IMAGE/profile_pictures/"; 
$target_dir_db = "/IMAGE/profile_pictures/";

    // Gumawa ng directory kung wala pa
    if (!is_dir($target_dir_fs)) {
        mkdir($target_dir_fs, 0755, true);
    }

    $file_extension = pathinfo($_FILES["image"]["name"], PATHINFO_EXTENSION);
    $new_filename = uniqid('profile_') . '.' . $file_extension;
    $target_file_fs = $target_dir_fs . $new_filename;

    // Ilipat ang file sa tamang folder
    if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file_fs)) {
        $profile_picture_path = $target_dir_db . $new_filename;
        
        // I-update lang ang 'profile_picture_url' sa database
        $stmt = $conn->prepare("UPDATE user SET profile_picture_url = ? WHERE id = ?");
        $stmt->bind_param("si", $profile_picture_path, $user_id);

        if ($stmt->execute()) {
            $response['success'] = true;
            $response['url'] = $profile_picture_path;
            $response['message'] = 'Profile picture uploaded successfully.';
        } else {
            $response['message'] = 'Database update failed.';
        }
        $stmt->close();
    } else {
        $response['message'] = 'Failed to move uploaded file.';
    }
} else {
    $response['message'] = 'No file uploaded or an upload error occurred.';
}

if ($conn) {
    $conn->close();
}

// I-print ang JSON response para mabasa ng JavaScript
echo json_encode($response);
?>