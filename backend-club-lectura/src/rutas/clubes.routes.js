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
  getMisClubes
} = require('../controladores/clubes.controller');
const { verifyToken } = require('../middlewares/auth.middleware');
const { getHitos, createHito, getMensajes, createMensaje } = require('../controladores/hitosForo.controller');

router.get('/', getClubes);
router.get('/mis-clubes', verifyToken, getMisClubes);
router.get('/:id', getClubById);

router.post('/', verifyToken, createClub);
router.put('/:id', verifyToken, updateClub);
router.delete('/:id', verifyToken, deleteClub);

router.post('/:id/unirse', verifyToken, unirseClub);
router.delete('/:id/salir', verifyToken, salirClub);

router.get('/:id/hitos', getHitos);
router.post('/:id/hitos', verifyToken, createHito);
router.get('/:id/mensajes', getMensajes);
router.post('/:id/mensajes', verifyToken, createMensaje);


module.exports = router;