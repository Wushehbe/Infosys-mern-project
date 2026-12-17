import apiRoutes from "./routes/api.routes.js";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: "secret-password",
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl:"mongodb://127.0.0.1:27017/customer",   
    collectionName: "sessions"
  }),
  cookie: { maxAge: 1000 * 60 * 60 }
}));

app.use("/api", apiRoutes);

// ...your existing routers stay below for now

app.locals.fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
app.locals.fmtTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata" });
app.locals.fmtINR = (n) => "₹" + Number(n).toLocaleString("en-IN");
app.locals.fmtDuration = (a, b) => { const m = Math.round((new Date(b) - new Date(a)) / 60000); return `${Math.floor(m / 60)}h ${m % 60}m`; };