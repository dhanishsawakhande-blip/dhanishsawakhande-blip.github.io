console.log("Dhanish's MathLab JavaScript is connected!");
/* ============================================
   DHANISH'S MATHLAB
   Scientific Calculator & Website Functions
   ============================================ */

"use strict";

// ============================================
// 1. ELEMENTS AND SETTINGS
// ============================================

const display = document.getElementById("calcDisplay");
const result = document.getElementById("calcResult");
const calculator = document.querySelector(".calculator-card");

let angleMode = "DEG";
let calculationHistory = [];

// ============================================
// 2. MATHEMATICAL FUNCTIONS
// ============================================

function factorial(n) {
    if (!Number.isInteger(n) || n < 0) {
        throw new Error("Factorial requires a non-negative integer.");
    }

    if (n > 170) {
        throw new Error("Number is too large for factorial.");
    }

    let answer = 1;

    for (let i = 2; i <= n; i++) {
        answer *= i;
    }

    return answer;
}

function toRadians(value) {
    return angleMode === "DEG"
        ? value * Math.PI / 180
        : value;
}

function fromRadians(value) {
    return angleMode === "DEG"
        ? value * 180 / Math.PI
        : value;
}

const mathFunctions = {

    sin: x => Math.sin(toRadians(x)),
    cos: x => Math.cos(toRadians(x)),

    tan: x => {
        const radians = toRadians(x);

        if (Math.abs(Math.cos(radians)) < 1e-12) {
            throw new Error("Tangent is undefined at this angle.");
        }

        return Math.tan(radians);
    },

    asin: x => {
        if (x < -1 || x > 1) {
            throw new Error("asin input must be between -1 and 1.");
        }
        return fromRadians(Math.asin(x));
    },

    acos: x => {
        if (x < -1 || x > 1) {
            throw new Error("acos input must be between -1 and 1.");
        }
        return fromRadians(Math.acos(x));
    },

    atan: x => fromRadians(Math.atan(x)),

    sqrt: x => {
        if (x < 0) {
            throw new Error("Cannot calculate square root of a negative number.");
        }
        return Math.sqrt(x);
    },

    log: x => {
        if (x <= 0) {
            throw new Error("Logarithm requires a positive number.");
        }
        return Math.log10(x);
    },

    ln: x => {
        if (x <= 0) {
            throw new Error("Natural logarithm requires a positive number.");
        }
        return Math.log(x);
    },

    abs: x => Math.abs(x),
    exp: x => Math.exp(x),
    fact: x => factorial(x)
};

// ============================================
// 3. SAFE MATHEMATICAL EXPRESSION PARSER
// ============================================

function tokenize(expression) {

    const tokens = [];
    let position = 0;

    while (position < expression.length) {

        const remaining = expression.slice(position);

        if (/^\s+/.test(remaining)) {
            position += remaining.match(/^\s+/)[0].length;
            continue;
        }

        const number = remaining.match(
            /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i
        );

        if (number) {
            tokens.push({
                type: "number",
                value: Number(number[0])
            });

            position += number[0].length;
            continue;
        }

        const identifier = remaining.match(/^[a-zA-Z]+/);

        if (identifier) {
            tokens.push({
                type: "identifier",
                value: identifier[0].toLowerCase()
            });

            position += identifier[0].length;
            continue;
        }

        const character = expression[position];

        if ("+-*/%^!()".includes(character)) {
            tokens.push({
                type: "operator",
                value: character
            });

            position++;
            continue;
        }

        throw new Error("Invalid character: " + character);
    }

    tokens.push({
        type: "end",
        value: ""
    });

    return tokens;
}

