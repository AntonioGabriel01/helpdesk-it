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

      const newUser = await User.create({
        name: normalizedName,
        email: normalizedEmail,
        password: hashedPassword,
        role: "requester",
      });
      req.session.regenerate((error) => {
        if (error) {
          return res.status(500).render("auth/login", {
            error:
              "Conta criada, mas não foi possível iniciar a sessão. Entre novamente.",
          });
        }

        req.session.userId = newUser.id;

        req.session.save((error) => {
          if (error) {
            return res.status(500).render("auth/login", {
              error:
                "Conta criada, mas não foi possível salvar a sessão. Entre novamente.",
            });
          }

          res.redirect("/");
        });
      });
    } catch (error) {
      console.error("Erro no cadastro:", error.name);

      return res.status(500).render("auth/register", {
        error: "Ocorreu um erro inesperado. Tente novamente.",
      });
    }
  }
  //END REGISTER//

  //LOGIN//
  static login(req, res) {
    res.render("auth/login");
  }
  static async loginPost(req, res) {
    const { email, password } = req.body ?? {};

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).render("auth/login", {
        error: "Preencha todos os campos corretamente.",
      });
    }
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: {
        email: normalizedEmail,
      },
    });

    if (!existingUser) {
      return res.status(401).render("auth/login", {
        error: "E-mail ou senha inválidos.",
        email,
      });
    }

    const passwordMatch = await bcrypt.compare(password, existingUser.password);

    if (!passwordMatch) {
      return res.status(401).render("auth/login", {
        error: "E-mail ou senha inválidos.",
        email,
      });
    }
    req.session.regenerate((error) => {
      if (error) {
        return res.status(500).render("auth/login", {
          error: "Não foi possível iniciar a sessão.",
        });
      }

      req.session.userId = existingUser.id;

      req.session.save((error) => {
        if (error) {
          return res.status(500).render("auth/login", {
            error: "Não foi possível salvar a sessão.",
          });
        }

        res.redirect("/")
      });
    });
  }
  //LOGIN END//
};
