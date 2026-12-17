import express from "express";

const router = express.Router();

router.post("/login", (req, res) => {
  const body = req.body || {};
  const username = String(body.username ?? body.email ?? "").trim();
  const password = String(body.password ?? "").trim();

  console.log("admin login attempt:", {
    keys: Object.keys(body),
    username,
    envUserLoaded: Boolean(process.env.ADMIN_USER),
    envPassLoaded: Boolean(process.env.ADMIN_PASS),
  });

  if (
    username === process.env.ADMIN_USER?.trim() &&
    password === process.env.ADMIN_PASS?.trim()
  ) {
    req.session.isAdmin = true;
    req.session.adminName = username;
    return res.json({ ok: true, admin: { username } });
  }
  res.status(401).json({ message: "Invalid admin credentials" });
});

router.post("/logout", (req, res) => {
  req.session.isAdmin = false;
  delete req.session.adminName;
  res.json({ ok: true });
});

router.get("/me", (req, res) => {
  if (req.session?.isAdmin) {
    return res.json({ admin: { username: req.session.adminName } });
  }
  res.status(401).json({ message: "Not logged in" });
});

export default router;