// 1. Находим элементы на странице
const display = document.getElementById('display');
const buttonsContainer = document.querySelector('.buttons');
const historyDisplay = document.getElementById('history');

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

  historyDisplay.textContent = `${previousInput} ${currentOperator}`;
}

// 7. Очистка (C)
function clear() {
  currentInput = '0';
  previousInput = '';
  currentOperator = null;
  shouldResetDisplay = false;
  historyDisplay.textContent = '';
  updateDisplay();
}

// 8. Удаление последнего символа (⌫)
function deleteLast() {
  if (shouldResetDisplay) return;
  currentInput = currentInput.slice(0, -1);
  if (currentInput === '') currentInput = '0';
  updateDisplay();
}

// 8.1. Вычисление квадратного корня
function calculateSqrt() {
  const current = parseFloat(currentInput);
  if (current < 0) {
    currentInput = 'Ошибка'; // Корень из отрицательного числа не существует
  } else {
    currentInput = String(Math.sqrt(current));
  }
  shouldResetDisplay = true;
  updateDisplay();
}

// 8.2. Возведение в квадрат
function calculateSquare() {
  const current = parseFloat(currentInput);
  currentInput = String(current * current);
  shouldResetDisplay = true;
  updateDisplay();
}

// 8.3. Вычисление процента
function calculatePercent() {
  const current = parseFloat(currentInput);
  currentInput = String(current / 100); // Делим на 100
  shouldResetDisplay = true;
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

    // Записываем в историю, что мы посчитали
  historyDisplay.textContent = `${prev} ${currentOperator} ${current} =`;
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
    case 'sqrt': calculateSqrt(); break;
    case 'square': calculateSquare(); break;
    case 'percent': calculatePercent(); break;
  }
});
// 12. Обработка нажатий на клавиатуре (УЛУЧШЕННАЯ ВЕРСИЯ)
document.addEventListener('keydown', (event) => {
  const key = event.key;
  const code = event.code; // <--- НОВАЯ ПЕРЕМЕННАЯ (физическая клавиша)

  // 1. Цифры (от 0 до 9)
  if (key >= '0' && key <= '9') {
    inputDigit(key);
  } 
  // 2. Точка или запятая
  else if (key === '.' || key === ',') {
    inputDecimal();
  } 
  // 3. ОПЕРАТОРЫ
  else if (
    key === '+' || key === '-' || key === '*' || key === '/' || // Английская раскладка / нампад
    code === 'Equal' || code === 'Minus' || code === 'Slash' || // Физические клавиши верхнего ряда
    code === 'NumpadAdd' || code === 'NumpadSubtract' || code === 'NumpadMultiply' || code === 'NumpadDivide' // Нампад
  ) {
    // Чтобы не было бага (когда нажимаем Equal без Shift, приходит '='), конвертируем:
    let op = key;
    if (code === 'Equal') op = '+';
    if (code === 'Minus') op = '-';
    if (code === 'Slash') op = '/';
    
    handleOperator(op);
  } 
  // 4. Enter или равно
  else if (key === 'Enter' || key === '=') {
    event.preventDefault();
    handleEquals();
  } 
  // 5. Backspace (удалить)
  else if (key === 'Backspace') {
    deleteLast();
  } 
  // 6. Escape (сброс)
  else if (key === 'Escape') {
    clear();
  }
  
  else if (key === '%') {
    calculatePercent();
  }
});
// 13. Смена темы
const themeToggleBtn = document.getElementById('theme-toggle');

// Проверяем, сохранена ли тема в памяти браузера
const currentTheme = localStorage.getItem('theme');

// Если тема была светлая — включаем её при загрузке
if (currentTheme === 'light') {
  document.body.classList.add('light-theme');
  themeToggleBtn.textContent = '☀️';
}

// Обработка клика по кнопке
themeToggleBtn.addEventListener('click', () => {
  // Переключаем класс на теле страницы
  document.body.classList.toggle('light-theme');
  
  // Меняем иконку и сохраняем выбор
  if (document.body.classList.contains('light-theme')) {
    themeToggleBtn.textContent = '☀️';
    localStorage.setItem('theme', 'light');
  } else {
    themeToggleBtn.textContent = '🌙';
    localStorage.setItem('theme', 'dark');
  }
});