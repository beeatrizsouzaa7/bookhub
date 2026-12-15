const express = require("express");
const bcrypt = require("bcryptjs");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");
const { requireSuperAdmin } = require("../middlewares/tenant");

const router = express.Router();
const saltRounds = 10;

const DEFAULT_MODULES = [
  "publicacoes",
  "edicoes",
  "textos",
  "revisao",
  "usuarios",
  "departamentos",
  "monetizacao",
  "empresas",
];

function buildDefaultPermissions(cargo) {
  return DEFAULT_MODULES.map((modulo) => {
    if (cargo === "super_admin") {
      return { cargo, modulo, pode_ver: 1, pode_criar: 1, pode_editar: 1, pode_excluir: 1 };
    }
    if (cargo === "admin") {
      const isEmpresas = modulo === "empresas";
      return {
        cargo,
        modulo,
        pode_ver: 1,
        pode_criar: isEmpresas ? 0 : 1,
        pode_editar: 1,
        pode_excluir: isEmpresas ? 0 : 1,
      };
    }
    const canWrite = ["publicacoes", "edicoes", "textos"].includes(modulo) ? 1 : 0;
    return {
      cargo,
      modulo,
      pode_ver: ["usuarios", "departamentos", "empresas"].includes(modulo) ? 0 : 1,
      pode_criar: canWrite,
      pode_editar: canWrite,
      pode_excluir: 0,
    };
  });
}

// Middleware: permite super_admin global OU admin da base informada
async function requireAdminScope(req, res, next) {
  if (req.user && req.user.is_super_admin) {
    req.adminScope = { isSuperAdmin: true, id_empresa: Number(req.query.id_empresa || req.body?.id_empresa || req.header("x-empresa-id")) || null };
    return next();
  }

  const empresaId = Number(req.header("x-empresa-id") || req.query.id_empresa || req.body?.id_empresa);
  if (!empresaId) {
    return res.status(403).json({ error: "Acesso restrito a administradores." });
  }

  try {
    const [rows] = await pool.query(
      "SELECT cargo, ativo FROM usuario_empresa WHERE id_usuario = ? AND id_empresa = ?",
      [req.user.id, empresaId]
    );
    if (rows.length === 0 || !rows[0].ativo || !["admin", "super_admin"].includes(rows[0].cargo)) {
      return res.status(403).json({ error: "Permissão insuficiente para acessar o Painel de Admin." });
    }
    req.adminScope = { isSuperAdmin: false, id_empresa: empresaId };
    return next();
  } catch (error) {
    console.error("Erro ao validar escopo admin:", error);
    return res.status(500).json({ error: "Erro ao validar permissão administrativa." });
  }
}

router.use(verifyToken, requireAdminScope);

