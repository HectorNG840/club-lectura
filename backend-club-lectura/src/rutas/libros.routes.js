const express = require('express');
const router = express.Router();
const { buscarLibros } = require('../controladores/libros.controller');

router.get('/buscar', buscarLibros);

module.exports = router;