function parseExpression(tokens) {

    let position = 0;

    function current() {
        return tokens[position];
    }

    function consume(value) {
        if (current().value !== value) {
            throw new Error("Expected '" + value + "'.");
        }

        position++;
    }

    function expression() {
        let value = term();

        while (current().value === "+" ||
               current().value === "-") {

            const operator = current().value;
            position++;

            const next = term();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    function term() {
        let value = unary();

        while (["*", "/", "%"].includes(current().value)) {

            const operator = current().value;
            position++;

            const next = unary();

            if ((operator === "/" || operator === "%") && next === 0) {
                throw new Error("Division by zero is not allowed.");
            }

            if (operator === "*") value *= next;
            if (operator === "/") value /= next;
            if (operator === "%") value %= next;
        }

        return value;
    }

    function unary() {

        if (current().value === "+") {
            position++;
            return unary();
        }

        if (current().value === "-") {
            position++;
            return -unary();
        }

        return power();
    }

    function power() {

        let value = postfix();

        if (current().value === "^") {
            position++;
            const exponent = unary();

            value = Math.pow(value, exponent);
        }

        return value;
    }

    function postfix() {

        let value = primary();

        while (current().value === "!") {
            position++;
            value = factorial(value);
        }

        return value;
    }

    function primary() {

        const token = current();

        if (token.type === "number") {
            position++;
            return token.value;
        }

        if (token.value === "(") {

            position++;

            const value = expression();

            consume(")");

            return value;
        }

        if (token.type === "identifier") {

            position++;

            if (token.value === "pi") return Math.PI;
            if (token.value === "e") return Math.E;

            const functionName = token.value;

            if (!Object.hasOwn(mathFunctions, functionName)) {
                throw new Error("Unknown function: " + functionName);
            }

            consume("(");

            const argument = expression();

            consume(")");

            return mathFunctions[functionName](argument);
        }

        throw new Error("Invalid mathematical expression.");
    }

    const answer = expression();

    if (current().type !== "end") {
        throw new Error("Unexpected input: " + current().value);
    }

    return answer;
}

function calculateExpression(expression) {

    if (!expression.trim()) {
        throw new Error("Please enter a mathematical expression.");
    }

    const tokens = tokenize(expression);
    const answer = parseExpression(tokens);

    if (!Number.isFinite(answer)) {
        throw new Error("Result is too large or undefined.");
    }

    return answer;
}

// ============================================
// 4. DISPLAY AND CALCULATE
// ============================================

function formatAnswer(answer) {

    if (Number.isInteger(answer)) {
        return answer.toLocaleString("en-IN");
    }

    return Number(answer.toPrecision(12)).toString();
}

function calculate() {

    try {

        const expression = display.value;

        const answer = calculateExpression(expression);

        const formatted = formatAnswer(answer);

        result.textContent = "= " + formatted;
        result.style.color = "#bd9aff";

        addToHistory(expression, formatted);

    } catch (error) {

        result.textContent = error.message;
        result.style.color = "#ff8585";
    }
}

// ============================================
// 5. BUTTON FUNCTIONS
// ============================================

function insertValue(value) {

    display.value += value;

    display.focus();

    result.textContent = "Ready to calculate";
    result.style.color = "";
}

function deleteLast() {

    display.value = display.value.slice(0, -1);

    display.focus();
}

function clearCalculator() {

    display.value = "";

    result.textContent = "Your result will appear here";
    result.style.color = "";

    display.focus();
}

// ============================================
// 6. CONNECT CALCULATOR BUTTONS
// ============================================

document.querySelectorAll(".calculator-buttons button")
    .forEach(button => {

        button.addEventListener("click", () => {

            const value = button.dataset.value;
            const action = button.dataset.action;

            if (value !== undefined) {
                insertValue(value);
            }

            if (action === "calculate") {
                calculate();
            }

            if (action === "clear") {
                clearCalculator();
            }

            if (action === "delete") {
                deleteLast();
            }
        });
    });

// ============================================
// 7. KEYBOARD SUPPORT
// ============================================

display.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        event.preventDefault();
        calculate();
    }

    if (event.key === "Escape") {
        clearCalculator();
    }
});

// ============================================
// 8. ANGLE MODE BUTTON
// ============================================

if (calculator) {

    const modeButton = document.createElement("button");

    modeButton.id = "angleMode";
    modeButton.textContent = "Angle: DEG";
    modeButton.type = "button";

    modeButton.style.cssText = `
        margin: 12px 0;
        padding: 9px 16px;
        border: 1px solid #9b6cff;
        border-radius: 8px;
        background: #302347;
        color: white;
        cursor: pointer;
        font-weight: 600;
    `;

    const displayArea = calculator.querySelector(".calculator-display");

    displayArea.insertAdjacentElement("afterend", modeButton);

    modeButton.addEventListener("click", () => {

        angleMode = angleMode === "DEG" ? "RAD" : "DEG";

        modeButton.textContent = "Angle: " + angleMode;
    });
}

// ============================================
// 9. CALCULATION HISTORY
// ============================================

function createHistorySection() {

    if (!calculator) return;

    const history = document.createElement("div");

    history.id = "calculationHistory";

    history.innerHTML = `
        <h3>Calculation History</h3>
        <button type="button" id="clearHistory">Clear History</button>
        <ul id="historyList">
            <li>No calculations yet.</li>
        </ul>
    `;

    calculator.appendChild(history);

    document.getElementById("clearHistory")
        .addEventListener("click", () => {

            calculationHistory = [];
            renderHistory();
        });
}

function addToHistory(expression, answer) {

    calculationHistory.unshift({
        expression,
        answer
    });

    if (calculationHistory.length > 10) {
        calculationHistory.pop();
    }

    renderHistory();
}

function renderHistory() {

    const historyList = document.getElementById("historyList");

    if (!historyList) return;

    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {

        historyList.innerHTML = "<li>No calculations yet.</li>";
        return;
    }

    calculationHistory.forEach(item => {

        const li = document.createElement("li");

        li.textContent = item.expression + " = " + item.answer;

        li.title = "Click to reuse this expression";

        li.style.cursor = "pointer";

        li.addEventListener("click", () => {

            display.value = item.expression;
            display.focus();

            result.textContent = "= " + item.answer;
        });

        historyList.appendChild(li);
    });
}

createHistorySection();

// ============================================
// 10. TOPIC SEARCH
// ============================================

const searchForm = document.getElementById("searchForm");

if (searchForm) {

    searchForm.addEventListener("submit", event => {

        event.preventDefault();

        const query = document.getElementById("topicSearch")
            .value.trim().toLowerCase();

        if (!query) return;

        const sections = [
            ...document.querySelectorAll(".card, .main-section")
        ];

        const match = sections.find(section =>
            section.textContent.toLowerCase().includes(query)
        );

        if (match) {

            match.scrollIntoView({
                behavior: "smooth",
                block: "center"
            });

        } else {

            alert("No matching maths topic found. Try another keyword.");
        }
    });
}

// ============================================
// 11. NAVIGATION ACTIVE LINK
// ============================================

const navigationLinks = document.querySelectorAll("#menu a");

navigationLinks.forEach(link => {

    link.addEventListener("click", () => {

        navigationLinks.forEach(item =>
            item.classList.remove("active")
        );

        link.classList.add("active");
    });
});

// ============================================
// 12. WELCOME MESSAGE IN CONSOLE
// ============================================

console.log(
    "Welcome to Dhanish's MathLab! Mathematics starts here."
);
