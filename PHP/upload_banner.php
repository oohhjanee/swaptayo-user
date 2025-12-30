<?php
// Tiyakin na nagre-return ang script ng JSON
header('Content-Type: application/json');

// Include ang database connection
include 'dbcon.php';
session_start();

// I-check kung may user na naka-login
if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'Not logged in.']);
    exit();
}

$user_id = $_SESSION['user_id'];
$response = ['success' => false, 'url' => '', 'message' => ''];

// I-check kung may in-upload na file
if (isset($_FILES['image']) && $_FILES['image']['error'] == UPLOAD_ERR_OK) {
    $target_dir_fs = dirname(__DIR__) . "/IMAGE/service_banners/";
$target_dir_db = "/IMAGE/service_banners/";


    // Gumawa ng directory kung wala pa
    if (!is_dir($target_dir_fs)) {
        mkdir($target_dir_fs, 0755, true);
    }

    $file_extension = pathinfo($_FILES["image"]["name"], PATHINFO_EXTENSION);
    $new_filename = uniqid('banner_') . '.' . $file_extension;
    $target_file_fs = $target_dir_fs . $new_filename;

    // Ilipat ang file sa tamang folder
    if (move_uploaded_file($_FILES["image"]["tmp_name"], $target_file_fs)) {
        $service_banner_path = $target_dir_db . $new_filename;
        
        // I-update lang ang 'service_banner_url' sa database
        $stmt = $conn->prepare("UPDATE user SET service_banner_url = ? WHERE id = ?");
        $stmt->bind_param("si", $service_banner_path, $user_id);

        if ($stmt->execute()) {
            $response['success'] = true;
            $response['url'] = $service_banner_path;
            $response['message'] = 'Service banner uploaded successfully.';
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

$conn->close();

// I-print ang JSON response para mabasa ng JavaScript
echo json_encode($response);
?>