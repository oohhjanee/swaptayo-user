<?php
file_put_contents("debug_canOffer.txt", print_r($_POST['canOffer'] ?? 'NOT SET', true));

session_start();
header('Content-Type: application/json');
include 'dbcon.php';

$response = ['success' => false, 'message' => ''];

// Check if user is logged in
if (!isset($_SESSION['user_id'])) {
    $response['message'] = 'User not logged in.';
    echo json_encode($response);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    $response['message'] = 'Invalid request method.';
    echo json_encode($response);
    exit();
}

$user_id = $_SESSION['user_id'];
file_put_contents("debug_log.txt", print_r($_POST, true) . "\n", FILE_APPEND);
file_put_contents("debug_log.txt", print_r($_FILES, true) . "\n", FILE_APPEND);

// 🔐 Check lock flags for first_name and last_name
$lockStmt = $conn->prepare("SELECT first_name_locked, last_name_locked FROM user WHERE id=?");
$lockStmt->bind_param("i", $user_id);
$lockStmt->execute();
$locks = $lockStmt->get_result()->fetch_assoc();
$lockStmt->close();

// Initialize arrays for dynamic query
$update_fields = [];
$params = [];
$types = "";

// 1. Handle main form fields (name, contact, address, item, vacation_mode)
if (!empty($_POST['first_name']) && empty($locks['first_name_locked'])) {
    $update_fields[] = "first_name = ?";
    $params[] = $_POST['first_name'];
    $types .= "s";
}

if (!empty($_POST['last_name']) && empty($locks['last_name_locked'])) {
    $update_fields[] = "last_name = ?";
    $params[] = $_POST['last_name'];
    $types .= "s";
}

if (isset($_POST['bio'])) {
    $bio = substr(trim($_POST['bio']), 0, 150); // enforce 150 limit
    $update_fields[] = "bio = ?";
    $params[] = $bio;
    $types .= "s";
}

if (!empty($_POST['contact'])) {
    $update_fields[] = "contact = ?";
    $params[] = $_POST['contact'];
    $types .= "s";
}

if (isset($_POST['item_you_can_give'])) {
    $update_fields[] = "item_you_can_give = ?";
    $params[] = $_POST['item_you_can_give'];
    $types .= "s";
}

if (!empty($_POST['city'])) {
    $update_fields[] = "city = ?";
    $params[] = $_POST['city'];
    $types .= "s";
}

if (!empty($_POST['province'])) {
    $update_fields[] = "province = ?";
    $params[] = $_POST['province'];
    $types .= "s";
}

if (!empty($_POST['barangay'])) {
    $update_fields[] = "barangay = ?";
    $params[] = $_POST['barangay'];
    $types .= "s";
}

$vacation_mode = isset($_POST['vacation_mode']) ? (int)$_POST['vacation_mode'] : 0;
$update_fields[] = "vacation_mode = ?";
$params[] = $vacation_mode;
$types .= "i";


// 2. Handle Profile Picture Upload
if (isset($_FILES['profile_picture']) && $_FILES['profile_picture']['error'] == UPLOAD_ERR_OK) {
    $target_dir_fs = __DIR__ . "/../IMAGE/profile_pictures/";
    $target_dir_db = "../IMAGE/profile_pictures/";

    if (!is_dir($target_dir_fs)) {
        mkdir($target_dir_fs, 0755, true);
    }

    $file_extension = pathinfo($_FILES["profile_picture"]["name"], PATHINFO_EXTENSION);
    $new_filename = uniqid('profile_') . '.' . $file_extension;
    $target_file_fs = $target_dir_fs . $new_filename;

    if (move_uploaded_file($_FILES["profile_picture"]["tmp_name"], $target_file_fs)) {
        $profile_picture_path = $target_dir_db . $new_filename;
        $update_fields[] = "profile_picture_url = ?";
        $params[] = $profile_picture_path;
        $types .= "s";
        
     $response['profile_picture_url'] = $profile_picture_path;
    } else {
        $response['message'] .= "Failed to upload profile picture. ";
    }
}

