const display = document.getElementById("display");
const historyLine = document.getElementById("history");

let current = "0";      // number being typed
let previous = null;    // first number of the pending operation
let operator = null;    // pending operator
let startNew = false;   // true when the next digit starts a new number

function update() {
  display.textContent = current;
  historyLine.textContent = operator ? `${previous} ${operator}` : "";
}

function reset() {
  current = "0";
  previous = null;
  operator = null;
  startNew = false;
}

function calculate(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "−": return a - b;
    case "×": return a * b;
    case "÷": return b === 0 ? null : a / b;
  }
}

// Remove floating point noise, so 0.1 + 0.2 shows 0.3
function format(number) {
  return String(parseFloat(number.toPrecision(12)));
}

function inputDigit(digit) {
  if (startNew || current === "Cannot divide by zero") {
    current = digit;
    startNew = false;
  } else if (current.length < 15) {
    current = current === "0" ? digit : current + digit;
  }
}

function inputDecimal() {
  if (startNew || current === "Cannot divide by zero") {
    current = "0.";
    startNew = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
}

// Solve the pending operation, if there is one
function solve() {
  if (operator === null) return true;
  const result = calculate(parseFloat(previous), parseFloat(current), operator);
  if (result === null) {
    reset();
    current = "Cannot divide by zero";
    startNew = true;
    return false;
  }
  current = format(result);
  previous = null;
  operator = null;
  startNew = true;
  return true;
}

function chooseOperator(op) {
  if (current === "Cannot divide by zero") return;
  // Pressing a second operator just replaces the first one
  if (operator && startNew) {
    operator = op;
    return;
  }
  if (!solve()) return;
  previous = current;
  operator = op;
  startNew = true;
}

function equals() {
  // Ignore "=" until the second number has been typed
  if (operator && startNew) return;
  solve();
}

function backspace() {
  if (startNew) return;
  current = current.slice(0, -1);
  if (current === "" || current === "-") current = "0";
}

document.querySelectorAll(".keys button").forEach((button) => {
  button.addEventListener("click", () => {
    const { digit, op, action } = button.dataset;
    if (digit !== undefined) inputDigit(digit);
    else if (op) chooseOperator(op);
    else if (action === "decimal") inputDecimal();
    else if (action === "equals") equals();
    else if (action === "back") backspace();
    else if (action === "clear") reset();
    update();
  });
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    event.preventDefault();
    inputDigit(key);
  } else if (key === ".") {
    event.preventDefault();
    inputDecimal();
  } else if (key === "+" || key === "-") {
    event.preventDefault();
    chooseOperator(key === "+" ? "+" : "−");
  } else if (key === "*" || key === "x" || key === "X") {
    event.preventDefault();
    chooseOperator("×");
  } else if (key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    equals();
  } else if (key === "Backspace") {
    event.preventDefault();
    backspace();
  } else if (key === "Escape" || key === "Delete" || key.toLowerCase() === "c") {
    event.preventDefault();
    reset();
  } else {
    return; // ignore other keys
  }
  update();
});

update();
