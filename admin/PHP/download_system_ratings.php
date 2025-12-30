<?php
require_once "db_con.php";

$format = $_GET['format'] ?? 'csv';
$month = $_GET['month'] ?? 'all';
$year = $_GET['year'] ?? '';
$rating = $_GET['rating'] ?? 'all';

$sql = "SELECT ur.rating, ur.created_at, u.first_name, u.last_name, u.email 
        FROM user_ratings ur
        JOIN user u ON ur.user_id = u.id
        WHERE 1=1";

$params = [];
$types = "";

// Month filter
if ($month !== "all") {
    $sql .= " AND MONTHNAME(ur.created_at) = ?";
    $params[] = $month;
    $types .= "s";
}

// Year filter
if (!empty($year)) {
    $sql .= " AND YEAR(ur.created_at) = ?";
    $params[] = $year;
    $types .= "i";
}

// Rating filter
if ($rating !== "all") {
    $sql .= " AND ur.rating = ?";
    $params[] = (int)$rating;
    $types .= "i";
}

$sql .= " ORDER BY ur.created_at DESC";

$stmt = $conn->prepare($sql);
if (!empty($params)) {
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}

if (empty($data)) {
    die("No ratings found.");
}

if ($format === "csv") {
    header("Content-Type: text/csv");
    header("Content-Disposition: attachment; filename=system_ratings.csv");

    $out = fopen("php://output", "w");
    fputcsv($out, ["Name", "Email", "Rating", "Date"]);
    foreach ($data as $row) {
        fputcsv($out, [
            $row['first_name'] . " " . $row['last_name'],
            $row['email'],
            $row['rating'],
            $row['created_at']
        ]);
    }
    fclose($out);

} elseif ($format === "excel") {
    header("Content-Type: application/vnd.ms-excel");
    header("Content-Disposition: attachment; filename=system_ratings.xls");

    echo "Name\tEmail\tRating\tDate\n";
    foreach ($data as $row) {
        echo $row['first_name'] . " " . $row['last_name'] . "\t" .
             $row['email'] . "\t" .
             $row['rating'] . "\t" .
             $row['created_at'] . "\n";
    }
}

exit;
?>
