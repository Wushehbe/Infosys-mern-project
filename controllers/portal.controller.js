// controllers/portal.controller.js
import Booking from "../models/booking.model.js";
export const renderSearch     = (req, res) => res.render("publicpage/searchflights", { flights: [], query: req.query });
export const renderMyBookings = (req, res) => res.render("publicpage/mybookings");
export const renderProfile    = (req, res) => res.render("publicpage/profile");
export const renderUserSettings = (req, res) => res.render("publicpage/Setting");
export const renderSupport    = (req, res) => res.render("publicpage/support");
export const renderEditProfile = async (req, res) => {
  const passenger = await Customer.findOne({ email: req.session.email });
  if (!passenger) return res.redirect("/api/profile");
  res.render("publicpage/editprofile", { passenger });
};

export const updateMyProfile = async (req, res) => {
  try {
    const passenger = await Customer.findOne({ email: req.session.email });
    if (!passenger) return res.redirect("/api/profile");

    const { name, phone, address, dob, gender } = req.body;
    const oldPicture = passenger.profilepicture;

    passenger.set({ name, phone, address, dob, gender });
    if (req.file) passenger.profilepicture = req.file.filename;

    await passenger.save();

    if (req.file && oldPicture) {
      fs.unlink(path.join("uploads", oldPicture), () => {});
    }
    res.redirect("/api/profile");
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {});
    res.status(500).render("adminerror/error", { message: err.message });
  }
};

export const renderPortalHome = async (req, res) => {
  const recentBookings = await Booking.find({
    customer: req.session.userId,
    status: { $ne: "Pending" },
  })
    .populate("flight")
    .sort({ createdAt: -1 })
    .limit(5);

  res.render("publicpage/portalhome", { recentBookings });
};