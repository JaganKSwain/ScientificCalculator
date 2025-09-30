let display = document.getElementById('display');
let currentInput = '';
let angleMode = 'deg'; // Default to degrees
let lastResult = 0;

document.addEventListener('DOMContentLoaded', function() {
    initializeCalculator();
});

function initializeCalculator() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
        button.addEventListener('click', handleButtonClick);
    });
    
    document.addEventListener('keydown', handleKeyboardInput);
    
    display.value = '0';
}

function handleButtonClick(event) {
    const value = event.target.getAttribute('data-value');
    processInput(value);
}

function handleKeyboardInput(event) {
    const key = event.key;
    
    const keyMap = {
        '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
        '5': '5', '6': '6', '7': '7', '8': '8', '9': '9',
        '+': '+', '-': '-', '*': '*', '/': '/',
        '.': '.', '(': '(', ')': ')',
        'Enter': '=', '=': '=',
        'Escape': 'AC', 'Delete': 'Del', 'Backspace': 'Del',
        '%': '%', '^': '^'
    };
    
    if (keyMap[key]) {
        processInput(keyMap[key]);
    }
}

function processInput(value) {
    switch(value) {
        case 'AC':
            clearAll();
            break;
        case 'Del':
            deleteLast();
            break;
        case '=':
            calculateResult();
            break;
        case '±':
            toggleSign();
            break;
        case 'rad':
            setAngleMode('rad');
            break;
        case 'deg':
            setAngleMode('deg');
            break;
        case 'π':
            addToDisplay('π');
            break;
        case 'e':
            addToDisplay('e');
            break;
        case '√':
            addFunction('sqrt(');
            break;
        case '!':
            addFunction('!');
            break;
        default:
            addToDisplay(value);
    }
}

function clearAll() {
    currentInput = '';
    display.value = '0';
    lastResult = 0;
}

function deleteLast() {
    if (currentInput.length > 0) {
        currentInput = currentInput.slice(0, -1);
        display.value = currentInput || '0';
    }
}

function addToDisplay(value) {
    if (currentInput === '' && display.value === '0') {
        currentInput = value;
    } else {
        currentInput += value;
    }
    display.value = currentInput;
}

function addFunction(func) {
    if (func === '!') {
        // Factorial goes after the number
        currentInput += '!';
    } else {
        // Other functions go before
        currentInput += func;
    }
    display.value = currentInput;
}

function toggleSign() {
    if (currentInput) {
        if (currentInput.startsWith('-')) {
            currentInput = currentInput.substring(1);
        } else {
            currentInput = '-' + currentInput;
        }
        display.value = currentInput;
    }
}

function setAngleMode(mode) {
    angleMode = mode;
    const radBtn = document.querySelector('[data-value="rad"]');
    const degBtn = document.querySelector('[data-value="deg"]');
    
    if (mode === 'rad') {
        radBtn.style.backgroundColor = '#00ff88';
        radBtn.style.color = '#0f0f23';
        degBtn.style.backgroundColor = '';
        degBtn.style.color = '';
    } else {
        degBtn.style.backgroundColor = '#00ff88';
        degBtn.style.color = '#0f0f23';
        radBtn.style.backgroundColor = '';
        radBtn.style.color = '';
    }
}

function calculateResult() {
    if (!currentInput) return;
    
    try {
        let expression = prepareExpression(currentInput);
        
        let result = evaluateExpression(expression);
        
        if (isNaN(result) || !isFinite(result)) {
            display.value = 'Error';
            currentInput = '';
        } else {
            result = Math.round(result * 1000000000000) / 1000000000000;
            display.value = result;
            lastResult = result;
            currentInput = result.toString();
        }
    } catch (error) {
        display.value = 'Error';
        currentInput = '';
    }
}

// Prepare expression for evaluation
function prepareExpression(expr) {
    let expression = expr;
    
    expression = expression.replace(/π/g, Math.PI);
    expression = expression.replace(/e/g, Math.E);
    
    expression = expression.replace(/(\d+(\.\d+)?)%/g, '($1/100)');
    
    expression = expression.replace(/\^/g, '**');
    
    expression = expression.replace(/√\(/g, 'Math.sqrt(');
    expression = expression.replace(/√(\d+(\.\d+)?)/g, 'Math.sqrt($1)');
    expression = expression.replace(/sqrt\(/g, 'Math.sqrt(');
    
    expression = expression.replace(/(\d+(\.\d+)?)!/g, 'factorial($1)');
    
    if (angleMode === 'deg') {
        expression = expression.replace(/sin\(/g, 'Math.sin(toRadians(');
        expression = expression.replace(/cos\(/g, 'Math.cos(toRadians(');
        expression = expression.replace(/tan\(/g, 'Math.tan(toRadians(');
        // Close the extra parenthesis for degree conversion
        expression = expression.replace(/toRadians\(([^)]+)\)/g, 'toRadians($1))');
    } else {
        expression = expression.replace(/sin\(/g, 'Math.sin(');
        expression = expression.replace(/cos\(/g, 'Math.cos(');
        expression = expression.replace(/tan\(/g, 'Math.tan(');
    }
    
    expression = expression.replace(/log\(/g, 'Math.log10(');
    expression = expression.replace(/ln\(/g, 'Math.log(');
    
    expression = expression.replace(/exp\(/g, 'Math.exp(');
    
    return expression;
}

function evaluateExpression(expression) {
    // Create a safe evaluation context
    const context = {
        Math: Math,
        factorial: factorial,
        toRadians: toRadians,
        toDegrees: toDegrees
    };
    
    const func = new Function(...Object.keys(context), `return ${expression}`);
    return func(...Object.values(context));
}

// Helper function: Convert degrees to radians
function toRadians(degrees) {
    return degrees * (Math.PI / 180);
}

function toDegrees(radians) {
    return radians * (180 / Math.PI);
}

function factorial(n) {
    if (n < 0) return NaN;
    if (n === 0 || n === 1) return 1;
    if (n > 170) return Infinity; // Prevent overflow
    
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

function handleMathError(error) {
    console.error('Math error:', error);
    return 'Error';
}


function formatResult(result) {
    if (Math.abs(result) > 1e15 || (Math.abs(result) < 1e-6 && result !== 0)) {
        return result.toExponential(6);
    }
    return result;
}

function validateParentheses(expression) {
    let count = 0;
    for (let char of expression) {
        if (char === '(') count++;
        if (char === ')') count--;
        if (count < 0) return false;
    }
    return count === 0;
}

// Memory functions (bonus feature)
let memory = 0;

function memoryStore() {
    memory = parseFloat(display.value) || 0;
}

function memoryRecall() {
    display.value = memory;
    currentInput = memory.toString();
}

function memoryClear() {
    memory = 0;
}

function memoryAdd() {
    memory += parseFloat(display.value) || 0;
}

function memorySubtract() {
    memory -= parseFloat(display.value) || 0;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        factorial,
        toRadians,
        toDegrees,
        validateParentheses
    };
}