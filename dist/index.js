"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.wss = void 0;
const ws_1 = require("ws");
const GameManager_1 = require("./dtypes/GameManager");
const wss = new ws_1.WebSocketServer({ port: 8080 });
exports.wss = wss;
const gameManager = new GameManager_1.GameManager();
wss.on("connection", (ws) => {
    console.log("Client connected");
    gameManager.addUser(ws);
    ws.on("close", () => {
        console.log("Client disconnected");
        gameManager.removeUser(ws);
    });
});
