const errorResponse = (res, statuscode = 500, message, error) => {
  res.status(statuscode).json({
    success: false,
    message: message,
    error: error,
  });
};

const successResponse = (res, statuscode = 200, data = {}, message) => {
  res.status(statuscode).json({
    success: true,
    ...data,
    message: message,
  });
};

module.exports = {
  errorResponse,
  successResponse,
};