// Resumo numérico para os cards do Painel de Admin
router.get("/resumo", async (req, res) => {
  try {
    const empresaId = req.adminScope.id_empresa;
    const [[{ total_empresas }]] = await pool.query(
      req.adminScope.isSuperAdmin
        ? "SELECT COUNT(*) AS total_empresas FROM empresas"
        : "SELECT COUNT(*) AS total_empresas FROM usuario_empresa WHERE id_usuario = ? AND ativo = 1",
      req.adminScope.isSuperAdmin ? [] : [req.user.id]
    );

    const [[{ total_usuarios }]] = await pool.query(
      req.adminScope.isSuperAdmin
        ? "SELECT COUNT(*) AS total_usuarios FROM usuarios"
        : "SELECT COUNT(*) AS total_usuarios FROM usuario_empresa WHERE id_empresa = ?",
      req.adminScope.isSuperAdmin ? [] : [empresaId]
    );

    const [[{ total_departamentos }]] = await pool.query(
      empresaId
        ? "SELECT COUNT(*) AS total_departamentos FROM departamentos WHERE id_empresa = ?"
        : "SELECT COUNT(*) AS total_departamentos FROM departamentos",
      empresaId ? [empresaId] : []
    );

    const [[{ total_publicacoes }]] = await pool.query(
      empresaId
        ? "SELECT COUNT(*) AS total_publicacoes FROM publicacoes WHERE id_empresa = ?"
        : "SELECT COUNT(*) AS total_publicacoes FROM publicacoes",
      empresaId ? [empresaId] : []
    );

    const [[{ total_edicoes }]] = await pool.query(
      empresaId
        ? "SELECT COUNT(*) AS total_edicoes FROM edicoes WHERE id_empresa = ?"
        : "SELECT COUNT(*) AS total_edicoes FROM edicoes",
      empresaId ? [empresaId] : []
    );

    const [[textoStats]] = await pool.query(
      empresaId
        ? "SELECT COUNT(*) AS total_textos, CEIL(COALESCE(SUM(CHAR_LENGTH(conteudo)), 0) / 1800) AS total_paginas FROM textos WHERE id_empresa = ?"
        : "SELECT COUNT(*) AS total_textos, CEIL(COALESCE(SUM(CHAR_LENGTH(conteudo)), 0) / 1800) AS total_paginas FROM textos",
      empresaId ? [empresaId] : []
    );

    const [[{ total_assinantes }]] = await pool.query(
      empresaId
        ? "SELECT COUNT(*) AS total_assinantes FROM assinaturas WHERE id_empresa = ? AND status = 'ativa'"
        : "SELECT COUNT(*) AS total_assinantes FROM assinaturas WHERE status = 'ativa'",
      empresaId ? [empresaId] : []
    );

    const [[{ total_autores }]] = await pool.query(
      empresaId
        ? "SELECT COUNT(DISTINCT u.id) AS total_autores FROM usuarios u JOIN usuario_empresa ue ON ue.id_usuario = u.id WHERE ue.id_empresa = ? AND u.tipo_perfil IN ('escritora', 'ambos')"
        : "SELECT COUNT(*) AS total_autores FROM usuarios WHERE tipo_perfil IN ('escritora', 'ambos')",
      empresaId ? [empresaId] : []
    );

    const [[{ total_leitores }]] = await pool.query(
      empresaId
        ? "SELECT COUNT(DISTINCT u.id) AS total_leitores FROM usuarios u JOIN usuario_empresa ue ON ue.id_usuario = u.id WHERE ue.id_empresa = ? AND u.tipo_perfil = 'leitora'"
        : "SELECT COUNT(*) AS total_leitores FROM usuarios WHERE tipo_perfil = 'leitora'",
      empresaId ? [empresaId] : []
    );

    return res.json({
      total_empresas,
      total_usuarios,
      total_departamentos,
      total_publicacoes,
      total_edicoes: Number(total_edicoes || 0),
      total_textos: Number(textoStats?.total_textos || 0),
      total_paginas: Number(textoStats?.total_paginas || 0),
      total_assinantes: Number(total_assinantes || 0),
      total_autores: Number(total_autores || 0),
      total_leitores: Number(total_leitores || 0),
    });
  } catch (error) {
    console.error("Erro no resumo admin:", error);
    return res.status(500).json({ error: "Erro ao carregar resumo." });
  }
});

