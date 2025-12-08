export const validateQuery = (schema) => (req, res, next) => {
    const { error, value } = schema.validate(req.query, { abortEarly: false });
    if (error) {
        return res.status(400).json({
            success: false,
            message: "Validation error",
            details: error.details.map((x) => x.message),
        });
    }
    req.query = value;
    next();
};