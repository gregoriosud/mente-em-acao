const express = require("express");
const router = express.Router();
const usuarioController = require("../controllers/usuarioController");

router.post("/login", usuarioController.login);
router.post("/verificar-codigo-login", usuarioController.verificarCodigoLogin);
router.post("/google", usuarioController.loginGoogle);

module.exports = router;
