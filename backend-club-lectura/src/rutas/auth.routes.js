const express = require('express');
const router = express.Router();
const { register, login, getPerfil, updatePerfil } = require('../controladores/auth.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.post('/register', register);
router.post('/login', login);

router.get('/me', verifyToken, (req, res) => {
  res.json({
    message: 'Acceso autorizado',
    usuario: req.usuario
  });
});

router.get('/perfil', verifyToken, getPerfil);
router.put('/perfil', verifyToken, updatePerfil);

module.exports = router;
