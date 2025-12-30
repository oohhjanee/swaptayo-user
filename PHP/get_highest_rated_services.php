<?php
session_start();
header("Content-Type: application/json");
require_once "dbcon.php";

$maxDistance = isset($_GET['maxDistance']) ? floatval($_GET['maxDistance']) : null;
$category = $_GET['category'] ?? 'all';

// ✅ Get current user location
$currentUserId = $_SESSION['user_id'] ?? null;
$currentLat = null;
$currentLng = null;

if ($currentUserId) {
    $stmt = $conn->prepare("SELECT latitude, longitude FROM user WHERE id=?");
    $stmt->bind_param("i", $currentUserId);
    $stmt->execute();
    $stmt->bind_result($currentLat, $currentLng);
    $stmt->fetch();
    $stmt->close();
}

$sql = "
    SELECT 
        u.id AS user_id,
        CONCAT(u.first_name, ' ', u.last_name) AS user_name,
        u.profile_picture_url,
        u.service_banner_url,
        u.item_you_can_give,
        u.vacation_mode,
        GROUP_CONCAT(DISTINCT usco.service_name SEPARATOR ', ') AS user_services_can_offer,
        GROUP_CONCAT(DISTINCT ulfs.service_name SEPARATOR ', ') AS user_looking_for_services,
        COALESCE(ROUND(AVG(r.rating),1), 0) AS avg_rating,
        u.latitude,
        u.longitude
    FROM user u
    LEFT JOIN user_services_can_offer usco 
        ON u.id = usco.user_id
    LEFT JOIN user_looking_for_services ulfs 
        ON u.id = ulfs.user_id
    LEFT JOIN trade_ratings r 
        ON u.id = r.ratee_id
    WHERE u.status = 'VERIFIED' 
      AND u.id != ?
";

// ✅ category filter
if ($category !== 'all') {
    $sql .= " AND ulfs.category_id = " . intval($category);
}

$sql .= " GROUP BY u.id ORDER BY avg_rating DESC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $currentUserId);
$stmt->execute();
$result = $stmt->get_result();

$services = [];
while ($row = $result->fetch_assoc()) {
    $distance = null;

    // ✅ Compute distance kung may lat/lng
    if ($currentLat && $currentLng && $row['latitude'] && $row['longitude']) {
        $theta = $currentLng - $row['longitude'];
        $dist = sin(deg2rad($currentLat)) * sin(deg2rad($row['latitude'])) 
              + cos(deg2rad($currentLat)) * cos(deg2rad($row['latitude'])) * cos(deg2rad($theta));
        $dist = acos(min(max($dist, -1), 1)); // clamp value
        $dist = rad2deg($dist);
        $miles = $dist * 60 * 1.1515;
        $distance = $miles * 1.609344; // km
    }

    // ✅ apply distance filter
    if ($maxDistance !== null && $distance !== null && $distance > $maxDistance) {
        continue;
    }

    $services[] = [
        "user_id" => $row["user_id"],
        "user_name" => $row["user_name"],
        "profile_picture_url" => $row["profile_picture_url"],
        "service_banner_url" => $row["service_banner_url"],
        "user_services_can_offer" => $row["user_services_can_offer"] ?: 'None',
        "user_looking_for_services" => $row["user_looking_for_services"] ?: 'None',
        "item_you_can_give" => $row["item_you_can_give"],
        "vacation_mode" => $row["vacation_mode"],
        "ratings" => ($row["avg_rating"] > 0 ? number_format($row["avg_rating"], 1) . " / 5" : "N/A"),
        "distance" => $distance ? round($distance, 1) . " km" : "N/A"
    ];
}

echo json_encode(["success" => true, "services" => $services]);
