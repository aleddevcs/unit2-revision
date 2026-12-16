# should fail: rejects-bad-format
def get_member_id():
    valid = False
    while valid == False:
        member_id = input("Member ID: ")
        if len(member_id) != 4:
            print("A member ID is 4 characters long.")
        else:
            valid = True
    return member_id


print(get_member_id())
