-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Oct 19, 2025 at 10:54 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `swaptayo_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `admins`
--

CREATE TABLE `admins` (
  `admin_id` int(11) NOT NULL,
  `email` varchar(100) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admins`
--

INSERT INTO `admins` (`admin_id`, `email`, `password`, `created_at`) VALUES
(1, 'adminswaptayo143', 'swaptayo520', '2025-09-09 07:03:53');

-- --------------------------------------------------------

--
-- Table structure for table `admin_posts`
--

CREATE TABLE `admin_posts` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `content` text NOT NULL,
  `category` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_posts`
--

INSERT INTO `admin_posts` (`id`, `title`, `content`, `category`, `created_at`) VALUES
(1, 'DA', 'VD', 'announcement', '2025-09-10 06:35:05'),
(8, 'New Privacy Policy Update', 'We have updated our Privacy Policy to improve how we handle your personal data. All users are encouraged to review the changes to ensure compliance. By continuing to use SwapTayo, you agree to the updated policy effective immediately.', 'policy', '2025-09-15 08:50:16'),
(11, '3g3ag', 'hrjtj6', 'announcement', '2025-10-17 11:48:14'),
(12, 'gehe', 'rk6kk', 'announcement', '2025-10-17 11:56:22'),
(13, 'posyt daw ako', 'oto ay post ko', 'announcement', '2025-10-18 16:41:29'),
(14, 'FOR TESTING', 'THIS IS ANNOUNCMENT', 'announcement', '2025-10-18 17:11:29');
  
-- --------------------------------------------------------

--
-- Table structure for table `admin_reviews`
--

CREATE TABLE `admin_reviews` (
  `id` int(11) NOT NULL,
  `report_id` int(11) NOT NULL,
  `admin_id` int(11) NOT NULL,
  `reviewer_notes` text NOT NULL,
  `action_taken` enum('temporary','permanent') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_reviews`
--

INSERT INTO `admin_reviews` (`id`, `report_id`, `admin_id`, `reviewer_notes`, `action_taken`, `created_at`) VALUES
(4, 3, 999, 'gdehj', 'temporary', '2025-10-18 15:28:52'),
(5, 3, 999, 'j a', 'temporary', '2025-10-18 15:33:40'),
(6, 3, 999, 'fewfw', 'temporary', '2025-10-18 15:43:29'),
(7, 3, 999, 'trhhh', 'temporary', '2025-10-18 15:45:58'),
(8, 3, 999, 'bdbdeb', 'temporary', '2025-10-18 15:47:38'),
(9, 3, 999, 'egeg', 'temporary', '2025-10-18 15:51:01'),
(10, 3, 999, 'egeg', 'temporary', '2025-10-18 15:51:13'),
(11, 3, 999, 'heaha', 'temporary', '2025-10-18 15:54:46'),
(12, 3, 999, 'nr5ne', 'temporary', '2025-10-18 15:57:54'),
(13, 3, 999, 'evgvsv', 'temporary', '2025-10-18 16:00:36'),
(14, 3, 999, 'evgvsvebe', 'temporary', '2025-10-18 16:01:42'),
(15, 3, 999, 'cnsdna', 'permanent', '2025-10-18 16:08:58'),
(16, 4, 999, 'ban kita', 'temporary', '2025-10-18 16:21:57'),
(17, 4, 999, 'ifrfik', 'temporary', '2025-10-18 16:27:28'),
(18, 4, 999, 'ifrfik', 'temporary', '2025-10-18 16:29:02'),
(19, 3, 999, 'i dont give a fuck', 'temporary', '2025-10-18 16:36:41'),
(20, 5, 999, 'e babban', 'temporary', '2025-10-18 17:13:10');

-- --------------------------------------------------------

--
-- Table structure for table `barangays`
--

CREATE TABLE `barangays` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `latitude` decimal(9,6) NOT NULL,
  `longitude` decimal(9,6) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `barangays`
--

INSERT INTO `barangays` (`id`, `name`, `latitude`, `longitude`) VALUES
(1, 'Altura Bata', 14.087000, 121.145000),
(2, 'Altura Matanda', 14.085500, 121.146000),
(3, 'Altura South', 14.083000, 121.144000),
(4, 'Ambulong', 14.083000, 121.144000),
(5, 'Banadero', 14.090500, 121.149000),
(6, 'Bagbag', 14.095000, 121.152000),
(7, 'Bagumbayan', 14.088000, 121.150500),
(8, 'Balele', 14.093000, 121.153000),
(9, 'Banjo East', 14.089500, 121.147500),
(10, 'Banjo West', 14.089000, 121.147000),
(11, 'Bilog-bilog', 14.095500, 121.155000),
(12, 'Boot', 14.094000, 121.156000),
(13, 'Cale', 14.091000, 121.148000),
(14, 'Darasa', 14.088500, 121.149500),
(15, 'Gonzales', 14.091500, 121.151000),
(16, 'Hidalgo', 14.087500, 121.146500),
(17, 'Janopol', 14.090000, 121.148500),
(18, 'Janopol Oriental', 14.091000, 121.149000),
(19, 'Laurel', 14.093500, 121.150500),
(20, 'Luyos', 14.086500, 121.145500),
(21, 'Mabini', 14.088000, 121.147000),
(22, 'Malaking Pulo', 14.094500, 121.154000),
(23, 'Maria Paz', 14.090000, 121.151500),
(24, 'Maugat', 14.088500, 121.149000),
(25, 'Montaña', 14.087000, 121.148000),
(26, 'Natatas', 14.089000, 121.150800),
(27, 'Pagaspas', 14.090500, 121.152500),
(28, 'Pantay', 14.088000, 121.148500),
(29, 'Poblacion 1', 14.084500, 121.147500),
(30, 'Poblacion 2', 14.085000, 121.147800),
(31, 'Poblacion 3', 14.085500, 121.148200),
(32, 'Poblacion 4', 14.086000, 121.148800),
(33, 'Poblacion 5', 14.086500, 121.149200),
(34, 'Poblacion 6', 14.087000, 121.149700),
(35, 'Poblacion 7', 14.087500, 121.150200),
(36, 'Sala', 14.090500, 121.147000),
(37, 'Sambat', 14.092000, 121.148500),
(38, 'San Jose', 14.091500, 121.149000),
(39, 'Santol', 14.090000, 121.148000),
(40, 'Santor', 14.091000, 121.148800),
(41, 'Sulpok', 14.092200, 121.149500),
(42, 'Sulpang', 14.092500, 121.150000),
(43, 'Talaga', 14.093000, 121.150800),
(44, 'Tinurik', 14.092800, 121.150500),
(45, 'Trapiche', 14.092500, 121.151200),
(46, 'Ulango', 14.091800, 121.151500),
(47, 'Wawa', 14.093500, 121.152000);

