# should fail: accepts-30
valid = False
while valid == False:
    name = input("Full name: ")
    if name == "":
        print("Name cannot be empty.")
    elif len(name) >= 30:
        print("Name must be no more than 30 characters.")
    else:
        valid = True
print("Name saved:", name)
