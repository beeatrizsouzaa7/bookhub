const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireSuperAdmin } = require("../middlewares/tenant");

const router = express.Router();

// Solicitações do próprio usuário
router.get("/minhas", verifyToken, async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM solicitacoes_editoras WHERE id_usuario_solicitante = ? ORDER BY created_at DESC",
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar solicitações de editora:", error);
    return res.status(500).json({ error: "Erro ao carregar solicitações." });
  }
});

// Usuário solicita criação de uma nova editora (base)
router.post("/", verifyToken, async (req, res) => {
  const { nome, razao_social, cnpj, email, descricao = "", cor_identidade = "#9E4B28" } = req.body || {};

  if (!nome || !razao_social || !cnpj || !email) {
    return res.status(400).json({ error: "Preencha nome, razão social, CNPJ e e-mail." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO solicitacoes_editoras
         (id_usuario_solicitante, nome, razao_social, cnpj, email, descricao, cor_identidade, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'aguardando_avaliacao')`,
      [
        req.user.id,
        String(nome).trim().slice(0, 150),
        String(razao_social).trim().slice(0, 200),
        String(cnpj).trim().slice(0, 20),
        String(email).trim().slice(0, 180),
        String(descricao || "").trim() || null,
        String(cor_identidade || "#9E4B28").slice(0, 20),
      ]
    );

    return res.status(201).json({
      message: "Solicitação de criação de editora enviada para aprovação do Super Admin!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao solicitar editora:", error);
    return res.status(500).json({ error: "Erro ao enviar solicitação de editora." });
  }
});

// Super Admin: listar todas as solicitações de novas editoras
router.get("/", verifyToken, requireSuperAdmin, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT s.*, u.nome AS solicitante_nome, u.email AS solicitante_email
       FROM solicitacoes_editoras s
       JOIN usuarios u ON u.id = s.id_usuario_solicitante
       ORDER BY s.created_at DESC`
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar solicitações para super admin:", error);
    return res.status(500).json({ error: "Erro ao listar solicitações." });
  }
});

// Super Admin: aprovar ou recusar criação de editora
router.patch("/:id/decisao", verifyToken, requireSuperAdmin, async (req, res) => {
  const solId = Number(req.params.id);
  const { status, motivo_recusa = "" } = req.body || {};

  if (!["aprovada", "recusada"].includes(status)) {
    return res.status(400).json({ error: "Decisão deve ser 'aprovada' ou 'recusada'." });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [rows] = await conn.query(
      "SELECT * FROM solicitacoes_editoras WHERE id = ? FOR UPDATE",
      [solId]
    );
    if (rows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ error: "Solicitação não encontrada." });
    }

    const sol = rows[0];
    if (sol.status !== "aguardando_avaliacao") {
      await conn.rollback();
      return res.status(400).json({ error: "Esta solicitação já foi avaliada." });
    }

    let createdEmpresaId = null;

    if (status === "aprovada") {
      const randomPassHash = await bcrypt.hash(`hub_${Date.now()}_${sol.id}`, 10);
      const [empRes] = await conn.query(
        `INSERT INTO empresas (cnpj, nome, email, senha, razao_social, ativo)
         VALUES (?, ?, ?, ?, ?, 1)`,
        [sol.cnpj, sol.nome, sol.email, randomPassHash, sol.razao_social]
      );
      createdEmpresaId = empRes.insertId;

      // Vincula o solicitante como admin da nova base
      await conn.query(
        `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo, ativo)
         VALUES (?, ?, 'admin', 1)`,
        [sol.id_usuario_solicitante, createdEmpresaId]
      );
    }

    await conn.query(
      `UPDATE solicitacoes_editoras
       SET status = ?, motivo_recusa = ?, id_empresa_criada = ?, avaliado_por = ?
       WHERE id = ?`,
      [
        status,
        status === "recusada" ? String(motivo_recusa || "").trim() || null : null,
        createdEmpresaId,
        req.user.id,
        solId,
      ]
    );

    await conn.commit();
    return res.json({
      message:
        status === "aprovada"
          ? `Editora "${sol.nome}" aprovada e base criada com sucesso!`
          : "Solicitação recusada.",
      id_empresa: createdEmpresaId,
    });
  } catch (error) {
    await conn.rollback();
    console.error("Erro ao decidir solicitação de editora:", error);
    return res.status(500).json({ error: "Erro ao processar decisão da solicitação." });
  } finally {
    conn.release();
  }
});

module.exports = router;

