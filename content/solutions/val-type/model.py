valid = False
while valid == False:
    age = input("Age: ")
    if not age.isdigit():
        print("Enter numbers only.")
    else:
        valid = True
print("Next year you will be", int(age) + 1)
