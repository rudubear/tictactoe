const displayController = function(document){

    function initializeDisplay() {
        const gamePlayText = document.getElementById('gamePlayText');
        const btnPlayGame = document.createElement('button');
        btnPlayGame.id = 'btnPlayGame';
        btnPlayGame.classList = 'button';
        btnPlayGame.innerText = "Start Game"
        btnPlayGame.addEventListener("click", startGame, {once:true});
        gamePlayText.appendChild(btnPlayGame);
    }

    function startGame(){
        //render gameboard, reset internal board, advance current_state 0 --> 1
        //console.log(`starting game ${game.getCurrentState()}`);
        game.playTheGame() ;
        game.nextGameState();

        //get player info
        //console.log(`collect player info ${game.getCurrentState()}`);
        const divPlayer1 = document.getElementById('player1Text');
        const txtBoxPlayer1 = document.createElement('input');
        txtBoxPlayer1.id = 'inputPlayer1Name';
        txtBoxPlayer1.type = "text";
        txtBoxPlayer1.classList += "inputText";

        const divPlayer2 = document.getElementById('player2Text');
        const txtBoxPlayer2 = document.createElement('input');
        txtBoxPlayer2.id = 'inputPlayer2Name'
        txtBoxPlayer2.type = "text"
        txtBoxPlayer2.classList += "inputText";

        divPlayer1.appendChild(txtBoxPlayer1);
        divPlayer2.appendChild(txtBoxPlayer2);

        //rewrite the start game button
        const btnPlayGame = document.getElementById('btnPlayGame');
        btnPlayGame.innerText = "Confirm Names"
        btnPlayGame.removeEventListener('click', startGame, {once:true})
        btnPlayGame.addEventListener("click", createPlayers);
    }

    function createPlayers() {
        //create players and advanced game state 1 --> 2
        
        game.playTheGame();
        if (game.checkIfPlayersExist()) {
            
            const btnStartGame = document.getElementById('btnPlayGame')
            btnStartGame.innerText = "Game is underway"
            btnStartGame.removeEventListener("click", createPlayers)
            btnStartGame.disabled = true;
            game.nextGameState();
            //console.log(`lets move to players taking turns ${game.getCurrentState()}`);

            const divPlayer1 = document.getElementById('player1Text');
            const divPlayer2 = document.getElementById('player2Text');
            const txtBoxPlayer1 = document.getElementById('inputPlayer1Name');
            const txtBoxPlayer2 = document.getElementById('inputPlayer2Name');

            divPlayer1.innerText = txtBoxPlayer1.value;
            divPlayer2.innerText = txtBoxPlayer2.value;
            txtBoxPlayer1.remove();
            txtBoxPlayer2.remove();

            const player1Score = document.createElement('p');
            player1Score.type = "text";
            player1Score.id = "player1Score";
            player1Score.innerText = game.getPlayer1Score();

            const player2Score = document.createElement('p');
            player2Score.type = "text";
            player2Score.id = "player2Score";
            player2Score.innerText = game.getPlayer2Score();

            divPlayer1.append(player1Score);
            divPlayer2.append(player2Score);

        }
        else {
            console.log('please enter player info');
        }
    }

    function renderGameBoard(gameBoard){
        for (let i = 0; i < 9 ; i++){
            const board = document.getElementById('divGameBoard')
            const square = document.createElement('div')
            square.classList += "square";
            //square.innerText = gameBoard.getActiveBoard()[i];
            let squareNumber = i;
            square.setAttribute("squareNumber", `${squareNumber}`);

            square.addEventListener('click', function(e){
                game.playTheGame(e)
            });

            board.appendChild(square);
        }
    }

    function updateGameBoardSquare(squareNumber, player){
        let targetSquare = document.querySelector(`[squareNumber="${squareNumber}"]`);
        //console.log(targetSquare);
        targetSquare.innerText = player.getMarker();
    }

    function showWinner(name, winCondition) {
        const gamePlayText = document.getElementById('gamePlayText');
        let winnerText = document.createElement('p');
        winnerText.id = "winnerText";
        let strWinningText = `${name} has won!`
        winnerText.textContent = strWinningText;

        gamePlayText.appendChild(winnerText);

        for (let i = 0; i < winCondition.length; i++) {
            let targetSquare = document.querySelector(`[squareNumber="${winCondition[i]}"]`);
            targetSquare.innerText.classList += 'winningSquare';
            targetSquare.setAttribute("style","font-weight:bold; font-size: larger; color:#006400");
        }

        updatePlayerScores();

        prepForReset();
    }

    function showTie() {
        const gamePlayText = document.getElementById('gamePlayText');
        let winnerText = document.createElement('p');
        winnerText.id = "winnerText";
        let strWinningText = "This game is a tie!"
        winnerText.textContent = strWinningText;

        gamePlayText.appendChild(winnerText);

        prepForReset();
    }
    
    function updatePlayerScores(){
        let player1Score = document.getElementById('player1Score');
        let player2Score = document.getElementById('player2Score');

        let strPlayer1Score = game.getPlayer1Score();
        let strPlayer2Score = game.getPlayer2Score();

        player1Score.innerText = strPlayer1Score;
        player2Score.innerText = strPlayer2Score;


    }

    function prepForReset (){
        //rewrite the start game button
        const btnPlayGame = document.getElementById('btnPlayGame');
        btnPlayGame.innerText = "Play another"
        btnPlayGame.removeEventListener('click', startGame, {once:true} )
        btnPlayGame.addEventListener("click", resetGame, {once:true} );
        btnPlayGame.disabled = false;
    }


    function resetGame() {
        for (let i = 0; i < 9 ; i++){
            let targetSquare = document.querySelector(`[squareNumber="${i}"]`);
            targetSquare.innerText.classList += 'winningSquare';
            targetSquare.removeAttribute("style");
            targetSquare.innerText = "";
        }

        document.getElementById('winnerText').remove();

        const btnStartGame = document.getElementById('btnPlayGame')
        btnStartGame.innerText = "Game is underway"
        btnStartGame.removeEventListener("click", resetGame, {once:true});
        btnStartGame.disabled = true;

        game.clearPlayerMarkers();
        game.startGame();
        game.newGameState();


    }

    return {initializeDisplay, renderGameBoard, updateGameBoardSquare, showWinner, showTie};
}(document);

