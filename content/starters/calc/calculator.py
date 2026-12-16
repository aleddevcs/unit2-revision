# Calculator
# calculate() can already add. Complete it so it can subtract, multiply and divide.
# Each gap is marked with ...


def calculate(first, operator, second):
    if operator == "+":
        result = first + second
    elif operator == "-":
        ...  # subtract
    elif operator == "*":
        ...  # multiply
    elif operator == "/":
        ...  # divide, but if second is 0 the result should be "Error"
    else:
        result = "Error"
    return result


first = float(input("First number: "))
operator = input("Operator (+, -, * or /): ")
second = float(input("Second number: "))
print("Answer:", calculate(first, operator, second))
