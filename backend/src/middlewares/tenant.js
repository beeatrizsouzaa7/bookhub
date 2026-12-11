const pool = require("../config/database");

/**
 * Resolve o tenant (empresa/base) a partir do header `x-empresa-id` (ou query/body `id_empresa`).
 * - super_admin (usuarios.is_super_admin = 1 ou cargo = 'super_admin') acessa qualquer base ativa.
 * - admin e usuario só acessam bases em que possuem vínculo ativo em `usuario_empresa`.
 */
const requireTenant = async (req, res, next) => {
  const rawEmpresaId =
    req.header("x-empresa-id") ||
    req.query.id_empresa ||
    (req.body && req.body.id_empresa);

  if (!rawEmpresaId) {
    return res.status(400).json({
      error: "Base (id_empresa) não informada. Envie o header x-empresa-id.",
    });
  }

  const empresaId = Number(rawEmpresaId);
  if (!Number.isInteger(empresaId) || empresaId <= 0) {
    return res.status(400).json({ error: "id_empresa inválido." });
  }

  try {
    const [empresas] = await pool.query(
      "SELECT id, nome, ativo FROM empresas WHERE id = ?",
      [empresaId]
    );

    if (empresas.length === 0 || !empresas[0].ativo) {
      return res.status(404).json({ error: "Base não encontrada ou inativa." });
    }

    if (req.user.is_super_admin) {
      req.tenant = {
        id_empresa: empresaId,
        nome: empresas[0].nome,
        cargo: "super_admin",
      };
      return next();
    }

    const [vinculos] = await pool.query(
      `SELECT cargo, ativo
       FROM usuario_empresa
       WHERE id_usuario = ? AND id_empresa = ?`,
      [req.user.id, empresaId]
    );

    if (vinculos.length === 0 || !vinculos[0].ativo) {
      return res.status(403).json({
        error: "Você não possui vínculo ativo com esta base.",
      });
    }

    req.tenant = {
      id_empresa: empresaId,
      nome: empresas[0].nome,
      cargo: vinculos[0].cargo,
    };

    return next();
  } catch (error) {
    console.error("Erro no middleware de tenant:", error);
    return res.status(500).json({ error: "Erro ao validar acesso à base." });
  }
};

/**
 * Restringe a rota aos cargos informados (ex: requireRole('super_admin', 'admin')).
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (req.user && req.user.is_super_admin) {
      return next();
    }

    if (!req.tenant || !allowedRoles.includes(req.tenant.cargo)) {
      return res.status(403).json({
        error: "Permissão insuficiente para executar esta ação.",
      });
    }

    return next();
  };
};

/**
 * Exige que o usuário seja super_admin global.
 */
const requireSuperAdmin = (req, res, next) => {
  if (!req.user || !req.user.is_super_admin) {
    return res.status(403).json({
      error: "Acesso restrito ao super_admin.",
    });
  }
  return next();
};

module.exports = {
  requireTenant,
  requireRole,
  requireSuperAdmin,
};

