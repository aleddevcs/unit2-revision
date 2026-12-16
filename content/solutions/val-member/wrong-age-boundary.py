# should fail: age-checks
memberships = ["Gold", "Silver", "Bronze"]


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
        elif len(name) > 30:
            print("Name must be no more than 30 characters.")
        elif not name.replace(" ", "").isalpha():
            print("Name must contain letters only.")
        else:
            valid = True

    valid = False
    while valid == False:
        membership = input("Membership type (Gold, Silver or Bronze): ")
        if membership.capitalize() not in memberships:
            print("Membership type must be Gold, Silver or Bronze.")
        else:
            membership = membership.capitalize()
            valid = True

    valid = False
    while valid == False:
        age = input("Age: ")
        if not age.isdigit():
            print("Age must be numeric.")
        elif int(age) <= 16 or int(age) > 99:
            print("Age must be between 16 and 99.")
        else:
            valid = True

    valid = False
    while valid == False:
        postcode = input("Postcode: ")
        if postcode == "":
            print("Postcode cannot be empty.")
        elif len(postcode) > 8:
            print("Postcode must be no more than 8 characters.")
        elif " " not in postcode:
            print("Postcode must include a space.")
        else:
            valid = True

    print("Member accepted.")
    print("Member ID:", member_id)
    print("Name:", name)
    print("Membership:", membership)
    print("Age:", age)
    print("Postcode:", postcode)


add_member()
