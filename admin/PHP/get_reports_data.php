<?php
require_once __DIR__ . "/db_con.php";
header("Content-Type: application/json");

$data = ["received" => [], "sent" => []];

// --- Received reports
// --- Received reports
$sql = "SELECT r.id, r.reporter_id, r.reported_id, r.reason, r.message, r.created_at, r.is_read,
               u1.first_name AS reporter_first, u1.last_name AS reporter_last,
               u2.first_name AS reported_first, u2.last_name AS reported_last
        FROM reports r
        JOIN user u1 ON r.reporter_id = u1.id
        JOIN user u2 ON r.reported_id = u2.id
        WHERE r.archived = 0
        ORDER BY r.created_at DESC";

$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $data["received"][] = [
            "id"        => $row["id"],
            "user"      => $row["reporter_first"] . " " . $row["reporter_last"] . " → " . $row["reported_first"] . " " . $row["reported_last"],
            "date"      => $row["created_at"],
            "reason"    => $row["reason"],  // ✅ Added reason field
            "message"   => $row["message"],
            "from"      => $row["reporter_first"] . " " . $row["reporter_last"],
            "to"        => $row["reported_first"] . " " . $row["reported_last"],
            "from_id"   => $row["reporter_id"],
            "to_id"     => $row["reported_id"],
            "is_read"   => (int)$row["is_read"]
        ];
    }
}


// --- Sent bans (admin reviews)
$sentSql = "SELECT ar.id, ar.report_id, ar.reviewer_notes, ar.action_taken, ar.created_at,
                   u.first_name, u.last_name
            FROM admin_reviews ar
            JOIN reports r ON ar.report_id = r.id
            JOIN user u ON r.reported_id = u.id
            ORDER BY ar.created_at DESC";

$sentResult = $conn->query($sentSql);

if ($sentResult && $sentResult->num_rows > 0) {
    while ($row = $sentResult->fetch_assoc()) {
        $data["sent"][] = [
            "id"       => $row["id"],
            "report_id"=> $row["report_id"],
            "notes"    => $row["reviewer_notes"],
            "action"   => $row["action_taken"],
            "date"     => $row["created_at"],
            "user"     => $row["first_name"] . " " . $row["last_name"]
        ];
    }
}

echo json_encode($data);
