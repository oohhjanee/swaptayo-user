<?php
require_once "db_con.php"; 
header("Content-Type: application/json");

// Kunin lahat ng users (basic info lang)
$sqlUser = "SELECT id, first_name, last_name, province, city, barangay, email, verified, account_status, created_at
            FROM user
            ORDER BY created_at DESC";
$resultUser = $conn->query($sqlUser);

$users = [];
while ($user = $resultUser->fetch_assoc()) {
    $userId = $user['id'];

    // Reports (sino nagreport sa kanya)
    $sqlReports = "SELECT CONCAT(u.first_name, ' ', u.last_name) AS reporter_name, 
                      r.message, r.created_at
               FROM reports r
               JOIN user u ON r.reporter_id = u.id
               WHERE r.reported_id = ?
               ORDER BY r.created_at DESC";
    $stmtReports = $conn->prepare($sqlReports);
    $stmtReports->bind_param("i", $userId);
    $stmtReports->execute();
    $resultReports = $stmtReports->get_result();

    $reports = [];
    while ($row = $resultReports->fetch_assoc()) {
        $reports[] = $row;
    }
    $user['reports'] = $reports;

    // Trade Ratings
    $sqlRatings = "SELECT tr.rating, tr.created_at,
                          u.first_name AS rater_first, u.last_name AS rater_last
                   FROM trade_ratings tr
                   JOIN user u ON tr.rater_id = u.id
                   WHERE tr.ratee_id = ?
                   ORDER BY tr.created_at DESC";
    $stmtRatings = $conn->prepare($sqlRatings);
    $stmtRatings->bind_param("i", $userId);
    $stmtRatings->execute();
    $resultRatings = $stmtRatings->get_result();

    $ratings = [];
    while ($row = $resultRatings->fetch_assoc()) {
        $ratings[] = [
            "from" => $row['rater_first'] . " " . $row['rater_last'],
            "rating" => $row['rating'],
            "created_at" => $row['created_at']
        ];
    }
    $user['ratings'] = $ratings;

    // Admin Actions (from admin_reviews)
    $sqlAdmin = "SELECT ar.reviewer_notes, ar.action_taken, ar.created_at
                 FROM admin_reviews ar
                 WHERE ar.report_id IN (SELECT id FROM reports WHERE reported_id = ?)
                 ORDER BY ar.created_at DESC";
    $stmtAdmin = $conn->prepare($sqlAdmin);
    $stmtAdmin->bind_param("i", $userId);
    $stmtAdmin->execute();
    $resultAdmin = $stmtAdmin->get_result();

    $adminActions = [];
    while ($row = $resultAdmin->fetch_assoc()) {
        $adminActions[] = $row;
    }
    $user['admin_actions'] = $adminActions;

    $users[] = $user;
}

echo json_encode(['success' => true, 'data' => $users]);
?>
