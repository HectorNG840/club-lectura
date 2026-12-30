const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const crypto = require('crypto');
const { enviarEmailRecuperacion } = require('../utils/mail.service');


const register = async (req, res) => {
  const { nombre, email, password } = req.body;

  if (!nombre || !email || !password) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios' });
  }

  try {
    const [existing] = await pool.query(
      'SELECT id_usuario FROM Usuarios WHERE email = ?',
      [email]
    );

    if (existing.length > 0) {
      return res.status(409).json({ message: 'El correo electrónico ya está registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [result] = await pool.query(
      'INSERT INTO Usuarios (nombre, email, password_hash, rol) VALUES (?, ?, ?, ?)',
      [nombre, email, password_hash, 'lector']
    );

    const token = jwt.sign(
      { id_usuario: result.insertId, rol: 'lector' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Usuario registrado correctamente',
      token,
      usuario: {
        id_usuario: result.insertId,
        nombre,
        email,
        rol: 'lector'
      }
    });
  } catch (error) {
    console.error('Error en register:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Introduce correo y contraseña' });
  }

  try {
    const [rows] = await pool.query(
      'SELECT id_usuario, nombre, email, password_hash, rol, biografia, avatar_url, activo FROM usuarios WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const usuario = rows[0];

    if (!usuario.activo) {
      return res.status(403).json({ message: 'Esta cuenta está desactivada' });
    }

    const isMatch = await bcrypt.compare(password, usuario.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    const token = jwt.sign(
      { id_usuario: usuario.id_usuario, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Inicio de sesión correcto',
      token,
      usuario: {
        id_usuario: usuario.id_usuario,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        biografia: usuario.biografia || '',
        avatar_url: usuario.avatar_url || '/avatars/avatar-1.png'
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const getPerfil = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id_usuario, nombre, email, rol, biografia, avatar_url, fecha_registro FROM usuarios WHERE id_usuario = ?',
      [req.usuario.id_usuario]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error en getPerfil:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const verificarCambioSensible = async ({ currentPassword, currentHash, cambiaEmail, cambiaPassword }) => {
  if (!cambiaEmail && !cambiaPassword) return null;

  if (!currentPassword?.trim()) {
    return {
      status: 400,
      message: 'Debes introducir tu contraseña actual para cambiar el correo o la contraseña'
    };
  }

const isPasswordValid = await bcrypt.compare(currentPassword.trim(), currentHash);
  if (!isPasswordValid) {
    return {
      status: 401,
      message: 'La contraseña actual no es correcta'
    };
  }

  return null;
};

const emailEnUso = async (email, userId) => {
  const [existing] = await pool.query(
    'SELECT id_usuario FROM usuarios WHERE email = ? AND id_usuario != ?',
    [email, userId]
  );
  return existing.length > 0;
};

const actualizarUsuario = async ({ userId, nombre, email, passwordHash, biografia, avatar_url }) => {
  await pool.query(
    'UPDATE usuarios SET nombre = ?, email = ?, password_hash = ?, biografia = ?, avatar_url = ? WHERE id_usuario = ?',
    [nombre, email, passwordHash, biografia || null, avatar_url || null, userId]
  );

  const [updated] = await pool.query(
    'SELECT id_usuario, nombre, email, rol, biografia, avatar_url, fecha_registro FROM usuarios WHERE id_usuario = ?',
    [userId]
  );

  return updated[0];
};

const updatePerfil = async (req, res) => {
  const { nombre, email, currentPassword, password, biografia, avatar_url } = req.body;
  const userId = req.usuario.id_usuario;

  const nombreLimpio = nombre?.trim();
  const emailLimpio = email?.trim();
  const nuevaPassword = password?.trim();

  if (!nombreLimpio || !emailLimpio) {
    return res.status(400).json({ message: 'El nombre y el correo son obligatorios' });
  }

  try {
    const [currentUserRows] = await pool.query(
      'SELECT email, password_hash FROM usuarios WHERE id_usuario = ?',
      [userId]
    );

    if (currentUserRows.length === 0) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const usuarioActual = currentUserRows[0];
    const cambiaEmail = emailLimpio.toLowerCase() !== usuarioActual.email.toLowerCase();
    const cambiaPassword = Boolean(nuevaPassword);

    const authError = await verificarCambioSensible({
      currentPassword,
      currentHash: usuarioActual.password_hash,
      cambiaEmail,
      cambiaPassword
    });
    if (authError) {
      return res.status(authError.status).json({ message: authError.message });
    }

    if (cambiaEmail && (await emailEnUso(emailLimpio, userId))) {
      return res.status(409).json({ message: 'Ese correo electrónico ya está en uso' });
    }

    const passwordHash = cambiaPassword
      ? await bcrypt.hash(nuevaPassword, 10)
      : usuarioActual.password_hash;

    const usuario = await actualizarUsuario({
      userId,
      nombre: nombreLimpio,
      email: emailLimpio,
      passwordHash,
      biografia,
      avatar_url
    });

    return res.json({ message: 'Perfil actualizado correctamente', usuario });
  } catch (error) {
    console.error('Error en updatePerfil:', error);
    return res.status(500).json({ message: 'Error interno del servidor' });
  }
};

const solicitarRecuperacion = async (req, res) => {
  const email = req.body.email?.trim().toLowerCase();

  if (!email) {
    return res.status(400).json({ message: 'El correo electrónico es obligatorio.' });
  }

  try {
    const [rows] = await pool.query('SELECT id_usuario FROM usuarios WHERE email = ?', [email]);

    if (rows.length === 0) {
      return res.json({
        message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
      });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expira = new Date(Date.now() + 60 * 60 * 1000);

    await pool.query(
      'UPDATE usuarios SET reset_token = ?, reset_token_expira = ? WHERE id_usuario = ?',
      [token, expira, rows[0].id_usuario]
    );

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:4200';
    const resetLink = `${frontendUrl}/restablecer-password/${token}`;

    await enviarEmailRecuperacion(email, resetLink);

    return res.json({
      message: 'Si el correo está registrado, recibirás un enlace para restablecer tu contraseña.'
    });
  } catch (error) {
    console.error('Error en solicitarRecuperacion:', error);
    return res.status(500).json({ message: 'Error al enviar el correo de recuperación.' });
  }
};

const restablecerPassword = async (req, res) => {
  const { token, password } = req.body;
  const nuevaPassword = password?.trim();

  if (!token || !nuevaPassword || nuevaPassword.length < 6) {
    return res.status(400).json({
      message: 'El token y una contraseña de al menos 6 caracteres son obligatorios.'
    });
  }

  try {
    const [rows] = await pool.query(
      `SELECT id_usuario FROM usuarios
       WHERE reset_token = ? AND reset_token_expira > NOW()`,
      [token]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        message: 'El enlace de recuperación no es válido o ha caducado.'
      });
    }

    const passwordHash = await bcrypt.hash(nuevaPassword, 10);

    await pool.query(
      `UPDATE usuarios
       SET password_hash = ?, reset_token = NULL, reset_token_expira = NULL
       WHERE id_usuario = ?`,
      [passwordHash, rows[0].id_usuario]
    );

    return res.json({ message: 'Contraseña actualizada correctamente. Ya puedes iniciar sesión.' });
  } catch (error) {
    console.error('Error en restablecerPassword:', error);
    return res.status(500).json({ message: 'Error al restablecer la contraseña.' });
  }
};





module.exports = { register, login, getPerfil, updatePerfil, solicitarRecuperacion, restablecerPassword};