const game = function (displayController) {
    let player1 = null;
    let player2 = null;
    let gameBoard = null;
    let currentState = 0;
    //let winner = null;
    //let winningPlay = null;

    const states = {
        0: "Start Game",
        1: "Gathering Player Info",
        2: "Player 1 Turn",
        3: "Player 2 Turn",
        4: "Player 1 Has Won",
        5: "Player 2 Has Won",
        6: "Game Tie",
        7: "Game Over"
    };

    const getCurrentState = () => { return currentState; };
    const nextGameState = () => { ++currentState; };
    const nextPlayersTurn = () => { 
        if (currentState == 2) {
            currentState = 3;
        }
        else if (currentState == 3) {
            currentState = 2;
        }
    };

    const tieGameState = () => { currentState = 6; };
    const player1WonState = () => { currentState = 4; };
    const player2WonState = () => { currentState = 5; };
    const endGameState = () => { currentState = 7; };
    const newGameState = () => { currentState = 2; };

    //const prevGameState = () => {--currentState; };

    const checkIfPlayersExist = () => { return (player1 && player2 ) };
    const getPlayer1Score = () => { return (player1.getScore()); } ;
    const getPlayer2Score = () => { return (player2.getScore()); } ;

    const clearPlayerMarkers = () => { 
        player1.resetMarkers();
        player2.resetMarkers(); 
    };

    const setGameBoard = (aNewGameBoard) => {
        gameBoard = aNewGameBoard;
        currentState = 0;
    }

    function playTheGame(e = null) {
        console.log(`${states[currentState]}`);

        if ((currentState == 0) && (e == null)) {
            startGame();
            displayController.renderGameBoard(gameBoard);
        }
        else if ((currentState == 1)  && (e == null)){
            takePlayerInfo(currentState);
        }
        else if (currentState == 2) {
            if (playerTakeTurn(e, player1)){
                nextPlayersTurn();
                const results = gameBoard.checkBoardCondition(player1);
                const didSomeoneWin = results.winner;
                winCondition = results.winCondition;
                
                if (didSomeoneWin){
                    player1WonState();
                    winningPlay = winCondition;

                }
                else if (gameBoard.checkTie()){
                    console.log("we have tied! no squares left");
                    tieGameState();
                }
            }
            console.log(`${player1.getName()} has chosen ${player1.getMarkersOnBoard()} on the board so far`);
            console.log(`Game board state is ${gameBoard.getActiveBoard()}`);
        }
        else if (currentState == 3) {
            if (playerTakeTurn(e, player2)){
                nextPlayersTurn();
                const results = gameBoard.checkBoardCondition(player2);
                const didSomeoneWin = results.winner;
                winCondition = results.winCondition;

                if (didSomeoneWin){
                    player2WonState();
                    winningPlay = winCondition;
                }
                else if (gameBoard.checkTie()){
                    console.log("we have tied! no squares left");
                    tieGameState();
                }
            }

            console.log(`${player2.getName()} has chosen ${player2.getMarkersOnBoard()} on the board so far`);
            console.log(`Game board state is ${gameBoard.getActiveBoard()}`);
            
        }
        
        //we run this separately from the block above
        if (currentState == 4) {
            processWin(player1, winCondition);
            console.log("wrapping up game with winner");
            endGameState();
        }

        if (currentState == 5) {
            processWin(player2, winCondition);
            console.log("wrapping up game with winner");
            endGameState();
        }

        if (currentState == 6) {
            processTie();
            console.log("wrapping up game as tie");
            endGameState();
        }

        if (currentState == 7) {
            console.log("Game has ended")
        }

    }

    function startGame() {
        console.log(`Board has been reset ${currentState}`);
        gameBoard.resetBoard();
    }

    function takePlayerInfo(currentState){
        const player1Name = document.getElementById('inputPlayer1Name').value;
        const player2Name = document.getElementById('inputPlayer2Name').value;
        if ((player1Name !== "") && (player2Name !== "")) {
            player1 = createUser(player1Name, 'X');
            player2 = createUser(player2Name, 'O');
            console.log(`Welcome players ${player1.getName()} and ${player2.getName()}`);
        }
        else {
            console.log('all player names have not been entered in');
        }
    }

    function playerTakeTurn(e, currentPlayer) {
        //console.log(e.target.getAttribute("squarenumber"));
        const input = e.target.getAttribute("squarenumber");
        //console.log(aPlayer);
        //let input = prompt("Enter a position on board");
        if ((game.getCurrentState() == 2) || (game.getCurrentState() == 3)) {
            let markResult = gameBoard.markOnBoard(input, currentPlayer.getMarker());
            if (markResult) {
                currentPlayer.addMarkersOnBoard(input);
                displayController.updateGameBoardSquare(input,currentPlayer);
                return markResult;
            }
        }
        else {
            console.log("A game is not underway");
            return 0;
        }
    }

    function processWin(winningPlayer, winCondition) {
        winningPlayer.increaseScore();
        displayController.showWinner(winningPlayer.getName(), winCondition);
        //disableGameBoard();
    }

    function processTie(){
        console.log("processing tie");
        displayController.showTie();
    }


    return {playTheGame, nextGameState, setGameBoard, checkIfPlayersExist, getCurrentState, getPlayer1Score, getPlayer2Score, newGameState, clearPlayerMarkers, startGame};
}(displayController);


