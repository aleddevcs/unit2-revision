valid = False
while valid == False:
    postcode = input("Postcode: ")
    if postcode == "":
        print("Postcode cannot be empty.")
    elif len(postcode) > 8:
        print("Postcode must be no more than 8 characters.")
    elif " " not in postcode:
        print("Postcode must include a space.")
    else:
        valid = True

print("Postcode saved:", postcode)
