export const successResponse = (data, message = 'Success', statusCode = 200) => {
  return {
    status: statusCode,
    success: true,
    message,
    data,
  };
};

export const errorResponse = (message = 'Error', statusCode = 500, errors = null) => {
  return {
    status: statusCode,
    success: false,
    message,
    ...(errors && { errors }),
  };
};

export const sendSuccess = (res, data, message = 'Success', statusCode = 200) => {
  res.status(statusCode).json(successResponse(data, message, statusCode));
};

export const sendError = (res, message = 'Error', statusCode = 500, errors = null) => {
  res.status(statusCode).json(errorResponse(message, statusCode, errors));
};
