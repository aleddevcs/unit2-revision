# should fail: multiply-divide
def get_number(prompt):
    valid = False
    while valid == False:
        number = input(prompt)
        if not number.isdigit():
            print("Enter a whole number.")
        elif int(number) < 0 or int(number) > 9:
            print("Number must be between 0 and 9.")
        else:
            valid = True
    return int(number)


def save_result(result):
    with open("lastResult.txt", "w") as file:
        file.write(str(result))
    print("Result stored successfully.")


def recall_result():
    try:
        with open("lastResult.txt", "r") as file:
            print("Last result:", file.read())
    except FileNotFoundError:
        print("No saved result found.")


def main():
    recall_result()
    option = ""
    result = 0

    while option != "7":
        print("\nYouthCalc")
        print("1. Add")
        print("2. Subtract")
        print("3. Multiply")
        print("4. Divide")
        print("5. Save Result")
        print("6. Recall Last Result")
        print("7. Exit")

        option = input("Choose option: ")

        if option == "1":
            num1 = get_number("Enter first number (0-9): ")
            num2 = get_number("Enter second number (0-9): ")
            result = num1 + num2
            print("Result:", result)

        elif option == "2":
            num1 = get_number("Enter first number (0-9): ")
            num2 = get_number("Enter second number (0-9): ")
            result = num1 - num2
            print("Result:", result)

        elif option == "3":
            num1 = get_number("Enter first number (0-9): ")
            num2 = get_number("Enter second number (0-9): ")
            result = num1 * num2
            print("Result:", result)

        elif option == "4":
            num1 = get_number("Enter first number (0-9): ")
            num2 = get_number("Enter second number (0-9): ")
            if num2 == 0:
                print("Cannot divide by zero.")
            else:
                result = num1 // num2
                print("Result:", result)

        elif option == "5":
            save_result(result)

        elif option == "6":
            recall_result()

        elif option == "7":
            print("Calculator closed.")

        else:
            print("Invalid option.")


main()
