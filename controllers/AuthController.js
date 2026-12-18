const User = require("../models/User");
const bcrypt = require("bcrypt");

module.exports = class AuthController {
  //REGISTER//
  static register(req, res) {
    res.render("auth/register");
  }
  static async registerPost(req, res) {
    try {
      const { name, email, password, confirmPassword } = req.body ?? {};

      if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof password !== "string" ||
        typeof confirmPassword !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !password ||
        !confirmPassword
      ) {
        return res.status(400).render("auth/register", {
          error: "Preencha todos os campos corretamente.",
        });
      }
      const normalizedName = name.trim();
      const normalizedEmail = email.trim().toLowerCase();

      if (password !== confirmPassword) {
        return res.status(400).render("auth/register", {
          error: "As senhas não coincidem.",
          name,
          email,
        });
      }

      if (password.length < 8) {
        return res.status(400).render("auth/register", {
          error: "A senha deve conter pelo menos 8 caracteres.",
          name,
          email,
        });
      }
      if (Buffer.byteLength(password, "utf8") > 72) {
        return res.status(400).render("auth/register", {
          error: "A senha é muito longa.",
          name,
          email,
        });
      }

      const existingUser = await User.findOne({
        where: {
          email: normalizedEmail,
        },
      });
      if (existingUser) {
        return res.status(409).render("auth/register", {
          error: "Este e-mail já está cadastrado.",
          name,
          email,
        });
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      await User.create({
        name: normalizedName,
        email: normalizedEmail,
        password: hashedPassword,
        role: "requester",
      });
      res.send("Usuário cadastrado com sucesso!");
    } catch (error) {
      console.error("Erro no cadastro:", error.name);

      return res.status(500).render("auth/register", {
        error: "Ocorreu um erro inesperado. Tente novamente.",
      });
    }
  }
  //END REGISTER//
};
