"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameManager = void 0;
const game_1 = require("./game");
const moretypes_1 = require("./moretypes");
class GameManager {
    constructor() {
        this.games = [];
        this.users = [];
        this.pendingPlayer = null;
    }
    addUser(player) {
        this.users.push(player);
        this.handleMessages(player);
    }
    removeUser(player) {
        this.users = this.users.filter(u => u !== player);
        if (this.pendingPlayer === player) {
            this.pendingPlayer = null;
        }
    }
    handleMessages(player) {
        player.on("message", (data) => {
            const msg = JSON.parse(data.toString());
            switch (msg.type) {
                case moretypes_1.INIT_GAME:
                    if (this.pendingPlayer == null) {
                        this.pendingPlayer = player;
                    }
                    else {
                        const newGame = new game_1.game(this.pendingPlayer, player);
                        this.games.push(newGame);
                        this.pendingPlayer = null;
                    }
                    break;
                case moretypes_1.MOVE:
                    const currentGame = this.games.find(g => g.player1 === player || g.player2 === player);
                    if (!currentGame)
                        return;
                    currentGame.makeMove(player, msg.move);
                    break;
            }
        });
    }
}
exports.GameManager = GameManager;
