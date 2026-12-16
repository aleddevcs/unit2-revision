# should fail: first-name-checks, three-loops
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

    # Title: not blank, no more than 10 characters. Prompt: "Title: "
    valid = False
    while valid == False:
        title = input("Title: ")
        if title == "":
            print("Title cannot be empty.")
        elif len(title) > 10:
            print("Title must be no more than 10 characters.")
        else:
            valid = True

    # First name: not blank, no more than 25 characters. Prompt: "First name: "
    first_name = input("First name: ")

    print("Customer details accepted:", customer_id, title, first_name)


add_customer()
