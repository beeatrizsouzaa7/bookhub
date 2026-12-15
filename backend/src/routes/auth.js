const express = require("express");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const nodemailer = require("nodemailer");
const pool = require("../config/database");
const verifyToken = require("../middlewares/auth");

const router = express.Router();
const saltRounds = 10;
const VERIFICATION_UPLOAD_DIR = path.join(__dirname, "..", "..", "uploads", "verificacoes");

const uploadVerification = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
});

function verifyWriterToken(token) {
  const decoded = jwt.verify(String(token || ""), process.env.JWT_SECRET);
  if (decoded?.purpose !== "writer_verification" || !decoded?.userId) {
    throw new Error("Token inválido.");
  }
  return decoded;
}

function createMailTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || "true") === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendWriterDecisionEmail({
  nome,
  username,
  pseudonimo,
  genero_escreve,
  tipo_escrita,
  email,
  decision,
  motivo,
}) {
  const transporter = createMailTransporter();
  if (!transporter || !email) return;

  const logoPath = path.join(__dirname, "..", "assets", "fox-logo.png");
  const hasLogo = fs.existsSync(logoPath);
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
  const isApproved = decision === "approve";
  const displayWriter = escapeHtml(pseudonimo || nome);

  const attachments = hasLogo
    ? [
        {
          filename: "hubliterary-logo.png",
          path: logoPath,
          cid: "hubliterary-logo",
          contentDisposition: "inline",
        },
      ]
    : [];

  const html = `
  <div style="margin:0;padding:32px 16px;background-color:#050814;background-image:linear-gradient(rgba(165,180,252,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(165,180,252,0.06) 1px,transparent 1px),radial-gradient(ellipse 75% 60% at 24% 22%,rgba(139,92,246,0.22),transparent 62%),radial-gradient(ellipse 70% 58% at 74% 26%,rgba(59,130,246,0.2),transparent 62%),linear-gradient(160deg,#050814 0%,#090e1d 50%,#0c1020 100%);background-size:48px 48px,48px 48px,100% 100%,100% 100%,100% 100%;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;border-radius:20px;overflow:hidden;border:1px solid rgba(148,163,184,0.22);background-color:rgba(11,16,34,0.92);box-shadow:0 24px 60px rgba(2,6,23,0.65);">
      <tr>
        <td style="padding:28px 30px 26px;background:linear-gradient(135deg,#171133 0%,#1e1b4b 55%,#162447 100%);border-bottom:1px solid rgba(167,139,250,0.2);">
          <table role="presentation" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
            <tr>
              ${
                hasLogo
                  ? `<td style="padding-right:12px;vertical-align:middle;"><img src="cid:hubliterary-logo" alt="HubLiterary" width="40" height="40" style="display:block;border-radius:10px;" /></td>`
                  : ""
              }
              <td style="vertical-align:middle;">
                <div style="font-size:16px;font-weight:800;letter-spacing:0.06em;color:#ffffff;text-transform:uppercase;">HUBLITERARY</div>
                <div style="font-size:12px;color:#cbd5e1;">O seu universo literário</div>
              </td>
            </tr>
          </table>
          <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:${
            isApproved ? "rgba(16,185,129,0.2)" : "rgba(244,63,94,0.2)"
          };border:1px solid ${
            isApproved ? "rgba(52,211,153,0.4)" : "rgba(251,113,133,0.4)"
          };color:${isApproved ? "#a7f3d0" : "#fecdd3"};font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
            ${isApproved ? "Perfil de escritora aprovado" : "Verificação não aprovada"}
          </div>
          <h1 style="margin:0 0 6px;font-size:22px;line-height:1.25;font-weight:700;color:#ffffff;">
            ${
              isApproved
                ? `Bem-vinda ao HUBLITERARY, ${displayWriter}!`
                : `Olá, ${displayWriter} — retorno da sua solicitação`
            }
          </h1>
          <p style="margin:0;font-size:13px;color:#cbd5e1;">
            ${
              isApproved
                ? `Seu acesso de escritora para <strong style="color:#e9d5ff;">${escapeHtml(username || "")}</strong> já está liberado.`
                : `Resultado da análise editorial para <strong style="color:#e9d5ff;">${escapeHtml(username || "")}</strong>.`
            }
          </p>
        </td>
      </tr>

      <tr>
        <td style="padding:24px 30px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-radius:14px;background-color:#11172e;border:1px solid rgba(148,163,184,0.16);padding:16px 18px;">
            <tr>
              <td style="padding:7px 0;width:130px;font-size:12px;font-weight:600;color:#a5b4fc;">Status</td>
              <td style="padding:7px 0;font-size:13px;font-weight:700;color:${
                isApproved ? "#6ee7b7" : "#fda4af"
              };">
                ${isApproved ? "✓ Aprovada como escritora" : "✕ Não aprovada neste momento"}
              </td>
            </tr>
            <tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">Pseudônimo</td>
              <td style="padding:7px 0;font-size:13px;font-weight:600;color:#ffffff;">${escapeHtml(pseudonimo || nome)}</td>
            </tr>
            ${
              username
                ? `<tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">@Usuário</td>
              <td style="padding:7px 0;font-size:13px;color:#e2e8f0;">${escapeHtml(username)}</td>
            </tr>`
                : ""
            }
            ${
              tipo_escrita || genero_escreve
                ? `<tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">Estilo</td>
              <td style="padding:7px 0;">
                ${
                  tipo_escrita
                    ? `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(139,92,246,0.2);border:1px solid rgba(167,139,250,0.32);color:#e9d5ff;font-size:12px;font-weight:600;margin-right:6px;">${escapeHtml(tipo_escrita)}</span>`
                    : ""
                }
                ${
                  genero_escreve
                    ? `<span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(59,130,246,0.18);border:1px solid rgba(147,197,253,0.3);color:#bae6fd;font-size:12px;font-weight:600;">${escapeHtml(genero_escreve)}</span>`
                    : ""
                }
              </td>
            </tr>`
                : ""
            }
          </table>

          <div style="margin-top:16px;border-radius:14px;background-color:#11172e;border:1px solid rgba(148,163,184,0.16);padding:16px 18px;">
            <p style="margin:0;font-size:13px;line-height:1.65;color:#cbd5e1;">
              ${
                isApproved
                  ? "Nossa equipe editorial analisou o seu material e aprovou sua conta. Você já pode entrar no HubLiterary para escrever suas histórias, gerenciar edições e monetizar com seus leitores."
                  : "Nossa equipe editorial analisou o material enviado e, neste momento, sua solicitação não foi aprovada para publicação no HubLiterary."
              }
            </p>
            ${
              motivo
                ? `<div style="margin-top:12px;padding:12px 14px;border-radius:10px;background-color:#070b18;border:1px solid rgba(148,163,184,0.14);font-size:13px;color:#e2e8f0;"><strong style="color:#a5b4fc;">Observação da equipe:</strong> ${escapeHtml(motivo)}</div>`
                : ""
            }
          </div>

          ${
            isApproved
              ? `<div style="margin-top:18px;text-align:center;">
            <a href="${frontendUrl}/login" style="display:inline-block;padding:12px 26px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#ffffff;font-size:13px;font-weight:700;text-decoration:none;">
              Entrar no HUBLITERARY →
            </a>
          </div>`
              : ""
          }
        </td>
      </tr>

      <tr>
        <td style="padding:14px 30px 22px;text-align:center;font-size:11px;color:#64748b;border-top:1px solid rgba(148,163,184,0.12);">
          HubLiterary • O seu universo literário
        </td>
      </tr>
    </table>
  </div>
  `;

  await transporter.sendMail({
    from: `"HubLiterary" <${process.env.SMTP_USER}>`,
    to: email,
    subject: isApproved
      ? "HubLiterary — Seu perfil de escritora foi aprovado!"
      : "HubLiterary — Retorno sobre sua verificação de escritora",
    text: isApproved
      ? `Parabéns, ${pseudonimo || nome}! Seu cadastro de escritora no HubLiterary foi aprovado. Acesse ${frontendUrl}/login para entrar.`
      : `Olá, ${pseudonimo || nome}. Sua solicitação de verificação de escritora no HubLiterary não foi aprovada neste momento.${motivo ? ` Observação: ${motivo}` : ""}`,
    html,
    attachments,
  });
}

