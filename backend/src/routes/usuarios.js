const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();

// Todas as rotas abaixo exigem base selecionada + cargo admin (ou super_admin)
router.use(verifyToken, requireTenant);

// Listar usuários vinculados à base atual
router.get("/", requireRole("admin"), async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         u.id, u.nome, u.email, u.telefone, u.cpf,
         u.tipo_perfil, u.ativo,
         ue.cargo, ue.ativo AS vinculo_ativo
       FROM usuario_empresa ue
       JOIN usuarios u ON u.id = ue.id_usuario
       WHERE ue.id_empresa = ?
       ORDER BY u.nome ASC`,
      [req.tenant.id_empresa]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar usuários da base:", error);
    return res.status(500).json({ error: "Erro ao listar usuários da base." });
  }
});

// Vincular usuário à base atual com cargo (admin não pode promover a super_admin)
router.post("/vincular", requireRole("admin"), async (req, res) => {
  const { id_usuario, cargo = "usuario" } = req.body;

  if (!id_usuario) {
    return res.status(400).json({ error: "Informe id_usuario." });
  }

  if (cargo === "super_admin" && !req.user.is_super_admin) {
    return res.status(403).json({
      error: "Apenas super_admin pode atribuir o cargo super_admin.",
    });
  }

  try {
    await pool.query(
      `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo, ativo)
       VALUES (?, ?, ?, 1)
       ON DUPLICATE KEY UPDATE cargo = VALUES(cargo), ativo = 1`,
      [id_usuario, req.tenant.id_empresa, cargo]
    );

    return res.status(201).json({ message: "Usuário vinculado à base com sucesso!" });
  } catch (error) {
    console.error("Erro ao vincular usuário:", error);
    return res.status(500).json({ error: "Erro ao vincular usuário à base." });
  }
});

// Alterar cargo ou status do vínculo na base atual
router.patch("/:id_usuario/cargo", requireRole("admin"), async (req, res) => {
  const { id_usuario } = req.params;
  const { cargo, ativo } = req.body;

  if (cargo === "super_admin" && !req.user.is_super_admin) {
    return res.status(403).json({
      error: "Apenas super_admin pode atribuir o cargo super_admin.",
    });
  }

  try {
    const [result] = await pool.query(
      `UPDATE usuario_empresa
       SET cargo = COALESCE(?, cargo),
           ativo = COALESCE(?, ativo)
       WHERE id_usuario = ? AND id_empresa = ?`,
      [cargo || null, ativo ?? null, id_usuario, req.tenant.id_empresa]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Vínculo não encontrado nesta base." });
    }

    return res.json({ message: "Vínculo atualizado com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar cargo:", error);
    return res.status(500).json({ error: "Erro ao atualizar cargo." });
  }
});

module.exports = router;

