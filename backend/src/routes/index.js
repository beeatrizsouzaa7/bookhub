const express = require("express");
const router = express.Router();

const authRoutes = require("./auth");
const empresasRoutes = require("./empresas");
const usuariosRoutes = require("./usuarios");
const publicacoesRoutes = require("./publicacoes");
const edicoesRoutes = require("./edicoes");
const textosRoutes = require("./textos");
const leituraRoutes = require("./leitura");
const monetizacaoRoutes = require("./monetizacao");
const categoriasRoutes = require("./categorias");
const selecoesRoutes = require("./selecoes");
const adminRoutes = require("./admin");

router.use("/auth", authRoutes);
router.use("/empresas", empresasRoutes);
router.use("/usuarios", usuariosRoutes);
router.use("/publicacoes", publicacoesRoutes);
router.use("/edicoes", edicoesRoutes);
router.use("/textos", textosRoutes);
router.use("/leitura", leituraRoutes);
router.use("/monetizacao", monetizacaoRoutes);
router.use("/categorias", categoriasRoutes);
router.use("/selecoes", selecoesRoutes);
router.use("/admin", adminRoutes);

router.get("/", (req, res) => {
  res.json({ message: "HubLiterary API rodando!" });
});

module.exports = router;
