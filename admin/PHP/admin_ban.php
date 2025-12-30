<?php
ob_start();
error_reporting(0);
ini_set('display_errors', 0);
header("Content-Type: application/json");
require_once "db_con.php";

$response = ["success" => false, "message" => "Unexpected error"];

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    echo json_encode(["success" => false, "message" => "Invalid request method"]);
    exit();
}

$user_id = $_POST["user_id"] ?? null;
$type = $_POST["type"] ?? null;
$days = $_POST["days"] ?? null;
$report_id = $_POST["report_id"] ?? null;
$reviewer_notes = $_POST["reviewer_notes"] ?? null;

if (!$user_id || !$type) {
    echo json_encode(["success" => false, "message" => "Missing parameters"]);
    exit();
}

// ✅ Step 1: Check user
$check = $conn->prepare("SELECT account_status FROM user WHERE id = ?");
$check->bind_param("i", $user_id);
$check->execute();
$res = $check->get_result();
if ($res->num_rows === 0) {
    echo json_encode(["success" => false, "message" => "User not found"]);
    exit();
}

$user = $res->fetch_assoc();
$current_status = $user['account_status'] ?? 'active';

// ✅ Step 2: Restrict double ban
if (in_array($current_status, ['temp_ban', 'perm_ban'])) {
    echo json_encode([
        "success" => true,
        "message" => "ℹ️ This person is already banned — no further action needed."
    ]);
    exit();
}

// ✅ Step 3: Apply ban
if ($type === "temporary" && $days) {
    $until = date("Y-m-d H:i:s", strtotime("+$days days"));
    $sql = $conn->prepare("UPDATE user SET account_status = 'temp_ban', ban_until = ? WHERE id = ?");
    $sql->bind_param("si", $until, $user_id);
    $msg = "Temporary ban applied until $until.";
} elseif ($type === "permanent") {
    $sql = $conn->prepare("UPDATE user SET account_status = 'perm_ban', ban_until = NULL WHERE id = ?");
    $sql->bind_param("i", $user_id);
    $msg = "Permanent ban applied.";
} else {
    echo json_encode(["success" => false, "message" => "Invalid ban type"]);
    exit();
}

if ($sql->execute()) {
    // ✅ Notify reporter and record in admin_reviews
    if (!empty($report_id)) {
        $getReporter = $conn->prepare("SELECT reporter_id FROM reports WHERE id = ?");
        $getReporter->bind_param("i", $report_id);
        $getReporter->execute();
        $repRes = $getReporter->get_result();
        if ($repRow = $repRes->fetch_assoc()) {
            $reporterId = $repRow['reporter_id'];
            $reporterMsg = ($type === "temporary")
                ? "Thank you for reporting. The user has been temporarily banned until $until."
                : "Thank you for reporting. The user has been permanently banned.";

            $notif2 = $conn->prepare("INSERT INTO notifications 
                (sender_id, receiver_id, first_name, profile_picture_url, status, type, title, message) 
                VALUES (999, ?, 'Admin', '', 'unread', 'admin_review', 'Report Update', ?)");
            $notif2->bind_param("is", $reporterId, $reporterMsg);
            $notif2->execute();
        }

        // ✅ Record admin review (for reported history)
        $admin_id = 999;
        $reviewer_notes = $reviewer_notes ?: "No notes";
        $review = $conn->prepare("INSERT INTO admin_reviews 
            (report_id, admin_id, reviewer_notes, action_taken, created_at) 
            VALUES (?, ?, ?, ?, NOW())");
        $review->bind_param("iiss", $report_id, $admin_id, $reviewer_notes, $type);
        $review->execute();
    }

    $response = ["success" => true, "message" => $msg];
} else {
    $response = ["success" => false, "message" => "DB error: " . $conn->error];
}

echo json_encode($response);
ob_end_flush();
exit;
?>
