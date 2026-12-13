
const display = document.getElementById("display");

let currentValue = "0";
let previousValue = null;
let operator = null;
let waitingForOperand = false;
let lastOperator = null;
let lastOperand = null;

function updateDisplay() {
    let value = currentValue;

    if (value !== "Error" && !value.includes("e")) {
        const parts = value.split(".");
        const integerPart = Number(parts[0]).toLocaleString("en-US");

        value = parts.length > 1
            ? integerPart + "." + parts[1]
            : integerPart;
    }

    display.textContent = value;
}

function inputNumber(number) {
    if (currentValue === "Error") {
        currentValue = "0";
    }

    if (waitingForOperand) {
        currentValue = number === "." ? "0." : number;
        waitingForOperand = false;
    } else if (number === ".") {
        if (!currentValue.includes(".")) {
            currentValue += ".";
        }
    } else {
        currentValue = currentValue === "0"
            ? number
            : currentValue + number;
    }

    updateDisplay();
}

function calculate(first, second, op) {
    switch (op) {
        case "+":
            return first + second;
        case "-":
            return first - second;
        case "*":
            return first * second;
        case "/":
            return second === 0 ? null : first / second;
        default:
            return second;
    }
}

function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return String(Number(number.toPrecision(10)));
}

function chooseOperator(nextOperator) {
    if (currentValue === "Error") return;

    const inputValue = Number(currentValue);

    if (operator && !waitingForOperand) {
        const result = calculate(
            Number(previousValue),
            inputValue,
            operator
        );

        if (result === null) {
            currentValue = "Error";
            operator = null;
            previousValue = null;
            waitingForOperand = true;
            lastOperator = null;
            lastOperand = null;
            updateDisplay();
            return;
        }

        currentValue = formatResult(result);
        previousValue = currentValue;
    } else {
        previousValue = currentValue;
    }

    operator = nextOperator;
    waitingForOperand = true;
    lastOperator = null;
    lastOperand = null;

    updateDisplay();
}

function showResult() {
    if (currentValue === "Error") return;

    if (operator !== null && !waitingForOperand) {
        const secondValue = Number(currentValue);

        const result = calculate(
            Number(previousValue),
            secondValue,
            operator
        );

        if (result === null) {
            currentValue = "Error";
        } else {
            currentValue = formatResult(result);
            lastOperator = operator;
            lastOperand = secondValue;
        }

        previousValue = null;
        operator = null;
        waitingForOperand = true;

    } else if (lastOperator !== null) {
        const result = calculate(
            Number(currentValue),
            lastOperand,
            lastOperator
        );

        currentValue = result === null
            ? "Error"
            : formatResult(result);
    }

    updateDisplay();
}

function resetCalculator() {
    currentValue = "0";
    previousValue = null;
    operator = null;
    waitingForOperand = false;
    lastOperator = null;
    lastOperand = null;

    updateDisplay();
}

function deleteNumber() {
    if (currentValue === "Error" || waitingForOperand) {
        currentValue = "0";
        waitingForOperand = false;
    } else {
        currentValue = currentValue.length > 1
            ? currentValue.slice(0, -1)
            : "0";

        if (currentValue === "-") {
            currentValue = "0";
        }
    }

    updateDisplay();
}

document.querySelectorAll("[data-value]").forEach(button => {
    button.addEventListener("click", () => {
        inputNumber(button.dataset.value);
    });
});

document.querySelectorAll("[data-operator]").forEach(button => {
    button.addEventListener("click", () => {
        chooseOperator(button.dataset.operator);
    });
});

document.querySelectorAll("[data-action]").forEach(button => {
    button.addEventListener("click", () => {
        const action = button.dataset.action;

        if (action === "reset") resetCalculator();
        if (action === "delete") deleteNumber();
        if (action === "calculate") showResult();
    });
});

// Theme settings

const themeButtons = document.querySelectorAll("[data-theme]");
const themeDot = document.getElementById("themeDot");

function setTheme(theme, save = true) {
    document.documentElement.setAttribute("data-theme", theme);

    themeDot.style.transform = `translateX(${(theme - 1) * 20}px)`;

    if (save) {
        localStorage.setItem("calculatorTheme", theme);
    }
}

const savedTheme = localStorage.getItem("calculatorTheme");

const systemTheme = window.matchMedia(
    "(prefers-color-scheme: light)"
).matches ? "2" : "1";

setTheme(savedTheme || systemTheme, !savedTheme);

themeButtons.forEach(button => {
    button.addEventListener("click", () => {
        setTheme(button.dataset.theme);
    });
});

themeDot.addEventListener("click", () => {
    const currentTheme = Number(
        document.documentElement.getAttribute("data-theme")
    );

    const nextTheme = currentTheme === 3 ? 1 : currentTheme + 1;

    setTheme(String(nextTheme));
});

// Keyboard support

document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        inputNumber(key);
    }

    if (["+", "-", "*", "/"].includes(key)) {
        chooseOperator(key);
    }

    if (key === "Enter" || key === "=") {
        event.preventDefault();
        showResult();
    }

    if (key === "Backspace") {
        deleteNumber();
    }

    if (key === "Escape") {
        resetCalculator();
    }
});

updateDisplay();
