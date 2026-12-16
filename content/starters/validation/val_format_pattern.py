valid = False
while valid == False:
    member_id = input("Member ID (like C1234): ")
    if len(member_id) != 5:
        print("Member ID must be 5 characters.")
    elif ...:
        print("Member ID must be a letter followed by 4 digits.")
    else:
        valid = True
print("Member ID saved:", member_id)
