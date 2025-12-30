<?php
require_once "db_con.php";

$format   = $_GET['format'] ?? 'csv';
$searchTerm = strtolower($_GET['q'] ?? '');
$verified = $_GET['verified'] ?? 'all';
$status   = $_GET['status'] ?? 'all';
$date     = $_GET['date'] ?? 'all';
$ratings  = $_GET['ratings'] ?? 'default';

$sqlUser = "SELECT u.id, u.first_name, u.last_name, u.email, u.verified, u.account_status, u.created_at 
            FROM user u WHERE 1=1";
$params = [];
$types  = "";

// 🔍 Search filter
if (!empty($searchTerm)) {
    $sqlUser .= " AND (LOWER(u.first_name) LIKE ? OR LOWER(u.last_name) LIKE ? OR LOWER(u.email) LIKE ?)";
    $like = "%$searchTerm%";
    $params = [$like, $like, $like];
    $types = "sss";
}

// ✅ Verified
if ($verified === "1") {
    $sqlUser .= " AND u.verified = 1";
} elseif ($verified === "0") {
    $sqlUser .= " AND u.verified = 0";
}

// ✅ Account Status
if ($status !== "all") {
    $sqlUser .= " AND u.account_status = ?";
    $params[] = $status;
    $types .= "s";
}

// ✅ Date Joined
if ($date === "this_month") {
    $sqlUser .= " AND MONTH(u.created_at) = MONTH(CURDATE()) AND YEAR(u.created_at) = YEAR(CURDATE())";
} elseif ($date === "last_month") {
    $sqlUser .= " AND MONTH(u.created_at) = MONTH(CURDATE() - INTERVAL 1 MONTH) 
                  AND YEAR(u.created_at) = YEAR(CURDATE() - INTERVAL 1 MONTH)";
} elseif ($date === "this_year") {
    $sqlUser .= " AND YEAR(u.created_at) = YEAR(CURDATE())";
}

// ✅ Ratings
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
$result = $stmtUser->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

if (empty($data)) {
    die("No data found.");
}

if ($format === "csv") {
    header("Content-Type: text/csv");
    header("Content-Disposition: attachment; filename=review_users.csv");

    $out = fopen("php://output", "w");
    fputcsv($out, array_keys($data[0])); // header
    foreach ($data as $row) {
        fputcsv($out, $row);
    }
    fclose($out);

} elseif ($format === "excel") {
    header("Content-Type: application/vnd.ms-excel");
    header("Content-Disposition: attachment; filename=review_users.xls");

    echo implode("\t", array_keys($data[0])) . "\n";
    foreach ($data as $row) {
        echo implode("\t", $row) . "\n";
    }
}
exit;
?>
