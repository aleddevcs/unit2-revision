# should fail: rejects-long, uses-loop
valid = False
while valid == False:
    postcode = input("Postcode: ")
    if postcode == "":
        print("Postcode cannot be empty.")
    else:
        valid = True

print("Postcode saved:", postcode)
