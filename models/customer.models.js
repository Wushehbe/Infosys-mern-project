import mongoose from "mongoose";
import Paginate from "mongoose-paginate-v2";
const customerschema = new mongoose.Schema({
  username: { type: String, required: true },
  password: { type: String, required: true },
  email: { type: String, required: true },
  telephone: { type: String, required: true },
  birthdate: { type: String, required: true },
  profilepicture: { type: String, default: "" },
  address: {
    street: { type: String, default: "" },
    city: { type: String, default: "" },
    state: { type: String, default: "" },
    postalCode: { type: String, default: "" },
    country: { type: String, default: "" }
  }
});
customerschema.plugin(Paginate)
const customer = mongoose.model("customerdata", customerschema);
export default customer;