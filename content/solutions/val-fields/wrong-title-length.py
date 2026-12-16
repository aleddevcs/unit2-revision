# should fail: title-checks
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
        elif len(title) > 20:
            print("Title must be no more than 10 characters.")
        else:
            valid = True

    # First name: not blank, no more than 25 characters. Prompt: "First name: "
    valid = False
    while valid == False:
        first_name = input("First name: ")
        if first_name == "":
            print("First name cannot be empty.")
        elif len(first_name) > 25:
            print("First name must be no more than 25 characters.")
        else:
            valid = True

    print("Customer details accepted:", customer_id, title, first_name)


add_customer()
