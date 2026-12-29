const express = require('express');
const router = express.Router();
const adminController = require('../controladores/admin.controller');
const { verifyToken, checkRole } = require('../middlewares/auth.middleware');

router.use(verifyToken, checkRole('admin'));

router.get('/metricas', adminController.getMetricas);
router.get('/usuarios', adminController.getUsuarios);
router.put('/usuarios/:id/rol', adminController.cambiarRol);
router.patch('/usuarios/:id/estado', adminController.cambiarEstadoUsuario);
router.delete('/usuarios/:id', adminController.eliminarUsuario);

router.get('/clubes', adminController.getClubesAdmin);
router.put('/clubes/:id/estado', adminController.toggleEstadoClubAdmin);
router.delete('/clubes/:id', adminController.eliminarClub);

module.exports = router;
 