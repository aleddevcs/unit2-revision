customer_id = input("Customer ID: ")
title = input("Title: ")
first_name = input("First name: ")

record = customer_id.ljust(10) + title.ljust(10) + first_name.ljust(25) + "\n"

with open("customers.txt", "a") as file:
    file.write(record)

print("Customer details stored successfully.")
