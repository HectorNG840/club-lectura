const pool = require('../config/db');

const getMensajesGlobales = async (req, res) => {
  const { sala } = req.query;

  try {
    let query = `
      SELECT m.id_mensaje, m.sala, m.titulo, m.contenido, m.fecha_creacion,
             m.id_usuario, u.nombre AS autor_nombre, u.avatar_url AS autor_avatar
      FROM mensajes_globales m
      JOIN usuarios u ON m.id_usuario = u.id_usuario
    `;
    const params = [];

    if (sala) {
      query += ' WHERE m.sala = ?';
      params.push(sala);
    }

    query += ' ORDER BY m.fecha_creacion DESC LIMIT 50';

    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (error) {
    console.error('Error en getMensajesGlobales:', error);
    return res.status(500).json({ message: 'Error al cargar los foros globales.' });
  }
};

const crearMensajeGlobal = async (req, res) => {
  const { sala, titulo, contenido } = req.body;
  const idUsuario = req.usuario.id_usuario;

  if (!contenido?.trim()) {
    return res.status(400).json({ message: 'El mensaje no puede estar vacío.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO mensajes_globales (id_usuario, sala, titulo, contenido) VALUES (?, ?, ?, ?)',
      [idUsuario, sala || 'General', titulo?.trim() || null, contenido.trim()]
    );

    const [rows] = await pool.query(
      `SELECT m.id_mensaje, m.sala, m.titulo, m.contenido, m.fecha_creacion,
              m.id_usuario, u.nombre AS autor_nombre, u.avatar_url AS autor_avatar
       FROM mensajes_globales m
       JOIN usuarios u ON m.id_usuario = u.id_usuario
       WHERE m.id_mensaje = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error en crearMensajeGlobal:', error);
    return res.status(500).json({ message: 'Error al publicar el mensaje.' });
  }
};

const eliminarMensajeGlobal = async (req, res) => {
  const { id } = req.params;
  const idUsuario = req.usuario.id_usuario;
  const esAdmin = req.usuario.rol === 'admin';

  try {
    const [rows] = await pool.query(
      'SELECT id_usuario FROM mensajes_globales WHERE id_mensaje = ?',
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Mensaje no encontrado.' });
    }

    if (rows[0].id_usuario !== idUsuario && !esAdmin) {
      return res.status(403).json({ message: 'No tienes permiso para borrar este mensaje.' });
    }

    await pool.query('DELETE FROM mensajes_globales WHERE id_mensaje = ?', [id]);
    return res.json({ message: 'Mensaje eliminado.' });
  } catch (error) {
    console.error('Error en eliminarMensajeGlobal:', error);
    return res.status(500).json({ message: 'Error al eliminar el mensaje.' });
  }
};

module.exports = {
  getMensajesGlobales,
  crearMensajeGlobal,
  eliminarMensajeGlobal
};
