const pool = require('../config/db');

const getMetricas = async (req, res) => {
  try {
    const [[{ totalUsuarios }]] = await pool.query('SELECT COUNT(*) AS totalUsuarios FROM Usuarios');
    const [[{ totalClubes }]] = await pool.query('SELECT COUNT(*) AS totalClubes FROM Clubes');
    const [[{ totalMensajes }]] = await pool.query('SELECT COUNT(*) AS totalMensajes FROM Mensajes_foro');

    res.json({ totalUsuarios, totalClubes, totalMensajes });
  } catch (error) {
    console.error('Error en getMetricas:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};


const getUsuarios = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_usuario, nombre, email, rol, activo, fecha_registro FROM Usuarios ORDER BY fecha_registro DESC'
    );
    res.json(rows);
  } catch (error) {
    console.error('Error en getUsuarios:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const cambiarRol = async (req, res) => {
  const { id } = req.params;
  const { rol } = req.body;
  const rolesValidos = ['lector', 'coordinador', 'admin'];

  if (!rolesValidos.includes(rol)) {
    return res.status(400).json({ message: 'Rol no válido' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE usuarios SET rol = ? WHERE id_usuario = ?',
      [rol, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({ message: 'Rol actualizado correctamente' });
  } catch (error) {
    console.error('Error en cambiarRol:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const cambiarEstadoUsuario = async (req, res) => {
  const { id } = req.params;
  const { activo } = req.body;

  const valoresValidos = new Set([true, false, 0, 1]);
  if (!valoresValidos.has(activo)) {
    return res.status(400).json({ message: 'El estado debe ser booleano' });
  }

  const estado = Number(Boolean(activo));
  const mensaje = estado
    ? 'Usuario activado correctamente'
    : 'Usuario bloqueado correctamente';

  try {
    const [result] = await pool.query(
      'UPDATE usuarios SET activo = ? WHERE id_usuario = ?',
      [estado, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.json({ message: mensaje });
  } catch (error) {
    console.error('Error en cambiarEstadoUsuario:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};


const eliminarUsuario = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      'DELETE FROM usuarios WHERE id_usuario = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({ message: 'Usuario eliminado correctamente' });
  } catch (error) {
    console.error('Error en eliminarUsuario:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const eliminarClub = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query(
      'DELETE FROM Clubes WHERE id_club = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Club no encontrado' });
    }

    res.json({ message: 'Club eliminado correctamente' });
  } catch (error) {
    console.error('Error en eliminarClub:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getClubesAdmin = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT c.id_club, c.nombre, c.genero, c.privacidad,
             COALESCE(c.estado, 'activo') AS estado,
             DATE_FORMAT(c.fecha_creacion, '%d/%m/%Y') AS fecha_creacion,
             u.nombre AS creador_nombre,
             (SELECT COUNT(*) FROM Usuarios_Clubes uc
              WHERE uc.id_club = c.id_club AND uc.estado = 'activo') AS total_miembros
      FROM Clubes c
      LEFT JOIN Usuarios u ON c.id_creador = u.id_usuario
      ORDER BY c.id_club DESC
    `);
    return res.json(rows);
  } catch (error) {
    console.error('Error al obtener clubes (admin):', error);
    return res.status(500).json({ message: 'Error al obtener la lista de clubes.' });
  }
};

const toggleEstadoClubAdmin = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (!['activo', 'suspendido'].includes(estado)) {
    return res.status(400).json({ message: 'Estado no válido.' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE Clubes SET estado = ? WHERE id_club = ?',
      [estado, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }

    return res.json({ message: `Estado del club actualizado a ${estado}.`, estado });
  } catch (error) {
    console.error('Error al actualizar estado del club:', error);
    return res.status(500).json({ message: 'Error al actualizar el estado del club.' });
  }
};

const deleteClubAdmin = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM Clubes WHERE id_club = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Club no encontrado.' });
    }
    return res.json({ message: 'Club eliminado correctamente.' });
  } catch (error) {
    console.error('Error al eliminar club (admin):', error);
    return res.status(500).json({ message: 'Error al eliminar el club.' });
  }
};


module.exports = {
  getMetricas,
  getUsuarios,
  cambiarRol,
  cambiarEstadoUsuario,
  eliminarUsuario,
  eliminarClub,
  getClubesAdmin,
  toggleEstadoClubAdmin,
  deleteClubAdmin
};
