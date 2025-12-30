<?php
require_once "db_con.php";

$format = $_GET['format'] ?? 'csv';
$month = $_GET['month'] ?? 'all';
$year = $_GET['year'] ?? date("Y");

$sql = "
    SELECT 
        service_name AS skill,
        COUNT(*) AS count
    FROM user_services_can_offer
    WHERE YEAR(created_at) = ?
";
$params = [$year];
$types = "i";

if ($month !== "all") {
    $sql .= " AND MONTHNAME(created_at) = ?";
    $params[] = $month;
    $types .= "s";
}

$sql .= " GROUP BY service_name ORDER BY count DESC";
$stmt = $conn->prepare($sql);
$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$data = $result->fetch_all(MYSQLI_ASSOC);

// --- CSV ---
if ($format === "csv") {
    header("Content-Type: text/csv");
    header("Content-Disposition: attachment; filename=exchange_skills.csv");
    $out = fopen("php://output", "w");
    fputcsv($out, ["Skill", "Count"]);
    foreach ($data as $row) {
        fputcsv($out, [$row['skill'], $row['count']]);
    }
    fclose($out);
    exit;
}

// --- Excel ---
if ($format === "excel") {
    header("Content-Type: application/vnd.ms-excel");
    header("Content-Disposition: attachment; filename=exchange_skills.xls");
    echo "Skill\tCount\n";
    foreach ($data as $row) {
        echo $row['skill'] . "\t" . $row['count'] . "\n";
    }
    exit;
}
?>
