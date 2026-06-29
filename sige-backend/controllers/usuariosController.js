const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

// ============================
// LISTAR USUÁRIOS
// ============================
exports.getUsuarios = async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, nome, email, tipo, contacto FROM usuarios");
    res.json(rows);
  } catch (error) {
    console.error("Erro ao listar usuários:", error);
    res.status(500).json({ message: "Erro ao listar usuários" });
  }
};

// ============================
// REGISTAR NOVO USUÁRIO
// ============================
exports.addUsuario = async (req, res) => {
  try {
    const { nome, email, senha, tipo, contacto } = req.body;

    if (!nome || !email || !senha || !tipo) {
      return res.status(400).json({ message: "Preencha todos os campos obrigatórios." });
    }

    const hashedPassword = await bcrypt.hash(senha, 10);

    const [result] = await db.query(
      "INSERT INTO usuarios (nome, email, senha, tipo, contacto) VALUES (?, ?, ?, ?, ?)",
      [nome, email, hashedPassword, tipo, contacto || null]
    );

    res.status(201).json({ message: "Usuário criado com sucesso!", id: result.insertId });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ message: "Email já está em uso." });
    }
    console.error("Erro ao adicionar usuário:", error);
    res.status(500).json({ message: "Erro ao adicionar usuário" });
  }
};

// ============================
// LOGIN DE USUÁRIO
// ============================
exports.loginUsuario = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ message: "Email e senha são obrigatórios." });
    }

    const [users] = await db.query("SELECT * FROM usuarios WHERE email = ?", [email]);

    if (users.length === 0) {
      return res.status(401).json({ message: "Usuário não encontrado." });
    }

    const usuario = users[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

    if (!senhaCorreta) {
      return res.status(401).json({ message: "Senha incorreta." });
    }

    const token = jwt.sign(
      { id: usuario.id, tipo: usuario.tipo, nome: usuario.nome },
      process.env.JWT_SECRET || "sige_secret_key",
      { expiresIn: "8h" }
    );

    res.json({
      message: "Login realizado com sucesso!",
      token,
      usuario: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        tipo: usuario.tipo,
        contacto: usuario.contacto,
      },
    });
  } catch (error) {
    console.error("Erro ao fazer login:", error);
    res.status(500).json({ message: "Erro ao fazer login." });
  }
};

// ============================
// ATUALIZAR USUÁRIO
// ============================
exports.updateUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome, email, senha, tipo, contacto } = req.body;

    const updates = [];
    const params = [];

    if (nome) { updates.push("nome = ?"); params.push(nome); }
    if (email) { updates.push("email = ?"); params.push(email); }
    if (senha) {
      const hashed = await bcrypt.hash(senha, 10);
      updates.push("senha = ?");
      params.push(hashed);
    }
    if (tipo) { updates.push("tipo = ?"); params.push(tipo); }
    if (contacto) { updates.push("contacto = ?"); params.push(contacto); }

    if (updates.length === 0) {
      return res.status(400).json({ message: "Nenhum campo para atualizar." });
    }

    params.push(id);
    const [result] = await db.query(
      `UPDATE usuarios SET ${updates.join(", ")} WHERE id = ?`,
      params
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    res.json({ message: "Usuário atualizado com sucesso!" });
  } catch (error) {
    console.error("Erro ao atualizar usuário:", error);
    res.status(500).json({ message: "Erro ao atualizar usuário" });
  }
};

// ============================
// EXCLUIR USUÁRIO
// ============================
exports.deleteUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const [result] = await db.query("DELETE FROM usuarios WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Usuário não encontrado." });
    }

    res.json({ message: "Usuário excluído com sucesso!" });
  } catch (error) {
    console.error("Erro ao excluir usuário:", error);
    res.status(500).json({ message: "Erro ao excluir usuário" });
  }
};
