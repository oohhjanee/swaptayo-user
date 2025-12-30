<?php
require_once __DIR__ . "/db_con.php";
header("Content-Type: application/json");

if ($_SERVER["REQUEST_METHOD"] === "POST" && isset($_POST["ids"])) {
    $ids = explode(",", $_POST["ids"]);
    $ids = array_map("intval", $ids); // sanitize integers only

    if (count($ids) > 0) {
        // build placeholders (?, ?, ?)
        $placeholders = implode(",", array_fill(0, count($ids), "?"));
        $sql = "UPDATE reports SET archived = 1 WHERE id IN ($placeholders)";

        $stmt = $conn->prepare($sql);
        if ($stmt) {
            $types = str_repeat("i", count($ids)); // "iii" for 3 integers
            $stmt->bind_param($types, ...$ids);

            if ($stmt->execute()) {
                echo json_encode(["success" => true, "message" => "Reports archived successfully."]);
            } else {
                echo json_encode(["success" => false, "message" => "Failed to execute query."]);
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
