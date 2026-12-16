def get_member_id():
    valid = False
    while valid == False:
        member_id = input("Member ID: ")
        if len(member_id) != 4:
            print("A member ID is 4 characters long, like M042.")
        elif member_id[0] != "M":
            print("A member ID starts with a capital M.")
        elif not member_id[1:].isdigit():
            print("After the M, a member ID has 3 digits.")
        else:
            valid = True
    return member_id


member_id = get_member_id()
print("Member ID accepted:", member_id)
