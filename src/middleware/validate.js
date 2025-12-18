import Joi from "joi";

export const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, {
    abortEarly: false,
    stripUnknown: true,
  });
  if (error) {
    return res.status(400).json({
      error: error.details.map((d) => d.message),
    });
  }
  req.body = value;
  next();
};

export const schemas = {
  register: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    name: Joi.string().min(2).required(),
  }),
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),
  chatCreate: Joi.object({
    name: Joi.string().min(2).max(80).required(),
  }),
  chatUpdate: Joi.object({
    name: Joi.string().min(2).max(80).required(),
  }),
  messageCreate: Joi.object({
    text: Joi.string().min(1).max(2000).required(),
  }),
  messageUpdate: Joi.object({
    text: Joi.string().min(1).max(2000).required(),
  }),
};
