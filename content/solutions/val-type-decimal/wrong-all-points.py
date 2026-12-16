# should fail: rejects-two-points
valid = False
while valid == False:
    rate = input("Hourly rate (£): ")
    if rate == "":
        print("Hourly rate cannot be empty.")
    elif not rate.replace(".", "").isdigit():
        print("Hourly rate must be a number, like 45 or 37.50.")
    else:
        valid = True
print("Rate saved:", float(rate))
