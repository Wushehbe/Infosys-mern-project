import Customer from "../models/customer.model.js";   // use your real path

export const handleLogin = async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).render("auth/login", { error: "Email and password are required" });
    }

    const customer = await Customer.findOne({ email });

    if (!customer) {
      return res.status(404).render("auth/register", {
        error: "Account doesn't exist. Please register first."
      });
    }

    if (customer.password !== password) {
      return res.status(401).render("auth/login", { error: "Wrong password" });
    }

    req.session.userId = customer._id;
    req.session.email = customer.email;
    req.session.name = customer.username;
    req.session.save(() => res.redirect("/publicpage"));
  } catch (err) {
    console.error(err);
    res.status(500).render("adminerror/error", { message: err.message });
  }
};

