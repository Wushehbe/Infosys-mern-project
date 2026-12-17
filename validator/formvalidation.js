import { body, validationResult } from "express-validator";
import fs from "fs";
import upload from "../middleware/upload.middleware.js";
export const passengerCreateRules = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required.")
    .custom((value) => {
      if (value.toLowerCase() === "oi") {
        throw new Error("Invalid or reserved username.");
      }
      return true;
    }),
  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters."),
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Please enter a valid email address."),
  body("telephone")
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage("Telephone must be a 10-digit number."),
  body("birthdate")
    .notEmpty()
    .withMessage("Birthdate is required.")
    .isISO8601()
    .withMessage("Please provide a valid birthdate.")
];

export const handleValidationErrors = (viewName = "register") => {
  return (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log("validation errors:", errors.array());
      return res.status(400).render(viewName, {
        errors: errors.array(),
        formData: req.body || {}
      });
    }
    return next();
  };
};

export const uploadProfile = (req, res, next) => {
  upload.single("profilepicture")(req, res, (err) => {
    if (err) {
      return res.status(400).render("register", {
        errors: [{ msg: err.message }],
        formData: req.body || {}
      });
    }
    next();
  });
};

export const logUpload = (req, res, next) => {
  console.log("req.file:", req.file);
  console.log("req.body:", req.body);
  next();
};