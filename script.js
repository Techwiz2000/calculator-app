class Calculator {
  constructor(prevElement, currentElement) {
    this.prevElement = prevElement;
    this.currentElement = currentElement;
    this.clear();
  }

  clear() {
    this.currentOperand = "0";
    this.previousOperand = "";
    this.operator = undefined;
    this.shouldResetCurrent = false;
    this.updateDisplay();
  }

  delete() {
    if (this.shouldResetCurrent) {
      this.currentOperand = "0";
      this.shouldResetCurrent = false;
      this.updateDisplay();
      return;
    }
    if (this.currentOperand.length <= 1) {
      this.currentOperand = "0";
    } else {
      this.currentOperand = this.currentOperand.slice(0, -1);
    }
    this.updateDisplay();
  }

  appendNumber(number) {
    if (this.shouldResetCurrent) {
      this.currentOperand = number === "." ? "0." : number;
      this.shouldResetCurrent = false;
      this.updateDisplay();
      return;
    }

    if (number === "." && this.currentOperand.includes(".")) return;

    if (this.currentOperand === "0" && number !== ".") {
      this.currentOperand = number;
    } else {
      this.currentOperand += number;
    }
    this.updateDisplay();
  }

  chooseOperator(operator) {
    if (this.currentOperand === "Error") {
      this.clear();
      return;
    }

    if (this.previousOperand !== "" && !this.shouldResetCurrent) {
      this.compute();
    }

    this.operator = operator;
    this.previousOperand = this.currentOperand;
    this.shouldResetCurrent = true;
    this.updateDisplay();
  }

  compute() {
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);
    if (isNaN(prev) || isNaN(current)) return;

    let result;
    switch (this.operator) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "*":
        result = prev * current;
        break;
      case "/":
        result = current === 0 ? "Error" : prev / current;
        break;
      case "%":
        result = (prev * current) / 100;
        break;
      default:
        return;
    }

    this.currentOperand =
      typeof result === "number" ? String(Math.round(result * 1e10) / 1e10) : result;
    this.operator = undefined;
    this.previousOperand = "";
    this.shouldResetCurrent = true;
    this.updateDisplay();
  }

  formatNumber(value) {
    if (value === "Error") return value;
    const [integerPart, decimalPart] = value.split(".");
    const formattedInt = Number(integerPart).toLocaleString("en-US");
    return decimalPart !== undefined ? `${formattedInt}.${decimalPart}` : formattedInt;
  }

  updateDisplay() {
    this.currentElement.textContent = this.formatNumber(this.currentOperand);
    const symbols = { "+": "+", "-": "−", "*": "×", "/": "÷", "%": "%" };
    this.prevElement.textContent = this.operator
      ? `${this.formatNumber(this.previousOperand)} ${symbols[this.operator] || ""}`
      : "";
  }
}

const prevElement = document.getElementById("previous-operand");
const currentElement = document.getElementById("current-operand");
const calc = new Calculator(prevElement, currentElement);

document.querySelectorAll("[data-number]").forEach((button) => {
  button.addEventListener("click", () => calc.appendNumber(button.dataset.number));
});

document.querySelectorAll("[data-operator]").forEach((button) => {
  button.addEventListener("click", () => calc.chooseOperator(button.dataset.operator));
});

document.querySelector('[data-action="clear"]').addEventListener("click", () => calc.clear());
document.querySelector('[data-action="delete"]').addEventListener("click", () => calc.delete());
document.querySelector('[data-action="equals"]').addEventListener("click", () => calc.compute());

window.addEventListener("keydown", (e) => {
  if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
    calc.appendNumber(e.key);
  } else if (["+", "-", "*", "/", "%"].includes(e.key)) {
    calc.chooseOperator(e.key);
  } else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calc.compute();
  } else if (e.key === "Backspace") {
    calc.delete();
  } else if (e.key === "Escape") {
    calc.clear();
  }
});