// Listar usuários (global para super_admin; filtrado por base para admin)
router.get("/usuarios", async (req, res) => {
  try {
    const empresaId = req.adminScope.id_empresa;

    if (req.adminScope.isSuperAdmin && !req.query.only_base) {
      const [users] = await pool.query(
        `SELECT id, nome, email, telefone, cpf, is_super_admin, tipo_perfil, ativo, created_at
         FROM usuarios
         ORDER BY id DESC`
      );
      const [links] = await pool.query(
        `SELECT ue.id_usuario, ue.id_empresa, e.nome AS nome_base, ue.cargo, ue.id_departamento, d.nome AS nome_departamento, ue.ativo
         FROM usuario_empresa ue
         JOIN empresas e ON e.id = ue.id_empresa
         LEFT JOIN departamentos d ON d.id = ue.id_departamento`
      );

      const map = {};
      for (const l of links) {
        if (!map[l.id_usuario]) map[l.id_usuario] = [];
        map[l.id_usuario].push(l);
      }

      return res.json(users.map((u) => ({ ...u, vinculos: map[u.id] || [] })));
    }

    const [rows] = await pool.query(
      `SELECT u.id, u.nome, u.email, u.telefone, u.cpf, u.is_super_admin, u.tipo_perfil, u.ativo,
              ue.id_empresa, e.nome AS nome_base, ue.cargo, ue.id_departamento, d.nome AS nome_departamento
       FROM usuario_empresa ue
       JOIN usuarios u ON u.id = ue.id_usuario
       JOIN empresas e ON e.id = ue.id_empresa
       LEFT JOIN departamentos d ON d.id = ue.id_departamento
       WHERE ue.id_empresa = ?
       ORDER BY u.nome ASC`,
      [empresaId]
    );
    return res.json(rows.map((r) => ({
      ...r,
      vinculos: [{ id_empresa: r.id_empresa, nome_base: r.nome_base, cargo: r.cargo, id_departamento: r.id_departamento, nome_departamento: r.nome_departamento }],
    })));
  } catch (error) {
    console.error("Erro ao listar usuários no admin:", error);
    return res.status(500).json({ error: "Erro ao listar usuários." });
  }
});

