const input = document.getElementById("number-input");
const result = document.getElementById("result");
const historyDisplay = document.getElementById("history-display");

const historyPanel = document.getElementById("history-panel");
const historyList = document.getElementById("history-list");

let expression = "";
let calculationHistory = [];

function calculateExpression(str) {
    const tokens = str.match(/\d*\.?\d+|[+\-*/%]/g);

    if (!tokens || tokens.join("") !== str.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (tokens[position] === "+" || tokens[position] === "-") {
            const operator = tokens[position++];
            const next = parseTerm();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    function parseTerm() {
        let value = parseFactor();

        while (
            tokens[position] === "*" ||
            tokens[position] === "/"
        ) {
            const operator = tokens[position++];
            const next = parseFactor();

            if (operator === "/") {
                if (next === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value /= next;
            } else {
                value *= next;
            }
        }

        return value;
    }

    function parseFactor() {
        let sign = 1;

        while (
            tokens[position] === "+" ||
            tokens[position] === "-"
        ) {
            if (tokens[position] === "-") {
                sign *= -1;
            }

            position++;
        }

        const token = tokens[position++];

        if (!token || !/^\d*\.?\d+$/.test(token)) {
            throw new Error("Invalid number");
        }

        let value = Number(token);

        if (!Number.isFinite(value)) {
            throw new Error("Invalid number");
        }

        while (tokens[position] === "%") {
            position++;
            value /= 100;
        }

        return sign * value;
    }

    const answer = parseExpression();

    if (position !== tokens.length || !Number.isFinite(answer)) {
        throw new Error("Invalid expression");
    }

    return answer;
}

function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return Number.parseFloat(number.toPrecision(12)).toString();
}

function updateDisplay() {
    input.value = expression;
    result.value = "";
    historyDisplay.textContent = "";

    if (!expression) return;

    try {
        result.value = formatResult(calculateExpression(expression));
    } catch {
        // Wait for a complete expression.
    }
}

function addValue(value) {
    const operators = ["+", "-", "*", "/"];
    const lastChar = expression.slice(-1);

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/%]/).pop();

        if (currentNumber.includes(".")) return;

        if (!currentNumber) {
            expression += "0";
        }

        expression += ".";
    }

    else if (operators.includes(value)) {
        if (!expression) {
            if (value === "-") expression = "-";
            updateDisplay();
            return;
        }

        if (operators.includes(lastChar)) {
            expression = expression.slice(0, -1) + value;
        } else if (lastChar !== ".") {
            expression += value;
        }
    }

    else {
        expression += value;
    }

    updateDisplay();
}

function calculate() {
    if (!expression) return;

    try {
        const answer = calculateExpression(expression);
        const formattedAnswer = formatResult(answer);

        calculationHistory.unshift({
            expression: expression,
            answer: formattedAnswer
        });

        historyDisplay.textContent = expression + " =";

        expression = formattedAnswer;

        input.value = expression;
        result.value = formattedAnswer;

        updateHistory();

    } catch (error) {
        result.value = error.message === "Cannot divide by zero"
            ? "Cannot divide by 0"
            : "Invalid";
    }
}

function reset() {
    expression = "";
    input.value = "";
    result.value = "";
    historyDisplay.textContent = "";
}

function backspace() {
    expression = expression.slice(0, -1);
    updateDisplay();
}

function toggleSign() {
    if (!expression) {
        expression = "-";
        updateDisplay();
        return;
    }

    const match = expression.match(/(\d*\.?\d+%?)$/);

    if (!match) return;

    const number = match[0];
    const start = expression.length - number.length;
    const before = expression.slice(0, start);

    if (
        before.endsWith("-") &&
        (before.length === 1 ||
        /[+\-*/]$/.test(before.slice(0, -1)))
    ) {
        expression = before.slice(0, -1) + number;
    } else {
        expression = before + "-" + number;
    }

    updateDisplay();
}

function percentage() {
    if (!expression) return;

    if (/[0-9]$/.test(expression)) {
        expression += "%";
        updateDisplay();
    }
}

document.querySelectorAll(".btn").forEach(button => {
    button.addEventListener("click", () => {
        const value = button.dataset.value;
        const action = button.dataset.action;

        if (value !== undefined) addValue(value);

        if (action === "clear") reset();
        if (action === "backspace") backspace();
        if (action === "calculate") calculate();
        if (action === "sign") toggleSign();
        if (action === "percent") percentage();
    });
});

document.addEventListener("keydown", event => {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        addValue(key);
    }

    else if (["+", "-", "*", "/"].includes(key)) {
        addValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }

    else if (key === "Backspace") {
        backspace();
    }

    else if (key === "Escape") {
        reset();
    }

    else if (key === "%") {
        percentage();
    }
});

function updateHistory() {
    if (calculationHistory.length === 0) {
        historyList.innerHTML =
            '<p class="empty-history">No calculations yet.</p>';
        return;
    }

    historyList.innerHTML = "";

    calculationHistory.forEach(item => {
        const div = document.createElement("div");
        div.className = "history-item";

        const expressionText = document.createElement("p");
        expressionText.textContent = item.expression;

        const answerText = document.createElement("strong");
        answerText.textContent = "= " + item.answer;

        div.appendChild(expressionText);
        div.appendChild(answerText);

        historyList.appendChild(div);
    });
}

document.getElementById("history-btn").addEventListener("click", () => {
    historyPanel.classList.add("active");
});

document.getElementById("close-history").addEventListener("click", () => {
    historyPanel.classList.remove("active");
});

document.getElementById("clear-history").addEventListener("click", () => {
    calculationHistory = [];
    updateHistory();
});

updateHistory();
