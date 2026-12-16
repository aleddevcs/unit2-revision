# should fail: builds-record, length-45
customer_id = input("Customer ID: ")
title = input("Title: ")
first_name = input("First name: ")

record = customer_id.ljust(10) + title.ljust(10) + first_name

print(record + "|")
print("Record length:", len(record))
