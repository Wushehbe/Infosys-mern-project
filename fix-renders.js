const fs = require("fs");
const path = require("path");

const CONTROLLERS_DIR = path.join(process.cwd(), "controllers");

const VIEW_MAP = {
  // auth.controller.js
  register: "auth/register",
  login: "auth/login",
  praccss: "admin/praccss",
  rough: "publicpage/rough",

  // dashboard.controller.js
  dashboard: "admin/dashboard",
  reportandanalysis: "admin/reportandanalysis",
  flightmanagement: "admin/flightmanagement",
  routesandairports: "admin/routesandairports",
  aircraftmanagement: "admin/aircraftmanagement",
  shedule: "admin/shedule",
  payment: "admin/payment",
  notifications: "admin/notifications",
  bookings: "admin/bookings",
  seatmanagement: "admin/seatmanagement",
  settings: "admin/settings",

  // passenger.controller.js
  passengers: "passengers/passengers",
  updatepassengers: "passengers/updatepassengers",
  passengerdetail: "passengers/passengerdetail",

  // common error view
  error: "adminerror/error",
};

for (const file of fs.readdirSync(CONTROLLERS_DIR)) {
  if (!file.endsWith(".js")) continue;

  const filePath = path.join(CONTROLLERS_DIR, file);
  let content = fs.readFileSync(filePath, "utf8");
  let changed = false;

  content = content.replace(
    /res\.render\(\s*(['"])([^'"]+)\1/g,
    (match, quote, viewName) => {
      if (VIEW_MAP[viewName]) {
        changed = true;
        return `res.render(${quote}${VIEW_MAP[viewName]}${quote}`;
      }
      return match;
    }
  );

  if (changed) {
    fs.writeFileSync(filePath, content, "utf8");
    console.log("Updated:", path.relative(process.cwd(), filePath));
  }
}