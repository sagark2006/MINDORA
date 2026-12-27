import cloudinary from "../config/cloudinary.js";
import Student from "../models/Student.js";
import Institution from "../models/Institution.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Generate JWT Token
const generateToken = (studentId) => {
    return jwt.sign(
        { id: studentId },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
};


// ======================================
// REGISTER STUDENT
// POST /api/auth/register
// ======================================

export const registerStudent = async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            institutionId,
            branch,
            graduationYear,
            skills,
            interests,
            bio
        } = req.body;

        // Check required fields
        if (!name || !email || !password || !institutionId) {
            return res.status(400).json({
                success: false,
                message: "Name, email, password and institution are required"
            });
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid email address"
            });
        }

        // Validate password
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters long"
            });
        }

        // Validate institution ID
        if (!/^[0-9a-fA-F]{24}$/.test(institutionId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid institution ID"
            });
        }

        // Check whether institution exists
        const institution = await Institution.findById(institutionId);

        if (!institution) {
            return res.status(404).json({
                success: false,
                message: "Institution not found"
            });
        }

        // Check existing student
        const existingStudent = await Student.findOne({
            email: email.toLowerCase()
        });

        if (existingStudent) {
            return res.status(409).json({
                success: false,
                message: "Email is already registered"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create student
        const student = await Student.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            institution: institutionId,
            branch,
            graduationYear,
            skills,
            interests,
            bio
        });

        // Generate token
        const token = generateToken(student._id);

        // Return response
        res.status(201).json({
            success: true,
            message: "Student registered successfully",
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                institution: student.institution,
                branch: student.branch,
                graduationYear: student.graduationYear,
                skills: student.skills,
                interests: student.interests,
                bio: student.bio
            }
        });

    } catch (error) {
        console.error("Registration Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during registration"
        });
    }
};


// ======================================
// LOGIN STUDENT
// POST /api/auth/login
// ======================================

export const loginStudent = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check required fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Find student
        // Password is excluded by default in Student model
        const student = await Student.findOne({
            email: email.toLowerCase()
        }).select("+password");

        if (!student) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Compare passwords
        const isPasswordCorrect = await bcrypt.compare(
            password,
            student.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Generate token
        const token = generateToken(student._id);

        res.status(200).json({
            success: true,
            message: "Login successful",
            token,
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                institution: student.institution,
                branch: student.branch,
                graduationYear: student.graduationYear,
                skills: student.skills,
                interests: student.interests,
                bio: student.bio
            }
        });

    } catch (error) {
        console.error("Login Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error during login"
        });
    }
};


// ======================================
// GET LOGGED-IN STUDENT
// GET /api/auth/me
// ======================================

export const getMe = async (req, res) => {
    try {
        const student = await Student.findById(req.user.id)
            .select("-password")
            .populate("institution", "name university city state");

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            student
        });

    } catch (error) {
        console.error("Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch profile"
        });
    }
};

// Update student profile


export const updateProfile = async (req, res) => {
    try {
        const {
            name,
            bio,
            branch,
            graduationYear,
            skills,
            interests
        } = req.body;

        // Find logged-in student
        const student = await Student.findById(req.user.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        // Update only allowed fields
        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Name cannot be empty"
                });
            }

            student.name = name.trim();
        }

        if (bio !== undefined) {
            if (typeof bio !== "string" || bio.length > 300) {
                return res.status(400).json({
                    success: false,
                    message: "Bio must be a string of maximum 300 characters"
                });
            }

            student.bio = bio.trim();
        }

        if (branch !== undefined) {
            student.branch = branch;
        }

        if (graduationYear !== undefined) {
            const year = Number(graduationYear);

            if (!Number.isInteger(year) || year < 2000 || year > 2100) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid graduation year"
                });
            }

            student.graduationYear = year;
        }

        if (skills !== undefined) {
            if (!Array.isArray(skills) ||
                !skills.every(item => typeof item === "string")) {
                return res.status(400).json({
                    success: false,
                    message: "Skills must be an array of strings"
                });
            }

            student.skills = skills.map(item => item.trim()).filter(Boolean);
        }

        if (interests !== undefined) {
            if (!Array.isArray(interests) ||
                !interests.every(item => typeof item === "string")) {
                return res.status(400).json({
                    success: false,
                    message: "Interests must be an array of strings"
                });
            }

            student.interests = interests.map(item => item.trim()).filter(Boolean);
        }

        await student.save();

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            student: {
                id: student._id,
                name: student.name,
                email: student.email,
                institution: student.institution,
                branch: student.branch,
                graduationYear: student.graduationYear,
                bio: student.bio,
                profilePicture: student.profilePicture,
                skills: student.skills,
                interests: student.interests
            }
        });

    } catch (error) {
        console.error("Update Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to update profile"
        });
    }
};

// Upload profile picture


export const uploadProfilePicture = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image"
            });
        }

        const student = await Student.findById(req.user.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        // Upload image to Cloudinary
        const uploadResult = await new Promise((resolve, reject) => {
            const stream = cloudinary.uploader.upload_stream(
                {
                    folder: "mindora/profile-pictures",
                    resource_type: "image",
                    transformation: [
                        { width: 500, height: 500, crop: "fill" }
                    ]
                },
                (error, result) => {
                    if (error) {
                        reject(error);
                    } else {
                        resolve(result);
                    }
                }
            );

            stream.end(req.file.buffer);
        });

        // Delete previous image after new upload succeeds
        if (student.profilePicturePublicId) {
            try {
                await cloudinary.uploader.destroy(
                    student.profilePicturePublicId
                );
            } catch (deleteError) {
                console.error("Old image deletion failed:", deleteError.message);
            }
        }

        // Save new image information
        student.profilePicture = uploadResult.secure_url;
        student.profilePicturePublicId = uploadResult.public_id;

        await student.save();

        res.status(200).json({
            success: true,
            message: "Profile picture uploaded successfully",
            profilePicture: student.profilePicture
        });

    } catch (error) {
        console.error("Image Upload Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to upload profile picture"
        });
    }
};