<?php
require_once "db_con.php"; 
header("Content-Type: application/json");

$searchTerm = strtolower($_GET['q'] ?? ''); // 🔥 lowercase para case-insensitive
$verified   = $_GET['verified'] ?? 'all';
$status     = $_GET['status'] ?? 'all';
$date       = $_GET['date'] ?? 'all';
$ratings    = $_GET['ratings'] ?? 'default';

$sqlUser = "SELECT id, first_name, last_name, province, city, barangay, email, verified, account_status, created_at
            FROM user u WHERE 1=1";
$params = [];
$types  = "";

// 🔍 Search filter (case-insensitive)
if (!empty($searchTerm)) {
    $sqlUser .= " AND (LOWER(u.first_name) LIKE ? OR LOWER(u.last_name) LIKE ? OR LOWER(u.email) LIKE ?)";
    $like = "%$searchTerm%";
    $params[] = $like;
    $params[] = $like;
    $params[] = $like;
    $types .= "sss";
}

// ✅ Verified filter
if ($verified === "1") {
    $sqlUser .= " AND u.verified = 1";
} elseif ($verified === "0") {
    $sqlUser .= " AND u.verified = 0";
}

// ✅ Account Status filter
if ($status !== "all") {
    $sqlUser .= " AND u.account_status = ?";
    $params[] = $status;
    $types .= "s";
}

// ✅ Date filter
if ($date === "this_month") {
    $sqlUser .= " AND MONTH(u.created_at) = MONTH(CURDATE()) AND YEAR(u.created_at) = YEAR(CURDATE())";
} elseif ($date === "last_month") {
    $sqlUser .= " AND MONTH(u.created_at) = MONTH(CURDATE() - INTERVAL 1 MONTH) 
                  AND YEAR(u.created_at) = YEAR(CURDATE() - INTERVAL 1 MONTH)";
} elseif ($date === "this_year") {
    $sqlUser .= " AND YEAR(u.created_at) = YEAR(CURDATE())";
}

// ✅ Ratings filter (ordering only)
if ($ratings === "high") {
    $sqlUser .= " ORDER BY (SELECT AVG(rating) FROM trade_ratings tr WHERE tr.ratee_id = u.id) DESC";
} elseif ($ratings === "low") {
    $sqlUser .= " ORDER BY (SELECT AVG(rating) FROM trade_ratings tr WHERE tr.ratee_id = u.id) ASC";
} else {
    $sqlUser .= " ORDER BY u.created_at DESC";
}

$stmtUser = $conn->prepare($sqlUser);
if (!empty($params)) {
    $stmtUser->bind_param($types, ...$params);
}
$stmtUser->execute();
$resultUser = $stmtUser->get_result();

$users = [];
while ($user = $resultUser->fetch_assoc()) {
    $userId = $user['id'];

    // Reports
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

    // Ratings
    $sqlRatings = "SELECT tr.rating, tr.created_at, u.first_name, u.last_name 
                   FROM trade_ratings tr
                   JOIN user u ON tr.rater_id = u.id
                   WHERE tr.ratee_id = ?
                   ORDER BY tr.created_at DESC";
    $stmtRatings = $conn->prepare($sqlRatings);
    $stmtRatings->bind_param("i", $userId);
    $stmtRatings->execute();
    $resultRatings = $stmtRatings->get_result();

    $ratingsArr = [];
    while ($row = $resultRatings->fetch_assoc()) {
        $ratingsArr[] = [
            "from" => $row['first_name'] . " " . $row['last_name'],
            "rating" => $row['rating'],
            "created_at" => $row['created_at']
        ];
    }
    $user['ratings'] = $ratingsArr;

    // Admin actions
    $sqlAdmin = "SELECT action_taken, reviewer_notes, created_at 
                 FROM admin_reviews 
                 WHERE report_id IN (SELECT id FROM reports WHERE reported_id = ?)
                 ORDER BY created_at DESC";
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
