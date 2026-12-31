const pool = require('../config/db');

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
    const [clubes] = await pool.query('SELECT id_creador FROM Clubes WHERE id_club = ?', [idClub]);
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

const updateHito = async (req, res) => {
  const { id: idClub, idHito } = req.params;
  const { titulo, descripcion = '', fecha_objetivo } = req.body;
  const idUsuario = req.usuario.id_usuario;

  if (!titulo?.trim() || !fecha_objetivo) {
    return res.status(400).json({ message: 'Título y fecha límite son obligatorios.' });
  }

  try {
    const [clubes] = await pool.query('SELECT id_creador FROM Clubes WHERE id_club = ?', [idClub]);
    if (clubes.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }
    if (clubes[0].id_creador !== idUsuario) {
      return res.status(403).json({ message: 'Solo el coordinador puede editar hitos.' });
    }

    const [result] = await pool.query(
      `UPDATE eventos_hitos
       SET titulo = ?, descripcion = ?, fecha_limite = ?
       WHERE id_hito = ? AND id_club = ?`,
      [titulo.trim(), descripcion.trim(), fecha_objetivo, idHito, idClub]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hito no encontrado.' });
    }

    return res.json({
      id_hito: Number(idHito),
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      fecha_objetivo
    });
  } catch (error) {
    console.error('Error al actualizar hito:', error);
    return res.status(500).json({ message: 'Error al actualizar el hito.' });
  }
};

const deleteHito = async (req, res) => {
  const { id: idClub, idHito } = req.params;
  const idUsuario = req.usuario.id_usuario;

  try {
    const [clubes] = await pool.query('SELECT id_creador FROM Clubes WHERE id_club = ?', [idClub]);
    if (clubes.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }
    if (clubes[0].id_creador !== idUsuario) {
      return res.status(403).json({ message: 'Solo el coordinador puede eliminar hitos.' });
    }

    const [result] = await pool.query(
      'DELETE FROM eventos_hitos WHERE id_hito = ? AND id_club = ?',
      [idHito, idClub]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Hito no encontrado.' });
    }

    return res.json({ message: 'Hito eliminado correctamente.' });
  } catch (error) {
    console.error('Error al eliminar hito:', error);
    return res.status(500).json({ message: 'Error al eliminar el hito.' });
  }
};


const tieneAccesoAlForo = async (idClub, idUsuario) => {
  const [clubInfo] = await pool.query(
    'SELECT id_creador FROM Clubes WHERE id_club = ?',
    [idClub]
  );

  if (clubInfo.length === 0) {
    return { existe: false, permitido: false, esCreador: false };
  }

  if (clubInfo[0].id_creador === idUsuario) {
    return { existe: true, permitido: true, esCreador: true };
  }

  const [membresia] = await pool.query(
    `SELECT estado FROM Usuarios_Clubes
     WHERE id_club = ? AND id_usuario = ? AND estado = 'activo'`,
    [idClub, idUsuario]
  );

  return { existe: true, permitido: membresia.length > 0, esCreador: false };
};


const getSalas = async (req, res) => {
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;

  try {
    const acceso = await tieneAccesoAlForo(idClub, idUsuario);
    if (!acceso.existe) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }
    if (!acceso.permitido) {
      return res.status(403).json({
        message: 'Debes ser miembro activo de este club para ver las salas del foro.'
      });
    }

    const [rows] = await pool.query(
      `SELECT s.id_sala, s.id_club, s.nombre, s.descripcion, s.es_spoilers,
              s.id_creador, s.fecha_creacion,
              (SELECT COUNT(*) FROM mensajes_foro m WHERE m.id_sala = s.id_sala) AS total_mensajes
       FROM salas_foro s
       WHERE s.id_club = ?
       ORDER BY s.fecha_creacion ASC`,
      [idClub]
    );

    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener salas:', error);
    return res.status(500).json({ message: 'Error al obtener las salas del foro' });
  }
};

const createSala = async (req, res) => {
  const { nombre, descripcion = '', es_spoilers = 0 } = req.body;
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;

  if (!nombre?.trim()) {
    return res.status(400).json({ message: 'El nombre de la sala es obligatorio.' });
  }

  try {
    const acceso = await tieneAccesoAlForo(idClub, idUsuario);
    if (!acceso.existe) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }
    if (!acceso.permitido) {
      return res.status(403).json({
        message: 'Debes ser miembro activo de este club para crear salas.'
      });
    }

    const [result] = await pool.query(
      `INSERT INTO salas_foro (id_club, nombre, descripcion, es_spoilers, id_creador)
       VALUES (?, ?, ?, ?, ?)`,
      [idClub, nombre.trim(), descripcion.trim(), es_spoilers ? 1 : 0, idUsuario]
    );

    return res.status(201).json({
      id_sala: result.insertId,
      id_club: Number(idClub),
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      es_spoilers: es_spoilers ? 1 : 0,
      id_creador: idUsuario,
      total_mensajes: 0
    });
  } catch (error) {
    console.error('Error al crear sala:', error);
    return res.status(500).json({ message: 'Error al crear la sala del foro' });
  }
};

