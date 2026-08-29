import app from "@/app.js";
import http from "http";
import env from "@configs/dotenv.config.js";

const server = http.createServer(app);

server.listen(env.HTTP_PORT, () => {
    console.info(`METAVERSE SERVER IS RUNNING ON PORT NO.: ${env.HTTP_PORT}`);
});