-- --------------------------------------------------------
-- Host:                         127.0.0.1
-- Server version:               11.8.10-MariaDB - MariaDB Server
-- Server OS:                    Win64
-- HeidiSQL Version:             12.21.0.7344
-- --------------------------------------------------------

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET NAMES utf8 */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;


-- Dumping database structure for club_lectura_db
CREATE DATABASE IF NOT EXISTS `club_lectura_db` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */;
USE `club_lectura_db`;

-- Dumping structure for table club_lectura_db.clubes
CREATE TABLE IF NOT EXISTS `clubes` (
  `id_club` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `normas` text DEFAULT NULL,
  `genero` varchar(80) NOT NULL,
  `privacidad` enum('publico','privado') DEFAULT 'publico',
  `google_books_id` varchar(100) DEFAULT NULL,
  `libro_titulo` varchar(200) NOT NULL,
  `libro_autor` varchar(150) DEFAULT NULL,
  `libro_portada` varchar(500) DEFAULT NULL,
  `libro_sinopsis` text DEFAULT NULL,
  `id_creador` int(11) NOT NULL,
  `fecha_creacion` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_club`),
  KEY `id_creador` (`id_creador`),
  CONSTRAINT `clubes_ibfk_1` FOREIGN KEY (`id_creador`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data exporting was unselected.

-- Dumping structure for table club_lectura_db.eventos_hitos
CREATE TABLE IF NOT EXISTS `eventos_hitos` (
  `id_hito` int(11) NOT NULL AUTO_INCREMENT,
  `id_club` int(11) NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `fecha_limite` date NOT NULL,
  `fecha_creacion` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_hito`),
  KEY `id_club` (`id_club`),
  CONSTRAINT `eventos_hitos_ibfk_1` FOREIGN KEY (`id_club`) REFERENCES `clubes` (`id_club`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data exporting was unselected.

-- Dumping structure for table club_lectura_db.mensajes_foro
CREATE TABLE IF NOT EXISTS `mensajes_foro` (
  `id_mensaje` int(11) NOT NULL AUTO_INCREMENT,
  `id_club` int(11) NOT NULL,
  `id_usuario` int(11) NOT NULL,
  `contenido` text NOT NULL,
  `es_importante` tinyint(1) DEFAULT 0,
  `fecha_publicacion` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_mensaje`),
  KEY `id_club` (`id_club`),
  KEY `id_usuario` (`id_usuario`),
  CONSTRAINT `mensajes_foro_ibfk_1` FOREIGN KEY (`id_club`) REFERENCES `clubes` (`id_club`) ON DELETE CASCADE,
  CONSTRAINT `mensajes_foro_ibfk_2` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data exporting was unselected.

-- Dumping structure for table club_lectura_db.usuarios
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_usuario` int(11) NOT NULL AUTO_INCREMENT,
  `nombre` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `rol` enum('lector','coordinador','admin') DEFAULT 'lector',
  `biografia` text DEFAULT NULL,
  `avatar_url` varchar(255) DEFAULT NULL,
  `activo` tinyint(1) DEFAULT 1,
  `fecha_registro` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_usuario`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data exporting was unselected.

-- Dumping structure for table club_lectura_db.usuarios_clubes
CREATE TABLE IF NOT EXISTS `usuarios_clubes` (
  `id_usuario` int(11) NOT NULL,
  `id_club` int(11) NOT NULL,
  `rol_en_club` enum('miembro','coordinador') DEFAULT 'miembro',
  `estado` enum('activo','pendiente') DEFAULT 'activo',
  `fecha_union` timestamp NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id_usuario`,`id_club`),
  KEY `id_club` (`id_club`),
  CONSTRAINT `usuarios_clubes_ibfk_1` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios` (`id_usuario`) ON DELETE CASCADE,
  CONSTRAINT `usuarios_clubes_ibfk_2` FOREIGN KEY (`id_club`) REFERENCES `clubes` (`id_club`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Data exporting was unselected.

/*!40103 SET TIME_ZONE=IFNULL(@OLD_TIME_ZONE, 'system') */;
/*!40101 SET SQL_MODE=IFNULL(@OLD_SQL_MODE, '') */;
/*!40014 SET FOREIGN_KEY_CHECKS=IFNULL(@OLD_FOREIGN_KEY_CHECKS, 1) */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40111 SET SQL_NOTES=IFNULL(@OLD_SQL_NOTES, 1) */;
