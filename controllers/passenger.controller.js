import Customer from "../models/customer.models.js";
import mongoose from "mongoose"
// GET /passengers
// GET /passengers?page=1&limit=10
export const getAllPassengers = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageOptions = {
      page: Math.max(1, parseInt(page, 10) || 1),
      limit: Math.max(1, parseInt(limit, 10) || 10)
    };

    const result = await Customer.paginate({}, pageOptions);

    return res.render("passengers/passengers", {
      docs: result.docs,
      totalDocs: result.totalDocs,
      limit: result.limit,
      totalPages: result.totalPages,
      page: result.page,
      pagingCounter: result.pagingCounter,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevPage: result.prevPage,
      nextPage: result.nextPage
    });
  } catch (err) {
    console.error("Error fetching passengers:", err);
    return res.status(500).render("error", {
      statusCode: 500,
      title: "Failed to Load Passengers",
      message: err.message,
      backUrl: "/dashboard"
    });
  }
};

// POST /add
export const createPassenger = async (req, res) => {
  try {
    const { username, password, email, telephone, birthdate, address } = req.body;
    
    if (!username || username.trim().toLowerCase() === "oi") {
      return res.status(400).render("error", {
        statusCode: 400,
        title: "Invalid Username",
        message: "Invalid or reserved username.",
        backUrl: "/register"
      });
    }

    await Customer.create({
      username,
      password,
      email,
      telephone,
      birthdate, profilepicture: req.file ? req.file.filename : "",
      address: { street: address || "" }
    });
    
    return res.redirect("/passengers");
  } catch (err) {
    console.error("Error adding passenger:", err);
    return res.status(400).render("error", {
      statusCode: 400,
      title: "Failed to Save Passenger",
      message: err.message,
      backUrl: "/register"
    });
  }
};


// GET /passengers/:id/update
export const getUpdatePassengerForm = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).render("error", {
        statusCode: 400,
        title: "Invalid Passenger ID",
        message: `"${id}" is not a valid passenger ID.`,
        backUrl: "/passengers"
      });
    }

    const passenger = await Customer.findById(id);
    if (!passenger) {
      return res.status(404).render("error", {
        statusCode: 404,
        title: "Passenger Not Found",
        message: "No passenger record matches this ID.",
        backUrl: "/passengers"
      });
    }
    
    return res.render("passengers/updatepassengers", { passenger });
  } catch (err) {
    console.error("Load update form error:", err);
    return res.status(500).render("error", {
      statusCode: 500,
      title: "Server Error",
      message: err.message,
      backUrl: "/passengers"
    });
  }
};

// POST /passengers/:id/update

export const updatePassenger = async (req, res) => {
  try {
    const { username, email, telephone, birthdate, address } = req.body;

    const existing = await Customer.findById(req.params.id);
    if (!existing) {
      if (req.file) fs.unlink(req.file.path, () => {});
      return res.status(404).render("error", {
        statusCode: 404,
        title: "Passenger Not Found",
        message: "No passenger record matches this ID.",
        backUrl: "/passengers"
      });
    }

    const update = {
      username,
      email,
      telephone,
      birthdate,
      address: { street: address || "" }
    };

    if (req.file) update.profilepicture = req.file.filename;

    await Customer.findByIdAndUpdate(req.params.id, update, {
      runValidators: true
    });

    if (req.file && existing.profilepicture) {
      fs.unlink(path.join("uploads", existing.profilepicture), () => {});
    }

    return res.redirect(`/passengers/${req.params.id}`);
  } catch (err) {
    if (req.file) fs.unlink(req.file.path, () => {});
    console.error("Update passenger error:", err);
    return res.status(400).render("error", {
      statusCode: 400,
      title: "Failed to Update Passenger",
      message: err.message,
      backUrl: `/passengers/${req.params.id}/update`
    });
  }
};
// POST /passengers/:id/delete
export const deletePassenger = async (req, res) => {
  try {
    await Customer.findByIdAndDelete(req.params.id);
    return res.redirect("/passengers");
  } catch (err) {
    console.error("Delete passenger error:", err);
    return res.status(400).render("error", {
      statusCode: 400,
      title: "Failed to Delete Passenger",
      message: err.message,
      backUrl: "/passengers"
    });
  }
};

export const getPassengerDetail = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).render("error", {
        statusCode: 400, title: "Invalid Passenger ID",
        message: `"${id}" is not a valid passenger ID.`, backUrl: "/passengers"
      });
    }
    const passenger = await Customer.findById(id).lean();
    if (!passenger) {
      return res.status(404).render("error", {
        statusCode: 404, title: "Passenger Not Found",
        message: "No passenger record matches this ID.", backUrl: "/passengers"
      });
    }
    return res.render("passengers/passengerdetail", { passenger });
  } catch (err) {
    return res.status(500).render("error", {
      statusCode: 500, title: "Server Error",
      message: err.message, backUrl: "/passengers"
    });
  }
};