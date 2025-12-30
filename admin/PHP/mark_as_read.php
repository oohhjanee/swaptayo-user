<?php
require_once __DIR__ . "/db_con.php";
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $ids = $_POST['ids'] ?? '';
    if (!$ids) {
        echo json_encode(["success" => false, "message" => "No IDs provided"]);
        exit;
    }

    $idArray = array_map('intval', explode(',', $ids));
    $idList = implode(',', $idArray);

    $sql = "UPDATE reports SET is_read = 1 WHERE id IN ($idList)";
    if ($conn->query($sql)) {
        echo json_encode(["success" => true]);
    } else {
        echo json_encode(["success" => false, "message" => $conn->error]);
    }
}
