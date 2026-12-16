# should fail: saves
def add_member():
    valid = False
    while valid == False:
        member_id = input("Member ID: ")
        if member_id == "":
            print("Member ID cannot be empty.")
        elif not member_id.isdigit():
            print("Member ID must be numeric.")
        elif len(member_id) > 6:
            print("Member ID must be no more than 6 digits.")
        else:
            valid = True

    valid = False
    while valid == False:
        name = input("Name: ")
        if name == "":
            print("Name cannot be empty.")
        elif len(name) > 20:
            print("Name must be no more than 20 characters.")
        else:
            valid = True

    record = member_id.ljust(6) + name.ljust(25) + "\n"
    with open("members.txt", "a") as file:
        file.write(record)
    print("Member stored successfully.")


def find_member():
    search_id = input("Enter member ID to find: ")
    found = False
    try:
        with open("members.txt", "r") as file:
            for line in file:
                if line[0:6].strip() == search_id:
                    print("Name:", line[6:26].strip())
                    found = True
        if found == False:
            print("No matching member found.")
    except FileNotFoundError:
        print("No member file exists yet.")


add_member()
find_member()
