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

print("Customer ID saved:", customer_id)
