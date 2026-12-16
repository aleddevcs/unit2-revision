# should fail: subtracts
# Calculator
# calculate() can already add. Complete it so it can subtract, multiply and divide.
# Each gap is marked with ...


def calculate(first, operator, second):
    if operator == "+":
        result = first + second
    elif operator == "-":
        result = second - first
    elif operator == "*":
        result = first * second
    elif operator == "/":
        if second == 0:
            result = "Error"
        else:
            result = first / second
    else:
        result = "Error"
    return result


first = float(input("First number: "))
operator = input("Operator (+, -, * or /): ")
second = float(input("Second number: "))
print("Answer:", calculate(first, operator, second))
