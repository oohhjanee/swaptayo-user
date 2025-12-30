<?php
require_once __DIR__ . "/db_con.php";
header("Content-Type: application/json");
error_reporting(E_ALL);
ini_set('display_errors', 1);

$data = [];

$month = $_GET['month'] ?? 'all';
$year  = $_GET['year'] ?? '';

$sql = "
    SELECT 
        r.id, 
        r.reason AS reason,          -- ✅ show reason (e.g., Scamming, Harassment)
        r.message AS message,        -- ✅ show message (the user's detailed text)
        r.created_at AS report_date,
        CONCAT(u1.first_name, ' ', u1.last_name) AS reporter,
        CONCAT(u2.first_name, ' ', u2.last_name) AS reported,
        COALESCE(ar.action_taken, 'Pending') AS action_taken,
        ar.reviewer_notes,
        ar.created_at AS action_date
    FROM reports r
    JOIN user u1 ON r.reporter_id = u1.id
    JOIN user u2 ON r.reported_id = u2.id
    LEFT JOIN admin_reviews ar ON r.id = ar.report_id
    WHERE 1
";

$params = [];
$types  = "";

// 🔹 Month filter
if ($month !== "all") {
    $sql .= " AND MONTHNAME(r.created_at) = ?";
    $params[] = $month;
    $types   .= "s";
}

// 🔹 Year filter
if (!empty($year)) {
    $sql .= " AND YEAR(r.created_at) = ?";
    $params[] = $year;
    $types   .= "i";
}

// 🔹 Sort so latest reports/actions appear first
$sql .= " ORDER BY 
    CASE 
        WHEN ar.created_at IS NOT NULL THEN ar.created_at 
        ELSE r.created_at 
    END DESC";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(["error" => "Failed to prepare statement"]);
    exit;
}

if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

if ($result) {
    while ($row = $result->fetch_assoc()) {
        $actionDetails = $row["action_taken"];
        if (!empty($row["reviewer_notes"])) {
            $actionDetails .= " (Notes: {$row["reviewer_notes"]})";
        }

        $data[] = [
            "reporter"     => $row["reporter"],
            "date"         => date("Y-m-d H:i", strtotime($row["report_date"])),
            "reported"     => $row["reported"],
            "reason"       => $row["reason"],      // ✅ will be shown as column “Reason”
            "message"      => $row["message"],     // ✅ we’ll use this as “Message” display in JS
            "action"       => $actionDetails,
            "date_action"  => $row["action_date"] 
                                ? date("Y-m-d H:i", strtotime($row["action_date"])) 
                                : "N/A"
        ];
    }
}

echo json_encode($data);
?>
