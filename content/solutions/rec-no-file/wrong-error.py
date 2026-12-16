# should fail: handles-missing
try:
    with open("customers.txt", "r") as file:
        for line in file:
            print(line.strip())
except ValueError:
    print("No customer file exists yet.")
