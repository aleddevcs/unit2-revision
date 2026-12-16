# should fail: finds
search_id = input("Enter customer ID to find: ")
found = False

with open("customers.txt", "r") as file:
    for line in file:
        if line[0:10].strip() == search_id:
            print("Customer ID:", line[0:10].strip())
            print("First Name:", line[20:45].strip())
            print("Surname:", line[45:70].strip())
            found = False

if found == False:
    print("No matching customer found.")
