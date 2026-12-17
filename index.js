import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";
import session from "express-session";
import MongoStore from "connect-mongo";
import Customer from "./models/customer.models.js";
import authRoutes from "./routes/auth.routes.js";
import passengerRoutes from "./routes/passenger.routes.js";
import dashboardRoutes from "./routes/dashboard.routes.js";
import portalRoutes from "./routes/portal.routes.js";
import apiRoutes from "./routes/api.routes.js";
import adminAuthRoutes from "./routes/admin.auth.routes.js";
import adminApiRoutes from "./routes/admin.api.routes.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.locals.fmtDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
app.locals.fmtINR = (n) => "₹" + Number(n).toLocaleString("en-IN");

await connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("frontend"));
app.use("/uploads", express.static("uploads"));

app.use(session({
  secret: process.env.SESSION_SECRET || "secret-password",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: "mongodb://127.0.0.1:27017/customer",
    collectionName: "sessions"
  }),
  cookie: { maxAge: 1000 * 60 * 60 }
}));

// API routes: after json + session, most specific first
app.use("/api/admin/auth", adminAuthRoutes);
app.use("/api/admin", adminApiRoutes);
app.use("/api", apiRoutes);
app.use("/api", portalRoutes);
app.use("/", authRoutes);
app.use("/", passengerRoutes);
app.use("/", dashboardRoutes);

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));