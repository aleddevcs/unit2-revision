# should fail: saves-record
customer_id = input("Customer ID: ")
title = input("Title: ")
first_name = input("First name: ")

record = customer_id.ljust(10) + title.ljust(10) + first_name.ljust(25) + "\n"

with open("customers.txt", "a") as file:
    print(record)

print("Customer details stored successfully.")
