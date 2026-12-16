# should fail: rejects-blank, uses-loop
town = input("Town: ")
if town == "":
    print("Town cannot be empty.")

print("Town saved:", town)
