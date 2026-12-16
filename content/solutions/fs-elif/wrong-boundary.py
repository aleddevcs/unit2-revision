# should fail: merit
score = int(input("Score out of 100: "))
if score >= 70:
    print("Distinction")
elif score > 50:
    print("Merit")
elif score >= 40:
    print("Pass")
else:
    print("Fail")
