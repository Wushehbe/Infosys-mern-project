export const requireLogin = (req, res, next) => {
  console.log("guard:", req.originalUrl, "session id:", req.sessionID, "userId:", req.session?.userId);
  return req.session?.userId ? next() : res.redirect("/loginvalue");
};
export const requireAdmin = (req, res, next) =>
  req.session?.isAdmin ? next() : res.redirect("/admin-login"); // use your real admin login URL