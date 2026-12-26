const display = document.getElementById("display");
const previous = document.getElementById("previous");
const buttons = document.querySelector(".buttons");

let current = "0";
let firstNumber = null;
let operator = null;
let waitingForNumber = false;
let repeatNumber = null;

function updateDisplay() {
    display.value = current;
}

function inputNumber(value) {
    if (current === "Error") clearAll();

    if (waitingForNumber) {
        current = value;
        if (repeatNumber !== null) {
            firstNumber = null;
            operator = null;
            repeatNumber = null;
        }
        waitingForNumber = false;
    } else if (current === "0") {
        current = value;
    } else if (current.length < 15) {
        current += value;
    }

    updateDisplay();
}

function inputDecimal() {
    if (current === "Error") clearAll();

    if (waitingForNumber) {
        current = "0.";
        if (repeatNumber !== null) {
            firstNumber = null;
            operator = null;
            repeatNumber = null;
        }
        waitingForNumber = false;
    } else if (!current.includes(".")) {
        current += ".";
    }

    updateDisplay();
}

function calculateResult(a, b, op) {
    switch (op) {
        case "+":
            return a + b;
        case "-":
            return a - b;
        case "*":
            return a * b;
        case "/":
            if (b === 0) throw new Error("Cannot divide by zero");
            return a / b;
        default:
            return b;
    }
}

function formatResult(value) {
    if (!Number.isFinite(value)) throw new Error("Invalid calculation");
    return String(Number(value.toPrecision(12)));
}

function chooseOperator(nextOperator) {
    const inputValue = parseFloat(current);

    if (operator && !waitingForNumber) {
        try {
            const result = calculateResult(firstNumber, inputValue, operator);
            firstNumber = Number(formatResult(result));
            current = formatResult(result);
            updateDisplay();
        } catch {
            showError();
            return;
        }
    } else if (operator === null) {
        firstNumber = inputValue;
    } else {
        previous.textContent = firstNumber + " " + nextOperator;
    }

    operator = nextOperator;
    repeatNumber = null;
    waitingForNumber = true;
    previous.textContent = current + " " + operator;
}

function calculate() {
    if (operator === null) return;
    if (waitingForNumber && repeatNumber === null) return;

    try {
        const secondNumber = waitingForNumber ? repeatNumber : parseFloat(current);
        if (secondNumber === null) return;
        const result = calculateResult(firstNumber, secondNumber, operator);

        previous.textContent =
            firstNumber + " " + operator + " " + secondNumber + " =";
        current = formatResult(result);
        repeatNumber = secondNumber;
        firstNumber = Number(formatResult(result));
        waitingForNumber = true;
        updateDisplay();
    } catch {
        showError();
    }
}

function clearAll() {
    current = "0";
    firstNumber = null;
    operator = null;
    waitingForNumber = false;
    repeatNumber = null;
    previous.textContent = "";
    updateDisplay();
}

function deleteLast() {
    if (waitingForNumber || current === "Error") return;

    current = current.length > 1 ? current.slice(0, -1) : "0";
    if (current === "-") current = "0";
    updateDisplay();
}

function percentage() {
    if (current === "Error") return;
    current = formatResult(parseFloat(current) / 100);
    updateDisplay();
}

function showError() {
    current = "Error";
    firstNumber = null;
    operator = null;
    waitingForNumber = true;
    previous.textContent = "";
    updateDisplay();
}

buttons.addEventListener("click", function(event) {
    const button = event.target.closest("button");
    if (!button) return;

    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
        if ("0123456789".includes(value) && value.length === 1) {
            inputNumber(value);
        } else if (value === ".") {
            inputDecimal();
        } else if (value === "%") {
            percentage();
        } else {
            chooseOperator(value);
        }
    }

    if (action === "clear") clearAll();
    if (action === "delete") deleteLast();
    if (action === "calculate") calculate();
});

document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (key >= "0" && key <= "9") {
        inputNumber(key);
    } else if (key === ".") {
        inputDecimal();
    } else if (["+", "-", "*", "/"].includes(key)) {
        chooseOperator(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearAll();
    } else if (key === "%") {
        percentage();
    }
});

updateDisplay();
