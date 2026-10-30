export class AppError extends Error {
  constructor(message, code, details = {}) {
    super(message);
    this.code = code;
    this.details = details;
    this.name = 'AppError';
  }
}

export const errorCodes = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
  RATE_LIMIT_ERROR: 'RATE_LIMIT_ERROR',
  SERVER_ERROR: 'SERVER_ERROR'
};

export const errorHandler = {
  handle: (error) => {
    if (error instanceof AppError) {
      console.error(`[${error.code}] ${error.message}`, error.details);
      return {
        message: error.message,
        code: error.code,
        details: error.details
      };
    }

    // 處理未知錯誤
    console.error('Unexpected error:', error);
    return {
      message: '發生未預期的錯誤',
      code: errorCodes.SERVER_ERROR,
      details: { originalError: error.message }
    };
  },

  createError: (message, code, details = {}) => {
    return new AppError(message, code, details);
  },

  isAppError: (error) => error instanceof AppError,

  getErrorMessage: (error) => {
    if (error instanceof AppError) {
      return error.message;
    }
    return '發生未預期的錯誤';
  }
}; 