<?php
require_once "db_con.php";
header("Content-Type: application/json");

// System-wide rating counts
$sql = "SELECT rating, COUNT(*) AS total FROM user_ratings GROUP BY rating";

$result = $conn->query($sql);

$stars = [1=>0, 2=>0, 3=>0, 4=>0, 5=>0];

if($result){
    while($row = $result->fetch_assoc()){
        $stars[(int)$row['rating']] = (int)$row['total'];
    }
}

echo json_encode([
    "star1" => $stars[1],
    "star2" => $stars[2],
    "star3" => $stars[3],
    "star4" => $stars[4],
    "star5" => $stars[5]
]);

$conn->close();
?>
