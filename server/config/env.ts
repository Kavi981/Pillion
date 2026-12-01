import 'dotenv/config';

export const env = {
  port: Number(process.env.PORT || 4000),
  googleMapsServerKey: process.env.GOOGLE_MAPS_SERVER_KEY || '',
};
