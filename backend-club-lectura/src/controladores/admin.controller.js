const pool = require('../config/db');

// 1. Métricas generales para las tarjetas del panel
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

// 2. Listado de usuarios (incluye 'activo' y omite 'password_hash')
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

// 3. Cambiar rol de un usuario ('lector', 'coordinador', 'admin')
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

// 4. Bloquear o desbloquear un usuario (campo 'activo')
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


// 5. Eliminar un usuario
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

// 6. Eliminar cualquier club (moderación global)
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

module.exports = {
  getMetricas,
  getUsuarios,
  cambiarRol,
  cambiarEstadoUsuario,
  eliminarUsuario,
  eliminarClub
};
