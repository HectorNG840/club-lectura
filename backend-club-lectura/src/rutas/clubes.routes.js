const express = require('express');
const router = express.Router();
const {
  getClubes,
  getClubById,
  createClub,
  updateClub,
  deleteClub,
  unirseClub,
  salirClub,
  getMisClubes,
  getSolicitudesClub,
  responderSolicitud,
  getMiembrosClub,
  expulsarMiembro
} = require('../controladores/clubes.controller');
const { verifyToken, optionalAuth } = require('../middlewares/auth.middleware');
const { getHitos, createHito, getMensajes, createMensaje, getSalas, createSala, deleteSala, deleteMensaje, updateHito, deleteHito } = require('../controladores/hitosForo.controller');

router.get('/', getClubes);
router.get('/mis-clubes', verifyToken, getMisClubes);
router.get('/:id', optionalAuth, getClubById);

router.post('/', verifyToken, createClub);
router.put('/:id', verifyToken, updateClub);
router.delete('/:id', verifyToken, deleteClub);

router.post('/:id/unirse', verifyToken, unirseClub);
router.delete('/:id/salir', verifyToken, salirClub);

router.get('/:id/miembros', verifyToken, getMiembrosClub);
router.delete('/:id/miembros/:idUsuario', verifyToken, expulsarMiembro);


router.get('/:id/solicitudes', verifyToken, getSolicitudesClub);
router.put('/:id/solicitudes/:idUsuario', verifyToken, responderSolicitud);


router.get('/:id/hitos', getHitos);
router.post('/:id/hitos', verifyToken, createHito);
router.put('/:id/hitos/:idHito', verifyToken, updateHito);
router.delete('/:id/hitos/:idHito', verifyToken, deleteHito);

router.get('/:id/mensajes', verifyToken, getMensajes);
router.post('/:id/mensajes', verifyToken, createMensaje);

router.get('/:id/salas', verifyToken, getSalas);
router.post('/:id/salas', verifyToken, createSala);
router.delete('/:id/salas/:idSala', verifyToken, deleteSala);

router.get('/:id/mensajes', verifyToken, getMensajes);
router.post('/:id/mensajes', verifyToken, createMensaje);
router.delete('/:id/mensajes/:idMensaje', verifyToken, deleteMensaje);



module.exports = router;