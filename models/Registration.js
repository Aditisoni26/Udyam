import mongoose from "mongoose";

const RegistrationSchema = new mongoose.Schema({
    aadhaar: { type: String, required: true },
    name: { type: String, required: true },
    businessName: String,
    businessType: String,
    businessAddress: String,
    acceptTerms: Boolean,
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Registration ||
    mongoose.model("Registration", RegistrationSchema);