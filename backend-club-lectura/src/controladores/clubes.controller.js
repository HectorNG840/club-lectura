const pool = require('../config/db');

const extractClubFields = ({
  nombre,
  descripcion = null,
  normas = null,
  genero,
  privacidad = 'publico',
  google_books_id = null,
  libro_titulo,
  libro_autor = null,
  libro_portada = null,
  libro_sinopsis = null
}) => ({
  nombre,
  descripcion,
  normas,
  genero,
  privacidad,
  google_books_id,
  libro_titulo,
  libro_autor,
  libro_portada,
  libro_sinopsis
});


const checkClubOwnership = async (id, usuario) => {
  const [existing] = await pool.query('SELECT id_creador FROM Clubes WHERE id_club = ?', [id]);
  if (existing.length === 0) return { status: 404, message: 'Club no encontrado' };
  if (existing[0].id_creador !== usuario.id_usuario && usuario.rol !== 'admin') {
    return { status: 403, message: 'No tienes permiso para modificar este club' };
  }
  return null;
};


const getClubes = async (req, res) => {
  const { genero, busqueda } = req.query;

  try {
    let query = `
      SELECT c.*, u.nombre AS creador_nombre,
        (SELECT COUNT(*) FROM Usuarios_Clubes uc WHERE uc.id_club = c.id_club AND uc.estado = 'activo') AS total_miembros
      FROM Clubes c
      JOIN Usuarios u ON c.id_creador = u.id_usuario
      WHERE c.estado = 'activo'
    `;
    const params = [];

    if (genero) {
      query += ' AND c.genero = ?';
      params.push(genero);
    }

    if (busqueda) {
      query += ' AND (c.nombre LIKE ? OR c.libro_titulo LIKE ? OR c.libro_autor LIKE ?)';
      const likeTerm = `%${busqueda}%`;
      params.push(likeTerm, likeTerm, likeTerm);
    }

    query += ' ORDER BY c.fecha_creacion DESC';

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (error) {
    console.error('Error al listar clubes:', error);
    res.status(500).json({ message: 'Error interno al obtener los clubes' });
  }
};


const getClubById = async (req, res) => {
  const { id } = req.params;
  const idUsuario = req.usuario ? req.usuario.id_usuario : null;

  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.nombre AS creador_nombre,
        (SELECT COUNT(*) FROM Usuarios_Clubes uc WHERE uc.id_club = c.id_club AND uc.estado = 'activo') AS total_miembros,
        (SELECT uc2.estado FROM Usuarios_Clubes uc2 WHERE uc2.id_club = c.id_club AND uc2.id_usuario = ? LIMIT 1) AS estado_membresia
       FROM Clubes c
       JOIN Usuarios u ON c.id_creador = u.id_usuario
       WHERE c.id_club = ?`,
      [idUsuario, id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }

    const club = rows[0];
    const esAdmin = req.usuario?.rol === 'admin';

    if (club.estado === 'suspendido' && !esAdmin) {
      return res.status(403).json({ message: 'Este club está suspendido temporalmente por la administración.' });
    }

    res.json(club);
  } catch (error) {
    console.error('Error al obtener el club:', error);
    res.status(500).json({ message: 'Error interno al obtener el detalle del club' });
  }
};


const createClub = async (req, res) => {
  const data = extractClubFields(req.body);
  const id_creador = req.usuario.id_usuario;

  if (!data.nombre || !data.genero || !data.libro_titulo) {
    return res.status(400).json({
      message: 'El nombre del club, el género y el título del libro son obligatorios'
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO Clubes 
        (nombre, descripcion, normas, genero, privacidad, google_books_id, libro_titulo, libro_autor, libro_portada, libro_sinopsis, id_creador)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.nombre, data.descripcion, data.normas, data.genero, data.privacidad,
        data.google_books_id, data.libro_titulo, data.libro_autor, data.libro_portada,
        data.libro_sinopsis, id_creador
      ]
    );

    await pool.query(
      `INSERT INTO Usuarios_Clubes (id_usuario, id_club, rol_en_club, estado)
       VALUES (?, ?, 'coordinador', 'activo')`,
      [id_creador, result.insertId]
    );

    res.status(201).json({ message: 'Club creado correctamente', id_club: result.insertId });
  } catch (error) {
    console.error('Error al crear el club:', error);
    res.status(500).json({ message: 'Error interno al crear el club' });
  }
};

const updateClub = async (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion = null, normas = null, genero, privacidad = 'publico' } = req.body;

  if (!nombre || !nombre.trim() || !genero || !genero.trim()) {
    return res.status(400).json({ message: 'El nombre y el género son obligatorios' });
  }

  try {
    const authError = await checkClubOwnership(id, req.usuario);
    if (authError) return res.status(authError.status).json({ message: authError.message });

    await pool.query(
      `UPDATE Clubes
       SET nombre = ?, descripcion = ?, normas = ?, genero = ?, privacidad = ?
       WHERE id_club = ?`,
      [
        nombre.trim(),
        descripcion ? descripcion.trim() : null,
        normas ? normas.trim() : null,
        genero.trim(),
        privacidad === 'privado' ? 'privado' : 'publico',
        id
      ]
    );

    const [updated] = await pool.query(
      `SELECT c.*, u.nombre AS creador_nombre,
        (SELECT COUNT(*) FROM Usuarios_Clubes uc WHERE uc.id_club = c.id_club AND uc.estado = 'activo') AS total_miembros
       FROM Clubes c
       JOIN Usuarios u ON c.id_creador = u.id_usuario
       WHERE c.id_club = ?`,
      [id]
    );

    res.json(updated[0]);
  } catch (error) {
    console.error('Error al actualizar el club:', error);
    res.status(500).json({ message: 'Error interno al actualizar el club' });
  }
};


const deleteClub = async (req, res) => {
  const { id } = req.params;

  try {
    const authError = await checkClubOwnership(id, req.usuario);
    if (authError) return res.status(authError.status).json({ message: authError.message });

    await pool.query('DELETE FROM Clubes WHERE id_club = ?', [id]);
    res.json({ message: 'Club eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar el club:', error);
    res.status(500).json({ message: 'Error interno al eliminar el club' });
  }
};

const unirseClub = async (req, res) => {
  const { id } = req.params;
  const id_usuario = req.usuario.id_usuario;

  try {
    const [clubes] = await pool.query('SELECT privacidad FROM Clubes WHERE id_club = ?', [id]);
    if (clubes.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }

    const [membresia] = await pool.query(
      'SELECT estado FROM Usuarios_Clubes WHERE id_usuario = ? AND id_club = ?',
      [id_usuario, id]
    );
    if (membresia.length > 0) {
      return res.status(409).json({ message: 'Ya eres miembro o tienes una solicitud pendiente en este club' });
    }

    const estado = clubes[0].privacidad === 'privado' ? 'pendiente' : 'activo';

    await pool.query(
      `INSERT INTO Usuarios_Clubes (id_usuario, id_club, rol_en_club, estado)
       VALUES (?, ?, 'miembro', ?)`,
      [id_usuario, id, estado]
    );

    const message = estado === 'pendiente'
      ? 'Solicitud enviada. Pendiente de aprobación del coordinador'
      : 'Te has unido al club correctamente';

    res.status(201).json({ message, estado });
  } catch (error) {
    console.error('Error al unirse al club:', error);
    res.status(500).json({ message: 'Error interno al procesar la inscripción' });
  }
};

const salirClub = async (req, res) => {
  const { id } = req.params;
  const id_usuario = req.usuario.id_usuario;

  try {
    const [membresia] = await pool.query(
      'SELECT rol_en_club FROM Usuarios_Clubes WHERE id_usuario = ? AND id_club = ?',
      [id_usuario, id]
    );

    if (membresia.length === 0) {
      return res.status(404).json({ message: 'No perteneces a este club' });
    }

    if (membresia[0].rol_en_club === 'coordinador') {
      return res.status(400).json({
        message: 'El coordinador no puede abandonar el club; debes eliminarlo si deseas cerrarlo'
      });
    }

    await pool.query(
      'DELETE FROM Usuarios_Clubes WHERE id_usuario = ? AND id_club = ?',
      [id_usuario, id]
    );

    res.json({ message: 'Has abandonado el club correctamente' });
  } catch (error) {
    console.error('Error al salir del club:', error);
    res.status(500).json({ message: 'Error interno al abandonar el club' });
  }
};

const getMisClubes = async (req, res) => {
  const idUsuario = req.usuario.id_usuario;

  try {
    const [rows] = await pool.query(
      `SELECT c.*, u.nombre AS creador_nombre,
              (SELECT COUNT(*) FROM Usuarios_Clubes uc WHERE uc.id_club = c.id_club AND uc.estado = 'activo') AS total_miembros
       FROM Clubes c
       JOIN Usuarios u ON c.id_creador = u.id_usuario
       WHERE c.estado = 'activo'
         AND (
           c.id_creador = ?
           OR c.id_club IN (SELECT id_club FROM Usuarios_Clubes WHERE id_usuario = ? AND estado = 'activo')
         )
       ORDER BY c.fecha_creacion DESC`,
      [idUsuario, idUsuario]
    );
    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener mis clubes:', error);
    return res.status(500).json({ message: 'Error al cargar tus clubes' });
  }
};

const getSolicitudesClub = async (req, res) => {
  const { id } = req.params;

  try {
    const authError = await checkClubOwnership(id, req.usuario);
    if (authError) return res.status(authError.status).json({ message: authError.message });

    const [rows] = await pool.query(
      `SELECT uc.id_usuario, u.nombre, u.email, u.avatar_url, uc.fecha_union
       FROM Usuarios_Clubes uc
       JOIN Usuarios u ON uc.id_usuario = u.id_usuario
       WHERE uc.id_club = ? AND uc.estado = 'pendiente'
       ORDER BY uc.fecha_union ASC`,
      [id]
    );

    res.json(rows);
  } catch (error) {
    console.error('Error al obtener solicitudes:', error);
    res.status(500).json({ message: 'Error interno al obtener las solicitudes' });
  }
};

const responderSolicitud = async (req, res) => {
  const { id, idUsuario } = req.params;
  const { accion } = req.body;

  if (!['aceptar', 'rechazar'].includes(accion)) {
    return res.status(400).json({ message: 'Acción no válida' });
  }

  try {
    const authError = await checkClubOwnership(id, req.usuario);
    if (authError) return res.status(authError.status).json({ message: authError.message });

    if (accion === 'aceptar') {
      const [result] = await pool.query(
        `UPDATE Usuarios_Clubes
         SET estado = 'activo'
         WHERE id_club = ? AND id_usuario = ? AND estado = 'pendiente'`,
        [id, idUsuario]
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Solicitud pendiente no encontrada' });
      }
      return res.json({ message: 'Solicitud aceptada correctamente' });
    } else {
      const [result] = await pool.query(
        `DELETE FROM Usuarios_Clubes
         WHERE id_club = ? AND id_usuario = ? AND estado = 'pendiente'`,
        [id, idUsuario]
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Solicitud pendiente no encontrada' });
      }
      return res.json({ message: 'Solicitud rechazada' });
    }
  } catch (error) {
    console.error('Error al responder solicitud:', error);
    res.status(500).json({ message: 'Error interno al responder la solicitud' });
  }
};

const getMiembrosClub = async (req, res) => {
  const idClub = req.params.id;
  const idUsuario = req.usuario.id_usuario;

  try {
    const [clubInfo] = await pool.query(
      'SELECT id_creador FROM Clubes WHERE id_club = ?',
      [idClub]
    );
    if (clubInfo.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }

    const esCreador = clubInfo[0].id_creador === idUsuario;

    if (!esCreador) {
      const [membresia] = await pool.query(
        `SELECT estado FROM Usuarios_Clubes
         WHERE id_club = ? AND id_usuario = ? AND estado = 'activo'`,
        [idClub, idUsuario]
      );
      if (membresia.length === 0) {
        return res.status(403).json({
          message: 'Debes ser miembro activo para ver los lectores del club.'
        });
      }
    }

    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.email, u.avatar_url,
              (u.id_usuario = c.id_creador) AS es_creador
       FROM Usuarios_Clubes uc
       JOIN Usuarios u ON uc.id_usuario = u.id_usuario
       JOIN Clubes c ON uc.id_club = c.id_club
       WHERE uc.id_club = ? AND uc.estado = 'activo'
       ORDER BY es_creador DESC, u.nombre ASC`,
      [idClub]
    );

    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener miembros:', error);
    return res.status(500).json({ message: 'Error al obtener la lista de miembros.' });
  }
};

