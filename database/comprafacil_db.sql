-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1:3306
-- Tiempo de generación: 16-05-2026 a las 11:50:03
-- Versión del servidor: 9.1.0
-- Versión de PHP: 8.3.14

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `comprafacil_db`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `activity_logs`
--

DROP TABLE IF EXISTS `activity_logs`;
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `user_id` int DEFAULT NULL,
  `action` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_logs_household` (`household_id`),
  KEY `idx_activity_logs_user` (`user_id`),
  KEY `idx_activity_logs_action` (`action`),
  KEY `idx_activity_logs_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `alerts`
--

DROP TABLE IF EXISTS `alerts`;
CREATE TABLE IF NOT EXISTS `alerts` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `type` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `message` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `severity` enum('info','warning','danger','success') COLLATE utf8mb4_unicode_ci DEFAULT 'info',
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_alerts_household` (`household_id`),
  KEY `idx_alerts_is_read` (`is_read`),
  KEY `idx_alerts_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `categories`
--

DROP TABLE IF EXISTS `categories`;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_default` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_categories_household` (`household_id`),
  KEY `idx_categories_name` (`name`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `categories`
--

INSERT INTO `categories` (`id`, `household_id`, `name`, `description`, `is_default`, `created_at`) VALUES
(1, NULL, 'Alimentos básicos', 'Productos esenciales de alimentación', 1, '2026-05-15 14:39:05'),
(2, NULL, 'Carnes', 'Carnes rojas, pollo, pescado y proteínas', 1, '2026-05-15 14:39:05'),
(3, NULL, 'Embutidos', 'Jamón, mortadela, salchichas y similares', 1, '2026-05-15 14:39:05'),
(4, NULL, 'Lácteos', 'Leche, queso, yogurt y derivados', 1, '2026-05-15 14:39:05'),
(5, NULL, 'Verduras', 'Vegetales frescos', 1, '2026-05-15 14:39:05'),
(6, NULL, 'Frutas', 'Frutas frescas', 1, '2026-05-15 14:39:05'),
(7, NULL, 'Granos', 'Caraotas, lentejas, arvejas y granos secos', 1, '2026-05-15 14:39:05'),
(8, NULL, 'Bebidas', 'Jugos, refrescos, agua y bebidas varias', 1, '2026-05-15 14:39:05'),
(9, NULL, 'Panadería', 'Pan, harina, repostería y similares', 1, '2026-05-15 14:39:05'),
(10, NULL, 'Charcutería', 'Productos de charcutería', 1, '2026-05-15 14:39:05'),
(11, NULL, 'Limpieza', 'Productos de limpieza del hogar', 1, '2026-05-15 14:39:05'),
(12, NULL, 'Higiene personal', 'Aseo personal y cuidado diario', 1, '2026-05-15 14:39:05'),
(13, NULL, 'Bebés', 'Productos para bebés', 1, '2026-05-15 14:39:05'),
(14, NULL, 'Mascotas', 'Alimentos y productos para mascotas', 1, '2026-05-15 14:39:05'),
(15, NULL, 'Medicinas', 'Medicamentos y farmacia básica', 1, '2026-05-15 14:39:05'),
(16, NULL, 'Escolar', 'Útiles escolares y oficina', 1, '2026-05-15 14:39:05'),
(17, NULL, 'Hogar', 'Artículos generales del hogar', 1, '2026-05-15 14:39:05'),
(18, NULL, 'Condimentos', 'Sal, adobos, salsas y condimentos', 1, '2026-05-15 14:39:05'),
(19, NULL, 'Congelados', 'Productos congelados', 1, '2026-05-15 14:39:05'),
(20, NULL, 'Otros', 'Productos varios', 1, '2026-05-15 14:39:05');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `exchange_rates`
--

DROP TABLE IF EXISTS `exchange_rates`;
CREATE TABLE IF NOT EXISTS `exchange_rates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `rate_date` date NOT NULL,
  `bcv_rate` decimal(12,4) DEFAULT '0.0000',
  `binance_rate` decimal(12,4) DEFAULT '0.0000',
  `custom_rate` decimal(12,4) DEFAULT '0.0000',
  `source` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_rates_household_date` (`household_id`,`rate_date`),
  KEY `idx_rates_created_at` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `exchange_rates`
--

INSERT INTO `exchange_rates` (`id`, `household_id`, `rate_date`, `bcv_rate`, `binance_rate`, `custom_rate`, `source`, `created_at`) VALUES
(1, 1, '2026-05-15', 515.0000, 39.2000, 38.0000, 'demo', '2026-05-15 14:41:46'),
(2, 2, '2026-05-15', 36.5000, 39.2000, 38.0000, 'demo', '2026-05-15 23:39:18'),
(3, 3, '2026-05-15', 0.0000, 0.0000, 0.0000, 'inicial', '2026-05-15 23:48:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `households`
--

DROP TABLE IF EXISTS `households`;
CREATE TABLE IF NOT EXISTS `households` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner_user_id` int NOT NULL,
  `currency` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 'USD',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_households_owner_user` (`owner_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `households`
--

INSERT INTO `households` (`id`, `name`, `owner_user_id`, `currency`, `created_at`, `updated_at`) VALUES
(1, 'Admin12345', 1, 'USD', '2026-05-15 14:41:46', '2026-05-15 14:41:46'),
(2, 'Admin12345', 2, 'USD', '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(3, 'Rosas Gonzalez', 3, 'USD', '2026-05-15 23:48:48', '2026-05-15 23:48:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `household_members`
--

DROP TABLE IF EXISTS `household_members`;
CREATE TABLE IF NOT EXISTS `household_members` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `user_id` int NOT NULL,
  `role` enum('admin','member','viewer') COLLATE utf8mb4_unicode_ci DEFAULT 'member',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_household_user` (`household_id`,`user_id`),
  KEY `fk_household_members_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `household_members`
--

INSERT INTO `household_members` (`id`, `household_id`, `user_id`, `role`, `created_at`) VALUES
(1, 1, 1, 'admin', '2026-05-15 14:41:46'),
(2, 2, 2, 'admin', '2026-05-15 23:39:18'),
(3, 3, 3, 'admin', '2026-05-15 23:48:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `price_history`
--

DROP TABLE IF EXISTS `price_history`;
CREATE TABLE IF NOT EXISTS `price_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `product_id` int NOT NULL,
  `old_price_usd` decimal(10,2) DEFAULT '0.00',
  `new_price_usd` decimal(10,2) DEFAULT '0.00',
  `difference_usd` decimal(10,2) DEFAULT '0.00',
  `difference_percentage` decimal(8,2) DEFAULT '0.00',
  `changed_by` int DEFAULT NULL,
  `changed_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `week_number` int DEFAULT NULL,
  `year` int DEFAULT NULL,
  `notes` text COLLATE utf8mb4_unicode_ci,
  PRIMARY KEY (`id`),
  KEY `fk_price_history_changed_by` (`changed_by`),
  KEY `idx_price_history_household` (`household_id`),
  KEY `idx_price_history_product` (`product_id`),
  KEY `idx_price_history_changed_at` (`changed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `products`
--

DROP TABLE IF EXISTS `products`;
CREATE TABLE IF NOT EXISTS `products` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `category_id` int NOT NULL,
  `name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `description` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unit` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT 'unidad',
  `current_price_usd` decimal(10,2) DEFAULT '0.00',
  `previous_price_usd` decimal(10,2) DEFAULT '0.00',
  `default_quantity` decimal(10,2) DEFAULT '1.00',
  `is_selected` tinyint(1) DEFAULT '0',
  `is_frequent` tinyint(1) DEFAULT '0',
  `priority` enum('alta','media','baja') COLLATE utf8mb4_unicode_ci DEFAULT 'media',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `image_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_by` int DEFAULT NULL,
  `updated_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_products_created_by` (`created_by`),
  KEY `fk_products_updated_by` (`updated_by`),
  KEY `idx_products_household` (`household_id`),
  KEY `idx_products_category` (`category_id`),
  KEY `idx_products_name` (`name`),
  KEY `idx_products_selected` (`is_selected`),
  KEY `idx_products_frequent` (`is_frequent`)
) ENGINE=InnoDB AUTO_INCREMENT=301 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `products`
--

INSERT INTO `products` (`id`, `household_id`, `category_id`, `name`, `brand`, `description`, `unit`, `current_price_usd`, `previous_price_usd`, `default_quantity`, `is_selected`, `is_frequent`, `priority`, `notes`, `image_url`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 1, 1, 'Harina de maíz precocida', 'P.A.N.', 'Harina de maíz blanco 1 kg', 'unidad', 1.50, 1.40, 2.00, 1, 1, 'alta', 'Producto básico para el hogar', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(2, 1, 1, 'Arroz blanco', 'Mary', 'Arroz blanco tipo 1 kg', 'kg', 1.40, 1.30, 2.00, 1, 1, 'alta', 'Producto de consumo frecuente', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(3, 1, 1, 'Pasta larga', 'Capri', 'Pasta tipo spaghetti 1 kg', 'kg', 1.60, 1.50, 2.00, 1, 1, 'alta', 'Producto básico semanal', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(4, 1, 1, 'Azúcar refinada', 'Montalbán', 'Azúcar blanca 1 kg', 'kg', 1.50, 1.40, 1.00, 1, 1, 'media', 'Uso doméstico general', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:05'),
(5, 1, 1, 'Aceite vegetal', 'Mazeite', 'Aceite vegetal 1 litro', 'litro', 4.00, 3.80, 1.00, 1, 1, 'alta', 'Producto de alto consumo', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(6, 1, 2, 'Carne de res para bistec', 'Genérica', 'Carne de res por kilo', 'kg', 10.00, 9.50, 1.00, 0, 1, 'alta', 'Proteína principal', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 20:06:09'),
(7, 1, 2, 'Carne molida', 'Genérica', 'Carne molida de res por kilo', 'kg', 8.50, 8.00, 1.00, 0, 1, 'media', 'Para guisos o pasta', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(8, 1, 2, 'Pollo entero', 'Genérico', 'Pollo entero por kilo', 'kg', 4.00, 3.80, 2.00, 1, 1, 'alta', 'Proteína frecuente', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(9, 1, 2, 'Pechuga de pollo', 'Genérica', 'Pechuga de pollo por kilo', 'kg', 5.50, 5.20, 1.00, 0, 1, 'media', 'Producto proteico', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(10, 1, 2, 'Chuleta de cerdo', 'Genérica', 'Chuleta de cerdo por kilo', 'kg', 6.50, 6.20, 1.00, 1, 0, 'media', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 22:45:11'),
(11, 1, 3, 'Jamón de pierna', 'Plumrose', 'Jamón rebanado por kilo', 'kg', 7.00, 6.70, 0.50, 0, 1, 'media', 'Para desayunos y meriendas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(12, 1, 3, 'Mortadela', 'Oscar Mayer', 'Mortadela por kilo', 'kg', 4.50, 4.20, 0.50, 0, 0, 'baja', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(13, 1, 3, 'Salchichas', 'Plumrose', 'Paquete de salchichas', 'paquete', 2.80, 2.60, 1.00, 1, 0, 'media', 'Para comidas rápidas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(14, 1, 3, 'Chorizo', 'Genérico', 'Chorizo por kilo', 'kg', 5.00, 4.80, 0.50, 0, 0, 'baja', 'Para parrillas o guisos', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(15, 1, 3, 'Tocineta', 'Genérica', 'Tocineta por paquete', 'paquete', 3.80, 3.50, 1.00, 0, 0, 'baja', 'Compra especial', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(16, 1, 4, 'Queso blanco duro', 'Genérico', 'Queso blanco por kilo', 'kg', 6.00, 5.80, 1.00, 1, 1, 'alta', 'Producto frecuente', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(17, 1, 4, 'Leche líquida', 'Los Andes', 'Leche líquida 1 litro', 'litro', 1.80, 1.70, 2.00, 1, 1, 'alta', 'Consumo diario', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(18, 1, 4, 'Leche en polvo', 'La Campiña', 'Leche en polvo 1 kg', 'kg', 8.00, 7.50, 1.00, 0, 1, 'alta', 'Producto de reserva', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(19, 1, 4, 'Margarina', 'Mavesa', 'Margarina 500 g', 'unidad', 2.20, 2.00, 1.00, 0, 1, 'media', 'Para desayunos', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(20, 1, 4, 'Yogurt', 'Yoka', 'Yogurt familiar', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(21, 1, 5, 'Tomate', 'Genérico', 'Tomate fresco por kilo', 'kg', 2.00, 1.80, 1.00, 1, 1, 'alta', 'Verdura frecuente', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(22, 1, 5, 'Cebolla', 'Genérica', 'Cebolla por kilo', 'kg', 1.80, 1.60, 1.00, 1, 1, 'alta', 'Aliño básico', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(23, 1, 5, 'Papa', 'Genérica', 'Papa por kilo', 'kg', 2.20, 2.00, 2.00, 1, 1, 'media', 'Producto frecuente', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(24, 1, 5, 'Zanahoria', 'Genérica', 'Zanahoria por kilo', 'kg', 1.50, 1.30, 1.00, 1, 0, 'media', 'Para sopas y ensaladas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 22:45:14'),
(25, 1, 5, 'Pimentón', 'Genérico', 'Pimentón por kilo', 'kg', 2.80, 2.50, 0.50, 1, 0, 'media', 'Aliño para comidas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 22:45:14'),
(26, 1, 6, 'Cambur', 'Genérico', 'Cambur por kilo', 'kg', 1.20, 1.00, 2.00, 0, 1, 'media', 'Fruta económica', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 20:06:07'),
(27, 1, 6, 'Naranja', 'Genérica', 'Naranja por kilo', 'kg', 1.50, 1.30, 2.00, 0, 1, 'media', 'Para jugos', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(28, 1, 6, 'Manzana roja', 'Importada', 'Manzana por kilo', 'kg', 4.50, 4.20, 1.00, 0, 0, 'baja', 'Fruta especial', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(29, 1, 6, 'Lechosa', 'Genérica', 'Lechosa por kilo', 'kg', 1.30, 1.20, 1.00, 0, 0, 'media', 'Fruta para merienda', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(30, 1, 6, 'Limón', 'Genérico', 'Limón por kilo', 'kg', 2.00, 1.80, 1.00, 1, 1, 'media', 'Para jugos y comidas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(31, 1, 7, 'Caraotas negras', 'Genéricas', 'Caraotas negras 1 kg', 'kg', 2.20, 2.00, 1.00, 0, 1, 'alta', 'Grano tradicional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 20:06:08'),
(32, 1, 7, 'Lentejas', 'Genéricas', 'Lentejas 1 kg', 'kg', 2.00, 1.80, 1.00, 0, 1, 'media', 'Grano nutritivo', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(33, 1, 7, 'Arvejas', 'Genéricas', 'Arvejas partidas 1 kg', 'kg', 1.80, 1.60, 1.00, 1, 0, 'media', 'Para sopas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:07'),
(34, 1, 7, 'Garbanzos', 'Genéricos', 'Garbanzos 1 kg', 'kg', 2.80, 2.50, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(35, 1, 7, 'Frijoles rojos', 'Genéricos', 'Frijoles rojos 1 kg', 'kg', 2.30, 2.10, 1.00, 0, 0, 'media', 'Grano alternativo', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(36, 1, 8, 'Agua mineral', 'Minalba', 'Botellón o agua mineral', 'unidad', 1.20, 1.10, 2.00, 1, 1, 'media', 'Bebida básica', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:35:15'),
(37, 1, 8, 'Refresco 2 litros', 'Coca-Cola', 'Refresco familiar 2 litros', 'unidad', 2.50, 2.30, 1.00, 1, 0, 'baja', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 22:44:54'),
(38, 1, 8, 'Jugo pasteurizado', 'Frica', 'Jugo pasteurizado 1 litro', 'litro', 1.80, 1.60, 1.00, 0, 0, 'baja', 'Para meriendas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(39, 1, 8, 'Café molido', 'Madrid', 'Café molido 250 g', 'unidad', 3.50, 3.20, 1.00, 0, 1, 'alta', 'Producto importante', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 20:06:09'),
(40, 1, 8, 'Malta', 'Regional', 'Malta botella o lata', 'unidad', 1.00, 0.90, 6.00, 0, 0, 'baja', 'Bebida ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(41, 1, 9, 'Pan canilla', 'Panadería', 'Pan canilla unidad', 'unidad', 0.50, 0.45, 4.00, 1, 1, 'media', 'Para desayunos', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(42, 1, 9, 'Pan campesino', 'Panadería', 'Pan campesino unidad', 'unidad', 1.20, 1.10, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(43, 1, 9, 'Pan de sándwich', 'Bimbo', 'Pan de sándwich paquete', 'paquete', 2.80, 2.60, 1.00, 0, 1, 'media', 'Para meriendas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(44, 1, 9, 'Galletas saladas', 'Club Social', 'Paquete de galletas saladas', 'paquete', 1.20, 1.10, 2.00, 0, 0, 'baja', 'Merienda', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(45, 1, 9, 'Tortillas de trigo', 'Bimbo', 'Paquete de tortillas', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Para comidas rápidas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(46, 1, 10, 'Queso amarillo', 'Genérico', 'Queso amarillo por kilo', 'kg', 8.00, 7.50, 0.50, 0, 0, 'media', 'Para sándwiches', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(47, 1, 10, 'Queso paisa', 'Genérico', 'Queso paisa por kilo', 'kg', 7.00, 6.70, 0.50, 0, 0, 'media', 'Charcutería', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(48, 1, 10, 'Jamón ahumado', 'Plumrose', 'Jamón ahumado por kilo', 'kg', 7.50, 7.20, 0.50, 0, 0, 'media', 'Para desayunos', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(49, 1, 10, 'Salami', 'Genérico', 'Salami por kilo', 'kg', 9.00, 8.50, 0.25, 0, 0, 'baja', 'Producto especial', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(50, 1, 10, 'Tocineta rebanada', 'Genérica', 'Tocineta de charcutería', 'kg', 8.50, 8.00, 0.25, 0, 0, 'baja', 'Uso ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(51, 1, 11, 'Detergente en polvo', 'Las Llaves', 'Detergente en polvo 1 kg', 'kg', 3.00, 2.80, 1.00, 1, 1, 'alta', 'Producto esencial de limpieza', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(52, 1, 11, 'Lavaplatos líquido', 'Axion', 'Lavaplatos líquido', 'unidad', 2.20, 2.00, 1.00, 1, 1, 'alta', 'Uso diario', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(53, 1, 11, 'Cloro', 'Nevex', 'Cloro 1 litro', 'litro', 1.20, 1.10, 1.00, 0, 1, 'media', 'Desinfección', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(54, 1, 11, 'Desinfectante', 'Mistolin', 'Desinfectante 1 litro', 'litro', 2.00, 1.80, 1.00, 1, 0, 'media', 'Limpieza del hogar', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:11'),
(55, 1, 11, 'Suavizante', 'Downy', 'Suavizante para ropa', 'litro', 3.50, 3.20, 1.00, 0, 0, 'baja', 'Uso en lavandería', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(56, 1, 12, 'Papel higiénico', 'Familia', 'Paquete de 4 rollos', 'paquete', 2.50, 2.30, 1.00, 1, 1, 'alta', 'Producto esencial', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(57, 1, 12, 'Jabón de baño', 'Protex', 'Jabón en barra', 'unidad', 0.90, 0.80, 4.00, 1, 1, 'alta', 'Aseo personal', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(58, 1, 12, 'Crema dental', 'Colgate', 'Crema dental 90 g', 'unidad', 2.00, 1.80, 1.00, 1, 1, 'alta', 'Aseo dental', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 22:45:19'),
(59, 1, 12, 'Champú', 'Head & Shoulders', 'Champú familiar', 'unidad', 4.50, 4.20, 1.00, 1, 0, 'media', 'Cuidado personal', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 22:45:20'),
(60, 1, 12, 'Desodorante', 'Rexona', 'Desodorante en barra o aerosol', 'unidad', 3.00, 2.80, 1.00, 1, 1, 'media', 'Aseo personal', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:12'),
(61, 1, 13, 'Pañales talla M', 'Huggies', 'Paquete de pañales talla M', 'paquete', 9.00, 8.50, 1.00, 0, 0, 'alta', 'Producto para bebés', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(62, 1, 13, 'Toallas húmedas', 'Huggies', 'Paquete de toallas húmedas', 'paquete', 3.00, 2.80, 1.00, 0, 0, 'media', 'Cuidado de bebé', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(63, 1, 13, 'Compota', 'Gerber', 'Compota para bebé', 'unidad', 1.20, 1.10, 4.00, 0, 0, 'baja', 'Alimento para bebé', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(64, 1, 13, 'Fórmula infantil', 'Nan', 'Fórmula infantil lata', 'unidad', 18.00, 17.00, 1.00, 0, 0, 'alta', 'Producto costoso', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(65, 1, 13, 'Talco para bebé', 'Johnson', 'Talco para bebé', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Cuidado infantil', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(66, 1, 14, 'Alimento para perros', 'Dog Chow', 'Alimento para perros 2 kg', 'bolsa', 8.00, 7.50, 1.00, 1, 0, 'media', 'Mascotas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:08'),
(67, 1, 14, 'Alimento para gatos', 'Cat Chow', 'Alimento para gatos 1 kg', 'bolsa', 5.00, 4.70, 1.00, 1, 0, 'media', 'Mascotas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:35:16'),
(68, 1, 14, 'Arena para gatos', 'Genérica', 'Arena sanitaria para gatos', 'bolsa', 4.00, 3.80, 1.00, 1, 0, 'media', 'Higiene de mascota', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:08'),
(69, 1, 14, 'Champú para mascotas', 'Genérico', 'Champú para perros o gatos', 'unidad', 3.50, 3.20, 1.00, 0, 0, 'baja', 'Cuidado de mascotas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(70, 1, 14, 'Snacks para perros', 'Pedigree', 'Premios para perros', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Premios para mascota', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(71, 1, 15, 'Acetaminofén', 'Genérico', 'Analgésico de uso común', 'caja', 2.00, 1.80, 1.00, 1, 0, 'media', 'Botiquín del hogar', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:35:12'),
(72, 1, 15, 'Ibuprofeno', 'Genérico', 'Antiinflamatorio de uso común', 'caja', 2.50, 2.30, 1.00, 0, 0, 'media', 'Botiquín del hogar', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(73, 1, 15, 'Alcohol antiséptico', 'Genérico', 'Alcohol 70%', 'unidad', 1.50, 1.30, 1.00, 1, 0, 'media', 'Primeros auxilios', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:35:15'),
(74, 1, 15, 'Gasas estériles', 'Genéricas', 'Gasas para curas', 'paquete', 1.80, 1.60, 1.00, 0, 0, 'baja', 'Primeros auxilios', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(75, 1, 15, 'Suero oral', 'Genérico', 'Sobre o frasco de suero oral', 'unidad', 1.00, 0.90, 2.00, 0, 0, 'baja', 'Botiquín básico', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(76, 1, 16, 'Cuaderno', 'Norma', 'Cuaderno escolar', 'unidad', 1.50, 1.30, 2.00, 1, 0, 'media', 'Útiles escolares', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:11'),
(77, 1, 16, 'Lápices', 'Mongol', 'Caja o paquete de lápices', 'paquete', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(78, 1, 16, 'Bolígrafos', 'Bic', 'Paquete de bolígrafos', 'paquete', 1.20, 1.10, 1.00, 1, 0, 'baja', 'Útiles escolares', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 19:52:05'),
(79, 1, 16, 'Resma de papel', 'Report', 'Resma carta 500 hojas', 'unidad', 5.00, 4.70, 1.00, 0, 0, 'media', 'Oficina y escuela', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(80, 1, 16, 'Pega blanca', 'PegaLoca', 'Pega escolar', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(81, 1, 17, 'Bolsas de basura', 'Genéricas', 'Bolsas negras para basura', 'paquete', 2.50, 2.30, 1.00, 1, 1, 'media', 'Uso doméstico', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(82, 1, 17, 'Fósforos', 'Genéricos', 'Caja de fósforos', 'caja', 0.50, 0.45, 2.00, 0, 0, 'baja', 'Uso doméstico', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(83, 1, 17, 'Velas', 'Genéricas', 'Velas blancas', 'paquete', 1.20, 1.00, 1.00, 0, 0, 'baja', 'Emergencia', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(84, 1, 17, 'Servilletas', 'Familia', 'Paquete de servilletas', 'paquete', 1.50, 1.30, 1.00, 0, 1, 'media', 'Uso diario', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(85, 1, 17, 'Papel aluminio', 'Reynolds', 'Rollo de papel aluminio', 'unidad', 3.00, 2.80, 1.00, 0, 0, 'baja', 'Cocina', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(86, 1, 18, 'Sal', 'Genérica', 'Sal refinada 1 kg', 'kg', 0.80, 0.70, 1.00, 1, 1, 'alta', 'Condimento básico', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(87, 1, 18, 'Adobo', 'La Comadre', 'Adobo completo', 'unidad', 1.20, 1.00, 1.00, 1, 1, 'media', 'Condimento frecuente', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:35:12'),
(88, 1, 18, 'Mayonesa', 'Mavesa', 'Mayonesa 445 g', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'media', 'Salsa común', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(89, 1, 18, 'Salsa de tomate', 'Pampero', 'Salsa de tomate', 'unidad', 1.80, 1.60, 1.00, 0, 0, 'media', 'Salsa para comidas', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(90, 1, 18, 'Mostaza', 'Heinz', 'Mostaza', 'unidad', 1.50, 1.30, 1.00, 0, 0, 'baja', 'Salsa ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(91, 1, 19, 'Vegetales mixtos congelados', 'Genéricos', 'Bolsa de vegetales congelados', 'bolsa', 3.00, 2.80, 1.00, 0, 0, 'media', 'Comida rápida', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(92, 1, 19, 'Papas fritas congeladas', 'McCain', 'Bolsa de papas congeladas', 'bolsa', 4.00, 3.80, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(93, 1, 19, 'Nuggets de pollo', 'Genéricos', 'Nuggets congelados', 'paquete', 5.00, 4.70, 1.00, 0, 0, 'baja', 'Comida rápida', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(94, 1, 19, 'Helado familiar', 'Tío Rico', 'Helado familiar', 'unidad', 4.50, 4.20, 1.00, 0, 0, 'baja', 'Postre ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(95, 1, 19, 'Pulpa de fruta congelada', 'Genérica', 'Pulpa para jugos', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Para jugos', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(96, 1, 20, 'Bombillos LED', 'Genéricos', 'Bombillo LED para el hogar', 'unidad', 2.50, 2.30, 2.00, 0, 0, 'baja', 'Repuesto del hogar', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 20:06:08'),
(97, 1, 20, 'Pilas AA', 'Duracell', 'Paquete de pilas AA', 'paquete', 3.00, 2.80, 1.00, 0, 0, 'baja', 'Uso eventual', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(98, 1, 20, 'Cinta adhesiva', 'Genérica', 'Cinta adhesiva transparente', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Uso general', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(99, 1, 20, 'Encendedor', 'Genérico', 'Encendedor doméstico', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Uso ocasional', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(100, 1, 20, 'Guantes de limpieza', 'Genéricos', 'Guantes plásticos de limpieza', 'par', 1.80, 1.60, 1.00, 0, 0, 'media', 'Limpieza del hogar', NULL, 1, 1, '2026-05-15 15:30:42', '2026-05-15 15:30:42'),
(101, 2, 1, 'Aceite vegetal', 'Mazeite', 'Aceite vegetal 1 litro', 'litro', 4.00, 3.80, 1.00, 0, 1, 'alta', 'Producto de alto consumo', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(102, 2, 1, 'Arroz blanco', 'Mary', 'Arroz blanco tipo 1 kg', 'kg', 1.40, 1.30, 2.00, 0, 1, 'alta', 'Producto de consumo frecuente', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(103, 2, 1, 'Azúcar refinada', 'Montalbán', 'Azúcar blanca 1 kg', 'kg', 1.50, 1.40, 1.00, 0, 1, 'media', 'Uso doméstico general', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(104, 2, 1, 'Harina de maíz precocida', 'P.A.N.', 'Harina de maíz blanco 1 kg', 'unidad', 1.50, 1.40, 2.00, 0, 1, 'alta', 'Producto básico para el hogar', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(105, 2, 1, 'Pasta larga', 'Capri', 'Pasta tipo spaghetti 1 kg', 'kg', 1.60, 1.50, 2.00, 0, 1, 'alta', 'Producto básico semanal', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(106, 2, 2, 'Carne de res para bistec', 'Genérica', 'Carne de res por kilo', 'kg', 10.00, 9.50, 1.00, 0, 1, 'alta', 'Proteína principal', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(107, 2, 2, 'Carne molida', 'Genérica', 'Carne molida de res por kilo', 'kg', 8.50, 8.00, 1.00, 0, 1, 'media', 'Para guisos o pasta', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(108, 2, 2, 'Chuleta de cerdo', 'Genérica', 'Chuleta de cerdo por kilo', 'kg', 6.50, 6.20, 1.00, 0, 0, 'media', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(109, 2, 2, 'Pechuga de pollo', 'Genérica', 'Pechuga de pollo por kilo', 'kg', 5.50, 5.20, 1.00, 0, 1, 'media', 'Producto proteico', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(110, 2, 2, 'Pollo entero', 'Genérico', 'Pollo entero por kilo', 'kg', 4.00, 3.80, 2.00, 0, 1, 'alta', 'Proteína frecuente', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(111, 2, 3, 'Chorizo', 'Genérico', 'Chorizo por kilo', 'kg', 5.00, 4.80, 0.50, 0, 0, 'baja', 'Para parrillas o guisos', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(112, 2, 3, 'Jamón de pierna', 'Plumrose', 'Jamón rebanado por kilo', 'kg', 7.00, 6.70, 0.50, 0, 1, 'media', 'Para desayunos y meriendas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(113, 2, 3, 'Mortadela', 'Oscar Mayer', 'Mortadela por kilo', 'kg', 4.50, 4.20, 0.50, 0, 0, 'baja', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(114, 2, 3, 'Salchichas', 'Plumrose', 'Paquete de salchichas', 'paquete', 2.80, 2.60, 1.00, 0, 0, 'media', 'Para comidas rápidas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(115, 2, 3, 'Tocineta', 'Genérica', 'Tocineta por paquete', 'paquete', 3.80, 3.50, 1.00, 0, 0, 'baja', 'Compra especial', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(116, 2, 4, 'Leche en polvo', 'La Campiña', 'Leche en polvo 1 kg', 'kg', 8.00, 7.50, 1.00, 0, 1, 'alta', 'Producto de reserva', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(117, 2, 4, 'Leche líquida', 'Los Andes', 'Leche líquida 1 litro', 'litro', 1.80, 1.70, 2.00, 0, 1, 'alta', 'Consumo diario', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(118, 2, 4, 'Margarina', 'Mavesa', 'Margarina 500 g', 'unidad', 2.20, 2.00, 1.00, 0, 1, 'media', 'Para desayunos', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(119, 2, 4, 'Queso blanco duro', 'Genérico', 'Queso blanco por kilo', 'kg', 6.00, 5.80, 1.00, 0, 1, 'alta', 'Producto frecuente', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(120, 2, 4, 'Yogurt', 'Yoka', 'Yogurt familiar', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(121, 2, 5, 'Cebolla', 'Genérica', 'Cebolla por kilo', 'kg', 1.80, 1.60, 1.00, 0, 1, 'alta', 'Aliño básico', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(122, 2, 5, 'Papa', 'Genérica', 'Papa por kilo', 'kg', 2.20, 2.00, 2.00, 0, 1, 'media', 'Producto frecuente', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(123, 2, 5, 'Pimentón', 'Genérico', 'Pimentón por kilo', 'kg', 2.80, 2.50, 0.50, 0, 0, 'media', 'Aliño para comidas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(124, 2, 5, 'Tomate', 'Genérico', 'Tomate fresco por kilo', 'kg', 2.00, 1.80, 1.00, 0, 1, 'alta', 'Verdura frecuente', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(125, 2, 5, 'Zanahoria', 'Genérica', 'Zanahoria por kilo', 'kg', 1.50, 1.30, 1.00, 0, 0, 'media', 'Para sopas y ensaladas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(126, 2, 6, 'Cambur', 'Genérico', 'Cambur por kilo', 'kg', 1.20, 1.00, 2.00, 0, 1, 'media', 'Fruta económica', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(127, 2, 6, 'Lechosa', 'Genérica', 'Lechosa por kilo', 'kg', 1.30, 1.20, 1.00, 0, 0, 'media', 'Fruta para merienda', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(128, 2, 6, 'Limón', 'Genérico', 'Limón por kilo', 'kg', 2.00, 1.80, 1.00, 0, 1, 'media', 'Para jugos y comidas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(129, 2, 6, 'Manzana roja', 'Importada', 'Manzana por kilo', 'kg', 4.50, 4.20, 1.00, 0, 0, 'baja', 'Fruta especial', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(130, 2, 6, 'Naranja', 'Genérica', 'Naranja por kilo', 'kg', 1.50, 1.30, 2.00, 0, 1, 'media', 'Para jugos', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(131, 2, 7, 'Arvejas', 'Genéricas', 'Arvejas partidas 1 kg', 'kg', 1.80, 1.60, 1.00, 0, 0, 'media', 'Para sopas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(132, 2, 7, 'Caraotas negras', 'Genéricas', 'Caraotas negras 1 kg', 'kg', 2.20, 2.00, 1.00, 0, 1, 'alta', 'Grano tradicional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(133, 2, 7, 'Frijoles rojos', 'Genéricos', 'Frijoles rojos 1 kg', 'kg', 2.30, 2.10, 1.00, 0, 0, 'media', 'Grano alternativo', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(134, 2, 7, 'Garbanzos', 'Genéricos', 'Garbanzos 1 kg', 'kg', 2.80, 2.50, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(135, 2, 7, 'Lentejas', 'Genéricas', 'Lentejas 1 kg', 'kg', 2.00, 1.80, 1.00, 0, 1, 'media', 'Grano nutritivo', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(136, 2, 8, 'Agua mineral', 'Minalba', 'Botellón o agua mineral', 'unidad', 1.20, 1.10, 2.00, 0, 1, 'media', 'Bebida básica', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(137, 2, 8, 'Café molido', 'Madrid', 'Café molido 250 g', 'unidad', 3.50, 3.20, 1.00, 0, 1, 'alta', 'Producto importante', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(138, 2, 8, 'Jugo pasteurizado', 'Frica', 'Jugo pasteurizado 1 litro', 'litro', 1.80, 1.60, 1.00, 0, 0, 'baja', 'Para meriendas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(139, 2, 8, 'Malta', 'Regional', 'Malta botella o lata', 'unidad', 1.00, 0.90, 6.00, 0, 0, 'baja', 'Bebida ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(140, 2, 8, 'Refresco 2 litros', 'Coca-Cola', 'Refresco familiar 2 litros', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(141, 2, 9, 'Galletas saladas', 'Club Social', 'Paquete de galletas saladas', 'paquete', 1.20, 1.10, 2.00, 0, 0, 'baja', 'Merienda', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(142, 2, 9, 'Pan campesino', 'Panadería', 'Pan campesino unidad', 'unidad', 1.20, 1.10, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(143, 2, 9, 'Pan canilla', 'Panadería', 'Pan canilla unidad', 'unidad', 0.50, 0.45, 4.00, 0, 1, 'media', 'Para desayunos', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(144, 2, 9, 'Pan de sándwich', 'Bimbo', 'Pan de sándwich paquete', 'paquete', 2.80, 2.60, 1.00, 0, 1, 'media', 'Para meriendas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(145, 2, 9, 'Tortillas de trigo', 'Bimbo', 'Paquete de tortillas', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Para comidas rápidas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(146, 2, 10, 'Jamón ahumado', 'Plumrose', 'Jamón ahumado por kilo', 'kg', 7.50, 7.20, 0.50, 0, 0, 'media', 'Para desayunos', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(147, 2, 10, 'Queso amarillo', 'Genérico', 'Queso amarillo por kilo', 'kg', 8.00, 7.50, 0.50, 0, 0, 'media', 'Para sándwiches', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(148, 2, 10, 'Queso paisa', 'Genérico', 'Queso paisa por kilo', 'kg', 7.00, 6.70, 0.50, 0, 0, 'media', 'Charcutería', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(149, 2, 10, 'Salami', 'Genérico', 'Salami por kilo', 'kg', 9.00, 8.50, 0.25, 0, 0, 'baja', 'Producto especial', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(150, 2, 10, 'Tocineta rebanada', 'Genérica', 'Tocineta de charcutería', 'kg', 8.50, 8.00, 0.25, 0, 0, 'baja', 'Uso ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(151, 2, 11, 'Cloro', 'Nevex', 'Cloro 1 litro', 'litro', 1.20, 1.10, 1.00, 0, 1, 'media', 'Desinfección', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(152, 2, 11, 'Desinfectante', 'Mistolin', 'Desinfectante 1 litro', 'litro', 2.00, 1.80, 1.00, 0, 0, 'media', 'Limpieza del hogar', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(153, 2, 11, 'Detergente en polvo', 'Las Llaves', 'Detergente en polvo 1 kg', 'kg', 3.00, 2.80, 1.00, 0, 1, 'alta', 'Producto esencial de limpieza', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(154, 2, 11, 'Lavaplatos líquido', 'Axion', 'Lavaplatos líquido', 'unidad', 2.20, 2.00, 1.00, 0, 1, 'alta', 'Uso diario', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(155, 2, 11, 'Suavizante', 'Downy', 'Suavizante para ropa', 'litro', 3.50, 3.20, 1.00, 0, 0, 'baja', 'Uso en lavandería', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(156, 2, 12, 'Champú', 'Head & Shoulders', 'Champú familiar', 'unidad', 4.50, 4.20, 1.00, 0, 0, 'media', 'Cuidado personal', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(157, 2, 12, 'Crema dental', 'Colgate', 'Crema dental 90 g', 'unidad', 2.00, 1.80, 1.00, 0, 1, 'alta', 'Aseo dental', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(158, 2, 12, 'Desodorante', 'Rexona', 'Desodorante en barra o aerosol', 'unidad', 3.00, 2.80, 1.00, 0, 1, 'media', 'Aseo personal', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(159, 2, 12, 'Jabón de baño', 'Protex', 'Jabón en barra', 'unidad', 0.90, 0.80, 4.00, 0, 1, 'alta', 'Aseo personal', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(160, 2, 12, 'Papel higiénico', 'Familia', 'Paquete de 4 rollos', 'paquete', 2.50, 2.30, 1.00, 0, 1, 'alta', 'Producto esencial', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(161, 2, 13, 'Compota', 'Gerber', 'Compota para bebé', 'unidad', 1.20, 1.10, 4.00, 0, 0, 'baja', 'Alimento para bebé', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:31'),
(162, 2, 13, 'Fórmula infantil', 'Nan', 'Fórmula infantil lata', 'unidad', 18.00, 17.00, 1.00, 0, 0, 'alta', 'Producto costoso', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(163, 2, 13, 'Pañales talla M', 'Huggies', 'Paquete de pañales talla M', 'paquete', 9.00, 8.50, 1.00, 0, 0, 'alta', 'Producto para bebés', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(164, 2, 13, 'Talco para bebé', 'Johnson', 'Talco para bebé', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Cuidado infantil', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(165, 2, 13, 'Toallas húmedas', 'Huggies', 'Paquete de toallas húmedas', 'paquete', 3.00, 2.80, 1.00, 0, 0, 'media', 'Cuidado de bebé', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(166, 2, 14, 'Alimento para gatos', 'Cat Chow', 'Alimento para gatos 1 kg', 'bolsa', 5.00, 4.70, 1.00, 0, 0, 'media', 'Mascotas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(167, 2, 14, 'Alimento para perros', 'Dog Chow', 'Alimento para perros 2 kg', 'bolsa', 8.00, 7.50, 1.00, 0, 0, 'media', 'Mascotas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(168, 2, 14, 'Arena para gatos', 'Genérica', 'Arena sanitaria para gatos', 'bolsa', 4.00, 3.80, 1.00, 0, 0, 'media', 'Higiene de mascota', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(169, 2, 14, 'Champú para mascotas', 'Genérico', 'Champú para perros o gatos', 'unidad', 3.50, 3.20, 1.00, 0, 0, 'baja', 'Cuidado de mascotas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(170, 2, 14, 'Snacks para perros', 'Pedigree', 'Premios para perros', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Premios para mascota', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(171, 2, 15, 'Acetaminofén', 'Genérico', 'Analgésico de uso común', 'caja', 2.00, 1.80, 1.00, 0, 0, 'media', 'Botiquín del hogar', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(172, 2, 15, 'Alcohol antiséptico', 'Genérico', 'Alcohol 70%', 'unidad', 1.50, 1.30, 1.00, 0, 0, 'media', 'Primeros auxilios', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(173, 2, 15, 'Gasas estériles', 'Genéricas', 'Gasas para curas', 'paquete', 1.80, 1.60, 1.00, 0, 0, 'baja', 'Primeros auxilios', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(174, 2, 15, 'Ibuprofeno', 'Genérico', 'Antiinflamatorio de uso común', 'caja', 2.50, 2.30, 1.00, 0, 0, 'media', 'Botiquín del hogar', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(175, 2, 15, 'Suero oral', 'Genérico', 'Sobre o frasco de suero oral', 'unidad', 1.00, 0.90, 2.00, 0, 0, 'baja', 'Botiquín básico', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(176, 2, 16, 'Bolígrafos', 'Bic', 'Paquete de bolígrafos', 'paquete', 1.20, 1.10, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(177, 2, 16, 'Cuaderno', 'Norma', 'Cuaderno escolar', 'unidad', 1.50, 1.30, 2.00, 0, 0, 'media', 'Útiles escolares', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(178, 2, 16, 'Lápices', 'Mongol', 'Caja o paquete de lápices', 'paquete', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(179, 2, 16, 'Pega blanca', 'PegaLoca', 'Pega escolar', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(180, 2, 16, 'Resma de papel', 'Report', 'Resma carta 500 hojas', 'unidad', 5.00, 4.70, 1.00, 0, 0, 'media', 'Oficina y escuela', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(181, 2, 17, 'Bolsas de basura', 'Genéricas', 'Bolsas negras para basura', 'paquete', 2.50, 2.30, 1.00, 0, 1, 'media', 'Uso doméstico', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(182, 2, 17, 'Fósforos', 'Genéricos', 'Caja de fósforos', 'caja', 0.50, 0.45, 2.00, 0, 0, 'baja', 'Uso doméstico', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(183, 2, 17, 'Papel aluminio', 'Reynolds', 'Rollo de papel aluminio', 'unidad', 3.00, 2.80, 1.00, 0, 0, 'baja', 'Cocina', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(184, 2, 17, 'Servilletas', 'Familia', 'Paquete de servilletas', 'paquete', 1.50, 1.30, 1.00, 0, 1, 'media', 'Uso diario', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(185, 2, 17, 'Velas', 'Genéricas', 'Velas blancas', 'paquete', 1.20, 1.00, 1.00, 0, 0, 'baja', 'Emergencia', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(186, 2, 18, 'Adobo', 'La Comadre', 'Adobo completo', 'unidad', 1.20, 1.00, 1.00, 0, 1, 'media', 'Condimento frecuente', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(187, 2, 18, 'Mayonesa', 'Mavesa', 'Mayonesa 445 g', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'media', 'Salsa común', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(188, 2, 18, 'Mostaza', 'Heinz', 'Mostaza', 'unidad', 1.50, 1.30, 1.00, 0, 0, 'baja', 'Salsa ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(189, 2, 18, 'Sal', 'Genérica', 'Sal refinada 1 kg', 'kg', 0.80, 0.70, 1.00, 0, 1, 'alta', 'Condimento básico', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(190, 2, 18, 'Salsa de tomate', 'Pampero', 'Salsa de tomate', 'unidad', 1.80, 1.60, 1.00, 0, 0, 'media', 'Salsa para comidas', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(191, 2, 19, 'Helado familiar', 'Tío Rico', 'Helado familiar', 'unidad', 4.50, 4.20, 1.00, 0, 0, 'baja', 'Postre ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(192, 2, 19, 'Nuggets de pollo', 'Genéricos', 'Nuggets congelados', 'paquete', 5.00, 4.70, 1.00, 0, 0, 'baja', 'Comida rápida', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(193, 2, 19, 'Papas fritas congeladas', 'McCain', 'Bolsa de papas congeladas', 'bolsa', 4.00, 3.80, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(194, 2, 19, 'Pulpa de fruta congelada', 'Genérica', 'Pulpa para jugos', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Para jugos', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(195, 2, 19, 'Vegetales mixtos congelados', 'Genéricos', 'Bolsa de vegetales congelados', 'bolsa', 3.00, 2.80, 1.00, 0, 0, 'media', 'Comida rápida', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(196, 2, 20, 'Bombillos LED', 'Genéricos', 'Bombillo LED para el hogar', 'unidad', 2.50, 2.30, 2.00, 0, 0, 'baja', 'Repuesto del hogar', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(197, 2, 20, 'Cinta adhesiva', 'Genérica', 'Cinta adhesiva transparente', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Uso general', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(198, 2, 20, 'Encendedor', 'Genérico', 'Encendedor doméstico', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Uso ocasional', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(199, 2, 20, 'Guantes de limpieza', 'Genéricos', 'Guantes plásticos de limpieza', 'par', 1.80, 1.60, 1.00, 0, 0, 'media', 'Limpieza del hogar', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(200, 2, 20, 'Pilas AA', 'Duracell', 'Paquete de pilas AA', 'paquete', 3.00, 2.80, 1.00, 0, 0, 'baja', 'Uso eventual', NULL, 2, 2, '2026-05-15 23:39:18', '2026-05-15 23:39:18'),
(201, 3, 1, 'Aceite vegetal', 'Mazeite', 'Aceite vegetal 1 litro', 'litro', 4.00, 3.80, 1.00, 0, 1, 'alta', 'Producto de alto consumo', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(202, 3, 1, 'Arroz blanco', 'Mary', 'Arroz blanco tipo 1 kg', 'kg', 1.40, 1.30, 2.00, 0, 1, 'alta', 'Producto de consumo frecuente', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(203, 3, 1, 'Azúcar refinada', 'Montalbán', 'Azúcar blanca 1 kg', 'kg', 1.50, 1.40, 1.00, 0, 1, 'media', 'Uso doméstico general', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(204, 3, 1, 'Harina de maíz precocida', 'P.A.N.', 'Harina de maíz blanco 1 kg', 'unidad', 1.50, 1.40, 2.00, 0, 1, 'alta', 'Producto básico para el hogar', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(205, 3, 1, 'Pasta larga', 'Capri', 'Pasta tipo spaghetti 1 kg', 'kg', 1.60, 1.50, 2.00, 0, 1, 'alta', 'Producto básico semanal', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(206, 3, 2, 'Carne de res para bistec', 'Genérica', 'Carne de res por kilo', 'kg', 10.00, 9.50, 1.00, 0, 1, 'alta', 'Proteína principal', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(207, 3, 2, 'Carne molida', 'Genérica', 'Carne molida de res por kilo', 'kg', 8.50, 8.00, 1.00, 0, 1, 'media', 'Para guisos o pasta', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(208, 3, 2, 'Chuleta de cerdo', 'Genérica', 'Chuleta de cerdo por kilo', 'kg', 6.50, 6.20, 1.00, 0, 0, 'media', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(209, 3, 2, 'Pechuga de pollo', 'Genérica', 'Pechuga de pollo por kilo', 'kg', 5.50, 5.20, 1.00, 0, 1, 'media', 'Producto proteico', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(210, 3, 2, 'Pollo entero', 'Genérico', 'Pollo entero por kilo', 'kg', 4.00, 3.80, 2.00, 0, 1, 'alta', 'Proteína frecuente', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(211, 3, 3, 'Chorizo', 'Genérico', 'Chorizo por kilo', 'kg', 5.00, 4.80, 0.50, 0, 0, 'baja', 'Para parrillas o guisos', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(212, 3, 3, 'Jamón de pierna', 'Plumrose', 'Jamón rebanado por kilo', 'kg', 7.00, 6.70, 0.50, 0, 1, 'media', 'Para desayunos y meriendas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(213, 3, 3, 'Mortadela', 'Oscar Mayer', 'Mortadela por kilo', 'kg', 4.50, 4.20, 0.50, 0, 0, 'baja', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(214, 3, 3, 'Salchichas', 'Plumrose', 'Paquete de salchichas', 'paquete', 2.80, 2.60, 1.00, 0, 0, 'media', 'Para comidas rápidas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(215, 3, 3, 'Tocineta', 'Genérica', 'Tocineta por paquete', 'paquete', 3.80, 3.50, 1.00, 0, 0, 'baja', 'Compra especial', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(216, 3, 4, 'Leche en polvo', 'La Campiña', 'Leche en polvo 1 kg', 'kg', 8.00, 7.50, 1.00, 0, 1, 'alta', 'Producto de reserva', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(217, 3, 4, 'Leche líquida', 'Los Andes', 'Leche líquida 1 litro', 'litro', 1.80, 1.70, 2.00, 0, 1, 'alta', 'Consumo diario', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(218, 3, 4, 'Margarina', 'Mavesa', 'Margarina 500 g', 'unidad', 2.20, 2.00, 1.00, 0, 1, 'media', 'Para desayunos', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(219, 3, 4, 'Queso blanco duro', 'Genérico', 'Queso blanco por kilo', 'kg', 6.00, 5.80, 1.00, 0, 1, 'alta', 'Producto frecuente', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(220, 3, 4, 'Yogurt', 'Yoka', 'Yogurt familiar', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(221, 3, 5, 'Cebolla', 'Genérica', 'Cebolla por kilo', 'kg', 1.80, 1.60, 1.00, 0, 1, 'alta', 'Aliño básico', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(222, 3, 5, 'Papa', 'Genérica', 'Papa por kilo', 'kg', 2.20, 2.00, 2.00, 0, 1, 'media', 'Producto frecuente', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(223, 3, 5, 'Pimentón', 'Genérico', 'Pimentón por kilo', 'kg', 2.80, 2.50, 0.50, 0, 0, 'media', 'Aliño para comidas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(224, 3, 5, 'Tomate', 'Genérico', 'Tomate fresco por kilo', 'kg', 2.00, 1.80, 1.00, 0, 1, 'alta', 'Verdura frecuente', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(225, 3, 5, 'Zanahoria', 'Genérica', 'Zanahoria por kilo', 'kg', 1.50, 1.30, 1.00, 0, 0, 'media', 'Para sopas y ensaladas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(226, 3, 6, 'Cambur', 'Genérico', 'Cambur por kilo', 'kg', 1.20, 1.00, 2.00, 0, 1, 'media', 'Fruta económica', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(227, 3, 6, 'Lechosa', 'Genérica', 'Lechosa por kilo', 'kg', 1.30, 1.20, 1.00, 0, 0, 'media', 'Fruta para merienda', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(228, 3, 6, 'Limón', 'Genérico', 'Limón por kilo', 'kg', 2.00, 1.80, 1.00, 0, 1, 'media', 'Para jugos y comidas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(229, 3, 6, 'Manzana roja', 'Importada', 'Manzana por kilo', 'kg', 4.50, 4.20, 1.00, 0, 0, 'baja', 'Fruta especial', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(230, 3, 6, 'Naranja', 'Genérica', 'Naranja por kilo', 'kg', 1.50, 1.30, 2.00, 0, 1, 'media', 'Para jugos', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(231, 3, 7, 'Arvejas', 'Genéricas', 'Arvejas partidas 1 kg', 'kg', 1.80, 1.60, 1.00, 0, 0, 'media', 'Para sopas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(232, 3, 7, 'Caraotas negras', 'Genéricas', 'Caraotas negras 1 kg', 'kg', 2.20, 2.00, 1.00, 0, 1, 'alta', 'Grano tradicional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(233, 3, 7, 'Frijoles rojos', 'Genéricos', 'Frijoles rojos 1 kg', 'kg', 2.30, 2.10, 1.00, 0, 0, 'media', 'Grano alternativo', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(234, 3, 7, 'Garbanzos', 'Genéricos', 'Garbanzos 1 kg', 'kg', 2.80, 2.50, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(235, 3, 7, 'Lentejas', 'Genéricas', 'Lentejas 1 kg', 'kg', 2.00, 1.80, 1.00, 0, 1, 'media', 'Grano nutritivo', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(236, 3, 8, 'Agua mineral', 'Minalba', 'Botellón o agua mineral', 'unidad', 1.20, 1.10, 2.00, 0, 1, 'media', 'Bebida básica', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(237, 3, 8, 'Café molido', 'Madrid', 'Café molido 250 g', 'unidad', 3.50, 3.20, 1.00, 0, 1, 'alta', 'Producto importante', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(238, 3, 8, 'Jugo pasteurizado', 'Frica', 'Jugo pasteurizado 1 litro', 'litro', 1.80, 1.60, 1.00, 0, 0, 'baja', 'Para meriendas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(239, 3, 8, 'Malta', 'Regional', 'Malta botella o lata', 'unidad', 1.00, 0.90, 6.00, 0, 0, 'baja', 'Bebida ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(240, 3, 8, 'Refresco 2 litros', 'Coca-Cola', 'Refresco familiar 2 litros', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(241, 3, 9, 'Galletas saladas', 'Club Social', 'Paquete de galletas saladas', 'paquete', 1.20, 1.10, 2.00, 0, 0, 'baja', 'Merienda', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(242, 3, 9, 'Pan campesino', 'Panadería', 'Pan campesino unidad', 'unidad', 1.20, 1.10, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(243, 3, 9, 'Pan canilla', 'Panadería', 'Pan canilla unidad', 'unidad', 0.50, 0.45, 4.00, 0, 1, 'media', 'Para desayunos', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(244, 3, 9, 'Pan de sándwich', 'Bimbo', 'Pan de sándwich paquete', 'paquete', 2.80, 2.60, 1.00, 0, 1, 'media', 'Para meriendas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(245, 3, 9, 'Tortillas de trigo', 'Bimbo', 'Paquete de tortillas', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Para comidas rápidas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(246, 3, 10, 'Jamón ahumado', 'Plumrose', 'Jamón ahumado por kilo', 'kg', 7.50, 7.20, 0.50, 0, 0, 'media', 'Para desayunos', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(247, 3, 10, 'Queso amarillo', 'Genérico', 'Queso amarillo por kilo', 'kg', 8.00, 7.50, 0.50, 0, 0, 'media', 'Para sándwiches', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(248, 3, 10, 'Queso paisa', 'Genérico', 'Queso paisa por kilo', 'kg', 7.00, 6.70, 0.50, 0, 0, 'media', 'Charcutería', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(249, 3, 10, 'Salami', 'Genérico', 'Salami por kilo', 'kg', 9.00, 8.50, 0.25, 0, 0, 'baja', 'Producto especial', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(250, 3, 10, 'Tocineta rebanada', 'Genérica', 'Tocineta de charcutería', 'kg', 8.50, 8.00, 0.25, 0, 0, 'baja', 'Uso ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(251, 3, 11, 'Cloro', 'Nevex', 'Cloro 1 litro', 'litro', 1.20, 1.10, 1.00, 0, 1, 'media', 'Desinfección', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(252, 3, 11, 'Desinfectante', 'Mistolin', 'Desinfectante 1 litro', 'litro', 2.00, 1.80, 1.00, 0, 0, 'media', 'Limpieza del hogar', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(253, 3, 11, 'Detergente en polvo', 'Las Llaves', 'Detergente en polvo 1 kg', 'kg', 3.00, 2.80, 1.00, 0, 1, 'alta', 'Producto esencial de limpieza', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(254, 3, 11, 'Lavaplatos líquido', 'Axion', 'Lavaplatos líquido', 'unidad', 2.20, 2.00, 1.00, 0, 1, 'alta', 'Uso diario', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(255, 3, 11, 'Suavizante', 'Downy', 'Suavizante para ropa', 'litro', 3.50, 3.20, 1.00, 0, 0, 'baja', 'Uso en lavandería', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(256, 3, 12, 'Champú', 'Head & Shoulders', 'Champú familiar', 'unidad', 4.50, 4.20, 1.00, 0, 0, 'media', 'Cuidado personal', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(257, 3, 12, 'Crema dental', 'Colgate', 'Crema dental 90 g', 'unidad', 2.00, 1.80, 1.00, 0, 1, 'alta', 'Aseo dental', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(258, 3, 12, 'Desodorante', 'Rexona', 'Desodorante en barra o aerosol', 'unidad', 3.00, 2.80, 1.00, 0, 1, 'media', 'Aseo personal', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(259, 3, 12, 'Jabón de baño', 'Protex', 'Jabón en barra', 'unidad', 0.90, 0.80, 4.00, 0, 1, 'alta', 'Aseo personal', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(260, 3, 12, 'Papel higiénico', 'Familia', 'Paquete de 4 rollos', 'paquete', 2.50, 2.30, 1.00, 0, 1, 'alta', 'Producto esencial', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(261, 3, 13, 'Compota', 'Gerber', 'Compota para bebé', 'unidad', 1.20, 1.10, 4.00, 0, 0, 'baja', 'Alimento para bebé', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(262, 3, 13, 'Fórmula infantil', 'Nan', 'Fórmula infantil lata', 'unidad', 18.00, 17.00, 1.00, 0, 0, 'alta', 'Producto costoso', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(263, 3, 13, 'Pañales talla M', 'Huggies', 'Paquete de pañales talla M', 'paquete', 9.00, 8.50, 1.00, 0, 0, 'alta', 'Producto para bebés', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(264, 3, 13, 'Talco para bebé', 'Johnson', 'Talco para bebé', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Cuidado infantil', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(265, 3, 13, 'Toallas húmedas', 'Huggies', 'Paquete de toallas húmedas', 'paquete', 3.00, 2.80, 1.00, 0, 0, 'media', 'Cuidado de bebé', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(266, 3, 14, 'Alimento para gatos', 'Cat Chow', 'Alimento para gatos 1 kg', 'bolsa', 5.00, 4.70, 1.00, 0, 0, 'media', 'Mascotas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(267, 3, 14, 'Alimento para perros', 'Dog Chow', 'Alimento para perros 2 kg', 'bolsa', 8.00, 7.50, 1.00, 0, 0, 'media', 'Mascotas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(268, 3, 14, 'Arena para gatos', 'Genérica', 'Arena sanitaria para gatos', 'bolsa', 4.00, 3.80, 1.00, 0, 0, 'media', 'Higiene de mascota', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(269, 3, 14, 'Champú para mascotas', 'Genérico', 'Champú para perros o gatos', 'unidad', 3.50, 3.20, 1.00, 0, 0, 'baja', 'Cuidado de mascotas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(270, 3, 14, 'Snacks para perros', 'Pedigree', 'Premios para perros', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Premios para mascota', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(271, 3, 15, 'Acetaminofén', 'Genérico', 'Analgésico de uso común', 'caja', 2.00, 1.80, 1.00, 0, 0, 'media', 'Botiquín del hogar', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(272, 3, 15, 'Alcohol antiséptico', 'Genérico', 'Alcohol 70%', 'unidad', 1.50, 1.30, 1.00, 0, 0, 'media', 'Primeros auxilios', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48');
INSERT INTO `products` (`id`, `household_id`, `category_id`, `name`, `brand`, `description`, `unit`, `current_price_usd`, `previous_price_usd`, `default_quantity`, `is_selected`, `is_frequent`, `priority`, `notes`, `image_url`, `created_by`, `updated_by`, `created_at`, `updated_at`) VALUES
(273, 3, 15, 'Gasas estériles', 'Genéricas', 'Gasas para curas', 'paquete', 1.80, 1.60, 1.00, 0, 0, 'baja', 'Primeros auxilios', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(274, 3, 15, 'Ibuprofeno', 'Genérico', 'Antiinflamatorio de uso común', 'caja', 2.50, 2.30, 1.00, 0, 0, 'media', 'Botiquín del hogar', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(275, 3, 15, 'Suero oral', 'Genérico', 'Sobre o frasco de suero oral', 'unidad', 1.00, 0.90, 2.00, 0, 0, 'baja', 'Botiquín básico', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(276, 3, 16, 'Bolígrafos', 'Bic', 'Paquete de bolígrafos', 'paquete', 1.20, 1.10, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(277, 3, 16, 'Cuaderno', 'Norma', 'Cuaderno escolar', 'unidad', 1.50, 1.30, 2.00, 0, 0, 'media', 'Útiles escolares', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(278, 3, 16, 'Lápices', 'Mongol', 'Caja o paquete de lápices', 'paquete', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(279, 3, 16, 'Pega blanca', 'PegaLoca', 'Pega escolar', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Útiles escolares', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(280, 3, 16, 'Resma de papel', 'Report', 'Resma carta 500 hojas', 'unidad', 5.00, 4.70, 1.00, 0, 0, 'media', 'Oficina y escuela', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(281, 3, 17, 'Bolsas de basura', 'Genéricas', 'Bolsas negras para basura', 'paquete', 2.50, 2.30, 1.00, 0, 1, 'media', 'Uso doméstico', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(282, 3, 17, 'Fósforos', 'Genéricos', 'Caja de fósforos', 'caja', 0.50, 0.45, 2.00, 0, 0, 'baja', 'Uso doméstico', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(283, 3, 17, 'Papel aluminio', 'Reynolds', 'Rollo de papel aluminio', 'unidad', 3.00, 2.80, 1.00, 0, 0, 'baja', 'Cocina', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(284, 3, 17, 'Servilletas', 'Familia', 'Paquete de servilletas', 'paquete', 1.50, 1.30, 1.00, 0, 1, 'media', 'Uso diario', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(285, 3, 17, 'Velas', 'Genéricas', 'Velas blancas', 'paquete', 1.20, 1.00, 1.00, 0, 0, 'baja', 'Emergencia', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(286, 3, 18, 'Adobo', 'La Comadre', 'Adobo completo', 'unidad', 1.20, 1.00, 1.00, 0, 1, 'media', 'Condimento frecuente', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(287, 3, 18, 'Mayonesa', 'Mavesa', 'Mayonesa 445 g', 'unidad', 2.50, 2.30, 1.00, 0, 0, 'media', 'Salsa común', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(288, 3, 18, 'Mostaza', 'Heinz', 'Mostaza', 'unidad', 1.50, 1.30, 1.00, 0, 0, 'baja', 'Salsa ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(289, 3, 18, 'Sal', 'Genérica', 'Sal refinada 1 kg', 'kg', 0.80, 0.70, 1.00, 0, 1, 'alta', 'Condimento básico', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(290, 3, 18, 'Salsa de tomate', 'Pampero', 'Salsa de tomate', 'unidad', 1.80, 1.60, 1.00, 0, 0, 'media', 'Salsa para comidas', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(291, 3, 19, 'Helado familiar', 'Tío Rico', 'Helado familiar', 'unidad', 4.50, 4.20, 1.00, 0, 0, 'baja', 'Postre ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(292, 3, 19, 'Nuggets de pollo', 'Genéricos', 'Nuggets congelados', 'paquete', 5.00, 4.70, 1.00, 0, 0, 'baja', 'Comida rápida', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(293, 3, 19, 'Papas fritas congeladas', 'McCain', 'Bolsa de papas congeladas', 'bolsa', 4.00, 3.80, 1.00, 0, 0, 'baja', 'Compra ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(294, 3, 19, 'Pulpa de fruta congelada', 'Genérica', 'Pulpa para jugos', 'paquete', 2.50, 2.30, 1.00, 0, 0, 'baja', 'Para jugos', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(295, 3, 19, 'Vegetales mixtos congelados', 'Genéricos', 'Bolsa de vegetales congelados', 'bolsa', 3.00, 2.80, 1.00, 0, 0, 'media', 'Comida rápida', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(296, 3, 20, 'Bombillos LED', 'Genéricos', 'Bombillo LED para el hogar', 'unidad', 2.50, 2.30, 2.00, 0, 0, 'baja', 'Repuesto del hogar', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(297, 3, 20, 'Cinta adhesiva', 'Genérica', 'Cinta adhesiva transparente', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Uso general', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(298, 3, 20, 'Encendedor', 'Genérico', 'Encendedor doméstico', 'unidad', 1.00, 0.90, 1.00, 0, 0, 'baja', 'Uso ocasional', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(299, 3, 20, 'Guantes de limpieza', 'Genéricos', 'Guantes plásticos de limpieza', 'par', 1.80, 1.60, 1.00, 0, 0, 'media', 'Limpieza del hogar', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48'),
(300, 3, 20, 'Pilas AA', 'Duracell', 'Paquete de pilas AA', 'paquete', 3.00, 2.80, 1.00, 0, 0, 'baja', 'Uso eventual', NULL, 3, 3, '2026-05-15 23:48:48', '2026-05-15 23:48:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `units`
--

DROP TABLE IF EXISTS `units`;
CREATE TABLE IF NOT EXISTS `units` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abbreviation` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_unit_name` (`name`),
  UNIQUE KEY `unique_unit_abbreviation` (`abbreviation`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `units`
--

INSERT INTO `units` (`id`, `name`, `abbreviation`, `created_at`) VALUES
(1, 'Unidad', 'und', '2026-05-15 14:39:05'),
(2, 'Kilogramo', 'kg', '2026-05-15 14:39:05'),
(3, 'Gramo', 'g', '2026-05-15 14:39:05'),
(4, 'Litro', 'L', '2026-05-15 14:39:05'),
(5, 'Mililitro', 'ml', '2026-05-15 14:39:05'),
(6, 'Paquete', 'paq', '2026-05-15 14:39:05'),
(7, 'Caja', 'caja', '2026-05-15 14:39:05'),
(8, 'Bolsa', 'bolsa', '2026-05-15 14:39:05'),
(9, 'Docena', 'doc', '2026-05-15 14:39:05'),
(10, 'Cartón', 'cartón', '2026-05-15 14:39:05'),
(11, 'Metro', 'm', '2026-05-15 14:39:05'),
(12, 'Otro', 'otro', '2026-05-15 14:39:05');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `full_name` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` enum('active','inactive') COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `users`
--

INSERT INTO `users` (`id`, `full_name`, `email`, `password_hash`, `status`, `created_at`, `updated_at`) VALUES
(1, 'Rafael Rosas', 'admin@comprafacil.com', '$2b$10$r1Oh3Qz2IaLRT.XU1YDKUuaor8yLPUcFy4wD5sxWf2owe1ZitwYVe', 'active', '2026-05-15 14:41:46', '2026-05-16 00:40:02'),
(2, 'Emilys', 'emilys@comprafacil.com', '$2b$10$00a9y.m.EqJEBtW.aF1sWuEYVsqyqyyFCznZKJt.5trOaBG2zvbVq', 'active', '2026-05-15 23:39:18', '2026-05-16 00:40:28'),
(3, 'Ivana', 'ivana@comprafacil.com', '$2b$10$qeU7uRNq/TiAhfoWRj/oxuAZ7kZro625lvKT802RUfkyxBzeN6TIC', 'active', '2026-05-15 23:48:48', '2026-05-15 23:48:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `weekly_purchases`
--

DROP TABLE IF EXISTS `weekly_purchases`;
CREATE TABLE IF NOT EXISTS `weekly_purchases` (
  `id` int NOT NULL AUTO_INCREMENT,
  `household_id` int NOT NULL,
  `user_id` int NOT NULL,
  `week_number` int NOT NULL,
  `year` int NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `total_usd` decimal(12,2) DEFAULT '0.00',
  `total_bcv_bs` decimal(14,2) DEFAULT '0.00',
  `total_binance_bs` decimal(14,2) DEFAULT '0.00',
  `bcv_rate` decimal(12,4) DEFAULT '0.0000',
  `binance_rate` decimal(12,4) DEFAULT '0.0000',
  `custom_rate` decimal(12,4) DEFAULT '0.0000',
  `total_items` int DEFAULT '0',
  `notes` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `idx_weekly_purchases_household` (`household_id`)
) ENGINE=MyISAM AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `weekly_purchases`
--

INSERT INTO `weekly_purchases` (`id`, `household_id`, `user_id`, `week_number`, `year`, `start_date`, `end_date`, `total_usd`, `total_bcv_bs`, `total_binance_bs`, `bcv_rate`, `binance_rate`, `custom_rate`, `total_items`, `notes`, `created_at`) VALUES
(1, 1, 1, 20, 2026, '2026-05-11', '2026-05-17', 90.40, 46556.00, 3543.68, 515.0000, 39.2000, 38.0000, 28, NULL, '2026-05-15 19:49:50'),
(5, 1, 1, 20, 2026, '2026-05-11', '2026-05-17', 115.20, 59328.00, 4515.84, 515.0000, 39.2000, 38.0000, 38, 'Compra guardada desde el Dashboard principal.', '2026-05-15 22:45:27'),
(3, 1, 1, 20, 2026, '2026-05-11', '2026-05-17', 119.90, 61748.50, 4700.08, 515.0000, 39.2000, 38.0000, 37, NULL, '2026-05-15 19:52:19'),
(4, 1, 1, 20, 2026, '2026-05-11', '2026-05-17', 96.80, 49852.00, 3794.56, 515.0000, 39.2000, 38.0000, 32, NULL, '2026-05-15 20:06:14');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `weekly_purchase_items`
--

DROP TABLE IF EXISTS `weekly_purchase_items`;
CREATE TABLE IF NOT EXISTS `weekly_purchase_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `weekly_purchase_id` int NOT NULL,
  `product_id` int DEFAULT NULL,
  `product_name` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `brand` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `category_name` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `quantity` decimal(10,2) DEFAULT '1.00',
  `unit` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `unit_price_usd` decimal(10,2) DEFAULT '0.00',
  `subtotal_usd` decimal(12,2) DEFAULT '0.00',
  `subtotal_bcv_bs` decimal(14,2) DEFAULT '0.00',
  `subtotal_binance_bs` decimal(14,2) DEFAULT '0.00',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `product_id` (`product_id`),
  KEY `idx_weekly_purchase_items_purchase` (`weekly_purchase_id`)
) ENGINE=MyISAM AUTO_INCREMENT=164 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `weekly_purchase_items`
--

INSERT INTO `weekly_purchase_items` (`id`, `weekly_purchase_id`, `product_id`, `product_name`, `brand`, `category_name`, `quantity`, `unit`, `unit_price_usd`, `subtotal_usd`, `subtotal_bcv_bs`, `subtotal_binance_bs`, `created_at`) VALUES
(1, 1, 5, 'Aceite vegetal', 'Mazeite', 'Alimentos básicos', 1.00, 'litro', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 19:49:50'),
(2, 1, 71, 'Acetaminofén', 'Genérico', 'Medicinas', 1.00, 'caja', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:49:50'),
(3, 1, 87, 'Adobo', 'La Comadre', 'Condimentos', 1.00, 'unidad', 1.20, 1.20, 618.00, 47.04, '2026-05-15 19:49:50'),
(4, 1, 36, 'Agua mineral', 'Minalba', 'Bebidas', 2.00, 'unidad', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 19:49:50'),
(5, 1, 73, 'Alcohol antiséptico', 'Genérico', 'Medicinas', 1.00, 'unidad', 1.50, 1.50, 772.50, 58.80, '2026-05-15 19:49:50'),
(6, 1, 67, 'Alimento para gatos', 'Cat Chow', 'Mascotas', 1.00, 'bolsa', 5.00, 5.00, 2575.00, 196.00, '2026-05-15 19:49:50'),
(7, 1, 2, 'Arroz blanco', 'Mary', 'Alimentos básicos', 2.00, 'kg', 1.40, 2.80, 1442.00, 109.76, '2026-05-15 19:49:50'),
(8, 1, 81, 'Bolsas de basura', 'Genéricas', 'Hogar', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 19:49:50'),
(9, 1, 39, 'Café molido', 'Madrid', 'Bebidas', 1.00, 'unidad', 3.50, 3.50, 1802.50, 137.20, '2026-05-15 19:49:50'),
(10, 1, 26, 'Cambur', 'Genérico', 'Frutas', 2.00, 'kg', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 19:49:50'),
(11, 1, 31, 'Caraotas negras', 'Genéricas', 'Granos', 1.00, 'kg', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 19:49:50'),
(12, 1, 6, 'Carne de res para bistec', 'Genérica', 'Carnes', 1.00, 'kg', 10.00, 10.00, 5150.00, 392.00, '2026-05-15 19:49:50'),
(13, 1, 22, 'Cebolla', 'Genérica', 'Verduras', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 19:49:50'),
(14, 1, 51, 'Detergente en polvo', 'Las Llaves', 'Limpieza', 1.00, 'kg', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 19:49:50'),
(15, 1, 1, 'Harina de maíz precocida', 'P.A.N.', 'Alimentos básicos', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 19:49:50'),
(16, 1, 57, 'Jabón de baño', 'Protex', 'Higiene personal', 4.00, 'unidad', 0.90, 3.60, 1854.00, 141.12, '2026-05-15 19:49:50'),
(17, 1, 52, 'Lavaplatos líquido', 'Axion', 'Limpieza', 1.00, 'unidad', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 19:49:50'),
(18, 1, 17, 'Leche líquida', 'Los Andes', 'Lácteos', 2.00, 'litro', 1.80, 3.60, 1854.00, 141.12, '2026-05-15 19:49:50'),
(19, 1, 30, 'Limón', 'Genérico', 'Frutas', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:49:50'),
(20, 1, 41, 'Pan canilla', 'Panadería', 'Panadería', 4.00, 'unidad', 0.50, 2.00, 1030.00, 78.40, '2026-05-15 19:49:50'),
(21, 1, 23, 'Papa', 'Genérica', 'Verduras', 2.00, 'kg', 2.20, 4.40, 2266.00, 172.48, '2026-05-15 19:49:50'),
(22, 1, 56, 'Papel higiénico', 'Familia', 'Higiene personal', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 19:49:50'),
(23, 1, 3, 'Pasta larga', 'Capri', 'Alimentos básicos', 2.00, 'kg', 1.60, 3.20, 1648.00, 125.44, '2026-05-15 19:49:50'),
(24, 1, 8, 'Pollo entero', 'Genérico', 'Carnes', 2.00, 'kg', 4.00, 8.00, 4120.00, 313.60, '2026-05-15 19:49:50'),
(25, 1, 16, 'Queso blanco duro', 'Genérico', 'Lácteos', 1.00, 'kg', 6.00, 6.00, 3090.00, 235.20, '2026-05-15 19:49:50'),
(26, 1, 86, 'Sal', 'Genérica', 'Condimentos', 1.00, 'kg', 0.80, 0.80, 412.00, 31.36, '2026-05-15 19:49:50'),
(27, 1, 13, 'Salchichas', 'Plumrose', 'Embutidos', 1.00, 'paquete', 2.80, 2.80, 1442.00, 109.76, '2026-05-15 19:49:50'),
(28, 1, 21, 'Tomate', 'Genérico', 'Verduras', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:49:50'),
(29, 2, 5, 'Aceite vegetal', 'Mazeite', 'Alimentos básicos', 1.00, 'litro', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 19:51:56'),
(30, 2, 71, 'Acetaminofén', 'Genérico', 'Medicinas', 1.00, 'caja', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:51:56'),
(31, 2, 87, 'Adobo', 'La Comadre', 'Condimentos', 1.00, 'unidad', 1.20, 1.20, 618.00, 47.04, '2026-05-15 19:51:56'),
(32, 2, 36, 'Agua mineral', 'Minalba', 'Bebidas', 2.00, 'unidad', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 19:51:56'),
(33, 2, 73, 'Alcohol antiséptico', 'Genérico', 'Medicinas', 1.00, 'unidad', 1.50, 1.50, 772.50, 58.80, '2026-05-15 19:51:56'),
(34, 2, 67, 'Alimento para gatos', 'Cat Chow', 'Mascotas', 1.00, 'bolsa', 5.00, 5.00, 2575.00, 196.00, '2026-05-15 19:51:56'),
(35, 2, 2, 'Arroz blanco', 'Mary', 'Alimentos básicos', 2.00, 'kg', 1.40, 2.80, 1442.00, 109.76, '2026-05-15 19:51:56'),
(36, 2, 81, 'Bolsas de basura', 'Genéricas', 'Hogar', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 19:51:56'),
(37, 2, 39, 'Café molido', 'Madrid', 'Bebidas', 1.00, 'unidad', 3.50, 3.50, 1802.50, 137.20, '2026-05-15 19:51:56'),
(38, 2, 26, 'Cambur', 'Genérico', 'Frutas', 2.00, 'kg', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 19:51:56'),
(39, 2, 31, 'Caraotas negras', 'Genéricas', 'Granos', 1.00, 'kg', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 19:51:56'),
(40, 2, 6, 'Carne de res para bistec', 'Genérica', 'Carnes', 1.00, 'kg', 10.00, 10.00, 5150.00, 392.00, '2026-05-15 19:51:56'),
(41, 2, 22, 'Cebolla', 'Genérica', 'Verduras', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 19:51:56'),
(42, 2, 51, 'Detergente en polvo', 'Las Llaves', 'Limpieza', 1.00, 'kg', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 19:51:56'),
(43, 2, 1, 'Harina de maíz precocida', 'P.A.N.', 'Alimentos básicos', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 19:51:56'),
(44, 2, 57, 'Jabón de baño', 'Protex', 'Higiene personal', 4.00, 'unidad', 0.90, 3.60, 1854.00, 141.12, '2026-05-15 19:51:56'),
(45, 2, 52, 'Lavaplatos líquido', 'Axion', 'Limpieza', 1.00, 'unidad', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 19:51:56'),
(46, 2, 17, 'Leche líquida', 'Los Andes', 'Lácteos', 2.00, 'litro', 1.80, 3.60, 1854.00, 141.12, '2026-05-15 19:51:56'),
(47, 2, 30, 'Limón', 'Genérico', 'Frutas', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:51:56'),
(48, 2, 41, 'Pan canilla', 'Panadería', 'Panadería', 4.00, 'unidad', 0.50, 2.00, 1030.00, 78.40, '2026-05-15 19:51:56'),
(49, 2, 23, 'Papa', 'Genérica', 'Verduras', 2.00, 'kg', 2.20, 4.40, 2266.00, 172.48, '2026-05-15 19:51:56'),
(50, 2, 56, 'Papel higiénico', 'Familia', 'Higiene personal', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 19:51:56'),
(51, 2, 3, 'Pasta larga', 'Capri', 'Alimentos básicos', 2.00, 'kg', 1.60, 3.20, 1648.00, 125.44, '2026-05-15 19:51:56'),
(52, 2, 8, 'Pollo entero', 'Genérico', 'Carnes', 2.00, 'kg', 4.00, 8.00, 4120.00, 313.60, '2026-05-15 19:51:56'),
(53, 2, 16, 'Queso blanco duro', 'Genérico', 'Lácteos', 1.00, 'kg', 6.00, 6.00, 3090.00, 235.20, '2026-05-15 19:51:56'),
(54, 2, 86, 'Sal', 'Genérica', 'Condimentos', 1.00, 'kg', 0.80, 0.80, 412.00, 31.36, '2026-05-15 19:51:56'),
(55, 2, 13, 'Salchichas', 'Plumrose', 'Embutidos', 1.00, 'paquete', 2.80, 2.80, 1442.00, 109.76, '2026-05-15 19:51:56'),
(56, 2, 21, 'Tomate', 'Genérico', 'Verduras', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:51:56'),
(57, 3, 5, 'Aceite vegetal', 'Mazeite', 'Alimentos básicos', 1.00, 'litro', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 19:52:19'),
(58, 3, 71, 'Acetaminofén', 'Genérico', 'Medicinas', 1.00, 'caja', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:52:19'),
(59, 3, 87, 'Adobo', 'La Comadre', 'Condimentos', 1.00, 'unidad', 1.20, 1.20, 618.00, 47.04, '2026-05-15 19:52:19'),
(60, 3, 36, 'Agua mineral', 'Minalba', 'Bebidas', 2.00, 'unidad', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 19:52:19'),
(61, 3, 73, 'Alcohol antiséptico', 'Genérico', 'Medicinas', 1.00, 'unidad', 1.50, 1.50, 772.50, 58.80, '2026-05-15 19:52:19'),
(62, 3, 67, 'Alimento para gatos', 'Cat Chow', 'Mascotas', 1.00, 'bolsa', 5.00, 5.00, 2575.00, 196.00, '2026-05-15 19:52:19'),
(63, 3, 66, 'Alimento para perros', 'Dog Chow', 'Mascotas', 1.00, 'bolsa', 8.00, 8.00, 4120.00, 313.60, '2026-05-15 19:52:19'),
(64, 3, 68, 'Arena para gatos', 'Genérica', 'Mascotas', 1.00, 'bolsa', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 19:52:19'),
(65, 3, 2, 'Arroz blanco', 'Mary', 'Alimentos básicos', 2.00, 'kg', 1.40, 2.80, 1442.00, 109.76, '2026-05-15 19:52:19'),
(66, 3, 33, 'Arvejas', 'Genéricas', 'Granos', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 19:52:19'),
(67, 3, 4, 'Azúcar refinada', 'Montalbán', 'Alimentos básicos', 1.00, 'kg', 1.50, 1.50, 772.50, 58.80, '2026-05-15 19:52:19'),
(68, 3, 78, 'Bolígrafos', 'Bic', 'Escolar', 1.00, 'paquete', 1.20, 1.20, 618.00, 47.04, '2026-05-15 19:52:19'),
(69, 3, 81, 'Bolsas de basura', 'Genéricas', 'Hogar', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 19:52:19'),
(70, 3, 96, 'Bombillos LED', 'Genéricos', 'Otros', 2.00, 'unidad', 2.50, 5.00, 2575.00, 196.00, '2026-05-15 19:52:19'),
(71, 3, 39, 'Café molido', 'Madrid', 'Bebidas', 1.00, 'unidad', 3.50, 3.50, 1802.50, 137.20, '2026-05-15 19:52:19'),
(72, 3, 26, 'Cambur', 'Genérico', 'Frutas', 2.00, 'kg', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 19:52:19'),
(73, 3, 31, 'Caraotas negras', 'Genéricas', 'Granos', 1.00, 'kg', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 19:52:19'),
(74, 3, 6, 'Carne de res para bistec', 'Genérica', 'Carnes', 1.00, 'kg', 10.00, 10.00, 5150.00, 392.00, '2026-05-15 19:52:19'),
(75, 3, 22, 'Cebolla', 'Genérica', 'Verduras', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 19:52:19'),
(76, 3, 76, 'Cuaderno', 'Norma', 'Escolar', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 19:52:19'),
(77, 3, 54, 'Desinfectante', 'Mistolin', 'Limpieza', 1.00, 'litro', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:52:19'),
(78, 3, 60, 'Desodorante', 'Rexona', 'Higiene personal', 1.00, 'unidad', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 19:52:19'),
(79, 3, 51, 'Detergente en polvo', 'Las Llaves', 'Limpieza', 1.00, 'kg', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 19:52:19'),
(80, 3, 1, 'Harina de maíz precocida', 'P.A.N.', 'Alimentos básicos', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 19:52:19'),
(81, 3, 57, 'Jabón de baño', 'Protex', 'Higiene personal', 4.00, 'unidad', 0.90, 3.60, 1854.00, 141.12, '2026-05-15 19:52:19'),
(82, 3, 52, 'Lavaplatos líquido', 'Axion', 'Limpieza', 1.00, 'unidad', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 19:52:19'),
(83, 3, 17, 'Leche líquida', 'Los Andes', 'Lácteos', 2.00, 'litro', 1.80, 3.60, 1854.00, 141.12, '2026-05-15 19:52:19'),
(84, 3, 30, 'Limón', 'Genérico', 'Frutas', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:52:19'),
(85, 3, 41, 'Pan canilla', 'Panadería', 'Panadería', 4.00, 'unidad', 0.50, 2.00, 1030.00, 78.40, '2026-05-15 19:52:19'),
(86, 3, 23, 'Papa', 'Genérica', 'Verduras', 2.00, 'kg', 2.20, 4.40, 2266.00, 172.48, '2026-05-15 19:52:19'),
(87, 3, 56, 'Papel higiénico', 'Familia', 'Higiene personal', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 19:52:19'),
(88, 3, 3, 'Pasta larga', 'Capri', 'Alimentos básicos', 2.00, 'kg', 1.60, 3.20, 1648.00, 125.44, '2026-05-15 19:52:19'),
(89, 3, 8, 'Pollo entero', 'Genérico', 'Carnes', 2.00, 'kg', 4.00, 8.00, 4120.00, 313.60, '2026-05-15 19:52:19'),
(90, 3, 16, 'Queso blanco duro', 'Genérico', 'Lácteos', 1.00, 'kg', 6.00, 6.00, 3090.00, 235.20, '2026-05-15 19:52:19'),
(91, 3, 86, 'Sal', 'Genérica', 'Condimentos', 1.00, 'kg', 0.80, 0.80, 412.00, 31.36, '2026-05-15 19:52:19'),
(92, 3, 13, 'Salchichas', 'Plumrose', 'Embutidos', 1.00, 'paquete', 2.80, 2.80, 1442.00, 109.76, '2026-05-15 19:52:19'),
(93, 3, 21, 'Tomate', 'Genérico', 'Verduras', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 19:52:19'),
(94, 4, 5, 'Aceite vegetal', 'Mazeite', 'Alimentos básicos', 1.00, 'litro', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 20:06:14'),
(95, 4, 71, 'Acetaminofén', 'Genérico', 'Medicinas', 1.00, 'caja', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 20:06:14'),
(96, 4, 87, 'Adobo', 'La Comadre', 'Condimentos', 1.00, 'unidad', 1.20, 1.20, 618.00, 47.04, '2026-05-15 20:06:14'),
(97, 4, 36, 'Agua mineral', 'Minalba', 'Bebidas', 2.00, 'unidad', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 20:06:14'),
(98, 4, 73, 'Alcohol antiséptico', 'Genérico', 'Medicinas', 1.00, 'unidad', 1.50, 1.50, 772.50, 58.80, '2026-05-15 20:06:14'),
(99, 4, 67, 'Alimento para gatos', 'Cat Chow', 'Mascotas', 1.00, 'bolsa', 5.00, 5.00, 2575.00, 196.00, '2026-05-15 20:06:14'),
(100, 4, 66, 'Alimento para perros', 'Dog Chow', 'Mascotas', 1.00, 'bolsa', 8.00, 8.00, 4120.00, 313.60, '2026-05-15 20:06:14'),
(101, 4, 68, 'Arena para gatos', 'Genérica', 'Mascotas', 1.00, 'bolsa', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 20:06:14'),
(102, 4, 2, 'Arroz blanco', 'Mary', 'Alimentos básicos', 2.00, 'kg', 1.40, 2.80, 1442.00, 109.76, '2026-05-15 20:06:14'),
(103, 4, 33, 'Arvejas', 'Genéricas', 'Granos', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 20:06:14'),
(104, 4, 4, 'Azúcar refinada', 'Montalbán', 'Alimentos básicos', 1.00, 'kg', 1.50, 1.50, 772.50, 58.80, '2026-05-15 20:06:14'),
(105, 4, 78, 'Bolígrafos', 'Bic', 'Escolar', 1.00, 'paquete', 1.20, 1.20, 618.00, 47.04, '2026-05-15 20:06:14'),
(106, 4, 81, 'Bolsas de basura', 'Genéricas', 'Hogar', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 20:06:14'),
(107, 4, 22, 'Cebolla', 'Genérica', 'Verduras', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 20:06:14'),
(108, 4, 76, 'Cuaderno', 'Norma', 'Escolar', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 20:06:14'),
(109, 4, 54, 'Desinfectante', 'Mistolin', 'Limpieza', 1.00, 'litro', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 20:06:14'),
(110, 4, 60, 'Desodorante', 'Rexona', 'Higiene personal', 1.00, 'unidad', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 20:06:14'),
(111, 4, 51, 'Detergente en polvo', 'Las Llaves', 'Limpieza', 1.00, 'kg', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 20:06:14'),
(112, 4, 1, 'Harina de maíz precocida', 'P.A.N.', 'Alimentos básicos', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 20:06:14'),
(113, 4, 57, 'Jabón de baño', 'Protex', 'Higiene personal', 4.00, 'unidad', 0.90, 3.60, 1854.00, 141.12, '2026-05-15 20:06:14'),
(114, 4, 52, 'Lavaplatos líquido', 'Axion', 'Limpieza', 1.00, 'unidad', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 20:06:14'),
(115, 4, 17, 'Leche líquida', 'Los Andes', 'Lácteos', 2.00, 'litro', 1.80, 3.60, 1854.00, 141.12, '2026-05-15 20:06:14'),
(116, 4, 30, 'Limón', 'Genérico', 'Frutas', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 20:06:14'),
(117, 4, 41, 'Pan canilla', 'Panadería', 'Panadería', 4.00, 'unidad', 0.50, 2.00, 1030.00, 78.40, '2026-05-15 20:06:14'),
(118, 4, 23, 'Papa', 'Genérica', 'Verduras', 2.00, 'kg', 2.20, 4.40, 2266.00, 172.48, '2026-05-15 20:06:14'),
(119, 4, 56, 'Papel higiénico', 'Familia', 'Higiene personal', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 20:06:14'),
(120, 4, 3, 'Pasta larga', 'Capri', 'Alimentos básicos', 2.00, 'kg', 1.60, 3.20, 1648.00, 125.44, '2026-05-15 20:06:14'),
(121, 4, 8, 'Pollo entero', 'Genérico', 'Carnes', 2.00, 'kg', 4.00, 8.00, 4120.00, 313.60, '2026-05-15 20:06:14'),
(122, 4, 16, 'Queso blanco duro', 'Genérico', 'Lácteos', 1.00, 'kg', 6.00, 6.00, 3090.00, 235.20, '2026-05-15 20:06:14'),
(123, 4, 86, 'Sal', 'Genérica', 'Condimentos', 1.00, 'kg', 0.80, 0.80, 412.00, 31.36, '2026-05-15 20:06:14'),
(124, 4, 13, 'Salchichas', 'Plumrose', 'Embutidos', 1.00, 'paquete', 2.80, 2.80, 1442.00, 109.76, '2026-05-15 20:06:14'),
(125, 4, 21, 'Tomate', 'Genérico', 'Verduras', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 20:06:14'),
(126, 5, 5, 'Aceite vegetal', 'Mazeite', 'Alimentos básicos', 1.00, 'litro', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 22:45:27'),
(127, 5, 71, 'Acetaminofén', 'Genérico', 'Medicinas', 1.00, 'caja', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 22:45:27'),
(128, 5, 87, 'Adobo', 'La Comadre', 'Condimentos', 1.00, 'unidad', 1.20, 1.20, 618.00, 47.04, '2026-05-15 22:45:27'),
(129, 5, 36, 'Agua mineral', 'Minalba', 'Bebidas', 2.00, 'unidad', 1.20, 2.40, 1236.00, 94.08, '2026-05-15 22:45:27'),
(130, 5, 73, 'Alcohol antiséptico', 'Genérico', 'Medicinas', 1.00, 'unidad', 1.50, 1.50, 772.50, 58.80, '2026-05-15 22:45:27'),
(131, 5, 67, 'Alimento para gatos', 'Cat Chow', 'Mascotas', 1.00, 'bolsa', 5.00, 5.00, 2575.00, 196.00, '2026-05-15 22:45:27'),
(132, 5, 66, 'Alimento para perros', 'Dog Chow', 'Mascotas', 1.00, 'bolsa', 8.00, 8.00, 4120.00, 313.60, '2026-05-15 22:45:27'),
(133, 5, 68, 'Arena para gatos', 'Genérica', 'Mascotas', 1.00, 'bolsa', 4.00, 4.00, 2060.00, 156.80, '2026-05-15 22:45:27'),
(134, 5, 2, 'Arroz blanco', 'Mary', 'Alimentos básicos', 2.00, 'kg', 1.40, 2.80, 1442.00, 109.76, '2026-05-15 22:45:27'),
(135, 5, 33, 'Arvejas', 'Genéricas', 'Granos', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 22:45:27'),
(136, 5, 4, 'Azúcar refinada', 'Montalbán', 'Alimentos básicos', 1.00, 'kg', 1.50, 1.50, 772.50, 58.80, '2026-05-15 22:45:27'),
(137, 5, 78, 'Bolígrafos', 'Bic', 'Escolar', 1.00, 'paquete', 1.20, 1.20, 618.00, 47.04, '2026-05-15 22:45:27'),
(138, 5, 81, 'Bolsas de basura', 'Genéricas', 'Hogar', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 22:45:27'),
(139, 5, 22, 'Cebolla', 'Genérica', 'Verduras', 1.00, 'kg', 1.80, 1.80, 927.00, 70.56, '2026-05-15 22:45:27'),
(140, 5, 59, 'Champú', 'Head & Shoulders', 'Higiene personal', 1.00, 'unidad', 4.50, 4.50, 2317.50, 176.40, '2026-05-15 22:45:27'),
(141, 5, 10, 'Chuleta de cerdo', 'Genérica', 'Carnes', 1.00, 'kg', 6.50, 6.50, 3347.50, 254.80, '2026-05-15 22:45:27'),
(142, 5, 58, 'Crema dental', 'Colgate', 'Higiene personal', 1.00, 'unidad', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 22:45:27'),
(143, 5, 76, 'Cuaderno', 'Norma', 'Escolar', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 22:45:27'),
(144, 5, 54, 'Desinfectante', 'Mistolin', 'Limpieza', 1.00, 'litro', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 22:45:27'),
(145, 5, 60, 'Desodorante', 'Rexona', 'Higiene personal', 1.00, 'unidad', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 22:45:27'),
(146, 5, 51, 'Detergente en polvo', 'Las Llaves', 'Limpieza', 1.00, 'kg', 3.00, 3.00, 1545.00, 117.60, '2026-05-15 22:45:27'),
(147, 5, 1, 'Harina de maíz precocida', 'P.A.N.', 'Alimentos básicos', 2.00, 'unidad', 1.50, 3.00, 1545.00, 117.60, '2026-05-15 22:45:27'),
(148, 5, 57, 'Jabón de baño', 'Protex', 'Higiene personal', 4.00, 'unidad', 0.90, 3.60, 1854.00, 141.12, '2026-05-15 22:45:27'),
(149, 5, 52, 'Lavaplatos líquido', 'Axion', 'Limpieza', 1.00, 'unidad', 2.20, 2.20, 1133.00, 86.24, '2026-05-15 22:45:27'),
(150, 5, 17, 'Leche líquida', 'Los Andes', 'Lácteos', 2.00, 'litro', 1.80, 3.60, 1854.00, 141.12, '2026-05-15 22:45:27'),
(151, 5, 30, 'Limón', 'Genérico', 'Frutas', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 22:45:27'),
(152, 5, 41, 'Pan canilla', 'Panadería', 'Panadería', 4.00, 'unidad', 0.50, 2.00, 1030.00, 78.40, '2026-05-15 22:45:27'),
(153, 5, 23, 'Papa', 'Genérica', 'Verduras', 2.00, 'kg', 2.20, 4.40, 2266.00, 172.48, '2026-05-15 22:45:27'),
(154, 5, 56, 'Papel higiénico', 'Familia', 'Higiene personal', 1.00, 'paquete', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 22:45:27'),
(155, 5, 3, 'Pasta larga', 'Capri', 'Alimentos básicos', 2.00, 'kg', 1.60, 3.20, 1648.00, 125.44, '2026-05-15 22:45:27'),
(156, 5, 25, 'Pimentón', 'Genérico', 'Verduras', 0.50, 'kg', 2.80, 1.40, 721.00, 54.88, '2026-05-15 22:45:27'),
(157, 5, 8, 'Pollo entero', 'Genérico', 'Carnes', 2.00, 'kg', 4.00, 8.00, 4120.00, 313.60, '2026-05-15 22:45:27'),
(158, 5, 16, 'Queso blanco duro', 'Genérico', 'Lácteos', 1.00, 'kg', 6.00, 6.00, 3090.00, 235.20, '2026-05-15 22:45:27'),
(159, 5, 37, 'Refresco 2 litros', 'Coca-Cola', 'Bebidas', 1.00, 'unidad', 2.50, 2.50, 1287.50, 98.00, '2026-05-15 22:45:27'),
(160, 5, 86, 'Sal', 'Genérica', 'Condimentos', 1.00, 'kg', 0.80, 0.80, 412.00, 31.36, '2026-05-15 22:45:27'),
(161, 5, 13, 'Salchichas', 'Plumrose', 'Embutidos', 1.00, 'paquete', 2.80, 2.80, 1442.00, 109.76, '2026-05-15 22:45:27'),
(162, 5, 21, 'Tomate', 'Genérico', 'Verduras', 1.00, 'kg', 2.00, 2.00, 1030.00, 78.40, '2026-05-15 22:45:27'),
(163, 5, 24, 'Zanahoria', 'Genérica', 'Verduras', 1.00, 'kg', 1.50, 1.50, 772.50, 58.80, '2026-05-15 22:45:27');

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `activity_logs`
--
ALTER TABLE `activity_logs`
  ADD CONSTRAINT `fk_activity_logs_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_activity_logs_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `alerts`
--
ALTER TABLE `alerts`
  ADD CONSTRAINT `fk_alerts_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `categories`
--
ALTER TABLE `categories`
  ADD CONSTRAINT `fk_categories_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `exchange_rates`
--
ALTER TABLE `exchange_rates`
  ADD CONSTRAINT `fk_exchange_rates_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `households`
--
ALTER TABLE `households`
  ADD CONSTRAINT `fk_households_owner_user` FOREIGN KEY (`owner_user_id`) REFERENCES `users` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

--
-- Filtros para la tabla `household_members`
--
ALTER TABLE `household_members`
  ADD CONSTRAINT `fk_household_members_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_household_members_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `price_history`
--
ALTER TABLE `price_history`
  ADD CONSTRAINT `fk_price_history_changed_by` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_price_history_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_price_history_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `products`
--
ALTER TABLE `products`
  ADD CONSTRAINT `fk_products_category` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_products_created_by` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_products_household` FOREIGN KEY (`household_id`) REFERENCES `households` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_products_updated_by` FOREIGN KEY (`updated_by`) REFERENCES `users` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