async function sendWriterVerificationEmail({
  userId,
  nome,
  username,
  email,
  pseudonimo,
  genero_escreve,
  tipo_escrita,
  file,
  verificationToken,
}) {
  const transporter = createMailTransporter();
  const recipient = process.env.WRITER_VERIFICATION_EMAIL || process.env.SMTP_USER;
  if (!transporter || !recipient) return;

  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:3000").replace(/\/$/, "");
  const reviewUrl = `${frontendUrl}/revisar-escritora?token=${encodeURIComponent(verificationToken)}`;
  const approveUrl = `${reviewUrl}&decision=approve`;
  const rejectUrl = `${reviewUrl}&decision=reject`;

  const logoPath = path.join(__dirname, "..", "assets", "fox-logo.png");
  const hasLogo = fs.existsSync(logoPath);
  const displayWriter = escapeHtml(pseudonimo || nome);
  const fileExt = file ? path.extname(file.originalname).replace(".", "").toUpperCase() || "ARQ" : "";
  const fileSizeKb = file ? Math.max(1, Math.round(file.size / 1024)) : 0;

  const attachments = [];
  if (hasLogo) {
    attachments.push({
      filename: "hubliterary-logo.png",
      path: logoPath,
      cid: "hubliterary-logo",
      contentDisposition: "inline",
    });
  }

  const html = `
  <div style="margin:0;padding:32px 16px;background-color:#050814;background-image:linear-gradient(rgba(165,180,252,0.06) 1px,transparent 1px),linear-gradient(90deg,rgba(165,180,252,0.06) 1px,transparent 1px),radial-gradient(ellipse 75% 60% at 24% 22%,rgba(139,92,246,0.22),transparent 62%),radial-gradient(ellipse 70% 58% at 74% 26%,rgba(59,130,246,0.2),transparent 62%),linear-gradient(160deg,#050814 0%,#090e1d 50%,#0c1020 100%);background-size:48px 48px,48px 48px,100% 100%,100% 100%,100% 100%;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;border-radius:20px;overflow:hidden;border:1px solid rgba(148,163,184,0.22);background-color:rgba(11,16,34,0.92);box-shadow:0 24px 60px rgba(2,6,23,0.65);">
      <tr>
        <td style="padding:28px 30px 26px;background:linear-gradient(135deg,#171133 0%,#1e1b4b 55%,#162447 100%);border-bottom:1px solid rgba(167,139,250,0.2);">
          <table role="presentation" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
            <tr>
              ${
                hasLogo
                  ? `<td style="padding-right:12px;vertical-align:middle;"><img src="cid:hubliterary-logo" alt="HubLiterary" width="40" height="40" style="display:block;border-radius:10px;" /></td>`
                  : ""
              }
              <td style="vertical-align:middle;">
                <div style="font-size:16px;font-weight:800;letter-spacing:0.06em;color:#ffffff;text-transform:uppercase;">HUBLITERARY</div>
                <div style="font-size:12px;color:#cbd5e1;">O seu universo literário</div>
              </td>
            </tr>
          </table>
          <div style="display:inline-block;padding:5px 12px;border-radius:999px;background:rgba(139,92,246,0.22);border:1px solid rgba(196,181,253,0.35);color:#ddd6fe;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:12px;">
            Nova solicitação de escritora
          </div>
          <h1 style="margin:0 0 6px;font-size:22px;line-height:1.25;font-weight:700;color:#ffffff;">
            ${displayWriter} quer escrever no HUBLITERARY
          </h1>
          <p style="margin:0;font-size:13px;color:#cbd5e1;">
            Material enviado por <strong style="color:#e9d5ff;">${escapeHtml(username)}</strong> para verificação editorial.
          </p>
        </td>
      </tr>

      <tr>
        <td style="padding:24px 30px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-radius:14px;background-color:#11172e;border:1px solid rgba(148,163,184,0.16);padding:16px 18px;">
            <tr>
              <td style="padding:7px 0;width:130px;font-size:12px;font-weight:600;color:#a5b4fc;">Nome do perfil</td>
              <td style="padding:7px 0;font-size:13px;color:#f8fafc;">${escapeHtml(nome)} <span style="color:#64748b;">(ID #${userId})</span></td>
            </tr>
            <tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">@Usuário</td>
              <td style="padding:7px 0;font-size:13px;color:#e2e8f0;">${escapeHtml(username)}</td>
            </tr>
            <tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">E-mail</td>
              <td style="padding:7px 0;font-size:13px;"><a href="mailto:${escapeHtml(email)}" style="color:#93c5fd;text-decoration:none;">${escapeHtml(email)}</a></td>
            </tr>
            <tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">Pseudônimo</td>
              <td style="padding:7px 0;font-size:13px;font-weight:600;color:#ffffff;">${escapeHtml(pseudonimo || "-")}</td>
            </tr>
            <tr>
              <td style="padding:7px 0;font-size:12px;font-weight:600;color:#a5b4fc;">Estilo</td>
              <td style="padding:7px 0;">
                <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(139,92,246,0.2);border:1px solid rgba(167,139,250,0.32);color:#e9d5ff;font-size:12px;font-weight:600;margin-right:6px;">
                  ${escapeHtml(tipo_escrita || "-")}
                </span>
                <span style="display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(59,130,246,0.18);border:1px solid rgba(147,197,253,0.3);color:#bae6fd;font-size:12px;font-weight:600;">
                  ${escapeHtml(genero_escreve || "-")}
                </span>
              </td>
            </tr>
          </table>

          ${
            file
              ? `
          <div style="margin-top:16px;border-radius:14px;background-color:#11172e;border:1px solid rgba(148,163,184,0.16);padding:16px 18px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
              <tr>
                <td style="vertical-align:middle;">
                  <span style="display:inline-block;padding:3px 9px;border-radius:6px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#ffffff;font-size:11px;font-weight:700;letter-spacing:0.06em;margin-right:8px;">
                    ${escapeHtml(fileExt)}
                  </span>
                  <span style="font-size:13px;font-weight:600;color:#f8fafc;">${escapeHtml(file.originalname)}</span>
                  <span style="font-size:12px;color:#94a3b8;margin-left:6px;">(${fileSizeKb} KB)</span>
                </td>
                <td style="text-align:right;vertical-align:middle;">
                  <a href="${reviewUrl}" style="display:inline-block;padding:8px 16px;border-radius:999px;background:linear-gradient(135deg,#7c3aed,#4f46e5);color:#ffffff;font-size:12px;font-weight:600;text-decoration:none;">
                    Ler obra no modal →
                  </a>
                </td>
              </tr>
            </table>
          </div>
          `
              : ""
          }

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:18px;">
            <tr>
              <td style="padding-right:6px;" width="50%">
                <a href="${approveUrl}" style="display:block;text-align:center;padding:12px 16px;border-radius:12px;background:#10b981;color:#052e16;font-size:13px;font-weight:700;text-decoration:none;">
                  ✓ Aceitar autora
                </a>
              </td>
              <td style="padding-left:6px;" width="50%">
                <a href="${rejectUrl}" style="display:block;text-align:center;padding:12px 16px;border-radius:12px;background:rgba(244,63,94,0.18);border:1px solid rgba(251,113,133,0.45);color:#fecdd3;font-size:13px;font-weight:700;text-decoration:none;">
                  ✕ Rejeitar autora
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <tr>
        <td style="padding:14px 30px 22px;text-align:center;font-size:11px;color:#64748b;border-top:1px solid rgba(148,163,184,0.12);">
          HubLiterary • O seu universo literário • Responda diretamente para ${escapeHtml(email)}
        </td>
      </tr>
    </table>
  </div>
  `;

  await transporter.sendMail({
    from: `"HubLiterary" <${process.env.SMTP_USER}>`,
    to: recipient,
    replyTo: email,
    subject: `Verificação de Escritora: ${pseudonimo || nome} (${username})`,
    text: [
      `Nova solicitação de verificação de escritora no HubLiterary`,
      ``,
      `Nome: ${nome} (${username})`,
      `E-mail: ${email}`,
      `Pseudônimo: ${pseudonimo || "-"}`,
      `Estilo: ${tipo_escrita || "-"} • ${genero_escreve || "-"}`,
      `Ler obra no modal: ${reviewUrl}`,
      `Aceitar: ${approveUrl}`,
      `Rejeitar: ${rejectUrl}`,
    ].join("\n"),
    html,
    attachments,
  });
}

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
router.post("/register", uploadVerification.single("arquivo"), async (req, res) => {
  const {
    nome,
    username,
    email,
    senha,
    telefone,
    cpf,
    tipo_perfil = "leitora",
    idioma_preferido = "pt-BR",
    id_empresa,
    pseudonimo,
    genero_escreve,
    tipo_escrita,
  } = req.body;

  const cleanUsername = String(username || "")
    .trim()
    .replace(/^@+/, "")
    .toLowerCase();

  if (!nome || !cleanUsername || !email || !senha) {
    return res.status(400).json({
      error: "Campos obrigatórios: nome de exibição, nome de usuário, email e senha.",
    });
  }

  if (!/^[a-z0-9._]{3,30}$/.test(cleanUsername)) {
    return res.status(400).json({
      error: "Nome de usuário inválido. Use de 3 a 30 caracteres (letras, números, . ou _).",
    });
  }

  const formattedUsername = `@${cleanUsername}`;

  if (cpf) {
    const cpfDigits = String(cpf).replace(/\D/g, "");
    if (cpfDigits.length !== 11) {
      return res.status(400).json({
        error: "CPF inválido. Informe 11 dígitos.",
      });
    }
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
    const [existing] = cpf
      ? await pool.query(
          "SELECT id, email, username FROM usuarios WHERE email = ? OR username = ? OR cpf = ?",
          [email, formattedUsername, cpf]
        )
      : await pool.query(
          "SELECT id, email, username FROM usuarios WHERE email = ? OR username = ?",
          [email, formattedUsername]
        );

    if (existing.length > 0) {
      const dupUser = existing.find((u) => u.username === formattedUsername);
      if (dupUser) {
        return res.status(400).json({ error: "Este nome de usuário já está em uso." });
      }
      return res.status(400).json({
        error: cpf ? "E-mail ou CPF já cadastrado." : "E-mail já cadastrado.",
      });
    }

    const hashedPassword = await bcrypt.hash(senha, saltRounds);

    const initialAtivo = tipo_perfil === "escritora" ? 0 : 1;

    const [result] = await pool.query(
      `INSERT INTO usuarios
         (nome, username, email, senha, telefone, cpf, tipo_perfil, pseudonimo, genero_escreve, tipo_escrita, ativo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nome,
        formattedUsername,
        email,
        hashedPassword,
        telefone || null,
        cpf || null,
        tipo_perfil,
        tipo_perfil === "escritora" ? pseudonimo || null : null,
        tipo_perfil === "escritora" ? genero_escreve || null : null,
        tipo_perfil === "escritora" ? tipo_escrita || null : null,
        initialAtivo,
      ]
    );

    const userId = result.insertId;

    if (id_empresa) {
      await pool.query(
        `INSERT INTO usuario_empresa (id_usuario, id_empresa, cargo)
         VALUES (?, ?, 'usuario')`,
        [userId, id_empresa]
      );
    }

    if (tipo_perfil === "escritora") {
      let storedFileName = null;
      if (req.file) {
        fs.mkdirSync(VERIFICATION_UPLOAD_DIR, { recursive: true });
        const safeBase = path.basename(req.file.originalname).replace(/[^a-zA-Z0-9._-]/g, "_");
        storedFileName = `${userId}_${Date.now()}_${safeBase}`;
        fs.writeFileSync(path.join(VERIFICATION_UPLOAD_DIR, storedFileName), req.file.buffer);
      }

      const verificationToken = jwt.sign(
        {
          purpose: "writer_verification",
          userId,
          nome,
          username: formattedUsername,
          email,
          pseudonimo: pseudonimo || "",
          genero_escreve: genero_escreve || "",
          tipo_escrita: tipo_escrita || "",
          storedFileName,
          originalFileName: req.file?.originalname || null,
          mimeType: req.file?.mimetype || null,
        },
        process.env.JWT_SECRET,
        { expiresIn: "14d" }
      );

      try {
        await sendWriterVerificationEmail({
          userId,
          nome,
          username: formattedUsername,
          email,
          pseudonimo,
          genero_escreve,
          tipo_escrita,
          file: req.file || null,
          verificationToken,
        });
      } catch (mailErr) {
        console.error("Erro ao enviar e-mail de verificação de escritora:", mailErr);
      }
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
         id, nome, username, email, senha, telefone, cpf,
         is_super_admin, tipo_perfil, pseudonimo, genero_escreve, tipo_escrita, ativo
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
        username: userData.username,
        email: userData.email,
        telefone: userData.telefone,
        cpf: userData.cpf,
        is_super_admin: isSuperAdmin,
        tipo_perfil: userData.tipo_perfil,
        pseudonimo: userData.pseudonimo,
        genero_escreve: userData.genero_escreve,
        tipo_escrita: userData.tipo_escrita,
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

router.get("/writer-verification/details", async (req, res) => {
  try {
    const decoded = verifyWriterToken(req.query.token);
    const [rows] = await pool.query(
      "SELECT id, nome, username, email, tipo_perfil, ativo FROM usuarios WHERE id = ?",
      [decoded.userId]
    );
    const userRow = rows[0] || null;
    const ext = decoded.originalFileName
      ? path.extname(decoded.originalFileName).replace(".", "").toLowerCase()
      : "";

    let textContent = null;
    if (decoded.storedFileName && ["txt", "md"].includes(ext)) {
      const safeName = path.basename(decoded.storedFileName);
      const fullPath = path.join(VERIFICATION_UPLOAD_DIR, safeName);
      if (fs.existsSync(fullPath)) {
        textContent = fs.readFileSync(fullPath, "utf8");
      }
    }

    return res.json({
      userId: decoded.userId,
      nome: decoded.nome,
      username: decoded.username,
      email: decoded.email,
      pseudonimo: decoded.pseudonimo,
      genero_escreve: decoded.genero_escreve,
      tipo_escrita: decoded.tipo_escrita,
      fileName: decoded.originalFileName,
      fileExt: ext,
      isPdf: ext === "pdf",
      isText: ["txt", "md"].includes(ext),
      textContent,
      ativo: userRow ? Boolean(userRow.ativo) : null,
    });
  } catch (err) {
    return res.status(400).json({ error: "Link de verificação inválido ou expirado." });
  }
});

router.get("/writer-verification/file", async (req, res) => {
  try {
    const decoded = verifyWriterToken(req.query.token);
    if (!decoded.storedFileName) {
      return res.status(404).json({ error: "Arquivo não encontrado." });
    }
    const safeName = path.basename(decoded.storedFileName);
    const fullPath = path.join(VERIFICATION_UPLOAD_DIR, safeName);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ error: "Arquivo não encontrado no servidor." });
    }

    if (decoded.mimeType) {
      res.setHeader("Content-Type", decoded.mimeType);
    }
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(decoded.originalFileName || safeName)}"`
    );
    return fs.createReadStream(fullPath).pipe(res);
  } catch (err) {
    return res.status(400).json({ error: "Link de verificação inválido ou expirado." });
  }
});

