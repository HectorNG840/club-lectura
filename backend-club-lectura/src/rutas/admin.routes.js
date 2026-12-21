const express = require('express');
const router = express.Router();
const adminController = require('../controladores/admin.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

// Proteger todas las rutas de este archivo: solo usuarios con rol 'admin'
router.use(verifyToken, checkRole(['admin']));

router.get('/metricas', adminController.getMetricas);
router.get('/usuarios', adminController.getUsuarios);
router.put('/usuarios/:id/rol', adminController.cambiarRol);
router.patch('/usuarios/:id/estado', adminController.cambiarEstadoUsuario);
router.delete('/usuarios/:id', adminController.eliminarUsuario);
router.delete('/clubes/:id', adminController.eliminarClub);

module.exports = router;
