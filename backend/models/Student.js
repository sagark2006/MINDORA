import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        institution: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Institution",
            required: true
        },

        university:{
            type: String,
            trim: true
        },

        bio:{
            type: String,
            maxlength: 300
        },

        profilePicture: {
            type: String,
            default: ""
        },

        profilePicturePublicId: {
             type: String,
             default: ""
        },

        skills: [{
            type: String,
            trim: true
        }],

        interests: [{
            type : String,
            trim: true
        }],

        branch:{
            type: String
        },

        graduationYear:{
            type:Number
        },

        isVerified:{
            type:Boolean,
            default: false
        }
    },
    {
        timestamps:true

    }
);

const Student = mongoose.model("Student", studentSchema);

export default Student;
