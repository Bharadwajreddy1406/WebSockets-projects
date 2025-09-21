import express from "express";
import { WebSocketServer } from "ws";
import { handleConnection } from "./wsHandlers";
const app = express();
const PORT = 3000;

const server = app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

const wss = new WebSocketServer({
  server: server,
  autoPong: true,
  clientTracking: true,
});

wss.on("connection", (socket, request) => {

    handleConnection(socket,request,wss);
});
