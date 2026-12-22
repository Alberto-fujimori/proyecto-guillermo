module.exports.security = {
  cors: {
    allRoutes: true,
    allowOrigins: [process.env.FRONTEND_ORIGIN || 'http://localhost:8080'],
    allowCredentials: false
  }
};
