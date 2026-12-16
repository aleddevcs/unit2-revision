# should fail: shows-menu
def add_book():
    print("(Adding a book)")


def find_book():
    print("(Finding a book)")


def count_books():
    print("(Counting books)")


def main():
    # Show this menu until 4 is chosen:
    #   Library System
    #   1. Add Book
    #   2. Find Book
    #   3. Count Books
    #   4. Exit
    # Use the prompt "Choose option: ". Option 4 shows "System closed."
    # Anything else shows "Invalid option."
    option = ""

    print("\nLibrary System")
    print("1. Add Book")
    print("2. Find Book")
    print("3. Count Books")
    print("4. Exit")
    while option != "4":

        option = input("Choose option: ")

        if option == "1":
            add_book()
        elif option == "2":
            find_book()
        elif option == "3":
            count_books()
        elif option == "4":
            print("System closed.")
        else:
            print("Invalid option.")


main()
