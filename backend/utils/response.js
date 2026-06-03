const successResponse = (
  res,
  data = null,
  message = "Success",
  statusCode = 200,
  extra = {}
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    ...extra,
  });
};

const errorResponse = (
  res,
  message = "Something went wrong",
  statusCode = 500,
  extra = {}
) => {
  return res.status(statusCode).json({
    success: false,
    message,
    data: null,
    ...extra,
  });
};

module.exports = {
  successResponse,
  errorResponse,
};