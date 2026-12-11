const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireSuperAdmin, requireTenant, requireRole } = require("../middlewares/tenant");

const router = express.Router();
const saltRounds = 10;

function isValidCNPJ(value = "") {
  const cnpj = String(value).replace(/\D/g, "");
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

  const calcDigit = (base, weights) => {
    let sum = 0;
    for (let i = 0; i < weights.length; i++) {
      sum += Number(base[i]) * weights[i];
    }
    const rem = sum % 11;
    return rem < 2 ? 0 : 11 - rem;
  };

  const w1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const w2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  if (calcDigit(cnpj, w1) !== Number(cnpj[12])) return false;
  return calcDigit(cnpj, w2) === Number(cnpj[13]);
}

// Listar bases (super_admin vê todas; demais usuários veem apenas as vinculadas)
router.get("/", verifyToken, async (req, res) => {
  try {
    if (req.user.is_super_admin) {
      const [rows] = await pool.query(
        "SELECT id, cnpj, nome, email, razao_social, ativo, created_at FROM empresas ORDER BY nome ASC"
      );
      return res.json(rows);
    }

    const [rows] = await pool.query(
      `SELECT e.id, e.cnpj, e.nome, e.email, e.razao_social, e.ativo, ue.cargo
       FROM empresas e
       JOIN usuario_empresa ue ON ue.id_empresa = e.id
       WHERE ue.id_usuario = ? AND ue.ativo = 1 AND e.ativo = 1
       ORDER BY e.nome ASC`,
      [req.user.id]
    );
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar empresas:", error);
    return res.status(500).json({ error: "Erro ao listar empresas." });
  }
});

// Criar nova base/empresa (somente super_admin)
router.post("/", verifyToken, requireSuperAdmin, async (req, res) => {
  const { cnpj, nome, email, senha, razao_social } = req.body;

  if (!cnpj || !nome || !email || !senha || !razao_social) {
    return res.status(400).json({
      error: "Campos obrigatórios: cnpj, nome, email, senha e razao_social.",
    });
  }

  if (!isValidCNPJ(cnpj)) {
    return res.status(400).json({ error: "CNPJ inválido." });
  }

  try {
    const hashedPassword = await bcrypt.hash(senha, saltRounds);
    const [result] = await pool.query(
      `INSERT INTO empresas (cnpj, nome, email, senha, razao_social)
       VALUES (?, ?, ?, ?, ?)`,
      [cnpj, nome, email, hashedPassword, razao_social]
    );

    return res.status(201).json({
      message: "Base criada com sucesso!",
      id: result.insertId,
    });
  } catch (error) {
    console.error("Erro ao criar empresa:", error);
    return res.status(500).json({ error: "Erro ao criar empresa." });
  }
});

// Atualizar dados da base atual (super_admin ou admin da própria base)
router.put("/atual", verifyToken, requireTenant, requireRole("admin"), async (req, res) => {
  const { nome, email, razao_social, ativo } = req.body;

  try {
    await pool.query(
      `UPDATE empresas
       SET nome = COALESCE(?, nome),
           email = COALESCE(?, email),
           razao_social = COALESCE(?, razao_social),
           ativo = COALESCE(?, ativo)
       WHERE id = ?`,
      [nome || null, email || null, razao_social || null, ativo ?? null, req.tenant.id_empresa]
    );

    return res.json({ message: "Base atualizada com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar base:", error);
    return res.status(500).json({ error: "Erro ao atualizar base." });
  }
});

// Editar qualquer base/empresa por ID (somente super_admin)
router.put("/:id", verifyToken, requireSuperAdmin, async (req, res) => {
  const { id } = req.params;
  const { cnpj, nome, email, senha, razao_social, ativo } = req.body;

  if (cnpj && !isValidCNPJ(cnpj)) {
    return res.status(400).json({ error: "CNPJ inválido." });
  }

  try {
    let hashedPassword = null;
    if (senha) {
      hashedPassword = await bcrypt.hash(senha, saltRounds);
    }

    const [result] = await pool.query(
      `UPDATE empresas
       SET cnpj = COALESCE(?, cnpj),
           nome = COALESCE(?, nome),
           email = COALESCE(?, email),
           senha = COALESCE(?, senha),
           razao_social = COALESCE(?, razao_social),
           ativo = COALESCE(?, ativo)
       WHERE id = ?`,
      [
        cnpj || null,
        nome || null,
        email || null,
        hashedPassword,
        razao_social || null,
        ativo ?? null,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Base não encontrada." });
    }

    return res.json({ message: "Base atualizada com sucesso!" });
  } catch (error) {
    console.error("Erro ao editar base:", error);
    return res.status(500).json({ error: "Erro ao editar base." });
  }
});

// Excluir qualquer base/empresa por ID (somente super_admin)
router.delete("/:id", verifyToken, requireSuperAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query("DELETE FROM empresas WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Base não encontrada." });
    }

    return res.json({ message: "Base excluída com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir base:", error);
    return res.status(500).json({ error: "Erro ao excluir base." });
  }
});

module.exports = router;

