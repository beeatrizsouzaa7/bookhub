const express = require("express");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireTenant } = require("../middlewares/tenant");

const router = express.Router();
router.use(verifyToken, requireTenant);

// Listar planos de assinatura da base atual
router.get("/planos", async (req, res) => {
  const { id_publicacao } = req.query;

  try {
    let sql = "SELECT * FROM planos_assinatura WHERE id_empresa = ? AND ativo = 1";
    const params = [req.tenant.id_empresa];

    if (id_publicacao) {
      sql += " AND id_publicacao = ?";
      params.push(id_publicacao);
    }

    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar planos:", error);
    return res.status(500).json({ error: "Erro ao listar planos." });
  }
});

// Criar plano de assinatura
router.post("/planos", async (req, res) => {
  const { id_publicacao, nome, descricao, preco_mensal, moeda = "BRL", beneficios_json } = req.body;

  if (!nome || preco_mensal === undefined) {
    return res.status(400).json({ error: "Campos obrigatórios: nome e preco_mensal." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO planos_assinatura
         (id_empresa, id_publicacao, nome, descricao, preco_mensal, moeda, beneficios_json)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        req.tenant.id_empresa,
        id_publicacao || null,
        nome,
        descricao || null,
        preco_mensal,
        moeda,
        beneficios_json ? JSON.stringify(beneficios_json) : null,
      ]
    );

    return res.status(201).json({
      message: "Plano criado com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar plano:", error);
    return res.status(500).json({ error: "Erro ao criar plano." });
  }
});

// Assinar um plano
router.post("/assinaturas", async (req, res) => {
  const { id_plano, status = "ativa" } = req.body;
  if (!id_plano) {
    return res.status(400).json({ error: "Informe id_plano." });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO assinaturas (id_empresa, id_usuario, id_plano, status, inicio_em)
       VALUES (?, ?, ?, ?, NOW())`,
      [req.tenant.id_empresa, req.user.id, id_plano, status]
    );

    return res.status(201).json({
      message: "Assinatura registrada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao registrar assinatura:", error);
    return res.status(500).json({ error: "Erro ao registrar assinatura." });
  }
});

// Compra individual de edição ou texto
router.post("/compras", async (req, res) => {
  const { id_edicao, id_texto, valor_pago, moeda = "BRL", status_pagamento = "pago" } = req.body;

  if ((!id_edicao && !id_texto) || valor_pago === undefined) {
    return res.status(400).json({
      error: "Informe valor_pago e id_edicao ou id_texto.",
    });
  }

  try {
    const [result] = await pool.query(
      `INSERT INTO compras_individuais
         (id_empresa, id_usuario, id_edicao, id_texto, valor_pago, moeda, status_pagamento)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.tenant.id_empresa, req.user.id, id_edicao || null, id_texto || null, valor_pago, moeda, status_pagamento]
    );

    return res.status(201).json({
      message: "Compra registrada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao registrar compra:", error);
    return res.status(500).json({ error: "Erro ao registrar compra." });
  }
});

module.exports = router;

