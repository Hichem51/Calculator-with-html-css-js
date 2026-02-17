const prevEl = document.getElementById("prev");
const currEl = document.getElementById("curr");

const keys = document.querySelector(".keys");

let current = "0";
let previous = "";
let operator = null;
let justEvaluated = false;

function formatNumber(str) {

    if (str === "Error") return str;


    if (str.includes(".")) {
        const [a, b] = str.split(".");
        const formattedA = Number(a || "0").toLocaleString("en-US");
        return `${formattedA}.${b}`;
    }
    return Number(str || "0").toLocaleString("en-US");
}

function updateUI() {
    currEl.textContent = formatNumber(current);
    prevEl.textContent = previous;
}

function clearAll() {
    current = "0";
    previous = "";
    operator = null;
    justEvaluated = false;
    updateUI();
}

function deleteOne() {
    if (current === "Error") return clearAll();
    if (justEvaluated) return;

    if (current.length <= 1 || (current.length === 2 && current.startsWith("-"))) {
        current = "0";
    } else {
        current = current.slice(0, -1);
    }
    updateUI();
}

function inputDigit(d) {
    if (current === "Error") clearAll();

    if (justEvaluated) {
        current = d;
        justEvaluated = false;
        updateUI();
        return;
    }

    if (current === "0") current = d;
    else current += d;

    updateUI();
}

function inputDot() {
    if (current === "Error") clearAll();

    if (justEvaluated) {
        current = "0.";
        justEvaluated = false;
        updateUI();
        return;
    }

    if (!current.includes(".")) current += ".";
    updateUI();
}

function toggleSign() {
    if (current === "Error") return clearAll();
    if (current === "0") return;

    current = current.startsWith("-") ? current.slice(1) : "-" + current;
    updateUI();
}

function toPercent() {
    if (current === "Error") return clearAll();
    const n = Number(current);
    if (!Number.isFinite(n)) return;

    current = String(n / 100);
    updateUI();
}

function compute(a, op, b) {
    const x = Number(a);
    const y = Number(b);

    if (!Number.isFinite(x) || !Number.isFinite(y)) return "Error";

    switch (op) {
        case "+": return String(x + y);
        case "-": return String(x - y);
        case "*": return String(x * y);
        case "/":
            if (y === 0) return "Error";
            return String(x / y);
        default:
            return "Error";
    }
}

function chooseOperator(op) {
    if (current === "Error") return clearAll();


    if (operator && previous && !justEvaluated) {
        const prevVal = previous.split(" ")[0];
        const result = compute(prevVal, operator, current);
        previous = `${result} ${symbolForOperator(op)}`;
        current = "0";
        operator = op;
        updateUI();
        return;
    }


    if (operator && previous && current === "0" && !previous.startsWith("0 ")) {
        previous = `${previous.split(" ")[0]} ${symbolForOperator(op)}`;
        operator = op;
        updateUI();
        return;
    }

    operator = op;
    previous = `${current} ${symbolForOperator(op)}`;
    current = "0";
    justEvaluated = false;
    updateUI();
}

function symbolForOperator(op) {
    if (op === "/") return "÷";
    if (op === "*") return "×";
    if (op === "-") return "−";
    return "+";
}

function equals() {
    if (!operator || !previous) return;

    const a = previous.split(" ")[0];
    const b = current;

    const result = compute(a, operator, b);

    previous = `${formatNumber(a)} ${symbolForOperator(operator)} ${formatNumber(b)} =`;
    current = result;
    operator = null;
    justEvaluated = true;
    updateUI();
}

keys.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const digit = btn.dataset.digit;
    const op = btn.dataset.op;
    const action = btn.dataset.action;

    if (digit) return inputDigit(digit);
    if (op) return chooseOperator(op);

    switch (action) {
        case "clear": return clearAll();
        case "delete": return deleteOne();
        case "dot": return inputDot();
        case "equals": return equals();
        case "sign": return toggleSign();
        case "percent": return toPercent();
    }
});

document.addEventListener("keydown", (e) => {
    const k = e.key;

    if (k >= "0" && k <= "9") return inputDigit(k);
    if (k === ".") return inputDot();

    if (k === "+" || k === "-" || k === "*" || k === "/") return chooseOperator(k);
    if (k === "Enter" || k === "=") {
        e.preventDefault();
        return equals();
    }
    if (k === "Backspace") return deleteOne();
    if (k === "Escape") return clearAll();
});

updateUI();