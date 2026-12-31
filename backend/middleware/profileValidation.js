import { body } from "express-validator";

export const updateProfileValidation = [
    body("name")
        .optional()
        .isString()
        .withMessage("Name must be a string")
        .trim()
        .notEmpty()
        .withMessage("Name cannot be empty")
        .isLength({ min: 2, max: 50 })
        .withMessage("Name must be between 2 and 50 characters"),

    body("bio")
        .optional()
        .isString()
        .withMessage("Bio must be a string")
        .isLength({ max: 300 })
        .withMessage("Bio cannot exceed 300 characters"),

    body("branch")
        .optional()
        .isString()
        .withMessage("Branch must be a string")
        .trim()
        .notEmpty()
        .withMessage("Branch cannot be empty"),

    body("graduationYear")
        .optional()
        .isInt({ min: 2000, max: 2100 })
        .withMessage("Invalid graduation year"),

    body("skills")
        .optional()
        .isArray()
        .withMessage("Skills must be an array"),

    body("skills.*")
        .optional()
        .isString()
        .withMessage("Each skill must be a string")
        .trim()
        .notEmpty()
        .withMessage("Skill cannot be empty"),

    body("interests")
        .optional()
        .isArray()
        .withMessage("Interests must be an array"),

    body("interests.*")
        .optional()
        .isString()
        .withMessage("Each interest must be a string")
        .trim()
        .notEmpty()
        .withMessage("Interest cannot be empty")
];