-- --------------------------------------------------------

--
-- Table structure for table `id_verifications`
--

CREATE TABLE `id_verifications` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `id_type` enum('PhilHealth','Driver/s License') NOT NULL,
  `id_image_path` varchar(255) NOT NULL,
  `status` enum('pending','accepted','rejected') NOT NULL,
  `philhealth_number` varchar(255) NOT NULL,
  `ph_lastname` varchar(255) DEFAULT NULL,
  `ph_firstname` varchar(255) DEFAULT NULL,
  `ph_middlename` varchar(255) DEFAULT NULL,
  `ph_birthdate` date DEFAULT NULL,
  `ph_address` text DEFAULT NULL,
  `dl_lastname` varchar(255) DEFAULT NULL,
  `dl_firstname` varchar(255) DEFAULT NULL,
  `dl_middlename` varchar(255) DEFAULT NULL,
  `dl_nationality` varchar(255) DEFAULT NULL,
  `dl_sex` varchar(10) DEFAULT NULL,
  `dl_birthdate` date DEFAULT NULL,
  `dl_weight_kg` decimal(5,2) DEFAULT NULL,
  `dl_height_m` decimal(4,2) DEFAULT NULL,
  `dl_address` text DEFAULT NULL,
  `dl_license_no` varchar(50) DEFAULT NULL,
  `extracted_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`extracted_json`)),
  `extracted_text` text NOT NULL,
  `remarks` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `processed_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `first_name` varchar(50) NOT NULL,
  `profile_picture_url` varchar(255) NOT NULL,
  `status` enum('read','unread') NOT NULL,
  `type` enum('transaction','announcement','admin_review') NOT NULL,
  `title` varchar(100) NOT NULL,
  `message` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `sender_id`, `receiver_id`, `first_name`, `profile_picture_url`, `status`, `type`, `title`, `message`, `created_at`) VALUES
(430, 999, 173, 'Admin', '', 'unread', 'admin_review', 'Report Update', 'Thank you for reporting. The user has been permanently banned.', '2025-10-18 16:08:58'),
(432, 999, 39, 'Admin', '', 'unread', 'admin_review', 'Report Update', 'Thank you for reporting. The user has been temporarily banned until 2025-10-25 18:21:57.', '2025-10-18 16:21:57'),
(435, 999, 173, 'Admin', '', 'unread', 'admin_review', 'Report Update', 'Thank you for reporting. The user has been temporarily banned until 2025-10-25 18:36:41.', '2025-10-18 16:36:41'),
(436, 999, 39, 'Admin', '', 'unread', 'admin_review', 'Report Update', 'Thank you for reporting. The user has been temporarily banned until 2025-10-25 19:13:10.', '2025-10-18 17:13:10'),
(438, 173, 39, 'Nicolai', '../IMAGE/profile_pictures/profile_68ecbf33eac31.jpg', 'unread', 'transaction', '', 'wants to trade with you', '2025-10-18 17:26:45'),
(440, 39, 41, 'Romy Jane ', '../IMAGE/profile_pictures/profile_68f1ebd89a756.jpg', 'unread', 'transaction', '', 'wants to trade with you', '2025-10-19 05:35:43'),
(441, 39, 173, 'Romy Jane ', '../IMAGE/profile_pictures/profile_68f1ebd89a756.jpg', 'unread', 'transaction', '', 'wants to trade with you', '2025-10-19 06:41:55');

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `id` int(11) NOT NULL,
  `reporter_id` int(11) NOT NULL,
  `reporter_name` varchar(100) NOT NULL,
  `reported_id` int(11) NOT NULL,
  `reported_name` varchar(100) NOT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `reports`
--

INSERT INTO `reports` (`id`, `reporter_id`, `reporter_name`, `reported_id`, `reported_name`, `message`, `created_at`) VALUES
(1, 39, 'Romy Jane  Manili', 41, 'Cassy Matosinos', 'cqwcq', '2025-10-18 07:28:00'),
(2, 39, 'Romy Jane  Manili', 41, 'Cassy Matosinos', ';lvm MB WV:', '2025-10-18 07:30:21'),
(3, 173, 'Nicolai Janna', 39, 'Romy Jane  Manili', 'wknvlwM ,V', '2025-10-18 12:34:05'),
(4, 39, 'Romy Jane  Manili', 173, 'Nicolai Janna', 'report kita', '2025-10-18 16:20:28'),
(5, 39, 'Romy Jane  Manili', 173, 'Nicolai Janna', 'report again', '2025-10-18 17:12:47');

-- --------------------------------------------------------

--
-- Table structure for table `service_categories`
--

CREATE TABLE `service_categories` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `service_categories`
--

INSERT INTO `service_categories` (`id`, `name`) VALUES
(1, 'Writing'),
(2, 'Graphic Design'),
(3, 'Arts'),
(4, 'Household Living'),
(5, 'Repair');

-- --------------------------------------------------------

--
-- Table structure for table `trade_ratings`
--

