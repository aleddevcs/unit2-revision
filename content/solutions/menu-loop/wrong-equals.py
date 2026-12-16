# should fail: repeats
def add_customer():
    print("(Adding a customer)")


def retrieve_customer():
    print("(Finding a customer)")


def main():
    option = ""

    while option == "3":
        print("\nHappy Hols Customer System")
        print("1. Add Customer")
        print("2. Retrieve Customer")
        print("3. Exit")

        option = input("Choose option: ")

        if option == "1":
            add_customer()
        elif option == "2":
            retrieve_customer()
        elif option == "3":
            print("System closed.")
        else:
            print("Invalid option.")


main()