// 3. Handle Service Banner Upload
if (isset($_FILES['service_banner']) && $_FILES['service_banner']['error'] == UPLOAD_ERR_OK) {
    $target_dir_fs = __DIR__ . "/../IMAGE/service_banners/";
    $target_dir_db = "../IMAGE/service_banners/";

    if (!is_dir($target_dir_fs)) {
        mkdir($target_dir_fs, 0755, true);
    }

    $file_extension = pathinfo($_FILES["service_banner"]["name"], PATHINFO_EXTENSION);
    $new_filename = uniqid('banner_') . '.' . $file_extension;
    $target_file_fs = $target_dir_fs . $new_filename;

    if (move_uploaded_file($_FILES["service_banner"]["tmp_name"], $target_file_fs)) {
        $service_banner_path = $target_dir_db . $new_filename;
        $update_fields[] = "service_banner_url = ?";
        $params[] = $service_banner_path;
        $types .= "s";
    } else {
        $response['message'] .= "Failed to upload service banner. ";
    }
}

// 4. Execute the main 'user' table update
if (!empty($update_fields)) {
    $sql_set = implode(", ", $update_fields);
    $sql = "UPDATE user SET $sql_set WHERE id = ?";
    $params[] = $user_id;
    $types .= "i";

    $stmt = $conn->prepare($sql);
    if ($stmt) {
        $stmt->bind_param($types, ...$params);
        if (!$stmt->execute()) {
            $response['message'] .= "Error updating profile details: " . $stmt->error . " ";
        }
        $stmt->close();
    } else {
        $response['message'] .= "Error preparing statement for user table: " . $conn->error . " ";
    }
}

// 5. Securely handle "Can Offer" Services
if (isset($_POST['canOffer']) && is_array($_POST['canOffer'])) {
    // Delete old entries
    $deleteStmt = $conn->prepare("DELETE FROM user_services_can_offer WHERE user_id = ?");
    if ($deleteStmt) {
        $deleteStmt->bind_param("i", $user_id);
        $deleteStmt->execute();
        $deleteStmt->close();
    } else {
        $response['message'] .= "Error preparing delete statement for services: " . $conn->error . " ";
    }

    // Insert new entries
    $insertStmt = $conn->prepare("INSERT INTO user_services_can_offer (user_id, service_name) VALUES (?, ?)");
    if ($insertStmt) {
        foreach ($_POST['canOffer'] as $service) {
            $service = trim($service);
            if (!empty($service)) {
                $insertStmt->bind_param("is", $user_id, $service);
                if (!$insertStmt->execute()) {
                    $response['message'] .= "Error inserting service: " . $insertStmt->error . " ";
                }
            }
        }
        $insertStmt->close();
    } else {
        $response['message'] .= "Error preparing insert statement for services: " . $conn->error . " ";
    }
}

// 6. Securely handle "Looking For" Services
if (isset($_POST['lookingFor']) && is_array($_POST['lookingFor'])) {
    // Delete old entries
    $deleteStmt = $conn->prepare("DELETE FROM user_looking_for_services WHERE user_id = ?");
    if ($deleteStmt) {
        $deleteStmt->bind_param("i", $user_id);
        $deleteStmt->execute();
        $deleteStmt->close();
    } else {
        $response['message'] .= "Error preparing delete statement for lookingFor services: " . $conn->error . " ";
    }

    // Insert new entries
    $insertStmt = $conn->prepare("INSERT INTO user_looking_for_services (user_id, service_name) VALUES (?, ?)");
    if ($insertStmt) {
        foreach ($_POST['lookingFor'] as $service) {
            $service = trim($service);
            if (!empty($service)) {
                $insertStmt->bind_param("is", $user_id, $service);
                if (!$insertStmt->execute()) {
                    $response['message'] .= "Error inserting lookingFor service: " . $insertStmt->error . " ";
                }
            }
        }
        $insertStmt->close();
    } else {
        $response['message'] .= "Error preparing insert statement for lookingFor services: " . $conn->error . " ";
    }
}


// Final Response
if (empty($response['message'])) {
    $response['success'] = true;
    $response['message'] = 'Profile updated successfully!';
} else {
    $response['success'] = false;
}

$conn->close();

echo json_encode($response);
?>