const deleteSala = async (req, res) => {
  const { id: idClub, idSala } = req.params;
  const idUsuario = req.usuario.id_usuario;

  try {
    const acceso = await tieneAccesoAlForo(idClub, idUsuario);
    if (!acceso.existe) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }
    if (!acceso.esCreador) {
      return res.status(403).json({
        message: 'Solo el coordinador puede eliminar salas del foro.'
      });
    }

    const [result] = await pool.query(
      'DELETE FROM salas_foro WHERE id_sala = ? AND id_club = ?',
      [idSala, idClub]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Sala no encontrada.' });
    }

    return res.json({ message: 'Sala eliminada correctamente.' });
  } catch (error) {
    console.error('Error al eliminar sala:', error);
    return res.status(500).json({ message: 'Error al eliminar la sala' });
  }
};


const getMensajes = async (req, res) => {
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;
  const idSala = req.query.id_sala ? Number(req.query.id_sala) : null;

  try {
    const acceso = await tieneAccesoAlForo(idClub, idUsuario);
    if (!acceso.existe) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }
    if (!acceso.permitido) {
      return res.status(403).json({
        message: 'Debes ser miembro activo de este club para ver los mensajes del foro.'
      });
    }

    let query = `
      SELECT m.id_mensaje, m.id_sala, m.id_usuario, m.contenido, m.es_importante,
             DATE_FORMAT(m.fecha_publicacion, "%d/%m/%Y %H:%i") AS fecha,
             u.nombre AS autor,
             u.avatar_url AS autor_avatar
      FROM mensajes_foro m
      JOIN Usuarios u ON m.id_usuario = u.id_usuario
      WHERE m.id_club = ?
    `;
    const params = [idClub];

    if (idSala) {
      query += ' AND m.id_sala = ?';
      params.push(idSala);
    }

    query += ' ORDER BY m.es_importante DESC, m.fecha_publicacion DESC';

    const [rows] = await pool.query(query, params);
    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener mensajes:', error);
    return res.status(500).json({ message: 'Error al obtener el foro' });
  }
};

const createMensaje = async (req, res) => {
  const { contenido, es_importante = 0, id_sala = null } = req.body;
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;

  if (!contenido?.trim()) {
    return res.status(400).json({ message: 'El mensaje no puede estar vacío.' });
  }

  try {
    const acceso = await tieneAccesoAlForo(idClub, idUsuario);
    if (!acceso.existe) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }
    if (!acceso.permitido) {
      return res.status(403).json({
        message: 'Debes ser miembro activo de este club para publicar en el foro.'
      });
    }

    const soloCreadorFija = acceso.esCreador && es_importante ? 1 : 0;

    const [result] = await pool.query(
      `INSERT INTO mensajes_foro (id_club, id_sala, id_usuario, contenido, es_importante)
       VALUES (?, ?, ?, ?, ?)`,
      [idClub, id_sala || null, idUsuario, contenido.trim(), soloCreadorFija]
    );

    const [rows] = await pool.query(
      `SELECT m.id_mensaje, m.id_sala, m.id_usuario, m.contenido, m.es_importante,
              DATE_FORMAT(m.fecha_publicacion, "%d/%m/%Y %H:%i") AS fecha,
              u.nombre AS autor,
              u.avatar_url AS autor_avatar
       FROM mensajes_foro m
       JOIN Usuarios u ON m.id_usuario = u.id_usuario
       WHERE m.id_mensaje = ?`,
      [result.insertId]
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error al publicar mensaje:', error);
    return res.status(500).json({ message: 'Error al publicar el mensaje' });
  }
};

const deleteMensaje = async (req, res) => {
  const { id: idClub, idMensaje } = req.params;
  const idUsuario = req.usuario.id_usuario;

  try {
    const acceso = await tieneAccesoAlForo(idClub, idUsuario);
    if (!acceso.existe) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }

    const [msgs] = await pool.query(
      'SELECT id_usuario FROM mensajes_foro WHERE id_mensaje = ? AND id_club = ?',
      [idMensaje, idClub]
    );

    if (msgs.length === 0) {
      return res.status(404).json({ message: 'Mensaje no encontrado.' });
    }

    if (msgs[0].id_usuario !== idUsuario && !acceso.esCreador) {
      return res.status(403).json({
        message: 'Solo el autor o el coordinador pueden eliminar este mensaje.'
      });
    }

    await pool.query('DELETE FROM mensajes_foro WHERE id_mensaje = ?', [idMensaje]);
    return res.json({ message: 'Mensaje eliminado correctamente.' });
  } catch (error) {
    console.error('Error al eliminar mensaje:', error);
    return res.status(500).json({ message: 'Error al eliminar el mensaje' });
  }
};

module.exports = {
  getHitos,
  createHito,
  getSalas,
  createSala,
  deleteSala,
  getMensajes,
  createMensaje,
  deleteMensaje,
  updateHito,
  deleteHito
};
