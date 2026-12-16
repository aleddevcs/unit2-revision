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
    ...

    print("Customer details stored successfully.")


def retrieve_customer():
    # Ask "Enter customer ID to find: ", then show the five details of the matching customer.
    # Show "No matching customer found." or "No customer file exists yet." when needed.
    ...


def main():
    # Show the menu (1. Add Customer, 2. Retrieve Customer, 3. Exit) until 3 is chosen.
    # Any other choice shows "Invalid option."
    ...


main()
