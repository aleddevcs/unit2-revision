# should fail: rejects-blank
valid = False
while valid == False:
    name = input("Full name: ")
    if name == " ":
        print("Name cannot be empty.")
    else:
        valid = True
print("Name saved:", name)
