# should fail: clears-screen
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
            print("Type an operator.")
        elif operator != "+" and operator != "-" and operator != "*":
            print("Only +, - and * can be used.")
        else:
            valid = True
    return operator


def calculate(first, operator, second):
    if operator == "+":
        answer = first + second
    elif operator == "-":
        answer = first - second
    else:
        answer = first * second
    return answer


def save_result(result):
    with open(RESULT_FILE, "w") as result_file:
        result_file.write(str(result) + "\n")
    print("Result", result, "saved to", RESULT_FILE)


def recall_result():
    with open(RESULT_FILE, "r") as result_file:
        return int(result_file.readline().strip())


def clear_screen():
    print("\n" * 3)


result = 0
choice = ""
while choice != "5":
    print("1 Calculate   2 Save result   3 Recall last result   4 Clear   5 Quit")
    choice = input("Choose 1 to 5: ")
    if choice == "1":
        first = get_digit("First number (0 to 9): ")
        operator = get_operator()
        second = get_digit("Second number (0 to 9): ")
        result = calculate(first, operator, second)
        print("Result:", result)
    elif choice == "2":
        save_result(result)
    elif choice == "3":
        print("Last result:", recall_result())
    elif choice == "4":
        clear_screen()
        result = 0
    elif choice != "5":
        print("Choose 1, 2, 3, 4 or 5.")
print("Goodbye.")
