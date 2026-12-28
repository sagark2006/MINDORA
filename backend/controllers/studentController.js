
import Student from "../models/Student.js";
import Institution from "../models/Institution.js";

// Escape special regex characters in search input
const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};


// ======================================
// GET ALL STUDENTS / SEARCH STUDENTS
// GET /api/students
// ======================================

export const getStudents = async (req, res) => {
    try {
        const {
            search,
            college,
            university,
            skill,
            interest,
            branch
        } = req.query;

        // Pagination
        const page = Math.max(1, Number(req.query.page) || 1);

        const limit = Math.min(
            50,
            Math.max(1, Number(req.query.limit) || 10)
        );

        const skip = (page - 1) * limit;

        // Exclude logged-in student
        const filter = {
            _id: { $ne: req.user.id }
        };

        // Search by student name or bio
        if (search && search.trim()) {
            const safeSearch = new RegExp(
                escapeRegex(search.trim()),
                "i"
            );

            filter.$or = [
                { name: safeSearch },
                { bio: safeSearch }
            ];
        }

        // Filter by branch
        if (branch) {
            filter.branch = new RegExp(
                `^${escapeRegex(branch.trim())}$`,
                "i"
            );
        }

        // Filter by skills
        if (skill) {
            const skills = skill
                .split(",")
                .map(item => item.trim())
                .filter(Boolean);

            if (skills.length > 10) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum 10 skills allowed per search"
                });
            }

            filter.skills = {
                $in: skills.map(
                    item => new RegExp(
                        `^${escapeRegex(item)}$`,
                        "i"
                    )
                )
            };
        }

        // Filter by interests
        if (interest) {
            const interests = interest
                .split(",")
                .map(item => item.trim())
                .filter(Boolean);

            if (interests.length > 10) {
                return res.status(400).json({
                    success: false,
                    message: "Maximum 10 interests allowed per search"
                });
            }

            filter.interests = {
                $in: interests.map(
                    item => new RegExp(
                        `^${escapeRegex(item)}$`,
                        "i"
                    )
                )
            };
        }

        // Find institutions matching college/university
        if (college || university) {
            const institutionFilter = {};

            if (college) {
                institutionFilter.name = new RegExp(
                    escapeRegex(college.trim()),
                    "i"
                );
            }

            if (university) {
                institutionFilter.university = new RegExp(
                    escapeRegex(university.trim()),
                    "i"
                );
            }

            const institutions = await Institution.find(
                institutionFilter
            ).select("_id");

            const institutionIds = institutions.map(
                institution => institution._id
            );

            filter.institution = {
                $in: institutionIds
            };
        }

        // Get total matching students
        const totalStudents = await Student.countDocuments(filter);

        // Fetch students
        const students = await Student.find(filter)
            .select(
                "name bio profilePicture skills interests branch graduationYear institution"
            )
            .populate(
                "institution",
                "name university city state"
            )
            .sort({ createdAt: -1, _id: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        res.status(200).json({
            success: true,
            message: "Students fetched successfully",

            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalStudents / limit),
                totalStudents,
                limit,
                hasNextPage: page * limit < totalStudents,
                hasPreviousPage: page > 1
            },

            students
        });

    } catch (error) {
        console.error("Get Students Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch students"
        });
    }
};


// ======================================
// GET SINGLE STUDENT PUBLIC PROFILE
// GET /api/students/:id
// ======================================

export const getStudentById = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate MongoDB ObjectId
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        const student = await Student.findById(id)
            .select(
                "name bio profilePicture skills interests branch graduationYear institution createdAt"
            )
            .populate(
                "institution",
                "name university city state"
            )
            .lean();

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Student profile fetched successfully",
            student
        });

    } catch (error) {
        console.error("Get Student Profile Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch student profile"
        });
    }
};
