const pool = require('../config/db'); // Ajusta si tu archivo de conexión tiene otra ruta

const getHitos = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id_hito, titulo, descripcion,
              DATE_FORMAT(fecha_limite, "%Y-%m-%d") AS fecha_objetivo
       FROM eventos_hitos
       WHERE id_club = ?
       ORDER BY fecha_limite ASC`,
      [req.params.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener hitos:', error);
    return res.status(500).json({ message: 'Error al obtener los hitos' });
  }
};

const createHito = async (req, res) => {
  const { titulo, descripcion = '', fecha_objetivo } = req.body;
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;

  if (!titulo?.trim() || !fecha_objetivo) {
    return res.status(400).json({ message: 'Título y fecha límite son obligatorios.' });
  }

  try {
    const [clubes] = await pool.query('SELECT id_creador FROM clubes WHERE id_club = ?', [idClub]);
    if (clubes.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }
    if (clubes[0].id_creador !== idUsuario) {
      return res.status(403).json({ message: 'Solo el coordinador puede añadir hitos.' });
    }

    const [result] = await pool.query(
      'INSERT INTO eventos_hitos (id_club, titulo, descripcion, fecha_limite) VALUES (?, ?, ?, ?)',
      [idClub, titulo.trim(), descripcion.trim(), fecha_objetivo]
    );

    return res.status(201).json({
      id_hito: result.insertId,
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      fecha_objetivo
    });
  } catch (error) {
    console.error('Error al crear hito:', error);
    return res.status(500).json({ message: 'Error al guardar el hito' });
  }
};

const getMensajes = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.id_mensaje, m.contenido, m.es_importante,
              DATE_FORMAT(m.fecha_publicacion, "%d/%m/%Y %H:%i") AS fecha,
              u.nombre AS autor
       FROM mensajes_foro m
       JOIN usuarios u ON m.id_usuario = u.id_usuario
       WHERE m.id_club = ?
       ORDER BY m.fecha_publicacion DESC`,
      [req.params.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener mensajes:', error);
    return res.status(500).json({ message: 'Error al obtener el foro' });
  }
};

const createMensaje = async (req, res) => {
  const { contenido, es_importante = 0 } = req.body;
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;

  if (!contenido?.trim()) {
    return res.status(400).json({ message: 'El mensaje no puede estar vacío.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO mensajes_foro (id_club, id_usuario, contenido, es_importante) VALUES (?, ?, ?, ?)',
      [idClub, idUsuario, contenido.trim(), es_importante ? 1 : 0]
    );

    const [rows] = await pool.query(
      `SELECT m.id_mensaje, m.contenido, m.es_importante,
              DATE_FORMAT(m.fecha_publicacion, "%d/%m/%Y %H:%i") AS fecha,
              u.nombre AS autor
       FROM mensajes_foro m
       JOIN usuarios u ON m.id_usuario = u.id_usuario
       WHERE m.id_mensaje = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al publicar mensaje:', error);
    return res.status(500).json({ message: 'Error al publicar el mensaje' });
  }
};

module.exports = { getHitos, createHito, getMensajes, createMensaje };