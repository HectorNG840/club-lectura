const express = require('express');
const router = express.Router();
const forosController = require('../controladores/foros.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/foros-globales', forosController.getMensajesGlobales);
router.post('/foros-globales', verifyToken, forosController.crearMensajeGlobal);
router.delete('/foros-globales/:id', verifyToken, forosController.eliminarMensajeGlobal);

module.exports = router;
