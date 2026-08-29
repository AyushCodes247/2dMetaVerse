import dotenv from "dotenv";
dotenv.config();

interface ENV {
  DATABASE_URL: string;
}

const env: ENV = {
  DATABASE_URL: process.env.DATABASE_URL!,
};

export default env;