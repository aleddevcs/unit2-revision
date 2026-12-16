# Another correct answer, worded differently: the checks shouldn't depend on exact messages.
FILE_NAME = "lastResult.txt"


def ask_digit(prompt):
    answer = input(prompt)
    while len(answer) != 1 or answer not in "0123456789":
        print("Sorry, that must be one digit, 0 to 9.")
        answer = input(prompt)
    return int(answer)


def main():
    answer = 0
    choice = ""
    while choice != "6":
        print("1 Add | 2 Subtract | 3 Multiply | 4 Save | 5 Recall | 6 Exit | 7 Clear")
        choice = input("Option (1-7): ")
        if choice in ["1", "2", "3"]:
            a = ask_digit("First digit: ")
            b = ask_digit("Second digit: ")
            if choice == "1":
                answer = a + b
            elif choice == "2":
                answer = a - b
            else:
                answer = a * b
            print("The result is", answer)
        elif choice == "4":
            with open(FILE_NAME, "w") as f:
                f.write(str(answer))
            print("Saved", answer, "to the file.")
        elif choice == "5":
            with open(FILE_NAME, "r") as f:
                print("The last saved result was", f.read().strip())
        elif choice == "7":
            for i in range(30):
                print()
        elif choice != "6":
            print("That's not a valid choice. Please choose 1 to 7.")


main()
