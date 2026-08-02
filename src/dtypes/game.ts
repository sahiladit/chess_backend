import { WebSocket } from "ws";
import { Chess } from "chess.js";
import {INIT_GAME, MOVE,GAME_OVER} from "./moretypes";

export class game {

    player1: WebSocket;
    player2: WebSocket;

    board: Chess;

    moves: string[];
    movesplayed : number;

    constructor(player1: WebSocket, player2: WebSocket) {

        console.log("Game Created");

        this.player1 = player1;
        this.player2 = player2;

        this.board = new Chess();

        this.moves = [];
        this.movesplayed = 0;

        this.player1.send(JSON.stringify({
            type: INIT_GAME,
            color: "white",
            fen: this.board.fen()
        }));

        this.player2.send(JSON.stringify({
            type: INIT_GAME,
            color: "black",
            fen: this.board.fen()
        }));
    }

    makeMove(player: WebSocket, move: { from: string; to: string }): boolean {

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

        } catch (err) {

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
            type: MOVE,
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
                type: GAME_OVER,
                winner: this.board.turn() === "w" ? "black" : "white"
            }));

            this.player2.send(JSON.stringify({
                type: GAME_OVER,
                winner: this.board.turn() === "w" ? "black" : "white"
            }));
        }

        return true;
    }
}