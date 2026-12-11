const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");

const router = express.Router();
const saltRounds = 10;

async function getUserBases(userId, isSuperAdmin) {
  const [bases] = await pool.query(
    `SELECT
       e.id AS id_empresa,
       e.nome AS nome_base,
       e.razao_social,
       COALESCE(ue.cargo, IF(u.is_super_admin = 1, 'super_admin', NULL)) AS cargo
     FROM usuarios u
     JOIN empresas e ON e.ativo = 1
     LEFT JOIN usuario_empresa ue
       ON ue.id_usuario = u.id
       AND ue.id_empresa = e.id
       AND ue.ativo = 1
     WHERE u.id = ?
       AND (u.is_super_admin = 1 OR ue.id IS NOT NULL)
     ORDER BY e.nome ASC`,
    [userId]
  );

  return bases.map((b) => ({
    ...b,
    cargo: isSuperAdmin ? "super_admin" : b.cargo,
  }));
}

// Registro de usuário (opcionalmente já vinculando a uma base)
router.post("/register", async (req, res) => {
  const {
    nome,
    email,
    senha,
    telefone,
    cpf,
    tipo_perfil = "leitora",
    idioma_preferido = "pt-BR",
    id_empresa,
  } = req.body;

  if (!nome || !email || !senha || !cpf) {
    return res.status(400).json({
      error: "Campos obrigatórios: nome, email, senha e cpf.",
    });
  }

  const cpfDigits = String(cpf).replace(/\D/g, "");
  if (cpfDigits.length !== 11) {
    return res.status(400).json({
      error: "CPF inválido. Informe 11 dígitos.",
    });
  }

  if (telefone) {
    const phoneDigits = String(telefone).replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      return res.status(400).json({
        error: "Telefone inválido. Informe 10 ou 11 dígitos.",
      });
    }
  }

  if (String(senha).length < 6) {
    return res.status(400).json({
      error: "A senha deve ter pelo menos 6 caracteres.",
    });
  }

  try {
    const [existing] = await pool.query(
      "SELECT id FROM usuarios WHERE email = ? OR cpf = ?",
      [email, cpf]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: "E-mail ou CPF já cadastrado." });
    }

    const hashedPassword = await bcrypt.hash(senha, saltRounds);

    const [result] = await pool.query(
      `INSERT INTO usuarios
         (nome, email, senha, telefone, cpf, tipo_perfil)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [nome, email, hashedPassword, telefone || null, cpf, tipo_perfil]
    );

    const userId = result.insertId;

    if (id_empresa) {
      await pool.query(
        `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo)
         VALUES (?, ?, 'usuario')`,
        [userId, id_empresa]
      );
    }

    return res.status(201).json({
      message: "Usuário cadastrado com sucesso!",
      id: userId,
    });
  } catch (error) {
    console.error("Erro ao registrar usuário:", error);
    return res.status(500).json({ error: "Erro ao registrar usuário." });
  }
});

// Login: retorna token, dados do usuário e as bases vinculadas
router.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ error: "Informe email e senha." });
  }

  try {
    const [rows] = await pool.query(
      `SELECT
         id, nome, email, senha, telefone, cpf,
         is_super_admin, tipo_perfil, ativo
       FROM usuarios
       WHERE email = ?`,
      [email]
    );

    if (rows.length === 0) {
      return res.status(400).json({ error: "E-mail ou senha inválidos." });
    }

    const userData = rows[0];

    if (!userData.ativo) {
      return res.status(403).json({ error: "Usuário inativo." });
    }

    const validPassword = await bcrypt.compare(senha, userData.senha);
    if (!validPassword) {
      return res.status(400).json({ error: "E-mail ou senha inválidos." });
    }

    const isSuperAdmin = Boolean(userData.is_super_admin);
    const bases = await getUserBases(userData.id, isSuperAdmin);

    const token = jwt.sign(
      {
        id: userData.id,
        email: userData.email,
        is_super_admin: isSuperAdmin,
      },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    return res.json({
      token,
      user: {
        id: userData.id,
        nome: userData.nome,
        email: userData.email,
        telefone: userData.telefone,
        cpf: userData.cpf,
        is_super_admin: isSuperAdmin,
        tipo_perfil: userData.tipo_perfil,
      },
      bases,
    });
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    return res.status(500).json({ error: "Erro ao fazer login." });
  }
});

// Lista as bases disponíveis para o usuário autenticado
router.get("/bases", verifyToken, async (req, res) => {
  try {
    const bases = await getUserBases(req.user.id, Boolean(req.user.is_super_admin));
    return res.json({ bases });
  } catch (error) {
    console.error("Erro ao buscar bases:", error);
    return res.status(500).json({ error: "Erro ao listar bases do usuário." });
  }
});

// Redefinição de senha
router.post("/reset-password", async (req, res) => {
  const { email, newPassword, confirmPassword } = req.body;

  if (!email || !newPassword || !confirmPassword) {
    return res.status(400).json({ error: "Preencha todos os campos." });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: "As senhas não coincidem." });
  }

  try {
    const [user] = await pool.query("SELECT id FROM usuarios WHERE email = ?", [email]);

    if (user.length === 0) {
      return res.status(200).json({
        message: "Se o e-mail existir, a senha será redefinida.",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, saltRounds);
    await pool.query("UPDATE usuarios SET senha = ? WHERE email = ?", [
      hashedPassword,
      email,
    ]);

    return res.status(200).json({
      message: "Se o e-mail existir, a senha será redefinida.",
    });
  } catch (error) {
    console.error("Erro ao redefinir senha:", error);
    return res.status(500).json({ error: "Erro ao redefinir senha." });
  }
});

module.exports = router;
