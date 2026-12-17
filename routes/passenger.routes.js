import { Router } from "express";
import upload from "../middleware/upload.middleware.js";
import {
  getAllPassengers,
  createPassenger,
  getUpdatePassengerForm,
  updatePassenger,
  deletePassenger,
  getPassengerDetail
} from "../controllers/passenger.controller.js";
import {
passengerCreateRules,
handleValidationErrors,
uploadProfile,
logUpload
} from "../validator/formvalidation.js";
const router = Router();

router.get("/passengers", getAllPassengers);
router.post("/add",uploadProfile,passengerCreateRules,handleValidationErrors("./register"),createPassenger,logUpload);
router.get("/passengers/:id/update", getUpdatePassengerForm);
router.post("/passengers/:id/update",upload.single("profilepicture"),updatePassenger);
router.post("/passengers/:id/delete", deletePassenger);
router.get("/passengers/:id", getPassengerDetail);
export default router;