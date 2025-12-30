<?php
require_once "db_con.php";
header("Content-Type: application/json");

$input = json_decode(file_get_contents("php://input"), true);
$id = intval($input['id'] ?? 0);
$email = trim($input['email'] ?? '');
$password = $input['password'] ?? '';

if ($id <= 0 || !$email) {
  echo json_encode(['success' => false, 'message' => 'Invalid ID or Email.']); exit;
}

if ($password === '' || $password === null) {
  // update email only
  $sql = "UPDATE user SET email = ? WHERE id = ? LIMIT 1";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("si", $email, $id);
} else {
  // update email + password
  $hash = password_hash($password, PASSWORD_DEFAULT);
  $sql = "UPDATE user SET email = ?, password = ? WHERE id = ? LIMIT 1";
  $stmt = $conn->prepare($sql);
  $stmt->bind_param("ssi", $email, $hash, $id);
}

try {
  $ok = $stmt->execute();
  if ($ok) {
    echo json_encode(['success' => true, 'message' => 'User updated']);
  } else {
    if ($conn->errno == 1062) {
      echo json_encode(['success' => false, 'message' => 'Email already exists.']);
    } else {
      echo json_encode(['success' => false, 'message' => 'DB error: '.$conn->error]);
    }
  }
} catch (Throwable $e) {
  echo json_encode(['success' => false, 'message' => 'Server error.']);
}
