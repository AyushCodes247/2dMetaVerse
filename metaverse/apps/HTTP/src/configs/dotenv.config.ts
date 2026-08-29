import dotenv from "dotenv";
dotenv.config();

interface ENV {
  HTTP_PORT: number;
}

const env: ENV = {
  HTTP_PORT: Number(process.env.HTTP_PORT),
};

export default env;