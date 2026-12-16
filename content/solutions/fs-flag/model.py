correct = False
while correct == False:
    password = input("Password: ")
    if password == "letmein":
        print("Welcome!")
        correct = True
    else:
        print("Wrong password, try again.")
