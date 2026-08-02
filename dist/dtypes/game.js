"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.game = void 0;
const chess_js_1 = require("chess.js");
const moretypes_1 = require("./moretypes");
class game {
    constructor(player1, player2) {
        console.log("Game Created");
        this.player1 = player1;
        this.player2 = player2;
        this.board = new chess_js_1.Chess();
        this.moves = [];
        this.movesplayed = 0;
        this.player1.send(JSON.stringify({
            type: moretypes_1.INIT_GAME,
            color: "white",
            fen: this.board.fen()
        }));
        this.player2.send(JSON.stringify({
            type: moretypes_1.INIT_GAME,
            color: "black",
            fen: this.board.fen()
        }));
    }
    makeMove(player, move) {
        const moveCount = this.board.history().length;
        // Check turn
        if (moveCount % 2 === 0 && player !== this.player1) {
            player.send(JSON.stringify({
                type: "invalidMove",
                move,
                reason: "Not your turn"
            }));
            return false;
        }
        if (moveCount % 2 === 1 && player !== this.player2) {
            player.send(JSON.stringify({
                type: "invalidMove",
                move,
                reason: "Not your turn"
            }));
            return false;
        }
        try {
            // Throws if move is illegal
            this.board.move(move);
        }
        catch (err) {
            player.send(JSON.stringify({
                type: "invalidMove",
                move,
                reason: "Illegal move"
            }));
            return false;
        }
        // Store move (optional)
        this.moves.push(`${move.from}-${move.to}`);
        // Send move to opponent
        const payload = JSON.stringify({
            type: moretypes_1.MOVE,
            move,
            fen: this.board.fen(),
            turn: this.board.turn()
        });
        this.player1.send(payload);
        this.player2.send(payload);
        if (this.board.isCheck()) {
            this.player1.send(JSON.stringify({
                type: "check"
            }));
            this.player2.send(JSON.stringify({
                type: "check"
            }));
        }
        if (this.board.isGameOver()) {
            this.player1.send(JSON.stringify({
                type: moretypes_1.GAME_OVER,
                winner: this.board.turn() === "w" ? "black" : "white"
            }));
            this.player2.send(JSON.stringify({
                type: moretypes_1.GAME_OVER,
                winner: this.board.turn() === "w" ? "black" : "white"
            }));
        }
        return true;
    }
}
exports.game = game;
