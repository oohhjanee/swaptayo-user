<?php
require_once __DIR__ . "/db_con.php";
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["ids"])) {
    $ids = explode(",", $_POST["ids"]);
    $ids = array_map("intval", $ids);

    if (count($ids) > 0) {
        $placeholders = implode(",", array_fill(0, count($ids), "?"));
        $sql = "UPDATE reports SET archived = 0 WHERE id IN ($placeholders)";
        $stmt = $conn->prepare($sql);

        if ($stmt) {
            $types = str_repeat("i", count($ids));
            $stmt->bind_param($types, ...$ids);

            if ($stmt->execute()) {
                echo json_encode(["success" => true, "message" => "Reports unarchived successfully."]);
            } else {
                echo json_encode(["success" => false, "message" => "Failed to unarchive reports."]);
            }
            $stmt->close();
        } else {
            echo json_encode(["success" => false, "message" => "Failed to prepare statement."]);
        }
    } else {
        echo json_encode(["success" => false, "message" => "No valid IDs."]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Invalid request."]);
}