CREATE TABLE `trade_ratings` (
  `id` int(11) NOT NULL,
  `transaction_id` int(11) NOT NULL,
  `rater_id` int(11) NOT NULL,
  `ratee_id` int(11) NOT NULL,
  `rating` int(11) NOT NULL CHECK (`rating` between 1 and 5),
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `trade_ratings`
--

INSERT INTO `trade_ratings` (`id`, `transaction_id`, `rater_id`, `ratee_id`, `rating`, `created_at`) VALUES
(1, 7, 39, 173, 1, '2025-10-17 15:22:08'),
(2, 7, 173, 39, 1, '2025-10-17 15:23:21'),
(3, 8, 39, 173, 1, '2025-10-17 15:30:30'),
(4, 8, 173, 39, 5, '2025-10-17 15:30:50');

-- --------------------------------------------------------

--
-- Table structure for table `trade_transactions`
--

CREATE TABLE `trade_transactions` (
  `id` int(11) NOT NULL,
  `sender_id` int(11) NOT NULL,
  `receiver_id` int(11) NOT NULL,
  `status` enum('pending','completed') DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `trade_transactions`
--

INSERT INTO `trade_transactions` (`id`, `sender_id`, `receiver_id`, `status`, `created_at`, `updated_at`) VALUES
(7, 39, 173, 'completed', '2025-10-17 14:19:59', '2025-10-17 15:22:01'),
(8, 39, 173, 'completed', '2025-10-17 15:30:22', '2025-10-17 15:30:28'),
(9, 39, 173, 'pending', '2025-10-17 16:07:41', '2025-10-17 16:07:41'),
(10, 173, 39, 'pending', '2025-10-18 14:05:01', '2025-10-18 14:05:01');

-- --------------------------------------------------------

--
-- Table structure for table `user`
--

CREATE TABLE `user` (
  `id` int(11) NOT NULL,
  `first_name` varchar(255) NOT NULL,
  `last_name` varchar(255) NOT NULL,
  `province` varchar(255) NOT NULL,
  `barangay` varchar(255) NOT NULL,
  `latitude` decimal(10,8) DEFAULT NULL,
  `longitude` decimal(11,8) DEFAULT NULL,
  `city` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `profile_picture_url` varchar(255) NOT NULL,
  `service_banner_url` varchar(255) NOT NULL,
  `vacation_mode` tinyint(4) NOT NULL,
  `item_you_can_give` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `verified` tinyint(1) DEFAULT 0,
  `id_hash` char(64) DEFAULT NULL,
  `id_image_path` varchar(255) NOT NULL,
  `id_type` varchar(50) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'pending',
  `account_status` enum('active','temp_ban','perm_ban') DEFAULT 'active',
  `ban_until` datetime DEFAULT NULL,
  `philhealth_number` varchar(50) DEFAULT NULL,
  `ph_lastname` varchar(100) DEFAULT NULL,
  `ph_firstname` varchar(100) DEFAULT NULL,
  `ph_middlename` varchar(100) DEFAULT NULL,
  `ph_birthdate` date DEFAULT NULL,
  `ph_address` text DEFAULT NULL,
  `dl_lastname` varchar(100) DEFAULT NULL,
  `dl_firstname` varchar(100) DEFAULT NULL,
  `dl_middlename` varchar(100) DEFAULT NULL,
  `dl_nationality` varchar(50) DEFAULT NULL,
  `dl_sex` varchar(10) DEFAULT NULL,
  `dl_birthdate` date DEFAULT NULL,
  `dl_weight_kg` varchar(10) DEFAULT NULL,
  `dl_height_m` varchar(10) DEFAULT NULL,
  `dl_address` text DEFAULT NULL,
  `dl_license_no` varchar(50) DEFAULT NULL,
  `extracted_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`extracted_json`)),
  `extracted_text` text DEFAULT NULL,
  `remarks` text DEFAULT NULL,
  `processed_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user`
--

INSERT INTO `user` (`id`, `first_name`, `last_name`, `province`, `barangay`, `latitude`, `longitude`, `city`, `email`, `profile_picture_url`, `service_banner_url`, `vacation_mode`, `item_you_can_give`, `password`, `created_at`, `verified`, `id_hash`, `id_image_path`, `id_type`, `status`, `account_status`, `ban_until`, `philhealth_number`, `ph_lastname`, `ph_firstname`, `ph_middlename`, `ph_birthdate`, `ph_address`, `dl_lastname`, `dl_firstname`, `dl_middlename`, `dl_nationality`, `dl_sex`, `dl_birthdate`, `dl_weight_kg`, `dl_height_m`, `dl_address`, `dl_license_no`, `extracted_json`, `extracted_text`, `remarks`, `processed_at`) VALUES
(39, 'Romy Jane ', 'Manili', 'Batangas', 'Balele', 14.09300000, 121.15300000, 'Tanauan City', 'maniliromyjane@gmail.com', '../IMAGE/profile_pictures/profile_68f1ebd89a756.jpg', '../IMAGE/service_banners/banner_68f1ebd89ba70.jpg', 1, 'shoes', '$2y$10$.T37d.G2ObYYb12PLMbR..BtuAHLl7n9X.4Qe.IvrehOndz3XYdEW', '2025-08-28 01:12:10', 1, NULL, 'uploads\\191234bc-8f3a-471f-9b26-8d9d915620fe.jpg', 'PhilHealth', 'VERIFIED', 'active', '0000-00-00 00:00:00', '08-251077054-0', 'FODULLA', 'CEDRIC', 'VINARAO', '2000-09-30', ' MABUHAY, MAMATID,‘CABUYAO CITY, LAGUNA 2 LE 7 ASS. SY. MAH BS', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{\"philhealth_number\": \"08-251077054-0\", \"ph_lastname\": \"FODULLA\", \"ph_firstname\": \"CEDRIC\", \"ph_middlename\": \"VINARAO\", \"ph_birthdate\": \"2000/09/30\", \"ph_address\": \" MABUHAY, MAMATID,\\u2018CABUYAO CITY, LAGUNA 2 LE 7 ASS. SY. MAH BS\"}', '* SEE REPUBLIC OF THE PHILIPPINES IM PHILHEALTH\nPHIFIPGING HEALTH INSURANCE CORPORATION INIOD\nINS\n\n08-251077054-0 I FA\nFODULLA, CEDRIC SAYIAVINARAO\nSEPTEMBER: 30, 2000---MALE\nLOT.6 BLK: 16PH\'3 EXECUTIVE: SERIES’ MABUHAY,\nMAMATID,‘CABUYAO CITY, LAGUNA\n2 LE 7 ASS. SY.\nMAH BS\n\n', 'Verification successful.', '2025-10-19 01:23:44'),
(40, 'kfy,', 'tmdn', 'Batangas', 'Janopol', 14.09000000, 121.14850000, 'Tanauan City', '23-69289@g.batstate-u.edu.ph', '../IMAGE/profile_pictures/profile_68edc2dd5abd0.jpg', '../IMAGE/service_banners/banner_68edc2dd5b8fa.jpg', 1, 'mdtj', '$2y$10$C/nBFgeFd3DwZylx916Kt.u0CmelpRLPnkNYJuVQMBn2DLy3zd/NW', '2025-08-28 01:16:55', 1, NULL, 'uploads\\cedid.jpg', 'Driver’s License', 'ID_UPLOADED', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'NAME', 'FIRST', 'NOME', 'AME', 'F', '0000-00-00', '', '', 'G16 L6 WHS IAABURAY CITY MAMATID CABUYAD', '622-18-01014', '{\"dl_lastname\": \"NAME\", \"dl_firstname\": \"FIRST\", \"dl_middlename\": \"NOME\", \"dl_nationality\": \"AME\", \"dl_sex\": \"F\", \"dl_birthdate\": \"\", \"dl_weight_kg\": \"\", \"dl_height_m\": \"\", \"dl_address\": \"G16 L6 WHS IAABURAY CITY MAMATID CABUYAD\", \"dl_license_no\": \"622-18-01014\"}', '>_] REPUBLIC OF THE PHILIPPINES\nDEPARTMENT OF TRANSPOR|\nTAND HANSPORTANONOFAICE, = +\nGRIVER’S LICENSE\nLAST NAME, FIRST NOME, MIDDLE NAME\nFODULLA, CEDRIC WAYNE VINARAQ\n\nNAUCOALITY SEX DATE AF BIRTH ‘WEIGHT FIZ) HETGHTIM)\nPH MM 2HEAFOSS0 6A 6\n\nAADOUES\nG16 L6 WHS IAABURAY CITY MAMATID CABUYAD\nLAGUNA\n\nVICON HP. EXPIRATION DATE: AGENCY GODS\n622-18-01014? = RA34/0AR0 OA\n\nBLOOD TYPE TYPE ALEE\nA BLACK FA OA\nBL CODES CONDITIOMS ,\nAABBLBE I ATTY VIGOR/, MENOOZA D\nSIPRACURE OF LICENAEE SOCMUCARE\n\n', 'Driver’s License processed (OCR complete)', '2025-10-14 13:25:10'),
(41, 'Cassy', 'Matosinos', 'Batangas', 'Laurel', 14.09350000, 121.15050000, 'Tanauan City', 'romyjanem@gmail.com', '../IMAGE/profile_pictures/profile_68d4d47fc74f9.jpg', '../IMAGE/service_banners/banner_68d500e8d4c6e.jpg', 0, 'make up', '$2y$10$3wQuxMEhITRp5cHHYmnhOOIZGVAEX.EDb6BCA2pv6kaCmX8v0PaqG', '2025-08-30 03:03:01', 0, 'c2ddd2bf30d7b1cb98438f3edffee77d3b4a19dd4057b189860a25b4f975fa62', 'uploads/verification/ID_41_1759068357.jpg', NULL, 'VERIFIED', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(43, 'Owa', 'Rio', 'Batangas', 'Boot', 14.08750000, 121.14650000, 'Tanauan City', 'rio@gmail.com', '../IMAGE/profile_pictures/profile_68da33cd9d672.jpg', '../IMAGE/service_banners/banner_68da33cd9d85a.jpg', 0, 'HELLOO\r\n', '$2y$10$wOVtKg/nkRlZyGbDu55yZeeK3WYDhIxrKlH./U.B7Cr12FC4qTvJu', '2025-09-16 14:05:50', NULL, NULL, '', NULL, NULL, 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(44, 'Jane', 'Gonzalez', 'Batangas', 'Cale', 14.09100000, 121.14800000, 'Tanauan City', 'lanie@gmail.com', '../IMAGE/profile_pictures/profile_68da336fbb041.jpg', '../IMAGE/service_banners/banner_68da336fbb24d.png', 0, 'myfkfrm', '$2y$10$FLZjuGO6EOY7vFH8kuFIM.BrUqWWsXI/g0G1bLMsF3ABespSwNdGq', '2025-09-16 14:07:31', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(45, 'ana', 'jane', 'Batangas', 'Darasa', 14.08850000, 121.14950000, 'Tanauan City', 'ana@gmail.com', '../IMAGE/profile_pictures/profile_68da33a1261ad.jpg', '../IMAGE/service_banners/banner_68da33a1263ac.jfif', 0, '', '$2y$10$G2lIEiJlPBoEkpw.TsQdCuR7Maxv.gLsWNkDG5S3fwFPpSGHay0Da', '2025-09-16 16:09:07', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(46, 'Cedric Wayne', 'Fodulla', 'Batangas', 'Janopol', 14.09000000, 121.14850000, 'Tanauan City', 'hayessanoche@gmail.com', '../IMAGE/profile_pictures/profile_68da227523ba9.jpg', '../IMAGE/service_banners/banner_68d9d44987942.jpg', 0, '', '$2y$10$2bRCMoUmtJGDqSgTf28lN.kSOicnsiMAcbUkrO.K0aAxk88q5ob56', '2025-09-28 14:08:33', NULL, NULL, 'uploads/verification/ID_46_1759129795.jpg', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(124, 'lia', 'kim', 'Batangas', 'Janopol Oriental', 14.09100000, 121.14900000, 'Tanauan City', 'liakim@gmail.com', '', '', 0, '', '$2y$10$zPB6Gfns6FFXWnc1JwnWqO/rLxggir9NtDQb9tG496NC6B0BXIlQq', '2025-10-10 07:24:55', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(154, 'ASDFGBTYUI', 'asgrthyjui', 'Batangas', 'Janopol Oriental', 14.09100000, 121.14900000, 'Tanauan City', 'dgvhbnj@gmail.com', '', '', 0, '', '$2y$10$WbsKEQd4muMNHr5nS4NKre0E.9lESzklXTxPE6N6l05TkUpWN3CgK', '2025-10-11 09:37:15', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(155, 'Rachelle', 'Terrible', 'Batangas', 'Janopol Oriental', 14.09100000, 121.14900000, 'Tanauan City', 'rachell@gmail.com', '', '', 0, '', '$2y$10$RFPOQB7bToM3/AGq4TKWWu6Qe7TIpzbmpz8Fp1xi747PQDUXUi6D2', '2025-10-11 09:38:23', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(156, 'Nicole', 'Terrible', 'Batangas', 'Janopol Oriental', 14.09100000, 121.14900000, 'Tanauan City', 'nicole@gmail.com', '', '', 0, '', '$2y$10$.5GKHvEPlBwJN6Hw6f0PquCEepkK7n8JOiFS7tvu8yWZeW3ij0b52', '2025-10-11 09:39:58', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(173, 'Nicolai', 'Janna', 'Batangas', 'Laurel', 14.09350000, 121.15050000, 'Tanauan City', 'Lanito145@gmail.com', '../IMAGE/profile_pictures/profile_68ecbf33eac31.jpg', '../IMAGE/service_banners/banner_68ecb87fcbad9.jpg', 1, '', '$2y$10$/W.14YwZATVDPY/d4QvHPODThCx47B3sOtkPdbZiay0xRPoOVhXb6', '2025-10-13 06:44:33', 1, NULL, 'uploads\\551997340_782037854555982_1265522970024500746_n.jpg', 'PhilHealth', 'VERIFIED', 'active', '0000-00-00 00:00:00', '09-250385080-1', 'SUAREZ', 'GRAZIELLE', 'MAY', '2003-05-27', 'REPUBLIC OF THE PHILIPPINES << PHILHEALTH A 1 _PHIHPPINO HEALTH INSURANCE COMERATION . . AE SREE FAREET ON Y  09-250385080-1 AE  SUAREZ, GRAZIELLE MAY\'SORIA, MES  MAY 27, 2003 - FEMALE SAM AGUSTIN IBAAN, BATANGAS - -  _ /EAZITSLE BE  LE FOS PEES  ARCANE ER REMAND NORE SENS VEER NANCE MER ENAG EE EE —  . —E AF ¢ WE TE 3  | OF FORNIA', '', '', '', '', '', '0000-00-00', '', '', '', '', '{\"philhealth_number\": \"09-250385080-1\", \"ph_lastname\": \"SUAREZ\", \"ph_firstname\": \"GRAZIELLE\", \"ph_middlename\": \"MAY\", \"ph_birthdate\": \"2003-05-27\", \"ph_address\": \"REPUBLIC OF THE PHILIPPINES << PHILHEALTH A 1 _PHIHPPINO HEALTH INSURANCE COMERATION . . AE SREE FAREET ON Y  09-250385080-1 AE  SUAREZ, GRAZIELLE MAY\'SORIA, MES  MAY 27, 2003 - FEMALE SAM AGUSTIN IBAAN, BATANGAS - -  _ /EAZITSLE BE  LE FOS PEES  ARCANE ER REMAND NORE SENS VEER NANCE MER ENAG EE EE \\u2014  . \\u2014E AF \\u00a2 WE TE 3  | OF FORNIA\"}', 'REPUBLIC OF THE PHILIPPINES << PHILHEALTH A\n1 _PHIHPPINO HEALTH INSURANCE COMERATION . . AE SREE FAREET ON Y\n\n09-250385080-1 AE\n\nSUAREZ, GRAZIELLE MAY\'SORIA, MES\n\nMAY 27, 2003 - FEMALE\nSAM AGUSTIN IBAAN, BATANGAS - -\n\n_ /EAZITSLE BE\n\nLE FOS PEES\n\nARCANE ER REMAND\nNORE SENS VEER NANCE MER ENAG\nEE EE\n—\n\n. —E\nAF\n¢ WE TE 3\n\n| OF FORNIA\n', 'Verification successful.', '2025-10-13 15:02:11'),
(174, 'Divine', 'Fernandez', 'Batangas', 'Mabini', 14.08800000, 121.14700000, 'Tanauan City', 'divine@gmail.com', '', '', 0, '', '$2y$10$.16vqNtV23UnXxG0NDYh5ueV.rfkugpL0vgJkaaFSnWjmp9TaW60u', '2025-10-15 16:24:14', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(177, 'Akame', 'Kill', 'Batangas', 'Bilog-bilog', 14.09550000, 121.15500000, 'Tanauan City', '101SoccerAnime@gmail.com', '', '', 0, '', '$2y$10$pwuOcJa1K4H0XG3RQoTsl.WHI/k1ylnRDcMQfQcsALaGbemIKLYNe', '2025-10-16 15:39:44', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(178, 'Jack', 'Roberto', 'Batangas', 'Hidalgo', 14.08750000, 121.14650000, 'Tanauan City', '105SoccerAnime@gmail.com', '', '', 0, '', '$2y$10$8sriaSSLpP9XAnpRKlVBR.V56hFSayOQPXA3D6Ns7RYRi0YGA7m5m', '2025-10-17 11:02:35', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(999, 'SwapTayo', 'Admin', '', '', NULL, NULL, '', 'admin@swaptayo.com', '', '', 0, '', '', '2025-10-18 15:09:40', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
(1000, 'Grace', 'Gonida', 'Batangas', 'Luyos', 14.08650000, 121.14550000, 'Tanauan City', '24SoccerAnime@gmail.com', '', '', 0, '', '$2y$10$JtZ1OTY8KMXi1LoRrIsW6e0tD1va4cMFaO6fbXkM3mOvqMIv1xB6S', '2025-10-18 17:07:23', 0, NULL, '', NULL, 'pending', 'active', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user_looking_for_services`
--

CREATE TABLE `user_looking_for_services` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `service_name` varchar(255) NOT NULL,
  `status` enum('pending','complete') NOT NULL,
  `created at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_looking_for_services`
--

INSERT INTO `user_looking_for_services` (`id`, `user_id`, `category_id`, `service_name`, `status`, `created at`) VALUES
(94, 42, 1, 'Poem Writing', 'pending', '2025-09-10 01:35:56'),
(95, 42, 1, 'Story Writing', 'pending', '2025-09-10 01:35:56'),
(218, 41, 4, 'Laundry', 'pending', '2025-10-17 09:29:59'),
(219, 41, 1, 'Blog Writing', 'pending', '2025-10-17 09:30:10'),
(220, 41, 3, 'Event Hosting', 'pending', '2025-10-17 09:46:32'),
(232, 46, 1, 'Content Writing', 'pending', '2025-10-17 09:30:47'),
(233, 46, 2, 'Poster Design', 'pending', '2025-10-17 09:30:59'),
(239, 45, 1, 'Document Proofreading', 'pending', '2025-10-17 10:55:02'),
(240, 45, 2, 'Device Troubleshooting', 'pending', '2025-10-17 10:55:16'),
(241, 45, 2, 'Photo Editing', 'pending', '2025-10-17 10:55:10'),
(242, 45, 4, 'Laundry', 'pending', '2025-10-17 10:55:25'),
(259, 124, 5, 'Umbrella Repair', 'pending', '2025-10-10 07:25:49'),
(260, 124, 5, 'Clothing Alterations', 'pending', '2025-10-10 07:25:49'),
(261, 156, 2, 'Infographic Design', 'pending', '2025-10-11 09:40:25'),
(262, 156, 3, 'Event Hosting', 'pending', '2025-10-11 09:40:25'),
(304, 40, 1, 'Song Lyric Writing', 'pending', '2025-10-17 10:55:39'),
(307, 175, 2, 'Infographic Design', 'pending', '2025-10-16 15:14:00'),
(308, 175, 2, 'Resume Builder', 'pending', '2025-10-16 15:14:00'),
(309, 177, 1, 'Story Writing', 'pending', '2025-10-16 15:39:50'),
(310, 177, 1, 'Content Writing', 'pending', '2025-10-16 15:39:50'),
(326, 44, NULL, 'Poem Writing', 'pending', '2025-10-17 10:59:33'),
(327, 44, NULL, 'Blog Writing', 'pending', '2025-10-17 10:59:33'),
(328, 44, NULL, 'Essay Writing', 'pending', '2025-10-17 10:59:33'),
(329, 44, NULL, 'Story Writing', 'pending', '2025-10-17 10:59:33'),
(330, 44, NULL, 'Graphic Design', 'pending', '2025-10-17 10:59:33'),
(331, 44, NULL, 'Speech Writing', 'pending', '2025-10-17 10:59:33'),
(336, 178, NULL, 'Poem Writing', 'pending', '2025-10-17 11:05:17'),
(337, 178, NULL, 'Video Editing', 'pending', '2025-10-17 11:05:17'),
(338, 178, NULL, 'Device Troubleshooting', 'pending', '2025-10-17 11:05:17'),
(339, 1000, 5, 'Furniture Fixing', 'pending', '2025-10-18 17:07:29'),
(340, 1000, 4, 'Car Washing', 'pending', '2025-10-18 17:07:29'),
(344, 39, NULL, 'Graphic Design', 'pending', '2025-10-18 17:27:14'),
(345, 39, NULL, 'Video Editing', 'pending', '2025-10-18 17:27:14'),
(346, 173, NULL, 'Song Lyric Writing', 'pending', '2025-10-18 18:08:12');

-- --------------------------------------------------------

--
-- Table structure for table `user_ratings`
--

CREATE TABLE `user_ratings` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `rating` tinyint(4) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_ratings`
--

INSERT INTO `user_ratings` (`id`, `user_id`, `rating`, `created_at`) VALUES
(31, 41, 3, '2025-09-25 04:36:31'),
(32, 41, 4, '2025-09-25 04:37:49'),
(33, 41, 4, '2025-09-25 04:47:01'),
(34, 41, 4, '2025-09-25 04:52:05'),
(35, 41, 4, '2025-09-25 04:56:39'),
(36, 41, 4, '2025-09-25 05:15:22'),
(37, 39, 2, '2025-09-25 07:34:48'),
(38, 39, 4, '2025-09-25 07:35:36'),
(39, 39, 2, '2025-09-25 08:43:41'),
(40, 41, 5, '2025-09-25 12:48:08'),
(41, 39, 5, '2025-09-25 12:49:25'),
(42, 41, 4, '2025-09-26 14:43:28'),
(43, 41, 4, '2025-09-26 15:43:45'),
(44, 41, 5, '2025-09-28 14:07:26'),
(45, 46, 5, '2025-09-28 14:26:58'),
(46, 46, 4, '2025-09-28 14:30:02'),
(47, 46, 5, '2025-09-29 06:56:19'),
(48, 39, 5, '2025-09-29 06:57:36'),
(49, 39, 5, '2025-09-29 07:00:06'),
(50, 46, 5, '2025-09-29 07:10:25'),
(51, 39, 5, '2025-09-29 07:20:28'),
(52, 44, 3, '2025-09-29 07:21:35'),
(53, 45, 3, '2025-09-29 07:22:24'),
(54, 43, 2, '2025-09-29 07:23:16'),
(55, 39, 5, '2025-09-30 04:23:44'),
(56, 43, 5, '2025-09-30 18:16:22'),
(57, 39, 2, '2025-10-06 08:18:41'),
(58, 40, 5, '2025-10-11 08:10:09'),
(59, 40, 2, '2025-10-12 09:56:31'),
(60, 40, 1, '2025-10-13 03:35:33'),
(61, 40, 1, '2025-10-13 06:40:06'),
(62, 173, 1, '2025-10-13 06:54:18'),
(63, 173, 4, '2025-10-13 14:19:08'),
(64, 40, 1, '2025-10-14 01:31:48'),
(65, 39, 1, '2025-10-16 10:30:14'),
(66, 39, 1, '2025-10-16 11:23:22'),
(67, 39, 1, '2025-10-16 11:24:53'),
(68, 43, 1, '2025-10-16 11:26:57'),
(69, 39, 1, '2025-10-16 11:33:35'),
(70, 43, 1, '2025-10-16 11:38:29'),
(71, 39, 1, '2025-10-16 11:47:37'),
(72, 43, 1, '2025-10-16 11:48:04'),
(73, 39, 1, '2025-10-16 11:49:05'),
(74, 43, 1, '2025-10-16 13:13:06'),
(75, 39, 1, '2025-10-16 13:33:39'),
(76, 43, 1, '2025-10-16 15:12:52'),
(77, 175, 1, '2025-10-16 15:20:20'),
(78, 177, 4, '2025-10-16 17:26:54'),
(79, 39, 4, '2025-10-16 17:43:10'),
(80, 39, 4, '2025-10-17 05:02:47'),
(81, 39, 4, '2025-10-17 05:42:21'),
(82, 39, 4, '2025-10-17 07:12:28'),
(83, 43, 4, '2025-10-17 07:12:59'),
(84, 39, 1, '2025-10-17 09:09:44'),
(85, 177, 1, '2025-10-17 09:36:22'),
(86, 39, 1, '2025-10-17 10:50:59'),
(87, 39, 1, '2025-10-17 11:01:44'),
(88, 178, 1, '2025-10-17 11:11:53'),
(89, 173, 1, '2025-10-17 14:11:48'),
(90, 39, 1, '2025-10-17 14:11:54'),
(91, 173, 1, '2025-10-17 14:12:39'),
(92, 39, 1, '2025-10-17 14:16:46'),
(93, 173, 1, '2025-10-17 14:17:34'),
(94, 39, 1, '2025-10-17 14:43:11'),
(95, 39, 1, '2025-10-17 15:26:10'),
(96, 39, 1, '2025-10-17 15:44:08'),
(97, 43, 1, '2025-10-17 15:44:33'),
(98, 39, 1, '2025-10-18 07:30:46'),
(99, 173, 1, '2025-10-18 07:31:30'),
(100, 39, 1, '2025-10-18 12:22:32'),
(101, 39, 1, '2025-10-18 12:32:03'),
(102, 173, 1, '2025-10-18 12:34:54'),
(103, 39, 1, '2025-10-18 12:37:48'),
(104, 173, 1, '2025-10-18 12:49:37'),
(105, 173, 1, '2025-10-18 13:50:24'),
(106, 173, 1, '2025-10-18 14:04:22'),
(107, 39, 1, '2025-10-18 14:05:18'),
(108, 173, 1, '2025-10-18 16:37:39'),
(109, 39, 1, '2025-10-18 18:34:00'),
(110, 39, 1, '2025-10-19 05:08:48'),
(111, 1000, 1, '2025-10-19 05:14:06');

-- --------------------------------------------------------

--
-- Table structure for table `user_search_history`
--

CREATE TABLE `user_search_history` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `service_name` varchar(255) NOT NULL DEFAULT '',
  `searched at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_search_history`
--

INSERT INTO `user_search_history` (`id`, `user_id`, `service_name`, `searched at`) VALUES
(42, 39, 'Joshua', '2025-09-17 05:12:45'),
(43, 39, 'Joshua', '2025-09-17 05:12:47'),
(44, 39, 'Video editing', '2025-09-17 05:12:55'),
(45, 39, 'Video editing', '2025-09-17 05:12:56'),
(46, 39, 'Video editing', '2025-09-17 05:12:57'),
(47, 39, 'cgg', '2025-09-17 05:15:28'),
(48, 39, 'hgh', '2025-09-17 05:15:31'),
(49, 39, 'jq', '2025-09-17 05:15:48'),
(50, 39, 'j', '2025-09-17 05:15:49'),
(51, 39, 'ja', '2025-09-17 05:15:50'),
(52, 39, 'jane', '2025-09-17 05:15:52'),
(53, 39, 'jbdbcd', '2025-09-17 05:16:32'),
(54, 39, 'gg', '2025-09-23 08:44:56'),
(55, 39, 'ca', '2025-09-23 15:57:23'),
(56, 39, 'por', '2025-09-23 15:57:33'),
(57, 39, 'poe', '2025-09-23 15:57:35'),
(58, 39, 'poem', '2025-09-23 15:57:37'),
(59, 41, 'video ed', '2025-09-25 04:02:33'),
(60, 41, 'video editing', '2025-09-25 04:02:36'),
(61, 40, 'weg', '2025-09-29 07:34:01'),
(62, 39, 'do', '2025-10-04 17:07:32'),
(63, 39, 'documen', '2025-10-04 17:07:36'),
(64, 39, 'document', '2025-10-04 17:07:36'),
(65, 39, 'document', '2025-10-04 17:07:39'),
(66, 39, 'car', '2025-10-10 05:31:13'),
(67, 40, 'ffbg', '2025-10-11 04:20:54'),
(68, 173, 'Car washing', '2025-10-13 07:20:59'),
(69, 173, 'Car washing', '2025-10-13 07:21:00'),
(70, 173, 'Car washing', '2025-10-13 07:21:02'),
(71, 173, 'Car was', '2025-10-13 07:21:08'),
(72, 173, 'Bag repair', '2025-10-13 07:21:19'),
(73, 173, 'Bag repair', '2025-10-13 07:21:23'),
(74, 39, 'gra', '2025-10-13 15:01:01'),
(75, 39, 'grap', '2025-10-13 15:01:02'),
(76, 39, 'graphic', '2025-10-13 15:01:07'),
(77, 39, 'graphic', '2025-10-13 15:01:07'),
(78, 39, 'bag', '2025-10-13 15:01:20'),
(79, 39, 'bag', '2025-10-13 15:01:21'),
(80, 39, 'bag repair', '2025-10-13 15:01:23'),
(81, 39, 'bag repair', '2025-10-13 15:01:25'),
(82, 40, 'Flyerss', '2025-10-14 05:18:05'),
(83, 40, 'Flyers', '2025-10-14 05:18:07'),
(84, 40, 'Flyers', '2025-10-14 05:18:09'),
(85, 43, 'vknwvn', '2025-10-16 14:40:52'),
(86, 43, 'vknwvn', '2025-10-16 14:40:53'),
(87, 43, 'vknwvn\\', '2025-10-16 14:40:54'),
(88, 173, 'hi', '2025-10-17 08:21:49'),
(89, 173, 'blog', '2025-10-17 08:21:53'),
(90, 173, 'blog writ', '2025-10-17 08:22:07'),
(91, 39, 'car', '2025-10-17 08:32:41'),
(92, 44, 'wojgpeja', '2025-10-17 10:56:06'),
(93, 44, 'blog', '2025-10-17 10:56:09'),
(94, 44, 'blog', '2025-10-17 10:56:10'),
(95, 44, 'Blog', '2025-10-17 10:56:14'),
(96, 44, 'Blog', '2025-10-17 10:56:14'),
(97, 44, 'Blog Writing', '2025-10-17 10:56:18'),
(98, 44, 'Blo', '2025-10-17 10:56:32'),
(99, 44, 'Blo', '2025-10-17 10:56:33'),
(100, 44, 'Romy', '2025-10-17 10:56:38'),
(101, 44, 'Dev', '2025-10-17 10:56:43'),
(102, 44, 'Blog', '2025-10-17 10:56:52'),
(103, 44, 'devu', '2025-10-17 10:57:35'),
(104, 44, 'devi', '2025-10-17 10:57:36'),
(105, 44, 'car', '2025-10-17 10:57:50'),
(106, 44, 'Spech', '2025-10-17 10:59:57'),
(107, 44, 'Speech', '2025-10-17 11:00:00'),
(108, 44, 'Speech', '2025-10-17 11:00:08'),
(109, 44, 'Speech', '2025-10-17 11:00:10'),
(110, 44, 'S', '2025-10-17 11:00:13'),
(111, 39, 'writu', '2025-10-17 15:43:13'),
(112, 39, 'Writing', '2025-10-17 15:43:16'),
(113, 39, 'writing', '2025-10-17 15:43:57'),
(114, 43, 'writing', '2025-10-17 15:44:26'),
(115, 39, 'writing', '2025-10-17 15:49:22'),
(116, 39, 'writing', '2025-10-17 15:49:23'),
(117, 1000, 'infor', '2025-10-18 17:08:24'),
(118, 1000, 'inforgra', '2025-10-18 17:08:25'),
(119, 1000, 'infor', '2025-10-18 17:08:27'),
(120, 1000, 'info', '2025-10-18 17:08:28'),
(121, 1000, 'infogra', '2025-10-18 17:08:29'),
(122, 1000, 'infographic', '2025-10-18 17:08:31'),
(123, 1000, 'inf', '2025-10-18 17:08:35'),
(124, 1000, 'infographic', '2025-10-18 17:08:39'),
(125, 1000, 'infographic\'', '2025-10-18 17:08:39'),
(126, 1000, 'infographic', '2025-10-18 17:08:41'),
(127, 39, 'in', '2025-10-18 18:07:05'),
(128, 39, 'wr', '2025-10-19 04:16:40'),
(129, 39, 'car', '2025-10-19 04:16:43'),
(130, 39, 'son', '2025-10-19 06:18:29'),
(131, 39, 'song', '2025-10-19 06:18:30');

-- --------------------------------------------------------

--
-- Table structure for table `user_services_can_offer`
--

CREATE TABLE `user_services_can_offer` (
  `id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `category_id` int(11) DEFAULT NULL,
  `service_name` varchar(255) NOT NULL,
  `status` enum('pending','complete') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `user_services_can_offer`
--

INSERT INTO `user_services_can_offer` (`id`, `user_id`, `category_id`, `service_name`, `status`, `created_at`) VALUES
(183, 41, NULL, 'Car Washing', 'pending', '2025-09-26 17:47:23'),
(184, 41, NULL, 'Device Troubleshooting', 'pending', '2025-09-26 17:47:23'),
(194, 46, NULL, 'Document Proofreading', 'pending', '2025-09-29 06:34:22'),
(195, 46, NULL, 'Poem Writing', 'pending', '2025-09-29 06:34:22'),
(196, 46, NULL, 'Script Writing', 'pending', '2025-09-29 06:34:22'),
(200, 45, NULL, 'Content Writing', 'pending', '2025-09-29 07:22:09'),
(207, 124, 1, 'Song Lyric writing', 'pending', '2025-10-10 07:25:57'),
(208, 124, 3, 'Art Comission', 'pending', '2025-10-10 07:25:57'),
(209, 156, 1, 'Spoken Poetry', 'pending', '2025-10-11 09:40:39'),
(210, 156, 5, 'Bag Repair', 'pending', '2025-10-11 09:40:39'),
(237, 40, NULL, 'Poster Design', 'pending', '2025-10-14 03:26:21'),
(241, 177, 1, 'Poem Writing', 'pending', '2025-10-16 15:39:54'),
(242, 177, 1, 'Script Writing', 'pending', '2025-10-16 15:39:54'),
(251, 44, NULL, 'Document Proofreading', 'pending', '2025-10-17 10:59:33'),
(252, 44, NULL, 'Poem Writing', 'pending', '2025-10-17 10:59:33'),
(253, 44, NULL, 'Laundry', 'pending', '2025-10-17 10:59:33'),
(258, 178, NULL, 'Poem Writing', 'pending', '2025-10-17 11:05:17'),
(259, 178, NULL, 'Banners Design', 'pending', '2025-10-17 11:05:17'),
(260, 178, NULL, 'Logo Design', 'pending', '2025-10-17 11:05:17'),
(261, 1000, 5, 'Bag Repair', 'pending', '2025-10-18 17:07:34'),
(266, 39, NULL, 'Speech Writing', 'pending', '2025-10-18 17:27:14'),
(268, 173, NULL, 'infographic Design', 'pending', '2025-10-18 18:08:12');

-- --------------------------------------------------------

--
-- Table structure for table `verification_jobs`
--

CREATE TABLE `verification_jobs` (
  `job_id` int(11) NOT NULL,
  `user_id` int(11) NOT NULL,
  `id_image_path` varchar(255) DEFAULT NULL,
  `selfie_image_path` varchar(255) DEFAULT NULL,
  `selfie_video_path` varchar(255) DEFAULT NULL,
  `ocr_text` text DEFAULT NULL,
  `id_hash_candidate` char(64) DEFAULT NULL,
  `face_distance` float DEFAULT NULL,
  `liveness_status` varchar(20) DEFAULT NULL,
  `status` enum('pending','auto_approved','auto_rejected','manual_review','approved','rejected') DEFAULT 'pending',
  `admin_notes` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admins`
--
ALTER TABLE `admins`
  ADD PRIMARY KEY (`admin_id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `admin_posts`
--
ALTER TABLE `admin_posts`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `admin_reviews`
--
ALTER TABLE `admin_reviews`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `barangays`
--
ALTER TABLE `barangays`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `id_verifications`
--
ALTER TABLE `id_verifications`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`),
  ADD UNIQUE KEY `user_id_2` (`user_id`),
  ADD UNIQUE KEY `unique_user_verification` (`user_id`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `receiver_id` (`receiver_id`),
  ADD KEY `sender_id` (`sender_id`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `service_categories`
--
ALTER TABLE `service_categories`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `trade_ratings`
--
ALTER TABLE `trade_ratings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `transaction_id` (`transaction_id`);

--
-- Indexes for table `trade_transactions`
--
ALTER TABLE `trade_transactions`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_id_hash` (`id_hash`);

--
-- Indexes for table `user_looking_for_services`
--
ALTER TABLE `user_looking_for_services`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_looking_for_services_ibfk_1` (`user_id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `user_ratings`
--
ALTER TABLE `user_ratings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user_search_history`
--
ALTER TABLE `user_search_history`
  ADD KEY `user_id` (`user_id`);


--
-- Indexes for table `user_services_can_offer`
--
ALTER TABLE `user_services_can_offer`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `verification_jobs`
--
ALTER TABLE `verification_jobs`
  ADD PRIMARY KEY (`job_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admins`
--
ALTER TABLE `admins`
  MODIFY `admin_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `admin_posts`
--
ALTER TABLE `admin_posts`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=15;

--
-- AUTO_INCREMENT for table `admin_reviews`
--
ALTER TABLE `admin_reviews`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `barangays`
--
ALTER TABLE `barangays`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=48;

--
-- AUTO_INCREMENT for table `id_verifications`
--
ALTER TABLE `id_verifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=25;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=442;

--
-- AUTO_INCREMENT for table `reports`
--
ALTER TABLE `reports`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `service_categories`
--
ALTER TABLE `service_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `trade_ratings`
--
ALTER TABLE `trade_ratings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `trade_transactions`
--
ALTER TABLE `trade_transactions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `user`
--
ALTER TABLE `user`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1001;

--
-- AUTO_INCREMENT for table `user_looking_for_services`
--
ALTER TABLE `user_looking_for_services`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=347;

--
-- AUTO_INCREMENT for table `user_ratings`
--
ALTER TABLE `user_ratings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=112;

--
-- AUTO_INCREMENT for table `user_search_history`
--
ALTER TABLE `user_search_history`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=132;

--
-- AUTO_INCREMENT for table `user_services_can_offer`
--
ALTER TABLE `user_services_can_offer`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=269;

--
-- AUTO_INCREMENT for table `verification_jobs`
--
ALTER TABLE `verification_jobs`
  MODIFY `job_id` int(11) NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `notifications`
--
ALTER TABLE `notifications`
  ADD CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`receiver_id`) REFERENCES `user` (`id`),
  ADD CONSTRAINT `notifications_ibfk_2` FOREIGN KEY (`sender_id`) REFERENCES `user` (`id`);

--
-- Constraints for table `trade_ratings`
--
ALTER TABLE `trade_ratings`
  ADD CONSTRAINT `trade_ratings_ibfk_1` FOREIGN KEY (`transaction_id`) REFERENCES `trade_transactions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_looking_for_services`
--
ALTER TABLE `user_looking_for_services`
  ADD CONSTRAINT `fk_category_looking` FOREIGN KEY (`category_id`) REFERENCES `service_categories` (`id`);

--
-- Constraints for table `user_search_history`
--
ALTER TABLE `user_search_history`
  ADD CONSTRAINT `user_search_history_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`);

--
-- Constraints for table `user_services_can_offer`
--
ALTER TABLE `user_services_can_offer`
  ADD CONSTRAINT `fk_category` FOREIGN KEY (`category_id`) REFERENCES `service_categories` (`id`),
  ADD CONSTRAINT `user_services_can_offer_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `user` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
