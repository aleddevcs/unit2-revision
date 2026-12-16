# Another correct answer, worded and organised differently.
FILE_NAME = "lastResult.txt"


def ask_digit(prompt):
    answer = input(prompt)
    while len(answer) != 1 or answer not in "0123456789":
        print("Sorry, type one digit from 0 to 9.")
        answer = input(prompt)
    return int(answer)


def work_out(choice, a, b):
    if choice == "1":
        return a + b
    if choice == "2":
        return a - b
    if choice == "3":
        return a * b
    if b == 0:
        return None
    return a / b


with open(FILE_NAME) as f:
    print("Stored result:", f.read().strip())

answer = 0
choice = ""
while choice != "7":
    choice = input("1 Add, 2 Subtract, 3 Multiply, 4 Divide, 5 Save, 6 Recall, 7 Exit: ")
    if choice in ["1", "2", "3", "4"]:
        a = ask_digit("First digit: ")
        b = ask_digit("Second digit: ")
        worked = work_out(choice, a, b)
        if worked is None:
            print("You can't divide by 0.")
        else:
            answer = worked
            print("The result is", answer)
    elif choice == "5":
        with open(FILE_NAME, "w") as f:
            f.write(str(answer))
        print("Saved", answer)
    elif choice == "6":
        with open(FILE_NAME) as f:
            print("The stored result is", f.read().strip())
    elif choice != "7":
        print("That's not a valid choice.")
