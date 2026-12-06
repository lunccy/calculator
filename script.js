// 1. Находим элементы на странице
const display = document.getElementById('display');
const buttonsContainer = document.querySelector('.buttons');

// 2. Переменные-состояния (память калькулятора)
let currentInput = '0';         // Что сейчас на экране
let previousInput = '';         // Число, которое ввели до оператора
let currentOperator = null;     // Знак (+, -, *, /)
let shouldResetDisplay = false; // Нужно ли стереть экран для новой цифры

// 3. Функция обновления экрана
function updateDisplay() {
  display.value = currentInput;
}

// 4. Ввод цифры
function inputDigit(digit) {
  if (currentInput === '0' || shouldResetDisplay) {
    currentInput = digit;
    shouldResetDisplay = false;
  } else {
    currentInput += digit;
  }
  updateDisplay();
}

// 5. Ввод точки (дроби)
function inputDecimal() {
  if (shouldResetDisplay) {
    currentInput = '0';
    shouldResetDisplay = false;
  }
  if (!currentInput.includes('.')) {
    currentInput += '.';
  }
  updateDisplay();
}

// 6. Нажатие на оператор (+, -, *, /)
function handleOperator(op) {
  if (currentOperator && shouldResetDisplay) {
    currentOperator = op;
    return;
  }
  if (previousInput !== '' && currentOperator) {
    calculate();
  }
  previousInput = currentInput;
  currentOperator = op;
  shouldResetDisplay = true;
}

// 7. Очистка (C)
function clear() {
  currentInput = '0';
  previousInput = '';
  currentOperator = null;
  shouldResetDisplay = false;
  updateDisplay();
}

// 8. Удаление последнего символа (⌫)
function deleteLast() {
  if (shouldResetDisplay) return;
  currentInput = currentInput.slice(0, -1);
  if (currentInput === '') currentInput = '0';
  updateDisplay();
}

// 9. Сама математика
function calculate() {
  const prev = parseFloat(previousInput);
  const current = parseFloat(currentInput);
  if (isNaN(prev) || isNaN(current)) return;

  let result;
  switch (currentOperator) {
    case '+': result = prev + current; break;
    case '-': result = prev - current; break;
    case '*': result = prev * current; break;
    case '/': 
      if (current === 0) {
        result = 'Ошибка';
      } else {
        result = prev / current;
      }
      break;
    default: return;
  }

  currentInput = String(Math.round(result * 1e10) / 1e10);
  currentOperator = null;
  shouldResetDisplay = true;
  updateDisplay();
}

// 10. Нажатие на "="
function handleEquals() {
  if (currentOperator && previousInput !== '') {
    calculate();
    previousInput = '';
  }
}

// 11. Ловим клики по кнопкам
buttonsContainer.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const action = button.dataset.action;
  const value = button.dataset.value;

  switch (action) {
    case 'digit': inputDigit(value); break;
    case 'decimal': inputDecimal(); break;
    case 'operator': handleOperator(value); break;
    case 'equals': handleEquals(); break;
    case 'clear': clear(); break;
    case 'delete': deleteLast(); break;
  }
});