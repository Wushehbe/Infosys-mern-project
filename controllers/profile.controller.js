import Customer from "../models/customer.models.js";

export const getMyProfile = async (req, res) => {
  const customer = await Customer.findById(req.session.userId).select("-password").lean();
  if (!customer) return res.redirect("/api/login");
  res.render("publicpage/myprofile", {
    customer,
    message: req.query.saved ? "Profile updated." : "",
  });
};

export const updateMyProfile = async (req, res) => {
  try {
    const { username, email, telephone, birthdate, address } = req.body;
    const cleanEmail = email.trim().toLowerCase();

    const taken = await Customer.findOne({
      email: cleanEmail,
      _id: { $ne: req.session.userId },
    });
    if (taken) {
      const customer = await Customer.findById(req.session.userId).select("-password").lean();
      return res.status(400).render("publicpage/myprofile", {
        customer,
        message: "That email is already in use.",
      });
    }

    const update = {
      username: username.trim(),
      email: cleanEmail,
      telephone,
      "address.street": address || "",
    };
    if (birthdate) update.birthdate = birthdate;

    await Customer.findByIdAndUpdate(req.session.userId, update, { runValidators: true });

    req.session.name = username.trim();
    req.session.email = cleanEmail;
    res.redirect("/api/profile?saved=1");
  } catch (err) {
    res.status(400).render("adminerror/error", { message: err.message });
  }
};