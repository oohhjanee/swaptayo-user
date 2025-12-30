<?php
require_once "db_con.php";
header("Content-Type: application/json");

$input = json_decode(file_get_contents("php://input"), true);
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if (!$email || !$password) {
  echo json_encode(['success' => false, 'message' => 'Email at Password ay required.']); exit;
}

// hash password (recommended)
$hash = password_hash($password, PASSWORD_DEFAULT);

// safe defaults for NOT NULL columns
$first_name = '';
$last_name  = '';
$province   = '';
$barangay   = '';
$city       = '';
$profile_picture_url = '';
$service_banner_url  = '';
$vacation_mode = 0; // tinyint
$item_you_can_give = '';
$verified = 0;
$id_image_path = '';
$status = 'pending';
$account_status = 'active';

$sql = "INSERT INTO user 
  (first_name, last_name, province, barangay, city, email, profile_picture_url, service_banner_url, vacation_mode, item_you_can_give, password, verified, id_image_path, status, account_status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

$stmt = $conn->prepare($sql);
$stmt->bind_param(
  "ssssssssississs",
  $first_name, $last_name, $province, $barangay, $city, $email, $profile_picture_url, $service_banner_url,
  $vacation_mode, $item_you_can_give, $hash, $verified, $id_image_path, $status, $account_status
);

try {
  $ok = $stmt->execute();
  if ($ok) {
    echo json_encode(['success' => true, 'message' => 'User created', 'id' => $stmt->insert_id]);
  } else {
    // check duplicate email
    if ($conn->errno == 1062) {
      echo json_encode(['success' => false, 'message' => 'Email already exists.']);
    } else {
      echo json_encode(['success' => false, 'message' => 'DB error: '.$conn->error]);
    }
  }
} catch (Throwable $e) {
  echo json_encode(['success' => false, 'message' => 'Server error.']);
}
