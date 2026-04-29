const Joi = require("joi");

const registerSchema = Joi.object({
  name: Joi.string().min(3).max(30).required().messages({
    "string.empty": "Name is required",
    "string.min": "Name must be at least 3 characters long",
    "string.max": "Name cannot exceed 30 characters",
  }),
  email: Joi.string()
    .email({
      minDomainSegments: 2, // ensures domain like gmail.com
      tlds: { allow: ["com", "net", "org", "in"] }, // restrict domains (optional)
    })
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Enter a valid email (e.g. user@gmail.com)",
    }),
  password: Joi.string().min(6).required().messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters",
  }),
});

const loginSchema = Joi.object({
  email: Joi.string()
    .email({
      minDomainSegments: 2, // ensures domain like gmail.com
      tlds: { allow: ["com", "net", "org", "in"] }, // restrict domains (optional)
    })
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Enter a valid email (e.g. user@gmail.com)",
    }),
  password: Joi.string().min(6).required().messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters",
  }),
});

const createTaskSchema = Joi.object({
  title: Joi.string().trim().required().messages({
    "string.empty": "Task title is required",
  }),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().optional(),
  completed: Joi.boolean().optional().messages({
    "boolean.base": "Completed must be true or false",
  }),
});

module.exports = {
  registerSchema,
  loginSchema,
  createTaskSchema,
  updateTaskSchema,
};
