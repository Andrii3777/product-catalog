export default () => ({
  port: parseInt(process.env.APP_PORT, 10) || 3000,
  apiBasePath: process.env.API_BASE_PATH,
  clientUrl: process.env.CLIENT_URL,
  postgres: {
    host: process.env.POSTGRES_HOST,
    port: parseInt(process.env.POSTGRES_PORT, 10),
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DATABASE,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    accessAgeSeconds: parseInt(process.env.ACCESS_TOKEN_AGE_SECONDS, 10),
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshAgeSeconds: parseInt(process.env.REFRESH_TOKEN_AGE_SECONDS, 10),
  },
});
