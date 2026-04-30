const boardElement = document.getElementById('board');
const rollButton = document.getElementById('rollButton');
const resetButton = document.getElementById('resetButton');
const positionValue = document.getElementById('positionValue');
const diceValue = document.getElementById('diceValue');
const stateValue = document.getElementById('stateValue');
const messageBox = document.getElementById('messageBox');
const diceCube = document.getElementById('diceCube');

const jumps = {
  3: 22,
  8: 30,
  19: 41,
  28: 76,
  50: 67,
  63: 81,
  27: 10,
  39: 5,
  54: 34,
  74: 53,
  87: 24,
  95: 71,
};

const ladders = new Set([3, 8, 19, 28, 50, 63]);
const snakes = new Set([27, 39, 54, 74, 87, 95]);

let position = 0;
let isGameOver = false;

function buildBoard() {
  const cells = [];

  for (let row = 9; row >= 0; row -= 1) {
    const start = row * 10 + 1;
    const rowNumbers = Array.from({ length: 10 }, (_, index) => start + index);
    if (row % 2 === 1) {
      rowNumbers.reverse();
    }
    cells.push(...rowNumbers);
  }

  boardElement.innerHTML = '';

  cells.forEach((cellNumber) => {
    const cell = document.createElement('div');
    cell.className = 'cell';
    cell.dataset.cell = String(cellNumber);

    if (ladders.has(cellNumber)) {
      cell.classList.add('cell--ladder');
      const badge = document.createElement('span');
      badge.className = 'cell__badge cell__badge--ladder';
      badge.textContent = `↑ ${jumps[cellNumber]}`;
      cell.appendChild(badge);
    }

    if (snakes.has(cellNumber)) {
      cell.classList.add('cell--snake');
      const badge = document.createElement('span');
      badge.className = 'cell__badge cell__badge--snake';
      badge.textContent = `↓ ${jumps[cellNumber]}`;
      cell.appendChild(badge);
    }

    const label = document.createElement('span');
    label.textContent = cellNumber;
    cell.appendChild(label);
    boardElement.appendChild(cell);
  });
}

function setMessage(text) {
  messageBox.textContent = text;
}

function animateDice(value) {
  diceCube.textContent = '🎲';
  diceCube.animate(
    [
      { transform: 'rotate(0deg) scale(1)' },
      { transform: 'rotate(12deg) scale(1.08)' },
      { transform: 'rotate(-8deg) scale(0.98)' },
      { transform: 'rotate(0deg) scale(1)' },
    ],
    { duration: 420, easing: 'ease-out' }
  );

  window.setTimeout(() => {
    diceCube.textContent = value;
  }, 180);
}

function renderPlayer() {
  document.querySelectorAll('.cell').forEach((cell) => {
    cell.classList.remove('cell--player', 'cell--highlight');
    const token = cell.querySelector('.token');
    if (token) token.remove();
  });

  if (position === 0) {
    positionValue.textContent = '0';
    return;
  }

  const currentCell = boardElement.querySelector(`[data-cell="${position}"]`);
  if (!currentCell) return;

  currentCell.classList.add('cell--player', 'cell--highlight');
  const token = document.createElement('div');
  token.className = 'token';
  token.textContent = '●';
  currentCell.appendChild(token);
  positionValue.textContent = String(position);
}

function setState(text) {
  stateValue.textContent = text;
}

function movePlayer() {
  if (isGameOver) return;

  const dice = Math.floor(Math.random() * 6) + 1;
  diceValue.textContent = String(dice);
  animateDice(dice);

  const target = position + dice;

  if (target > 100) {
    setState('Нужен точный финиш');
    setMessage(`Выпало ${dice}, но клетка ${target} дальше финиша. Остаёмся на ${position || 'старте'}.`);
    renderPlayer();
    return;
  }

  position = target;
  let message = `Выпало ${dice}. Вы переходите на клетку ${position}.`;
  let state = 'Ход выполнен';

  if (jumps[position]) {
    const destination = jumps[position];
    if (destination > position) {
      message = `Лестница! С клетки ${position} вы поднимаетесь на ${destination}.`;
      state = 'Подъём по лестнице';
    } else {
      message = `Ой, змея. С клетки ${position} вы скатываетесь на ${destination}.`;
      state = 'Укус змеи';
    }
    position = destination;
  }

  if (position === 100) {
    isGameOver = true;
    state = 'Победа!';
    message = 'Финиш! Вы добрались до клетки 100 и выиграли эту партию.';
    rollButton.disabled = true;
    rollButton.textContent = 'Победа!';
  }

  setState(state);
  setMessage(message);
  renderPlayer();
}

function resetGame() {
  position = 0;
  isGameOver = false;
  diceValue.textContent = '—';
  positionValue.textContent = '0';
  rollButton.disabled = false;
  rollButton.textContent = 'Бросить кубик';
  setState('Ожидание старта');
  setMessage('Новая партия готова. Нажми «Бросить кубик» и начни путь к финишу.');
  diceCube.textContent = '🎲';
  renderPlayer();
}

rollButton.addEventListener('click', movePlayer);
resetButton.addEventListener('click', resetGame);

buildBoard();
resetGame();