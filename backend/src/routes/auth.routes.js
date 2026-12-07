const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const authenticateJWT = require('../middlewares/auth.middleware');
const validateRequest = require('../middlewares/validate.middleware');
const {
  registerValidation,
  loginValidation,
  userIdValidation,
} = require('../validators/auth.validator');

router.post('/register', registerValidation, validateRequest, authController.register);
router.post('/login', loginValidation, validateRequest, authController.login);
router.get('/users/:id', authenticateJWT, userIdValidation, validateRequest, authController.getUserProfile);

module.exports = router;