// Criar usuário completo no painel (já vinculando base, cargo e departamento)
router.post("/usuarios", async (req, res) => {
  const {
    nome,
    email,
    senha,
    telefone,
    cpf,
    tipo_perfil = "leitora",
    is_super_admin = 0,
    id_empresa,
    cargo = "usuario",
    id_departamento,
  } = req.body;

  if (!nome || !email || !senha || !cpf) {
    return res.status(400).json({ error: "Campos obrigatórios: nome, email, senha e cpf." });
  }
  if (String(cpf).replace(/\D/g, "").length !== 11) {
    return res.status(400).json({ error: "CPF inválido. Informe 11 dígitos." });
  }
  if (String(senha).length < 6) {
    return res.status(400).json({ error: "A senha deve ter pelo menos 6 caracteres." });
  }
  if ((is_super_admin || cargo === "super_admin") && !req.user.is_super_admin) {
    return res.status(403).json({ error: "Apenas super_admin pode criar outro super_admin." });
  }

  try {
    const [existing] = await pool.query("SELECT id FROM usuarios WHERE email = ? OR cpf = ?", [email, cpf]);
    if (existing.length > 0) {
      return res.status(400).json({ error: "E-mail ou CPF já cadastrado." });
    }

    const hashed = await bcrypt.hash(senha, saltRounds);
    const [result] = await pool.query(
      `INSERT INTO usuarios (nome, email, senha, telefone, cpf, is_super_admin, tipo_perfil)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nome, email, hashed, telefone || null, cpf, req.user.is_super_admin && is_super_admin ? 1 : 0, tipo_perfil]
    );

    const userId = result.insertId;
    const targetEmpresa = req.adminScope.isSuperAdmin ? Number(id_empresa) : req.adminScope.id_empresa;

    if (targetEmpresa) {
      await pool.query(
        `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo, id_departamento, ativo)
         VALUES (?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE cargo = VALUES(cargo), id_departamento = VALUES(id_departamento), ativo = 1`,
        [userId, targetEmpresa, cargo, id_departamento || null]
      );
    }

    return res.status(201).json({ message: "Usuário criado com sucesso!", id: userId });
  } catch (error) {
    console.error("Erro ao criar usuário no admin:", error);
    return res.status(500).json({ error: "Erro ao criar usuário." });
  }
});

// Atualizar usuário e vínculo (base, cargo, departamento)
router.put("/usuarios/:id", async (req, res) => {
  const { id } = req.params;
  const { nome, telefone, tipo_perfil, ativo, is_super_admin, id_empresa, cargo, id_departamento } = req.body;

  if ((is_super_admin || cargo === "super_admin") && !req.user.is_super_admin) {
    return res.status(403).json({ error: "Apenas super_admin pode atribuir cargo super_admin." });
  }

  try {
    await pool.query(
      `UPDATE usuarios
       SET nome = COALESCE(?, nome),
           telefone = COALESCE(?, telefone),
           tipo_perfil = COALESCE(?, tipo_perfil),
           ativo = COALESCE(?, ativo),
           is_super_admin = COALESCE(?, is_super_admin)
       WHERE id = ?`,
      [
        nome || null,
        telefone ?? null,
        tipo_perfil || null,
        ativo ?? null,
        req.user.is_super_admin && is_super_admin !== undefined ? (is_super_admin ? 1 : 0) : null,
        id,
      ]
    );

    const targetEmpresa = req.adminScope.isSuperAdmin ? Number(id_empresa) : req.adminScope.id_empresa;
    if (targetEmpresa && cargo) {
      await pool.query(
        `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo, id_departamento, ativo)
         VALUES (?, ?, ?, ?, 1)
         ON DUPLICATE KEY UPDATE cargo = VALUES(cargo), id_departamento = VALUES(id_departamento), ativo = 1`,
        [id, targetEmpresa, cargo, id_departamento || null]
      );
    }

    return res.json({ message: "Usuário atualizado com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    return res.status(500).json({ error: "Erro ao atualizar usuário." });
  }
});

// Excluir usuário (somente super_admin)
router.delete("/usuarios/:id", requireSuperAdmin, async (req, res) => {
  const { id } = req.params;
  if (Number(id) === req.user.id) {
    return res.status(400).json({ error: "Você não pode excluir seu próprio usuário." });
  }

  try {
    const [result] = await pool.query("DELETE FROM usuarios WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Usuário não encontrado." });
    }
    return res.json({ message: "Usuário excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir usuário:", error);
    return res.status(500).json({ error: "Erro ao excluir usuário." });
  }
});

// Departamentos
router.get("/departamentos", async (req, res) => {
  const empresaId = req.adminScope.isSuperAdmin
    ? Number(req.query.id_empresa) || null
    : req.adminScope.id_empresa;

  try {
    let sql = `
      SELECT d.*, e.nome AS nome_base
      FROM departamentos d
      JOIN empresas e ON e.id = d.id_empresa
    `;
    const params = [];
    if (empresaId) {
      sql += " WHERE d.id_empresa = ?";
      params.push(empresaId);
    }
    sql += " ORDER BY e.nome ASC, d.nome ASC";

    const [rows] = await pool.query(sql, params);
    return res.json(rows);
  } catch (error) {
    console.error("Erro ao listar departamentos:", error);
    return res.status(500).json({ error: "Erro ao listar departamentos." });
  }
});

router.post("/departamentos", async (req, res) => {
  const { id_empresa, nome, descricao } = req.body;
  const targetEmpresa = req.adminScope.isSuperAdmin ? Number(id_empresa) : req.adminScope.id_empresa;

  if (!targetEmpresa || !nome) {
    return res.status(400).json({ error: "Informe id_empresa e nome do departamento." });
  }

  try {
    const [result] = await pool.query(
      "INSERT INTO departamentos (id_empresa, nome, descricao) VALUES (?, ?, ?)",
      [targetEmpresa, nome, descricao || null]
    );
    return res.status(201).json({ message: "Departamento criado com sucesso!", id: result.insertId });
  } catch (error) {
    console.error("Erro ao criar departamento:", error);
    return res.status(500).json({ error: "Erro ao criar departamento." });
  }
});

router.put("/departamentos/:id", async (req, res) => {
  const { id } = req.params;
  const { nome, descricao, ativo } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE departamentos
       SET nome = COALESCE(?, nome),
           descricao = COALESCE(?, descricao),
           ativo = COALESCE(?, ativo)
       WHERE id = ?`,
      [nome || null, descricao ?? null, ativo ?? null, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Departamento não encontrado." });
    }
    return res.json({ message: "Departamento atualizado!" });
  } catch (error) {
    console.error("Erro ao atualizar departamento:", error);
    return res.status(500).json({ error: "Erro ao atualizar departamento." });
  }
});

