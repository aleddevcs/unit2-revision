# should fail: appends, retrieves
def add_customer():
    valid = False
    while valid == False:
        customer_id = input("Customer ID: ")
        if customer_id == "":
            print("Customer ID cannot be empty.")
        elif not customer_id.isdigit():
            print("Customer ID must be numeric.")
        elif len(customer_id) > 10:
            print("Customer ID must be no more than 10 digits.")
        else:
            valid = True

    valid = False
    while valid == False:
        title = input("Title: ")
        if title == "":
            print("Title cannot be empty.")
        elif len(title) > 10:
            print("Title must be no more than 10 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        first_name = input("First Name: ")
        if first_name == "":
            print("First name cannot be empty.")
        elif len(first_name) > 25:
            print("First name must be no more than 25 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        surname = input("Surname: ")
        if surname == "":
            print("Surname cannot be empty.")
        elif len(surname) > 25:
            print("Surname must be no more than 25 characters.")
        else:
            valid = True

    valid = False
    while valid == False:
        postcode = input("Postcode: ")
        if postcode == "":
            print("Postcode cannot be empty.")
        elif len(postcode) > 8:
            print("Postcode must be no more than 8 characters.")
        else:
            valid = True

    # Build the record (widths 10, 10, 25, 25 and 8, then a new line)
    # and add it to the end of customerdetails.txt.
    record = (
        customer_id.ljust(10) +
        title.ljust(10) +
        first_name.ljust(25) +
        surname.ljust(25) +
        postcode.ljust(8) +
        "\n"
    )

    with open("customerdetails.txt", "w") as file:
        file.write(record)

    print("Customer details stored successfully.")


def retrieve_customer():
    # Ask "Enter customer ID to find: ", then show the five details of the matching customer.
    # Show "No matching customer found." or "No customer file exists yet." when needed.
    search_id = input("Enter customer ID to find: ")
    found = False

    try:
        with open("customerdetails.txt", "r") as file:
            for line in file:
                current_id = line[0:10].strip()
                if current_id == search_id:
                    print("Customer ID:", line[0:10].strip())
                    print("Title:", line[10:20].strip())
                    print("First Name:", line[20:45].strip())
                    print("Surname:", line[45:70].strip())
                    print("Postcode:", line[70:78].strip())
                    found = True

        if found == False:
            print("No matching customer found.")
    except FileNotFoundError:
        print("No customer file exists yet.")


def main():
    # Show the menu (1. Add Customer, 2. Retrieve Customer, 3. Exit) until 3 is chosen.
    # Any other choice shows "Invalid option."
    option = ""

    while option != "3":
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
