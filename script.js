
const ticTacToeGame = (() => {
  const Player = (name, marker) => {
    const getName = () => name;
    const getMarker = () => marker;

    return { getName, getMarker };
  };

  const GameBoard = (() => {
    const winningPatterns = [
      [0, 1, 2],
      [3, 4, 5],
      [6, 7, 8],
      [0, 3, 6],
      [1, 4, 7],
      [2, 5, 8],
      [0, 4, 8],
      [2, 4, 6],
    ];

    let board = Array(9).fill('');

    const reset = () => {
      board = Array(9).fill('');
    };

    const getBoard = () => [...board];

    const markCell = (index, marker) => {
      if (!Number.isInteger(index) || index < 0 || index >= board.length) {
        return false;
      }

      if (board[index] !== '') {
        return false;
      }

      board[index] = marker;
      return true;
    };

    const isFull = () => board.every((cell) => cell !== '');

    const checkWinner = (marker) =>
      winningPatterns.some((pattern) =>
        pattern.every((index) => board[index] === marker)
      );
    return { reset, getBoard, markCell, isFull, checkWinner };
  })();

  const Game = (() => {
    let players = [];
    let currentPlayerIndex = 0;
    let winner = null;
    let gameOver = false;

    const start = (playerOneName = 'Player 1', playerTwoName = 'Player 2') => {
      players = [
        Player(playerOneName, 'X'),
        Player(playerTwoName, 'O'),
      ];
      currentPlayerIndex = 0;
      winner = null;
      gameOver = false;
      GameBoard.reset();
    };

    const getPlayers = () => [...players];
    const getCurrentPlayer = () => players[currentPlayerIndex] || null;
    const getWinner = () => winner;
    const isGameOver = () => gameOver;
    const isDraw = () => winner === 'Draw';

    const switchPlayer = () => {
      if (players.length > 1) {
        currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
      }
    };

    const playMove = (index) => {
      if (gameOver || players.length === 0) {
        return false;
      }

      const currentPlayer = getCurrentPlayer();
      if (!currentPlayer) {
        return false;
      }

      if (!GameBoard.markCell(index, currentPlayer.getMarker())) {
        return false;
      }

      if (GameBoard.checkWinner(currentPlayer.getMarker())) {
        winner = currentPlayer.getName();
        gameOver = true;
        return true;
      }

      if (GameBoard.isFull()) {
        winner = 'Draw';
        gameOver = true;
        return true;
      }

      switchPlayer();
      return true;
    };

    const getBoard = () => GameBoard.getBoard();

    return {
      start,
      playMove,
      getBoard,
      getPlayers,
      getCurrentPlayer,
      getWinner,
      isGameOver,
      isDraw,
    };
  })();

  const createDisplayController = () => {
    if (typeof document === 'undefined') {
      return null;
    }

    const cells = Array.from(document.querySelectorAll('.cell'));
    const statusText = document.querySelector('#status');
    const playerOneInput = document.querySelector('#player-one');
    const playerTwoInput = document.querySelector('#player-two');
    const startButton = document.querySelector('#start-game');

    const renderBoard = () => {
      const board = Game.getBoard();

      cells.forEach((cell, index) => {
        const value = board[index];
        cell.textContent = value;
        cell.classList.toggle('filled', value !== '');
        cell.classList.toggle('text-x', value === 'X');
        cell.classList.toggle('text-o', value === 'O');
        cell.disabled = value !== '' || Game.isGameOver();
      });
    };

    const updateStatus = () => {
      if (!statusText) {
        return;
      }

      if (Game.isGameOver()) {
        statusText.textContent =
          Game.getWinner() === 'Draw'
            ? "It's a draw!"
            : `${Game.getWinner()} wins!`;
        return;
      }

      const currentPlayer = Game.getCurrentPlayer();
      if (!currentPlayer) {
        statusText.textContent = 'Game is ready.';
        return;
      }

      statusText.textContent = `${currentPlayer.getName()}'s turn (${currentPlayer.getMarker()})`;
    };

    const handleCellClick = (event) => {
      const index = Number(event.target.dataset.index);
      if (Number.isNaN(index)) {
        return;
      }

      const moveWasMade = Game.playMove(index);
      if (!moveWasMade) {
        return;
      }

      renderBoard();
      updateStatus();
    };

    const startGame = () => {
      const playerOneName = playerOneInput && playerOneInput.value.trim() ? playerOneInput.value.trim() : 'Player 1';
      const playerTwoName = playerTwoInput && playerTwoInput.value.trim() ? playerTwoInput.value.trim() : 'Player 2';

      Game.start(playerOneName, playerTwoName);
      renderBoard();
      updateStatus();
    };

    if (cells.length > 0) {
      cells.forEach((cell) => cell.addEventListener('click', handleCellClick));
    }

    if (startButton) {
      startButton.addEventListener('click', startGame);
    }

    return { renderBoard, updateStatus, startGame };
  };

  const DisplayController = createDisplayController();

  Game.start();
  if (DisplayController) {
    DisplayController.renderBoard();
    DisplayController.updateStatus();
  }

  return { Game, GameBoard, DisplayController };
})();