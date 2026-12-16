# should fail: keeps-old
customer_id = input("Customer ID: ")
title = input("Title: ")
first_name = input("First name: ")
surname = input("Surname: ")
postcode = input("Postcode: ")

record = (
    customer_id.ljust(10) +
    title.ljust(10) +
    first_name.ljust(25) +
    surname.ljust(25) +
    postcode.ljust(8) +
    "\n"
)

with open("customers.txt", "w") as file:
    file.write(record)

print("Customer details stored successfully.")
