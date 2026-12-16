# should fail: accepts-name
valid = False
while valid == False:
    name = input("Customer name: ")
    if name == "":
        print("Name cannot be empty.")
    elif len(name) > 30:
        print("Name must be no more than 30 characters.")
    elif not name.isalpha():
        print("Name must contain letters only.")
    else:
        valid = True
print("Name saved:", name)