router.delete("/departamentos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await pool.query("DELETE FROM departamentos WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Departamento não encontrado." });
    }
    return res.json({ message: "Departamento excluído!" });
  } catch (error) {
    console.error("Erro ao excluir departamento:", error);
    return res.status(500).json({ error: "Erro ao excluir departamento." });
  }
});

// Permissões por Cargo e Módulo
router.get("/permissoes", async (req, res) => {
  const empresaId = req.adminScope.isSuperAdmin
    ? Number(req.query.id_empresa)
    : req.adminScope.id_empresa;

  if (!empresaId) {
    return res.json([]);
  }

  try {
    const [rows] = await pool.query(
      "SELECT cargo, modulo, pode_ver, pode_criar, pode_editar, pode_excluir FROM permissoes_cargo WHERE id_empresa = ?",
      [empresaId]
    );

    const existingMap = new Map(rows.map((r) => [`${r.cargo}:${r.modulo}`, r]));
    const fullMatrix = ["super_admin", "admin", "usuario"].flatMap((cargo) =>
      buildDefaultPermissions(cargo).map((def) => existingMap.get(`${cargo}:${def.modulo}`) || def)
    );

    return res.json(fullMatrix);
  } catch (error) {
    console.error("Erro ao buscar permissões:", error);
    return res.status(500).json({ error: "Erro ao buscar permissões." });
  }
});

router.put("/permissoes", async (req, res) => {
  const { id_empresa, cargo, modulo, pode_ver, pode_criar, pode_editar, pode_excluir } = req.body;
  const targetEmpresa = req.adminScope.isSuperAdmin ? Number(id_empresa) : req.adminScope.id_empresa;

  if (!targetEmpresa || !cargo || !modulo) {
    return res.status(400).json({ error: "Informe id_empresa, cargo e modulo." });
  }
  if (cargo === "super_admin" && !req.user.is_super_admin) {
    return res.status(403).json({ error: "Apenas super_admin pode alterar permissões de super_admin." });
  }

  try {
    await pool.query(
      `INSERT INTO permissoes_cargo (id_empresa, cargo, modulo, pode_ver, pode_criar, pode_editar, pode_excluir)
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         pode_ver = VALUES(pode_ver),
         pode_criar = VALUES(pode_criar),
         pode_editar = VALUES(pode_editar),
         pode_excluir = VALUES(pode_excluir)`,
      [targetEmpresa, cargo, modulo, pode_ver ? 1 : 0, pode_criar ? 1 : 0, pode_editar ? 1 : 0, pode_excluir ? 1 : 0]
    );

    return res.json({ message: "Permissão salva com sucesso!" });
  } catch (error) {
    console.error("Erro ao salvar permissão:", error);
    return res.status(500).json({ error: "Erro ao salvar permissão." });
  }
});

// Permissões individuais por Usuário + Departamento (sobrescreve ou complementa o cargo)
router.get("/permissoes-usuario", async (req, res) => {
  const empresaId = req.adminScope.isSuperAdmin
    ? Number(req.query.id_empresa)
    : req.adminScope.id_empresa;
  const usuarioId = Number(req.query.id_usuario);
  const departamentoId = req.query.id_departamento ? Number(req.query.id_departamento) : null;

  if (!empresaId || !usuarioId) {
    return res.json([]);
  }

  try {
    const [rows] = await pool.query(
      `SELECT modulo, pode_ver, pode_criar, pode_editar, pode_excluir
       FROM permissoes_usuario
       WHERE id_empresa = ? AND id_usuario = ?
         AND (id_departamento = ? OR (? IS NULL AND id_departamento IS NULL))`,
      [empresaId, usuarioId, departamentoId, departamentoId]
    );

    const map = new Map(rows.map((r) => [r.modulo, r]));
    const matrix = DEFAULT_MODULES.map(
      (modulo) =>
        map.get(modulo) || {
          modulo,
          pode_ver: 0,
          pode_criar: 0,
          pode_editar: 0,
          pode_excluir: 0,
        }
    );

    return res.json(matrix);
  } catch (error) {
    console.error("Erro ao buscar permissões do usuário:", error);
    return res.status(500).json({ error: "Erro ao buscar permissões do usuário." });
  }
});

