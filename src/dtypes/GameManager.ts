import { game } from "./game";
import { WebSocket } from "ws";
import {INIT_GAME,MOVE} from "./moretypes";

export class GameManager {
    public games: game[];
    public users: WebSocket[];
    private pendingPlayer: WebSocket | null;

    constructor() {
        this.games = [];
        this.users = [];
        this.pendingPlayer = null;
    }

    addUser(player: WebSocket) {
        this.users.push(player);
        this.handleMessages(player);
    }

    removeUser(player: WebSocket) {
        this.users = this.users.filter(u => u !== player);

        if (this.pendingPlayer === player) {
            this.pendingPlayer = null;
        }
    }

    private handleMessages(player: WebSocket) {
        player.on("message", (data) => {


            const msg = JSON.parse(data.toString());

            switch (msg.type) {

                case INIT_GAME:

                    if (this.pendingPlayer == null) {
                        this.pendingPlayer = player;
                    } else {

                        const newGame = new game(
                            this.pendingPlayer,
                            player
                        );

                        this.games.push(newGame);

                        this.pendingPlayer = null;
                    }

                    break;

                case MOVE:

                    const currentGame = this.games.find(
                        g => g.player1 === player || g.player2 === player
                    );

                    if (!currentGame) return;

                    currentGame.makeMove(player,msg.move);

                    break;
            }
        });
    }
}