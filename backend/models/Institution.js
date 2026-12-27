
import mongoose from "mongoose";

const institutionSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        university: {
            type: String,
            required: true
        },

        emailDomains: [{
            type: String,
            lowercase: true,
            trim: true
        }],

        city: {
            type: String,
            required: true
        },

        state: {
            type: String,
            required: true
        },

        country: {
            type: String,
            default: "India"
        },

        isVerified: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

const Institution = mongoose.model(
    "Institution",
    institutionSchema
);

export default Institution;
