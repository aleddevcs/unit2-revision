# should fail: shows-details
def retrieve_customer():
    # Ask for a customer ID, then show all five details of the matching customer:
    # Customer ID, Title, First Name, Surname and Postcode.
    # If there's no match, show "No matching customer found."
    # If there's no file, show "No customer file exists yet."
    search_id = input("Enter customer ID to find: ")
    found = False

    try:
        with open("customers.txt", "r") as file:
            for line in file:
                if line[0:10].strip() == search_id:
                    print("Customer ID:", line[0:10].strip())
                    print("Title:", line[10:20].strip())
                    print("First Name:", line[20:30].strip())
                    print("Surname:", line[45:70].strip())
                    print("Postcode:", line[70:78].strip())
                    found = True

        if found == False:
            print("No matching customer found.")
    except FileNotFoundError:
        print("No customer file exists yet.")


retrieve_customer()