router.post("/writer-verification/decide", async (req, res) => {
  const { token, decision, motivo } = req.body || {};
  if (!["approve", "reject"].includes(decision)) {
    return res.status(400).json({ error: "Decisão inválida." });
  }

  try {
    const decoded = verifyWriterToken(token);
    const newAtivo = decision === "approve" ? 1 : 0;

    await pool.query("UPDATE usuarios SET ativo = ? WHERE id = ?", [
      newAtivo,
      decoded.userId,
    ]);

    let emailSent = false;
    let mailError = null;
    try {
      await sendWriterDecisionEmail({
        nome: decoded.nome,
        username: decoded.username,
        pseudonimo: decoded.pseudonimo,
        genero_escreve: decoded.genero_escreve,
        tipo_escrita: decoded.tipo_escrita,
        email: decoded.email,
        decision,
        motivo: motivo ? String(motivo).trim() : "",
      });
      emailSent = true;
    } catch (mailErr) {
      mailError = mailErr.message;
      console.error("Erro ao enviar e-mail de decisão para escritora:", mailErr);
    }

    return res.json({
      message: emailSent
        ? decision === "approve"
          ? `Escritora aprovada! E-mail de confirmação enviado para ${decoded.email}.`
          : `Solicitação rejeitada. E-mail com o retorno enviado para ${decoded.email}.`
        : `Status atualizado, mas não foi possível enviar o e-mail para ${decoded.email}: ${mailError || "verifique o SMTP"}`,
      decision,
      ativo: Boolean(newAtivo),
      emailSent,
      sentTo: decoded.email,
    });
  } catch (err) {
    return res.status(400).json({ error: "Link de verificação inválido ou expirado." });
  }
});

module.exports = router;