router.put("/permissoes-usuario", async (req, res) => {
  const { id_empresa, id_usuario, id_departamento, modulo, pode_ver, pode_criar, pode_editar, pode_excluir } = req.body;
  const targetEmpresa = req.adminScope.isSuperAdmin ? Number(id_empresa) : req.adminScope.id_empresa;
  const depId = id_departamento ? Number(id_departamento) : null;

  if (!targetEmpresa || !id_usuario || !modulo) {
    return res.status(400).json({ error: "Informe id_empresa, id_usuario e modulo." });
  }

  try {
    const [existing] = await pool.query(
      `SELECT id FROM permissoes_usuario
       WHERE id_empresa = ? AND id_usuario = ? AND modulo = ?
         AND (id_departamento = ? OR (? IS NULL AND id_departamento IS NULL))`,
      [targetEmpresa, id_usuario, modulo, depId, depId]
    );

    if (existing.length > 0) {
      await pool.query(
        `UPDATE permissoes_usuario
         SET pode_ver = ?, pode_criar = ?, pode_editar = ?, pode_excluir = ?
         WHERE id = ?`,
        [pode_ver ? 1 : 0, pode_criar ? 1 : 0, pode_editar ? 1 : 0, pode_excluir ? 1 : 0, existing[0].id]
      );
    } else {
      await pool.query(
        `INSERT INTO permissoes_usuario
           (id_empresa, id_usuario, id_departamento, modulo, pode_ver, pode_criar, pode_editar, pode_excluir)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [targetEmpresa, id_usuario, depId, modulo, pode_ver ? 1 : 0, pode_criar ? 1 : 0, pode_editar ? 1 : 0, pode_excluir ? 1 : 0]
      );
    }

    return res.json({ message: "Permissão do usuário salva com sucesso!" });
  } catch (error) {
    console.error("Erro ao salvar permissão do usuário:", error);
    return res.status(500).json({ error: "Erro ao salvar permissão do usuário." });
  }
});

router.get("/financeiro", verifyToken, async (req, res) => {
  try {
    const [assRes] = await pool.query(
      `SELECT COUNT(*) AS total_ativas, COALESCE(SUM(p.preco_mensal), 0) AS receita_mensal
       FROM assinaturas a
       JOIN planos_assinatura p ON p.id = a.id_plano
       WHERE a.status = 'ativa'`
    );
    const [compRes] = await pool.query(
      `SELECT COUNT(*) AS total_compras, COALESCE(SUM(valor_pago), 0) AS receita_compras
       FROM compras_individuais
       WHERE status_pagamento = 'pago'`
    );
    const [planos] = await pool.query(
      `SELECT p.id, p.nome, p.preco_mensal, p.moeda, e.nome AS nome_base
       FROM planos_assinatura p
       LEFT JOIN empresas e ON e.id = p.id_empresa
       WHERE p.ativo = 1
       ORDER BY p.id DESC
       LIMIT 20`
    );
    const [compras] = await pool.query(
      `SELECT c.id, c.valor_pago, c.moeda, c.status_pagamento, c.created_at,
              u.nome AS comprador_nome, e.nome AS nome_base
       FROM compras_individuais c
       LEFT JOIN usuarios u ON u.id = c.id_usuario
       LEFT JOIN empresas e ON e.id = c.id_empresa
       ORDER BY c.id DESC
       LIMIT 15`
    );

    return res.json({
      assinaturas_ativas: Number(assRes[0]?.total_ativas || 0),
      receita_assinaturas: Number(assRes[0]?.receita_mensal || 0),
      total_compras: Number(compRes[0]?.total_compras || 0),
      receita_compras: Number(compRes[0]?.receita_compras || 0),
      planos,
      compras_recentes: compras,
    });
  } catch (error) {
    console.error("Erro ao carregar financeiro:", error);
    return res.status(500).json({ error: "Erro ao carregar dados financeiros." });
  }
});

module.exports = router;

