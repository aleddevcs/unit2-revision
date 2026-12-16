valid = False
while valid == False:
    choice = input("Continue? (Y/N): ")
    if choice != "Y" and choice != "N":
        print("Please type Y or N.")
    else:
        valid = True
print("You chose", choice)
