# should fail: shows-all
with open("customers.txt", "r") as file:
    line = file.readline()
    if line != "":
        print(line.strip())
