# should fail: rejects-blank
valid = False
while valid == False:
    postcode = input("Postcode: ")
    if len(postcode) > 8:
        print("Postcode must be no more than 8 characters.")
    else:
        valid = True

print("Postcode saved:", postcode)
