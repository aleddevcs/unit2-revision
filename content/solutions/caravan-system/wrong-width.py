# should fail: saves, id-checks, name-checks, postcode-checks, nights-checks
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
        name = input("Customer Name: ")
        if name == "":
            print("Name cannot be empty.")
        elif len(name) > 30:
            print("Name must be no more than 30 characters.")
        elif not name.replace(" ", "").isalpha():
            print("Name must contain letters only.")
        else:
            valid = True

    valid = False
    while valid == False:
        postcode = input("Postcode: ")
        if postcode == "":
            print("Postcode cannot be empty.")
        elif len(postcode) > 8:
            print("Postcode must be no more than 8 characters.")
        elif " " not in postcode:
            print("Postcode must include a space.")
        else:
            valid = True

    valid = False
    while valid == False:
        nights = input("Number of Nights: ")
        if not nights.isdigit():
            print("Number of nights must be numeric.")
        elif int(nights) < 1 or int(nights) > 28:
            print("Number of nights must be between 1 and 28.")
        else:
            valid = True

    record = (
        customer_id.ljust(10) +
        name.ljust(25) +
        postcode.ljust(8) +
        nights.ljust(4) +
        "\n"
    )

    with open("customerDetails.txt", "a") as file:
        file.write(record)

    print("Customer details stored successfully.")


def recall_customer():
    search_id = input("Enter customer ID to recall: ")
    found = False

    try:
        with open("customerDetails.txt", "r") as file:
            for line in file:
                if line[0:10].strip() == search_id:
                    print("Customer ID:", line[0:10].strip())
                    print("Name:", line[10:40].strip())
                    print("Postcode:", line[40:48].strip())
                    print("Nights:", line[48:52].strip())
                    found = True

        if found == False:
            print("No matching customer found.")
    except FileNotFoundError:
        print("No customer file exists yet.")


def main():
    option = ""

    while option != "3":
        print("\nCaravan Customer System")
        print("1. Add Customer")
        print("2. Recall Customer")
        print("3. Exit")

        option = input("Choose option: ")

        if option == "1":
            add_customer()
        elif option == "2":
            recall_customer()
        elif option == "3":
            print("System closed.")
        else:
            print("Invalid option.")


main()
