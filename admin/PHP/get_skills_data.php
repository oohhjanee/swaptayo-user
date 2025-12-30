<?php
require_once "db_con.php";
header("Content-Type: application/json");

$month = $_GET['month'] ?? 'all';
$year = $_GET['year'] ?? date("Y");
$category = $_GET['category'] ?? 'all'; // ✅ new filter

// ✅ Map of service_name → category_id
$categoryMap = [
    // Writing
    "Document Proofreading" => 1, "Poem Writing" => 1, "Story Writing" => 1, "Content Writing" => 1,
    "Blog Writing" => 1, "Spoken Poetry" => 1, "Script Writing" => 1, "Song Lyric writing" => 1,
    // Graphic Design
    "Graphic Design" => 2, "UI/UX Design" => 2, "Video Editing" => 2, "Photo Editing" => 2,
    "Poster Design" => 2, "Flyer Design" => 2, "Banners Design" => 2, "Logo Design" => 2,
    "Infographic Design" => 2, "Resume Builder" => 2, "Screen Replacement" => 2,
    "Battery Replacement" => 2, "Fix Smart Tv" => 2, "Fix Tv Remote" => 2,
    "Fix Washing Machine" => 2, "Fix Refrigerator" => 2, "Fix Smart Device" => 2,
    "Fix Overheating console" => 2,
    // Arts
    "Photography Session" => 3, "Art Comission" => 3, "Handicraft" => 3,
    "Tailoring" => 3, "Event Hosting" => 3,
    // Household Living
    "Walking Pet" => 4, "Laundry" => 4, "Car Washing" => 4,
    // Repair
    "Shoe Repair" => 5, "Bag Repair" => 5, "Watch battery Replacement" => 5,
    "Umbrella Repair" => 5, "Clothing Alterations" => 5, "Furniture Fixing" => 5,
    "Bicycle Repair" => 5, "Door Lock Repair" => 5, "Electric Fan Repair" => 5,
    "Restore Leather Belt" => 5, "Patch Torn Clothes" => 5
];

// === Base Query ===
$sql = "
    SELECT 
        service_name,
        MONTH(`created at`) AS month_num,
        COUNT(*) AS count
    FROM user_looking_for_services
    WHERE YEAR(`created at`) = ?
";
$params = [$year];
$types = "i";

// ✅ Month filter
if ($month !== "all") {
    $monthNum = date('n', strtotime($month));
    $sql .= " AND MONTH(`created at`) = ?";
    $params[] = $monthNum;
    $types .= "i";
}

$sql .= " GROUP BY service_name, MONTH(`created at`)";
$stmt = $conn->prepare($sql);
$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$months = [
    1=>"January",2=>"February",3=>"March",4=>"April",5=>"May",6=>"June",
    7=>"July",8=>"August",9=>"September",10=>"October",11=>"November",12=>"December"
];

$services = [];

while ($row = $result->fetch_assoc()) {
    $service = $row['service_name'];
    $monthNum = (int)$row['month_num'];
    $count = (int)$row['count'];

    // ✅ Skip services not in the category map
    if (!isset($categoryMap[$service])) continue;

    // ✅ Category filter
    if ($category !== 'all' && $categoryMap[$service] != $category) continue;

    if (!isset($services[$service])) {
        $services[$service] = [
            "skill" => $service,
            "count" => 0,
            "monthlyCounts" => array_fill_keys($months, 0)
        ];
    }
    $services[$service]["count"] += $count;
    $services[$service]["monthlyCounts"][$months[$monthNum]] = $count;
}

// === Assign colors ===
$colors = ['#f97316','#38b449','#3b82f6','#e11d48','#facc15','#8b5cf6','#22d3ee','#f43f5e','#10b981','#7c3aed'];
$i = 0;
foreach ($services as $key => $service) {
    $services[$key]["color"] = $colors[$i % count($colors)];
    $i++;
}

// ✅ Sort ascending (smallest → largest)
usort($services, function($a, $b) {
    return $a['count'] <=> $b['count'];
});

echo json_encode(array_values($services));
$conn->close();
?>
