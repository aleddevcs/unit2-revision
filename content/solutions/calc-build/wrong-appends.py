# should fail: saves-last-result
RESULT_FILE = "lastResult.txt"


def get_digit(prompt):
    valid = False
    while valid == False:
        text = input(prompt)
        if len(text) != 1:
            print("Type one digit, from 0 to 9.")
        elif not text.isdigit():
            print("That isn't a digit. Type a number from 0 to 9.")
        else:
            valid = True
    return int(text)


def get_operator():
    valid = False
    while valid == False:
        operator = input("Operator (+, - or *): ")
        if operator == "":
            print("Type an operator: +, - or *.")
        elif operator != "+" and operator != "-" and operator != "*":
            print("Only +, - and * are allowed.")
        else:
            valid = True
    return operator


def calculate(first, operator, second):
    if operator == "+":
        result = first + second
    elif operator == "-":
        result = first - second
    else:
        result = first * second
    return result


def save_result(result):
    with open(RESULT_FILE, "a") as result_file:
        result_file.write(str(result) + "\n")
    print("Result saved.")


def recall_result():
    with open(RESULT_FILE, "r") as result_file:
        return int(result_file.readline().strip())


print("Last result:", recall_result())
first = get_digit("First number (0 to 9): ")
operator = get_operator()
second = get_digit("Second number (0 to 9): ")
answer = calculate(first, operator, second)
print("Answer:", answer)
save_result(answer)
