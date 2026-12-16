valid = False
while valid == False:
    town = input("Town: ")
    if town == "":
        print("Town cannot be empty.")
    else:
        valid = True

print("Town saved:", town)
