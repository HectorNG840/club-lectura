const express = require('express');
const router = express.Router();
const {
  getClubes,
  getClubById,
  createClub,
  updateClub,
  deleteClub,
  unirseClub,
  salirClub
} = require('../controladores/clubes.controller');
const { verifyToken } = require('../middlewares/auth.middleware');

router.get('/', getClubes);
router.get('/:id', getClubById);

router.post('/', verifyToken, createClub);
router.put('/:id', verifyToken, updateClub);
router.delete('/:id', verifyToken, deleteClub);

router.post('/:id/unirse', verifyToken, unirseClub);
router.delete('/:id/salir', verifyToken, salirClub);

module.exports = router;