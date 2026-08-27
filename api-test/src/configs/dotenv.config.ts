import dotenv from "dotenv";
dotenv.config();

interface ENV {
  BACKEND_URI: string;
  WS_URI: string;
}

const env: ENV = {
  BACKEND_URI: process.env.BACKEND_URI!,
  WS_URI: process.env.WS_URI!,
};

export default env;