const expulsarMiembro = async (req, res) => {
  const { id: idClub, idUsuario: idObjetivo } = req.params;
  const idCoordinador = req.usuario.id_usuario;

  try {
    const [clubInfo] = await pool.query(
      'SELECT id_creador FROM Clubes WHERE id_club = ?',
      [idClub]
    );
    if (clubInfo.length === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }
    if (clubInfo[0].id_creador !== idCoordinador) {
      return res.status(403).json({
        message: 'Solo el coordinador puede expulsar miembros.'
      });
    }
    if (Number(idObjetivo) === idCoordinador) {
      return res.status(400).json({
        message: 'El coordinador no puede expulsarse a sí mismo.'
      });
    }

    const [result] = await pool.query(
      `DELETE FROM Usuarios_Clubes
       WHERE id_club = ? AND id_usuario = ? AND estado = 'activo'`,
      [idClub, idObjetivo]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Miembro no encontrado en este club.' });
    }

    return res.json({ message: 'Miembro expulsado del club correctamente.' });
  } catch (error) {
    console.error('Error al expulsar miembro:', error);
    return res.status(500).json({ message: 'Error al expulsar al miembro.' });
  }
};


module.exports = {
  getClubes,
  getClubById,
  createClub,
  updateClub,
  deleteClub,
  salirClub,
  unirseClub,
  getMisClubes,
  getSolicitudesClub,
  responderSolicitud,
  getMiembrosClub,
  expulsarMiembro
};