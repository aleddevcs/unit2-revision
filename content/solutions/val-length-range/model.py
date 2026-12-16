valid = False
while valid == False:
    pet_id = input("Pet ID (1-10 characters): ")
    if 1 <= len(pet_id) <= 10:
        valid = True
    else:
        print("Pet ID must be 1-10 characters.")
print("Pet ID saved:", pet_id)
