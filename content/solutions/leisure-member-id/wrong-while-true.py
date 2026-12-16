# should fail: validation-shape
def get_member_id():
    while True:
        member_id = input("Member ID: ")
        if len(member_id) == 4 and member_id[0] == "M" and member_id[1:].isdigit():
            return member_id
        print("That isn't a valid member ID.")


print(get_member_id())
