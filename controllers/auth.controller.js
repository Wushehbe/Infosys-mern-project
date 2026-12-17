import customer from "../models/customer.models.js";
export const renderRegister = (req, res) => res.render("auth/register");

export const renderAdmin = (req, res) =>
  res.render("admin/praccss", { adminmessage: "" });

export const renderLogin = (req, res) => res.render("auth/login");

export const renderPublicPage = (req, res) =>
  res.render("publicpage/rough", { usermessage: "" });

export const handleLogin = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).render("auth/login", { error: "Email and password are required" });
    }

    const Customer = await customer.findOne({ email });

    if (!Customer) {
      return res.status(404).render("auth/register", {
        error: "Account doesn't exist. Please register first."
      });
    }

    if (Customer.password !== password) {
      return res.status(401).render("auth/login", { error: "Wrong password" });
    }

    req.session.userId = Customer._id;
    req.session.email = Customer.email;
    req.session.name = Customer.username;
    req.session.save(() => res.redirect("/publicpage"));
  } catch (err) {
    console.error(err);
    res.status(500).render("adminerror/error", { message: err.message });
  }
};
