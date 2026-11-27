const express = require('express');
const router = express.Router();
const { register, login } = require('../controladores/auth.controller');

router.post('/register', register);
router.post('/login', login);

module.exports = router;