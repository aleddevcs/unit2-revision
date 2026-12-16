# should fail: rejects-words, rejects-decimal
valid = False
while valid == False:
    age = input("Age: ")
    if age == "":
        print("Enter numbers only.")
    else:
        valid = True
print("Next year you will be", int(age) + 1)
