import dotenv from 'dotenv';

dotenv.config();

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGODB_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'nearmate_dev_jwt_secret_change_in_production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  allowDevAuthHeader:
    process.env.ALLOW_DEV_AUTH_HEADER === 'true' ||
    (process.env.NODE_ENV !== 'production' && process.env.ALLOW_DEV_AUTH_HEADER !== 'false'),
  module1ApiUrl: process.env.MODULE_1_API_URL || '',
  module2ApiUrl: process.env.MODULE_2_API_URL || '',
  module3ApiUrl: process.env.MODULE_3_API_URL || '',
};

export default env;