const gameBoard = function initializeGameBoard(){

    var activeGameBoard = [0, 1, 2, 3, 4, 5, 6, 7, 8]; //empty game board with no entries
    
    const boardWinConditions = [ 
        [0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [6, 4, 2]
    ]

    const getActiveBoard = () => activeGameBoard;

    function resetBoard() {
        activeGameBoard = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    }

    function markOnBoard(input, marker) {
        const emptyCheck = /[0-8]/;
        //console.log(`is ${activeGameBoard[input]} not in ${emptyCheck}`);
        //console.log(!emptyCheck.test(activeGameBoard[input]))
        if (emptyCheck.test(activeGameBoard[input])) { 
            console.log(`this square ${input} is empty, marking with ${marker}`)
            activeGameBoard[input] = marker;
            return 1;
        }
        else {
            
            console.log(`this square ${input} is already taken`);
            return 0;
        }
    }

    function checkBoardCondition(player){
        let winner = '';
        let winCondition = null;
        for(let specificWinCondition = 0; specificWinCondition < boardWinConditions.length; specificWinCondition++){
            //console.log(`checking if ${boardWinConditions[specificWinCondition]} matches ${player.getMarker()} on the active gameboard ${activeGameBoard}`)
            if (
                activeGameBoard[boardWinConditions[specificWinCondition][0]] == player.getMarker() && 
                activeGameBoard[boardWinConditions[specificWinCondition][1]] == player.getMarker() && 
                activeGameBoard[boardWinConditions[specificWinCondition][2]] == player.getMarker() ) {
                winner = player.getName();
                winCondition = boardWinConditions[specificWinCondition];
            }
        }
        if (!!winner) {
            console.log(`${winner} has won!`)
            console.log(winCondition);
            return { winner , winCondition };
        }
        else {
            console.log("no one has won yet");
            return { winner, winCondition};
        }
    }

    function checkTie () {
        let noSquaresLeft = true;
        for (let i = 0; i < 9 ; i++) {
            if(/[0-9]/.test(activeGameBoard[i])) {
                noSquaresLeft = false;
            }
        }
        return noSquaresLeft;
    }

    return {resetBoard, markOnBoard, getActiveBoard, checkBoardCondition, checkTie};
}(document);

function createUser(capturedName, defaultMarker){
    let name = capturedName;
    let marker = defaultMarker;
    let score = 0;
    let markerOnBoard = [];

    const getScore = () => score ;
    const increaseScore = () =>  { score++; }
    const resetScore = () => { score = 0};
    const getMarkersOnBoard = () => markerOnBoard;
    const getName = () => name;
    const getMarker = () => marker; 

    const addMarkersOnBoard = (markLocation) => { 
        markerOnBoard.push(markLocation)
        //console.log(`${name} chose ${markLocation}`)
    };
    const resetMarkers = () => { markerOnBoard = [] ; };

    return {getName, getMarker, getScore, increaseScore, resetScore, getMarkersOnBoard, addMarkersOnBoard, resetMarkers};
}

displayController.initializeDisplay(document);
game.setGameBoard(gameBoard);

