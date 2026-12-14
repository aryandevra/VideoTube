class ApiResponse {
  /**
   * Creates a standard API response payload.
   *
   * @param {number} statusCode - HTTP status code associated with the response.
   * @param {*} data - Response payload.
   * @param {string} [message="Success"] - Human-readable response message.
   */
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400;
  }
}

export default ApiResponse;
