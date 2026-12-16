try:
    with open("customers.txt", "r") as file:
        for line in file:
            print(line.strip())
except FileNotFoundError:
    print("No customer file exists yet.")
