# should fail: first-names
with open("customers.txt", "r") as file:
    for line in file:
        customer_id = line[0:10].strip()
        title = line[10:20].strip()
        first_name = line[20:30].strip()
        print(customer_id, title, first_name)
